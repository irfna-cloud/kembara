# KOBIK | Komik Digital Berfikir Kritis

Website kendiri Bahasa Melayu Tingkatan 3 (SP 1.5.1: bersoal jawab untuk mencambahkan idea secara kritis dan bertatasusila).
Enam halaman, tanpa akaun, permainan atau pangkalan data.

## Fail

- `index.html`, `minggu-1.html` hingga `minggu-5.html`: halaman murid
- `style.css`, `script.js`: gaya dan menu lipat telefon
- `assets/`: `hero.webp` dan 20 panel komik `m1-p1.webp` hingga `m5-p4.webp`
- `sw.js`: hanya membuang service worker KEMBARA lama daripada peranti murid

## Gambar

- Watak Amir dan Alia serta latar diambil daripada lembaran rujukan dalam `alat/rujukan/`
  (`lembaran-watak.webp`, `lembaran-latar.webp`).
- `hero.webp`, `amir.webp`, `alia.webp`: dibina oleh `node alat/potong.mjs`.
- Panel `m1-p1.webp` hingga `m5-p4.webp`: latar + ekspresi watak + prop. Untuk menjana semula
  (perlukan Node.js dan Microsoft Edge):

      node alat/bahan.mjs
      node alat/lukis.mjs
      node alat/webp.mjs

- Panel ialah gubahan **sementara**. Apabila ilustrasi panel sebenar siap, gantikan fail dalam
  `assets/` dengan nama yang sama.

Halaman HTML dijana daripada `alat/bina.mjs` (`node alat/bina.mjs`). Halaman juga boleh disunting terus.
Skema dan contoh jawapan guru untuk Minggu 2 hingga 5 sengaja tidak dimasukkan ke dalam laman.

## Deploy

Render membina `Dockerfile` (nginx) setiap kali `main` dikemas kini. Semakan kesihatan: `/up`.
