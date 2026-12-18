<?php
declare(strict_types=1);

require dirname(__DIR__, 2) . '/.mmw/bootstrap.php';
require_once dirname(__DIR__, 2) . '/.mmw/images.php';

mmw_require_method('POST');
mmw_require_admin_role(['admin']);

$maxBytes = 50 * 1024 * 1024;

// If the request is larger than post_max_size, PHP drops $_FILES silently.
$contentLength = (int)($_SERVER['CONTENT_LENGTH'] ?? 0);
if (empty($_FILES) && $contentLength > $maxBytes) {
    mmw_json_response(413, ['ok' => false, 'error' => 'Please choose a video under 50 MB.']);
}

if (!isset($_FILES['file']) || !is_array($_FILES['file'])) {
    mmw_json_response(422, ['ok' => false, 'error' => 'No video file was uploaded.']);
}

$file = $_FILES['file'];
if ((int)($file['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK) {
    if (in_array((int)($file['error'] ?? 0), [UPLOAD_ERR_INI_SIZE, UPLOAD_ERR_FORM_SIZE], true)) {
        mmw_json_response(413, ['ok' => false, 'error' => 'Please choose a video under 50 MB.']);
    }
    mmw_json_response(500, ['ok' => false, 'error' => 'The video upload failed. Please try again.']);
}

$tmp = (string)($file['tmp_name'] ?? '');
if ($tmp === '' || !is_uploaded_file($tmp)) {
    mmw_json_response(400, ['ok' => false, 'error' => 'The uploaded video is not valid.']);
}

$size = (int)($file['size'] ?? 0);
if ($size <= 0 || $size > $maxBytes) {
    mmw_json_response(413, ['ok' => false, 'error' => 'Please choose a video under 50 MB.']);
}

$allowed = [
    'mp4' => 'video/mp4',
    'webm' => 'video/webm',
    'mov' => 'video/quicktime',
    'ogv' => 'video/ogg',
    'ogg' => 'video/ogg',
];
$ext = strtolower(pathinfo((string)($file['name'] ?? ''), PATHINFO_EXTENSION));
if (!isset($allowed[$ext])) {
    mmw_json_response(422, ['ok' => false, 'error' => 'Please upload an MP4, WebM, MOV, or Ogg video.']);
}
if ($ext === 'ogg') {
    $ext = 'ogv';
}

// Check the real file type. Some servers report generic types for MP4/MOV.
$mime = '';
if (function_exists('finfo_open')) {
    $finfo = @finfo_open(FILEINFO_MIME_TYPE);
    if ($finfo) {
        $mime = strtolower((string)@finfo_file($finfo, $tmp));
        finfo_close($finfo);
    }
}
$acceptedMimes = ['video/mp4', 'video/webm', 'video/quicktime', 'video/ogg', 'application/mp4', 'application/ogg', 'application/octet-stream', ''];
if (!in_array($mime, $acceptedMimes, true) && !str_starts_with($mime, 'video/')) {
    mmw_json_response(422, ['ok' => false, 'error' => 'Please upload a valid video file.']);
}

$hash = sha1_file($tmp);
if (!is_string($hash) || !preg_match('/^[a-f0-9]{40}$/', $hash)) {
    mmw_json_response(500, ['ok' => false, 'error' => 'Could not save the video. Please try again.']);
}

$dir = mmw_video_upload_dir();
$target = $dir . '/' . $hash . '.' . $ext;
if (!is_file($target) || filesize($target) === 0) {
    if (!@move_uploaded_file($tmp, $target)) {
        mmw_json_response(500, ['ok' => false, 'error' => 'Could not save the video on the server.']);
    }
    @chmod($target, 0644);
}

mmw_json_response(200, [
    'ok' => true,
    'url' => '/api/media.php?u=' . $hash . '&ext=' . $ext,
    'size' => $size,
]);
