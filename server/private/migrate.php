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

    $roleColumn = $pdo->query("SHOW COLUMNS FROM admin_users LIKE 'role'")->fetch(PDO::FETCH_ASSOC);
    if (!is_array($roleColumn)) {
        $pdo->exec("ALTER TABLE admin_users ADD COLUMN role ENUM('admin', 'staff') NOT NULL DEFAULT 'admin' AFTER name");
    }

    $config = mmw_config();
    mmw_sync_admin_user($config);
    mmw_sync_staff_user($config);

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

    if ((string)(mmw_store_get_meta('sample_gallery_removed') ?? '') !== '1') {
        $removeIds = [
            'memory_gallery' => array_map(static fn(int $i): string => 'mem-' . $i, range(1, 15)),
            'children_gallery' => array_map(static fn(int $i): string => 'cm-' . $i, range(1, 20)),
        ];
        foreach ($removeIds as $collection => $ids) {
            foreach ($ids as $id) {
                mmw_collection_delete($collection, $id);
            }
        }
        mmw_store_set_meta('sample_gallery_removed', '1');
    }

    if ((string)(mmw_store_get_meta('multi_photo_posts_merged') ?? '') !== '1') {
        $groups = [];
        foreach (mmw_collection_all('children_gallery') as $item) {
            if (!empty($item['images']) && is_array($item['images']) && count($item['images']) > 0) {
                continue;
            }
            $id = (string)($item['id'] ?? '');
            $title = trim((string)($item['title'] ?? ''));
            if (preg_match('/^child-mem-(\d+)-(\d+)$/', $id, $idMatch) !== 1) {
                continue;
            }
            if (preg_match('/^(.*\s)\d+$/', $title, $titleMatch) !== 1) {
                continue;
            }
            $batch = $idMatch[1];
            $index = (int)$idMatch[2];
            $item['__base_title'] = trim($titleMatch[1]);
            $groups[$batch][$index] = $item;
        }
        foreach ($groups as $items) {
            if (count($items) < 2) {
                continue;
            }
            ksort($items);
            $images = [];
            foreach ($items as $item) {
                $image = (string)($item['image'] ?? '');
                if ($image !== '') {
                    $images[] = $image;
                }
            }
            if (count($images) < 2) {
                continue;
            }
            $primaryIndex = array_key_first($items);
            $primary = $items[$primaryIndex];
            $primary['title'] = (string)($primary['__base_title'] ?? $primary['title'] ?? '');
            unset($primary['__base_title'], $primary['images']);
            $primary['image'] = $images[0];
            $primary['images'] = $images;
            mmw_collection_update('children_gallery', (string)$primary['id'], $primary);
            foreach ($items as $index => $item) {
                if ($index === $primaryIndex) {
                    continue;
                }
                mmw_collection_delete('children_gallery', (string)$item['id']);
            }
        }
        mmw_store_set_meta('multi_photo_posts_merged', '1');
    }

    fwrite(STDOUT, "Database schema, seed data, and administrator account are ready.\n");
} catch (Throwable $e) {
    fwrite(STDERR, 'Database migration failed: ' . $e->getMessage() . "\n");
    exit(1);
}
