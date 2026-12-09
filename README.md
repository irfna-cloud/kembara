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
