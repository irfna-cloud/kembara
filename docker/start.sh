#!/bin/sh
# Dijalankan setiap kali bekas Render bermula
set -e
export PORT="${PORT:-10000}"
cd /var/www/html

php artisan config:cache
php artisan route:cache
php artisan view:cache
# Cipta/kemas kini jadual di Supabase (selamat diulang; tidak memadam data)
php artisan migrate --force

exec apache2-foreground
