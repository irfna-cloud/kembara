#!/bin/sh
# Dijalankan setiap kali bekas Render bermula
set -e
export PORT="${PORT:-10000}"
cd /var/www/html

# Pulihkan APP_KEY jika kosong/salah format (elak ralat 500 penyulitan cookie)
APP_KEY="$(php docker/kunci.php)"
export APP_KEY

php artisan config:cache
php artisan route:cache
php artisan view:cache
# Cipta/kemas kini jadual di Supabase (selamat diulang; tidak memadam data)
php artisan migrate --force
# kemas kini bank soalan (idempotent) supaya sepadan dengan formula dalam config
php artisan db:seed --class=BankSoalanSeeder --force

exec apache2-foreground
