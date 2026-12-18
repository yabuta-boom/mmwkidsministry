<?php
declare(strict_types=1);

require dirname(__DIR__, 2) . '/.mmw/bootstrap.php';
require_once dirname(__DIR__, 2) . '/.mmw/images.php';

mmw_require_method('GET');

// The public payload is small, but building it reads the heavy base64 gallery
// rows from MySQL. Cache the finished JSON and clear it when an action writes.
$cacheFile = mmw_image_cache_dir() . '/public_data.json';
$json = '';
if (is_file($cacheFile)) {
    $cached = @file_get_contents($cacheFile);
    if (is_string($cached) && $cached !== '') {
        $json = $cached;
    }
}

if ($json === '') {
    $total = mmw_store_totals();

    $payload = [
        'ok' => true,
        'children' => mmw_collection_all('children'),
        'prayers' => mmw_collection_all('prayers'),
        'memory_gallery' => mmw_public_gallery_items('memory_gallery', mmw_collection_all('memory_gallery')),
        'children_gallery' => mmw_public_gallery_items('children_gallery', mmw_collection_all('children_gallery')),
        'totalRaised' => $total['totalRaised'],
        'donorCount' => $total['donorCount'],
    ];

    $json = json_encode($payload, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    if (!is_string($json) || $json === '') {
        mmw_json_response(500, ['ok' => false, 'error' => 'Unable to load site data.']);
    }
    @file_put_contents($cacheFile, $json, LOCK_EX);
}

$etag = '"' . md5($json) . '"';

header('Content-Type: application/json; charset=UTF-8');
header('Cache-Control: public, max-age=0, must-revalidate');
header('ETag: ' . $etag);
header('X-Content-Type-Options: nosniff');

if (($_SERVER['HTTP_IF_NONE_MATCH'] ?? '') === $etag) {
    http_response_code(304);
    exit;
}

header('Content-Length: ' . (string)strlen($json));
echo $json;
exit;
