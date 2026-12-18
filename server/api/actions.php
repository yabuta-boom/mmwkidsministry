<?php
declare(strict_types=1);

require dirname(__DIR__, 2) . '/.mmw/bootstrap.php';
require_once dirname(__DIR__, 2) . '/.mmw/images.php';

mmw_require_method('POST');

$body = mmw_read_json_body();
$action = trim((string)($body['action'] ?? ''));

// Any successful action can change public data. Remove the public JSON cache
// so the next /api/data.php request builds a fresh copy.
register_shutdown_function(static function (): void {
    $cacheFile = dirname(__DIR__, 2) . '/.mmw/cache/public_data.json';
    if (is_file($cacheFile)) {
        @unlink($cacheFile);
    }
});

$publicActions = [
    'prayer_add',
    'prayer_like',
    'payment_proof_add',
    'membership_request_add',
    'member_login',
    'member_giving',
    'member_logout',
];

$adminActions = [
    'children_add', 'children_update', 'children_delete',
    'prayers_update', 'prayers_delete',
    'donations_add', 'donations_delete',
    'payment_proofs_update', 'payment_proofs_delete', 'payment_proofs_mark_counted',
    'membership_requests_update', 'membership_requests_delete',
    'expenses_add', 'expenses_delete',
    'finance_income_add', 'finance_income_update', 'finance_income_delete',
    'memory_gallery_add', 'memory_gallery_delete', 'memory_gallery_toggle_pin',
    'children_gallery_add', 'children_gallery_update', 'children_gallery_batch', 'children_gallery_delete',
    'children_gallery_toggle_pin', 'children_gallery_rename_event', 'children_gallery_reorder',
    'contact_reply', 'admin_message_send', 'messages_delete',
];

$staffActions = [
    'prayers_update', 'prayers_delete',
    'donations_add', 'donations_delete',
    'payment_proofs_update', 'payment_proofs_delete', 'payment_proofs_mark_counted',
    'membership_requests_update', 'membership_requests_delete',
];

if ($action === '') {
    mmw_json_response(400, ['ok' => false, 'error' => 'Action is required.']);
}
if (in_array($action, $adminActions, true)) {
    if (in_array($action, $staffActions, true)) {
        mmw_require_admin();
    } else {
        mmw_require_admin_role(['admin']);
    }
} elseif (!in_array($action, $publicActions, true)) {
    mmw_json_response(400, ['ok' => false, 'error' => 'Unknown action.']);
}

function mmw_action_text(array $src, string $key, int $max, bool $required = false, string $default = ''): string
{
    $value = $src[$key] ?? $default;
    if (!is_string($value) && !is_numeric($value)) {
        $value = $default;
    }
    $value = trim((string)$value);
    if ($required && $value === '') {
        mmw_json_response(422, ['ok' => false, 'error' => 'Missing required field: ' . $key . '.']);
    }
    if (mmw_text_length($value) > $max) {
        mmw_json_response(422, ['ok' => false, 'error' => 'Field is too long: ' . $key . '.']);
    }
    return $value;
}

function mmw_action_optional_text(array $src, string $key, int $max): ?string
{
    if (!array_key_exists($key, $src) || $src[$key] === null) {
        return null;
    }
    $value = mmw_action_text($src, $key, $max);
    return $value === '' ? null : $value;
}

function mmw_action_item(array $body): array
{
    $item = $body['item'] ?? null;
    if (!is_array($item)) {
        mmw_json_response(422, ['ok' => false, 'error' => 'Item payload is required.']);
    }
    return $item;
}

function mmw_action_image(array $src, string $key = 'screenshot', int $maxBytes = 25165824): string
{
    $value = $src[$key] ?? '';
    if (!is_string($value) || $value === '' || !str_starts_with($value, 'data:image/')) {
        mmw_json_response(422, ['ok' => false, 'error' => 'A valid image screenshot is required.']);
    }
    if (strlen($value) > $maxBytes) {
        mmw_json_response(413, ['ok' => false, 'error' => 'The screenshot is too large.']); 
    }
    return $value;
}

function mmw_action_timestamp(array $src): string
{
    $value = $src['timestamp'] ?? '';
    if (is_string($value) && $value !== '' && strlen($value) <= 40 && strtotime($value) !== false) {
        return $value;
    }
    return gmdate('c');
}

function mmw_action_enum(array $src, string $key, array $allowed, string $default): string
{
    $value = (string)($src[$key] ?? $default);
    return in_array($value, $allowed, true) ? $value : $default;
}

function mmw_action_number(array $src, string $key): float
{
    $value = $src[$key] ?? null;
    if (!is_numeric($value)) {
        mmw_json_response(422, ['ok' => false, 'error' => 'A valid amount is required.']);
    }
    $number = (float)$value;
    if (!is_finite($number) || $number <= 0 || $number > 1000000000) {
        mmw_json_response(422, ['ok' => false, 'error' => 'A valid amount is required.']);
    }
    return $number;
}

function mmw_action_finance_income_payload(array $src): array
{
    $monthKey = trim((string)($src['monthKey'] ?? ''));
    if (preg_match('/^\\d{4}-(?:[1-9]|1[0-3])$/', $monthKey) !== 1) {
        mmw_json_response(422, ['ok' => false, 'error' => 'A valid Ethiopian month is required.']);
    }
    $title = mmw_action_text($src, 'title', 140, true);
    $amount = mmw_action_number($src, 'amount');
    $note = mmw_action_text($src, 'note', 500);
    return [
        'monthKey' => $monthKey,
        'title' => $title,
        'amount' => $amount,
        'note' => $note,
    ];
}

function mmw_action_children_gallery_batch(array $body): void
{
    $photosInput = $body['photos'] ?? null;
    if (!is_array($photosInput) || count($photosInput) === 0) {
        mmw_json_response(422, ['ok' => false, 'error' => 'At least one photo is required.']);
    }
    if (count($photosInput) > 30) {
        mmw_json_response(422, ['ok' => false, 'error' => 'A memory can include at most 30 photos.']);
    }
    $title = mmw_action_text($body, 'title', 160, true);
    $description = mmw_action_text($body, 'description', 1000, false, 'Sunday school children memory photo.');
    if ($description === '') {
        $description = 'Sunday school children memory photo.';
    }
    $event = mmw_action_text($body, 'event', 120, false, 'General');
    if ($event === '') {
        $event = 'General';
    }
    $date = mmw_action_text($body, 'date', 120, false, 'Current Term');
    if ($date === '') {
        $date = 'Current Term';
    }
    $video = mmw_action_text($body, 'video', 10000000);

    $images = [];
    foreach ($photosInput as $photo) {
        if (!is_array($photo)) {
            mmw_json_response(422, ['ok' => false, 'error' => 'Invalid photo payload.']);
        }
        $image = $photo['image'] ?? '';
        if (!is_string($image) || trim($image) === '') {
            mmw_json_response(422, ['ok' => false, 'error' => 'Every memory photo needs an image.']);
        }
        if (strlen($image) > 12000000) {
            mmw_json_response(422, ['ok' => false, 'error' => 'A memory photo is too large.']);
        }
        $images[] = $image;
    }

    $existingId = trim((string)($body['existingId'] ?? ''));
    $existing = null;
    if ($existingId !== '') {
        if (!mmw_store_valid_id($existingId)) {
            mmw_json_response(422, ['ok' => false, 'error' => 'A valid memory id is required.']);
        }
        $existing = mmw_collection_find('children_gallery', $existingId);
        if ($existing === null) {
            mmw_json_response(404, ['ok' => false, 'error' => 'Memory not found.']);
        }
    }

    if ($existing !== null) {
        foreach ($images as $index => $image) {
            $images[$index] = mmw_gallery_resolve_image('children_gallery', $existing, $image);
        }
        $video = mmw_gallery_resolve_video('children_gallery', $existing, $video);
    }
    $cover = $images[0];

    if ($existing !== null) {
        $updated = $existing;
        $updated['title'] = $title;
        $updated['description'] = $description;
        $updated['event'] = $event;
        $updated['date'] = $date;
        $updated['image'] = $cover;
        $updated['images'] = $images;
        if ($video !== '') {
            $updated['video'] = $video;
        } else {
            unset($updated['video']);
        }
        $saved = mmw_collection_update('children_gallery', $existingId, $updated);
        $publicSaved = mmw_public_gallery_items('children_gallery', [$saved])[0] ?? $saved;
        mmw_json_response(200, ['ok' => true, 'id' => $existingId, 'item' => $publicSaved, 'items' => [$publicSaved]]);
    }

    $baseSort = mmw_collection_max_sort_order('children_gallery');
    $item = [
        'id' => 'child-mem-' . bin2hex(random_bytes(6)),
        'title' => $title,
        'description' => $description,
        'event' => $event,
        'date' => $date,
        'image' => $cover,
        'images' => $images,
    ];
    if ($video !== '') {
        $item['video'] = $video;
    }
    $saved = mmw_collection_insert('children_gallery', $item, true, $baseSort + 1, true);
    $publicSaved = mmw_public_gallery_items('children_gallery', [$saved])[0] ?? $saved;
    mmw_json_response(200, ['ok' => true, 'id' => $saved['id'], 'item' => $publicSaved, 'items' => [$publicSaved]]);
}

function mmw_action_children_gallery_reorder(array $body): void
{
    $idsInput = $body['ids'] ?? null;
    if (!is_array($idsInput) || count($idsInput) === 0) {
        mmw_json_response(422, ['ok' => false, 'error' => 'A list of memory ids is required.']);
    }
    if (count($idsInput) > 1000) {
        mmw_json_response(422, ['ok' => false, 'error' => 'Too many memory ids.']);
    }
    $ids = [];
    foreach ($idsInput as $raw) {
        if (!is_string($raw) || !mmw_store_valid_id($raw)) {
            mmw_json_response(422, ['ok' => false, 'error' => 'A valid memory id is required.']);
        }
        if (!in_array($raw, $ids, true)) {
            $ids[] = $raw;
        }
    }

    $existing = mmw_collection_all('children_gallery');
    $existingIds = [];
    foreach ($existing as $item) {
        $eid = (string)($item['id'] ?? '');
        if ($eid !== '') {
            $existingIds[] = $eid;
        }
    }
    $existingSet = array_flip($existingIds);
    $ordered = [];
    foreach ($ids as $id) {
        if (isset($existingSet[$id])) {
            $ordered[] = $id;
        }
    }
    foreach ($existingIds as $eid) {
        if (!in_array($eid, $ordered, true)) {
            $ordered[] = $eid;
        }
    }
    if ($ordered === []) {
        mmw_json_response(200, ['ok' => true, 'count' => 0]);
    }

    $pdo = mmw_db();
    $total = count($ordered);
    $pdo->beginTransaction();
    try {
        // First item in the list gets the highest sort_order so it appears first.
        foreach ($ordered as $index => $id) {
            mmw_collection_set_sort_order('children_gallery', $id, $total - $index);
        }
        $pdo->commit();
    } catch (Throwable $e) {
        if ($pdo->inTransaction()) {
            $pdo->rollBack();
        }
        throw $e;
    }
    mmw_json_response(200, ['ok' => true, 'count' => $total]);
}

function mmw_action_admin_add(string $collection, array $body): void
{
    $item = mmw_action_item($body);
    $saved = mmw_collection_insert($collection, $item, true, null, false);
    mmw_json_response(200, ['ok' => true, 'id' => $saved['id']]);
}

function mmw_action_admin_update(string $collection, array $body): void
{
    $item = mmw_action_item($body);
    $id = (string)($item['id'] ?? '');
    if (!mmw_store_valid_id($id)) {
        mmw_json_response(422, ['ok' => false, 'error' => 'A valid item id is required.']);
    }
    $saved = mmw_collection_update($collection, $id, $item);
    mmw_json_response(200, ['ok' => true, 'id' => $saved['id']]);
}

function mmw_action_admin_delete(string $collection, array $body): void
{
    $id = (string)($body['id'] ?? '');
    if (!mmw_store_valid_id($id)) {
        mmw_json_response(422, ['ok' => false, 'error' => 'A valid item id is required.']);
    }
    $deleted = mmw_collection_delete($collection, $id);
    mmw_json_response(200, ['ok' => true, 'deleted' => $deleted]);
}

function mmw_record_member_activity(string $memberId, string $email, string $name, string $type): void
{
    try {
        $stmt = mmw_db()->prepare(
            'INSERT INTO member_activity (member_id, email, name, event_type, ip_address) VALUES (:member_id, :email, :name, :event_type, :ip_address)'
        );
        $stmt->execute([
            ':member_id' => $memberId,
            ':email' => $email,
            ':name' => $name,
            ':event_type' => $type === 'signup' ? 'signup' : 'login',
            ':ip_address' => substr((string)($_SERVER['REMOTE_ADDR'] ?? ''), 0, 45),
        ]);
    } catch (Throwable $e) {
        error_log('MMW member activity log failed: ' . $e->getMessage());
    }
}

function mmw_action_admin_toggle(string $collection, string $field, array $body): void
{
    $id = (string)($body['id'] ?? '');
    if (!mmw_store_valid_id($id)) {
        mmw_json_response(422, ['ok' => false, 'error' => 'A valid item id is required.']);
    }
    $item = mmw_collection_patch($collection, $id, static function (array $entry) use ($field): array {
        $entry[$field] = !($entry[$field] ?? false);
        return $entry;
    });
    mmw_json_response(200, ['ok' => true, 'id' => $id, 'value' => (bool)($item[$field] ?? false)]);
}

try {
    switch ($action) {
        case 'prayer_add': {
            $item = mmw_action_item($body);
            $sticker = mmw_action_enum($item, 'sticker', ['heart', 'pray', 'star', 'cross', 'sun'], 'pray');
            $record = [
                'id' => mmw_action_text($item, 'id', 120),
                'author' => mmw_action_text($item, 'author', 120, true),
                'location' => mmw_action_text($item, 'location', 120, false, 'Global Supporter'),
                'message' => mmw_action_text($item, 'message', 3000, true),
                'timestamp' => mmw_action_timestamp($item),
                'likes' => 0,
                'sticker' => $sticker,
            ];
            foreach (['messageAm' => 3000, 'locationAm' => 120, 'authorAm' => 120] as $field => $max) {
                $value = mmw_action_optional_text($item, $field, $max);
                if ($value !== null) {
                    $record[$field] = $value;
                }
            }
            $saved = mmw_collection_insert('prayers', $record, true, null, true);
            mmw_json_response(200, ['ok' => true, 'id' => $saved['id']]);
        }

        case 'prayer_like': {
            $id = (string)($body['id'] ?? '');
            if (!mmw_store_valid_id($id)) {
                mmw_json_response(422, ['ok' => false, 'error' => 'A valid prayer id is required.']);
            }
            $item = mmw_collection_patch('prayers', $id, static function (array $prayer): array {
                $prayer['likes'] = max(0, (int)($prayer['likes'] ?? 0)) + 1;
                return $prayer;
            });
            mmw_json_response(200, ['ok' => true, 'id' => $id, 'likes' => (int)$item['likes']]);
        }

        case 'payment_proof_add': {
            $item = mmw_action_item($body);
            $record = [
                'id' => mmw_action_text($item, 'id', 120),
                'donorName' => mmw_action_text($item, 'donorName', 160, true),
                'amount' => mmw_action_number($item, 'amount'),
                'goal' => mmw_action_enum($item, 'goal', ['children', 'school_build', 'classroom_renovation', 'sunday_school'], 'children'),
                'message' => mmw_action_optional_text($item, 'message', 3000),
                'channel' => mmw_action_text($item, 'channel', 120, false, 'Direct Bank Transfer'),
                'currency' => mmw_action_text($item, 'currency', 12, false, 'ETB'),
                'screenshot' => mmw_action_image($item),
                'timestamp' => mmw_action_timestamp($item),
                'status' => 'received',
            ];
            if ($record['message'] === null) {
                unset($record['message']);
            }
            $saved = mmw_collection_insert('payment_proofs', $record, true, null, true);
            mmw_json_response(200, ['ok' => true, 'id' => $saved['id']]);
        }

        case 'membership_request_add': {
            $item = mmw_action_item($body);
            $email = strtolower(trim((string)($item['email'] ?? '')));
            if ($email === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
                mmw_json_response(422, ['ok' => false, 'error' => 'Please enter a valid email address.']);
            }
            $password = (string)($body['password'] ?? ($item['password'] ?? ''));
            $passwordLength = mmw_text_length($password);
            if ($passwordLength < 8 || $passwordLength > 200) {
                mmw_json_response(422, ['ok' => false, 'error' => 'Password must be at least 8 characters.']);
            }
            $config = mmw_config();
            $adminEmail = strtolower(trim((string)($config['admin_email'] ?? '')));
            if ($adminEmail !== '' && hash_equals($adminEmail, $email)) {
                mmw_json_response(422, ['ok' => false, 'error' => 'This email cannot be used for a member account.']);
            }
            foreach (mmw_collection_all('membership_requests') as $existing) {
                if (strtolower(trim((string)($existing['email'] ?? ''))) === $email) {
                    mmw_json_response(422, ['ok' => false, 'error' => 'An account with this email already exists. Please sign in.']);
                }
            }
            $check = mmw_db()->prepare('SELECT member_id FROM member_accounts WHERE email = :email LIMIT 1');
            $check->execute([':email' => $email]);
            if ($check->fetchColumn() !== false) {
                mmw_json_response(422, ['ok' => false, 'error' => 'An account with this email already exists. Please sign in.']);
            }
            $record = [
                'id' => mmw_action_text($item, 'id', 120),
                'memberType' => mmw_action_enum($item, 'memberType', ['person', 'organization'], 'person'),
                'name' => mmw_action_text($item, 'name', 160, true),
                'phone' => mmw_action_text($item, 'phone', 60, true),
                'email' => $email,
                'amount' => mmw_action_number($item, 'amount'),
                'monthlyPledge' => mmw_action_number($item, 'amount'),
                'currency' => mmw_action_enum($item, 'currency', ['ETB', 'USD'], 'ETB'),
                'frequency' => mmw_action_enum($item, 'frequency', ['monthly', 'yearly', 'three_months'], 'monthly'),
                'givingLocation' => mmw_action_enum($item, 'givingLocation', ['ethiopia', 'foreign'], 'ethiopia'),
                'bank' => mmw_action_enum($item, 'bank', ['awash', 'berhan'], 'awash'),
                'screenshot' => mmw_action_image($item),
                'timestamp' => mmw_action_timestamp($item),
                'status' => 'new',
                'givingLog' => [],
            ];
            $saved = mmw_collection_insert('membership_requests', $record, true, null, true);
            try {
                $stmt = mmw_db()->prepare(
                    'INSERT INTO member_accounts (member_id, email, password_hash) VALUES (:member_id, :email, :password_hash)'
                );
                $stmt->execute([
                    ':member_id' => $saved['id'],
                    ':email' => $email,
                    ':password_hash' => password_hash($password, PASSWORD_DEFAULT),
                ]);
            } catch (Throwable $e) {
                mmw_collection_delete('membership_requests', $saved['id']);
                throw $e;
            }
            mmw_record_member_activity($saved['id'], $email, $record['name'], 'signup');
            mmw_json_response(200, ['ok' => true, 'id' => $saved['id']]);
        }

        case 'member_login': {
            $email = strtolower(trim((string)($body['email'] ?? '')));
            $password = (string)($body['password'] ?? '');
            if ($email === '' || $password === '') {
                mmw_json_response(422, ['ok' => false, 'error' => 'Email and password are required.']);
            }

            // Admin signs in through the same form. Do not show a separate admin login.
            $config = mmw_config();
            $adminEmail = strtolower(trim((string)($config['admin_email'] ?? '')));
            $adminHash = (string)($config['admin_password_hash'] ?? '');
            if ($adminEmail !== '' && $adminHash !== '' && hash_equals($adminEmail, $email) && password_verify($password, $adminHash)) {
                mmw_start_session();
                session_regenerate_id(true);
                unset($_SESSION['mmw_member_id'], $_SESSION['mmw_member_last_seen']);
                $_SESSION['mmw_admin_authenticated'] = true;
                $_SESSION['mmw_admin_email'] = $adminEmail;
                $_SESSION['mmw_admin_role'] = 'admin';
                $_SESSION['mmw_admin_last_seen'] = time();
                try {
                    mmw_sync_admin_user($config, $_SERVER['REMOTE_ADDR'] ?? null);
                } catch (Throwable $e) {
                    error_log('MMW admin database sync failed: ' . $e->getMessage());
                }
                mmw_json_response(200, ['ok' => true, 'role' => 'admin', 'email' => $adminEmail]);
            }

            if (hash_equals('staff@mmwnextgen.com', $email)) {
                $staffStmt = mmw_db()->prepare(
                    'SELECT password_hash, role, is_active FROM admin_users WHERE email = :email LIMIT 1'
                );
                $staffStmt->execute([':email' => $email]);
                $staff = $staffStmt->fetch(PDO::FETCH_ASSOC);
                if (
                    is_array($staff)
                    && (int)($staff['is_active'] ?? 0) === 1
                    && (string)($staff['role'] ?? '') === 'staff'
                    && password_verify($password, (string)($staff['password_hash'] ?? ''))
                ) {
                    mmw_start_session();
                    session_regenerate_id(true);
                    unset($_SESSION['mmw_member_id'], $_SESSION['mmw_member_last_seen']);
                    $_SESSION['mmw_admin_authenticated'] = true;
                    $_SESSION['mmw_admin_email'] = $email;
                    $_SESSION['mmw_admin_role'] = 'staff';
                    $_SESSION['mmw_admin_last_seen'] = time();
                    try {
                        $touch = mmw_db()->prepare(
                            'UPDATE admin_users SET last_login_at = NOW(), last_login_ip = :ip WHERE email = :email'
                        );
                        $touch->execute([
                            ':ip' => substr((string)($_SERVER['REMOTE_ADDR'] ?? ''), 0, 45),
                            ':email' => $email,
                        ]);
                    } catch (Throwable $e) {
                        error_log('MMW staff login update failed: ' . $e->getMessage());
                    }
                    mmw_json_response(200, ['ok' => true, 'role' => 'staff', 'email' => $email]);
                }
            }

            $stmt = mmw_db()->prepare('SELECT member_id, password_hash FROM member_accounts WHERE email = :email LIMIT 1');
            $stmt->execute([':email' => $email]);
            $account = $stmt->fetch(PDO::FETCH_ASSOC);
            if (!is_array($account) || !password_verify($password, (string)$account['password_hash'])) {
                usleep(300000);
                mmw_json_response(401, ['ok' => false, 'error' => 'Invalid email or password.']);
            }
            $memberId = (string)$account['member_id'];
            $match = mmw_collection_find('membership_requests', $memberId);
            if (!mmw_store_valid_id($memberId) || $match === null) {
                mmw_json_response(401, ['ok' => false, 'error' => 'Invalid email or password.']);
            }
            mmw_start_session();
            session_regenerate_id(true);
            unset($_SESSION['mmw_admin_authenticated'], $_SESSION['mmw_admin_email'], $_SESSION['mmw_admin_role'], $_SESSION['mmw_admin_last_seen']);
            $_SESSION['mmw_member_id'] = $memberId;
            $_SESSION['mmw_member_last_seen'] = time();
            try {
                $touch = mmw_db()->prepare('UPDATE member_accounts SET last_login_at = NOW() WHERE member_id = :member_id');
                $touch->execute([':member_id' => $memberId]);
            } catch (Throwable $e) {
                error_log('MMW member login update failed: ' . $e->getMessage());
            }
            mmw_record_member_activity($memberId, $email, (string)($match['name'] ?? ''), 'login');
            mmw_json_response(200, ['ok' => true, 'role' => 'member', 'member' => $match]);
        }

        case 'member_giving': {
            mmw_start_session();
            $memberId = (string)($_SESSION['mmw_member_id'] ?? '');
            if (!mmw_store_valid_id($memberId) || mmw_collection_find('membership_requests', $memberId) === null) {
                mmw_json_response(401, ['ok' => false, 'error' => 'Member login required.']);
            }
            $cycleKey = mmw_action_text($body, 'cycleKey', 120, true);
            $amount = mmw_action_number($body, 'amount');
            $screenshot = mmw_action_image($body);
            $updated = mmw_collection_patch('membership_requests', $memberId, static function (array $member) use ($cycleKey, $amount, $screenshot): array {
                $log = isset($member['givingLog']) && is_array($member['givingLog']) ? $member['givingLog'] : [];
                $filtered = [];
                foreach ($log as $entry) {
                    if (is_array($entry) && (string)($entry['cycleKey'] ?? '') !== $cycleKey) {
                        $filtered[] = $entry;
                    }
                }
                $filtered[] = [
                    'cycleKey' => $cycleKey,
                    'amount' => $amount,
                    'currency' => (string)($member['currency'] ?? 'ETB'),
                    'screenshot' => $screenshot,
                    'timestamp' => gmdate('c'),
                ];
                $member['givingLog'] = $filtered;
                $member['monthlyPledge'] = $amount;
                return $member;
            });
            mmw_json_response(200, ['ok' => true, 'member' => $updated]);
        }

        case 'member_logout': {
            mmw_start_session();
            unset($_SESSION['mmw_member_id'], $_SESSION['mmw_member_last_seen']);
            mmw_json_response(200, ['ok' => true]);
        }

        case 'children_add':
            mmw_action_admin_add('children', $body);
        case 'children_update':
            mmw_action_admin_update('children', $body);
        case 'children_delete':
            mmw_action_admin_delete('children', $body);
        case 'prayers_update':
            mmw_action_admin_update('prayers', $body);
        case 'prayers_delete':
            mmw_action_admin_delete('prayers', $body);
        case 'donations_add':
            mmw_action_admin_add('donations', $body);
        case 'donations_delete':
            mmw_action_admin_delete('donations', $body);
        case 'payment_proofs_update':
            mmw_action_admin_update('payment_proofs', $body);
        case 'payment_proofs_delete':
            mmw_action_admin_delete('payment_proofs', $body);
        case 'payment_proofs_mark_counted': {
            $ids = $body['ids'] ?? null;
            if (!is_array($ids)) {
                mmw_json_response(422, ['ok' => false, 'error' => 'A list of ids is required.']);
            }
            $count = 0;
            foreach ($ids as $id) {
                if (!is_string($id) || !mmw_store_valid_id($id)) {
                    continue;
                }
                if (mmw_collection_find('payment_proofs', $id) === null) {
                    continue;
                }
                mmw_collection_patch('payment_proofs', $id, static function (array $proof): array {
                    $proof['countedInTotal'] = true;
                    return $proof;
                });
                $count++;
            }
            mmw_json_response(200, ['ok' => true, 'count' => $count]);
        }
        case 'membership_requests_update':
            mmw_action_admin_update('membership_requests', $body);
        case 'membership_requests_delete':
            mmw_action_admin_delete('membership_requests', $body);
        case 'expenses_add':
            mmw_action_admin_add('expenses', $body);
        case 'expenses_delete':
            mmw_action_admin_delete('expenses', $body);
        case 'finance_income_add': {
            $item = mmw_action_finance_income_payload(mmw_action_item($body));
            $saved = mmw_collection_insert('finance_income', $item, true, null, false);
            mmw_json_response(200, ['ok' => true, 'id' => $saved['id']]);
        }
        case 'finance_income_update': {
            $item = mmw_action_finance_income_payload(mmw_action_item($body));
            $id = (string)($body['item']['id'] ?? '');
            if (!mmw_store_valid_id($id)) {
                mmw_json_response(422, ['ok' => false, 'error' => 'A valid item id is required.']);
            }
            $item['id'] = $id;
            $saved = mmw_collection_update('finance_income', $id, $item);
            mmw_json_response(200, ['ok' => true, 'id' => $saved['id']]);
        }
        case 'finance_income_delete': {
            $id = (string)($body['id'] ?? '');
            if (!mmw_store_valid_id($id)) {
                mmw_json_response(422, ['ok' => false, 'error' => 'A valid item id is required.']);
            }
            $deleted = mmw_collection_delete('finance_income', $id);
            mmw_json_response(200, ['ok' => true, 'deleted' => $deleted]);
        }
        case 'memory_gallery_add':
            mmw_action_admin_add('memory_gallery', $body);
        case 'memory_gallery_delete':
            mmw_action_admin_delete('memory_gallery', $body);
        case 'memory_gallery_toggle_pin':
            mmw_action_admin_toggle('memory_gallery', 'pinned', $body);
        case 'children_gallery_add':
            mmw_action_admin_add('children_gallery', $body);
        case 'children_gallery_update':
            mmw_action_admin_update('children_gallery', $body);
        case 'children_gallery_batch':
            mmw_action_children_gallery_batch($body);
        case 'children_gallery_delete':
            mmw_action_admin_delete('children_gallery', $body);
        case 'children_gallery_toggle_pin':
            mmw_action_admin_toggle('children_gallery', 'pinned', $body);
        case 'children_gallery_reorder':
            mmw_action_children_gallery_reorder($body);
        case 'messages_delete': {
            $type = (string)($body['type'] ?? '');
            $id = (int)($body['id'] ?? 0);
            if ($id <= 0) {
                mmw_json_response(422, ['ok' => false, 'error' => 'A valid message id is required.']);
            }
            $table = $type === 'sent' ? 'sent_messages' : ($type === 'inbox' ? 'contact_messages' : '');
            if ($table === '') {
                mmw_json_response(422, ['ok' => false, 'error' => 'A valid message type is required.']);
            }
            $stmt = mmw_db()->prepare("DELETE FROM `{$table}` WHERE id = :id");
            $stmt->execute([':id' => $id]);
            if ($stmt->rowCount() === 0) {
                mmw_json_response(404, ['ok' => false, 'error' => 'Message not found.']);
            }
            mmw_json_response(200, ['ok' => true, 'deleted' => true]);
        }
        case 'admin_message_send': {
            $pdo = mmw_db();
            $contactId = (int)($body['contactMessageId'] ?? 0);
            $to = strtolower(trim((string)($body['to'] ?? '')));
            $subject = mmw_action_text($body, 'subject', 180);
            $message = mmw_action_text($body, 'message', 5000, true);
            $contact = null;
            if ($contactId > 0) {
                $contactStmt = $pdo->prepare('SELECT * FROM contact_messages WHERE id = :id LIMIT 1');
                $contactStmt->execute([':id' => $contactId]);
                $contactRow = $contactStmt->fetch(PDO::FETCH_ASSOC);
                if (!is_array($contactRow)) {
                    mmw_json_response(404, ['ok' => false, 'error' => 'Message not found.']);
                }
                $contact = $contactRow;
                if ($to === '') {
                    $to = strtolower(trim((string)($contact['email'] ?? '')));
                }
            }
            if ($to === '' || mmw_text_length($to) > 180 || !filter_var($to, FILTER_VALIDATE_EMAIL)) {
                mmw_json_response(422, ['ok' => false, 'error' => 'Please enter a valid recipient email address.']);
            }
            if ($subject === '') {
                $subject = 'Message from MMW NextGen';
            }

            $attachmentForMail = [];
            $attachmentName = '';
            $attachmentType = '';
            $attachmentSize = 0;
            if (array_key_exists('attachment', $body) && $body['attachment'] !== null) {
                $attachment = $body['attachment'];
                if (!is_array($attachment)) {
                    mmw_json_response(422, ['ok' => false, 'error' => 'Invalid attachment.']);
                }
                $dataUrl = $attachment['dataUrl'] ?? '';
                if (!is_string($dataUrl) || !preg_match('#^data:([A-Za-z0-9.+-]+/[A-Za-z0-9.+-]+);base64,(.+)$#s', $dataUrl, $matches)) {
                    mmw_json_response(422, ['ok' => false, 'error' => 'Invalid attachment data.']);
                }
                $mime = strtolower($matches[1]);
                $allowedMime = [
                    'image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/heic', 'image/heif',
                    'application/pdf', 'text/plain', 'text/csv',
                    'application/msword',
                    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                    'application/vnd.ms-excel',
                    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
                    'application/vnd.ms-powerpoint',
                    'application/vnd.openxmlformats-officedocument.presentationml.presentation',
                    'application/zip',
                ];
                if (!in_array($mime, $allowedMime, true)) {
                    mmw_json_response(422, ['ok' => false, 'error' => 'This attachment type is not supported.']);
                }
                $binary = base64_decode($matches[2], true);
                if ($binary === false || $binary === '') {
                    mmw_json_response(422, ['ok' => false, 'error' => 'Invalid attachment data.']);
                }
                if (strlen($binary) > 4 * 1024 * 1024) {
                    mmw_json_response(413, ['ok' => false, 'error' => 'Attachment must be 4 MB or smaller.']);
                }
                $name = trim((string)($attachment['name'] ?? ''));
                $name = str_replace(["\r", "\n", "\0"], '', $name);
                $name = preg_replace('#[\\\\/]+#', '_', $name) ?? 'attachment';
                $name = trim($name);
                if ($name === '') {
                    $name = 'attachment';
                }
                if (mmw_text_length($name) > 160) {
                    $name = function_exists('mb_substr') ? mb_substr($name, 0, 160, 'UTF-8') : substr($name, 0, 160);
                }
                $attachmentForMail = ['name' => $name, 'type' => $mime, 'data' => $binary];
                $attachmentName = $name;
                $attachmentType = $mime;
                $attachmentSize = strlen($binary);
            }

            require_once dirname(__DIR__, 2) . '/.mmw/mailer.php';
            $config = mmw_config();
            $replyTo = (string)($config['admin_email'] ?? ($config['contact_to'] ?? 'admin@mmwnextgen.com'));
            $mailBody = $message;
            if (is_array($contact)) {
                $mailBody .= "\n\n---\nYour original message:\n" . (string)($contact['message'] ?? '');
            }
            [$sent, $smtpError] = mmw_smtp_send($config, $to, $subject, $mailBody, $replyTo, $attachmentForMail);
            if (!$sent) {
                error_log('MMW admin message mail failed: ' . $smtpError);
                mmw_json_response(502, ['ok' => false, 'error' => 'The email could not be sent right now. Please try again.']);
            }
            $sentBy = (string)($_SESSION['mmw_admin_email'] ?? ($config['admin_email'] ?? ''));
            $insert = $pdo->prepare(
                'INSERT INTO sent_messages (recipient, subject, message, attachment_name, attachment_type, attachment_size, related_contact_id, sent_by) VALUES (:recipient, :subject, :message, :attachment_name, :attachment_type, :attachment_size, :related_contact_id, :sent_by)'
            );
            $insert->execute([
                ':recipient' => $to,
                ':subject' => $subject,
                ':message' => $message,
                ':attachment_name' => $attachmentName,
                ':attachment_type' => $attachmentType,
                ':attachment_size' => $attachmentSize,
                ':related_contact_id' => $contactId > 0 ? $contactId : null,
                ':sent_by' => $sentBy,
            ]);
            if ($contactId > 0) {
                $update = $pdo->prepare("UPDATE contact_messages SET status = 'replied' WHERE id = :id");
                $update->execute([':id' => $contactId]);
            }
            $sentId = (int)$pdo->lastInsertId();
            $rowStmt = $pdo->prepare(
                'SELECT id, recipient, subject, message, attachment_name, attachment_type, attachment_size, related_contact_id, sent_by, created_at FROM sent_messages WHERE id = :id LIMIT 1'
            );
            $rowStmt->execute([':id' => $sentId]);
            $sentRow = $rowStmt->fetch(PDO::FETCH_ASSOC);
            mmw_json_response(200, ['ok' => true, 'sent' => is_array($sentRow) ? $sentRow : null]);
        }
        case 'contact_reply': {
            $id = (int)($body['id'] ?? 0);
            $subject = mmw_action_text($body, 'subject', 180, true);
            $message = mmw_action_text($body, 'message', 5000, true);
            if ($id <= 0) {
                mmw_json_response(422, ['ok' => false, 'error' => 'A valid message id is required.']);
            }
            $pdo = mmw_db();
            $stmt = $pdo->prepare('SELECT * FROM contact_messages WHERE id = :id LIMIT 1');
            $stmt->execute([':id' => $id]);
            $contact = $stmt->fetch(PDO::FETCH_ASSOC);
            if (!is_array($contact)) {
                mmw_json_response(404, ['ok' => false, 'error' => 'Message not found.']);
            }
            $to = trim((string)($contact['email'] ?? ''));
            if ($to === '' || !filter_var($to, FILTER_VALIDATE_EMAIL)) {
                mmw_json_response(422, ['ok' => false, 'error' => 'This message has no email address to reply to.']);
            }

            require_once dirname(__DIR__, 2) . '/.mmw/mailer.php';
            $config = mmw_config();
            $replyTo = (string)($config['contact_to'] ?? ($config['admin_email'] ?? 'admin@mmwnextgen.com'));
            $mailBody = "Hello " . trim((string)($contact['name'] ?? '')) . ",\n\n"
                . $message
                . "\n\n---\nYour original message:\n"
                . (string)($contact['message'] ?? '');

            [$sent, $smtpError] = mmw_smtp_send($config, $to, $subject, $mailBody, $replyTo);
            if (!$sent) {
                error_log('MMW contact reply mail failed: ' . $smtpError);
                mmw_json_response(502, ['ok' => false, 'error' => 'The reply email could not be sent right now. Please try again.']);
            }
            $update = $pdo->prepare("UPDATE contact_messages SET status = 'replied' WHERE id = :id");
            $update->execute([':id' => $id]);
            mmw_json_response(200, ['ok' => true, 'id' => (string)$id, 'status' => 'replied']);
        }
        case 'children_gallery_rename_event': {
            $oldEvent = mmw_action_text($body, 'oldEvent', 120, true);
            $newEvent = mmw_action_text($body, 'newEvent', 120, true);
            $count = 0;
            foreach (mmw_collection_all('children_gallery') as $item) {
                if ((string)($item['event'] ?? '') !== $oldEvent) {
                    continue;
                }
                $item['event'] = $newEvent;
                mmw_collection_update('children_gallery', (string)$item['id'], $item);
                $count++;
            }
            mmw_json_response(200, ['ok' => true, 'count' => $count]);
        }
    }
} catch (Throwable $e) {
    error_log('MMW action failed (' . $action . '): ' . $e->getMessage());
    if ($e instanceof InvalidArgumentException) {
        mmw_json_response(422, ['ok' => false, 'error' => $e->getMessage()]);
    }
    if ($e instanceof RuntimeException && $e->getMessage() === 'Record not found.') {
        mmw_json_response(404, ['ok' => false, 'error' => 'Record not found.']);
    }
    mmw_json_response(500, ['ok' => false, 'error' => 'Unable to complete the request right now.']);
}
