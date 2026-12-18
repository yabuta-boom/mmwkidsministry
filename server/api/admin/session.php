<?php
declare(strict_types=1);

require dirname(__DIR__, 3) . '/.mmw/bootstrap.php';

mmw_require_method('GET');

if (!mmw_admin_session_valid()) {
    mmw_json_response(200, ['ok' => true, 'authenticated' => false]);
}

mmw_json_response(200, [
    'ok' => true,
    'authenticated' => true,
    'email' => (string)$_SESSION['mmw_admin_email'],
    'role' => mmw_admin_role(),
]);
