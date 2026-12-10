#!/bin/sh
# Dijalankan setiap kali bekas Render bermula
set -e
export PORT="${PORT:-10000}"
cd /var/www/html

# Pulihkan APP_KEY jika kosong/salah format (elak ralat 500 penyulitan cookie)
APP_KEY="$(php docker/kunci.php)"
export APP_KEY

# Kelajuan: sesi dalam kuki tersulit dan cache dalam fail, bukan Supabase
# (sebelum ini setiap permintaan membaca/menulis jadual sessions & cache di pangkalan data).
export SESSION_DRIVER=cookie
export CACHE_STORE=file

php artisan config:cache
php artisan route:cache
php artisan view:cache
# Cipta/kemas kini jadual di Supabase (selamat diulang; tidak memadam data)
php artisan migrate --force
# kemas kini bank soalan (idempotent) di latar belakang: pelayan terus dibuka tanpa menunggu seeder
(php artisan db:seed --class=BankSoalanSeeder --force || echo "Seeder gagal") &

exec apache2-foreground
