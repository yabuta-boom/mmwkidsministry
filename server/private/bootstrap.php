<?php
declare(strict_types=1);

/**
 * Shared backend bootstrap for MMW NextGen.
 * Loaded by public API endpoints; secrets live in .env outside public_html.
 */

require_once __DIR__ . '/env.php';
require_once __DIR__ . '/db.php';
require_once __DIR__ . '/store.php';

function mmw_config(): array
{
    static $config = null;
    if ($config === null) {
        $adminEmail = strtolower(trim((string)mmw_env('ADMIN_EMAIL', 'admin@mmwnextgen.com')));
        $smtpUsername = (string)mmw_env('SMTP_USERNAME', $adminEmail);

        $config = [
            'admin_email' => $adminEmail,
            'admin_password_hash' => (string)mmw_env('ADMIN_PASSWORD_HASH', ''),
            'admin_name' => (string)mmw_env('ADMIN_NAME', 'MMW Administrator'),
            'admin_session_timeout' => (int)mmw_env('ADMIN_SESSION_TIMEOUT', '7200'),
            'session_name' => (string)mmw_env('SESSION_NAME', 'mmw_admin_session'),

            'smtp_host' => (string)mmw_env('SMTP_HOST', '127.0.0.1'),
            'smtp_port' => (int)mmw_env('SMTP_PORT', '587'),
            'smtp_secure' => (string)mmw_env('SMTP_SECURE', 'tls'),
            'smtp_username' => $smtpUsername,
            'smtp_password' => (string)mmw_env('SMTP_PASSWORD', ''),
            'smtp_timeout' => (int)mmw_env('SMTP_TIMEOUT', '15'),
            'from_email' => (string)mmw_env('CONTACT_FROM', $smtpUsername),
            'from_name' => (string)mmw_env('CONTACT_FROM_NAME', 'MMW NextGen Website'),
            'helo_host' => (string)mmw_env('HELO_HOST', 'mmwnextgen.com'),

            'contact_to' => (string)mmw_env('CONTACT_TO', $adminEmail),
        ];
    }
    return $config;
}

function mmw_json_response(int $status, array $payload): void
{
    http_response_code($status);
    header('Content-Type: application/json; charset=UTF-8');
    header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
    header('Pragma: no-cache');
    header('X-Content-Type-Options: nosniff');
    echo json_encode($payload, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    exit;
}

function mmw_require_method(string $method): void
{
    $actual = $_SERVER['REQUEST_METHOD'] ?? 'GET';
    if ($actual !== $method) {
        header('Allow: ' . $method);
        mmw_json_response(405, ['ok' => false, 'error' => 'Method not allowed.']);
    }
}

function mmw_read_json_body(): array
{
    $raw = file_get_contents('php://input');
    if ($raw === false || $raw === '') {
        return [];
    }
    $data = json_decode($raw, true);
    return is_array($data) ? $data : [];
}

function mmw_is_https(): bool
{
    if (!empty($_SERVER['HTTPS']) && strtolower((string)$_SERVER['HTTPS']) !== 'off') {
        return true;
    }
    if (strtolower((string)($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '')) === 'https') {
        return true;
    }
    if ((int)($_SERVER['SERVER_PORT'] ?? 0) === 443) {
        return true;
    }
    return false;
}

function mmw_start_session(): void
{
    if (session_status() === PHP_SESSION_ACTIVE) {
        return;
    }
    $config = mmw_config();
    ini_set('session.use_strict_mode', '1');
    ini_set('session.use_only_cookies', '1');
    ini_set('session.cookie_httponly', '1');
    session_name((string)($config['session_name'] ?? 'mmw_admin_session'));
    session_set_cookie_params([
        'lifetime' => 0,
        'path' => '/',
        'secure' => mmw_is_https(),
        'httponly' => true,
        'samesite' => 'Lax',
    ]);
    session_start();
}

function mmw_destroy_admin_session(): void
{
    if (session_status() !== PHP_SESSION_ACTIVE) {
        mmw_start_session();
    }
    $_SESSION = [];
    if (ini_get('session.use_cookies')) {
        $params = session_get_cookie_params();
        setcookie(
            session_name(),
            '',
            time() - 42000,
            $params['path'] ?? '/',
            $params['domain'] ?? '',
            (bool)($params['secure'] ?? false),
            (bool)($params['httponly'] ?? true)
        );
    }
    session_destroy();
}

function mmw_admin_session_valid(): bool
{
    mmw_start_session();
    if (empty($_SESSION['mmw_admin_authenticated']) || empty($_SESSION['mmw_admin_email'])) {
        return false;
    }
    $config = mmw_config();
    $timeout = (int)($config['admin_session_timeout'] ?? 7200);
    $lastSeen = (int)($_SESSION['mmw_admin_last_seen'] ?? 0);
    if ($timeout > 0 && $lastSeen > 0 && (time() - $lastSeen) > $timeout) {
        mmw_destroy_admin_session();
        return false;
    }
    $_SESSION['mmw_admin_last_seen'] = time();
    return true;
}

function mmw_require_admin(): void
{
    if (!mmw_admin_session_valid()) {
        mmw_json_response(401, [
            'ok' => false,
            'authenticated' => false,
            'error' => 'Authentication required.',
        ]);
    }
}

function mmw_admin_role(): string
{
    if (session_status() !== PHP_SESSION_ACTIVE) {
        mmw_start_session();
    }
    if (empty($_SESSION['mmw_admin_authenticated'])) {
        return '';
    }
    return ($_SESSION['mmw_admin_role'] ?? '') === 'staff' ? 'staff' : 'admin';
}

function mmw_require_admin_role(array $allowedRoles): void
{
    mmw_require_admin();
    $role = mmw_admin_role();
    if (!in_array($role, $allowedRoles, true)) {
        mmw_json_response(403, [
            'ok' => false,
            'error' => 'You do not have permission for this action.',
        ]);
    }
}

function mmw_clean_header_value(string $value): string
{
    $value = preg_replace('/[\r\n]+/', ' ', $value) ?? '';
    return trim($value);
}

function mmw_text_length(string $value): int
{
    return function_exists('mb_strlen') ? mb_strlen($value, 'UTF-8') : strlen($value);
}
