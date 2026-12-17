#!/bin/bash
set -euo pipefail

HT="$HOME/public_html/.htaccess"
touch "$HT"

if ! grep -q "BEGIN MMW SPA" "$HT"; then
  cat >> "$HT" <<'EOF'

# BEGIN MMW SPA
<IfModule mod_rewrite.c>
RewriteEngine On
RewriteBase /
RewriteRule ^index\.html$ - [L]
RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{REQUEST_FILENAME} !-d
RewriteRule . /index.html [L]
</IfModule>
# END MMW SPA
EOF
fi

if ! grep -q "BEGIN MMW CACHE" "$HT"; then
  cat >> "$HT" <<'EOF'

# BEGIN MMW CACHE
<IfModule mod_headers.c>
  <FilesMatch "\.html$">
    Header set Cache-Control "no-store, no-cache, must-revalidate, max-age=0"
    Header set Pragma "no-cache"
    Header set Expires "0"
  </FilesMatch>
  <FilesMatch "\.(js|css)$">
    Header set Cache-Control "public, max-age=31536000, immutable"
  </FilesMatch>
</IfModule>
# END MMW CACHE
EOF
fi

chmod 644 "$HT"
