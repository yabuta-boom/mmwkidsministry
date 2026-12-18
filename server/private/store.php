<?php
declare(strict_types=1);

require_once __DIR__ . '/db.php';

function mmw_store_tables(): array
{
    return [
        'children' => 'children',
        'prayers' => 'prayers',
        'donations' => 'donations',
        'payment_proofs' => 'payment_proofs',
        'membership_requests' => 'membership_requests',
        'expenses' => 'expenses',
        'memory_gallery' => 'memory_gallery',
        'children_gallery' => 'children_gallery',
        'finance_income' => 'finance_income',
    ];
}

function mmw_store_table(string $collection): string
{
    $tables = mmw_store_tables();
    if (!isset($tables[$collection])) {
        throw new InvalidArgumentException('Unknown collection.');
    }
    return $tables[$collection];
}

function mmw_store_id_prefix(string $collection): string
{
    $prefixes = [
        'children' => 'child',
        'prayers' => 'prayer',
        'donations' => 'donation',
        'payment_proofs' => 'proof',
        'membership_requests' => 'req',
        'expenses' => 'exp',
        'memory_gallery' => 'photo',
        'children_gallery' => 'child-mem',
        'finance_income' => 'income',
    ];
    return $prefixes[$collection] ?? 'item';
}

function mmw_store_valid_id($id): bool
{
    return is_string($id) && $id !== '' && strlen($id) <= 120
        && preg_match('/^[A-Za-z0-9_.:-]+$/', $id) === 1;
}

function mmw_store_generate_id(string $collection): string
{
    return mmw_store_id_prefix($collection) . '-' . bin2hex(random_bytes(8));
}

function mmw_store_encode(array $item): string
{
    $json = json_encode($item, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    if ($json === false) {
        throw new RuntimeException('Unable to encode record.');
    }
    return $json;
}

function mmw_store_decode(string $payload): array
{
    $item = json_decode($payload, true);
    return is_array($item) ? $item : [];
}

function mmw_collection_all(string $collection): array
{
    $table = mmw_store_table($collection);
    $rows = mmw_db()->query(
        "SELECT payload FROM `{$table}` ORDER BY sort_order DESC, created_at DESC"
    )->fetchAll(PDO::FETCH_COLUMN);
    $items = [];
    foreach ($rows as $payload) {
        $item = mmw_store_decode((string)$payload);
        if ($item !== []) {
            $items[] = $item;
        }
    }
    return $items;
}

function mmw_collection_count(string $collection): int
{
    $table = mmw_store_table($collection);
    return (int)mmw_db()->query("SELECT COUNT(*) FROM `{$table}`")->fetchColumn();
}

function mmw_collection_find(string $collection, string $id): ?array
{
    $table = mmw_store_table($collection);
    $stmt = mmw_db()->prepare("SELECT payload FROM `{$table}` WHERE id = :id LIMIT 1");
    $stmt->execute([':id' => $id]);
    $payload = $stmt->fetchColumn();
    if ($payload === false) {
        return null;
    }
    return mmw_store_decode((string)$payload);
}

function mmw_collection_insert(
    string $collection,
    array $item,
    bool $keepProvidedId = true,
    ?int $sortOrder = null,
    bool $retryOnDuplicate = false
): array {
    $table = mmw_store_table($collection);
    $provided = $item['id'] ?? null;
    $id = ($keepProvidedId && mmw_store_valid_id($provided))
        ? (string)$provided
        : mmw_store_generate_id($collection);
    $order = $sortOrder ?? (int)floor(microtime(true) * 1000);

    for ($attempt = 0; $attempt < 3; $attempt++) {
        $item['id'] = $id;
        $stmt = mmw_db()->prepare(
            "INSERT INTO `{$table}` (id, payload, sort_order) VALUES (:id, :payload, :sort_order)"
        );
        try {
            $stmt->execute([
                ':id' => $id,
                ':payload' => mmw_store_encode($item),
                ':sort_order' => $order,
            ]);
            return $item;
        } catch (PDOException $e) {
            if ($retryOnDuplicate && (string)$e->getCode() === '23000') {
                $id = mmw_store_generate_id($collection);
                continue;
            }
            throw $e;
        }
    }
    throw new RuntimeException('Unable to allocate a record id.');
}

function mmw_collection_update(string $collection, string $id, array $item): array
{
    if (!mmw_store_valid_id($id)) {
        throw new InvalidArgumentException('Invalid record id.');
    }
    $table = mmw_store_table($collection);
    if (mmw_collection_find($collection, $id) === null) {
        throw new RuntimeException('Record not found.');
    }
    $item['id'] = $id;
    $stmt = mmw_db()->prepare(
        "UPDATE `{$table}` SET payload = :payload WHERE id = :id"
    );
    $stmt->execute([
        ':payload' => mmw_store_encode($item),
        ':id' => $id,
    ]);
    return $item;
}

function mmw_collection_get_sort_order(string $collection, string $id): ?int
{
    if (!mmw_store_valid_id($id)) {
        return null;
    }
    $table = mmw_store_table($collection);
    $stmt = mmw_db()->prepare("SELECT sort_order FROM `{$table}` WHERE id = :id LIMIT 1");
    $stmt->execute([':id' => $id]);
    $value = $stmt->fetchColumn();
    return $value === false ? null : (int)$value;
}

function mmw_collection_shift_sort_orders(string $collection, int $aboveSortOrder, string $exceptId, int $delta): void
{
    if ($delta === 0) {
        return;
    }
    $table = mmw_store_table($collection);
    $stmt = mmw_db()->prepare(
        "UPDATE `{$table}` SET sort_order = sort_order + :delta WHERE sort_order > :above AND id <> :except_id"
    );
    $stmt->execute([
        ':delta' => $delta,
        ':above' => $aboveSortOrder,
        ':except_id' => $exceptId,
    ]);
}

function mmw_collection_set_sort_order(string $collection, string $id, int $sortOrder): void
{
    if (!mmw_store_valid_id($id)) {
        throw new InvalidArgumentException('Invalid record id.');
    }
    $table = mmw_store_table($collection);
    $stmt = mmw_db()->prepare("UPDATE `{$table}` SET sort_order = :sort_order WHERE id = :id");
    $stmt->execute([
        ':sort_order' => $sortOrder,
        ':id' => $id,
    ]);
}

function mmw_collection_max_sort_order(string $collection): int
{
    $table = mmw_store_table($collection);
    return (int)(mmw_db()->query("SELECT COALESCE(MAX(sort_order), 0) FROM `{$table}`")->fetchColumn() ?: 0);
}

function mmw_collection_delete(string $collection, string $id): bool
{
    if (!mmw_store_valid_id($id)) {
        return false;
    }
    $table = mmw_store_table($collection);
    $stmt = mmw_db()->prepare("DELETE FROM `{$table}` WHERE id = :id");
    $stmt->execute([':id' => $id]);
    return $stmt->rowCount() > 0;
}

function mmw_collection_patch(string $collection, string $id, callable $mutator): array
{
    $pdo = mmw_db();
    $table = mmw_store_table($collection);
    $pdo->beginTransaction();
    try {
        $stmt = $pdo->prepare("SELECT payload FROM `{$table}` WHERE id = :id FOR UPDATE");
        $stmt->execute([':id' => $id]);
        $payload = $stmt->fetchColumn();
        if ($payload === false) {
            throw new RuntimeException('Record not found.');
        }
        $item = mmw_store_decode((string)$payload);
        $item = $mutator($item);
        $item['id'] = $id;
        $update = $pdo->prepare("UPDATE `{$table}` SET payload = :payload WHERE id = :id");
        $update->execute([
            ':payload' => mmw_store_encode($item),
            ':id' => $id,
        ]);
        $pdo->commit();
        return $item;
    } catch (Throwable $e) {
        if ($pdo->inTransaction()) {
            $pdo->rollBack();
        }
        throw $e;
    }
}

function mmw_prune_contact_messages(): int
{
    try {
        $stmt = mmw_db()->prepare(
            'DELETE FROM contact_messages WHERE created_at < DATE_SUB(NOW(), INTERVAL 1 MONTH)'
        );
        $stmt->execute();
        return $stmt->rowCount();
    } catch (Throwable $e) {
        error_log('MMW contact message cleanup failed: ' . $e->getMessage());
        return 0;
    }
}

function mmw_store_totals(): array
{
    $proofs = mmw_collection_all('payment_proofs');
    $expenses = mmw_collection_all('expenses');
    $approvedTotal = 0.0;
    $approvedCount = 0;
    foreach ($proofs as $proof) {
        if (($proof['status'] ?? '') === 'verified' && !empty($proof['screenshot'])) {
            $approvedTotal += (float)($proof['amount'] ?? 0);
            $approvedCount++;
        }
    }
    $expenseTotal = 0.0;
    foreach ($expenses as $expense) {
        $expenseTotal += (float)($expense['amount'] ?? 0);
    }
    return [
        'totalRaised' => max(0, $approvedTotal - $expenseTotal),
        'donorCount' => $approvedCount,
    ];
}

function mmw_store_set_meta(string $key, string $value): void
{
    $stmt = mmw_db()->prepare(
        'INSERT INTO site_meta (meta_key, meta_value) VALUES (:k, :v)
         ON DUPLICATE KEY UPDATE meta_value = VALUES(meta_value)'
    );
    $stmt->execute([':k' => $key, ':v' => $value]);
}

function mmw_store_get_meta(string $key): ?string
{
    $stmt = mmw_db()->prepare('SELECT meta_value FROM site_meta WHERE meta_key = :k LIMIT 1');
    $stmt->execute([':k' => $key]);
    $value = $stmt->fetchColumn();
    return $value === false ? null : (string)$value;
}

function mmw_normalize_phone(string $value): string
{
    $digits = preg_replace('/[^0-9]/', '', $value) ?? '';
    if (str_starts_with($digits, '00')) {
        $digits = substr($digits, 2);
    }
    if (str_starts_with($digits, '0')) {
        $digits = substr($digits, 1);
    }
    $codes = ['971', '966', '972', '249', '251', '254', '255', '256', '234', '250', '233', '20', '27', '44', '49', '46', '1'];
    usort($codes, static fn(string $a, string $b): int => strlen($b) <=> strlen($a));
    foreach ($codes as $code) {
        if (str_starts_with($digits, $code) && strlen($digits) > strlen($code)) {
            return substr($digits, strlen($code));
        }
    }
    return $digits;
}
