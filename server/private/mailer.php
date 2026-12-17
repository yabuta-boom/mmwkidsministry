<?php
declare(strict_types=1);

/**
 * Minimal SMTP client for cPanel mail delivery.
 * Configured via server-side config.php (outside public_html).
 */

function mmw_smtp_read($fp): string
{
    $response = '';
    while (($line = fgets($fp, 515)) !== false) {
        $response .= $line;
        if (strlen($line) >= 4 && $line[3] === ' ') {
            break;
        }
    }
    return $response;
}

function mmw_smtp_cmd($fp, string $command, array $expectedCodes): string
{
    if (fwrite($fp, $command . "\r\n") === false) {
        throw new RuntimeException('Unable to write to SMTP server.');
    }
    $response = mmw_smtp_read($fp);
    $code = (int)substr(ltrim($response), 0, 3);
    if (!in_array($code, $expectedCodes, true)) {
        throw new RuntimeException('SMTP error: ' . trim($response));
    }
    return $response;
}

function mmw_encode_mime_header(string $text): string
{
    if (preg_match('/^[\x20-\x7E]*$/', $text) === 1) {
        return $text;
    }
    return '=?UTF-8?B?' . base64_encode($text) . '?=';
}

/**
 * @return array{0: bool, 1: string} [sent, error]
 */
function mmw_smtp_send(array $config, string $to, string $subject, string $body, string $replyTo = '', array $attachment = []): array
{
    $host = (string)($config['smtp_host'] ?? '127.0.0.1');
    $port = (int)($config['smtp_port'] ?? 587);
    $secureMode = strtolower((string)($config['smtp_secure'] ?? 'tls'));
    $timeout = (int)($config['smtp_timeout'] ?? 15);
    $username = (string)($config['smtp_username'] ?? '');
    $password = (string)($config['smtp_password'] ?? '');
    $fromEmail = (string)($config['from_email'] ?? ($config['admin_email'] ?? 'admin@mmwnextgen.com'));
    $fromName = (string)($config['from_name'] ?? 'MMW NextGen Website');
    $heloHost = (string)($config['helo_host'] ?? 'mmwnextgen.com');

    $transport = $secureMode === 'ssl' ? 'ssl://' : 'tcp://';
    $context = stream_context_create([
        'ssl' => [
            'verify_peer' => false,
            'verify_peer_name' => false,
            'allow_self_signed' => true,
        ],
    ]);

    $errno = 0;
    $errstr = '';
    $fp = @stream_socket_client($transport . $host . ':' . $port, $errno, $errstr, $timeout, STREAM_CLIENT_CONNECT, $context);
    if (!is_resource($fp)) {
        return [false, 'SMTP connection failed: ' . $errstr];
    }
    stream_set_timeout($fp, $timeout);

    try {
        $greeting = mmw_smtp_read($fp);
        $greetingCode = (int)substr(ltrim($greeting), 0, 3);
        if ($greetingCode !== 220) {
            throw new RuntimeException('SMTP greeting failed: ' . trim($greeting));
        }

        $ehlo = mmw_smtp_cmd($fp, 'EHLO ' . $heloHost, [250]);
        if ($secureMode === 'tls') {
            mmw_smtp_cmd($fp, 'STARTTLS', [220]);
            if (!@stream_socket_enable_crypto($fp, true, STREAM_CRYPTO_METHOD_TLS_CLIENT)) {
                throw new RuntimeException('Unable to start TLS with SMTP server.');
            }
            $ehlo = mmw_smtp_cmd($fp, 'EHLO ' . $heloHost, [250]);
        }

        if ($username !== '') {
            $authCapabilities = '';
            foreach (explode("\n", $ehlo) as $line) {
                if (stripos($line, 'AUTH') !== false) {
                    $authCapabilities .= strtoupper($line);
                }
            }
            if (strpos($authCapabilities, 'LOGIN') !== false || $authCapabilities === '') {
                mmw_smtp_cmd($fp, 'AUTH LOGIN', [334]);
                mmw_smtp_cmd($fp, base64_encode($username), [334]);
                mmw_smtp_cmd($fp, base64_encode($password), [235]);
            } elseif (strpos($authCapabilities, 'PLAIN') !== false) {
                mmw_smtp_cmd($fp, 'AUTH PLAIN ' . base64_encode("\0" . $username . "\0" . $password), [235]);
            } else {
                throw new RuntimeException('SMTP server does not offer AUTH LOGIN or AUTH PLAIN.');
            }
        }

        mmw_smtp_cmd($fp, 'MAIL FROM:<' . $fromEmail . '>', [250]);
        mmw_smtp_cmd($fp, 'RCPT TO:<' . $to . '>', [250, 251]);
        mmw_smtp_cmd($fp, 'DATA', [354]);

        $headers = [
            'Date: ' . date('r'),
            'From: ' . mmw_encode_mime_header($fromName) . ' <' . $fromEmail . '>',
            'To: <' . $to . '>',
            'Subject: ' . mmw_encode_mime_header($subject),
            'Message-ID: <' . bin2hex(random_bytes(12)) . '@mmwnextgen.com>',
        ];
        if ($replyTo !== '' && filter_var($replyTo, FILTER_VALIDATE_EMAIL)) {
            $headers[] = 'Reply-To: <' . $replyTo . '>';
        }
        $normalizedBody = str_replace(["\r\n", "\r"], "\n", $body);
        if ($attachment !== [] && isset($attachment['data']) && is_string($attachment['data'])) {
            $boundary = 'mmw-' . bin2hex(random_bytes(12));
            $filename = mmw_clean_header_value((string)($attachment['name'] ?? 'attachment'));
            $safeName = preg_replace('/[^A-Za-z0-9._ -]/', '_', $filename) ?: 'attachment';
            $mimeType = (string)($attachment['type'] ?? 'application/octet-stream');
            if (preg_match('#^[A-Za-z0-9.+-]+/[A-Za-z0-9.+-]+$#', $mimeType) !== 1) {
                $mimeType = 'application/octet-stream';
            }
            $headers[] = 'MIME-Version: 1.0';
            $headers[] = 'Content-Type: multipart/mixed; boundary="' . $boundary . '"';
            $parts = [
                '--' . $boundary,
                'Content-Type: text/plain; charset=UTF-8',
                'Content-Transfer-Encoding: base64',
                '',
                rtrim(chunk_split(base64_encode($normalizedBody), 76, "\r\n")),
                '--' . $boundary,
                'Content-Type: ' . $mimeType . '; name="' . $safeName . '"',
                'Content-Transfer-Encoding: base64',
                'Content-Disposition: attachment; filename="' . $safeName . '"; filename*=UTF-8\'\'' . rawurlencode($filename),
                '',
                rtrim(chunk_split(base64_encode($attachment['data']), 76, "\r\n")),
                '--' . $boundary . '--',
            ];
            $data = implode("\r\n", $headers) . "\r\n\r\n" . implode("\r\n", $parts);
        } else {
            $headers[] = 'MIME-Version: 1.0';
            $headers[] = 'Content-Type: text/plain; charset=UTF-8';
            $headers[] = 'Content-Transfer-Encoding: 8bit';
            $data = implode("\r\n", $headers) . "\r\n\r\n" . $normalizedBody;
        }
        $data = preg_replace('/^\./m', '..', $data) ?? $data;
        if (fwrite($fp, $data . "\r\n.\r\n") === false) {
            throw new RuntimeException('Unable to write message data to SMTP server.');
        }
        $dataResponse = mmw_smtp_read($fp);
        $dataCode = (int)substr(ltrim($dataResponse), 0, 3);
        if ($dataCode !== 250) {
            throw new RuntimeException('SMTP message rejected: ' . trim($dataResponse));
        }
        try {
            fwrite($fp, "QUIT\r\n");
        } catch (Throwable $ignored) {
        }
        fclose($fp);
        return [true, ''];
    } catch (Throwable $e) {
        @fclose($fp);
        return [false, $e->getMessage()];
    }
}
