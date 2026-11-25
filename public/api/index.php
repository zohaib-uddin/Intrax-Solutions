<?php
declare(strict_types=1);

@ini_set('display_errors', '0');

require_once __DIR__ . '/env.php';
require_once __DIR__ . '/helpers.php';
require_once __DIR__ . '/db.php';
require_once __DIR__ . '/routes/auth.php';
require_once __DIR__ . '/routes/case-study.php';
require_once __DIR__ . '/routes/portfolio.php';
require_once __DIR__ . '/routes/admin.php';

// Optional CORS headers when FRONTEND_ORIGIN is configured
$origin = (string) ($_SERVER['HTTP_ORIGIN'] ?? '');
$allowedRaw = envVal('FRONTEND_ORIGIN', '');
if ($origin !== '' && $allowedRaw !== '') {
    $allowedList = array_filter(array_map('trim', explode(',', $allowedRaw)), static function ($item): bool {
        return $item !== '';
    });
    if (in_array('*', $allowedList, true) || in_array($origin, $allowedList, true)) {
        header('Access-Control-Allow-Origin: ' . $origin);
        header('Vary: Origin');
        header('Access-Control-Allow-Credentials: true');
        header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
        header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With');
        header('Access-Control-Expose-Headers: Content-Disposition');
    }
}

$method = strtoupper((string) ($_SERVER['REQUEST_METHOD'] ?? 'GET'));
if ($method === 'OPTIONS') {
    http_response_code(204);
    exit;
}

function resolveApiRoutePath(): string
{
    if (isset($_GET['__route']) && is_string($_GET['__route'])) {
        $raw = $_GET['__route'];
    } else {
        $uri = (string) ($_SERVER['REQUEST_URI'] ?? '/');
        $raw = (string) parse_url($uri, PHP_URL_PATH);
        $apiPos = strpos($raw, '/api/');
        if ($apiPos !== false) {
            $raw = substr($raw, $apiPos + 4);
        } elseif (substr($raw, -4) === '/api') {
            $raw = '/';
        }
        if (str_starts_with($raw, '/index.php')) {
            $raw = substr($raw, strlen('/index.php'));
        }
    }

    $normalized = '/' . ltrim(trim($raw), '/');
    if ($normalized !== '/' && substr($normalized, -1) === '/') {
        $normalized = rtrim($normalized, '/');
    }
    return $normalized;
}

$routePath = resolveApiRoutePath();

try {
    if ($method === 'GET' && ($routePath === '/health' || $routePath === '/')) {
        $storage = getStorage();
        if ($storage['driver'] === 'json') {
            $csCount = withJsonStore(static function (array $data): int {
                return count($data['caseStudies'] ?? []);
            }, false);
        } else {
            $csCount = (int) dbQueryValue('SELECT COUNT(*) FROM case_studies');
        }
        jsonResponse([
            'status' => 'ok',
            'runtime' => 'php',
            'driver' => $storage['driver'],
            'dbConfigured' => ($storage['driver'] === 'neon-http' || $storage['driver'] === 'pgsql' || $storage['driver'] === 'mysql'),
            'caseStudiesCount' => $csCount,
        ]);
    }

    if (handleAuthRoute($method, $routePath)) {
        exit;
    }
    if (handleCaseStudyRoute($method, $routePath)) {
        exit;
    }
    if (handlePortfolioRoute($method, $routePath)) {
        exit;
    }
    if (handleAdminRoute($method, $routePath)) {
        exit;
    }

    jsonResponse(['error' => 'Not found', 'route' => $routePath], 404);
} catch (\Throwable $e) {
    error_log('[Intrax PHP API Error] ' . $e->getMessage());
    jsonResponse(['error' => 'Server error occurred. Please check configuration.'], 500);
}
