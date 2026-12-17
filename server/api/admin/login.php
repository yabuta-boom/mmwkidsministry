<?php
declare(strict_types=1);

require dirname(__DIR__, 3) . '/.mmw/bootstrap.php';

mmw_require_method('POST');

$body = mmw_read_json_body();
$email = strtolower(trim((string)($body['email'] ?? '')));
$password = (string)($body['password'] ?? '');

if ($email === '' || $password === '') {
    mmw_json_response(400, ['ok' => false, 'error' => 'Email and password are required.']);
}

$config = mmw_config();
$adminEmail = strtolower(trim((string)($config['admin_email'] ?? '')));
$passwordHash = (string)($config['admin_password_hash'] ?? '');

if (
    $adminEmail === ''
    || $passwordHash === ''
    || !hash_equals($adminEmail, $email)
    || !password_verify($password, $passwordHash)
) {
    usleep(300000);
    mmw_json_response(401, ['ok' => false, 'error' => 'Invalid administrator email or password.']);
}

mmw_start_session();
session_regenerate_id(true);
$_SESSION['mmw_admin_authenticated'] = true;
$_SESSION['mmw_admin_email'] = $adminEmail;
$_SESSION['mmw_admin_last_seen'] = time();

try {
    mmw_sync_admin_user($config, $_SERVER['REMOTE_ADDR'] ?? null);
} catch (Throwable $e) {
    error_log('MMW admin database sync failed: ' . $e->getMessage());
}

mmw_json_response(200, ['ok' => true, 'email' => $adminEmail]);
