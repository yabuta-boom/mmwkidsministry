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

    if (mmw_store_get_meta('seed_version') === null) {
        $seedFile = __DIR__ . '/seed.json';
        if (is_file($seedFile)) {
            $seedRaw = file_get_contents($seedFile);
            $seed = is_string($seedRaw) ? json_decode($seedRaw, true) : null;
            if (!is_array($seed)) {
                throw new RuntimeException('seed.json is invalid.');
            }
            $baseOrder = (int)floor(microtime(true) * 1000) + 100000;
            foreach (array_keys(mmw_store_tables()) as $collection) {
                $items = isset($seed[$collection]) && is_array($seed[$collection]) ? $seed[$collection] : [];
                if ($items === [] || mmw_collection_count($collection) > 0) {
                    continue;
                }
                foreach (array_values($items) as $index => $item) {
                    if (is_array($item)) {
                        mmw_collection_insert($collection, $item, true, $baseOrder - ($index * 1000), false);
                    }
                }
            }
        }
        mmw_store_set_meta('seed_version', '1');
    }

    fwrite(STDOUT, "Database schema, seed data, and administrator account are ready.\n");
} catch (Throwable $e) {
    fwrite(STDERR, 'Database migration failed: ' . $e->getMessage() . "\n");
    exit(1);
}
