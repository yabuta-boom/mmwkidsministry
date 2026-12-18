<?php
declare(strict_types=1);

require dirname(__DIR__, 3) . '/.mmw/bootstrap.php';
require_once dirname(__DIR__, 3) . '/.mmw/images.php';

mmw_require_method('GET');
mmw_require_admin();

$role = mmw_admin_role();
$data = ['ok' => true, 'role' => $role];
$staffCollections = ['prayers', 'donations', 'payment_proofs', 'membership_requests', 'expenses', 'finance_income'];
foreach (array_keys(mmw_store_tables()) as $collection) {
    $data[$collection] = ($role === 'staff' && !in_array($collection, $staffCollections, true))
        ? []
        : mmw_collection_all($collection);
}
foreach (['memory_gallery', 'children_gallery'] as $gallery) {
    if (!empty($data[$gallery]) && is_array($data[$gallery])) {
        $data[$gallery] = mmw_public_gallery_items($gallery, $data[$gallery]);
    }
}
$totals = mmw_store_totals();
$data['totalRaised'] = $totals['totalRaised'];
$data['donorCount'] = $totals['donorCount'];
$data['childrenCount'] = mmw_collection_count('children');

if ($role === 'admin') {
    $pdo = mmw_db();
    mmw_prune_contact_messages();
    $data['contact_messages'] = $pdo->query(
        'SELECT id, name, email, phone, subject, message, status, email_sent, created_at FROM contact_messages ORDER BY created_at DESC, id DESC LIMIT 500'
    )->fetchAll(PDO::FETCH_ASSOC);
    $data['member_activity'] = $pdo->query(
        'SELECT id, member_id, email, name, event_type, created_at FROM member_activity ORDER BY created_at DESC, id DESC LIMIT 500'
    )->fetchAll(PDO::FETCH_ASSOC);
    $data['sent_messages'] = $pdo->query(
        'SELECT id, recipient, subject, message, attachment_name, attachment_type, attachment_size, related_contact_id, sent_by, created_at FROM sent_messages ORDER BY created_at DESC, id DESC LIMIT 500'
    )->fetchAll(PDO::FETCH_ASSOC);
} else {
    $data['contact_messages'] = [];
    $data['member_activity'] = [];
    $data['sent_messages'] = [];
}

mmw_json_response(200, $data);
