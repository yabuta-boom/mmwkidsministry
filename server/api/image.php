<?php
declare(strict_types=1);

require dirname(__DIR__, 2) . '/.mmw/bootstrap.php';
require_once dirname(__DIR__, 2) . '/.mmw/images.php';

mmw_require_method('GET');

$collection = (string)($_GET['c'] ?? '');
$id = (string)($_GET['id'] ?? '');
$index = (int)($_GET['i'] ?? 0);
if (!in_array($collection, ['children_gallery', 'memory_gallery'], true) || !mmw_store_valid_id($id) || $index < 0 || $index > 60) {
    http_response_code(400);
    header('Content-Type: text/plain; charset=UTF-8');
    echo 'Bad request';
    exit;
}

$width = (int)($_GET['w'] ?? 1080);
$width = max(16, min(2400, $width));
$format = strtolower((string)($_GET['f'] ?? 'webp'));
if (!in_array($format, ['avif', 'webp', 'jpeg'], true)) {
    $format = 'webp';
}

$value = mmw_gallery_image_value($collection, $id, $index);
if ($value === null || !str_starts_with($value, 'data:image/')) {
    http_response_code(404);
    header('Content-Type: text/plain; charset=UTF-8');
    echo 'Not found';
    exit;
}

$cacheDir = mmw_image_cache_dir() . '/img';
if (!is_dir($cacheDir)) {
    @mkdir($cacheDir, 0755, true);
}

$decode = mmw_data_url_decode($value);
if ($decode === null) {
    http_response_code(404);
    header('Content-Type: text/plain; charset=UTF-8');
    echo 'Not found';
    exit;
}

$binary = $decode['data'];
$key = sha1($binary . '|' . $width . '|' . $format);
$extMap = ['avif' => 'avif', 'webp' => 'webp', 'jpeg' => 'jpg'];
$ext = $extMap[$format];
$cacheFile = $cacheDir . '/' . $key . '.' . $ext;

$usable = is_file($cacheFile) && filesize($cacheFile) > 0;
if (!$usable) {
    $saved = mmw_image_encode($binary, $width, $format, $cacheDir, $key);
    if ($saved === null) {
        http_response_code(500);
        header('Content-Type: text/plain; charset=UTF-8');
        echo 'Image unavailable';
        exit;
    }
    $cacheFile = $saved['file'];
    $ext = $saved['ext'];
    $format = $saved['format'];
}

$mimeMap = ['avif' => 'image/avif', 'webp' => 'image/webp', 'jpg' => 'image/jpeg'];
$mime = $mimeMap[$ext] ?? 'image/webp';
$etag = '"' . $key . '-' . $width . '-' . $ext . '"';

header('Content-Type: ' . $mime);
header('Cache-Control: public, max-age=31536000, immutable');
header('X-Content-Type-Options: nosniff');
header('ETag: ' . $etag);
header('Accept-Ranges: none');

if (($_SERVER['HTTP_IF_NONE_MATCH'] ?? '') === $etag) {
    http_response_code(304);
    exit;
}

header('Content-Length: ' . (string)filesize($cacheFile));
readfile($cacheFile);
exit;

/**
 * Resize and encode one image to a modern format. Falls back gracefully when
 * a format is not supported by the server.
 */
function mmw_image_encode(string $binary, int $width, string $format, string $cacheDir, string $key): ?array
{
    if (!function_exists('imagecreatefromstring')) {
        return null;
    }
    $source = @imagecreatefromstring($binary);
    if ($source === false) {
        return null;
    }
    $srcW = imagesx($source);
    $srcH = imagesy($source);
    if ($srcW < 1 || $srcH < 1) {
        imagedestroy($source);
        return null;
    }

    if ($srcW > $width) {
        $dstW = $width;
        $dstH = max(1, (int)round($srcH * ($width / $srcW)));
        $resized = imagecreatetruecolor($dstW, $dstH);
        if ($resized === false) {
            imagedestroy($source);
            return null;
        }
        imagealphablending($resized, false);
        imagesavealpha($resized, true);
        imagecopyresampled($resized, $source, 0, 0, 0, 0, $dstW, $dstH, $srcW, $srcH);
        imagedestroy($source);
        $source = $resized;
    } else {
        imagealphablending($source, false);
        imagesavealpha($source, true);
    }

    $attempts = $format === 'avif' ? ['avif', 'webp'] : ($format === 'webp' ? ['webp', 'jpeg'] : ['jpeg', 'webp']);
    $extMap = ['avif' => 'avif', 'webp' => 'webp', 'jpeg' => 'jpg'];
    foreach ($attempts as $try) {
        $ext = $extMap[$try];
        $file = $cacheDir . '/' . $key . '.' . $ext;
        $tmp = $file . '.tmp';
        $ok = false;
        if ($try === 'avif' && function_exists('imageavif')) {
            $ok = @imageavif($source, $tmp, 70, 6);
        } elseif ($try === 'webp' && function_exists('imagewebp')) {
            $ok = @imagewebp($source, $tmp, 82);
        } elseif ($try === 'jpeg' && function_exists('imagejpeg')) {
            $flat = imagecreatetruecolor(imagesx($source), imagesy($source));
            if ($flat !== false) {
                imagefill($flat, 0, 0, imagecolorallocate($flat, 255, 255, 255));
                imagecopy($flat, $source, 0, 0, 0, 0, imagesx($source), imagesy($source));
                $ok = @imagejpeg($flat, $tmp, 82);
                imagedestroy($flat);
            }
        }
        if ($ok && is_file($tmp) && filesize($tmp) > 0) {
            @rename($tmp, $file);
            imagedestroy($source);
            return ['file' => $file, 'ext' => $ext, 'format' => $try];
        }
        @unlink($tmp);
    }

    imagedestroy($source);
    return null;
}
