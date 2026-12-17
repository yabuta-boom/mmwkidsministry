<?php
declare(strict_types=1);

require dirname(__DIR__, 3) . '/.mmw/bootstrap.php';

mmw_require_method('POST');

mmw_destroy_admin_session();

mmw_json_response(200, ['ok' => true]);
