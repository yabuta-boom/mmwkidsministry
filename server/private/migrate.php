<?php
declare(strict_types=1);

require __DIR__ . '/bootstrap.php';

try {
    $pdo = mmw_db();
    $schema = file_get_contents(__DIR__ . '/schema.sql');
    if ($schema === false) {
        throw new RuntimeException('Unable to read schema.sql.');
    }

    foreach (preg_split('/;\s*(?:\r?\n|$)/', $schema) ?: [] as $statement) {
        $statement = trim($statement);
        if ($statement !== '') {
            $pdo->exec($statement);
        }
    }

    $config = mmw_config();
    mmw_sync_admin_user($config);

    fwrite(STDOUT, "Database schema and administrator account are ready.\n");
} catch (Throwable $e) {
    fwrite(STDERR, 'Database migration failed: ' . $e->getMessage() . "\n");
    exit(1);
}
