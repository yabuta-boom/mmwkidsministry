<?php
/**
 * Example server-side config. Copy to /home/<cpanel_user>/.mmw/config.php
 * outside public_html and set a real password hash / mailbox password.
 *
 * Generate a password hash with:
 *   php -r 'echo password_hash("YOUR_ADMIN_PASSWORD", PASSWORD_DEFAULT), PHP_EOL;'
 */
return [
    'admin_email' => 'admin@mmwnextgen.com',
    'admin_password_hash' => '$2y$10$REPLACE_WITH_A_PASSWORD_HASH',
    'admin_session_timeout' => 7200,
    'session_name' => 'mmw_admin_session',

    // Outgoing mail (cPanel mailbox on the same server).
    'smtp_host' => '127.0.0.1',
    'smtp_port' => 587,
    'smtp_secure' => 'tls',
    'smtp_username' => 'admin@mmwnextgen.com',
    'smtp_password' => 'REPLACE_WITH_MAILBOX_PASSWORD',
    'smtp_timeout' => 15,
    'from_email' => 'admin@mmwnextgen.com',
    'from_name' => 'MMW NextGen Website',
    'helo_host' => 'mmwnextgen.com',

    // Contact form destination.
    'contact_to' => 'admin@mmwnextgen.com',
];
