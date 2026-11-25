<?php
declare(strict_types=1);

function ensureProtectedDataDir(): string
{
    $dataDir = __DIR__ . '/data';
    if (!is_dir($dataDir)) {
        @mkdir($dataDir, 0755, true);
    }

    $htaccessPath = $dataDir . '/.htaccess';
    if (!is_file($htaccessPath)) {
        $rules = "Options -Indexes\n"
            . "<IfModule mod_authz_core.c>\n  Require all denied\n</IfModule>\n"
            . "<IfModule !mod_authz_core.c>\n  Order allow,deny\n  Deny from all\n</IfModule>\n";
        @file_put_contents($htaccessPath, $rules);
    }

    $indexGuard = $dataDir . '/index.php';
    if (!is_file($indexGuard)) {
        @file_put_contents($indexGuard, "<?php http_response_code(403); exit;\n");
    }

    return $dataDir;
}

function getJsonStorePath(): string
{
    return ensureProtectedDataDir() . '/intrax_data.json';
}

function defaultJsonStoreData(): array
{
    $now = gmdate('Y-m-d\TH:i:s\Z');
    $caseStudies = [];
    foreach (getSeedCaseStudies() as $idx => $item) {
        $caseStudies[] = [
            'id' => $idx + 1,
            'code' => $item['code'],
            'story_label' => $item['storyLabel'],
            'title' => $item['title'],
            'badge' => $item['badge'],
            'store_name' => $item['storeName'],
            'period' => $item['period'],
            'summary' => $item['summary'],
            'image' => $item['image'],
            'metrics' => $item['metrics'],
            'created_at' => $now,
            'updated_at' => $now,
        ];
    }

    $portfolios = [];
    foreach (getSeedPortfolios() as $idx => $item) {
        $portfolios[] = [
            'id' => $idx + 1,
            'name' => $item['name'],
            'slug' => toSlug($item['name']),
            'description' => $item['description'],
            'stats' => $item['stats'],
            'images' => $item['images'],
            'created_at' => $now,
            'updated_at' => $now,
        ];
    }

    $testimonials = [];
    foreach (getSeedTestimonials() as $idx => $item) {
        $testimonials[] = [
            'id' => $idx + 1,
            'name' => $item['name'],
            'role' => $item['role'],
            'company' => $item['company'],
            'rating' => (int) $item['rating'],
            'text' => $item['text'],
            'profile_image' => null,
            'outcome' => $item['outcome'],
            'avatar_bg' => $item['avatarBg'],
            'initials' => $item['initials'],
            'created_at' => $now,
            'updated_at' => $now,
        ];
    }

    return [
        'nextIds' => [
            'caseStudies' => count($caseStudies) + 1,
            'portfolios' => count($portfolios) + 1,
            'testimonials' => count($testimonials) + 1,
            'contactMessages' => 1,
            'adminUsers' => 1,
        ],
        'settings' => [],
        'adminUsers' => [],
        'caseStudies' => $caseStudies,
        'portfolios' => $portfolios,
        'testimonials' => $testimonials,
        'contactMessages' => [],
        'revokedTokens' => [],
    ];
}

function ensureJsonStoreSeeded(): void
{
    $path = getJsonStorePath();
    if (is_file($path) && filesize($path) > 0) {
        return;
    }
    $fp = @fopen($path, 'c+');
    if ($fp === false) {
        return;
    }
    if (flock($fp, LOCK_EX)) {
        clearstatcache(true, $path);
        $raw = stream_get_contents($fp);
        if (!is_string($raw) || trim($raw) === '') {
            $initial = defaultJsonStoreData();
            ftruncate($fp, 0);
            rewind($fp);
            fwrite($fp, (string) json_encode($initial, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE));
            fflush($fp);
        }
        flock($fp, LOCK_UN);
    }
    fclose($fp);
}

function withJsonStore(callable $callback, bool $mutate = false)
{
    ensureJsonStoreSeeded();
    $path = getJsonStorePath();
    $fp = fopen($path, $mutate ? 'c+' : 'r');
    if ($fp === false) {
        throw new \RuntimeException('Unable to open local data store.');
    }

    if (!flock($fp, $mutate ? LOCK_EX : LOCK_SH)) {
        fclose($fp);
        throw new \RuntimeException('Unable to lock local data store.');
    }

    try {
        $raw = stream_get_contents($fp);
        $data = is_string($raw) && trim($raw) !== '' ? json_decode($raw, true) : null;
        if (!is_array($data)) {
            $data = defaultJsonStoreData();
            $mutate = true;
        }
        $result = $callback($data);
        if ($mutate) {
            ftruncate($fp, 0);
            rewind($fp);
            fwrite($fp, (string) json_encode($data, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE));
            fflush($fp);
        }
        return $result;
    } finally {
        flock($fp, LOCK_UN);
        fclose($fp);
    }
}

function translateNamedParamsToPg(string $sql, array $params): array
{
    if (count($params) === 0) {
        return [$sql, []];
    }

    // If sequential integer keys (positional ?), convert ? outside quotes to $1, $2, ...
    $isList = array_keys($params) === range(0, count($params) - 1);
    if ($isList) {
        $index = 0;
        $out = '';
        $len = strlen($sql);
        $inSingle = false;
        for ($i = 0; $i < $len; $i++) {
            $ch = $sql[$i];
            if ($ch === "'") {
                if ($inSingle && $i + 1 < $len && $sql[$i + 1] === "'") {
                    $out .= "''";
                    $i++;
                    continue;
                }
                $inSingle = !$inSingle;
                $out .= $ch;
                continue;
            }
            if (!$inSingle && $ch === '?') {
                $index++;
                $out .= '$' . $index;
                continue;
            }
            $out .= $ch;
        }
        return [$out, array_values($params)];
    }

    // Associative named parameters (:name) avoiding ::casts and '...'
    $ordered = [];
    $out = '';
    $len = strlen($sql);
    $inSingle = false;
    for ($i = 0; $i < $len; $i++) {
        $ch = $sql[$i];
        if ($ch === "'") {
            if ($inSingle && $i + 1 < $len && $sql[$i + 1] === "'") {
                $out .= "''";
                $i++;
                continue;
            }
            $inSingle = !$inSingle;
            $out .= $ch;
            continue;
        }
        if (!$inSingle && $ch === ':' && ($i === 0 || $sql[$i - 1] !== ':') && ($i + 1 >= $len || $sql[$i + 1] !== ':')) {
            if (preg_match('/^:([a-zA-Z_][a-zA-Z0-9_]*)/', substr($sql, $i), $m)) {
                $name = $m[1];
                $ordered[] = array_key_exists($name, $params) ? $params[$name] : (array_key_exists(':' . $name, $params) ? $params[':' . $name] : null);
                $out .= '$' . count($ordered);
                $i += strlen($name);
                continue;
            }
        }
        $out .= $ch;
    }

    return [$out, $ordered];
}

function neonHttpRawQuery(string $dbUrl, string $sql, array $params = []): array
{
    $parts = parse_url($dbUrl);
    if (!is_array($parts) || empty($parts['host'])) {
        throw new \RuntimeException('Invalid DATABASE_URL host.');
    }

    $endpoint = 'https://' . $parts['host'] . '/sql';
    list($pgSql, $pgParams) = translateNamedParamsToPg($sql, $params);

    $payload = json_encode([
        'query' => $pgSql,
        'params' => array_values($pgParams),
    ], JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);

    $ch = curl_init($endpoint);
    if ($ch === false) {
        throw new \RuntimeException('cURL initialization failed.');
    }

    curl_setopt_array($ch, [
        CURLOPT_POST => true,
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_POSTFIELDS => $payload,
        CURLOPT_HTTPHEADER => [
            'Content-Type: application/json',
            'Neon-Connection-String: ' . $dbUrl,
        ],
        CURLOPT_CONNECTTIMEOUT => 8,
        CURLOPT_TIMEOUT => 20,
        CURLOPT_SSL_VERIFYPEER => true,
        CURLOPT_SSL_VERIFYHOST => 2,
    ]);

    $responseBody = curl_exec($ch);
    $curlErr = curl_error($ch);
    $httpCode = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);

    if ($responseBody === false) {
        throw new \RuntimeException('Neon HTTP request failed: ' . $curlErr);
    }

    $decoded = json_decode((string) $responseBody, true);
    if ($httpCode < 200 || $httpCode >= 300) {
        $errMsg = is_array($decoded) && isset($decoded['message'])
            ? (string) $decoded['message']
            : ('Neon SQL HTTP error ' . $httpCode);
        $errCode = is_array($decoded) && isset($decoded['code']) ? (string) $decoded['code'] : '';
        throw new \RuntimeException($errMsg, $errCode === '42P01' ? 42001 : 0);
    }

    return is_array($decoded) ? $decoded : [];
}

function createStorageInstance(): array
{
    $requestedDriver = strtolower(envVal('DB_DRIVER', 'auto'));
    $dbUrl = envVal('DATABASE_URL', envVal('NEON_DATABASE_URL', ''));

    // 1. PostgreSQL via Neon HTTP or PDO pgSQL
    if (($requestedDriver === 'auto' || $requestedDriver === 'neon-http' || $requestedDriver === 'pgsql') && $dbUrl !== '') {
        $parts = parse_url($dbUrl);
        if (is_array($parts) && !empty($parts['host'])) {
            $host = strtolower((string) $parts['host']);
            $useNeonHttp = $requestedDriver === 'neon-http'
                || ($requestedDriver === 'auto' && ((strpos($host, 'neon') !== false || !extension_loaded('pdo_pgsql')) && function_exists('curl_init')));

            if ($useNeonHttp && function_exists('curl_init')) {
                $storage = [
                    'driver' => 'neon-http',
                    'dbUrl' => $dbUrl,
                    'pdo' => null,
                    'key' => md5('neon-http:' . $dbUrl),
                ];
                ensureDbSchemaAndSeed($storage);
                return $storage;
            }

            if (extension_loaded('pdo_pgsql')) {
                $port = $parts['port'] ?? 5432;
                $dbName = ltrim((string) ($parts['path'] ?? '/neondb'), '/');
                $user = isset($parts['user']) ? urldecode((string) $parts['user']) : '';
                $pass = isset($parts['pass']) ? urldecode((string) $parts['pass']) : '';
                $dsn = sprintf('pgsql:host=%s;port=%s;dbname=%s;sslmode=require', $parts['host'], $port, $dbName);
                $pdo = new \PDO($dsn, $user, $pass, [
                    \PDO::ATTR_ERRMODE => \PDO::ERRMODE_EXCEPTION,
                    \PDO::ATTR_DEFAULT_FETCH_MODE => \PDO::FETCH_ASSOC,
                ]);
                $storage = [
                    'driver' => 'pgsql',
                    'dbUrl' => $dbUrl,
                    'pdo' => $pdo,
                    'key' => md5($dsn),
                ];
                ensureDbSchemaAndSeed($storage);
                return $storage;
            }
        }
    }

    // 2. Hostinger MySQL (only if explicitly configured)
    $mysqlDb = envVal('DB_NAME', '');
    $mysqlUser = envVal('DB_USER', '');
    if (($requestedDriver === 'auto' || $requestedDriver === 'mysql') && $mysqlDb !== '' && $mysqlUser !== '' && extension_loaded('pdo_mysql')) {
        $mysqlHost = envVal('DB_HOST', 'localhost');
        $mysqlPort = envVal('DB_PORT', '3306');
        $mysqlPass = envVal('DB_PASSWORD', envVal('DB_PASS', ''));
        $dsn = sprintf('mysql:host=%s;port=%s;dbname=%s;charset=utf8mb4', $mysqlHost, $mysqlPort, $mysqlDb);
        $pdo = new \PDO($dsn, $mysqlUser, $mysqlPass, [
            \PDO::ATTR_ERRMODE => \PDO::ERRMODE_EXCEPTION,
            \PDO::ATTR_DEFAULT_FETCH_MODE => \PDO::FETCH_ASSOC,
        ]);
        $storage = [
            'driver' => 'mysql',
            'dbUrl' => '',
            'pdo' => $pdo,
            'key' => md5($dsn),
        ];
        ensureDbSchemaAndSeed($storage);
        return $storage;
    }

    // 3. Embedded SQLite zero-setup fallback
    if (($requestedDriver === 'auto' || $requestedDriver === 'sqlite') && extension_loaded('pdo_sqlite')) {
        $sqlitePath = ensureProtectedDataDir() . '/intrax.sqlite';
        $pdo = new \PDO('sqlite:' . $sqlitePath, null, null, [
            \PDO::ATTR_ERRMODE => \PDO::ERRMODE_EXCEPTION,
            \PDO::ATTR_DEFAULT_FETCH_MODE => \PDO::FETCH_ASSOC,
        ]);
        $pdo->exec('PRAGMA journal_mode = WAL;');
        $storage = [
            'driver' => 'sqlite',
            'dbUrl' => '',
            'pdo' => $pdo,
            'key' => md5('sqlite:' . $sqlitePath),
        ];
        ensureDbSchemaAndSeed($storage);
        return $storage;
    }

    // 4. Atomic JSON file zero-setup fallback
    ensureJsonStoreSeeded();
    return [
        'driver' => 'json',
        'dbUrl' => '',
        'pdo' => null,
        'key' => 'json',
    ];
}

function getStorage(): array
{
    static $cached = null;
    if ($cached === null) {
        $cached = createStorageInstance();
    }
    return $cached;
}

function dbQueryAll(string $sql, array $params = [], bool $retryOnMissingTable = true): array
{
    $storage = getStorage();
    if ($storage['driver'] === 'neon-http') {
        try {
            $res = neonHttpRawQuery($storage['dbUrl'], $sql, $params);
            return isset($res['rows']) && is_array($res['rows']) ? $res['rows'] : [];
        } catch (\RuntimeException $e) {
            if ($retryOnMissingTable && ($e->getCode() === 42001 || stripos($e->getMessage(), 'does not exist') !== false)) {
                ensureDbSchemaAndSeed($storage, true);
                return dbQueryAll($sql, $params, false);
            }
            throw $e;
        }
    }

    /** @var \PDO $pdo */
    $pdo = $storage['pdo'];
    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);
    return $stmt->fetchAll(\PDO::FETCH_ASSOC) ?: [];
}

function dbQueryOne(string $sql, array $params = []): ?array
{
    $rows = dbQueryAll($sql, $params);
    return count($rows) > 0 ? $rows[0] : null;
}

function dbQueryValue(string $sql, array $params = [])
{
    $row = dbQueryOne($sql, $params);
    if ($row === null) {
        return null;
    }
    $vals = array_values($row);
    return count($vals) > 0 ? $vals[0] : null;
}

function dbExecute(string $sql, array $params = [], bool $retryOnMissingTable = true): void
{
    $storage = getStorage();
    if ($storage['driver'] === 'neon-http') {
        try {
            neonHttpRawQuery($storage['dbUrl'], $sql, $params);
            return;
        } catch (\RuntimeException $e) {
            if ($retryOnMissingTable && ($e->getCode() === 42001 || stripos($e->getMessage(), 'does not exist') !== false)) {
                ensureDbSchemaAndSeed($storage, true);
                dbExecute($sql, $params, false);
                return;
            }
            throw $e;
        }
    }

    /** @var \PDO $pdo */
    $pdo = $storage['pdo'];
    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);
}

function dbInsertReturningRow(string $pgSqlWithReturning, string $genericInsertSql, array $params, string $tableName): array
{
    $storage = getStorage();
    $driver = $storage['driver'];

    if ($driver === 'neon-http' || $driver === 'pgsql') {
        if ($driver === 'neon-http') {
            $res = neonHttpRawQuery($storage['dbUrl'], $pgSqlWithReturning, $params);
            $rows = isset($res['rows']) && is_array($res['rows']) ? $res['rows'] : [];
            return count($rows) > 0 ? $rows[0] : [];
        }
        /** @var \PDO $pdo */
        $pdo = $storage['pdo'];
        $stmt = $pdo->prepare($pgSqlWithReturning);
        $stmt->execute($params);
        $row = $stmt->fetch(\PDO::FETCH_ASSOC);
        return is_array($row) ? $row : [];
    }

    /** @var \PDO $pdo */
    $pdo = $storage['pdo'];
    $stmt = $pdo->prepare($genericInsertSql);
    $stmt->execute($params);
    $lastId = (int) $pdo->lastInsertId();
    $fetchStmt = $pdo->prepare('SELECT * FROM ' . $tableName . ' WHERE id = ? LIMIT 1');
    $fetchStmt->execute([$lastId]);
    $row = $fetchStmt->fetch(\PDO::FETCH_ASSOC);
    return is_array($row) ? $row : [];
}

function runRawSqlForDriver(array $storage, string $sql, array $params = []): array
{
    if ($storage['driver'] === 'neon-http') {
        $res = neonHttpRawQuery($storage['dbUrl'], $sql, $params);
        return isset($res['rows']) && is_array($res['rows']) ? $res['rows'] : [];
    }
    /** @var \PDO $pdo */
    $pdo = $storage['pdo'];
    if (count($params) === 0) {
        $res = $pdo->query($sql);
        if ($res !== false && $res->columnCount() > 0) {
            return $res->fetchAll(\PDO::FETCH_ASSOC) ?: [];
        }
        return [];
    }
    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);
    if ($stmt->columnCount() > 0) {
        return $stmt->fetchAll(\PDO::FETCH_ASSOC) ?: [];
    }
    return [];
}

function ensureDbSchemaAndSeed(array $storage, bool $force = false): void
{
    $driver = $storage['driver'];
    if ($driver === 'json') {
        return;
    }

    $markerPath = ensureProtectedDataDir() . '/.schema_ready_' . $storage['key'];
    if (!$force && is_file($markerPath)) {
        return;
    }

    if ($driver === 'neon-http' || $driver === 'pgsql') {
        $ddlStatements = [
            "CREATE TABLE IF NOT EXISTS app_settings (setting_key VARCHAR(100) PRIMARY KEY, setting_value TEXT NOT NULL)",
            "CREATE TABLE IF NOT EXISTS admin_users (id SERIAL PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL UNIQUE, password_hash TEXT NOT NULL, created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP)",
            "CREATE TABLE IF NOT EXISTS case_studies (id SERIAL PRIMARY KEY, code TEXT NOT NULL, story_label TEXT NOT NULL, title TEXT NOT NULL, badge TEXT NOT NULL, store_name TEXT, period TEXT NOT NULL DEFAULT '', summary TEXT NOT NULL, image TEXT NOT NULL, metrics JSONB NOT NULL DEFAULT '[]'::jsonb, created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP, updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP)",
            "CREATE TABLE IF NOT EXISTS portfolios (id SERIAL PRIMARY KEY, name TEXT NOT NULL, slug TEXT NOT NULL, description TEXT NOT NULL DEFAULT '', stats JSONB NOT NULL DEFAULT '[]'::jsonb, images JSONB NOT NULL DEFAULT '[]'::jsonb, created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP, updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP)",
            "CREATE TABLE IF NOT EXISTS testimonials (id SERIAL PRIMARY KEY, name TEXT NOT NULL, role TEXT NOT NULL, company TEXT NOT NULL DEFAULT '', rating INTEGER NOT NULL DEFAULT 5, text TEXT NOT NULL, profile_image TEXT, outcome TEXT, avatar_bg TEXT NOT NULL DEFAULT 'from-[#102B58] to-[#086CE8]', initials TEXT NOT NULL, created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP, updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP)",
            "CREATE TABLE IF NOT EXISTS contact_messages (id SERIAL PRIMARY KEY, full_name TEXT NOT NULL, email TEXT NOT NULL, phone TEXT NOT NULL, subject TEXT NOT NULL, message TEXT NOT NULL, synced_to_sheet BOOLEAN NOT NULL DEFAULT FALSE, created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP)",
            "CREATE TABLE IF NOT EXISTS revoked_tokens (jti VARCHAR(64) PRIMARY KEY, expires_at BIGINT NOT NULL)",
        ];
    } elseif ($driver === 'mysql') {
        $ddlStatements = [
            "CREATE TABLE IF NOT EXISTS app_settings (setting_key VARCHAR(100) PRIMARY KEY, setting_value TEXT NOT NULL) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4",
            "CREATE TABLE IF NOT EXISTS admin_users (id INT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(255) NOT NULL, email VARCHAR(255) NOT NULL UNIQUE, password_hash TEXT NOT NULL, created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4",
            "CREATE TABLE IF NOT EXISTS case_studies (id INT AUTO_INCREMENT PRIMARY KEY, code VARCHAR(64) NOT NULL, story_label VARCHAR(255) NOT NULL, title VARCHAR(255) NOT NULL, badge VARCHAR(255) NOT NULL, store_name VARCHAR(255) NULL, period VARCHAR(255) NOT NULL DEFAULT '', summary TEXT NOT NULL, image LONGTEXT NOT NULL, metrics LONGTEXT NOT NULL, created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4",
            "CREATE TABLE IF NOT EXISTS portfolios (id INT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(255) NOT NULL, slug VARCHAR(255) NOT NULL, description TEXT NOT NULL, stats LONGTEXT NOT NULL, images LONGTEXT NOT NULL, created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4",
            "CREATE TABLE IF NOT EXISTS testimonials (id INT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(255) NOT NULL, role VARCHAR(255) NOT NULL, company VARCHAR(255) NOT NULL DEFAULT '', rating INT NOT NULL DEFAULT 5, text TEXT NOT NULL, profile_image LONGTEXT NULL, outcome VARCHAR(255) NULL, avatar_bg VARCHAR(255) NOT NULL DEFAULT 'from-[#102B58] to-[#086CE8]', initials VARCHAR(16) NOT NULL, created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4",
            "CREATE TABLE IF NOT EXISTS contact_messages (id INT AUTO_INCREMENT PRIMARY KEY, full_name VARCHAR(255) NOT NULL, email VARCHAR(255) NOT NULL, phone VARCHAR(100) NOT NULL, subject VARCHAR(255) NOT NULL, message TEXT NOT NULL, synced_to_sheet TINYINT(1) NOT NULL DEFAULT 0, created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4",
            "CREATE TABLE IF NOT EXISTS revoked_tokens (jti VARCHAR(64) PRIMARY KEY, expires_at BIGINT NOT NULL) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4",
        ];
    } else {
        $ddlStatements = [
            "CREATE TABLE IF NOT EXISTS app_settings (setting_key TEXT PRIMARY KEY, setting_value TEXT NOT NULL)",
            "CREATE TABLE IF NOT EXISTS admin_users (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, email TEXT NOT NULL UNIQUE, password_hash TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT (datetime('now')))",
            "CREATE TABLE IF NOT EXISTS case_studies (id INTEGER PRIMARY KEY AUTOINCREMENT, code TEXT NOT NULL, story_label TEXT NOT NULL, title TEXT NOT NULL, badge TEXT NOT NULL, store_name TEXT, period TEXT NOT NULL DEFAULT '', summary TEXT NOT NULL, image TEXT NOT NULL, metrics TEXT NOT NULL DEFAULT '[]', created_at TEXT NOT NULL DEFAULT (datetime('now')), updated_at TEXT NOT NULL DEFAULT (datetime('now')))",
            "CREATE TABLE IF NOT EXISTS portfolios (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, slug TEXT NOT NULL, description TEXT NOT NULL DEFAULT '', stats TEXT NOT NULL DEFAULT '[]', images TEXT NOT NULL DEFAULT '[]', created_at TEXT NOT NULL DEFAULT (datetime('now')), updated_at TEXT NOT NULL DEFAULT (datetime('now')))",
            "CREATE TABLE IF NOT EXISTS testimonials (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, role TEXT NOT NULL, company TEXT NOT NULL DEFAULT '', rating INTEGER NOT NULL DEFAULT 5, text TEXT NOT NULL, profile_image TEXT, outcome TEXT, avatar_bg TEXT NOT NULL DEFAULT 'from-[#102B58] to-[#086CE8]', initials TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT (datetime('now')), updated_at TEXT NOT NULL DEFAULT (datetime('now')))",
            "CREATE TABLE IF NOT EXISTS contact_messages (id INTEGER PRIMARY KEY AUTOINCREMENT, full_name TEXT NOT NULL, email TEXT NOT NULL, phone TEXT NOT NULL, subject TEXT NOT NULL, message TEXT NOT NULL, synced_to_sheet INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL DEFAULT (datetime('now')))",
            "CREATE TABLE IF NOT EXISTS revoked_tokens (jti TEXT PRIMARY KEY, expires_at INTEGER NOT NULL)",
        ];
    }

    foreach ($ddlStatements as $ddl) {
        runRawSqlForDriver($storage, $ddl);
    }

    $isPg = ($driver === 'neon-http' || $driver === 'pgsql');
    $countsRow = runRawSqlForDriver(
        $storage,
        'SELECT (SELECT COUNT(*) FROM case_studies) AS cs, (SELECT COUNT(*) FROM portfolios) AS pf, (SELECT COUNT(*) FROM testimonials) AS tm'
    );
    $csCount = (int) ($countsRow[0]['cs'] ?? 0);
    $pfCount = (int) ($countsRow[0]['pf'] ?? 0);
    $tmCount = (int) ($countsRow[0]['tm'] ?? 0);

    if ($csCount === 0) {
        $sql = $isPg
            ? 'INSERT INTO case_studies (code, story_label, title, badge, store_name, period, summary, image, metrics) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?::jsonb)'
            : 'INSERT INTO case_studies (code, story_label, title, badge, store_name, period, summary, image, metrics) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)';
        foreach (getSeedCaseStudies() as $item) {
            runRawSqlForDriver($storage, $sql, [
                $item['code'],
                $item['storyLabel'],
                $item['title'],
                $item['badge'],
                $item['storeName'],
                $item['period'],
                $item['summary'],
                $item['image'],
                json_encode($item['metrics'], JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE),
            ]);
        }
    }

    if ($pfCount === 0) {
        $sql = $isPg
            ? 'INSERT INTO portfolios (name, slug, description, stats, images) VALUES (?, ?, ?, ?::jsonb, ?::jsonb)'
            : 'INSERT INTO portfolios (name, slug, description, stats, images) VALUES (?, ?, ?, ?, ?)';
        foreach (getSeedPortfolios() as $item) {
            runRawSqlForDriver($storage, $sql, [
                $item['name'],
                toSlug($item['name']),
                $item['description'],
                json_encode($item['stats'], JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE),
                json_encode($item['images'], JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE),
            ]);
        }
    }

    if ($tmCount === 0) {
        $sql = 'INSERT INTO testimonials (name, role, company, rating, text, profile_image, outcome, avatar_bg, initials) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)';
        foreach (getSeedTestimonials() as $item) {
            runRawSqlForDriver($storage, $sql, [
                $item['name'],
                $item['role'],
                $item['company'],
                (int) $item['rating'],
                $item['text'],
                null,
                $item['outcome'],
                $item['avatarBg'],
                $item['initials'],
            ]);
        }
    }

    @file_put_contents($markerPath, gmdate('c'));
}
