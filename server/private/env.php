<?php
declare(strict_types=1);

/**
 * Loads server-side environment variables from .env outside public_html.
 * Real process environment variables always take precedence over the file.
 */
function mmw_env_load(): void
{
    static $loaded = false;
    if ($loaded) {
        return;
    }
    $loaded = true;

    $path = getenv('MMW_ENV_FILE');
    if ($path === false || $path === '') {
        $path = __DIR__ . '/.env';
    }
    if (!is_file($path) || !is_readable($path)) {
        return;
    }

    $lines = file($path, FILE_IGNORE_NEW_LINES);
    if (!is_array($lines)) {
        return;
    }

    foreach ($lines as $line) {
        $line = trim($line);
        if ($line === '' || $line[0] === '#') {
            continue;
        }
        if (str_starts_with($line, 'export ')) {
            $line = ltrim(substr($line, 7));
        }

        $separator = strpos($line, '=');
        if ($separator === false) {
            continue;
        }

        $key = trim(substr($line, 0, $separator));
        if (preg_match('/^[A-Z_][A-Z0-9_]*$/', $key) !== 1) {
            continue;
        }

        $value = trim(substr($line, $separator + 1));
        if ($value !== '' && ($value[0] === '"' || $value[0] === "'")) {
            $quote = $value[0];
            $value = substr($value, 1);
            if (substr($value, -1) === $quote) {
                $value = substr($value, 0, -1);
            }
            $value = $quote === '"' ? stripcslashes($value) : str_replace("\\'", "'", $value);
        } else {
            $value = preg_replace('/\s+#.*$/', '', $value) ?? $value;
        }

        if (getenv($key) === false) {
            putenv($key . '=' . $value);
            $_ENV[$key] = $value;
        }
    }
}

function mmw_env(string $key, ?string $default = null): ?string
{
    mmw_env_load();
    $value = getenv($key);
    if ($value === false || $value === '') {
        return $default;
    }
    return $value;
}
