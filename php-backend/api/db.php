<?php
declare(strict_types=1);

require_once __DIR__ . '/config.php';
require_once __DIR__ . '/seed_data.php';

function getDatabaseConnection(): ?PDO
{
    static $cached = false;
    static $pdo = null;

    if ($cached) {
        return $pdo;
    }
    $cached = true;

    $driver = strtolower(envVal('DB_DRIVER', 'mysql'));
    $host = envVal('DB_HOST', 'localhost');
    $port = envVal('DB_PORT', $driver === 'pgsql' ? '5432' : '3306');
    $name = envVal('DB_NAME');
    $user = envVal('DB_USER');
    $pass = envVal('DB_PASS');

    if ($name === '' || $user === '') {
        return null;
    }

    try {
        if ($driver === 'pgsql') {
            $dsn = sprintf('pgsql:host=%s;port=%s;dbname=%s', $host, $port, $name);
        } else {
            $dsn = sprintf('mysql:host=%s;port=%s;dbname=%s;charset=utf8mb4', $host, $port, $name);
        }

        $pdo = new PDO($dsn, $user, $pass, [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
        ]);

        ensureTablesExist($pdo, $driver);
        seedDatabaseIfEmpty($pdo);
        return $pdo;
    } catch (Throwable $e) {
        error_log('[Intrax PHP DB Error] ' . $e->getMessage());
        $pdo = null;
        return null;
    }
}

function ensureTablesExist(PDO $pdo, string $driver): void
{
    $statements = $driver === 'pgsql'
        ? [
            "CREATE TABLE IF NOT EXISTS app_settings (
                setting_key TEXT PRIMARY KEY,
                setting_value TEXT NOT NULL
            )",
            "CREATE TABLE IF NOT EXISTS admin_users (
                id SERIAL PRIMARY KEY,
                name TEXT NOT NULL,
                email TEXT NOT NULL UNIQUE,
                password_hash TEXT NOT NULL,
                created_at TIMESTAMP NOT NULL DEFAULT NOW()
            )",
            "CREATE TABLE IF NOT EXISTS case_studies (
                id SERIAL PRIMARY KEY,
                code TEXT NOT NULL,
                story_label TEXT NOT NULL,
                title TEXT NOT NULL,
                badge TEXT NOT NULL,
                store_name TEXT,
                period TEXT NOT NULL DEFAULT '',
                summary TEXT NOT NULL,
                image TEXT NOT NULL,
                metrics JSONB NOT NULL DEFAULT '[]'::jsonb,
                created_at TIMESTAMP NOT NULL DEFAULT NOW(),
                updated_at TIMESTAMP NOT NULL DEFAULT NOW()
            )",
            "CREATE TABLE IF NOT EXISTS portfolios (
                id SERIAL PRIMARY KEY,
                name TEXT NOT NULL,
                slug TEXT NOT NULL,
                description TEXT NOT NULL DEFAULT '',
                stats JSONB NOT NULL DEFAULT '[]'::jsonb,
                images JSONB NOT NULL DEFAULT '[]'::jsonb,
                created_at TIMESTAMP NOT NULL DEFAULT NOW(),
                updated_at TIMESTAMP NOT NULL DEFAULT NOW()
            )",
            "CREATE TABLE IF NOT EXISTS testimonials (
                id SERIAL PRIMARY KEY,
                name TEXT NOT NULL,
                role TEXT NOT NULL,
                company TEXT NOT NULL DEFAULT '',
                rating INTEGER NOT NULL DEFAULT 5,
                text TEXT NOT NULL,
                profile_image TEXT,
                outcome TEXT,
                avatar_bg TEXT NOT NULL DEFAULT 'from-[#102B58] to-[#086CE8]',
                initials TEXT NOT NULL,
                created_at TIMESTAMP NOT NULL DEFAULT NOW(),
                updated_at TIMESTAMP NOT NULL DEFAULT NOW()
            )",
            "CREATE TABLE IF NOT EXISTS contact_messages (
                id SERIAL PRIMARY KEY,
                full_name TEXT NOT NULL,
                email TEXT NOT NULL,
                phone TEXT NOT NULL,
                subject TEXT NOT NULL,
                message TEXT NOT NULL,
                synced_to_sheet BOOLEAN NOT NULL DEFAULT FALSE,
                created_at TIMESTAMP NOT NULL DEFAULT NOW()
            )",
            "CREATE TABLE IF NOT EXISTS revoked_tokens (
                jti VARCHAR(64) PRIMARY KEY,
                expires_at BIGINT NOT NULL
            )",
        ]
        : [
            "CREATE TABLE IF NOT EXISTS app_settings (
                setting_key VARCHAR(100) PRIMARY KEY,
                setting_value TEXT NOT NULL
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci",
            "CREATE TABLE IF NOT EXISTS admin_users (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(150) NOT NULL,
                email VARCHAR(190) NOT NULL UNIQUE,
                password_hash VARCHAR(255) NOT NULL,
                created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci",
            "CREATE TABLE IF NOT EXISTS case_studies (
                id INT AUTO_INCREMENT PRIMARY KEY,
                code VARCHAR(32) NOT NULL,
                story_label VARCHAR(190) NOT NULL,
                title VARCHAR(190) NOT NULL,
                badge VARCHAR(120) NOT NULL,
                store_name VARCHAR(190) NULL,
                period VARCHAR(120) NOT NULL DEFAULT '',
                summary TEXT NOT NULL,
                image MEDIUMTEXT NOT NULL,
                metrics LONGTEXT NOT NULL,
                created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
                updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci",
            "CREATE TABLE IF NOT EXISTS portfolios (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(190) NOT NULL,
                slug VARCHAR(190) NOT NULL,
                description VARCHAR(255) NOT NULL DEFAULT '',
                stats LONGTEXT NOT NULL,
                images LONGTEXT NOT NULL,
                created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
                updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci",
            "CREATE TABLE IF NOT EXISTS testimonials (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(150) NOT NULL,
                role VARCHAR(150) NOT NULL,
                company VARCHAR(190) NOT NULL DEFAULT '',
                rating INT NOT NULL DEFAULT 5,
                text TEXT NOT NULL,
                profile_image MEDIUMTEXT NULL,
                outcome VARCHAR(190) NULL,
                avatar_bg VARCHAR(120) NOT NULL DEFAULT 'from-[#102B58] to-[#086CE8]',
                initials VARCHAR(16) NOT NULL,
                created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
                updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci",
            "CREATE TABLE IF NOT EXISTS contact_messages (
                id INT AUTO_INCREMENT PRIMARY KEY,
                full_name VARCHAR(150) NOT NULL,
                email VARCHAR(190) NOT NULL,
                phone VARCHAR(60) NOT NULL,
                subject VARCHAR(220) NOT NULL,
                message TEXT NOT NULL,
                synced_to_sheet TINYINT(1) NOT NULL DEFAULT 0,
                created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci",
            "CREATE TABLE IF NOT EXISTS revoked_tokens (
                jti VARCHAR(64) PRIMARY KEY,
                expires_at BIGINT NOT NULL
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci",
        ];

    foreach ($statements as $sql) {
        $pdo->exec($sql);
    }
}

function seedDatabaseIfEmpty(PDO $pdo): void
{
    $csCount = (int) $pdo->query('SELECT COUNT(*) FROM case_studies')->fetchColumn();
    if ($csCount === 0) {
        $stmt = $pdo->prepare('
            INSERT INTO case_studies (code, story_label, title, badge, store_name, period, summary, image, metrics)
            VALUES (:code, :story_label, :title, :badge, :store_name, :period, :summary, :image, :metrics)
        ');
        foreach (getSeedCaseStudies() as $cs) {
            $stmt->execute([
                ':code' => $cs['code'],
                ':story_label' => $cs['storyLabel'],
                ':title' => $cs['title'],
                ':badge' => $cs['badge'],
                ':store_name' => $cs['storeName'],
                ':period' => $cs['period'],
                ':summary' => $cs['summary'],
                ':image' => $cs['image'],
                ':metrics' => json_encode($cs['metrics'], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES),
            ]);
        }
    }

    $pfCount = (int) $pdo->query('SELECT COUNT(*) FROM portfolios')->fetchColumn();
    if ($pfCount === 0) {
        $stmt = $pdo->prepare('
            INSERT INTO portfolios (name, slug, description, stats, images)
            VALUES (:name, :slug, :description, :stats, :images)
        ');
        foreach (getSeedPortfolios() as $pf) {
            $stmt->execute([
                ':name' => $pf['name'],
                ':slug' => toSlug($pf['name']),
                ':description' => $pf['description'],
                ':stats' => json_encode($pf['stats'], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES),
                ':images' => json_encode($pf['images'], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES),
            ]);
        }
    }

    $tCount = (int) $pdo->query('SELECT COUNT(*) FROM testimonials')->fetchColumn();
    if ($tCount === 0) {
        $stmt = $pdo->prepare('
            INSERT INTO testimonials (name, role, company, rating, text, profile_image, outcome, avatar_bg, initials)
            VALUES (:name, :role, :company, :rating, :text, :profile_image, :outcome, :avatar_bg, :initials)
        ');
        foreach (getSeedTestimonials() as $t) {
            $stmt->execute([
                ':name' => $t['name'],
                ':role' => $t['role'],
                ':company' => $t['company'],
                ':rating' => $t['rating'],
                ':text' => $t['text'],
                ':profile_image' => null,
                ':outcome' => $t['outcome'],
                ':avatar_bg' => $t['avatarBg'],
                ':initials' => $t['initials'],
            ]);
        }
    }

    $seedPassword = envVal('SEED_ADMIN_PASSWORD');
    if ($seedPassword !== '') {
        $defaultEmail = envVal('ADMIN_EMAIL', 'admin@intrexsolutions.com');
        $check = $pdo->prepare('SELECT id FROM admin_users WHERE email = :email LIMIT 1');
        $check->execute([':email' => strtolower($defaultEmail)]);
        if (!$check->fetch()) {
            $insert = $pdo->prepare('
                INSERT INTO admin_users (name, email, password_hash)
                VALUES (:name, :email, :password_hash)
            ');
            $insert->execute([
                ':name' => 'Faizan Ali',
                ':email' => strtolower($defaultEmail),
                ':password_hash' => password_hash($seedPassword, PASSWORD_DEFAULT),
            ]);
        }
    }
}

function formatCaseStudyRow(array $row): array
{
    $metrics = is_string($row['metrics'] ?? null)
        ? json_decode($row['metrics'], true)
        : ($row['metrics'] ?? []);

    return [
        'id' => (int) $row['id'],
        'code' => (string) $row['code'],
        'storyLabel' => (string) $row['story_label'],
        'title' => (string) $row['title'],
        'badge' => (string) $row['badge'],
        'storeName' => $row['store_name'] !== null && $row['store_name'] !== '' ? (string) $row['store_name'] : null,
        'period' => (string) ($row['period'] ?? ''),
        'summary' => (string) $row['summary'],
        'image' => (string) $row['image'],
        'metrics' => is_array($metrics) ? $metrics : [],
        'createdAt' => toIsoDateTime($row['created_at'] ?? null),
        'updatedAt' => toIsoDateTime($row['updated_at'] ?? null),
    ];
}

function formatPortfolioRow(array $row): array
{
    $stats = is_string($row['stats'] ?? null)
        ? json_decode($row['stats'], true)
        : ($row['stats'] ?? []);
    $images = is_string($row['images'] ?? null)
        ? json_decode($row['images'], true)
        : ($row['images'] ?? []);

    return [
        'id' => (int) $row['id'],
        'name' => (string) $row['name'],
        'slug' => (string) $row['slug'],
        'description' => (string) ($row['description'] ?? ''),
        'stats' => is_array($stats) ? $stats : [],
        'images' => is_array($images) ? $images : [],
        'createdAt' => toIsoDateTime($row['created_at'] ?? null),
        'updatedAt' => toIsoDateTime($row['updated_at'] ?? null),
    ];
}

function formatTestimonialRow(array $row): array
{
    return [
        'id' => (int) $row['id'],
        'name' => (string) $row['name'],
        'role' => (string) $row['role'],
        'company' => (string) ($row['company'] ?? ''),
        'rating' => (int) $row['rating'],
        'text' => (string) $row['text'],
        'profileImage' => $row['profile_image'] !== null && $row['profile_image'] !== '' ? (string) $row['profile_image'] : null,
        'outcome' => $row['outcome'] !== null && $row['outcome'] !== '' ? (string) $row['outcome'] : null,
        'avatarBg' => (string) ($row['avatar_bg'] ?? AVATAR_GRADIENTS[0]),
        'initials' => (string) $row['initials'],
        'createdAt' => toIsoDateTime($row['created_at'] ?? null),
        'updatedAt' => toIsoDateTime($row['updated_at'] ?? null),
    ];
}

function formatContactMessageRow(array $row): array
{
    return [
        'id' => (int) $row['id'],
        'fullName' => (string) $row['full_name'],
        'email' => (string) $row['email'],
        'phone' => (string) $row['phone'],
        'subject' => (string) $row['subject'],
        'message' => (string) $row['message'],
        'syncedToSheet' => (bool) $row['synced_to_sheet'],
        'createdAt' => toIsoDateTime($row['created_at'] ?? null),
    ];
}
