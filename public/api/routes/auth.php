<?php
declare(strict_types=1);

function getTokenSecret(): string
{
    static $cached = null;
    if ($cached !== null) {
        return $cached;
    }

    $envSecret = envVal('SESSION_SECRET', '');
    if ($envSecret !== '') {
        $cached = $envSecret;
        return $cached;
    }

    $dbUrl = envVal('DATABASE_URL', envVal('NEON_DATABASE_URL', ''));
    if ($dbUrl !== '') {
        $cached = hash_hmac('sha256', $dbUrl, 'intrax-admin-session-v1');
        return $cached;
    }

    $storage = getStorage();
    if ($storage['driver'] === 'json') {
        $cached = withJsonStore(static function (array &$data): string {
            if (!isset($data['settings']) || !is_array($data['settings'])) {
                $data['settings'] = [];
            }
            if (empty($data['settings']['session_secret'])) {
                $data['settings']['session_secret'] = bin2hex(random_bytes(32));
            }
            return (string) $data['settings']['session_secret'];
        }, true);
        return $cached;
    }

    $existing = dbQueryValue('SELECT setting_value FROM app_settings WHERE setting_key = ? LIMIT 1', ['session_secret']);
    if (is_string($existing) && trim($existing) !== '') {
        $cached = trim($existing);
        return $cached;
    }

    $generated = bin2hex(random_bytes(32));
    try {
        dbExecute('INSERT INTO app_settings (setting_key, setting_value) VALUES (?, ?)', ['session_secret', $generated]);
        $cached = $generated;
    } catch (\Throwable $e) {
        $retry = dbQueryValue('SELECT setting_value FROM app_settings WHERE setting_key = ? LIMIT 1', ['session_secret']);
        $cached = is_string($retry) && $retry !== '' ? $retry : $generated;
    }

    return $cached;
}

function isTokenRevoked(string $jti): bool
{
    $storage = getStorage();
    $now = time();

    if ($storage['driver'] === 'json') {
        return withJsonStore(static function (array $data) use ($jti, $now): bool {
            $revoked = $data['revokedTokens'] ?? [];
            if (!is_array($revoked)) {
                return false;
            }
            foreach ($revoked as $entry) {
                if (is_array($entry) && ($entry['jti'] ?? '') === $jti && ((int) ($entry['expiresAt'] ?? 0)) > $now) {
                    return true;
                }
            }
            return false;
        }, false);
    }

    $row = dbQueryOne('SELECT jti, expires_at FROM revoked_tokens WHERE jti = ? LIMIT 1', [$jti]);
    if ($row === null) {
        return false;
    }
    return ((int) ($row['expires_at'] ?? 0)) > $now;
}

function revokeTokenJti(string $jti, int $expiresAtSec): void
{
    $storage = getStorage();
    $now = time();

    if ($storage['driver'] === 'json') {
        withJsonStore(static function (array &$data) use ($jti, $expiresAtSec, $now): void {
            $revoked = isset($data['revokedTokens']) && is_array($data['revokedTokens']) ? $data['revokedTokens'] : [];
            $revoked = array_values(array_filter($revoked, static function ($entry) use ($now, $jti): bool {
                return is_array($entry) && ($entry['jti'] ?? '') !== $jti && ((int) ($entry['expiresAt'] ?? 0)) > $now;
            }));
            $revoked[] = ['jti' => $jti, 'expiresAt' => $expiresAtSec];
            $data['revokedTokens'] = $revoked;
        }, true);
        return;
    }

    try {
        dbExecute('DELETE FROM revoked_tokens WHERE expires_at < ?', [$now]);
        $existing = dbQueryValue('SELECT jti FROM revoked_tokens WHERE jti = ? LIMIT 1', [$jti]);
        if ($existing === null) {
            dbExecute('INSERT INTO revoked_tokens (jti, expires_at) VALUES (?, ?)', [$jti, $expiresAtSec]);
        }
    } catch (\Throwable $e) {
        // Ignore duplicate insert races
    }
}

function signAdminToken(array $payload): string
{
    $fullPayload = [
        'sub' => (string) ($payload['sub'] ?? '0'),
        'email' => (string) ($payload['email'] ?? ''),
        'name' => (string) ($payload['name'] ?? 'Admin'),
        'jti' => generateUuidV4(),
        'exp' => (time() + TOKEN_TTL_SECONDS) * 1000,
    ];
    $encoded = base64UrlEncode((string) json_encode($fullPayload, JSON_UNESCAPED_SLASHES));
    $sig = base64UrlEncode(hash_hmac('sha256', $encoded, getTokenSecret(), true));
    return $encoded . '.' . $sig;
}

function verifyAdminToken(string $token): ?array
{
    $parts = explode('.', $token);
    if (count($parts) !== 2) {
        return null;
    }
    list($encoded, $sig) = $parts;
    $expectedSig = base64UrlEncode(hash_hmac('sha256', $encoded, getTokenSecret(), true));
    if (!hash_equals($expectedSig, $sig)) {
        return null;
    }

    $decodedJson = base64UrlDecode($encoded);
    if ($decodedJson === '') {
        return null;
    }
    $parsed = json_decode($decodedJson, true);
    if (!is_array($parsed)) {
        return null;
    }
    $expMs = (float) ($parsed['exp'] ?? 0);
    if ($expMs <= (time() * 1000)) {
        return null;
    }
    $jti = (string) ($parsed['jti'] ?? '');
    if ($jti === '' || isTokenRevoked($jti)) {
        return null;
    }
    return $parsed;
}

function isHttpsRequest(): bool
{
    if (!empty($_SERVER['HTTPS']) && strtolower((string) $_SERVER['HTTPS']) !== 'off') {
        return true;
    }
    $forwardedProto = strtolower(trim(explode(',', (string) ($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? ''))[0]));
    if ($forwardedProto === 'https') {
        return true;
    }
    return (string) ($_SERVER['SERVER_PORT'] ?? '') === '443';
}

function setSessionCookie(string $token): void
{
    $secure = isHttpsRequest();
    $parts = [
        SESSION_COOKIE_NAME . '=' . rawurlencode($token),
        'Path=/',
        'HttpOnly',
        'Max-Age=' . TOKEN_TTL_SECONDS,
        'SameSite=' . ($secure ? 'None' : 'Lax'),
    ];
    if ($secure) {
        $parts[] = 'Secure';
    }
    header('Set-Cookie: ' . implode('; ', $parts), false);
}

function clearSessionCookie(): void
{
    $secure = isHttpsRequest();
    $parts = [
        SESSION_COOKIE_NAME . '=',
        'Path=/',
        'HttpOnly',
        'Max-Age=0',
        'Expires=Thu, 01 Jan 1970 00:00:00 GMT',
        'SameSite=' . ($secure ? 'None' : 'Lax'),
    ];
    if ($secure) {
        $parts[] = 'Secure';
    }
    header('Set-Cookie: ' . implode('; ', $parts), false);
}

function readAuthorizationHeader(): string
{
    if (!empty($_SERVER['HTTP_AUTHORIZATION'])) {
        return (string) $_SERVER['HTTP_AUTHORIZATION'];
    }
    if (!empty($_SERVER['REDIRECT_HTTP_AUTHORIZATION'])) {
        return (string) $_SERVER['REDIRECT_HTTP_AUTHORIZATION'];
    }
    if (function_exists('apache_request_headers')) {
        $headers = apache_request_headers();
        if (is_array($headers)) {
            foreach ($headers as $k => $v) {
                if (strtolower((string) $k) === 'authorization') {
                    return (string) $v;
                }
            }
        }
    }
    return '';
}

function readSessionCookie(): string
{
    $raw = $_COOKIE[SESSION_COOKIE_NAME] ?? '';
    return is_string($raw) ? trim($raw) : '';
}

function passesCsrfCheck(string $method): bool
{
    $upper = strtoupper($method);
    if ($upper === 'GET' || $upper === 'HEAD' || $upper === 'OPTIONS') {
        return true;
    }
    $xRequestedWith = (string) ($_SERVER['HTTP_X_REQUESTED_WITH'] ?? '');
    if ($xRequestedWith === 'XMLHttpRequest') {
        return true;
    }
    $origin = (string) ($_SERVER['HTTP_ORIGIN'] ?? '');
    $host = trim(explode(',', (string) ($_SERVER['HTTP_X_FORWARDED_HOST'] ?? ($_SERVER['HTTP_HOST'] ?? '')))[0]);
    if ($origin !== '' && $host !== '') {
        $originParts = parse_url($origin);
        if (is_array($originParts) && !empty($originParts['host'])) {
            $originHost = $originParts['host'] . (!empty($originParts['port']) ? ':' . $originParts['port'] : '');
            if (strcasecmp($originHost, $host) === 0) {
                return true;
            }
        }
    }
    return false;
}

function requireAdmin(string $method = 'GET'): array
{
    $authHeader = readAuthorizationHeader();
    $bearerToken = str_starts_with($authHeader, 'Bearer ') ? trim(substr($authHeader, 7)) : '';
    $cookieToken = readSessionCookie();
    $token = $bearerToken !== '' ? $bearerToken : $cookieToken;
    $usedCookie = ($bearerToken === '' && $cookieToken !== '');

    if ($token === '') {
        jsonResponse(['error' => 'Authentication required'], 401);
    }

    if ($usedCookie && !passesCsrfCheck($method)) {
        jsonResponse(['error' => 'Forbidden: CSRF verification failed'], 403);
    }

    $decoded = verifyAdminToken($token);
    if ($decoded === null) {
        if ($cookieToken !== '') {
            clearSessionCookie();
        }
        jsonResponse(['error' => 'Invalid or expired session'], 401);
    }

    return $decoded;
}

function handleAuthRoute(string $method, string $path): bool
{
    $storage = getStorage();
    $envPasscode = envVal('ADMIN_PASSCODE', '');
    $envPasscodeSet = ($envPasscode !== '');

    if ($method === 'GET' && $path === '/admin/status') {
        if ($storage['driver'] === 'json') {
            $adminCount = withJsonStore(static function (array $data): int {
                return count($data['adminUsers'] ?? []);
            }, false);
        } else {
            $adminCount = (int) dbQueryValue('SELECT COUNT(*) FROM admin_users');
        }
        jsonResponse([
            'needsClaim' => ($adminCount === 0 && !$envPasscodeSet),
            'envConfigured' => $envPasscodeSet,
        ]);
    }

    if ($method === 'POST' && $path === '/admin/claim') {
        $body = readJsonBody();
        $name = trim((string) ($body['name'] ?? 'Admin'));
        $email = strtolower(trim((string) ($body['email'] ?? '')));
        $password = (string) ($body['password'] ?? '');

        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            jsonResponse(['error' => 'Enter a valid admin email address.'], 400);
        }
        if (strlen($password) < 8) {
            jsonResponse(['error' => 'Password must be at least 8 characters long.'], 400);
        }

        $passwordHash = password_hash($password, PASSWORD_BCRYPT);
        if ($passwordHash === false) {
            jsonResponse(['error' => 'Failed to hash password.'], 500);
        }

        if ($storage['driver'] === 'json') {
            $created = withJsonStore(static function (array &$data) use ($envPasscodeSet, $name, $email, $passwordHash) {
                $existing = $data['adminUsers'] ?? [];
                if (count($existing) > 0 || $envPasscodeSet) {
                    return null;
                }
                $nextId = (int) ($data['nextIds']['adminUsers'] ?? 1);
                $data['nextIds']['adminUsers'] = $nextId + 1;
                $user = [
                    'id' => $nextId,
                    'name' => $name !== '' ? $name : 'Intrax Admin',
                    'email' => $email,
                    'password_hash' => $passwordHash,
                    'created_at' => gmdate('Y-m-d\TH:i:s\Z'),
                ];
                $data['adminUsers'][] = $user;
                return $user;
            }, true);

            if ($created === null) {
                jsonResponse(['error' => 'Admin access is already configured. Please sign in.'], 403);
            }
        } else {
            $adminCount = (int) dbQueryValue('SELECT COUNT(*) FROM admin_users');
            if ($adminCount > 0 || $envPasscodeSet) {
                jsonResponse(['error' => 'Admin access is already configured. Please sign in.'], 403);
            }
            $created = dbInsertReturningRow(
                'INSERT INTO admin_users (name, email, password_hash) VALUES (?, ?, ?) RETURNING id, name, email, created_at',
                'INSERT INTO admin_users (name, email, password_hash) VALUES (?, ?, ?)',
                [$name !== '' ? $name : 'Intrax Admin', $email, $passwordHash],
                'admin_users'
            );
        }

        $token = signAdminToken([
            'sub' => (string) ($created['id'] ?? '1'),
            'email' => (string) $created['email'],
            'name' => (string) $created['name'],
        ]);
        setSessionCookie($token);
        jsonResponse([
            'token' => $token,
            'admin' => [
                'id' => (int) ($created['id'] ?? 1),
                'name' => (string) $created['name'],
                'email' => (string) $created['email'],
            ],
        ], 201);
    }

    if ($method === 'POST' && $path === '/admin/login') {
        $body = readJsonBody();
        $email = strtolower(trim((string) ($body['email'] ?? '')));
        $password = (string) ($body['password'] ?? '');

        if ($email === '' || $password === '') {
            jsonResponse(['error' => 'Email and password are required.'], 400);
        }

        $envEmail = strtolower(envVal('ADMIN_EMAIL', ''));
        if ($envPasscodeSet && hash_equals($envPasscode, $password)) {
            if ($envEmail === '' || hash_equals($envEmail, $email)) {
                $token = signAdminToken([
                    'sub' => 'env-admin',
                    'email' => $email,
                    'name' => 'Intrax Solutions Admin',
                ]);
                setSessionCookie($token);
                jsonResponse([
                    'token' => $token,
                    'admin' => [
                        'id' => 0,
                        'name' => 'Intrax Solutions Admin',
                        'email' => $email,
                    ],
                ]);
            }
        }

        $seedPassword = envVal('SEED_ADMIN_PASSWORD', '');
        if ($seedPassword !== '' && $email === 'admin@intrexsolutions.com' && hash_equals($seedPassword, $password)) {
            $token = signAdminToken([
                'sub' => '1',
                'email' => $email,
                'name' => 'Faizan Ali',
            ]);
            setSessionCookie($token);
            jsonResponse([
                'token' => $token,
                'admin' => [
                    'id' => 1,
                    'name' => 'Faizan Ali',
                    'email' => $email,
                ],
            ]);
        }

        if ($storage['driver'] === 'json') {
            $found = withJsonStore(static function (array $data) use ($email): ?array {
                foreach (($data['adminUsers'] ?? []) as $u) {
                    if (is_array($u) && strtolower((string) ($u['email'] ?? '')) === $email) {
                        return $u;
                    }
                }
                return null;
            }, false);
        } else {
            $found = dbQueryOne('SELECT id, name, email, password_hash FROM admin_users WHERE email = ? LIMIT 1', [$email]);
        }

        if ($found === null || !password_verify($password, (string) ($found['password_hash'] ?? ''))) {
            jsonResponse(['error' => 'Invalid email or password.'], 401);
        }

        $token = signAdminToken([
            'sub' => (string) $found['id'],
            'email' => (string) $found['email'],
            'name' => (string) $found['name'],
        ]);
        setSessionCookie($token);
        jsonResponse([
            'token' => $token,
            'admin' => [
                'id' => (int) $found['id'],
                'name' => (string) $found['name'],
                'email' => (string) $found['email'],
            ],
        ]);
    }

    if ($method === 'POST' && $path === '/admin/logout') {
        $authHeader = readAuthorizationHeader();
        $bearerToken = str_starts_with($authHeader, 'Bearer ') ? trim(substr($authHeader, 7)) : '';
        $cookieToken = readSessionCookie();

        if ($bearerToken === '' && $cookieToken !== '' && !passesCsrfCheck($method)) {
            jsonResponse(['error' => 'Forbidden: CSRF verification failed'], 403);
        }

        foreach ([$bearerToken, $cookieToken] as $candidate) {
            if ($candidate === '') {
                continue;
            }
            $decoded = verifyAdminToken($candidate);
            if ($decoded !== null && !empty($decoded['jti'])) {
                $expSec = (int) floor(((float) ($decoded['exp'] ?? 0)) / 1000);
                revokeTokenJti((string) $decoded['jti'], $expSec);
            }
        }

        clearSessionCookie();
        jsonResponse(['success' => true]);
    }

    if ($method === 'GET' && $path === '/admin/me') {
        $adminPayload = requireAdmin($method);
        jsonResponse([
            'admin' => [
                'id' => (int) ($adminPayload['sub'] ?? 0),
                'name' => (string) ($adminPayload['name'] ?? 'Admin'),
                'email' => (string) ($adminPayload['email'] ?? ''),
            ],
        ]);
    }

    return false;
}
