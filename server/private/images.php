<?php
declare(strict_types=1);

/**
 * Image helpers for the public gallery.
 *
 * Gallery photos are stored in the database as data URLs. Sending those data
 * URLs inside the public JSON makes the first page load very slow, so this
 * file builds small public URLs that point to /api/image.php. That endpoint
 * resizes and converts photos to modern formats (AVIF / WebP) and caches the
 * result on disk.
 */

function mmw_image_cache_dir(): string
{
    $dir = __DIR__ . '/cache';
    if (!is_dir($dir)) {
        @mkdir($dir, 0755, true);
    }
    return $dir;
}

function mmw_video_upload_dir(): string
{
    $dir = __DIR__ . '/media/videos';
    if (!is_dir($dir)) {
        @mkdir($dir, 0755, true);
    }
    return $dir;
}

function mmw_image_guess_mime(string $mime): string
{
    $mime = strtolower(trim($mime));
    if ($mime === 'image/jpg') {
        return 'image/jpeg';
    }
    $allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif'];
    return in_array($mime, $allowed, true) ? $mime : 'image/jpeg';
}

/**
 * Parse a data URL. Returns ['mime' => ..., 'data' => binary] or null.
 */
function mmw_data_url_decode(string $value): ?array
{
    if (!preg_match('#^data:([a-zA-Z0-9.+/-]+);base64,(.+)$#s', $value, $matches)) {
        return null;
    }
    $binary = base64_decode($matches[2], true);
    if ($binary === false || $binary === '') {
        return null;
    }
    $mime = strtolower(trim($matches[1]));
    if ($mime === 'image/jpg') {
        $mime = 'image/jpeg';
    }
    return [
        'mime' => $mime,
        'data' => $binary,
    ];
}

function mmw_gallery_images(array $item): array
{
    $images = [];
    if (isset($item['images']) && is_array($item['images'])) {
        foreach ($item['images'] as $image) {
            if (is_string($image) && trim($image) !== '') {
                $images[] = $image;
            }
        }
    }
    if ($images === [] && isset($item['image']) && is_string($item['image']) && trim($item['image']) !== '') {
        $images[] = $item['image'];
    }
    return array_values($images);
}

function mmw_image_read_meta(string $dataUrl): array
{
    $key = sha1($dataUrl);
    $file = mmw_image_cache_dir() . '/meta_' . $key . '.json';
    if (is_file($file)) {
        $cached = json_decode((string)@file_get_contents($file), true);
        if (is_array($cached) && isset($cached['width'], $cached['height'])) {
            return $cached;
        }
    }

    $meta = ['width' => 0, 'height' => 0, 'placeholder' => ''];
    $decoded = mmw_data_url_decode($dataUrl);
    if ($decoded !== null) {
        $info = @getimagesizefromstring($decoded['data']);
        if (is_array($info)) {
            $meta['width'] = (int)($info[0] ?? 0);
            $meta['height'] = (int)($info[1] ?? 0);
        }
        $placeholder = mmw_image_placeholder($decoded['data']);
        if ($placeholder !== '') {
            $meta['placeholder'] = $placeholder;
        }
    }

    @file_put_contents($file, json_encode($meta), LOCK_EX);
    return $meta;
}

/**
 * Build a tiny blurred preview (about 24 px wide) used for the blur-up effect.
 */
function mmw_image_placeholder(string $binary): string
{
    if (!function_exists('imagecreatefromstring')) {
        return '';
    }
    $image = @imagecreatefromstring($binary);
    if ($image === false) {
        return '';
    }
    $width = imagesx($image);
    $height = imagesy($image);
    if ($width < 1 || $height < 1) {
        imagedestroy($image);
        return '';
    }
    $targetW = min(32, $width);
    $targetH = max(1, (int)round($height * ($targetW / $width)));
    $small = imagecreatetruecolor($targetW, $targetH);
    if ($small === false) {
        imagedestroy($image);
        return '';
    }
    imagealphablending($small, false);
    imagesavealpha($small, true);
    imagecopyresampled($small, $image, 0, 0, 0, 0, $targetW, $targetH, $width, $height);
    imagedestroy($image);

    ob_start();
    $ok = false;
    if (function_exists('imagewebp')) {
        $ok = @imagewebp($small, null, 35);
    } elseif (function_exists('imagejpeg')) {
        $ok = @imagejpeg($small, null, 40);
    }
    $raw = ob_get_clean();
    imagedestroy($small);
    if (!$ok || !is_string($raw) || $raw === '') {
        return '';
    }
    $mime = function_exists('imagewebp') ? 'image/webp' : 'image/jpeg';
    return 'data:' . $mime . ';base64,' . base64_encode($raw);
}

/**
 * Return the media block (URLs + metadata) for one gallery item. The result is
 * cached by media fingerprint so repeated page loads stay fast.
 */
function mmw_gallery_media(string $collection, array $item): array
{
    static $memo = [];
    $id = (string)($item['id'] ?? '');
    if ($id === '') {
        return [];
    }
    $images = mmw_gallery_images($item);
    $video = isset($item['video']) && is_string($item['video']) ? $item['video'] : '';

    $hash = hash_init('md5');
    hash_update($hash, $collection . '|' . $id . '|');
    foreach ($images as $image) {
        hash_update($hash, $image . '|');
    }
    hash_update($hash, $video);
    $fingerprint = hash_final($hash);

    if (isset($memo[$fingerprint])) {
        return $memo[$fingerprint];
    }

    $cacheFile = mmw_image_cache_dir() . '/media_' . $fingerprint . '.json';
    if (is_file($cacheFile)) {
        $cached = json_decode((string)@file_get_contents($cacheFile), true);
        if (is_array($cached)) {
            $memo[$fingerprint] = $cached;
            return $cached;
        }
    }

    $imageUrls = [];
    $imageMeta = [];
    foreach ($images as $index => $image) {
        if (str_starts_with($image, 'data:image/')) {
            $meta = mmw_image_read_meta($image);
            $version = substr(sha1($image), 0, 10);
            $naturalWidth = (int)($meta['width'] ?? 0);
            $imageUrls[] = '/api/image.php?c=' . rawurlencode($collection)
                . '&id=' . rawurlencode($id)
                . '&i=' . $index
                . ($naturalWidth > 0 ? '&nw=' . $naturalWidth : '')
                . '&v=' . $version;
            $imageMeta[] = $meta;
        } else {
            $imageUrls[] = $image;
            $imageMeta[] = ['width' => 0, 'height' => 0, 'placeholder' => ''];
        }
    }

    $videoUrl = '';
    if ($video !== '') {
        if (str_starts_with($video, 'data:video/')) {
            $videoUrl = '/api/media.php?c=' . rawurlencode($collection)
                . '&id=' . rawurlencode($id)
                . '&v=' . substr(sha1($video), 0, 10);
        } else {
            $videoUrl = $video;
        }
    }

    $media = [
        'image' => $imageUrls[0] ?? '',
        'images' => $imageUrls,
        'imageMeta' => $imageMeta,
    ];
    if ($videoUrl !== '') {
        $media['video'] = $videoUrl;
    }

    @file_put_contents($cacheFile, json_encode($media), LOCK_EX);
    $memo[$fingerprint] = $media;
    return $media;
}

/**
 * Replace heavy data URLs in gallery items with light public URLs. Other
 * fields stay the same.
 */
function mmw_public_gallery_items(string $collection, array $items): array
{
    $result = [];
    foreach ($items as $item) {
        if (!is_array($item)) {
            continue;
        }
        $media = mmw_gallery_media($collection, $item);
        unset($item['image'], $item['images'], $item['video']);
        $result[] = array_merge($item, $media);
    }
    return $result;
}

/**
 * Read one image payload from a gallery item. Used by image.php.
 */
function mmw_gallery_image_value(string $collection, string $id, int $index): ?string
{
    $item = mmw_collection_find($collection, $id);
    if ($item === null) {
        return null;
    }
    $images = mmw_gallery_images($item);
    return $images[$index] ?? null;
}

/**
 * Extract query parameters when a value points at one of the gallery proxy
 * endpoints. Returns null for upload URLs or unrelated values.
 */
function mmw_gallery_proxy_query(string $value, string $endpoint): ?array
{
    if (!str_contains($value, $endpoint . '?')) {
        return null;
    }
    $parts = parse_url($value);
    if (!is_array($parts)) {
        return null;
    }
    $path = (string)($parts['path'] ?? '');
    if ($path !== $endpoint && !str_ends_with($path, $endpoint)) {
        return null;
    }
    $query = [];
    parse_str((string)($parts['query'] ?? ''), $query);
    return $query;
}

/**
 * Admin edit forms receive light proxy URLs. Resolve them back to the stored
 * original source before saving so the database never overwrites originals
 * with generated proxy links.
 */
function mmw_gallery_resolve_image(string $collection, ?array $existing, string $value): string
{
    if ($existing === null) {
        return $value;
    }
    $query = mmw_gallery_proxy_query($value, '/api/image.php');
    if ($query === null) {
        return $value;
    }
    $proxyCollection = (string)($query['c'] ?? '');
    $proxyId = (string)($query['id'] ?? '');
    $index = isset($query['i']) ? (int)$query['i'] : -1;
    if (
        $proxyCollection !== $collection
        || $proxyId === ''
        || $proxyId !== (string)($existing['id'] ?? '')
        || $index < 0
    ) {
        return $value;
    }
    $sources = mmw_gallery_images($existing);
    $source = $sources[$index] ?? null;
    return is_string($source) && $source !== '' ? $source : $value;
}

function mmw_gallery_resolve_video(string $collection, ?array $existing, string $value): string
{
    if ($existing === null || $value === '') {
        return $value;
    }
    $query = mmw_gallery_proxy_query($value, '/api/media.php');
    if ($query === null || isset($query['u'])) {
        return $value;
    }
    $proxyCollection = (string)($query['c'] ?? '');
    $proxyId = (string)($query['id'] ?? '');
    if (
        $proxyCollection !== $collection
        || $proxyId === ''
        || $proxyId !== (string)($existing['id'] ?? '')
    ) {
        return $value;
    }
    $source = $existing['video'] ?? null;
    return is_string($source) && $source !== '' ? $source : $value;
}
