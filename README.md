# KEMBARA

Pautan utama (`/`) memaparkan **dua permainan**:

1. **Misteri Enam Khazanah** (`/pengembaraan`): pengembaraan 3D, diterangkan di bawah.
2. **Balai Bahasa & Istana Manuskrip** (`/manuskrip`): ikut papan cerita KEMBARA (lihat bahagian *Permainan 2*).

## Permainan 1: Misteri Enam Khazanah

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

## Permainan 2: Balai Bahasa & Istana Manuskrip

| Permainan | Tahap | Aktiviti | Masa / set |
|---|---|---|---|
| Arena Susun Ayat | 1 Pengembara Muda | Padankan 6 ayat dengan label KE, M, B, A, R, A | 5 minit / 3 set |
| | 2 Pendekar Bahasa | Susun 6 ayat rawak tanpa label (anak panah atau seret) | 8 minit / 3 set |
| | 3 Adiwira Bahasa | Pilih 6 daripada 10 kad (4 pengganggu) dan susun | Tiada had / 3 set |
| Misi Pulihkan Manuskrip | 1 Pemulih Manuskrip | Bina 1 ayat yang hilang | 6 minit / 3 manuskrip |
| | 2 Penulis Istana | Bina 3 ayat yang hilang | 10 minit / 2 manuskrip |
| | 3 Mahaguru Karangan | Pilih tajuk, bina 6 ayat bagi setiap 3 isi, hantar kepada guru | Tiada had |

- Semak → jawapan tepat dikunci → betulkan yang salah sahaja → *Semak Pembetulan*. Skor pertama dan skor akhir disimpan berasingan.
- Arena: 1 markah setiap kad tepat (18 setiap tahap). Pulihkan: 4 markah setiap ayat (fungsi, relevansi isi, tatabahasa, kesinambungan).
- Ayat yang penilai tidak pasti, dan semua perenggan Tahap 3, berstatus *Menunggu semakan guru*.
- Masa tamat: jawapan dan skor asal disimpan; pembetulan diteruskan tanpa had. Amaran pada 60 dan 15 saat. Jeda menyembunyikan soalan.
- Kemajuan dan permainan yang belum selesai disimpan dalam peranti (*Sambung*); keputusan dihantar ke pelayan dengan id unik supaya
  hantar semula ketika internet terputus tidak menduplikasi rekod.
- Bank tema: 10 tema, setiap satu 6 ayat contoh dan 3 isi utama (`database/data/bank_soalan.php`).
- Fail: `app/Http/Controllers/ManuskripController.php`, `resources/js/manuskrip/`, `resources/css/manuskrip.css`, `tests/Feature/ManuskripTest.php`.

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
- `murid`: senarai nama murid yang dimasukkan guru (`players` dan `manuskrip_keputusan` merujuk `murid_id`)
- `manuskrip_keputusan`: keputusan Permainan 2 setiap tahap (skor pertama/akhir, komponen KE..A2, masa, percubaan, bantuan, status)

## Halaman guru

**Senarai murid:** guru menampal nama (satu setiap baris) bagi satu kelas. Murid memilih kelas dan nama sendiri semasa
mula bermain (Game 1 dan Game 2), jadi rekod dari peranti berlainan dicantum bagi murid yang sama. Jika senarai kosong,
murid menaip nama seperti biasa; pilihan "Nama saya tiada dalam senarai" kekal tersedia (ditanda *tidak berdaftar*).

**Rekod murid:** satu jadual bagi setiap murid dengan Game 1 (markah, khazanah, sijil), Game 2 (Arena, Pulihkan) dan
status Belum bermain / Sedang bermain / Selesai, boleh ditapis ikut kelas.

Buka `/guru` dan masukkan PIN daripada pembolehubah `GURU_PIN` (kosong = halaman ditutup).
Guru boleh melihat statistik, kemajuan dan manuskrip setiap pemain, dan memberi markah serta ulasan
bagi ayat yang ditanda "tidak pasti" oleh penilai automatik.

Bagi Permainan 2: ringkasan (murid, purata, komponen paling lemah), peta penguasaan KE/M/B/A1/R/A2
(hijau ≥80%, jingga 50–79%, merah <50%), pengesahan atau ubah markah dengan ulasan, dan **Eksport Excel/CSV**
(`/guru/manuskrip.csv`). Kategori Menguasai / Sedang menguasai / Perlu bimbingan ialah kategori dalaman, bukan TP rasmi PBD.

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
