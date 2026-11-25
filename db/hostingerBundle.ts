import fs from 'node:fs';
import path from 'node:path';
import type { Plugin } from 'vite';
import {
  INITIAL_CASE_STUDIES,
  INITIAL_PORTFOLIOS,
  INITIAL_TESTIMONIALS,
} from './seedData';

const IMAGE_ASSET_MAP: Record<string, string> = {
  'agency_analytics_dashboard.jpg': 'results.webp',
  'case_study_revenue_chart.jpg': 'images.jfif',
  'case_study_meta_roas.jpg': 'images1.jfif',
  'brand_portfolio_showcase.jpg': 'images2.jfif',
};

const MANIFEST_JSON = JSON.stringify(
  {
    name: 'Intrax Solutions',
    short_name: 'Intrax',
    description:
      'Digital Solutions & E-Commerce Scaling Agency — Shopify & WordPress engineering, Meta Ads, SEO, and performance marketing.',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    background_color: '#080D18',
    theme_color: '#086CE8',
    icons: [
      {
        src: '/logo.svg',
        sizes: 'any',
        type: 'image/svg+xml',
        purpose: 'any maskable',
      },
    ],
  },
  null,
  2
);

const HOSTINGER_ENV_TEMPLATE = `# Hostinger PHP Zero-Setup Configuration
# No MySQL database or SQL import is required!
# By default, data is stored automatically inside api/data/ (SQLite / JSON).
# Only fill DB_NAME and DB_USER below if you ever want to switch to external MySQL.

DB_DRIVER=auto
DB_HOST=localhost
DB_PORT=3306
DB_NAME=
DB_USER=
DB_PASS=

# Optional: Set a strong random secret for admin session tokens (leave blank to auto-generate)
SESSION_SECRET=

# Optional: Set fixed admin login credentials (or leave blank to set up admin on first visit to /admin/login)
ADMIN_EMAIL=
ADMIN_PASSCODE=

# Optional: Google Sheets Apps Script Webhook URL for contact form syncing
GOOGLE_SHEETS_WEBHOOK_URL=
`;

const ROOT_HTACCESS = `Options -Indexes
DirectoryIndex index.html index.php

# Block direct web access to .env, SQL/SQLite files, logs, and internal data files
<FilesMatch "^(\\.env(\\..*)?|.*\\.sql|.*\\.sqlite3?|.*\\.db|.*\\.log|composer\\.(json|lock)|package(-lock)?\\.json)$">
  <IfModule mod_authz_core.c>
    Require all denied
  </IfModule>
  <IfModule !mod_authz_core.c>
    Order allow,deny
    Deny from all
  </IfModule>
</FilesMatch>

<IfModule mod_headers.c>
  Header always set X-Content-Type-Options "nosniff"
  Header always set X-Frame-Options "SAMEORIGIN"
  Header always set Referrer-Policy "strict-origin-when-cross-origin"

  <Files "sw.js">
    Header set Cache-Control "no-cache, no-store, must-revalidate"
    Header set Pragma "no-cache"
    Header set Expires "0"
  </Files>
</IfModule>

<IfModule mod_rewrite.c>
  RewriteEngine On

  # Pass Authorization header through Apache/LiteSpeed FastCGI to PHP
  RewriteCond %{HTTP:Authorization} ^(.*)
  RewriteRule .* - [E=HTTP_AUTHORIZATION:%1]

  # Block direct HTTP access to internal PHP modules and database storage directory
  RewriteRule ^api/data(?:/.*)?$ - [F,L]
  RewriteRule ^api/(config|db|auth|xlsx|seed_data)\\.php$ - [F,L]

  # Route all /api/* endpoints to PHP front controller
  RewriteRule ^api(?:/(.*))?$ api/index.php [QSA,L]

  # Serve existing files and directories directly
  RewriteCond %{REQUEST_FILENAME} -f [OR]
  RewriteCond %{REQUEST_FILENAME} -d
  RewriteRule ^ - [L]

  # React Router SPA fallback
  RewriteRule ^ index.html [L]
</IfModule>
`;

const API_HTACCESS = `Options -Indexes

<FilesMatch "^(config|db|auth|xlsx|seed_data)\\.php$|\\.(sql|sqlite3?|db|json)$">
  <IfModule mod_authz_core.c>
    Require all denied
  </IfModule>
  <IfModule !mod_authz_core.c>
    Order allow,deny
    Deny from all
  </IfModule>
</FilesMatch>

<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteCond %{HTTP:Authorization} ^(.*)
  RewriteRule .* - [E=HTTP_AUTHORIZATION:%1]
  RewriteRule ^data(?:/.*)?$ - [F,L]
</IfModule>
`;

const DATA_HTACCESS = `<IfModule mod_authz_core.c>
  Require all denied
</IfModule>
<IfModule !mod_authz_core.c>
  Order allow,deny
  Deny from all
</IfModule>
`;

function buildSeedDataPhp(): string {
  const caseStudiesJson = JSON.stringify(INITIAL_CASE_STUDIES, null, 2);
  const portfoliosJson = JSON.stringify(INITIAL_PORTFOLIOS, null, 2);
  const testimonialsJson = JSON.stringify(INITIAL_TESTIMONIALS, null, 2);

  return `<?php
declare(strict_types=1);

function getSeedCaseStudies(): array
{
    $json = <<<'INTRAX_CASE_STUDIES_JSON'
${caseStudiesJson}
INTRAX_CASE_STUDIES_JSON;
    $decoded = json_decode($json, true);
    return is_array($decoded) ? $decoded : [];
}

function getSeedPortfolios(): array
{
    $json = <<<'INTRAX_PORTFOLIOS_JSON'
${portfoliosJson}
INTRAX_PORTFOLIOS_JSON;
    $decoded = json_decode($json, true);
    return is_array($decoded) ? $decoded : [];
}

function getSeedTestimonials(): array
{
    $json = <<<'INTRAX_TESTIMONIALS_JSON'
${testimonialsJson}
INTRAX_TESTIMONIALS_JSON;
    $decoded = json_decode($json, true);
    return is_array($decoded) ? $decoded : [];
}
`;
}

const CONFIG_PHP = `<?php
declare(strict_types=1);

@ini_set('display_errors', '0');

const TOKEN_TTL_SECONDS = 60 * 60 * 24 * 30; // 30 days
const SESSION_COOKIE_NAME = 'intrax_admin_session';

const AVATAR_GRADIENTS = [
    'from-[#102B58] to-[#086CE8]',
    'from-[#086CE8] to-[#0B8FF3]',
    'from-[#102B58] to-[#0B8FF3]',
    'from-[#0D1524] to-[#086CE8]',
];

function loadEnvFile(string $filePath): void
{
    if (!is_file($filePath) || !is_readable($filePath)) {
        return;
    }

    $lines = file($filePath, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
    if ($lines === false) {
        return;
    }

    foreach ($lines as $line) {
        $trimmed = trim($line);
        if ($trimmed === '' || str_starts_with($trimmed, '#')) {
            continue;
        }
        $eqPos = strpos($trimmed, '=');
        if ($eqPos === false || $eqPos === 0) {
            continue;
        }
        $key = trim(substr($trimmed, 0, $eqPos));
        $val = trim(substr($trimmed, $eqPos + 1));

        if (
            (str_starts_with($val, '"') && str_ends_with($val, '"') && strlen($val) >= 2) ||
            (str_starts_with($val, "'") && str_ends_with($val, "'") && strlen($val) >= 2)
        ) {
            $val = substr($val, 1, -1);
        }

        if ($key !== '' && getenv($key) === false) {
            $_ENV[$key] = $val;
            $_SERVER[$key] = $val;
            putenv($key . '=' . $val);
        }
    }
}

loadEnvFile(dirname(__DIR__) . '/.env');

function envVal(string $key, string $default = ''): string
{
    $val = $_ENV[$key] ?? $_SERVER[$key] ?? getenv($key);
    if ($val === false || $val === null) {
        return $default;
    }
    $trimmed = trim((string) $val);
    return $trimmed !== '' ? $trimmed : $default;
}

function jsonResponse(mixed $data, int $status = 200): never
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('X-Content-Type-Options: nosniff');
    header('Cache-Control: no-store');
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function readJsonBody(): array
{
    $raw = file_get_contents('php://input');
    if ($raw === false || trim($raw) === '') {
        return $_POST ?: [];
    }
    $decoded = json_decode($raw, true);
    return is_array($decoded) ? $decoded : [];
}

function isSafeImageSource(mixed $value, bool $allowEmpty = false): bool
{
    if (!is_string($value)) {
        return false;
    }
    $trimmed = trim($value);
    if ($trimmed === '') {
        return $allowEmpty;
    }
    if (str_starts_with($trimmed, '/images/') && !str_contains($trimmed, '..')) {
        return true;
    }
    if (preg_match('/^data:image\\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+\\/=]+$/', $trimmed) === 1) {
        return strlen($trimmed) <= 6_000_000;
    }
    $parts = parse_url($trimmed);
    if (!is_array($parts) || empty($parts['scheme']) || empty($parts['host'])) {
        return false;
    }
    $scheme = strtolower($parts['scheme']);
    return $scheme === 'https' || $scheme === 'http';
}

function isSafeWebhookUrl(string $value): bool
{
    $parts = parse_url(trim($value));
    if (!is_array($parts) || empty($parts['scheme']) || empty($parts['host'])) {
        return false;
    }
    if (strtolower($parts['scheme']) !== 'https') {
        return false;
    }
    $host = strtolower($parts['host']);
    if ($host === 'localhost' || $host === '127.0.0.1' || $host === '::1') {
        return false;
    }
    $ip = gethostbyname($host);
    if (filter_var($ip, FILTER_VALIDATE_IP, FILTER_FLAG_NO_PRIV_RANGE | FILTER_FLAG_NO_RES_RANGE) === false) {
        return false;
    }
    return true;
}

function toSlug(string $name): string
{
    $s = strtolower(trim($name));
    $s = preg_replace('/[^a-z0-9\\s-]/', '', $s) ?? '';
    $s = preg_replace('/\\s+/', '-', $s) ?? '';
    $s = preg_replace('/-+/', '-', $s) ?? '';
    return trim($s, '-');
}

function getInitials(string $name): string
{
    $parts = preg_split('/\\s+/', trim($name), -1, PREG_SPLIT_NO_EMPTY);
    if (!$parts || count($parts) === 0) {
        return 'IS';
    }
    if (count($parts) === 1) {
        return strtoupper(substr($parts[0], 0, 2));
    }
    return strtoupper(substr($parts[0], 0, 1) . substr($parts[count($parts) - 1], 0, 1));
}

function toIsoDateTime(?string $value): string
{
    if (!$value) {
        return gmdate('Y-m-d\\TH:i:s.000\\Z');
    }
    try {
        $dt = new DateTimeImmutable($value, new DateTimeZone('UTC'));
        return $dt->format('Y-m-d\\TH:i:s.000\\Z');
    } catch (Throwable) {
        return $value;
    }
}
`;

const DB_PHP = `<?php
declare(strict_types=1);

require_once __DIR__ . '/config.php';
require_once __DIR__ . '/seed_data.php';

/**
 * Storage handle returned by getStorage():
 * [
 *   'driver' => 'mysql' | 'pgsql' | 'sqlite' | 'json',
 *   'pdo' => ?PDO,
 *   'jsonPath' => string,
 * ]
 */
function getStorage(): array
{
    static $cached = null;
    if ($cached !== null) {
        return $cached;
    }

    $dataDir = __DIR__ . '/data';
    if (!is_dir($dataDir)) {
        @mkdir($dataDir, 0755, true);
    }

    $requestedDriver = strtolower(envVal('DB_DRIVER', 'auto'));
    $host = envVal('DB_HOST', 'localhost');
    $port = envVal('DB_PORT', $requestedDriver === 'pgsql' ? '5432' : '3306');
    $name = envVal('DB_NAME');
    $user = envVal('DB_USER');
    $pass = envVal('DB_PASS');

    // 1. Optional external MySQL / PostgreSQL if configured in .env
    if ($name !== '' && $user !== '' && in_array($requestedDriver, ['auto', 'mysql', 'pgsql'], true)) {
        $sqlDriver = $requestedDriver === 'pgsql' ? 'pgsql' : 'mysql';
        try {
            $dsn = $sqlDriver === 'pgsql'
                ? sprintf('pgsql:host=%s;port=%s;dbname=%s', $host, $port, $name)
                : sprintf('mysql:host=%s;port=%s;dbname=%s;charset=utf8mb4', $host, $port, $name);

            $pdo = new PDO($dsn, $user, $pass, [
                PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                PDO::ATTR_EMULATE_PREPARES => false,
            ]);

            ensureTablesExist($pdo, $sqlDriver);
            seedDatabaseIfEmpty($pdo);
            $cached = ['driver' => $sqlDriver, 'pdo' => $pdo, 'jsonPath' => ''];
            return $cached;
        } catch (Throwable $e) {
            error_log('[Intrax External DB Fallback] ' . $e->getMessage());
        }
    }

    // 2. Zero-Setup SQLite (auto-created inside api/data/intrax.sqlite)
    if ($requestedDriver !== 'json' && class_exists('PDO') && in_array('sqlite', PDO::getAvailableDrivers(), true)) {
        try {
            $sqlitePath = $dataDir . '/intrax.sqlite';
            $pdo = new PDO('sqlite:' . $sqlitePath, null, null, [
                PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                PDO::ATTR_EMULATE_PREPARES => false,
            ]);
            @$pdo->exec('PRAGMA journal_mode = WAL');
            @$pdo->exec('PRAGMA busy_timeout = 5000');

            ensureTablesExist($pdo, 'sqlite');
            seedDatabaseIfEmpty($pdo);
            $cached = ['driver' => 'sqlite', 'pdo' => $pdo, 'jsonPath' => ''];
            return $cached;
        } catch (Throwable $e) {
            error_log('[Intrax SQLite Fallback] ' . $e->getMessage());
        }
    }

    // 3. Universal Zero-Setup Atomic JSON Store Fallback (api/data/intrax_data.json)
    $jsonPath = $dataDir . '/intrax_data.json';
    ensureJsonStoreSeeded($jsonPath);
    $cached = ['driver' => 'json', 'pdo' => null, 'jsonPath' => $jsonPath];
    return $cached;
}

function ensureTablesExist(PDO $pdo, string $driver): void
{
    if ($driver === 'sqlite') {
        $statements = [
            "CREATE TABLE IF NOT EXISTS app_settings (
                setting_key TEXT PRIMARY KEY,
                setting_value TEXT NOT NULL
            )",
            "CREATE TABLE IF NOT EXISTS admin_users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                email TEXT NOT NULL UNIQUE,
                password_hash TEXT NOT NULL,
                created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
            )",
            "CREATE TABLE IF NOT EXISTS case_studies (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                code TEXT NOT NULL,
                story_label TEXT NOT NULL,
                title TEXT NOT NULL,
                badge TEXT NOT NULL,
                store_name TEXT,
                period TEXT NOT NULL DEFAULT '',
                summary TEXT NOT NULL,
                image TEXT NOT NULL,
                metrics TEXT NOT NULL DEFAULT '[]',
                created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
                updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
            )",
            "CREATE TABLE IF NOT EXISTS portfolios (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                slug TEXT NOT NULL,
                description TEXT NOT NULL DEFAULT '',
                stats TEXT NOT NULL DEFAULT '[]',
                images TEXT NOT NULL DEFAULT '[]',
                created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
                updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
            )",
            "CREATE TABLE IF NOT EXISTS testimonials (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                role TEXT NOT NULL,
                company TEXT NOT NULL DEFAULT '',
                rating INTEGER NOT NULL DEFAULT 5,
                text TEXT NOT NULL,
                profile_image TEXT,
                outcome TEXT,
                avatar_bg TEXT NOT NULL DEFAULT 'from-[#102B58] to-[#086CE8]',
                initials TEXT NOT NULL,
                created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
                updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
            )",
            "CREATE TABLE IF NOT EXISTS contact_messages (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                full_name TEXT NOT NULL,
                email TEXT NOT NULL,
                phone TEXT NOT NULL,
                subject TEXT NOT NULL,
                message TEXT NOT NULL,
                synced_to_sheet INTEGER NOT NULL DEFAULT 0,
                created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
            )",
            "CREATE TABLE IF NOT EXISTS revoked_tokens (
                jti TEXT PRIMARY KEY,
                expires_at INTEGER NOT NULL
            )",
        ];
    } elseif ($driver === 'pgsql') {
        $statements = [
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
        ];
    } else {
        $statements = [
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
    }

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

// ---------------- JSON Store Helpers (Universal Fallback) ----------------

function buildInitialJsonState(): array
{
    $now = gmdate('Y-m-d\\TH:i:s.000\\Z');
    $caseStudies = [];
    foreach (getSeedCaseStudies() as $idx => $cs) {
        $caseStudies[] = [
            'id' => $idx + 1,
            'code' => $cs['code'],
            'storyLabel' => $cs['storyLabel'],
            'title' => $cs['title'],
            'badge' => $cs['badge'],
            'storeName' => $cs['storeName'],
            'period' => $cs['period'],
            'summary' => $cs['summary'],
            'image' => $cs['image'],
            'metrics' => $cs['metrics'],
            'createdAt' => $now,
            'updatedAt' => $now,
        ];
    }

    $portfolios = [];
    foreach (getSeedPortfolios() as $idx => $pf) {
        $portfolios[] = [
            'id' => $idx + 1,
            'name' => $pf['name'],
            'slug' => toSlug($pf['name']),
            'description' => $pf['description'],
            'stats' => $pf['stats'],
            'images' => $pf['images'],
            'createdAt' => $now,
            'updatedAt' => $now,
        ];
    }

    $testimonials = [];
    foreach (getSeedTestimonials() as $idx => $t) {
        $testimonials[] = [
            'id' => $idx + 1,
            'name' => $t['name'],
            'role' => $t['role'],
            'company' => $t['company'],
            'rating' => (int) $t['rating'],
            'text' => $t['text'],
            'profileImage' => null,
            'outcome' => $t['outcome'],
            'avatarBg' => $t['avatarBg'],
            'initials' => $t['initials'],
            'createdAt' => $now,
            'updatedAt' => $now,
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

function withJsonStore(string $jsonPath, callable $callback, bool $write = false): mixed
{
    $fp = fopen($jsonPath, 'c+');
    if ($fp === false) {
        throw new RuntimeException('Cannot open storage file');
    }

    flock($fp, $write ? LOCK_EX : LOCK_SH);
    try {
        $raw = stream_get_contents($fp);
        $data = is_string($raw) && trim($raw) !== '' ? json_decode($raw, true) : null;
        if (!is_array($data)) {
            $data = buildInitialJsonState();
            $write = true;
        }

        $result = $callback($data);

        if ($write) {
            ftruncate($fp, 0);
            rewind($fp);
            fwrite($fp, (string) json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_PRETTY_PRINT));
            fflush($fp);
        }

        return $result;
    } finally {
        flock($fp, LOCK_UN);
        fclose($fp);
    }
}

function ensureJsonStoreSeeded(string $jsonPath): void
{
    if (!is_file($jsonPath) || filesize($jsonPath) === 0) {
        withJsonStore($jsonPath, static function (array &$data): void {
            // Initialized inside withJsonStore when empty
        }, true);
    }
}

// ---------------- Row Formatters ----------------

function formatCaseStudyRow(array $row): array
{
    $metrics = is_string($row['metrics'] ?? null)
        ? json_decode($row['metrics'], true)
        : ($row['metrics'] ?? []);

    return [
        'id' => (int) $row['id'],
        'code' => (string) $row['code'],
        'storyLabel' => (string) ($row['story_label'] ?? $row['storyLabel'] ?? ''),
        'title' => (string) $row['title'],
        'badge' => (string) $row['badge'],
        'storeName' => ($row['store_name'] ?? $row['storeName'] ?? null) ?: null,
        'period' => (string) ($row['period'] ?? ''),
        'summary' => (string) $row['summary'],
        'image' => (string) $row['image'],
        'metrics' => is_array($metrics) ? $metrics : [],
        'createdAt' => toIsoDateTime($row['created_at'] ?? $row['createdAt'] ?? null),
        'updatedAt' => toIsoDateTime($row['updated_at'] ?? $row['updatedAt'] ?? null),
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
        'createdAt' => toIsoDateTime($row['created_at'] ?? $row['createdAt'] ?? null),
        'updatedAt' => toIsoDateTime($row['updated_at'] ?? $row['updatedAt'] ?? null),
    ];
}

function formatTestimonialRow(array $row): array
{
    $profileImg = $row['profile_image'] ?? $row['profileImage'] ?? null;
    $outcome = $row['outcome'] ?? null;

    return [
        'id' => (int) $row['id'],
        'name' => (string) $row['name'],
        'role' => (string) $row['role'],
        'company' => (string) ($row['company'] ?? ''),
        'rating' => (int) $row['rating'],
        'text' => (string) $row['text'],
        'profileImage' => $profileImg !== null && $profileImg !== '' ? (string) $profileImg : null,
        'outcome' => $outcome !== null && $outcome !== '' ? (string) $outcome : null,
        'avatarBg' => (string) ($row['avatar_bg'] ?? $row['avatarBg'] ?? AVATAR_GRADIENTS[0]),
        'initials' => (string) $row['initials'],
        'createdAt' => toIsoDateTime($row['created_at'] ?? $row['createdAt'] ?? null),
        'updatedAt' => toIsoDateTime($row['updated_at'] ?? $row['updatedAt'] ?? null),
    ];
}

function formatContactMessageRow(array $row): array
{
    return [
        'id' => (int) $row['id'],
        'fullName' => (string) ($row['full_name'] ?? $row['fullName'] ?? ''),
        'email' => (string) $row['email'],
        'phone' => (string) $row['phone'],
        'subject' => (string) $row['subject'],
        'message' => (string) $row['message'],
        'syncedToSheet' => (bool) ($row['synced_to_sheet'] ?? $row['syncedToSheet'] ?? false),
        'createdAt' => toIsoDateTime($row['created_at'] ?? $row['createdAt'] ?? null),
    ];
}
`;

const AUTH_PHP = `<?php
declare(strict_types=1);

require_once __DIR__ . '/config.php';
require_once __DIR__ . '/db.php';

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

function getSessionSecret(array $storage): string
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

    if ($storage['driver'] === 'json') {
        $secret = withJsonStore($storage['jsonPath'], static function (array &$data): string {
            $existing = (string) ($data['settings']['session_secret'] ?? '');
            if (strlen($existing) >= 32) {
                return $existing;
            }
            $generated = bin2hex(random_bytes(32));
            $data['settings']['session_secret'] = $generated;
            return $generated;
        }, true);
        return $secret;
    }

    $pdo = $storage['pdo'];
    $driver = $storage['driver'];

    $stmt = $pdo->prepare('SELECT setting_value FROM app_settings WHERE setting_key = :key LIMIT 1');
    $stmt->execute([':key' => 'session_secret']);
    $existing = $stmt->fetchColumn();
    if (is_string($existing) && strlen($existing) >= 32) {
        $secret = $existing;
        return $secret;
    }

    $generated = bin2hex(random_bytes(32));
    try {
        if ($driver === 'pgsql') {
            $ins = $pdo->prepare('
                INSERT INTO app_settings (setting_key, setting_value)
                VALUES (:key, :val)
                ON CONFLICT (setting_key) DO NOTHING
            ');
        } elseif ($driver === 'sqlite') {
            $ins = $pdo->prepare('
                INSERT OR IGNORE INTO app_settings (setting_key, setting_value)
                VALUES (:key, :val)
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

function signAdminToken(array $storage, array $payload): string
{
    $fullPayload = array_merge($payload, [
        'jti' => generateUuidV4(),
        'exp' => (time() + TOKEN_TTL_SECONDS) * 1000,
    ]);
    $encoded = base64UrlEncode((string) json_encode($fullPayload, JSON_UNESCAPED_SLASHES));
    $sig = base64UrlEncode(hash_hmac('sha256', $encoded, getSessionSecret($storage), true));
    return $encoded . '.' . $sig;
}

function verifyAdminToken(array $storage, string $token): ?array
{
    $parts = explode('.', $token);
    if (count($parts) !== 2) {
        return null;
    }
    [$encoded, $sig] = $parts;
    $expectedSig = base64UrlEncode(hash_hmac('sha256', $encoded, getSessionSecret($storage), true));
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

    if ($storage['driver'] === 'json') {
        $isRevoked = withJsonStore($storage['jsonPath'], static function (array $data) use ($jti): bool {
            return isset($data['revokedTokens'][$jti]);
        }, false);
        return $isRevoked ? null : $parsed;
    }

    try {
        $stmt = $storage['pdo']->prepare('SELECT 1 FROM revoked_tokens WHERE jti = :jti LIMIT 1');
        $stmt->execute([':jti' => $jti]);
        if ($stmt->fetchColumn() !== false) {
            return null;
        }
    } catch (Throwable) {
        return null;
    }

    return $parsed;
}

function revokeTokenJti(array $storage, string $jti, int $expMs): void
{
    if ($storage['driver'] === 'json') {
        try {
            withJsonStore($storage['jsonPath'], static function (array &$data) use ($jti, $expMs): void {
                $nowMs = time() * 1000;
                $data['revokedTokens'][$jti] = $expMs;
                foreach ($data['revokedTokens'] as $key => $exp) {
                    if ((int) $exp < $nowMs) {
                        unset($data['revokedTokens'][$key]);
                    }
                }
            }, true);
        } catch (Throwable) {
            // Ignore
        }
        return;
    }

    try {
        $pdo = $storage['pdo'];
        $driver = $storage['driver'];
        if ($driver === 'pgsql') {
            $stmt = $pdo->prepare('
                INSERT INTO revoked_tokens (jti, expires_at)
                VALUES (:jti, :exp)
                ON CONFLICT (jti) DO NOTHING
            ');
        } elseif ($driver === 'sqlite') {
            $stmt = $pdo->prepare('
                INSERT OR IGNORE INTO revoked_tokens (jti, expires_at)
                VALUES (:jti, :exp)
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

function requireAdmin(array $storage, string $method): array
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

    $decoded = verifyAdminToken($storage, $token);
    if ($decoded === null) {
        if ($cookieToken !== '') {
            clearSessionCookie();
        }
        jsonResponse(['error' => 'Invalid or expired session'], 401);
    }

    return $decoded;
}
`;

const XLSX_PHP = `<?php
declare(strict_types=1);

function xmlEsc(string $text): string
{
    return htmlspecialchars($text, ENT_QUOTES | ENT_XML1, 'UTF-8');
}

function buildContactMessagesXlsx(array $rows): array
{
    $headers = [
        'ID',
        'Full Name',
        'Email',
        'Phone',
        'Subject',
        'Message',
        'Google Sheet Synced',
        'Submitted At',
    ];

    $allRows = [$headers];
    foreach ($rows as $r) {
        $allRows[] = [
            (string) ($r['id'] ?? ''),
            (string) ($r['fullName'] ?? ''),
            (string) ($r['email'] ?? ''),
            (string) ($r['phone'] ?? ''),
            (string) ($r['subject'] ?? ''),
            (string) ($r['message'] ?? ''),
            !empty($r['syncedToSheet']) ? 'Yes' : 'No',
            (string) ($r['createdAt'] ?? ''),
        ];
    }

    if (class_exists('ZipArchive')) {
        $tmpFile = tempnam(sys_get_temp_dir(), 'intrax_xlsx_');
        if ($tmpFile !== false) {
            $zip = new ZipArchive();
            if ($zip->open($tmpFile, ZipArchive::CREATE | ZipArchive::OVERWRITE) === true) {
                $zip->addFromString('[Content_Types].xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
</Types>');

                $zip->addFromString('_rels/.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>');

                $zip->addFromString('xl/_rels/workbook.xml.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>');

                $zip->addFromString('xl/workbook.xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets>
    <sheet name="Contact Messages" sheetId="1" r:id="rId1"/>
  </sheets>
</workbook>');

                $zip->addFromString('xl/styles.xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <fonts count="2">
    <font><sz val="11"/><name val="Calibri"/></font>
    <font><b/><color rgb="FFFFFFFF"/><sz val="11"/><name val="Calibri"/></font>
  </fonts>
  <fills count="3">
    <fill><patternFill patternType="none"/></fill>
    <fill><patternFill patternType="gray125"/></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FF102B58"/></patternFill></fill>
  </fills>
  <borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>
  <cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
  <cellXfs count="2">
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>
    <xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/>
  </cellXfs>
</styleSheet>');

                $cols = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
                $sheetRowsXml = '';
                foreach ($allRows as $rIdx => $rowValues) {
                    $rowNum = $rIdx + 1;
                    $styleAttr = $rIdx === 0 ? ' s="1"' : '';
                    $sheetRowsXml .= '<row r="' . $rowNum . '">';
                    foreach ($rowValues as $cIdx => $val) {
                        $cellRef = $cols[$cIdx] . $rowNum;
                        $sheetRowsXml .= '<c r="' . $cellRef . '" t="inlineStr"' . $styleAttr . '><is><t xml:space="preserve">' . xmlEsc($val) . '</t></is></c>';
                    }
                    $sheetRowsXml .= '</row>';
                }

                $sheetXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <cols>
    <col min="1" max="1" width="10" customWidth="1"/>
    <col min="2" max="2" width="25" customWidth="1"/>
    <col min="3" max="3" width="32" customWidth="1"/>
    <col min="4" max="4" width="22" customWidth="1"/>
    <col min="5" max="5" width="30" customWidth="1"/>
    <col min="6" max="6" width="55" customWidth="1"/>
    <col min="7" max="7" width="20" customWidth="1"/>
    <col min="8" max="8" width="26" customWidth="1"/>
  </cols>
  <sheetData>' . $sheetRowsXml . '</sheetData>
</worksheet>';

                $zip->addFromString('xl/worksheets/sheet1.xml', $sheetXml);
                $zip->close();

                $binary = file_get_contents($tmpFile);
                @unlink($tmpFile);
                if ($binary !== false) {
                    return [
                        'contentType' => 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
                        'filename' => 'intrax-solutions-messages.xlsx',
                        'body' => $binary,
                    ];
                }
            }
            @unlink($tmpFile);
        }
    }

    $fh = fopen('php://temp', 'r+');
    if ($fh !== false) {
        fwrite($fh, "\\xEF\\xBB\\xBF");
        foreach ($allRows as $rowValues) {
            fputcsv($fh, $rowValues);
        }
        rewind($fh);
        $csv = stream_get_contents($fh);
        fclose($fh);
        return [
            'contentType' => 'text/csv; charset=utf-8',
            'filename' => 'intrax-solutions-messages.csv',
            'body' => $csv !== false ? $csv : '',
        ];
    }

    return [
        'contentType' => 'text/plain; charset=utf-8',
        'filename' => 'intrax-solutions-messages.txt',
        'body' => '',
    ];
}
`;

const INDEX_PHP = `<?php
declare(strict_types=1);

require_once __DIR__ . '/config.php';
require_once __DIR__ . '/db.php';
require_once __DIR__ . '/auth.php';
require_once __DIR__ . '/xlsx.php';

$method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');
$requestPath = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';

// Extract route path relative to /api (works at root or in subdirectories)
$apiPos = strpos($requestPath, '/api');
$route = $apiPos !== false ? substr($requestPath, $apiPos + 4) : $requestPath;
$route = '/' . trim($route, '/');

if ($method === 'OPTIONS') {
    http_response_code(204);
    exit;
}

$storage = getStorage();
$isJson = $storage['driver'] === 'json';
$pdo = $storage['pdo'];
$jsonPath = $storage['jsonPath'];

// ---------------- Health ----------------
if ($method === 'GET' && $route === '/health') {
    try {
        if ($isJson) {
            $csCount = withJsonStore($jsonPath, static fn(array $d): int => count($d['caseStudies']));
        } else {
            $csCount = (int) $pdo->query('SELECT COUNT(*) FROM case_studies')->fetchColumn();
        }
        jsonResponse([
            'status' => 'ok',
            'dbConfigured' => true,
            'driver' => $storage['driver'],
            'caseStudiesCount' => $csCount,
        ]);
    } catch (Throwable) {
        jsonResponse(['status' => 'error'], 500);
    }
}

// ---------------- Public APIs ----------------
if ($method === 'GET' && $route === '/case-studies') {
    if ($isJson) {
        $rows = withJsonStore($jsonPath, static fn(array $d): array => $d['caseStudies']);
        jsonResponse(array_map('formatCaseStudyRow', $rows));
    }
    $rows = $pdo->query('SELECT * FROM case_studies ORDER BY id ASC')->fetchAll();
    jsonResponse(array_map('formatCaseStudyRow', $rows));
}

if ($method === 'GET' && $route === '/portfolios') {
    if ($isJson) {
        $rows = withJsonStore($jsonPath, static fn(array $d): array => $d['portfolios']);
        jsonResponse(array_map('formatPortfolioRow', $rows));
    }
    $rows = $pdo->query('SELECT * FROM portfolios ORDER BY id ASC')->fetchAll();
    jsonResponse(array_map('formatPortfolioRow', $rows));
}

if ($method === 'GET' && $route === '/testimonials') {
    if ($isJson) {
        $rows = withJsonStore($jsonPath, static fn(array $d): array => $d['testimonials']);
        jsonResponse(array_map('formatTestimonialRow', $rows));
    }
    $rows = $pdo->query('SELECT * FROM testimonials ORDER BY id ASC')->fetchAll();
    jsonResponse(array_map('formatTestimonialRow', $rows));
}

if ($method === 'POST' && $route === '/contact') {
    $body = readJsonBody();
    $fullName = trim((string) ($body['fullName'] ?? ''));
    $email = strtolower(trim((string) ($body['email'] ?? '')));
    $phone = trim((string) ($body['phone'] ?? ''));
    $subject = trim((string) ($body['subject'] ?? ''));
    $message = trim((string) ($body['message'] ?? ''));

    if (mb_strlen($fullName) < 2 || mb_strlen($fullName) > 120) {
        jsonResponse(['error' => 'Please provide a valid full name.'], 400);
    }
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        jsonResponse(['error' => 'Please provide a valid email address.'], 400);
    }
    if (mb_strlen($phone) < 7 || mb_strlen($phone) > 40) {
        jsonResponse(['error' => 'Please provide a valid phone number.'], 400);
    }
    if (mb_strlen($subject) < 2 || mb_strlen($subject) > 200) {
        jsonResponse(['error' => 'Please provide a message subject.'], 400);
    }
    if (mb_strlen($message) < 5 || mb_strlen($message) > 5000) {
        jsonResponse(['error' => 'Please enter a valid project message.'], 400);
    }

    try {
        if ($isJson) {
            $insertedId = withJsonStore($jsonPath, static function (array &$d) use ($fullName, $email, $phone, $subject, $message): int {
                $id = (int) ($d['nextIds']['contactMessages'] ?? 1);
                $d['nextIds']['contactMessages'] = $id + 1;
                array_unshift($d['contactMessages'], [
                    'id' => $id,
                    'fullName' => $fullName,
                    'email' => $email,
                    'phone' => $phone,
                    'subject' => $subject,
                    'message' => $message,
                    'syncedToSheet' => false,
                    'createdAt' => gmdate('Y-m-d\\TH:i:s.000\\Z'),
                ]);
                return $id;
            }, true);
        } else {
            $stmt = $pdo->prepare('
                INSERT INTO contact_messages (full_name, email, phone, subject, message, synced_to_sheet)
                VALUES (:full_name, :email, :phone, :subject, :message, 0)
            ');
            $stmt->execute([
                ':full_name' => $fullName,
                ':email' => $email,
                ':phone' => $phone,
                ':subject' => $subject,
                ':message' => $message,
            ]);
            $insertedId = (int) $pdo->lastInsertId();
        }

        $syncedToSheet = false;
        $sheetWebhookUrl = envVal('GOOGLE_SHEETS_WEBHOOK_URL');
        if ($sheetWebhookUrl !== '' && isSafeWebhookUrl($sheetWebhookUrl)) {
            $payloadJson = json_encode([
                'id' => $insertedId,
                'fullName' => $fullName,
                'email' => $email,
                'phone' => $phone,
                'subject' => $subject,
                'message' => $message,
                'createdAt' => gmdate('c'),
            ], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);

            if (function_exists('curl_init') && $payloadJson !== false) {
                $ch = curl_init($sheetWebhookUrl);
                if ($ch !== false) {
                    curl_setopt_array($ch, [
                        CURLOPT_POST => true,
                        CURLOPT_POSTFIELDS => $payloadJson,
                        CURLOPT_HTTPHEADER => ['Content-Type: application/json'],
                        CURLOPT_RETURNTRANSFER => true,
                        CURLOPT_TIMEOUT => 5,
                        CURLOPT_SSL_VERIFYPEER => true,
                    ]);
                    curl_exec($ch);
                    $httpCode = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
                    curl_close($ch);
                    if ($httpCode >= 200 && $httpCode < 300) {
                        $syncedToSheet = true;
                        if ($isJson) {
                            withJsonStore($jsonPath, static function (array &$d) use ($insertedId): void {
                                foreach ($d['contactMessages'] as &$m) {
                                    if ((int) $m['id'] === $insertedId) {
                                        $m['syncedToSheet'] = true;
                                        break;
                                    }
                                }
                            }, true);
                        } else {
                            $upd = $pdo->prepare('UPDATE contact_messages SET synced_to_sheet = 1 WHERE id = :id');
                            $upd->execute([':id' => $insertedId]);
                        }
                    }
                }
            }
        }

        jsonResponse([
            'message' => 'Message submitted successfully.',
            'id' => $insertedId,
            'syncedToSheet' => $syncedToSheet,
        ], 201);
    } catch (Throwable) {
        jsonResponse(['error' => 'Failed to save your message. Please try again.'], 500);
    }
}

// ---------------- Admin Auth APIs ----------------
if ($method === 'GET' && $route === '/admin/status') {
    $envPasscodeSet = envVal('ADMIN_PASSCODE') !== '';
    $adminCount = $isJson
        ? withJsonStore($jsonPath, static fn(array $d): int => count($d['adminUsers']))
        : (int) $pdo->query('SELECT COUNT(*) FROM admin_users')->fetchColumn();
    jsonResponse([
        'needsClaim' => $adminCount === 0 && !$envPasscodeSet,
        'envConfigured' => $envPasscodeSet,
    ]);
}

if ($method === 'POST' && $route === '/admin/claim') {
    $envPasscodeSet = envVal('ADMIN_PASSCODE') !== '';
    $adminCount = $isJson
        ? withJsonStore($jsonPath, static fn(array $d): int => count($d['adminUsers']))
        : (int) $pdo->query('SELECT COUNT(*) FROM admin_users')->fetchColumn();
    if ($adminCount > 0 || $envPasscodeSet) {
        jsonResponse(['error' => 'Admin access is already configured. Please sign in.'], 403);
    }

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

    $passwordHash = password_hash($password, PASSWORD_DEFAULT);
    $displayName = $name !== '' ? $name : 'Intrax Admin';

    if ($isJson) {
        $createdId = withJsonStore($jsonPath, static function (array &$d) use ($displayName, $email, $passwordHash): int {
            $id = (int) ($d['nextIds']['adminUsers'] ?? 1);
            $d['nextIds']['adminUsers'] = $id + 1;
            $d['adminUsers'][] = [
                'id' => $id,
                'name' => $displayName,
                'email' => $email,
                'password_hash' => $passwordHash,
                'created_at' => gmdate('Y-m-d\\TH:i:s.000\\Z'),
            ];
            return $id;
        }, true);
    } else {
        $stmt = $pdo->prepare('INSERT INTO admin_users (name, email, password_hash) VALUES (:name, :email, :password_hash)');
        $stmt->execute([
            ':name' => $displayName,
            ':email' => $email,
            ':password_hash' => $passwordHash,
        ]);
        $createdId = (int) $pdo->lastInsertId();
    }

    $token = signAdminToken($storage, [
        'sub' => (string) $createdId,
        'email' => $email,
        'name' => $displayName,
    ]);

    setSessionCookie($token);
    jsonResponse([
        'token' => $token,
        'admin' => ['id' => $createdId, 'name' => $displayName, 'email' => $email],
    ], 201);
}

if ($method === 'POST' && $route === '/admin/login') {
    $body = readJsonBody();
    $email = strtolower(trim((string) ($body['email'] ?? '')));
    $password = (string) ($body['password'] ?? '');

    if ($email === '' || $password === '') {
        jsonResponse(['error' => 'Email and password are required.'], 400);
    }

    $envPasscode = envVal('ADMIN_PASSCODE');
    $envEmail = strtolower(envVal('ADMIN_EMAIL'));
    if ($envPasscode !== '' && hash_equals($envPasscode, $password)) {
        if ($envEmail === '' || hash_equals($envEmail, $email)) {
            $token = signAdminToken($storage, [
                'sub' => 'env-admin',
                'email' => $email,
                'name' => 'Intrax Solutions Admin',
            ]);
            setSessionCookie($token);
            jsonResponse([
                'token' => $token,
                'admin' => ['id' => 0, 'name' => 'Intrax Solutions Admin', 'email' => $email],
            ]);
        }
    }

    if ($isJson) {
        $admin = withJsonStore($jsonPath, static function (array $d) use ($email): ?array {
            foreach ($d['adminUsers'] as $u) {
                if (strtolower((string) ($u['email'] ?? '')) === $email) {
                    return $u;
                }
            }
            return null;
        });
    } else {
        $stmt = $pdo->prepare('SELECT * FROM admin_users WHERE email = :email LIMIT 1');
        $stmt->execute([':email' => $email]);
        $admin = $stmt->fetch() ?: null;
    }

    if (!$admin || !password_verify($password, (string) $admin['password_hash'])) {
        jsonResponse(['error' => 'Invalid email or password.'], 401);
    }

    $token = signAdminToken($storage, [
        'sub' => (string) $admin['id'],
        'email' => (string) $admin['email'],
        'name' => (string) $admin['name'],
    ]);

    setSessionCookie($token);
    jsonResponse([
        'token' => $token,
        'admin' => [
            'id' => (int) $admin['id'],
            'name' => (string) $admin['name'],
            'email' => (string) $admin['email'],
        ],
    ]);
}

if ($method === 'POST' && $route === '/admin/logout') {
    $authHeader = getAuthorizationHeader();
    $bearerToken = str_starts_with($authHeader, 'Bearer ') ? trim(substr($authHeader, 7)) : '';
    $cookieToken = readSessionCookie() ?? '';

    if ($bearerToken === '' && $cookieToken !== '' && !passesCsrfCheck($method)) {
        jsonResponse(['error' => 'Forbidden: CSRF verification failed'], 403);
    }

    foreach ([$bearerToken, $cookieToken] as $candidate) {
        if ($candidate === '') {
            continue;
        }
        $decoded = verifyAdminToken($storage, $candidate);
        if ($decoded && !empty($decoded['jti'])) {
            revokeTokenJti($storage, (string) $decoded['jti'], (int) ($decoded['exp'] ?? 0));
        }
    }

    clearSessionCookie();
    jsonResponse(['success' => true]);
}

if ($method === 'GET' && $route === '/admin/me') {
    $adminPayload = requireAdmin($storage, $method);
    jsonResponse([
        'admin' => [
            'id' => is_numeric($adminPayload['sub'] ?? '') ? (int) $adminPayload['sub'] : 0,
            'name' => (string) ($adminPayload['name'] ?? 'Administrator'),
            'email' => (string) ($adminPayload['email'] ?? ''),
        ],
    ]);
}

// ---------------- Admin Stats ----------------
if ($method === 'GET' && $route === '/admin/stats') {
    requireAdmin($storage, $method);

    if ($isJson) {
        $stats = withJsonStore($jsonPath, static function (array $d): array {
            $recent = array_slice($d['contactMessages'], 0, 5);
            return [
                'totalCaseStudies' => count($d['caseStudies']),
                'totalPortfolios' => count($d['portfolios']),
                'totalReviews' => count($d['testimonials']),
                'totalMessages' => count($d['contactMessages']),
                'recentMessages' => array_map('formatContactMessageRow', $recent),
            ];
        });
        jsonResponse($stats);
    }

    $totalCaseStudies = (int) $pdo->query('SELECT COUNT(*) FROM case_studies')->fetchColumn();
    $totalPortfolios = (int) $pdo->query('SELECT COUNT(*) FROM portfolios')->fetchColumn();
    $totalReviews = (int) $pdo->query('SELECT COUNT(*) FROM testimonials')->fetchColumn();
    $totalMessages = (int) $pdo->query('SELECT COUNT(*) FROM contact_messages')->fetchColumn();

    $recentRows = $pdo->query('SELECT * FROM contact_messages ORDER BY created_at DESC, id DESC LIMIT 5')->fetchAll();

    jsonResponse([
        'totalCaseStudies' => $totalCaseStudies,
        'totalPortfolios' => $totalPortfolios,
        'totalReviews' => $totalReviews,
        'totalMessages' => $totalMessages,
        'recentMessages' => array_map('formatContactMessageRow', $recentRows),
    ]);
}

// ---------------- Admin Case Studies CRUD ----------------
if ($method === 'POST' && $route === '/admin/case-studies') {
    requireAdmin($storage, $method);

    $body = readJsonBody();
    $countExisting = $isJson
        ? withJsonStore($jsonPath, static fn(array $d): int => count($d['caseStudies']))
        : (int) $pdo->query('SELECT COUNT(*) FROM case_studies')->fetchColumn();
    $nextNum = str_pad((string) ($countExisting + 1), 2, '0', STR_PAD_LEFT);

    $title = trim((string) ($body['title'] ?? "Case Study {$nextNum}"));
    $storyLabel = trim((string) ($body['storyLabel'] ?? "Success Story {$nextNum}"));
    $code = trim((string) ($body['code'] ?? $nextNum));
    $badge = trim((string) ($body['badge'] ?? ''));
    $storeNameRaw = trim((string) ($body['storeName'] ?? ''));
    $storeName = $storeNameRaw !== '' ? $storeNameRaw : null;
    $period = trim((string) ($body['period'] ?? ''));
    $summary = trim((string) ($body['summary'] ?? ''));
    $image = trim((string) ($body['image'] ?? ''));
    $rawMetrics = is_array($body['metrics'] ?? null) ? $body['metrics'] : [];

    if ($title === '' || $badge === '' || $summary === '') {
        jsonResponse(['error' => 'Title, badge metric, and description are required.'], 400);
    }
    if (!isSafeImageSource($image, false)) {
        jsonResponse(['error' => 'Please provide a valid single image URL or upload an image.'], 400);
    }

    $metrics = [];
    foreach ($rawMetrics as $m) {
        if (!is_array($m)) continue;
        $label = trim((string) ($m['label'] ?? ''));
        $value = trim((string) ($m['value'] ?? ''));
        if ($label !== '' && $value !== '') {
            $metrics[] = ['label' => $label, 'value' => $value];
        }
        if (count($metrics) >= 8) break;
    }

    if ($isJson) {
        $created = withJsonStore($jsonPath, static function (array &$d) use ($code, $storyLabel, $title, $badge, $storeName, $period, $summary, $image, $metrics): array {
            $id = (int) ($d['nextIds']['caseStudies'] ?? 1);
            $d['nextIds']['caseStudies'] = $id + 1;
            $now = gmdate('Y-m-d\\TH:i:s.000\\Z');
            $record = [
                'id' => $id,
                'code' => $code,
                'storyLabel' => $storyLabel,
                'title' => $title,
                'badge' => $badge,
                'storeName' => $storeName,
                'period' => $period,
                'summary' => $summary,
                'image' => $image,
                'metrics' => $metrics,
                'createdAt' => $now,
                'updatedAt' => $now,
            ];
            $d['caseStudies'][] = $record;
            return $record;
        }, true);
        jsonResponse(formatCaseStudyRow($created), 201);
    }

    $stmt = $pdo->prepare('
        INSERT INTO case_studies (code, story_label, title, badge, store_name, period, summary, image, metrics)
        VALUES (:code, :story_label, :title, :badge, :store_name, :period, :summary, :image, :metrics)
    ');
    $stmt->execute([
        ':code' => $code,
        ':story_label' => $storyLabel,
        ':title' => $title,
        ':badge' => $badge,
        ':store_name' => $storeName,
        ':period' => $period,
        ':summary' => $summary,
        ':image' => $image,
        ':metrics' => json_encode($metrics, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES),
    ]);

    $id = (int) $pdo->lastInsertId();
    $sel = $pdo->prepare('SELECT * FROM case_studies WHERE id = :id');
    $sel->execute([':id' => $id]);
    $created = $sel->fetch();
    jsonResponse($created ? formatCaseStudyRow($created) : ['id' => $id], 201);
}

if (preg_match('#^/admin/case-studies/(\\d+)$#', $route, $matches) === 1) {
    $id = (int) $matches[1];
    requireAdmin($storage, $method);

    if ($method === 'PUT') {
        $body = readJsonBody();
        $title = trim((string) ($body['title'] ?? ''));
        $storyLabel = trim((string) ($body['storyLabel'] ?? $title));
        $badge = trim((string) ($body['badge'] ?? ''));
        $storeNameRaw = trim((string) ($body['storeName'] ?? ''));
        $storeName = $storeNameRaw !== '' ? $storeNameRaw : null;
        $period = trim((string) ($body['period'] ?? ''));
        $summary = trim((string) ($body['summary'] ?? ''));
        $image = trim((string) ($body['image'] ?? ''));
        $rawMetrics = is_array($body['metrics'] ?? null) ? $body['metrics'] : [];

        if ($title === '' || $badge === '' || $summary === '') {
            jsonResponse(['error' => 'Title, badge, and summary are required.'], 400);
        }
        if (!isSafeImageSource($image, false)) {
            jsonResponse(['error' => 'Please provide a valid image.'], 400);
        }

        $metrics = [];
        foreach ($rawMetrics as $m) {
            if (!is_array($m)) continue;
            $label = trim((string) ($m['label'] ?? ''));
            $value = trim((string) ($m['value'] ?? ''));
            if ($label !== '' && $value !== '') {
                $metrics[] = ['label' => $label, 'value' => $value];
            }
            if (count($metrics) >= 8) break;
        }

        if ($isJson) {
            $updated = withJsonStore($jsonPath, static function (array &$d) use ($id, $storyLabel, $title, $badge, $storeName, $period, $summary, $image, $metrics): ?array {
                foreach ($d['caseStudies'] as &$cs) {
                    if ((int) $cs['id'] === $id) {
                        $cs['storyLabel'] = $storyLabel !== '' ? $storyLabel : $title;
                        $cs['title'] = $title;
                        $cs['badge'] = $badge;
                        $cs['storeName'] = $storeName;
                        $cs['period'] = $period;
                        $cs['summary'] = $summary;
                        $cs['image'] = $image;
                        $cs['metrics'] = $metrics;
                        $cs['updatedAt'] = gmdate('Y-m-d\\TH:i:s.000\\Z');
                        return $cs;
                    }
                }
                return null;
            }, true);
            if (!$updated) {
                jsonResponse(['error' => 'Case study not found'], 404);
            }
            jsonResponse(formatCaseStudyRow($updated));
        }

        $stmt = $pdo->prepare('
            UPDATE case_studies
            SET story_label = :story_label, title = :title, badge = :badge, store_name = :store_name,
                period = :period, summary = :summary, image = :image, metrics = :metrics, updated_at = CURRENT_TIMESTAMP
            WHERE id = :id
        ');
        $stmt->execute([
            ':story_label' => $storyLabel !== '' ? $storyLabel : $title,
            ':title' => $title,
            ':badge' => $badge,
            ':store_name' => $storeName,
            ':period' => $period,
            ':summary' => $summary,
            ':image' => $image,
            ':metrics' => json_encode($metrics, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES),
            ':id' => $id,
        ]);

        $sel = $pdo->prepare('SELECT * FROM case_studies WHERE id = :id');
        $sel->execute([':id' => $id]);
        $updated = $sel->fetch();
        if (!$updated) {
            jsonResponse(['error' => 'Case study not found'], 404);
        }
        jsonResponse(formatCaseStudyRow($updated));
    }

    if ($method === 'DELETE') {
        if ($isJson) {
            $deleted = withJsonStore($jsonPath, static function (array &$d) use ($id): bool {
                foreach ($d['caseStudies'] as $idx => $cs) {
                    if ((int) $cs['id'] === $id) {
                        array_splice($d['caseStudies'], $idx, 1);
                        return true;
                    }
                }
                return false;
            }, true);
            if (!$deleted) {
                jsonResponse(['error' => 'Case study not found'], 404);
            }
            jsonResponse(['deletedId' => $id]);
        }

        $stmt = $pdo->prepare('DELETE FROM case_studies WHERE id = :id');
        $stmt->execute([':id' => $id]);
        if ($stmt->rowCount() === 0) {
            jsonResponse(['error' => 'Case study not found'], 404);
        }
        jsonResponse(['deletedId' => $id]);
    }
}

// ---------------- Admin Portfolios CRUD ----------------
if ($method === 'POST' && $route === '/admin/portfolios') {
    requireAdmin($storage, $method);

    $body = readJsonBody();
    $name = trim((string) ($body['name'] ?? ''));
    $description = trim((string) ($body['description'] ?? ''));
    $rawStats = is_array($body['stats'] ?? null) ? $body['stats'] : [];
    $rawImages = is_array($body['images'] ?? null) ? $body['images'] : [];

    if ($name === '') {
        jsonResponse(['error' => 'Portfolio brand name is required.'], 400);
    }

    $images = [];
    foreach ($rawImages as $img) {
        $trimmed = trim((string) $img);
        if (isSafeImageSource($trimmed, false)) {
            $images[] = $trimmed;
        }
        if (count($images) >= 12) break;
    }

    if (count($images) === 0) {
        jsonResponse(['error' => 'Please add at least one valid image.'], 400);
    }

    $stats = [];
    foreach ($rawStats as $s) {
        if (!is_array($s)) continue;
        $val = trim((string) ($s['value'] ?? ''));
        $lbl = trim((string) ($s['label'] ?? ''));
        if ($val !== '' && $lbl !== '') {
            $stats[] = ['value' => $val, 'label' => $lbl];
        }
        if (count($stats) >= 8) break;
    }

    $slug = toSlug($name);
    if ($slug === '') {
        $slug = 'brand-' . time();
    }

    if ($isJson) {
        $created = withJsonStore($jsonPath, static function (array &$d) use ($name, $slug, $description, $stats, $images): array {
            $id = (int) ($d['nextIds']['portfolios'] ?? 1);
            $d['nextIds']['portfolios'] = $id + 1;
            $now = gmdate('Y-m-d\\TH:i:s.000\\Z');
            $record = [
                'id' => $id,
                'name' => $name,
                'slug' => $slug,
                'description' => $description,
                'stats' => $stats,
                'images' => $images,
                'createdAt' => $now,
                'updatedAt' => $now,
            ];
            $d['portfolios'][] = $record;
            return $record;
        }, true);
        jsonResponse(formatPortfolioRow($created), 201);
    }

    $stmt = $pdo->prepare('
        INSERT INTO portfolios (name, slug, description, stats, images)
        VALUES (:name, :slug, :description, :stats, :images)
    ');
    $stmt->execute([
        ':name' => $name,
        ':slug' => $slug,
        ':description' => $description,
        ':stats' => json_encode($stats, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES),
        ':images' => json_encode($images, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES),
    ]);

    $id = (int) $pdo->lastInsertId();
    $sel = $pdo->prepare('SELECT * FROM portfolios WHERE id = :id');
    $sel->execute([':id' => $id]);
    $created = $sel->fetch();
    jsonResponse($created ? formatPortfolioRow($created) : ['id' => $id], 201);
}

if (preg_match('#^/admin/portfolios/(\\d+)$#', $route, $matches) === 1) {
    $id = (int) $matches[1];
    requireAdmin($storage, $method);

    if ($method === 'PUT') {
        $body = readJsonBody();
        $name = trim((string) ($body['name'] ?? ''));
        $description = trim((string) ($body['description'] ?? ''));
        $rawStats = is_array($body['stats'] ?? null) ? $body['stats'] : [];
        $rawImages = is_array($body['images'] ?? null) ? $body['images'] : [];

        if ($name === '') {
            jsonResponse(['error' => 'Brand name is required.'], 400);
        }

        $images = [];
        foreach ($rawImages as $img) {
            $trimmed = trim((string) $img);
            if (isSafeImageSource($trimmed, false)) {
                $images[] = $trimmed;
            }
            if (count($images) >= 12) break;
        }

        if (count($images) === 0) {
            jsonResponse(['error' => 'Please include at least one valid image.'], 400);
        }

        $stats = [];
        foreach ($rawStats as $s) {
            if (!is_array($s)) continue;
            $val = trim((string) ($s['value'] ?? ''));
            $lbl = trim((string) ($s['label'] ?? ''));
            if ($val !== '' && $lbl !== '') {
                $stats[] = ['value' => $val, 'label' => $lbl];
            }
            if (count($stats) >= 8) break;
        }

        $slug = toSlug($name);
        if ($slug === '') {
            $slug = 'brand-' . $id;
        }

        if ($isJson) {
            $updated = withJsonStore($jsonPath, static function (array &$d) use ($id, $name, $slug, $description, $stats, $images): ?array {
                foreach ($d['portfolios'] as &$pf) {
                    if ((int) $pf['id'] === $id) {
                        $pf['name'] = $name;
                        $pf['slug'] = $slug;
                        $pf['description'] = $description;
                        $pf['stats'] = $stats;
                        $pf['images'] = $images;
                        $pf['updatedAt'] = gmdate('Y-m-d\\TH:i:s.000\\Z');
                        return $pf;
                    }
                }
                return null;
            }, true);
            if (!$updated) {
                jsonResponse(['error' => 'Portfolio item not found'], 404);
            }
            jsonResponse(formatPortfolioRow($updated));
        }

        $stmt = $pdo->prepare('
            UPDATE portfolios
            SET name = :name, slug = :slug, description = :description, stats = :stats, images = :images, updated_at = CURRENT_TIMESTAMP
            WHERE id = :id
        ');
        $stmt->execute([
            ':name' => $name,
            ':slug' => $slug,
            ':description' => $description,
            ':stats' => json_encode($stats, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES),
            ':images' => json_encode($images, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES),
            ':id' => $id,
        ]);

        $sel = $pdo->prepare('SELECT * FROM portfolios WHERE id = :id');
        $sel->execute([':id' => $id]);
        $updated = $sel->fetch();
        if (!$updated) {
            jsonResponse(['error' => 'Portfolio item not found'], 404);
        }
        jsonResponse(formatPortfolioRow($updated));
    }

    if ($method === 'DELETE') {
        if ($isJson) {
            $deleted = withJsonStore($jsonPath, static function (array &$d) use ($id): bool {
                foreach ($d['portfolios'] as $idx => $pf) {
                    if ((int) $pf['id'] === $id) {
                        array_splice($d['portfolios'], $idx, 1);
                        return true;
                    }
                }
                return false;
            }, true);
            if (!$deleted) {
                jsonResponse(['error' => 'Portfolio item not found'], 404);
            }
            jsonResponse(['deletedId' => $id]);
        }

        $stmt = $pdo->prepare('DELETE FROM portfolios WHERE id = :id');
        $stmt->execute([':id' => $id]);
        if ($stmt->rowCount() === 0) {
            jsonResponse(['error' => 'Portfolio item not found'], 404);
        }
        jsonResponse(['deletedId' => $id]);
    }
}

// ---------------- Admin Testimonials CRUD ----------------
if ($method === 'POST' && $route === '/admin/testimonials') {
    requireAdmin($storage, $method);

    $body = readJsonBody();
    $name = trim((string) ($body['name'] ?? ''));
    $role = trim((string) ($body['role'] ?? ''));
    $company = trim((string) ($body['company'] ?? ''));
    $rating = min(5, max(1, (int) ($body['rating'] ?? 5)));
    $text = trim((string) ($body['text'] ?? ''));
    $profileImageRaw = trim((string) ($body['profileImage'] ?? ''));
    $outcomeRaw = trim((string) ($body['outcome'] ?? ''));

    if ($name === '' || $role === '' || $text === '') {
        jsonResponse(['error' => 'Client name, role, and review text are required.'], 400);
    }
    if ($profileImageRaw !== '' && !isSafeImageSource($profileImageRaw, true)) {
        jsonResponse(['error' => 'Invalid profile image URL or upload format.'], 400);
    }

    $tCount = $isJson
        ? withJsonStore($jsonPath, static fn(array $d): int => count($d['testimonials']))
        : (int) $pdo->query('SELECT COUNT(*) FROM testimonials')->fetchColumn();
    $avatarBg = AVATAR_GRADIENTS[$tCount % count(AVATAR_GRADIENTS)];

    if ($isJson) {
        $created = withJsonStore($jsonPath, static function (array &$d) use ($name, $role, $company, $rating, $text, $profileImageRaw, $outcomeRaw, $avatarBg): array {
            $id = (int) ($d['nextIds']['testimonials'] ?? 1);
            $d['nextIds']['testimonials'] = $id + 1;
            $now = gmdate('Y-m-d\\TH:i:s.000\\Z');
            $record = [
                'id' => $id,
                'name' => $name,
                'role' => $role,
                'company' => $company,
                'rating' => $rating,
                'text' => $text,
                'profileImage' => $profileImageRaw !== '' ? $profileImageRaw : null,
                'outcome' => $outcomeRaw !== '' ? $outcomeRaw : null,
                'avatarBg' => $avatarBg,
                'initials' => getInitials($name),
                'createdAt' => $now,
                'updatedAt' => $now,
            ];
            $d['testimonials'][] = $record;
            return $record;
        }, true);
        jsonResponse(formatTestimonialRow($created), 201);
    }

    $stmt = $pdo->prepare('
        INSERT INTO testimonials (name, role, company, rating, text, profile_image, outcome, avatar_bg, initials)
        VALUES (:name, :role, :company, :rating, :text, :profile_image, :outcome, :avatar_bg, :initials)
    ');
    $stmt->execute([
        ':name' => $name,
        ':role' => $role,
        ':company' => $company,
        ':rating' => $rating,
        ':text' => $text,
        ':profile_image' => $profileImageRaw !== '' ? $profileImageRaw : null,
        ':outcome' => $outcomeRaw !== '' ? $outcomeRaw : null,
        ':avatar_bg' => $avatarBg,
        ':initials' => getInitials($name),
    ]);

    $id = (int) $pdo->lastInsertId();
    $sel = $pdo->prepare('SELECT * FROM testimonials WHERE id = :id');
    $sel->execute([':id' => $id]);
    $created = $sel->fetch();
    jsonResponse($created ? formatTestimonialRow($created) : ['id' => $id], 201);
}

if (preg_match('#^/admin/testimonials/(\\d+)$#', $route, $matches) === 1) {
    $id = (int) $matches[1];
    requireAdmin($storage, $method);

    if ($method === 'PUT') {
        $body = readJsonBody();
        $name = trim((string) ($body['name'] ?? ''));
        $role = trim((string) ($body['role'] ?? ''));
        $company = trim((string) ($body['company'] ?? ''));
        $rating = min(5, max(1, (int) ($body['rating'] ?? 5)));
        $text = trim((string) ($body['text'] ?? ''));
        $profileImageRaw = trim((string) ($body['profileImage'] ?? ''));
        $outcomeRaw = trim((string) ($body['outcome'] ?? ''));

        if ($name === '' || $role === '' || $text === '') {
            jsonResponse(['error' => 'Name, role, and review message are required.'], 400);
        }
        if ($profileImageRaw !== '' && !isSafeImageSource($profileImageRaw, true)) {
            jsonResponse(['error' => 'Invalid profile image URL or format.'], 400);
        }

        if ($isJson) {
            $updated = withJsonStore($jsonPath, static function (array &$d) use ($id, $name, $role, $company, $rating, $text, $profileImageRaw, $outcomeRaw): ?array {
                foreach ($d['testimonials'] as &$t) {
                    if ((int) $t['id'] === $id) {
                        $t['name'] = $name;
                        $t['role'] = $role;
                        $t['company'] = $company;
                        $t['rating'] = $rating;
                        $t['text'] = $text;
                        $t['profileImage'] = $profileImageRaw !== '' ? $profileImageRaw : null;
                        $t['outcome'] = $outcomeRaw !== '' ? $outcomeRaw : null;
                        $t['initials'] = getInitials($name);
                        $t['updatedAt'] = gmdate('Y-m-d\\TH:i:s.000\\Z');
                        return $t;
                    }
                }
                return null;
            }, true);
            if (!$updated) {
                jsonResponse(['error' => 'Review not found'], 404);
            }
            jsonResponse(formatTestimonialRow($updated));
        }

        $stmt = $pdo->prepare('
            UPDATE testimonials
            SET name = :name, role = :role, company = :company, rating = :rating, text = :text,
                profile_image = :profile_image, outcome = :outcome, initials = :initials, updated_at = CURRENT_TIMESTAMP
            WHERE id = :id
        ');
        $stmt->execute([
            ':name' => $name,
            ':role' => $role,
            ':company' => $company,
            ':rating' => $rating,
            ':text' => $text,
            ':profile_image' => $profileImageRaw !== '' ? $profileImageRaw : null,
            ':outcome' => $outcomeRaw !== '' ? $outcomeRaw : null,
            ':initials' => getInitials($name),
            ':id' => $id,
        ]);

        $sel = $pdo->prepare('SELECT * FROM testimonials WHERE id = :id');
        $sel->execute([':id' => $id]);
        $updated = $sel->fetch();
        if (!$updated) {
            jsonResponse(['error' => 'Review not found'], 404);
        }
        jsonResponse(formatTestimonialRow($updated));
    }

    if ($method === 'DELETE') {
        if ($isJson) {
            $deleted = withJsonStore($jsonPath, static function (array &$d) use ($id): bool {
                foreach ($d['testimonials'] as $idx => $t) {
                    if ((int) $t['id'] === $id) {
                        array_splice($d['testimonials'], $idx, 1);
                        return true;
                    }
                }
                return false;
            }, true);
            if (!$deleted) {
                jsonResponse(['error' => 'Review not found'], 404);
            }
            jsonResponse(['deletedId' => $id]);
        }

        $stmt = $pdo->prepare('DELETE FROM testimonials WHERE id = :id');
        $stmt->execute([':id' => $id]);
        if ($stmt->rowCount() === 0) {
            jsonResponse(['error' => 'Review not found'], 404);
        }
        jsonResponse(['deletedId' => $id]);
    }
}

// ---------------- Admin Contact Messages & Excel Export ----------------
if ($method === 'GET' && $route === '/admin/messages') {
    requireAdmin($storage, $method);
    if ($isJson) {
        $rows = withJsonStore($jsonPath, static fn(array $d): array => $d['contactMessages']);
        jsonResponse(array_map('formatContactMessageRow', $rows));
    }
    $rows = $pdo->query('SELECT * FROM contact_messages ORDER BY created_at DESC, id DESC')->fetchAll();
    jsonResponse(array_map('formatContactMessageRow', $rows));
}

if ($method === 'DELETE' && preg_match('#^/admin/messages/(\\d+)$#', $route, $matches) === 1) {
    $id = (int) $matches[1];
    requireAdmin($storage, $method);

    if ($isJson) {
        $deleted = withJsonStore($jsonPath, static function (array &$d) use ($id): bool {
            foreach ($d['contactMessages'] as $idx => $m) {
                if ((int) $m['id'] === $id) {
                    array_splice($d['contactMessages'], $idx, 1);
                    return true;
                }
            }
            return false;
        }, true);
        if (!$deleted) {
            jsonResponse(['error' => 'Message not found'], 404);
        }
        jsonResponse(['deletedId' => $id]);
    }

    $stmt = $pdo->prepare('DELETE FROM contact_messages WHERE id = :id');
    $stmt->execute([':id' => $id]);
    if ($stmt->rowCount() === 0) {
        jsonResponse(['error' => 'Message not found'], 404);
    }
    jsonResponse(['deletedId' => $id]);
}

if ($method === 'GET' && $route === '/admin/messages/export') {
    requireAdmin($storage, $method);
    if ($isJson) {
        $rows = withJsonStore($jsonPath, static fn(array $d): array => $d['contactMessages']);
    } else {
        $rows = $pdo->query('SELECT * FROM contact_messages ORDER BY created_at DESC, id DESC')->fetchAll();
    }
    $formatted = array_map('formatContactMessageRow', $rows);
    $export = buildContactMessagesXlsx($formatted);

    header('Content-Type: ' . $export['contentType']);
    header('Content-Disposition: attachment; filename="' . $export['filename'] . '"');
    header('Cache-Control: no-store');
    echo $export['body'];
    exit;
}

jsonResponse(['error' => 'API endpoint not found'], 404);
`;

function collectRelativeUrls(dir: string, prefix: string): string[] {
  if (!fs.existsSync(dir)) return [];
  const urls: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      urls.push(...collectRelativeUrls(full, `${prefix}/${entry.name}`));
    } else {
      urls.push(`${prefix}/${entry.name}`);
    }
  }
  return urls;
}

function buildServiceWorkerContent(precacheUrls: string[]): string {
  const cacheVersion = `intrax-solutions-${Date.now()}`;
  return `/* Intrax Solutions Service Worker - Auto-generated on build */
const CACHE_NAME = '${cacheVersion}';
const PRECACHE_URLS = ${JSON.stringify(precacheUrls, null, 2)};

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(PRECACHE_URLS).catch(() => Promise.resolve());
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.map((key) => (key !== CACHE_NAME ? caches.delete(key) : Promise.resolve()))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Never cache PHP API responses or admin exports
  if (url.pathname.startsWith('/api/')) return;

  // Navigation requests: network-first with offline SPA fallback
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => caches.match('/index.html'))
    );
    return;
  }

  // Static assets: cache-first with background refresh
  event.respondWith(
    caches.match(request).then((cached) => {
      const fetchPromise = fetch(request)
        .then((networkResponse) => {
          if (networkResponse && networkResponse.ok) {
            const copy = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return networkResponse;
        })
        .catch(() => cached);

      return cached || fetchPromise;
    })
  );
});
`;
}

export function hostingerPhpBundlePlugin(rootDir: string): Plugin {
  return {
    name: 'intrax-hostinger-php-bundle',

    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const urlPath = (req.url || '').split('?')[0];

        if (urlPath === '/logo.svg') {
          const logoPath = path.join(rootDir, 'logo.svg');
          if (fs.existsSync(logoPath)) {
            res.setHeader('Content-Type', 'image/svg+xml; charset=utf-8');
            fs.createReadStream(logoPath).pipe(res);
            return;
          }
        }

        if (urlPath === '/manifest.webmanifest') {
          res.setHeader('Content-Type', 'application/manifest+json; charset=utf-8');
          res.end(MANIFEST_JSON);
          return;
        }

        if (urlPath.startsWith('/images/')) {
          const fileName = path.basename(urlPath);
          const sourceAsset = IMAGE_ASSET_MAP[fileName];
          if (sourceAsset) {
            const assetPath = path.join(rootDir, 'src', 'assets', sourceAsset);
            if (fs.existsSync(assetPath)) {
              res.setHeader('Content-Type', 'image/jpeg');
              fs.createReadStream(assetPath).pipe(res);
              return;
            }
          }
        }

        next();
      });
    },

    closeBundle() {
      const distDir = path.join(rootDir, 'dist');
      if (!fs.existsSync(distDir)) return;

      const apiDir = path.join(distDir, 'api');
      const dataDir = path.join(apiDir, 'data');
      const imagesDir = path.join(distDir, 'images');
      fs.mkdirSync(dataDir, { recursive: true });
      fs.mkdirSync(imagesDir, { recursive: true });

      // 1. Copy root logo.svg and src/assets/* into dist/images/*
      const rootLogo = path.join(rootDir, 'logo.svg');
      if (fs.existsSync(rootLogo)) {
        fs.copyFileSync(rootLogo, path.join(distDir, 'logo.svg'));
      }

      for (const [targetName, srcName] of Object.entries(IMAGE_ASSET_MAP)) {
        const srcPath = path.join(rootDir, 'src', 'assets', srcName);
        if (fs.existsSync(srcPath)) {
          fs.copyFileSync(srcPath, path.join(imagesDir, targetName));
        }
      }

      // 2. Write manifest, .htaccess, and .env (zero-setup default)
      fs.writeFileSync(path.join(distDir, 'manifest.webmanifest'), MANIFEST_JSON, 'utf8');
      fs.writeFileSync(path.join(distDir, '.htaccess'), ROOT_HTACCESS, 'utf8');
      fs.writeFileSync(path.join(distDir, '.env'), HOSTINGER_ENV_TEMPLATE, 'utf8');
      fs.writeFileSync(path.join(distDir, '.env.example'), HOSTINGER_ENV_TEMPLATE, 'utf8');

      // 3. Write complete zero-setup PHP backend + protected data dir into dist/api/
      fs.writeFileSync(path.join(apiDir, '.htaccess'), API_HTACCESS, 'utf8');
      fs.writeFileSync(path.join(dataDir, '.htaccess'), DATA_HTACCESS, 'utf8');
      fs.writeFileSync(path.join(dataDir, 'index.php'), "<?php\nhttp_response_code(403);\nexit;\n", 'utf8');
      fs.writeFileSync(path.join(apiDir, 'config.php'), CONFIG_PHP, 'utf8');
      fs.writeFileSync(path.join(apiDir, 'db.php'), DB_PHP, 'utf8');
      fs.writeFileSync(path.join(apiDir, 'auth.php'), AUTH_PHP, 'utf8');
      fs.writeFileSync(path.join(apiDir, 'xlsx.php'), XLSX_PHP, 'utf8');
      fs.writeFileSync(path.join(apiDir, 'seed_data.php'), buildSeedDataPhp(), 'utf8');
      fs.writeFileSync(path.join(apiDir, 'index.php'), INDEX_PHP, 'utf8');

      // 4. Write dist/sw.js with exact precached asset + image URLs
      const assetUrls = collectRelativeUrls(path.join(distDir, 'assets'), '/assets');
      const imageUrls = collectRelativeUrls(imagesDir, '/images');
      const precacheUrls = Array.from(
        new Set(['/', '/index.html', '/manifest.webmanifest', '/logo.svg', ...assetUrls, ...imageUrls])
      );
      fs.writeFileSync(path.join(distDir, 'sw.js'), buildServiceWorkerContent(precacheUrls), 'utf8');

      console.log(
        `[Hostinger Build] Zero-setup bundle ready in dist/: index.html, ${assetUrls.length} assets, sw.js, .htaccess, .env, and self-contained PHP api/ (${precacheUrls.length} precached URLs).`
      );
    },
  };
}
