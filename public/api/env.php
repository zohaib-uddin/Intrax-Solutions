<?php
declare(strict_types=1);

@ini_set('display_errors', '0');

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
        if ($trimmed === '' || strpos($trimmed, '#') === 0) {
            continue;
        }
        $eqPos = strpos($trimmed, '=');
        if ($eqPos === false || $eqPos === 0) {
            continue;
        }
        $key = trim(substr($trimmed, 0, $eqPos));
        $val = trim(substr($trimmed, $eqPos + 1));

        $len = strlen($val);
        if (
            $len >= 2 &&
            (($val[0] === '"' && $val[$len - 1] === '"') ||
             ($val[0] === "'" && $val[$len - 1] === "'"))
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

// Load .env from web root (dist/.env or public_html/.env)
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
