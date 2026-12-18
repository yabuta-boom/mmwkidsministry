<?php
declare(strict_types=1);

require dirname(__DIR__, 2) . '/.mmw/bootstrap.php';
require_once dirname(__DIR__, 2) . '/.mmw/images.php';

mmw_require_method('GET');

/**
 * Stream a video file with Range support and long-lived caching headers.
 */
function mmw_stream_video(string $file, string $mime, string $etagKey): void
{
    $size = (int)filesize($file);
    $start = 0;
    $end = $size - 1;
    $status = 200;
    $range = (string)($_SERVER['HTTP_RANGE'] ?? '');

    if ($range !== '' && preg_match('/bytes=(\d*)-(\d*)/', $range, $m)) {
        if ($m[1] !== '') {
            $start = (int)$m[1];
        }
        if ($m[2] !== '') {
            $end = min($size - 1, (int)$m[2]);
        }
        if ($m[1] === '' && $m[2] !== '') {
            $start = max(0, $size - (int)$m[2]);
            $end = $size - 1;
        }
        if ($start > $end || $start >= $size) {
            http_response_code(416);
            header('Content-Range: bytes */' . $size);
            exit;
        }
        $status = 206;
    }

    $etag = '"' . $etagKey . '"';
    header('Content-Type: ' . $mime);
    header('Accept-Ranges: bytes');
    header('Cache-Control: public, max-age=31536000, immutable');
    header('X-Content-Type-Options: nosniff');
    header('ETag: ' . $etag);

    if ($status === 200 && ($_SERVER['HTTP_IF_NONE_MATCH'] ?? '') === $etag) {
        http_response_code(304);
        exit;
    }
    if ($status === 206) {
        http_response_code(206);
        header('Content-Range: bytes ' . $start . '-' . $end . '/' . $size);
    }
    header('Content-Length: ' . (string)($end - $start + 1));

    $fp = fopen($file, 'rb');
    if ($fp === false) {
        http_response_code(500);
        exit;
    }
    fseek($fp, $start);
    $remaining = $end - $start + 1;
    while ($remaining > 0 && !feof($fp)) {
        $chunk = fread($fp, (int)min(8192 * 64, $remaining));
        if ($chunk === false) {
            break;
        }
        echo $chunk;
        $remaining -= strlen($chunk);
    }
    fclose($fp);
    exit;
}

// Directly uploaded videos (50 MB max). The URL is /api/media.php?u=<sha1>&ext=mp4
$uploadKey = (string)($_GET['u'] ?? '');
if ($uploadKey !== '') {
    $uploadExt = strtolower((string)($_GET['ext'] ?? ''));
    $uploadExts = ['mp4' => 'video/mp4', 'webm' => 'video/webm', 'mov' => 'video/quicktime', 'ogv' => 'video/ogg'];
    if (!preg_match('/^[a-f0-9]{40}$/', $uploadKey) || !isset($uploadExts[$uploadExt])) {
        http_response_code(400);
        header('Content-Type: text/plain; charset=UTF-8');
        echo 'Bad request';
        exit;
    }
    $file = mmw_video_upload_dir() . '/' . $uploadKey . '.' . $uploadExt;
    if (!is_file($file) || filesize($file) === 0) {
        http_response_code(404);
        header('Content-Type: text/plain; charset=UTF-8');
        echo 'Not found';
        exit;
    }
    mmw_stream_video($file, $uploadExts[$uploadExt], $uploadKey . $uploadExt);
}

$collection = (string)($_GET['c'] ?? '');
$id = (string)($_GET['id'] ?? '');
if (!in_array($collection, ['children_gallery', 'memory_gallery'], true) || !mmw_store_valid_id($id)) {
    http_response_code(400);
    header('Content-Type: text/plain; charset=UTF-8');
    echo 'Bad request';
    exit;
}

$item = mmw_collection_find($collection, $id);
$value = $item !== null && isset($item['video']) && is_string($item['video']) ? $item['video'] : '';
if ($value === '' || !str_starts_with($value, 'data:video/')) {
    http_response_code(404);
    header('Content-Type: text/plain; charset=UTF-8');
    echo 'Not found';
    exit;
}

$decoded = mmw_data_url_decode($value);
if ($decoded === null) {
    http_response_code(404);
    header('Content-Type: text/plain; charset=UTF-8');
    echo 'Not found';
    exit;
}

$mime = $decoded['mime'];
if (!in_array($mime, ['video/mp4', 'video/webm', 'video/ogg', 'video/quicktime'], true)) {
    $mime = 'video/mp4';
}
$extMap = ['video/mp4' => 'mp4', 'video/webm' => 'webm', 'video/ogg' => 'ogv', 'video/quicktime' => 'mov'];
$ext = $extMap[$mime] ?? 'mp4';
$binary = $decoded['data'];
$key = sha1($binary);

$cacheDir = mmw_image_cache_dir() . '/media';
if (!is_dir($cacheDir)) {
    @mkdir($cacheDir, 0755, true);
}
$file = $cacheDir . '/' . $key . '.' . $ext;
if (!is_file($file) || filesize($file) === 0) {
    $tmp = $file . '.tmp';
    @file_put_contents($tmp, $binary, LOCK_EX);
    @rename($tmp, $file);
}

mmw_stream_video($file, $mime, $key);
