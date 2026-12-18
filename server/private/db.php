<?php
declare(strict_types=1);

require_once __DIR__ . '/env.php';

function mmw_db(): PDO
{
    static $pdo = null;
    if ($pdo instanceof PDO) {
        return $pdo;
    }

    $host = (string)mmw_env('DB_HOST', 'localhost');
    $port = (string)mmw_env('DB_PORT', '3306');
    $name = (string)mmw_env('DB_NAME', '');
    $user = (string)mmw_env('DB_USER', '');
    $password = (string)mmw_env('DB_PASSWORD', '');
    $socket = (string)mmw_env('DB_SOCKET', '');

    if ($name === '' || $user === '') {
        throw new RuntimeException('Database credentials are not configured.');
    }

    $dsn = $socket !== ''
        ? 'mysql:unix_socket=' . $socket . ';dbname=' . $name . ';charset=utf8mb4'
        : 'mysql:host=' . $host . ';port=' . $port . ';dbname=' . $name . ';charset=utf8mb4';

    $pdo = new PDO($dsn, $user, $password, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
        PDO::ATTR_STRINGIFY_FETCHES => false,
    ]);

    return $pdo;
}

function mmw_sync_admin_user(array $config, ?string $loginIp = null): void
{
    $email = strtolower(trim((string)($config['admin_email'] ?? '')));
    $hash = (string)($config['admin_password_hash'] ?? '');
    $name = trim((string)($config['admin_name'] ?? 'MMW Administrator'));
    if ($email === '' || $hash === '') {
        return;
    }

    $pdo = mmw_db();
    if ($loginIp !== null) {
        $stmt = $pdo->prepare(
            'INSERT INTO admin_users (email, password_hash, name, role, is_active, last_login_at, last_login_ip)
             VALUES (:email, :password_hash, :name, \'admin\', 1, NOW(), :login_ip)
             ON DUPLICATE KEY UPDATE
               password_hash = VALUES(password_hash),
               name = VALUES(name),
               role = \'admin\',
               is_active = 1,
               last_login_at = NOW(),
               last_login_ip = VALUES(last_login_ip)'
        );
        $stmt->execute([
            ':email' => $email,
            ':password_hash' => $hash,
            ':name' => $name,
            ':login_ip' => $loginIp,
        ]);
        return;
    }

    $stmt = $pdo->prepare(
        'INSERT INTO admin_users (email, password_hash, name, role, is_active)
         VALUES (:email, :password_hash, :name, \'admin\', 1)
         ON DUPLICATE KEY UPDATE
           password_hash = VALUES(password_hash),
           name = VALUES(name),
           role = \'admin\',
           is_active = 1'
    );
    $stmt->execute([
        ':email' => $email,
        ':password_hash' => $hash,
        ':name' => $name,
    ]);
}

function mmw_sync_staff_user(array $config): void
{
    $hash = (string)($config['admin_password_hash'] ?? '');
    if ($hash === '') {
        return;
    }
    $email = 'staff@mmwnextgen.com';
    $name = 'Church Staff';
    $stmt = mmw_db()->prepare(
        'INSERT INTO admin_users (email, password_hash, name, role, is_active)
         VALUES (:email, :password_hash, :name, \'staff\', 1)
         ON DUPLICATE KEY UPDATE
           password_hash = VALUES(password_hash),
           name = VALUES(name),
           role = \'staff\',
           is_active = 1'
    );
    $stmt->execute([
        ':email' => $email,
        ':password_hash' => $hash,
        ':name' => $name,
    ]);
}
