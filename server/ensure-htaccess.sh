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

chmod 644 "$HT"
