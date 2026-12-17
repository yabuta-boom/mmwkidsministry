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
$ipAddress = substr((string)($_SERVER['REMOTE_ADDR'] ?? ''), 0, 45);
$userAgent = substr((string)($_SERVER['HTTP_USER_AGENT'] ?? ''), 0, 255);

// Persist the submission first so a mail outage never loses the message.
$pdo = null;
$messageId = 0;
$stored = false;
try {
    $pdo = mmw_db();
    $stmt = $pdo->prepare(
        'INSERT INTO contact_messages
            (name, email, phone, subject, message, ip_address, user_agent, status)
         VALUES
            (:name, :email, :phone, :subject, :message, :ip_address, :user_agent, :status)'
    );
    $stmt->execute([
        ':name' => $name,
        ':email' => $email,
        ':phone' => $phone,
        ':subject' => $subject,
        ':message' => $message,
        ':ip_address' => $ipAddress,
        ':user_agent' => $userAgent,
        ':status' => 'new',
    ]);
    $messageId = (int)$pdo->lastInsertId();
    $stored = $messageId > 0;
    // Remove contact messages older than one month on each new submission.
    mmw_prune_contact_messages();
} catch (Throwable $e) {
    error_log('MMW contact database insert failed: ' . $e->getMessage());
}

// Keep a server-side backup copy outside the webroot.
$messageDir = dirname(__DIR__, 2) . '/.mmw/messages';
if (!is_dir($messageDir)) {
    @mkdir($messageDir, 0700, true);
}
$logEntry = [
    'received_at' => gmdate('c'),
    'database_id' => $messageId > 0 ? $messageId : null,
    'ip' => $ipAddress,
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
    'Database message ID: ' . ($messageId > 0 ? (string)$messageId : '(not stored)'),
    '',
    'Message:',
    $message,
]);

[$sent, $smtpError] = mmw_smtp_send($config, $to, $mailSubject, $mailBody, $email);

if ($pdo !== null && $messageId > 0) {
    try {
        $update = $pdo->prepare(
            'UPDATE contact_messages SET email_sent = :email_sent, email_error = :email_error WHERE id = :id'
        );
        $update->execute([
            ':email_sent' => $sent ? 1 : 0,
            ':email_error' => $sent ? null : substr($smtpError, 0, 500),
            ':id' => $messageId,
        ]);
    } catch (Throwable $e) {
        error_log('MMW contact email status update failed: ' . $e->getMessage());
    }
}

if (!$sent) {
    error_log('MMW contact mail failed: ' . $smtpError);
}

if (!$stored && !$sent) {
    mmw_json_response(500, [
        'ok' => false,
        'error' => 'Unable to save or send your message right now. Please try again or email ' . $to . ' directly.',
    ]);
}

mmw_json_response(200, [
    'ok' => true,
    'stored' => $stored,
    'email_sent' => $sent,
]);
