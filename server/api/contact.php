<?php
declare(strict_types=1);

require dirname(__DIR__, 2) . '/.mmw/bootstrap.php';
require dirname(__DIR__, 2) . '/.mmw/mailer.php';

mmw_require_method('POST');

$body = mmw_read_json_body();
$name = trim((string)($body['name'] ?? ''));
$email = trim((string)($body['email'] ?? ''));
$phone = trim((string)($body['phone'] ?? ''));
$subject = trim((string)($body['subject'] ?? 'General Inquiry'));
$message = trim((string)($body['message'] ?? ''));

if ($name === '' || $message === '') {
    mmw_json_response(422, ['ok' => false, 'error' => 'Name and message are required.']);
}
if (
    mmw_text_length($name) > 120
    || mmw_text_length($email) > 180
    || mmw_text_length($phone) > 60
    || mmw_text_length($subject) > 160
    || mmw_text_length($message) > 5000
) {
    mmw_json_response(422, ['ok' => false, 'error' => 'One or more fields are too long.']);
}
if ($email !== '' && !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    mmw_json_response(422, ['ok' => false, 'error' => 'Please enter a valid email address.']);
}

$name = mmw_clean_header_value($name);
$email = mmw_clean_header_value($email);
$phone = mmw_clean_header_value($phone);
$subject = mmw_clean_header_value($subject);
if ($subject === '') {
    $subject = 'General Inquiry';
}

$config = mmw_config();
$to = (string)($config['contact_to'] ?? ($config['admin_email'] ?? 'admin@mmwnextgen.com'));

// Keep a server-side backup copy outside the webroot.
$messageDir = dirname(__DIR__, 2) . '/.mmw/messages';
if (!is_dir($messageDir)) {
    @mkdir($messageDir, 0700, true);
}
$logEntry = [
    'received_at' => gmdate('c'),
    'ip' => $_SERVER['REMOTE_ADDR'] ?? '',
    'name' => $name,
    'email' => $email,
    'phone' => $phone,
    'subject' => $subject,
    'message' => $message,
];
@file_put_contents(
    $messageDir . '/contact-log.jsonl',
    json_encode($logEntry, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE) . "\n",
    FILE_APPEND | LOCK_EX
);

$mailSubject = '[Website Contact] ' . $subject . ' - ' . $name;
$mailBody = implode("\n", [
    'New message from the MMW NextGen website contact form.',
    '',
    'Name: ' . $name,
    'Email: ' . ($email !== '' ? $email : '(not provided)'),
    'Phone: ' . ($phone !== '' ? $phone : '(not provided)'),
    'Subject: ' . $subject,
    'Received: ' . gmdate('Y-m-d H:i:s') . ' UTC',
    '',
    'Message:',
    $message,
]);

[$sent, $smtpError] = mmw_smtp_send($config, $to, $mailSubject, $mailBody, $email);
if (!$sent) {
    error_log('MMW contact mail failed: ' . $smtpError);
    mmw_json_response(500, [
        'ok' => false,
        'error' => 'Unable to send your message right now. Please try again or email admin@mmwnextgen.com directly.',
    ]);
}

mmw_json_response(200, ['ok' => true]);
