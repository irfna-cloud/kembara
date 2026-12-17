// Penjana enam halaman KOBIK: node alat/bina.mjs
// Hasil: index.html, minggu-1.html ... minggu-5.html (HTML biasa; boleh juga disunting terus).
// PENTING: contoh jawapan hanya untuk Minggu 1 dan 2, dan disorok sehingga guru menekan "Tunjuk contoh jawapan".
// Ini bukan kawalan keselamatan: jawapan masih ada dalam HTML halaman.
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
    latar: 'Gerai minuman pada hari keusahawanan sekolah.',
    panel: [
      { alt: 'Amir dan Alia memegang wang RM50 di hadapan gerai minuman.', d: [['amir', 'Kita ada modal RM50.'], ['alia', 'Mari rancang kos bahan dahulu.']] },
      { alt: 'Dua gerai bersebelahan menjual minuman yang sama.', d: [['amir', 'Banyak pesaing.'], ['alia', 'Persaingan ialah cabaran yang perlu kita hadapi.']] },
      { alt: 'Banyak cawan minuman masih belum terjual di atas meja gerai.', d: [['amir', 'Apakah risiko kita?'], ['alia', 'Minuman mungkin tidak habis dan kita boleh mengalami kerugian.']] },
      { alt: 'Amir dan Alia berbincang sambil melihat senarai tempahan.', d: [['amir', 'Bagaimana mengurangkan risiko?'], ['alia', 'Ambil tempahan awal supaya kuantiti mengikut permintaan.']] },
    ],
    arahan: ['Baca komik mengikut urutan panel 1 hingga 4.', 'Perhatikan cara Amir bertanya dan cara Alia menjawab.', 'Guru menunjukkan cara bertanya dan menjawab. Kemudian, contohi bersama pasangan anda.'],
    aktiviti: {
      tajuk: 'Soal jawab bersama pasangan',
      pengenalan: 'Bergilir-gilir bertanya dan menjawab dengan ayat yang lengkap. Selepas itu, guru boleh menunjukkan contoh jawapan untuk dibandingkan.',
      soalan: [
        { s: 'Apakah cabaran yang dihadapi?', j: 'Cabaran yang dihadapi ialah persaingan daripada gerai lain yang menjual minuman yang sama.' },
        { s: 'Mengapakah minuman tidak habis dijual merupakan risiko?', j: 'Minuman yang tidak habis dijual merupakan risiko kerana keadaan itu boleh menyebabkan mereka mengalami kerugian.' },
        { s: 'Bagaimanakah mereka boleh mengurangkan risiko?', j: 'Mereka boleh mengurangkan risiko dengan mengambil tempahan awal supaya kuantiti minuman sesuai dengan permintaan.' },
      ],
    },
  },
  {
    misi: 'Misi Jualan Minuman', jenis: 'Fikir dan Jawab', bantuan: [4, 'Bantuan berpandu'],
    latar: 'Gerai minuman ketika cuaca tidak menentu.',
    panel: [
      { sisi: ['kanan'], alt: 'Amir dan Alia menyediakan minuman sejuk di gerai pada hari cerah.', d: [['alia', 'Kita sudah menyediakan minuman untuk dijual.']] },
      { alt: 'Langit mendung dan hujan mula turun di gerai minuman.', d: [['amir', 'Cuaca berubah. Apakah kesannya kepada jualan?']] },
      { alt: 'Pelanggan semakin kurang dan cawan minuman masih banyak.', d: [['alia', 'Kita perlu fikir kemungkinan yang akan berlaku.']] },
      { alt: 'Amir dan Alia melihat telefon dan bekas minuman.', d: [['amir', 'Apakah tindakan yang sesuai?']] },
    ],
    arahan: ['Baca komik dan perhatikan perubahan yang berlaku.', 'Gunakan kata kunci untuk membina jawapan yang lengkap.', 'Selepas menjawab, kemukakan satu soalan susulan kepada pasangan anda.'],
    aktiviti: {
      tajuk: 'Bina jawapan lengkap',
      pengenalan: 'Jawab setiap soalan dengan ayat yang lengkap. Kata kunci membantu anda berfikir.',
      soalan: [
        { s: 'Apakah cabaran dalam situasi ini?', k: ['cuaca', 'pelanggan'], j: 'Cabaran dalam situasi ini ialah cuaca yang berubah sehingga pelanggan semakin kurang.' },
        { s: 'Mengapakah jualan mungkin merosot?', k: ['permintaan', 'hujan'], j: 'Jualan mungkin merosot kerana hujan menyebabkan permintaan terhadap minuman sejuk berkurang.' },
        { s: 'Bagaimanakah risiko kerugian boleh dikurangkan?', k: ['kuantiti', 'tempahan'], j: 'Risiko kerugian boleh dikurangkan dengan mengambil tempahan awal supaya kuantiti minuman yang disediakan mengikut permintaan.' },
      ],
      akhir: 'Soalan susulan: Bina satu soalan baharu tentang situasi ini dan tanyakan kepada pasangan anda.',
    },
  },
  {
    misi: 'Misi Perniagaan Kek', jenis: 'Lengkapkan Dialog', bantuan: [3, 'Bantuan sederhana'],
    latar: 'Tempahan kek untuk jualan sekolah.',
    panel: [
      { alt: 'Amir dan Alia menerima senarai tempahan kek.', d: [['amir', 'Banyak tempahan diterima, tetapi masa kita terhad.']] },
      { alt: 'Jam menunjukkan masa semakin suntuk dan bahan kek belum siap.', isi: ['alia', 'Tulis atau sebut soalan Alia.'] },
      { alt: 'Beberapa kek masih belum siap dan pelanggan sedang menunggu.', isi: ['amir', 'Tulis atau sebut jawapan Amir berserta alasan.'] },
      { sisi: ['kanan'], alt: 'Amir dan Alia menyusun jadual kerja pada papan.', isi: ['alia', 'Tulis atau sebut cadangan Alia.'] },
    ],
    arahan: ['Baca panel 1, kemudian lengkapkan dialog panel 2, 3 dan 4.', 'Bina soalan untuk mengetahui risiko yang mungkin berlaku.', 'Jawab soalan pasangan dengan alasan.', 'Bina soalan susulan dan cadangkan tindakan.'],
    aktiviti: {
      tajuk: 'Kata kunci',
      pengenalan: 'Gunakan kata kunci ini semasa membina soalan dan jawapan.',
      kunci: ['masa', 'tempahan'],
      akhir: 'Jawapan boleh ditaip dalam ruang dialog atau dijawab secara lisan. Jawapan yang ditaip tidak disimpan atau dihantar ke mana-mana, dan akan hilang apabila halaman ditutup.',
    },
  },
  {
    misi: 'Misi Pertandingan Sukan', jenis: 'Tanya dan Jawab', bantuan: [2, 'Bantuan minimum'],
    latar: 'Pasukan sekolah membuat persediaan untuk pertandingan.',
    panel: [
      { alt: 'Amir terkejut melihat jadual latihan yang padat, manakala Alia memikirkannya.' },
      { alt: 'Padang basah dan berlopak selepas hujan. Amir dan Alia melihat keadaan padang.' },
      { alt: 'Amir kelihatan letih dan berpeluh selepas latihan, manakala Alia memerhatikannya.' },
      { alt: 'Amir dan Alia berbincang dengan guru di tepi padang.' },
    ],
    arahan: ['Perhatikan setiap panel dengan teliti.', 'Bina dua soalan kritis berdasarkan komik.', 'Jawab soalan pasangan dengan alasan dan cadangan.', 'Bergilir-gilir sebagai penanya dan penjawab.'],
  },
  {
    misi: 'Misi Lawatan Sekolah', jenis: 'Cabaran Kendiri', bantuan: [1, 'Tanpa bantuan'],
    latar: 'Perancangan lawatan sekolah.',
    panel: [
      { alt: 'Murid melihat poster lawatan bergambar bas dan senarai perbelanjaan.' },
      { alt: 'Murid membandingkan bajet dengan kos bas dan makanan.' },
      { alt: 'Dua kalendar menunjukkan jadual perjalanan bertembung dengan aktiviti sekolah.' },
      { alt: 'Murid bermesyuarat di dalam kelas untuk membuat keputusan.' },
    ],
    arahan: ['Jalankan sesi soal jawab secara berpasangan berdasarkan situasi dalam komik.', 'Setiap murid membina sekurang-kurangnya dua soalan.', 'Jawab soalan pasangan secara kendiri.'],
  },
];

function bincang(tajuk, isi) {
  const [a, ...b] = tajuk.split(' ');
  return `      <section class="bincang" aria-labelledby="aktiviti">
        <h2 id="aktiviti" class="tag-bincang"><span>${e(a)}</span> <span>${e(b.join(' '))}</span><i aria-hidden="true">??</i></h2>
        <div class="bincang-isi">
          ${isi}
        </div>
      </section>`;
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
              <div class="dialog ${p.isi[0]}"><label for="${id}">${nm(p.isi[0])}:</label><textarea id="${id}" rows="3" placeholder="…" aria-describedby="${id}-p"></textarea><span class="petunjuk" id="${id}-p">${e(p.isi[1])}</span></div>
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

  let aktiviti = '';
  const a = m.aktiviti;
  if (a?.soalan) {
    const li = a.soalan.map(s => `          <li><div><p class="tanya"><strong>${e(s.s)}</strong></p>${s.k ? `<div class="cip" aria-label="Kata kunci">${s.k.map(x => `<span>${e(x)}</span>`).join('')}</div>` : ''}${s.j ? `<details class="contoh"><summary><span class="buka">Tunjuk contoh jawapan</span><span class="tutup">Sorok contoh jawapan</span></summary><p class="jawapan"><strong>Contoh jawapan:</strong> ${e(s.j)}</p></details>` : ''}</div></li>`).join('\n');
    aktiviti = bincang('Soalan Bincangan', `<p>${e(a.pengenalan)}</p>
          <ol class="soalan">
${li}
          </ol>${a.akhir ? `\n          <p class="akhir"><strong>${e(a.akhir)}</strong></p>` : ''}`);
  } else if (a?.kunci) {
    aktiviti = bincang('Kata Kunci', `<p>${e(a.pengenalan)}</p>
          <div class="cip">${a.kunci.map(x => `<span>${e(x)}</span>`).join('')}</div>
          <p class="akhir">${e(a.akhir)}</p>`);
  } else {
    aktiviti = bincang('Aktiviti Lisan', `<p>Bersoal jawab bersama pasangan secara kritis dan bertatasusila. Gunakan bahasa yang sopan semasa bertanya dan menjawab.</p>`);
  }

  const isi = `      <div class="tajuk-misi">
        <h1 class="reben"><span>${e(m.misi)}</span></h1>
        <span class="skrol">Minggu ${n} : ${e(HALAMAN[n].nav)}</span>
      </div>
      ${bantuan(...m.bantuan)}
      <section aria-labelledby="tajuk-komik">
        <h2 id="tajuk-komik" class="sr">Komik empat panel</h2>
        <p class="bar-suara">${m.panel.some(p => p.d)
          ? `<button class="dengar-semua" type="button" hidden>${IKON.suara}<span>Dengar semua dialog</span></button>`
          : `<button class="dengar-semua" type="button" data-latar="${e(m.latar)}" hidden>${IKON.suara}<span>Dengar penerangan komik</span></button>`}</p>
        <ol class="komik">
${panel}
        </ol>
      </section>
${aktiviti}
      <section class="kad arahan" aria-labelledby="arahan">
        <h2 id="arahan">${IKON.arahan}Arahan</h2>
        <ol class="langkah">
${m.arahan.map(x => `          <li>${e(x)}</li>`).join('\n')}
        </ol>
      </section>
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
        <p>Tiada markah automatik. Guru akan membimbing setiap sesi.</p>
      </div>`;
  return rangka(0, 'Selamat Datang', isi);
}

fs.writeFileSync(new URL('index.html', AKAR), halamanUtama());
for (let n = 1; n <= 5; n++) fs.writeFileSync(new URL(`minggu-${n}.html`, AKAR), halamanMinggu(n));
console.log('Halaman siap: 6');
