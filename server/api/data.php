<?php
declare(strict_types=1);

require dirname(__DIR__, 2) . '/.mmw/bootstrap.php';

mmw_require_method('GET');

$total = mmw_store_totals();

mmw_json_response(200, [
    'ok' => true,
    'children' => mmw_collection_all('children'),
    'prayers' => mmw_collection_all('prayers'),
    'memory_gallery' => mmw_collection_all('memory_gallery'),
    'children_gallery' => mmw_collection_all('children_gallery'),
    'totalRaised' => $total['totalRaised'],
    'donorCount' => $total['donorCount'],
]);
