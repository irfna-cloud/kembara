# KOBIK | Komik Digital Berfikir Kritis

Website kendiri Bahasa Melayu Tingkatan 3 (SP 1.5.1: bersoal jawab untuk mencambahkan idea secara kritis dan bertatasusila).
Enam halaman, tanpa akaun, permainan atau pangkalan data.

## Fail

- `index.html`, `minggu-1.html` hingga `minggu-5.html`: halaman murid
- `style.css`, `script.js`: gaya dan menu lipat telefon
- `assets/`: `hero.webp` dan 20 panel komik `m1-p1.webp` hingga `m5-p4.webp`
- `sw.js`: hanya membuang service worker KEMBARA lama daripada peranti murid

## Gambar

Gambar dalam `assets/` ialah ilustrasi **sementara** yang dijana dengan kod.
Apabila ilustrasi sebenar siap, gantikan fail dengan nama yang sama.

Untuk menjana semula gambar sementara (perlukan Node.js dan Microsoft Edge):

    node alat/lukis.mjs
    node alat/webp.mjs

Halaman HTML dijana daripada `alat/bina.mjs` (`node alat/bina.mjs`). Halaman juga boleh disunting terus.
Skema dan contoh jawapan guru untuk Minggu 2 hingga 5 sengaja tidak dimasukkan ke dalam laman.

## Deploy

Render membina `Dockerfile` (nginx) setiap kali `main` dikemas kini. Semakan kesihatan: `/up`.
