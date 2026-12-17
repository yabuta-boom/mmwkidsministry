<?php
declare(strict_types=1);

require dirname(__DIR__, 3) . '/.mmw/bootstrap.php';

mmw_require_method('GET');
mmw_require_admin();

$data = ['ok' => true];
foreach (array_keys(mmw_store_tables()) as $collection) {
    $data[$collection] = mmw_collection_all($collection);
}
$totals = mmw_store_totals();
$data['totalRaised'] = $totals['totalRaised'];
$data['donorCount'] = $totals['donorCount'];

mmw_json_response(200, $data);
