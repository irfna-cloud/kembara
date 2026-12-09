# KEMBARA: Misteri Enam Khazanah

Permainan pengembaraan 3D bertemakan kerajaan Melayu untuk murid Tingkatan 1–3.
*Mengembara Mencari Isi, Menjana Karangan Berkualiti.* Satu pengembaraan, enam langkah menjana idea:

| Langkah | Soalan panduan | Lokasi |
|---|---|---|
| **KE** Kenal Pasti Isi | Apakah isi utama? | Balai Penghadapan |
| **M** Mengapa | Mengapakah perkara ini penting? | Perpustakaan Diraja |
| **B** Bagaimana | Bagaimanakah perkara ini dilakukan? | Taman Larangan |
| **A** Apa Contoh | Apakah contoh yang sesuai? | Gua Misteri |
| **R** Reaksi/Kesan | Apakah kesan daripada tindakan ini? | Sungai Hikmah |
| **A** Akhiri dengan Penegasan | Apakah rumusan bagi isi tersebut? | Menara Diraja |

Setiap langkah membuka satu khazanah. Selepas keenam-enam khazanah dikumpul, murid ke **Istana Agung**
untuk membuka Peti Agung, menyunting perenggan (Manuskrip Agung), membuat Semakan Akhir, menyalin
perenggan untuk semakan bersama guru, dan mencetak sijil. Setiap lokasi juga ada dua peti bonus syiling.

- **Backend:** Laravel 13 (PHP 8.3)
- **Pangkalan data:** Supabase (PostgreSQL), atau SQLite untuk pembangunan setempat
- **3D:** Three.js, dengan potret, sprite watak dan latar lokasi daripada `public/images/`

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
| `config/kembara.php` | Formula KE-M-B-A-R-A (soalan, penanda), rubrik, syiling, PIN guru |
| `database/data/bank_soalan.php` | Bank soalan 6 tema × 6 langkah |
| `app/Services/SentenceEvaluator.php` | Semakan ayat (rubrik 30/25/20/15/10) |
| `app/Http/Controllers/GameController.php` | API permainan |
| `app/Http/Controllers/GuruController.php` | Halaman guru `/guru` |
| `tests/Feature/KembaraTest.php` | Ujian formula, bank soalan, penilai, API, halaman guru (`php artisan test`) |
| `resources/js/game/world.js` | Dunia 3D, lokasi, kawalan pemain |
| `resources/js/game/builders.js` | Model 3D (istana, watak, peti, permata) |
| `resources/js/game/main.js` | Aliran skrin: menu → misi → manuskrip → sijil |
| `resources/js/game/evaluator.js` | Semakan offline jika pelayan tidak dapat dihubungi |

## Jadual pangkalan data

- `themes`, `theme_missions`: bank soalan
- `players`: pemain, kemajuan, manuskrip, markah akhir, sijil
- `mission_attempts`: setiap percubaan ayat (status `tidak_pasti` ditanda untuk semakan guru)

## Halaman guru

Buka `/guru` dan masukkan PIN daripada pembolehubah `GURU_PIN` (kosong = halaman ditutup).
Guru boleh melihat statistik, kemajuan dan manuskrip setiap pemain, dan memberi markah serta ulasan
bagi ayat yang ditanda "tidak pasti" oleh penilai automatik.

## Keselamatan Supabase

Semua jadual dalam schema `public` mempunyai Row Level Security tanpa polisi
(migrasi `enable_rls_supabase`), jadi Data API Supabase (anon key) tidak boleh membaca data.
Laravel menyambung sebagai pemilik jadual dan tidak terjejas.

## Publish di Render

Projek ini dideploy sebagai Docker (`Dockerfile`, `docker/`, `render.yaml`).

1. Render Dashboard > **New > Blueprint** > pilih repo `kembara` (Render membaca `render.yaml`).
2. Isi nilai rahsia apabila diminta:
   - `APP_KEY`: jalankan `php artisan key:generate --show` dan salin hasilnya (bermula `base64:`)
   - `DB_USERNAME`: `postgres.<project-ref>` (Supabase > Connect > Session pooler)
   - `DB_PASSWORD`: kata laluan pangkalan data Supabase
3. Setiap kali bekas bermula, `docker/start.sh` menjalankan `config:cache`, `route:cache`,
   `view:cache`, `migrate --force` dan seed bank soalan (`BankSoalanSeeder`, selamat diulang).
3a. Tambah `GURU_PIN` dalam Environment untuk membuka halaman guru.
4. Pelan percuma tidur selepas 15 minit tanpa pelawat; lawatan pertama selepas itu mengambil masa ~1 minit.
