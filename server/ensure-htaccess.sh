#!/bin/bash
set -euo pipefail

HT="$HOME/public_html/.htaccess"
INI="$HOME/public_html/.user.ini"
touch "$HT"

# Rebuild the MMW blocks each time so old deployed rules are replaced.
sed -i '/^# BEGIN MMW SPA$/,/^# END MMW SPA$/d' "$HT" || true
sed -i '/^# BEGIN MMW CACHE/,/^# END MMW CACHE/d' "$HT" || true

cat >> "$HT" <<'EOF'

# BEGIN MMW SPA
<IfModule mod_rewrite.c>
RewriteEngine On
RewriteBase /
RewriteRule ^index\.html$ - [L]
# Serve per-route HTML files with their own title and description for search engines.
RewriteCond %{REQUEST_FILENAME} !-f
RewriteRule ^(children|more_details|contact|trust)/?$ /$1/index.html [L]
RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{REQUEST_FILENAME} !-d
RewriteRule . /index.html [L]
</IfModule>
# END MMW SPA

# BEGIN MMW CACHE
<IfModule mod_headers.c>
  <FilesMatch "\.html$">
    Header set Cache-Control "no-store, no-cache, must-revalidate, max-age=0"
    Header set Pragma "no-cache"
    Header set Expires "0"
  </FilesMatch>
  <FilesMatch "\.(js|css|woff2?|ttf|otf)$">
    Header set Cache-Control "public, max-age=31536000, immutable"
  </FilesMatch>
  <FilesMatch "\.(png|jpe?g|gif|webp|avif|svg|ico)$">
    Header set Cache-Control "public, max-age=2592000"
  </FilesMatch>
</IfModule>
<IfModule mod_deflate.c>
  AddOutputFilterByType DEFLATE text/html text/css text/plain text/xml text/javascript application/javascript application/json application/xml image/svg+xml
  AddOutputFilterByType DEFLATE application/font-woff font/woff font/woff2
</IfModule>
<IfModule mod_expires.c>
  ExpiresActive On
  ExpiresByType image/webp "access plus 30 days"
  ExpiresByType image/avif "access plus 30 days"
  ExpiresByType image/jpeg "access plus 30 days"
  ExpiresByType image/png "access plus 30 days"
  ExpiresByType font/woff2 "access plus 1 year"
  ExpiresByType application/javascript "access plus 1 year"
  ExpiresByType text/css "access plus 1 year"
</IfModule>
# END MMW CACHE
EOF

chmod 644 "$HT"

# Allow 50 MB video uploads through the web PHP handler.
if [ -f "$INI" ]; then
  ensure_ini() {
    local key="$1" value="$2"
    if ! grep -q "^${key}[[:space:]]*=" "$INI"; then
      printf '%s = %s\n' "$key" "$value" >> "$INI"
    fi
  }
  ensure_ini upload_max_filesize 64M
  ensure_ini post_max_size 64M
  ensure_ini memory_limit 512M
  ensure_ini max_execution_time 120
  ensure_ini max_input_time 120
  chmod 644 "$INI"
fi
