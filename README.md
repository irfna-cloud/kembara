# KEMBARA: Misteri Tujuh Khazanah

Permainan pengembaraan 3D bertemakan kerajaan Melayu untuk murid Tingkatan 1–3.
Murid membina tujuh ayat (K·E·M·B·A·R·A), mengumpul tujuh khazanah, dan menghasilkan satu perenggan karangan.

- **Backend:** Laravel 13 (PHP 8.3)
- **Pangkalan data:** Supabase (PostgreSQL), atau SQLite untuk pembangunan setempat
- **3D:** Three.js (model blok dibina dengan kod, tiada aset luaran)

## Mula (pembangunan)

```bash
composer install
npm install
cp .env.example .env
php artisan key:generate
php artisan migrate --seed
npm run build        # atau: npm run dev
php artisan serve
```

Buka http://localhost:8000

## Sambung ke Supabase

1. Supabase Dashboard → projek anda → **Connect** → salin butiran **Session pooler**.
2. Dalam `.env`:

```env
DB_CONNECTION=pgsql
DB_HOST=aws-0-<region>.pooler.supabase.com
DB_PORT=5432
DB_DATABASE=postgres
DB_USERNAME=postgres.<project-ref>
DB_PASSWORD=<kata laluan pangkalan data>
DB_SSLMODE=require
```

Jika guna *transaction pooler* (port 6543), tambah `DB_EMULATE_PREPARES=true`.

3. `php artisan migrate --seed` untuk mencipta jadual dan memasukkan bank soalan.

Jangan commit fail `.env`.

## Struktur penting

| Fail | Fungsi |
|---|---|
| `config/kembara.php` | Misi K-E-M-B-A-R-A, fungsi ayat, penanda, rubrik |
| `database/data/bank_soalan.php` | Bank soalan 6 tema |
| `app/Services/SentenceEvaluator.php` | Semakan ayat (rubrik 30/25/20/15/10) |
| `app/Http/Controllers/GameController.php` | API permainan |
| `resources/js/game/world.js` | Dunia 3D, lokasi, kawalan pemain |
| `resources/js/game/builders.js` | Model 3D (istana, watak, peti, permata) |
| `resources/js/game/main.js` | Aliran skrin: menu → misi → manuskrip → sijil |
| `resources/js/game/evaluator.js` | Semakan offline jika pelayan tidak dapat dihubungi |

## Jadual pangkalan data

- `themes`, `theme_missions`: bank soalan
- `players`: pemain, kemajuan, manuskrip, markah akhir, sijil
- `mission_attempts`: setiap percubaan ayat (status `tidak_pasti` ditanda untuk semakan guru)

## Nota

Fungsi ayat bagi setiap huruf dalam `config/kembara.php` ialah **cadangan sementara**.
Gantikan dengan akronim rasmi produk Mira.

## Publish di Render

Projek ini dideploy sebagai Docker (`Dockerfile`, `docker/`, `render.yaml`).

1. Render Dashboard > **New > Blueprint** > pilih repo `kembara` (Render membaca `render.yaml`).
2. Isi nilai rahsia apabila diminta:
   - `APP_KEY`: jalankan `php artisan key:generate --show` dan salin hasilnya (bermula `base64:`)
   - `DB_USERNAME`: `postgres.<project-ref>` (Supabase > Connect > Session pooler)
   - `DB_PASSWORD`: kata laluan pangkalan data Supabase
3. Setiap kali bekas bermula, `docker/start.sh` menjalankan `config:cache`, `route:cache`,
   `view:cache` dan `migrate --force`. Seed bank soalan dijalankan sekali sahaja dari komputer:
   `php artisan db:seed --force` (sudah dibuat).
4. Pelan percuma tidur selepas 15 minit tanpa pelawat; lawatan pertama selepas itu mengambil masa ~1 minit.
