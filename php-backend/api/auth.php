<?php
declare(strict_types=1);

require_once __DIR__ . '/config.php';

function base64UrlEncode(string $data): string
{
    return rtrim(strtr(base64_encode($data), '+/', '-_'), '=');
}

function base64UrlDecode(string $data): string|false
{
    $remainder = strlen($data) % 4;
    if ($remainder !== 0) {
        $data .= str_repeat('=', 4 - $remainder);
    }
    return base64_decode(strtr($data, '-_', '+/'), true);
}

function getSessionSecret(PDO $pdo): string
{
    static $secret = null;
    if ($secret !== null) {
        return $secret;
    }

    $envSecret = envVal('SESSION_SECRET');
    if ($envSecret !== '') {
        $secret = $envSecret;
        return $secret;
    }

    $stmt = $pdo->prepare('SELECT setting_value FROM app_settings WHERE setting_key = :key LIMIT 1');
    $stmt->execute([':key' => 'session_secret']);
    $existing = $stmt->fetchColumn();
    if (is_string($existing) && strlen($existing) >= 32) {
        $secret = $existing;
        return $secret;
    }

    $generated = bin2hex(random_bytes(32));
    try {
        $driver = strtolower(envVal('DB_DRIVER', 'mysql'));
        if ($driver === 'pgsql') {
            $ins = $pdo->prepare('
                INSERT INTO app_settings (setting_key, setting_value)
                VALUES (:key, :val)
                ON CONFLICT (setting_key) DO NOTHING
            ');
        } else {
            $ins = $pdo->prepare('
                INSERT IGNORE INTO app_settings (setting_key, setting_value)
                VALUES (:key, :val)
            ');
        }
        $ins->execute([':key' => 'session_secret', ':val' => $generated]);
        $stmt->execute([':key' => 'session_secret']);
        $stored = $stmt->fetchColumn();
        $secret = is_string($stored) && $stored !== '' ? $stored : $generated;
    } catch (Throwable) {
        $secret = $generated;
    }

    return $secret;
}

function generateUuidV4(): string
{
    $bytes = random_bytes(16);
    $bytes[6] = chr((ord($bytes[6]) & 0x0f) | 0x40);
    $bytes[8] = chr((ord($bytes[8]) & 0x3f) | 0x80);
    return vsprintf('%s%s-%s-%s-%s-%s%s%s', str_split(bin2hex($bytes), 4));
}

function signAdminToken(PDO $pdo, array $payload): string
{
    $fullPayload = array_merge($payload, [
        'jti' => generateUuidV4(),
        'exp' => (time() + TOKEN_TTL_SECONDS) * 1000,
    ]);
    $encoded = base64UrlEncode((string) json_encode($fullPayload, JSON_UNESCAPED_SLASHES));
    $sig = base64UrlEncode(hash_hmac('sha256', $encoded, getSessionSecret($pdo), true));
    return $encoded . '.' . $sig;
}

function verifyAdminToken(PDO $pdo, string $token): ?array
{
    $parts = explode('.', $token);
    if (count($parts) !== 2) {
        return null;
    }
    [$encoded, $sig] = $parts;
    $expectedSig = base64UrlEncode(hash_hmac('sha256', $encoded, getSessionSecret($pdo), true));
    if (!hash_equals($expectedSig, $sig)) {
        return null;
    }
    $raw = base64UrlDecode($encoded);
    if ($raw === false) {
        return null;
    }
    $parsed = json_decode($raw, true);
    if (!is_array($parsed)) {
        return null;
    }
    $expMs = (int) ($parsed['exp'] ?? 0);
    if ($expMs <= 0 || time() * 1000 > $expMs) {
        return null;
    }
    $jti = (string) ($parsed['jti'] ?? '');
    if ($jti === '') {
        return null;
    }

    try {
        $stmt = $pdo->prepare('SELECT 1 FROM revoked_tokens WHERE jti = :jti LIMIT 1');
        $stmt->execute([':jti' => $jti]);
        if ($stmt->fetchColumn() !== false) {
            return null;
        }
    } catch (Throwable) {
        return null;
    }

    return $parsed;
}

function revokeTokenJti(PDO $pdo, string $jti, int $expMs): void
{
    try {
        $driver = strtolower(envVal('DB_DRIVER', 'mysql'));
        if ($driver === 'pgsql') {
            $stmt = $pdo->prepare('
                INSERT INTO revoked_tokens (jti, expires_at)
                VALUES (:jti, :exp)
                ON CONFLICT (jti) DO NOTHING
            ');
        } else {
            $stmt = $pdo->prepare('
                INSERT IGNORE INTO revoked_tokens (jti, expires_at)
                VALUES (:jti, :exp)
            ');
        }
        $stmt->execute([':jti' => $jti, ':exp' => $expMs]);
        $pdo->prepare('DELETE FROM revoked_tokens WHERE expires_at < :now')->execute([':now' => time() * 1000]);
    } catch (Throwable) {
        // Ignore cleanup failure
    }
}

function isHttpsRequest(): bool
{
    $https = $_SERVER['HTTPS'] ?? '';
    if (!empty($https) && strtolower((string) $https) !== 'off') {
        return true;
    }
    $forwardedProto = strtolower((string) ($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? ''));
    return str_starts_with($forwardedProto, 'https');
}

function setSessionCookie(string $token): void
{
    $isHttps = isHttpsRequest();
    $cookie = sprintf(
        '%s=%s; Path=/; HttpOnly; Max-Age=%d',
        SESSION_COOKIE_NAME,
        rawurlencode($token),
        TOKEN_TTL_SECONDS
    );
    if ($isHttps) {
        $cookie .= '; SameSite=None; Secure';
    } else {
        $cookie .= '; SameSite=Lax';
    }
    header('Set-Cookie: ' . $cookie, false);
}

function clearSessionCookie(): void
{
    $isHttps = isHttpsRequest();
    $cookie = sprintf(
        '%s=; Path=/; HttpOnly; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT',
        SESSION_COOKIE_NAME
    );
    if ($isHttps) {
        $cookie .= '; SameSite=None; Secure';
    } else {
        $cookie .= '; SameSite=Lax';
    }
    header('Set-Cookie: ' . $cookie, false);
}

function getAuthorizationHeader(): string
{
    $candidates = [
        $_SERVER['HTTP_AUTHORIZATION'] ?? '',
        $_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? '',
    ];
    foreach ($candidates as $val) {
        if (is_string($val) && trim($val) !== '') {
            return trim($val);
        }
    }
    if (function_exists('apache_request_headers')) {
        $headers = apache_request_headers();
        if (is_array($headers)) {
            foreach ($headers as $k => $v) {
                if (strtolower((string) $k) === 'authorization') {
                    return trim((string) $v);
                }
            }
        }
    }
    return '';
}

function readSessionCookie(): ?string
{
    $val = $_COOKIE[SESSION_COOKIE_NAME] ?? null;
    if (!is_string($val) || trim($val) === '') {
        return null;
    }
    return trim($val);
}

function passesCsrfCheck(string $method): bool
{
    $upper = strtoupper($method);
    if (!in_array($upper, ['POST', 'PUT', 'PATCH', 'DELETE'], true)) {
        return true;
    }
    if (($_SERVER['HTTP_X_REQUESTED_WITH'] ?? '') === 'XMLHttpRequest') {
        return true;
    }
    $origin = trim((string) ($_SERVER['HTTP_ORIGIN'] ?? ''));
    $host = trim((string) ($_SERVER['HTTP_X_FORWARDED_HOST'] ?? $_SERVER['HTTP_HOST'] ?? ''));
    if ($host !== '' && str_contains($host, ',')) {
        $host = trim(explode(',', $host)[0]);
    }
    if ($origin !== '' && $host !== '') {
        $parsed = parse_url($origin);
        if (is_array($parsed) && !empty($parsed['host'])) {
            $originHost = $parsed['host'] . (isset($parsed['port']) ? ':' . $parsed['port'] : '');
            if (strcasecmp($originHost, $host) === 0) {
                return true;
            }
        }
    }
    return false;
}

function requireAdmin(PDO $pdo, string $method): array
{
    $authHeader = getAuthorizationHeader();
    $bearerToken = str_starts_with($authHeader, 'Bearer ') ? trim(substr($authHeader, 7)) : '';
    $cookieToken = readSessionCookie() ?? '';
    $token = $bearerToken !== '' ? $bearerToken : $cookieToken;
    $usedCookieAuth = $bearerToken === '' && $cookieToken !== '';

    if ($token === '') {
        jsonResponse(['error' => 'Authentication required'], 401);
    }

    if ($usedCookieAuth && !passesCsrfCheck($method)) {
        jsonResponse(['error' => 'Forbidden: CSRF verification failed'], 403);
    }

    $decoded = verifyAdminToken($pdo, $token);
    if ($decoded === null) {
        if ($cookieToken !== '') {
            clearSessionCookie();
        }
        jsonResponse(['error' => 'Invalid or expired session'], 401);
    }

    return $decoded;
}
