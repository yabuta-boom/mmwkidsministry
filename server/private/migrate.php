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

    $loadSeed = static function (): array {
        $seedFile = __DIR__ . '/seed.json';
        if (!is_file($seedFile)) {
            return [];
        }
        $seedRaw = file_get_contents($seedFile);
        $seed = is_string($seedRaw) ? json_decode($seedRaw, true) : null;
        if (!is_array($seed)) {
            throw new RuntimeException('seed.json is invalid.');
        }
        return $seed;
    };

    $seedVersion = (int)(mmw_store_get_meta('seed_version') ?? '0');
    if ($seedVersion === 0) {
        $seed = $loadSeed();
        if ($seed !== []) {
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
        mmw_store_set_meta('seed_version', '2');
    } elseif ($seedVersion < 2) {
        $seed = $loadSeed();
        $sampleIds = [
            'memory_gallery' => ['mem-11', 'mem-12', 'mem-13', 'mem-14', 'mem-15'],
            'children_gallery' => ['cm-14', 'cm-15', 'cm-16', 'cm-17', 'cm-18', 'cm-19', 'cm-20'],
        ];
        $baseOrder = (int)floor(microtime(true) * 1000) + 100000;
        foreach ($sampleIds as $collection => $ids) {
            $items = isset($seed[$collection]) && is_array($seed[$collection]) ? $seed[$collection] : [];
            $index = 0;
            foreach ($items as $item) {
                if (!is_array($item) || !in_array($item['id'] ?? '', $ids, true)) {
                    continue;
                }
                if (mmw_collection_find($collection, (string)$item['id']) === null) {
                    mmw_collection_insert($collection, $item, true, $baseOrder - ($index * 1000), false);
                    $index++;
                }
            }
        }
        mmw_store_set_meta('seed_version', '2');
    }

    fwrite(STDOUT, "Database schema, seed data, and administrator account are ready.\n");
} catch (Throwable $e) {
    fwrite(STDERR, 'Database migration failed: ' . $e->getMessage() . "\n");
    exit(1);
}
