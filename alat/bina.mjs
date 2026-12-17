// Penjana enam halaman KOBIK: node alat/bina.mjs
// Hasil: index.html, minggu-1.html ... minggu-5.html (HTML biasa; boleh juga disunting terus).
// PENTING: contoh jawapan (Minggu 1 dan 2) dan skema kuiz Minggu 1 disorok sehingga guru membukanya.
// Ini bukan kawalan keselamatan: skema masih ada dalam HTML halaman. Jawapan murid disimpan dalam localStorage sahaja.
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
// Nombor versi ikut kandungan fail supaya pelayar memuat turun gambar baru apabila gambar berubah
const versi = f => f + '?v=' + createHash('md5').update(readFileSync(new URL('../' + f, import.meta.url))).digest('hex').slice(0, 8);
const AKAR = new URL('../', import.meta.url);

const IKON = {
  suara: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  rumah: '<svg class="ikon" viewBox="0 0 48 48" aria-hidden="true"><path d="M6 24 24 8l18 16" fill="none" stroke="#2a2340" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M11 21v20h26V21" fill="#3a6fd8" stroke="#2a2340" stroke-width="3.5" stroke-linejoin="round"/><rect x="20" y="28" width="9" height="13" fill="#fff" stroke="#2a2340" stroke-width="3"/></svg>',
  buku: '<svg class="ikon" viewBox="0 0 48 48" aria-hidden="true"><path d="M24 12C18 8 10 8 5 10v28c5-2 13-2 19 2 6-4 14-4 19-2V10c-5-2-13-2-19 2Z" fill="#8fd3ff" stroke="#2a2340" stroke-width="3.5" stroke-linejoin="round"/><path d="M24 12v28" stroke="#2a2340" stroke-width="3.5"/><path d="M10 17h9M10 23h9M29 17h9M29 23h9" stroke="#2a2340" stroke-width="2.5" stroke-linecap="round"/></svg>',
  mentol: '<svg class="ikon" viewBox="0 0 48 48" aria-hidden="true"><path d="M24 5a14 14 0 0 0-8 25c2 2 3 4 3 6h10c0-2 1-4 3-6A14 14 0 0 0 24 5Z" fill="#ffd23f" stroke="#2a2340" stroke-width="3.5" stroke-linejoin="round"/><path d="M19 40h10M20 45h8" stroke="#2a2340" stroke-width="3.5" stroke-linecap="round"/><path d="M19 18c1-3 3-5 6-5" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none"/></svg>',
  dialog: '<svg class="ikon" viewBox="0 0 48 48" aria-hidden="true"><path d="M8 9h32a4 4 0 0 1 4 4v18a4 4 0 0 1-4 4H22l-10 8v-8H8a4 4 0 0 1-4-4V13a4 4 0 0 1 4-4Z" fill="#8fd3ff" stroke="#2a2340" stroke-width="3.5" stroke-linejoin="round"/><circle cx="15" cy="22" r="3" fill="#2a2340"/><circle cx="24" cy="22" r="3" fill="#2a2340"/><circle cx="33" cy="22" r="3" fill="#2a2340"/></svg>',
  murid: '<svg class="ikon" viewBox="0 0 48 48" aria-hidden="true"><circle cx="17" cy="15" r="7" fill="#8fd3ff" stroke="#2a2340" stroke-width="3.5"/><path d="M4 40c0-8 6-13 13-13s13 5 13 13Z" fill="#3a6fd8" stroke="#2a2340" stroke-width="3.5" stroke-linejoin="round"/><circle cx="32" cy="17" r="6" fill="#ffd23f" stroke="#2a2340" stroke-width="3.5"/><path d="M25 40c0-7 3-11 9-11 6 0 10 4 10 11Z" fill="#ffd23f" stroke="#2a2340" stroke-width="3.5" stroke-linejoin="round"/></svg>',
  trofi: '<svg class="ikon" viewBox="0 0 48 48" aria-hidden="true"><path d="M14 6h20v12a10 10 0 0 1-20 0Z" fill="#ffd23f" stroke="#2a2340" stroke-width="3.5" stroke-linejoin="round"/><path d="M14 10H7c0 7 3 11 8 11M34 10h7c0 7-3 11-8 11" fill="none" stroke="#2a2340" stroke-width="3.5" stroke-linejoin="round"/><path d="M24 28v7M16 42h16l-2-7H18Z" fill="#c98a2b" stroke="#2a2340" stroke-width="3.5" stroke-linejoin="round"/></svg>',
  soalan: '<svg class="ikon" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="19" fill="#ffd23f" stroke="#2a2340" stroke-width="3.5"/><path d="M18 19a6 6 0 1 1 9 5c-2 1-3 2-3 5" fill="none" stroke="#2a2340" stroke-width="4" stroke-linecap="round"/><circle cx="24" cy="35" r="2.6" fill="#2a2340"/></svg>',
  arahan: '<svg class="ikon" viewBox="0 0 48 48" aria-hidden="true"><rect x="9" y="6" width="30" height="38" rx="4" fill="#fff" stroke="#2a2340" stroke-width="3.5"/><rect x="17" y="3" width="14" height="8" rx="2" fill="#ffd23f" stroke="#2a2340" stroke-width="3"/><path d="M15 20l3 3 5-6M15 32l3 3 5-6M27 21h7M27 33h7" fill="none" stroke="#2a2340" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  menu: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>',
};

const HALAMAN = [
  { fail: 'index.html', nav: 'Selamat Datang', ikon: 'rumah' },
  { fail: 'minggu-1.html', nav: 'Baca & Fahami', ikon: 'buku' },
  { fail: 'minggu-2.html', nav: 'Fikir & Jawab', ikon: 'mentol' },
  { fail: 'minggu-3.html', nav: 'Lengkapkan Dialog', ikon: 'dialog' },
  { fail: 'minggu-4.html', nav: 'Tanya & Jawab', ikon: 'murid' },
  { fail: 'minggu-5.html', nav: 'Cabaran Kendiri', ikon: 'trofi' },
];

const LETUP = (() => {
  let d = '';
  for (let i = 0; i < 28; i++) { const a = i * Math.PI / 14, r = i % 2 ? 62 : 100; d += `${i ? 'L' : 'M'}${(130 + Math.cos(a) * r * 1.25).toFixed(1)} ${(80 + Math.sin(a) * r * .72).toFixed(1)} `; }
  return `<svg class="letup" viewBox="0 0 260 160" aria-hidden="true"><path d="${d}Z" fill="#ffb81c" stroke="#2a2340" stroke-width="5" stroke-linejoin="round"/></svg>`;
})();
const BUKU = '<svg class="buku-hias" viewBox="0 0 120 80" aria-hidden="true"><path d="M60 14C44 4 20 4 6 10v60c14-6 38-6 54 4 16-10 40-10 54-4V10C100 4 76 4 60 14Z" fill="#fff" stroke="#2a2340" stroke-width="4" stroke-linejoin="round"/><path d="M60 14v60" stroke="#2a2340" stroke-width="4"/><rect x="14" y="18" width="36" height="10" rx="3" fill="#3a6fd8"/><rect x="14" y="34" width="36" height="10" rx="3" fill="#ffd23f"/><rect x="14" y="50" width="26" height="10" rx="3" fill="#8fd3ff"/><rect x="70" y="18" width="36" height="20" rx="3" fill="#ff8f9c"/><rect x="70" y="44" width="36" height="16" rx="3" fill="#9be08c"/></svg>';
const e = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function rangka(i, tajuk, isi) {
  const nav = HALAMAN.map((h, j) => `        <li><a href="${h.fail}"${j ? ` title="Minggu ${j}"` : ' class="utama"'}${i === j ? ' aria-current="page"' : ''}>${IKON[h.ikon]}<span>${h.nav}</span></a></li>`).join('\n');
  return `<!DOCTYPE html>
<html lang="ms">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${e(tajuk)} | KOBIK</title>
  <meta name="description" content="KOBIK: Komik Digital Berfikir Kritis, Bahasa Melayu Tingkatan 3. Baca, Fikir, Tanya dan Jawab!">
  <meta name="theme-color" content="#2f5fc4">
  <link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='14' fill='%23ffd23f'/%3E%3Ctext x='32' y='46' font-family='Arial Black,Arial' font-weight='900' font-size='40' text-anchor='middle' fill='%232a2340'%3EK%3C/text%3E%3C/svg%3E">
  <link rel="stylesheet" href="style.css">
  <script>document.documentElement.classList.add('js')</script>
  <script src="script.js" defer></script>
</head>
<body>
  <a class="langkau" href="#kandungan">Langkau ke kandungan</a>
  <header class="kepala">
    <div class="kepala-dalam">
      <span class="watak" aria-hidden="true"><img src="${versi('assets/amir.webp')}" width="240" height="240" alt=""><img src="${versi('assets/alia.webp')}" width="240" height="240" alt=""></span>
      <a class="logo" href="index.html" aria-label="KOBIK, Komik Digital Berfikir Kritis, ke halaman utama">
        ${LETUP}<span class="logo-kata" aria-hidden="true">KOBIK</span>
      </a>
      <p class="logo-sub" aria-hidden="true">Komik Digital<br>Berfikir Kritis</p>
      ${BUKU}
      <button class="butang-menu" type="button" aria-expanded="false" aria-controls="menu">${IKON.menu}Menu</button>
    </div>
  </header>
  <div class="susun">
    <nav class="sisi" id="menu" aria-label="Halaman KOBIK">
      <ul>
${nav}
      </ul>
    </nav>
    <main id="kandungan">
${isi}
    </main>
  </div>
  <footer class="kaki">KOBIK · Komik Digital Berfikir Kritis · SP 1.5.1 Bersoal jawab untuk mencambahkan idea secara kritis dan bertatasusila</footer>
</body>
</html>
`;
}

function navBawah(i) {
  const sblm = i > 0 ? `<a class="btn" href="${HALAMAN[i - 1].fail}">← Sebelumnya</a>` : '';
  const seterus = i < HALAMAN.length - 1
    ? `<a class="btn btn-utama kanan" href="${HALAMAN[i + 1].fail}">Seterusnya →</a>`
    : `<a class="btn btn-utama kanan" href="index.html">Tamat Pembelajaran ✓</a>`;
  return `      <nav class="nav-bawah" aria-label="Navigasi halaman">
        <a class="btn btn-biru" href="index.html">${IKON.rumah.replace('class="ikon"', 'width="24" height="24"')}Utama</a>
        ${sblm}
        ${seterus}
      </nav>`;
}

function bantuan(n, label) {
  const t = [1, 2, 3, 4, 5].map(k => `<i${k <= n ? ' class="ada"' : ''}></i>`).join('');
  return `<p class="bantuan">Tahap bantuan: <strong>${label}</strong> <span class="titik" aria-hidden="true">${t}</span></p>`;
}

/* ---------- data minggu ---------- */
const MINGGU = [
  {
    misi: 'Misi Wang Besar', jenis: 'Baca dan Fahami', bantuan: [5, 'Bantuan maksimum'],
    pengenalan: 'Dua orang murid merancang jualan minuman dengan modal RM50. Mereka perlu mempertimbangkan cabaran dan risiko serta merancang tindakan yang sesuai.',
    panel: [
      { alt: 'Amir dan Alia memegang wang RM50 di hadapan gerai minuman.', d: [['amir', 'Kita ada modal RM50.'], ['alia', 'Mari rancang kos bahan dahulu.']] },
      { alt: 'Dua gerai bersebelahan menjual minuman yang sama.', d: [['amir', 'Banyak pesaing.'], ['alia', 'Persaingan ialah cabaran yang perlu kita hadapi.']] },
      { alt: 'Banyak cawan minuman masih belum terjual di atas meja gerai.', d: [['amir', 'Apakah risiko kita?'], ['alia', 'Minuman mungkin tidak habis dan kita boleh mengalami kerugian.']] },
      { alt: 'Amir dan Alia berbincang sambil melihat senarai tempahan.', d: [['amir', 'Bagaimana mengurangkan risiko?'], ['alia', 'Ambil tempahan awal supaya kuantiti mengikut permintaan.']] },
    ],
    arahan: [
      'Baca dialog dalam keempat-empat panel komik mengikut urutan.',
      'Dengar audio dialog dan teliti perkara yang dibincangkan oleh watak.',
      'Jawab soalan yang dikemukakan oleh guru secara lisan menggunakan ayat sendiri.',
      'Setelah kuiz dibuka, pilih atau tulis jawapan berdasarkan arahan setiap soalan.',
      'Hantar jawapan sebelum guru memaparkan jawapan contoh.',
      'Bandingkan jawapan anda dengan jawapan contoh dan jelaskan pembetulan secara lisan.',
    ],
    aktiviti: {
      jenis: 'lisan',
      pengenalan: 'Guru mengemukakan soalan secara lisan. Jawab dengan ayat yang lengkap menggunakan ayat sendiri. Guru boleh menunjukkan contoh jawapan selepas murid menjawab.',
      soalan: [
        { s: 'Apakah cabaran yang dihadapi?', j: 'Cabaran yang dihadapi ialah persaingan daripada gerai lain yang menjual minuman yang sama.' },
        { s: 'Mengapakah minuman tidak habis dijual merupakan risiko?', j: 'Minuman yang tidak habis dijual merupakan risiko kerana keadaan itu boleh menyebabkan mereka mengalami kerugian.' },
        { s: 'Bagaimanakah mereka boleh mengurangkan risiko?', j: 'Mereka boleh mengurangkan risiko dengan mengambil tempahan awal supaya kuantiti minuman sesuai dengan permintaan.' },
      ],
    },
    kuiz: true,
    guru: {
      langkah: [
        'Perkenalkan konteks perniagaan (3 minit).',
        'Bimbing murid membaca dan mendengar dialog (5 minit).',
        'Tutup ruangan kuiz terlebih dahulu. Pilih murid secara rawak untuk menjawab soalan lisan; berikan masa berfikir (5 minit).',
        'Buka kuiz dan minta murid menjawab secara individu atau berpasangan (8 minit).',
        'Setelah jawapan dihantar, paparkan jawapan contoh satu demi satu. Bincangkan alasan dan terima jawapan alternatif yang munasabah (7 minit).',
        'Minta murid bertukar peranan sebagai penanya dan penjawab (5 minit).',
      ],
    },
    pentaksiran: 'Rekod kefahaman terhadap dialog, ketepatan maklumat, kejelasan jawapan lisan dan kesantunan. Markah kuiz bertulis merupakan bukti tambahan, bukan pengganti pentaksiran lisan.',
  },
  {
    misi: 'Misi Jualan Minuman', jenis: 'Fikir dan Jawab', bantuan: [4, 'Bantuan berpandu'],
    pengenalan: 'Dua orang murid telah menyediakan minuman untuk dijual. Perubahan cuaca boleh menjejaskan jualan mereka. Teliti situasi dan pertimbangkan tindakan yang sesuai.',
    panel: [
      { sisi: ['kanan'], alt: 'Amir dan Alia menyediakan minuman sejuk di gerai pada hari cerah.', d: [['alia', 'Kita sudah menyediakan minuman untuk dijual.']] },
      { alt: 'Langit mendung dan hujan mula turun di gerai minuman.', d: [['amir', 'Cuaca berubah. Apakah kesannya kepada jualan?']] },
      { alt: 'Pelanggan semakin kurang dan cawan minuman masih banyak.', d: [['alia', 'Kita perlu fikir kemungkinan yang akan berlaku.']] },
      { alt: 'Amir dan Alia melihat telefon dan bekas minuman.', d: [['amir', 'Apakah tindakan yang sesuai?']] },
    ],
    arahan: [
      'Baca dan dengar dialog komik mengikut urutan.',
      'Kenal pasti perubahan situasi yang berlaku.',
      'Baca soalan dan gunakan kata kunci yang disediakan untuk membina jawapan lengkap.',
      'Tulis jawapan sendiri sebelum berbincang dengan pasangan.',
      'Bergilir-gilir mengemukakan soalan dan menjawabnya secara lisan.',
      'Kemukakan satu soalan susulan berdasarkan jawapan pasangan.',
    ],
    aktiviti: {
      jenis: 'jawab',
      pengenalan: 'Tulis jawapan sendiri dengan ayat yang lengkap. Tekan “Lihat Petunjuk” jika anda memerlukan kata kunci.',
      soalan: [
        { s: 'Apakah cabaran yang dihadapi oleh watak?', k: ['cuaca', 'pelanggan'], j: 'Cabaran yang dihadapi oleh watak ialah cuaca yang berubah sehingga pelanggan semakin kurang.' },
        { s: 'Apakah risiko yang mungkin berlaku?', k: ['jualan', 'lebihan'], j: 'Risiko yang mungkin berlaku ialah jualan merosot dan banyak minuman menjadi lebihan yang tidak terjual.' },
        { s: 'Apakah tindakan yang sesuai? Jelaskan alasan anda.', k: ['perancangan', 'permintaan'], j: 'Tindakan yang sesuai ialah membuat perancangan semula dengan menyediakan minuman mengikut permintaan pelanggan kerana cara ini dapat mengurangkan lebihan dan kerugian.' },
      ],
      susulan: 'Soalan susulan saya kepada pasangan',
    },
    guru: {
      langkah: ['Berikan masa membaca (5 minit).', 'Minta murid menjawab secara individu (7 minit).', 'Minta murid bersoal jawab bersama pasangan (10 minit).', 'Bimbing murid membuat rumusan (5 minit).'],
      nota: 'Guru hanya menggunakan soalan rangsangan jika murid memerlukan bantuan. Contoh jawapan tidak dipaparkan kepada murid secara automatik.',
    },
    pentaksiran: 'Nilai kebolehan membina jawapan, menjelaskan sebab dan akibat serta mengemukakan soalan susulan. Rekod penggunaan petunjuk dan respons asal murid.',
  },
  {
    misi: 'Misi Perniagaan Kek', jenis: 'Lengkapkan Dialog', bantuan: [3, 'Bantuan sederhana'],
    pengenalan: 'Dua orang murid menerima banyak tempahan kek, tetapi mempunyai masa yang terhad. Mereka perlu membincangkan situasi tersebut sebelum menentukan tindakan.',
    panel: [
      { alt: 'Amir dan Alia menerima senarai tempahan kek.', d: [['amir', 'Banyak tempahan diterima, tetapi masa kita terhad.']] },
      { alt: 'Jam menunjukkan masa semakin suntuk dan bahan kek belum siap.', isi: ['alia', 'Bina soalan untuk mengenal pasti cabaran yang dihadapi.'] },
      { alt: 'Beberapa kek masih belum siap dan pelanggan sedang menunggu.', isi: ['amir', 'Jawab soalan pada panel sebelumnya dan jelaskan kemungkinan kesannya.'] },
      { sisi: ['kanan'], alt: 'Amir dan Alia menyusun jadual kerja pada papan.', isi: ['alia', 'Cadangkan tindakan yang sesuai berserta alasan.'] },
    ],
    arahan: [
      'Baca dialog pada panel pertama.',
      'Perhatikan objek dan ekspresi watak pada panel berikutnya.',
      'Lengkapkan dialog kosong mengikut arahan pada setiap panel.',
      'Pastikan soalan dan jawapan mempunyai kesinambungan.',
      'Baca semula dialog dan lakonkan perbualan bersama pasangan.',
      'Tukar peranan dan kemukakan satu soalan susulan secara spontan.',
    ],
    aktiviti: {
      jenis: 'dialog',
      panel: [
        'Panel 1: Fahami situasi yang dinyatakan dalam dialog.',
        'Panel 2: Bina soalan untuk mengenal pasti cabaran yang dihadapi.',
        'Panel 3: Jawab soalan pada panel sebelumnya dan jelaskan kemungkinan kesannya.',
        'Panel 4: Cadangkan tindakan yang sesuai berserta alasan.',
      ],
    },
    guru: {
      langkah: ['Peruntukkan masa untuk memahami komik (5 minit).', 'Minta murid membina dialog (10 minit).', 'Minta murid melakonkan dialog bersama pasangan (10 minit).'],
      nota: 'Terima pelbagai dialog yang sesuai dengan situasi.',
    },
    pentaksiran: 'Guru menilai kesinambungan soalan dan jawapan, alasan, kejelasan pertuturan serta kesantunan.',
  },
  {
    misi: 'Misi Pertandingan Sukan', jenis: 'Tanya dan Jawab', bantuan: [2, 'Bantuan minimum'],
    pengenalan: 'Pihak sekolah sedang merancang pertandingan sukan. Perhatikan perubahan keadaan dalam komik dan bincangkan perkara yang perlu dipertimbangkan.',
    panel: [
      { alt: 'Amir terkejut melihat jadual latihan yang padat, manakala Alia memikirkannya.' },
      { alt: 'Padang basah dan berlopak selepas hujan. Amir dan Alia melihat keadaan padang.' },
      { alt: 'Amir kelihatan letih dan berpeluh selepas latihan, manakala Alia memerhatikannya.' },
      { alt: 'Amir dan Alia berbincang dengan guru di tepi padang.' },
    ],
    arahan: [
      'Teliti keempat-empat panel komik mengikut urutan.',
      'Tafsirkan situasi berdasarkan objek, latar tempat dan keadaan yang ditunjukkan.',
      'Bina sekurang-kurangnya tiga soalan berdasarkan fokus perbincangan.',
      'Bergilir-gilir bertanya dan menjawab bersama pasangan.',
      'Kemukakan soalan susulan dan berikan alasan bagi setiap cadangan.',
      'Rumuskan tindakan yang dipersetujui bersama.',
    ],
    aktiviti: {
      jenis: 'fokus',
      fokus: ['Masalah yang dihadapi', 'Kemungkinan kesan', 'Tindakan yang sesuai', 'Alasan pemilihan tindakan'],
      ruang: [['soalan', 'Soalan Saya', 'Tulis sekurang-kurangnya tiga soalan.'], ['pasangan', 'Jawapan Pasangan', 'Catat jawapan dan alasan yang diberikan oleh pasangan.'], ['rumusan', 'Rumusan Perbincangan', 'Rumuskan tindakan yang dipersetujui bersama.']],
    },
    guru: {
      langkah: ['Berikan masa untuk mentafsir komik (5 minit).', 'Minta murid membina soalan (5 minit).', 'Jalankan soal jawab bersama pasangan (10 minit).', 'Bimbing murid membuat rumusan (5 minit).'],
      nota: 'Guru tidak menyediakan contoh soalan lengkap atau jawapan. Jika perlu, guru mengingatkan murid tentang fokus perbincangan sahaja.',
    },
    pentaksiran: 'Nilai kebolehan membina soalan sendiri, menghubungkan jawapan dengan situasi, memberikan alasan dan mengembangkan idea melalui soalan susulan.',
  },
  {
    misi: 'Misi Lawatan Sekolah', jenis: 'Cabaran Kendiri', bantuan: [0, 'Tanpa bantuan'],
    pengenalan: 'Sekumpulan murid sedang merancang lawatan sekolah. Teliti komik dan jalankan sesi soal jawab berdasarkan tafsiran anda sendiri.',
    panel: [
      { alt: 'Murid melihat poster lawatan bergambar bas dan senarai perbelanjaan.' },
      { alt: 'Murid membandingkan bajet dengan kos bas dan makanan.' },
      { alt: 'Dua kalendar menunjukkan jadual perjalanan bertembung dengan aktiviti sekolah.' },
      { alt: 'Murid bermesyuarat di dalam kelas untuk membuat keputusan.' },
    ],
    arahan: [
      'Perhatikan semua panel komik secara individu.',
      'Bina sekurang-kurangnya tiga soalan berdasarkan situasi yang ditafsirkan.',
      'Jalankan sesi soal jawab bersama pasangan secara bergilir-gilir.',
      'Berikan jawapan yang jelas dan disokong dengan alasan.',
      'Kemukakan soalan susulan untuk mengembangkan perbincangan.',
      'Sampaikan rumusan perbincangan secara lisan.',
    ],
    aktiviti: { jenis: 'kendiri' },
    guru: {
      langkah: ['Berikan masa untuk persediaan individu (5 minit).', 'Jalankan sesi soal jawab (10 minit).', 'Minta murid menyampaikan rumusan (5 minit).'],
      nota: 'Guru tidak membimbing isi jawapan semasa pentaksiran. Guru boleh menjelaskan prosedur tanpa memberikan petunjuk isi. Rekod prestasi setiap murid secara berasingan walaupun aktiviti dijalankan secara berpasangan.',
    },
    pentaksiran: 'Nilai keupayaan murid memindahkan kemahiran kepada situasi baharu tanpa bantuan isi. Jika guru terpaksa memberikan bantuan, catat jenis bantuan tersebut. Maklum balas diberikan selepas prestasi awal direkodkan.',
  },
];

// Bank kuiz Minggu 1. Skema berada dalam halaman (bukan rahsia sebenar); dipaparkan hanya apabila guru membukanya.
const KUIZ = [
  { jenis: 'pilihan', label: 'Pilihan tunggal', s: 'Berapakah modal yang dimiliki oleh watak?', pilihan: ['A. RM20', 'B. RM30', 'C. RM50', 'D. RM100'], betul: 'C. RM50', skema: 'C. RM50.' },
  { jenis: 'pilihan', label: 'Betul atau salah', s: 'Persaingan daripada gerai lain merupakan cabaran perniagaan.', pilihan: ['Betul', 'Salah'], betul: 'Betul', skema: 'Betul.' },
  { jenis: 'padanan', label: 'Padanan', s: 'Padankan perkara berikut dengan kategori yang sesuai.', item: ['Persaingan gerai lain', 'Minuman mungkin tidak habis dijual', 'Mengambil tempahan awal'], kategori: ['cabaran', 'risiko', 'tindakan'], betul: ['cabaran', 'risiko', 'tindakan'], skema: 'Persaingan: cabaran; minuman tidak habis: risiko; tempahan awal: tindakan.' },
  { jenis: 'isi', label: 'Isi tempat kosong', s: 'Watak mencadangkan supaya ______ diambil lebih awal.', betul: 'tempahan', skema: 'Tempahan.' },
  { jenis: 'terbuka', label: 'Respons terbuka', s: 'Mengapakah minuman yang tidak habis dijual merupakan risiko?', arahan: 'Tulis satu atau dua ayat.', skema: 'Hal tersebut mungkin berlaku dan menyebabkan kerugian.' },
  { jenis: 'lisan', label: 'Soal jawab lisan', s: 'Apakah tindakan lain yang boleh diambil untuk mengurangkan risiko kerugian? Jelaskan alasan anda.', arahan: 'Jawab secara lisan atau catat idea sebelum bertutur.', skema: 'Cadangan: sediakan minuman dalam kuantiti kecil dahulu supaya lebihan dapat dikurangkan. Terima alasan lain yang relevan.' },
];

function bincang(tajuk, isi, id = 'aktiviti') {
  const [a, ...b] = tajuk.split(' ');
  return `      <section class="bincang" aria-labelledby="${id}">
        <h2 id="${id}" class="tag-bincang"><span>${e(a)}</span> <span>${e(b.join(' '))}</span><i aria-hidden="true">??</i></h2>
        <div class="bincang-isi">
          ${isi}
        </div>
      </section>`;
}

const NOTA_SIMPAN = '<p class="nota-simpan">Jawapan disimpan dalam peranti ini sahaja dan tidak dihantar ke mana-mana.</p>';
const butangHantar = (k, teks) => `<div class="baris-hantar"><button class="btn btn-utama" type="button" data-hantar="${k}">${teks}</button><button class="btn" type="button" data-buka-semula="${k}" hidden>Buka Semula untuk Diubah</button><span class="status-hantar" data-status="${k}" role="status" aria-live="polite"></span></div>`;
const ruangTeks = (id, label, bantu, k, baris = 4) => `<div class="ruang"><label for="${id}">${e(label)}</label>${bantu ? `<span class="bantu" id="${id}-b">${e(bantu)}</span>` : ''}<textarea id="${id}" rows="${baris}" data-simpan="${id}" data-kumpulan="${k}"${bantu ? ` aria-describedby="${id}-b"` : ''}></textarea></div>`;

function contohJawapan(j) {
  return `<details class="contoh"><summary><span class="buka">Tunjuk contoh jawapan (guru)</span><span class="tutup">Sorok contoh jawapan</span></summary><p class="jawapan"><strong>Contoh jawapan:</strong> ${e(j)}</p></details>`;
}

function aktivitiMinggu(n, m) {
  const a = m.aktiviti, k = `m${n}`;
  if (a.jenis === 'lisan') {
    const li = a.soalan.map(s => `          <li><div><p class="tanya"><strong>${e(s.s)}</strong></p>${contohJawapan(s.j)}</div></li>`).join('\n');
    return bincang('Soalan Lisan', `<p>${e(a.pengenalan)}</p>
          <ol class="soalan">
${li}
          </ol>`, 'aktiviti-lisan') + `
      <section class="kad kuiz" aria-labelledby="tajuk-kuiz">
        <h2 id="tajuk-kuiz">${IKON.soalan}Kuiz Minggu 1</h2>
        <div id="kuiz" data-kunci="${k}-kuiz"><p>Kuiz memerlukan JavaScript. Guru boleh mengemukakan soalan kuiz secara lisan.</p></div>
        <script type="application/json" id="data-kuiz">${JSON.stringify(KUIZ).replace(/</g, '\\u003c')}</script>
        ${NOTA_SIMPAN}
      </section>`;
  }
  if (a.jenis === 'jawab') {
    const li = a.soalan.map((s, j) => {
      const id = `${k}-s${j + 1}`;
      return `          <li><div><p class="tanya"><strong>${e(s.s)}</strong></p>
            <details class="petunjuk-kunci" data-petunjuk="${id}"><summary>Lihat Petunjuk</summary><div class="cip" aria-label="Kata kunci">${s.k.map(x => `<span>${e(x)}</span>`).join('')}</div></details>
            <div class="ruang"><label for="${id}" class="sr">Jawapan saya bagi soalan ${j + 1}</label><textarea id="${id}" rows="3" placeholder="Tulis jawapan anda dalam ayat yang lengkap." data-simpan="${id}" data-kumpulan="${k}"></textarea></div>
            ${contohJawapan(s.j)}</div></li>`;
    }).join('\n');
    return bincang('Soalan Bincangan', `<p>${e(a.pengenalan)}</p>
          <ol class="soalan">
${li}
          </ol>
          ${ruangTeks(`${k}-susulan`, a.susulan, 'Bina satu soalan susulan berdasarkan jawapan pasangan.', k, 2)}
          ${butangHantar(k, 'Hantar Jawapan')}
          ${NOTA_SIMPAN}`);
  }
  if (a.jenis === 'dialog') {
    return bincang('Arahan Panel', `<ul class="arahan-panel">${a.panel.map(x => `<li>${e(x)}</li>`).join('')}</ul>
          <p>Taip dialog dalam ruang di bawah panel 2, 3 dan 4, atau jawab secara lisan bersama pasangan.</p>
          <div class="baris-hantar"><button class="btn" type="button" id="pratonton" aria-pressed="false">Pratonton Dialog</button></div>
          ${butangHantar(k, 'Hantar Dialog')}
          ${NOTA_SIMPAN}`);
  }
  if (a.jenis === 'fokus') {
    return bincang('Fokus Perbincangan', `<ul class="fokus">${a.fokus.map(x => `<li>${e(x)}</li>`).join('')}</ul>
          <p>Ruang ini untuk mencatat idea sahaja. Soal jawab tetap dijalankan secara lisan.</p>
          ${a.ruang.map(([id, l, b]) => ruangTeks(`${k}-${id}`, l, b, k)).join('\n          ')}
          ${butangHantar(k, 'Hantar Catatan')}
          ${NOTA_SIMPAN}`);
  }
  return bincang('Tugasan Kendiri', `<p>Jalankan sesi soal jawab berdasarkan tafsiran anda sendiri.</p>
          ${ruangTeks(`${k}-catatan`, 'Catatan saya', '', k, 7)}
          ${butangHantar(k, 'Hantar Tugasan')}
          ${NOTA_SIMPAN}`);
}

const KRITERIA = ['Kefahaman situasi', 'Pembinaan soalan', 'Kesesuaian jawapan', 'Alasan dan pengembangan idea', 'Kesantunan berbahasa'];
function ruangGuru(n, m) {
  const pilih = KRITERIA.map((c, j) => `<label>${e(c)}<select name="k${j + 1}"><option value="">Belum ditaksir</option>${[0, 1, 2, 3, 4].map(v => `<option>${v}</option>`).join('')}</select></label>`).join('');
  return `      <details class="kad ruang-guru">
        <summary><h2>${IKON.arahan}Ruangan Guru</h2><span>Panduan pelaksanaan, pentaksiran dan rekod</span></summary>
        <h3>Panduan pelaksanaan</h3>
        <ol class="langkah">
${m.guru.langkah.map(x => `          <li>${e(x)}</li>`).join('\n')}
        </ol>
        ${m.guru.nota ? `<p>${e(m.guru.nota)}</p>` : ''}
        <h3>Pentaksiran</h3>
        <p>${e(m.pentaksiran)}</p>
        <h3>Pilih murid secara rawak</h3>
        <div class="rawak">
          <label for="senarai-murid">Senarai murid atau kod murid (satu baris seorang)</label>
          <textarea id="senarai-murid" rows="4"></textarea>
          <div class="baris-hantar"><button class="btn btn-utama" type="button" id="pilih-rawak">Pilih Murid</button><button class="btn" type="button" id="giliran-semula">Set Semula Giliran</button></div>
          <p class="hasil-rawak" id="hasil-rawak" role="status" aria-live="polite"></p>
        </div>
        <h3>Rubrik lisan (20 markah)</h3>
        <p class="kecil">Lima kriteria, masing-masing 0 hingga 4: 0 tiada bukti penguasaan; 1 sangat terhad; 2 sebahagian kriteria dipenuhi; 3 kebanyakan kriteria dipenuhi; 4 kriteria dipenuhi secara jelas dan konsisten. Pilih “Belum ditaksir” jika kriteria belum diperhatikan. Rubrik ini ialah cadangan, bukan rubrik rasmi DSKP.</p>
        <form class="rekod" id="borang-rekod" data-minggu="${n}" data-bantuan="${e(m.bantuan[1])}">
          <div class="medan"><label>Kod murid<input name="kod" required autocomplete="off"></label><label>Kelas<input name="kelas" autocomplete="off"></label><label>Tarikh<input name="tarikh" type="date"></label></div>
          <div class="medan kriteria">${pilih}</div>
          <label class="penuh">Bantuan yang diberikan (jika ada)<input name="bantuan" autocomplete="off"></label>
          <label class="penuh">Catatan guru<textarea name="catatan" rows="2"></textarea></label>
          <div class="baris-hantar"><button class="btn btn-utama" type="submit">Simpan Rekod</button><span class="status-hantar" id="status-rekod" role="status" aria-live="polite"></span></div>
        </form>
        <div class="jadual-rekod" id="jadual-rekod"></div>
        <div class="baris-hantar"><button class="btn" type="button" id="muat-csv">Muat Turun Rekod (CSV)</button><button class="btn" type="button" id="padam-rekod">Padam Semua Rekod</button></div>
        <p class="kecil">Rekod disimpan dalam pelayar peranti ini sahaja. Gunakan kod murid dan hadkan akses kepada peranti ini kepada pihak yang dibenarkan.</p>
      </details>`;
}

function halamanMinggu(n) {
  const m = MINGGU[n - 1], i = n;
  const panel = m.panel.map((p, k) => {
    const nm = w => w === 'amir' ? 'Amir' : 'Alia';
    const sisi = j => ((p.d ? p.d[j][0] : p.isi[0]) === 'amir' ? 'kiri' : 'kanan');   // Amir sentiasa di kiri, Alia di kanan
    let belon = '', bawah = '';
    if (p.d) belon = p.d.map(([w, t], j) => `<p class="belon ${sisi(j)} ${w}"><b class="nama">${nm(w)}:</b> ${e(t)}</p>`).join('\n              ');
    else if (p.isi) {
      const id = `m${n}-p${k + 1}-dialog`;
      belon = `<p class="belon kosong ${sisi(0)} ${p.isi[0]}" aria-hidden="true">?</p>`;
      bawah = `
            <div class="panel-isi">
              <div class="dialog ${p.isi[0]}"><label for="${id}">${nm(p.isi[0])}:</label><textarea id="${id}" rows="3" placeholder="…" aria-describedby="${id}-p" data-simpan="${id}" data-kumpulan="m${n}"></textarea><span class="petunjuk" id="${id}-p">${e(p.isi[1])}</span></div>
            </div>`;
    } else belon = `<span class="sr">Panel ini tiada dialog. Perhatikan gambar.</span>`;
    return `          <li class="panel">
            <div class="panel-gambar">
              <img src="${versi(`assets/m${n}-p${k + 1}.webp`)}" width="800" height="600" alt="Panel ${k + 1}: ${e(p.alt)}"${k > 1 ? ' loading="lazy"' : ''}>
              <span class="panel-no" aria-hidden="true">${k + 1}</span>
              ${belon}
            </div>${bawah}
          </li>`;
  }).join('\n');

  const isi = `      <div class="tajuk-misi">
        <h1 class="reben"><span>${e(m.misi)}</span></h1>
        <span class="skrol">Minggu ${n} : ${e(HALAMAN[n].nav)}</span>
      </div>
      ${bantuan(...m.bantuan)}
      <section class="kad situasi" aria-labelledby="situasi">
        <h2 id="situasi">${IKON.soalan}Pengenalan situasi</h2>
        <p class="teks-situasi">${e(m.pengenalan)}</p>
      </section>
      <section class="kad arahan" aria-labelledby="arahan">
        <h2 id="arahan">${IKON.arahan}Arahan aktiviti</h2>
        <ol class="langkah">
${m.arahan.map(x => `          <li>${e(x)}</li>`).join('\n')}
        </ol>
      </section>
      <section aria-labelledby="tajuk-komik">
        <h2 id="tajuk-komik" class="sr">Komik empat panel</h2>
        <p class="bar-suara">${m.panel.some(p => p.d)
          ? `<button class="dengar-semua" type="button" hidden>${IKON.suara}<span>Dengar semua dialog</span></button>`
          : `<button class="dengar-semua" type="button" data-latar="${e(m.pengenalan)}" hidden>${IKON.suara}<span>Dengar penerangan komik</span></button>`}</p>
        <ol class="komik">
${panel}
        </ol>
      </section>
${aktivitiMinggu(n, m)}
${ruangGuru(n, m)}
${navBawah(i)}`;
  return rangka(i, `Minggu ${n}: ${m.misi}`, isi);
}

function halamanUtama() {
  const ikon5 = [['buku', 'Baca'], ['mentol', 'Fikir'], ['dialog', 'Tanya'], ['murid', 'Bincang'], ['trofi', 'Cabaran']]
    .map(([k, t]) => `          <li><span class="bulat">${IKON[k].replace('class="ikon" ', '')}</span>${t}</li>`).join('\n');
  const kad = MINGGU.map((m, k) => `          <li><a href="minggu-${k + 1}.html"><span class="mg">Minggu ${k + 1}</span><span class="tj">${e(m.jenis)}</span><span class="ms">${e(m.misi)}</span></a></li>`).join('\n');
  const isi = `      <section class="kad wira" aria-labelledby="tajuk-utama">
        <div>
          <h1 id="tajuk-utama">Selamat Datang ke KOBIK!</h1>
          <p class="slogan">Baca, Fikir, Tanya dan Jawab!</p>
          <p>Mari belajar mengemukakan soalan dan memberikan jawapan yang kritis serta bertatasusila melalui komik digital.</p>
          <p><strong>Objektif:</strong> Murid dapat membina soalan berdasarkan situasi, memberikan jawapan berserta alasan dan mencadangkan penyelesaian yang munasabah.</p>
          <a class="btn btn-utama" href="minggu-1.html">Mulakan Pembelajaran →</a>
        </div>
        <img src="${versi('assets/hero.webp')}" width="900" height="700" alt="Amir dan Alia, murid sekolah menengah, memegang komik dan berbincang di meja.">
      </section>
      <ul class="ikon-deret" aria-label="Langkah pembelajaran KOBIK">
${ikon5}
      </ul>
      <section class="kad" aria-labelledby="panduan" style="margin-top:24px">
        <h2 id="panduan">${IKON.arahan}Panduan murid</h2>
        <ol class="langkah">
          <li>Pilih minggu pembelajaran.</li>
          <li>Baca dan perhatikan komik.</li>
          <li>Bincang secara berpasangan.</li>
          <li>Bergilir-gilir mengemukakan soalan dan menjawab.</li>
          <li>Teruskan ke misi berikutnya apabila diarahkan guru.</li>
        </ol>
      </section>
      <section class="kad lisan" aria-labelledby="pemula">
        <h2 id="pemula">${IKON.soalan}Soalan pemula</h2>
        <p>Bincangkan bersama pasangan: Apakah perbezaan antara soalan yang meminta <strong>fakta</strong> dengan soalan yang meminta <strong>alasan</strong>?</p>
        <p>Contoh: “Apakah masalahnya?” berbanding “Mengapakah masalah itu berlaku?”</p>
      </section>
      <section class="kad" aria-labelledby="pilih">
        <h2 id="pilih">${IKON.buku}Pilih minggu pembelajaran</h2>
        <ul class="kad-minggu">
${kad}
        </ul>
      </section>
      <div class="mula">
        <a class="btn btn-utama" href="minggu-1.html">Mulakan Pembelajaran →</a>
        <p>Guru membimbing dan menilai setiap sesi secara lisan. Jawapan disimpan dalam peranti ini sahaja.</p>
      </div>`;
  return rangka(0, 'Selamat Datang', isi);
}

fs.writeFileSync(new URL('index.html', AKAR), halamanUtama());
for (let n = 1; n <= 5; n++) fs.writeFileSync(new URL(`minggu-${n}.html`, AKAR), halamanMinggu(n));
console.log('Halaman siap: 6');
