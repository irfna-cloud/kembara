// Penjana ilustrasi SEMENTARA KOBIK (SVG). Jalankan: node alat/lukis.mjs  -> alat/svg/*.svg
// Kemudian: node alat/webp.mjs  -> assets/*.webp
// Gantikan fail dalam assets/ dengan ilustrasi sebenar apabila siap (nama fail sama).
import fs from 'node:fs';
const DIR = new URL('./svg/', import.meta.url);
fs.mkdirSync(DIR, { recursive: true });

const L = '#2a2340', SK = '#ffdcc4', SK2 = '#f2bd9c';
const W = 800, H = 600;

/* ---------- watak ---------- */
function lengan(d, baju, tangan) {
  return `<path d="${d}" fill="none" stroke="${L}" stroke-width="40" stroke-linecap="round"/>` +
    `<path d="${d}" fill="none" stroke="${baju}" stroke-width="30" stroke-linecap="round"/>` +
    (tangan ? `<circle cx="${tangan[0]}" cy="${tangan[1]}" r="18" fill="${SK}" stroke="${L}" stroke-width="4"/>` : '');
}
const POSE = {
  bawah: s => [`M${80 * s} 140 Q${100 * s} 220 ${98 * s} 330`, null],
  depan: s => [`M${80 * s} 140 Q${112 * s} 235 ${44 * s} 238`, [38 * s, 238]],
  dagu: s => [`M${80 * s} 140 Q${100 * s} 240 ${40 * s} 175 Q${24 * s} 130 ${22 * s} 92`, [20 * s, 84]],
  tunjuk: s => [`M${80 * s} 140 Q${135 * s} 90 ${118 * s} -10`, [118 * s, -22]],
  buka: s => [`M${80 * s} 140 Q${150 * s} 230 ${160 * s} 165`, [162 * s, 158]],
  angkat: s => [`M${80 * s} 140 Q${120 * s} 60 ${100 * s} -40`, [100 * s, -52]],
};
function orang(o) {
  const s = o.s || 1, h = o.hadap || 1, jenis = o.jenis || 'amir';
  const baju = o.baju || '#f6f7fb';
  const mood = o.mood || 'gembira';
  let g = `<g transform="translate(${o.x} ${o.y}) scale(${s * h} ${s})">`;
  // badan
  g += `<path d="M-98 340 C-104 180 -84 122 0 112 C84 122 104 180 98 340 Z" fill="${baju}" stroke="${L}" stroke-width="5"/>`;
  if (o.sukan) {
    g += `<path d="M-34 116 Q0 150 34 116" fill="none" stroke="${L}" stroke-width="5"/>`;
    g += `<path d="M-96 200 L96 200" stroke="${o.jalur || '#ffd23f'}" stroke-width="16"/>`;
  } else if (jenis !== 'alia' && jenis !== 'murid-p') {
    g += `<path d="M-34 112 L0 150 L34 112 L18 104 L0 128 L-18 104 Z" fill="#fff" stroke="${L}" stroke-width="4" stroke-linejoin="round"/>`;
    g += `<path d="M-10 132 L10 132 L15 250 L0 272 L-15 250 Z" fill="${o.tali || '#5a3878'}" stroke="${L}" stroke-width="4" stroke-linejoin="round"/>`;
  }
  // tudung (di belakang muka)
  const tudung = o.tudung || '#e8e2f6';
  if (jenis === 'alia' || jenis === 'murid-p') {
    g += `<path d="M-84 0 C-92 -104 92 -104 84 0 C90 70 128 118 118 210 L-118 210 C-128 118 -90 70 -84 0 Z" fill="${tudung}" stroke="${L}" stroke-width="5"/>`;
    g += `<path d="M-40 150 Q0 175 40 150" fill="none" stroke="${L}" stroke-width="3" opacity=".5"/>`;
  }
  // leher & telinga
  g += `<rect x="-18" y="56" width="36" height="58" fill="${SK2}" stroke="${L}" stroke-width="4"/>`;
  const rambutL = jenis === 'amir' || jenis === 'murid-l' || jenis === 'guru';
  if (rambutL) g += `<circle cx="-62" cy="12" r="14" fill="${SK}" stroke="${L}" stroke-width="4"/><circle cx="62" cy="12" r="14" fill="${SK}" stroke="${L}" stroke-width="4"/>`;
  // muka
  const rx = rambutL ? 62 : 55, ry = rambutL ? 68 : 63;
  g += `<ellipse cx="0" cy="6" rx="${rx}" ry="${ry}" fill="${SK}" stroke="${L}" stroke-width="5"/>`;
  if (rambutL) {
    const rb = o.rambut || '#3b2a22';
    if (jenis === 'guru') g += `<path d="M-64 2 C-70 -60 -36 -86 0 -84 C38 -86 70 -60 64 2 C60 -28 50 -44 30 -50 C10 -40 -20 -42 -44 -44 C-58 -34 -62 -18 -64 2 Z" fill="${rb}" stroke="${L}" stroke-width="5" stroke-linejoin="round"/>`;
    else g += `<path d="M-68 0 C-78 -62 -42 -98 4 -94 C52 -98 82 -62 68 0 C62 -28 52 -40 42 -46 L32 -24 L22 -50 L2 -30 L-10 -54 L-30 -28 L-42 -52 C-56 -40 -64 -22 -68 0 Z" fill="${rb}" stroke="${L}" stroke-width="5" stroke-linejoin="round"/>`;
  } else {
    g += `<path d="M-60 -18 C-52 -74 52 -74 60 -18 C40 -46 -40 -46 -60 -18 Z" fill="${tudung}" stroke="${L}" stroke-width="5" stroke-linejoin="round"/>`;
  }
  // kening
  const kening = {
    gembira: 'M-38 -18 Q-26 -28 -12 -20 M38 -18 Q26 -28 12 -20',
    risau: 'M-38 -14 L-12 -26 M38 -14 L12 -26',
    fikir: 'M-38 -22 Q-26 -30 -12 -24 M38 -16 L12 -18',
    neutral: 'M-38 -20 L-12 -20 M38 -20 L12 -20',
    letih: 'M-38 -12 L-12 -22 M38 -12 L12 -22',
    terkejut: 'M-38 -26 Q-26 -36 -12 -28 M38 -26 Q26 -36 12 -28',
  }[mood];
  g += `<path d="${kening}" fill="none" stroke="${L}" stroke-width="5" stroke-linecap="round"/>`;
  // mata
  const lihat = o.lihat ?? 3;
  if (mood === 'letih') {
    g += `<path d="M-34 10 Q-24 16 -14 10 M14 10 Q24 16 34 10" fill="none" stroke="${L}" stroke-width="5" stroke-linecap="round"/>`;
  } else {
    for (const ex of [-24, 24]) {
      g += `<ellipse cx="${ex}" cy="8" rx="11" ry="14" fill="#fff" stroke="${L}" stroke-width="3"/>`;
      g += `<ellipse cx="${ex + lihat}" cy="10" rx="7.5" ry="10" fill="${L}"/><circle cx="${ex + lihat + 3}" cy="5" r="3" fill="#fff"/>`;
    }
  }
  if (jenis === 'guru') g += `<g fill="none" stroke="${L}" stroke-width="4"><circle cx="-24" cy="9" r="18"/><circle cx="24" cy="9" r="18"/><path d="M-6 8 L6 8"/></g>`;
  // pipi & mulut
  g += `<ellipse cx="-38" cy="32" rx="10" ry="6" fill="#ff8f9c" opacity=".45"/><ellipse cx="38" cy="32" rx="10" ry="6" fill="#ff8f9c" opacity=".45"/>`;
  const mulut = {
    gembira: `<path d="M-17 34 Q0 56 17 34 Z" fill="#c4434f" stroke="${L}" stroke-width="4" stroke-linejoin="round"/>`,
    cakap: `<ellipse cx="0" cy="42" rx="11" ry="9" fill="#c4434f" stroke="${L}" stroke-width="4"/>`,
    risau: `<path d="M-13 46 Q0 36 13 46" fill="none" stroke="${L}" stroke-width="4" stroke-linecap="round"/>`,
    fikir: `<path d="M-8 42 L12 38" fill="none" stroke="${L}" stroke-width="4" stroke-linecap="round"/>`,
    neutral: `<path d="M-10 42 L10 42" fill="none" stroke="${L}" stroke-width="4" stroke-linecap="round"/>`,
    letih: `<path d="M-14 44 Q-7 38 0 44 Q7 50 14 44" fill="none" stroke="${L}" stroke-width="4" stroke-linecap="round"/>`,
    terkejut: `<ellipse cx="0" cy="44" rx="8" ry="11" fill="#c4434f" stroke="${L}" stroke-width="4"/>`,
  }[o.mulut || mood];
  g += mulut;
  if (mood === 'risau' || mood === 'letih') g += `<path d="M58 -40 Q70 -22 62 -14 Q52 -18 58 -40 Z" fill="#8fd3ff" stroke="${L}" stroke-width="3"/>`;
  if (mood === 'letih') g += `<path d="M-70 -30 Q-80 -14 -72 -6 Q-62 -12 -70 -30 Z" fill="#8fd3ff" stroke="${L}" stroke-width="3"/>`;
  // lengan
  const [dk, tk] = POSE[o.kanan || 'bawah'](1);
  const [dl, tl] = POSE[o.kiri || 'bawah'](-1);
  g += lengan(dl, baju, tl) + lengan(dk, baju, tk);
  if (o.kanan === 'tunjuk') g += `<path d="M118 -36 L118 -62" stroke="${L}" stroke-width="12" stroke-linecap="round"/><path d="M118 -36 L118 -62" stroke="${SK}" stroke-width="6" stroke-linecap="round"/>`;
  g += '</g>';
  return g;
}
const amir = o => orang({ jenis: 'amir', ...o });
const alia = o => orang({ jenis: 'alia', tudung: '#e6dff7', ...o });

/* ---------- prop ---------- */
const langit = (a, b) => `<defs><linearGradient id="lg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#lg)"/>`;
const pokok = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-12" y="0" width="24" height="120" fill="#8a5a3c" stroke="${L}" stroke-width="4"/><circle cx="0" cy="-20" r="62" fill="#7cc576" stroke="${L}" stroke-width="4"/><circle cx="-44" cy="10" r="40" fill="#6bb766" stroke="${L}" stroke-width="4"/><circle cx="44" cy="10" r="40" fill="#6bb766" stroke="${L}" stroke-width="4"/></g>`;
function atap(x, y, w, warna = '#e8434e') {
  let g = '', n = Math.round(w / 50), sw = w / n;
  g += `<rect x="${x}" y="${y}" width="${w}" height="56" fill="#fff" stroke="${L}" stroke-width="4"/>`;
  for (let i = 0; i < n; i += 2) g += `<rect x="${x + i * sw}" y="${y}" width="${sw}" height="56" fill="${warna}"/>`;
  for (let i = 0; i < n; i++) g += `<path d="M${x + i * sw} ${y + 56} q${sw / 2} 30 ${sw} 0" fill="${i % 2 ? '#fff' : warna}" stroke="${L}" stroke-width="4"/>`;
  g += `<rect x="${x}" y="${y}" width="${w}" height="56" fill="none" stroke="${L}" stroke-width="4"/>`;
  return g;
}
const gerai = (x, y, w, h, warna) => `<rect x="${x + 10}" y="${y}" width="12" height="${h}" fill="#b98157" stroke="${L}" stroke-width="3"/><rect x="${x + w - 22}" y="${y}" width="12" height="${h}" fill="#b98157" stroke="${L}" stroke-width="3"/>` + atap(x, y, w, warna);
const kaunter = (x, y, w, h = 120) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#d9a066" stroke="${L}" stroke-width="5"/><rect x="${x - 8}" y="${y - 14}" width="${w + 16}" height="18" rx="4" fill="#c4874d" stroke="${L}" stroke-width="4"/>`;
function cawan(x, y, s = 1, air = '#ff9a3c') {
  return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-18 -50 L18 -50 L13 0 L-13 0 Z" fill="#fff" stroke="${L}" stroke-width="3"/><path d="M-16 -36 L16 -36 L13 0 L-13 0 Z" fill="${air}" opacity=".85"/><path d="M4 -50 L12 -72" stroke="#3aa0ff" stroke-width="4"/><path d="M-18 -50 L18 -50 L13 0 L-13 0 Z" fill="none" stroke="${L}" stroke-width="3"/></g>`;
}
function deret(x, y, kol, bar, sela = 34, s = .8, air) {
  let g = '';
  for (let b = 0; b < bar; b++) for (let k = 0; k < kol; k++) g += cawan(x + k * sela + (b % 2) * 10, y - b * 22, s, air || ['#ff9a3c', '#ff5d8f', '#7ed957'][(k + b) % 3]);
  return g;
}
const duit = (x, y, r = -8) => `<g transform="translate(${x} ${y}) rotate(${r})"><rect x="-52" y="-26" width="104" height="52" rx="6" fill="#9be08c" stroke="${L}" stroke-width="4"/><circle cx="0" cy="0" r="15" fill="none" stroke="#3d8b38" stroke-width="4"/><path d="M-40 -14 L-28 -14 M28 14 L40 14" stroke="#3d8b38" stroke-width="4"/></g>`;
function kertas(x, y, w, h, r = 0, baris = 5, tanda = true) {
  let g = `<g transform="translate(${x} ${y}) rotate(${r})"><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="6" fill="#fffdf4" stroke="${L}" stroke-width="4"/><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="20" rx="6" fill="#ffd23f" stroke="${L}" stroke-width="4"/>`;
  for (let i = 0; i < baris; i++) {
    const yy = -h / 2 + 40 + i * ((h - 52) / baris);
    if (tanda) g += `<path d="M${-w / 2 + 12} ${yy} l6 6 l10 -12" fill="none" stroke="#2e9e5b" stroke-width="4"/>`;
    g += `<path d="M${-w / 2 + 36} ${yy} L${w / 2 - 14} ${yy}" stroke="#9aa3b8" stroke-width="5" stroke-linecap="round"/>`;
  }
  return g + '</g>';
}
const telefon = (x, y, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r})"><rect x="-26" y="-46" width="52" height="92" rx="9" fill="#2f3550" stroke="${L}" stroke-width="4"/><rect x="-20" y="-36" width="40" height="66" rx="3" fill="#8fd3ff"/><path d="M-12 -14 Q0 -28 12 -14 M-6 -4 Q0 -10 6 -4" stroke="#fff" stroke-width="4" fill="none"/></g>`;
const awan = (x, y, s = 1, w = '#fff') => `<g transform="translate(${x} ${y}) scale(${s})" fill="${w}" stroke="${L}" stroke-width="4"><path d="M-70 20 Q-90 -10 -55 -20 Q-50 -55 -10 -48 Q15 -75 45 -45 Q85 -48 78 -8 Q100 20 60 25 Z"/></g>`;
function hujan(x1, x2, y1, y2, n = 40, seed = 1) {
  let g = '', r = seed;
  const rnd = () => (r = (r * 9301 + 49297) % 233280) / 233280;
  for (let i = 0; i < n; i++) { const x = x1 + rnd() * (x2 - x1), y = y1 + rnd() * (y2 - y1); g += `<path d="M${x} ${y} l-8 22" stroke="#5aa9e6" stroke-width="4" stroke-linecap="round"/>`; }
  return g;
}
const jag = (x, y) => `<g transform="translate(${x} ${y})"><path d="M-34 -90 L34 -90 L30 0 L-30 0 Z" fill="#dff4ff" stroke="${L}" stroke-width="4"/><path d="M-31 -60 L31 -60 L30 0 L-30 0 Z" fill="#ff9a3c" opacity=".8"/><rect x="-20" y="-52" width="16" height="16" fill="#fff" stroke="#7fc9f0" stroke-width="3" transform="rotate(12 -12 -44)"/><rect x="4" y="-40" width="16" height="16" fill="#fff" stroke="#7fc9f0" stroke-width="3" transform="rotate(-10 12 -32)"/><path d="M34 -76 Q60 -60 32 -24" fill="none" stroke="${L}" stroke-width="6"/><path d="M-34 -90 L34 -90 L30 0 L-30 0 Z" fill="none" stroke="${L}" stroke-width="4"/></g>`;
function kek(x, y, s = 1, siap = true) {
  let g = `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="4" rx="64" ry="12" fill="#e7e9f2" stroke="${L}" stroke-width="3"/>`;
  g += `<rect x="-50" y="-60" width="100" height="62" rx="8" fill="${siap ? '#b0703f' : '#f3d9a4'}" stroke="${L}" stroke-width="4"/>`;
  if (siap) g += `<path d="M-50 -46 Q-40 -30 -30 -46 Q-20 -30 -10 -46 Q0 -30 10 -46 Q20 -30 30 -46 Q40 -30 50 -46 L50 -60 L-50 -60 Z" fill="#ffe3ef" stroke="${L}" stroke-width="3"/><circle cx="0" cy="-70" r="10" fill="#e8434e" stroke="${L}" stroke-width="3"/>`;
  else g += `<path d="M-30 -30 L30 -30 M-30 -14 L20 -14" stroke="#c9a36b" stroke-width="5" stroke-dasharray="6 8"/>`;
  return g + '</g>';
}
const jam = (x, y, r = 56, jm = 11, mn = 50) => {
  const a = d => (d - 90) * Math.PI / 180;
  const hj = a(jm * 30 + mn / 2), mj = a(mn * 6);
  let g = `<g transform="translate(${x} ${y})"><circle r="${r}" fill="#fff" stroke="${L}" stroke-width="6"/>`;
  for (let i = 0; i < 12; i++) { const t = a(i * 30); g += `<path d="M${Math.cos(t) * (r - 10)} ${Math.sin(t) * (r - 10)} L${Math.cos(t) * (r - 4)} ${Math.sin(t) * (r - 4)}" stroke="${L}" stroke-width="4"/>`; }
  g += `<path d="M0 0 L${Math.cos(hj) * r * .5} ${Math.sin(hj) * r * .5}" stroke="${L}" stroke-width="7" stroke-linecap="round"/><path d="M0 0 L${Math.cos(mj) * r * .78} ${Math.sin(mj) * r * .78}" stroke="#e8434e" stroke-width="5" stroke-linecap="round"/><circle r="6" fill="${L}"/></g>`;
  return g;
};
const mangkuk = (x, y) => `<g transform="translate(${x} ${y})"><path d="M-60 -30 Q0 60 60 -30 Z" fill="#9fd3ff" stroke="${L}" stroke-width="4"/><ellipse cx="0" cy="-30" rx="60" ry="12" fill="#fff6d8" stroke="${L}" stroke-width="4"/><path d="M20 -40 L60 -110" stroke="#b98157" stroke-width="8" stroke-linecap="round"/></g>`;
const tepung = (x, y) => `<g transform="translate(${x} ${y})"><path d="M-30 0 L-34 -80 L34 -80 L30 0 Z" fill="#fff" stroke="${L}" stroke-width="4"/><path d="M-34 -80 L-22 -96 L22 -96 L34 -80" fill="#f1ecdf" stroke="${L}" stroke-width="4"/><circle cx="0" cy="-40" r="16" fill="#ffd23f" stroke="${L}" stroke-width="3"/></g>`;
function papan(x, y, w, h, kol, bar, penuh = 1, warna = ['#ff8f9c', '#8fd3ff', '#ffd23f', '#9be08c']) {
  let g = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="#fff" stroke="${L}" stroke-width="5"/><rect x="${x}" y="${y}" width="${w}" height="34" rx="10" fill="#3a6fd8" stroke="${L}" stroke-width="5"/>`;
  const cw = (w - 20) / kol, ch = (h - 54) / bar;
  for (let b = 0; b < bar; b++) for (let k = 0; k < kol; k++) {
    const isi = ((b * 7 + k * 3) % 10) / 10 < penuh;
    g += `<rect x="${x + 10 + k * cw + 3}" y="${y + 44 + b * ch + 3}" width="${cw - 6}" height="${ch - 6}" rx="4" fill="${isi ? warna[(b + k) % warna.length] : '#f1f3f8'}" stroke="${L}" stroke-width="2"/>`;
  }
  return g;
}
const orangLatar = (x, y, s = 1, w = '#c9cfe0') => `<g transform="translate(${x} ${y}) scale(${s})" fill="${w}" stroke="${L}" stroke-width="4" opacity=".9"><circle cx="0" cy="-70" r="30"/><path d="M-46 40 C-48 -20 -30 -36 0 -38 C30 -36 48 -20 46 40 Z"/></g>`;
const bas = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-90" y="-70" width="180" height="90" rx="14" fill="#ffd23f" stroke="${L}" stroke-width="5"/><rect x="-76" y="-56" width="40" height="32" rx="4" fill="#8fd3ff" stroke="${L}" stroke-width="3"/><rect x="-28" y="-56" width="40" height="32" rx="4" fill="#8fd3ff" stroke="${L}" stroke-width="3"/><rect x="20" y="-56" width="40" height="32" rx="4" fill="#8fd3ff" stroke="${L}" stroke-width="3"/><circle cx="-50" cy="22" r="17" fill="#3b3b4f" stroke="${L}" stroke-width="4"/><circle cx="50" cy="22" r="17" fill="#3b3b4f" stroke="${L}" stroke-width="4"/></g>`;
const syiling = (x, y, n = 4) => { let g = ''; for (let i = 0; i < n; i++) g += `<ellipse cx="${x}" cy="${y - i * 10}" rx="26" ry="9" fill="#ffc93c" stroke="${L}" stroke-width="3"/>`; return g; };
const nasi = (x, y) => `<g transform="translate(${x} ${y})"><rect x="-44" y="-36" width="88" height="40" rx="6" fill="#fff" stroke="${L}" stroke-width="4"/><circle cx="-14" cy="-24" r="12" fill="#ff9a3c" stroke="${L}" stroke-width="3"/><circle cx="14" cy="-22" r="10" fill="#7ed957" stroke="${L}" stroke-width="3"/></g>`;
const lopak = (x, y, rx = 70) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${rx * .22}" fill="#8fc4e8" stroke="${L}" stroke-width="3" opacity=".9"/><path d="M${x - rx * .5} ${y - 2} q${rx * .25} -6 ${rx * .5} 0" stroke="#fff" stroke-width="3" fill="none"/>`;
const padang = (y = 360) => `<rect x="0" y="${y}" width="${W}" height="${H - y}" fill="#7cc576"/><path d="M0 ${y} L${W} ${y}" stroke="${L}" stroke-width="4"/><path d="M120 ${y} L60 ${H} M680 ${y} L740 ${H}" stroke="#fff" stroke-width="6" opacity=".8"/>`;
const meja = (x, y, w, h = 90) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#c98a52" stroke="${L}" stroke-width="5"/><rect x="${x - 10}" y="${y - 16}" width="${w + 20}" height="20" rx="5" fill="#e0a86d" stroke="${L}" stroke-width="5"/>`;
function kalendar(x, y, w, h, silang) {
  let g = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="#fff" stroke="${L}" stroke-width="5"/><rect x="${x}" y="${y}" width="${w}" height="30" rx="8" fill="#e8434e" stroke="${L}" stroke-width="5"/>`;
  for (let b = 0; b < 3; b++) for (let k = 0; k < 4; k++) g += `<rect x="${x + 12 + k * (w - 24) / 4}" y="${y + 42 + b * (h - 54) / 3}" width="${(w - 24) / 4 - 6}" height="${(h - 54) / 3 - 6}" rx="3" fill="${silang && b === 1 && k === 2 ? '#ffd23f' : '#eef1f8'}" stroke="${L}" stroke-width="2"/>`;
  return g;
}
const bangunan = (x, y, w, h) => { let g = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#f3e6c8" stroke="${L}" stroke-width="4"/><path d="M${x - 14} ${y} L${x + w / 2} ${y - 50} L${x + w + 14} ${y} Z" fill="#d9634f" stroke="${L}" stroke-width="4"/>`; for (let i = 0; i < Math.floor(w / 60); i++) g += `<rect x="${x + 18 + i * 60}" y="${y + 24}" width="34" height="34" fill="#9fd3ff" stroke="${L}" stroke-width="3"/>`; return g; };
const svg = body => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${body}<rect x="2.5" y="2.5" width="${W - 5}" height="${H - 5}" fill="none" stroke="${L}" stroke-width="5"/></svg>`;
const latarSekolah = (a = '#bfe6ff', b = '#eaf7ff') => langit(a, b) + pokok(60, 260, .9) + pokok(740, 250, .9) + bangunan(250, 150, 300, 150);

/* ---------- panel ---------- */
const P = {};
// Minggu 1: Misi Wang Besar
P['m1-p1'] = latarSekolah() + gerai(80, 150, 640, 330) + kaunter(110, 400, 580, 200) + deret(470, 410, 6, 1, 34, .7) +
  amir({ x: 250, y: 300, s: .9, kanan: 'depan', mood: 'cakap', lihat: 4 }) + alia({ x: 560, y: 300, s: .9, hadap: -1, kanan: 'buka', mood: 'gembira', lihat: 4 }) + duit(286, 520, -10);
P['m1-p2'] = latarSekolah() + gerai(30, 150, 360, 300, '#e8434e') + kaunter(50, 380, 320) + deret(90, 390, 8, 2, 30, .7) +
  gerai(410, 150, 360, 300, '#3a6fd8') + kaunter(430, 380, 320) + deret(470, 390, 8, 2, 30, .7) +
  amir({ x: 240, y: 430, s: .62, kanan: 'dagu', mood: 'risau', lihat: 5 }) + alia({ x: 560, y: 430, s: .62, hadap: -1, kanan: 'tunjuk', mood: 'cakap', lihat: -4 });
P['m1-p3'] = latarSekolah('#d9ecf7', '#f1f7fb') + gerai(60, 140, 680, 320) + kaunter(90, 390, 620, 210) + deret(130, 400, 16, 4, 34, .7) +
  amir({ x: 200, y: 330, s: .82, kanan: 'buka', mood: 'risau', mulut: 'cakap', lihat: 5 }) + alia({ x: 620, y: 330, s: .82, hadap: -1, mood: 'risau', lihat: 4 });
P['m1-p4'] = latarSekolah() + meja(120, 470, 560, 140) + amir({ x: 230, y: 300, s: .85, kanan: 'dagu', mood: 'fikir', mulut: 'cakap', lihat: 6 }) +
  alia({ x: 580, y: 300, s: .85, hadap: -1, kanan: 'tunjuk', mood: 'gembira', lihat: 5 }) + kertas(400, 470, 170, 200, -4, 5) + deret(620, 458, 3, 1, 30, .6);
// Minggu 2: Misi Jualan Minuman
P['m2-p1'] = latarSekolah('#9fdcff', '#e6f7ff') + `<circle cx="690" cy="80" r="46" fill="#ffd23f" stroke="${L}" stroke-width="5"/>` + gerai(60, 150, 680, 320) + kaunter(90, 410, 620) +
  jag(400, 410) + deret(470, 400, 5, 1, 34, .7) + deret(170, 400, 4, 1, 34, .7) +
  amir({ x: 220, y: 300, s: .82, kanan: 'depan', mood: 'gembira', lihat: 4 }) + alia({ x: 600, y: 300, s: .82, hadap: -1, kanan: 'depan', mood: 'cakap', lihat: 4 });
P['m2-p2'] = langit('#7d8aa6', '#c4cddc') + awan(180, 90, 1.2, '#9aa3b8') + awan(560, 70, 1.4, '#8a93a8') + awan(380, 130, 1, '#aab2c4') + pokok(60, 270, .9) + pokok(740, 260, .9) +
  gerai(60, 170, 680, 300) + kaunter(90, 420, 620) + deret(160, 430, 12, 1, 44, .7) + hujan(0, 800, 140, 560, 70, 3) +
  amir({ x: 300, y: 340, s: .75, kanan: 'tunjuk', mood: 'terkejut', lihat: 2 }) + alia({ x: 520, y: 340, s: .75, hadap: -1, mood: 'risau', lihat: -2 });
P['m2-p3'] = langit('#8a95ad', '#cfd6e3') + awan(250, 80, 1.3, '#9aa3b8') + hujan(0, 800, 120, 520, 50, 7) + gerai(60, 150, 680, 320) + kaunter(90, 410, 620, 190) + deret(140, 420, 16, 3, 34, .7) +
  orangLatar(730, 520, .7) + alia({ x: 330, y: 330, s: .8, kanan: 'dagu', mood: 'fikir', mulut: 'cakap', lihat: 5 }) + amir({ x: 560, y: 340, s: .74, hadap: -1, mood: 'risau', lihat: 3 });
P['m2-p4'] = langit('#9aa6bd', '#dde3ec') + hujan(0, 800, 80, 300, 30, 11) + gerai(40, 120, 720, 300) + meja(150, 470, 500, 140) +
  amir({ x: 250, y: 290, s: .85, kanan: 'depan', mood: 'fikir', mulut: 'cakap', lihat: 5 }) + alia({ x: 560, y: 290, s: .85, hadap: -1, kanan: 'dagu', mood: 'fikir', lihat: 4 }) +
  telefon(286, 500, -8) + jag(470, 470);
// Minggu 3: Misi Perniagaan Kek
const dapur = () => langit('#fff3dc', '#fffaf0') + `<rect x="0" y="0" width="${W}" height="300" fill="#ffe9c4"/>` + `<g fill="#fff" stroke="${L}" stroke-width="4"><rect x="40" y="40" width="160" height="110" rx="8"/><rect x="600" y="40" width="160" height="110" rx="8"/></g><path d="M40 95 L200 95 M120 40 L120 150 M600 95 L760 95 M680 40 L680 150" stroke="${L}" stroke-width="4"/>`;
P['m3-p1'] = dapur() + meja(100, 470, 600, 140) + amir({ x: 250, y: 300, s: .86, kanan: 'depan', mood: 'terkejut', lihat: 5 }) + alia({ x: 570, y: 300, s: .86, hadap: -1, mood: 'gembira', lihat: 4 }) +
  kertas(290, 500, 150, 210, -8, 7) + kek(560, 476, .8);
P['m3-p2'] = dapur() + jam(400, 110, 70, 11, 52) + `<path d="M310 60 L330 76 M490 60 L470 76 M300 120 L322 118 M500 120 L478 118" stroke="#e8434e" stroke-width="6" stroke-linecap="round"/>` + meja(60, 470, 680, 140) +
  alia({ x: 190, y: 330, s: .78, kanan: 'dagu', mood: 'risau', mulut: 'cakap', lihat: 5 }) + amir({ x: 620, y: 330, s: .78, hadap: -1, mood: 'risau', lihat: -6 }) +
  mangkuk(330, 460) + tepung(470, 455) + `<g transform="translate(400 466)"><ellipse cx="0" cy="-10" rx="26" ry="10" fill="#fff6d8" stroke="${L}" stroke-width="3"/><ellipse cx="0" cy="-16" rx="14" ry="10" fill="#ffd23f" stroke="${L}" stroke-width="3"/></g>`;
P['m3-p3'] = dapur() + orangLatar(330, 400, .75) + orangLatar(420, 390, .8, '#b6bdd2') + orangLatar(510, 405, .72) + meja(190, 470, 420, 140) +
  kek(290, 462, .72, true) + kek(400, 462, .72, false) + kek(510, 462, .72, false) +
  amir({ x: 120, y: 320, s: .74, kanan: 'buka', mood: 'risau', mulut: 'cakap', lihat: 5 }) + alia({ x: 680, y: 320, s: .74, hadap: -1, mood: 'risau', lihat: 5 }) + jam(400, 90, 46, 12, 5);
P['m3-p4'] = dapur() + papan(250, 70, 300, 230, 4, 3, .7) + meja(100, 480, 600, 130) +
  amir({ x: 160, y: 330, s: .8, kanan: 'tunjuk', mood: 'gembira', lihat: 6 }) + alia({ x: 640, y: 330, s: .8, hadap: -1, kanan: 'depan', mood: 'cakap', lihat: 5 }) + kertas(410, 510, 160, 120, 4, 3);
// Minggu 4: Misi Pertandingan Sukan
const jersi = (x, y, s, o = {}) => orang({ x, y, s, sukan: true, baju: '#3a6fd8', ...o });
P['m4-p1'] = langit('#bfe6ff', '#eaf7ff') + padang(380) + papan(200, 50, 400, 280, 6, 4, 1) +
  jersi(120, 380, .62, { jenis: 'amir', mood: 'terkejut', lihat: 5 }) + jersi(300, 420, .58, { jenis: 'murid-l', rambut: '#1f1a17', mood: 'risau', lihat: 2 }) +
  jersi(500, 420, .58, { jenis: 'murid-p', tudung: '#ffffff', mood: 'fikir', lihat: -2 }) + jersi(680, 380, .62, { jenis: 'alia', tudung: '#e6dff7', mood: 'risau', kanan: 'tunjuk', hadap: -1, lihat: 4 });
P['m4-p2'] = langit('#9aa6bd', '#dbe2ec') + awan(200, 80, 1.1, '#aab2c4') + awan(600, 70, 1.2, '#9aa3b8') + padang(330) + `<rect x="0" y="330" width="${W}" height="270" fill="#5d9b68" opacity=".35"/>` +
  lopak(220, 430, 110) + lopak(560, 470, 140) + lopak(360, 540, 90) + lopak(690, 380, 70) + `<path d="M330 300 L330 340 M470 300 L470 340 M330 300 L470 300" stroke="#fff" stroke-width="8"/>` +
  jersi(110, 470, .6, { jenis: 'amir', mood: 'risau', lihat: 6 }) + jersi(700, 480, .6, { jenis: 'alia', hadap: -1, mood: 'fikir', kanan: 'dagu', lihat: 5 });
P['m4-p3'] = langit('#bfe6ff', '#eaf7ff') + padang(380) + `<circle cx="680" cy="80" r="42" fill="#ffd23f" stroke="${L}" stroke-width="5"/>` +
  jersi(400, 320, .82, { jenis: 'murid-l', rambut: '#1f1a17', mood: 'letih', lihat: 0 }) +
  jersi(150, 380, .66, { jenis: 'amir', kanan: 'buka', mood: 'risau', mulut: 'cakap', lihat: 6 }) + jersi(650, 380, .66, { jenis: 'alia', hadap: -1, kanan: 'dagu', mood: 'fikir', lihat: 6 });
P['m4-p4'] = langit('#bfe6ff', '#eaf7ff') + padang(350) + pokok(80, 250, .8) +
  orang({ jenis: 'guru', x: 660, y: 290, s: .82, hadap: -1, baju: '#9cc4e8', tali: '#2a4b8a', kanan: 'buka', mood: 'cakap', lihat: 5, rambut: '#2b2b2b' }) +
  jersi(170, 400, .62, { jenis: 'amir', mood: 'fikir', kanan: 'angkat', lihat: 6 }) + jersi(330, 430, .58, { jenis: 'alia', mood: 'gembira', lihat: 6 }) + jersi(460, 460, .54, { jenis: 'murid-l', rambut: '#1f1a17', mood: 'neutral', lihat: 6 });
// Minggu 5: Misi Lawatan Sekolah
const kelas = () => langit('#e8f2ff', '#f7fbff') + `<rect x="0" y="0" width="${W}" height="${H}" fill="#eef4fb"/><rect x="0" y="420" width="${W}" height="180" fill="#d8e3f0"/><path d="M0 420 L${W} 420" stroke="${L}" stroke-width="4"/>`;
P['m5-p1'] = kelas() + `<rect x="80" y="50" width="300" height="330" rx="10" fill="#fff8e1" stroke="${L}" stroke-width="5"/>` + bas(230, 190, 1) + `<path d="M90 250 Q230 220 370 250 L370 370 L90 370 Z" fill="#9be08c" stroke="${L}" stroke-width="4"/>` + pokok(150, 280, .35) + pokok(310, 290, .3) +
  kertas(560, 190, 220, 270, 3, 6, false) + syiling(500, 330) + syiling(540, 330, 3) +
  amir({ x: 250, y: 470, s: .6, hadap: 1, mood: 'gembira', kanan: 'tunjuk', lihat: -4 }) + alia({ x: 600, y: 470, s: .6, hadap: -1, mood: 'fikir', kanan: 'dagu', lihat: 5 });
P['m5-p2'] = kelas() + meja(80, 440, 640, 170) + bas(250, 170, .9) + `<text x="400" y="180" font-size="80" font-family="Arial" font-weight="700" fill="#e8434e" text-anchor="middle">&gt;</text>` + syiling(520, 200, 6) + syiling(570, 200, 4) + nasi(250, 290) + nasi(350, 300) +
  amir({ x: 190, y: 360, s: .62, kanan: 'depan', mood: 'risau', mulut: 'cakap', lihat: 6 }) + alia({ x: 620, y: 360, s: .62, hadap: -1, kanan: 'dagu', mood: 'fikir', lihat: 6 }) + kertas(400, 500, 180, 120, -3, 3, false);
P['m5-p3'] = kelas() + kalendar(90, 60, 270, 220, true) + kalendar(440, 60, 270, 220, true) + `<g stroke="#e8434e" stroke-width="14" stroke-linecap="round"><path d="M370 110 L430 230 M430 110 L370 230"/></g>` + bas(225, 230, .4) + `<circle cx="575" cy="240" r="26" fill="#ffd23f" stroke="${L}" stroke-width="4"/><path d="M563 240 L587 240 M575 228 L575 252" stroke="${L}" stroke-width="4"/>` +
  amir({ x: 240, y: 440, s: .6, mood: 'terkejut', lihat: 6 }) + alia({ x: 560, y: 440, s: .6, hadap: -1, mood: 'risau', kanan: 'tunjuk', lihat: 4 });
P['m5-p4'] = kelas() + `<rect x="200" y="40" width="400" height="220" rx="8" fill="#2f6b4f" stroke="${L}" stroke-width="6"/>` + bas(320, 150, .5) + `<path d="M440 120 L560 120 M440 160 L540 160 M440 200 L560 200" stroke="#fff" stroke-width="6" stroke-linecap="round"/>` +
  meja(120, 470, 560, 140) + amir({ x: 160, y: 340, s: .62, kanan: 'angkat', mood: 'gembira', lihat: 6 }) + orang({ jenis: 'murid-p', tudung: '#ffd6e2', x: 330, y: 370, s: .55, mood: 'cakap', lihat: 4 }) +
  orang({ jenis: 'murid-l', rambut: '#1f1a17', x: 480, y: 370, s: .55, hadap: -1, mood: 'fikir', kanan: 'dagu', lihat: 4 }) + alia({ x: 650, y: 340, s: .62, hadap: -1, kanan: 'buka', mood: 'cakap', lihat: 6 }) + kertas(400, 520, 150, 90, 2, 3);

for (const [n, b] of Object.entries(P)) fs.writeFileSync(new URL(`${n}.svg`, DIR), svg(b));

// Wira (hero) 900x700: Amir dan Alia di meja memegang komik
const HW = 900, HH = 700;
function komik(x, y, r) {
  let g = `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M-150 -95 L0 -80 L150 -95 L150 95 L0 110 L-150 95 Z" fill="#fff" stroke="${L}" stroke-width="6" stroke-linejoin="round"/><path d="M0 -80 L0 110" stroke="${L}" stroke-width="5"/>`;
  const c = ['#8fd3ff', '#ffd23f', '#ff8f9c', '#9be08c'];
  [[-136, -74], [-70, -70], [-136, 8], [-70, 12]].forEach(([a, b], i) => g += `<rect x="${a}" y="${b}" width="58" height="70" rx="4" fill="${c[i]}" stroke="${L}" stroke-width="3"/>`);
  [[12, -70], [78, -74], [12, 12], [78, 8]].forEach(([a, b], i) => g += `<rect x="${a}" y="${b}" width="58" height="70" rx="4" fill="${c[(i + 2) % 4]}" stroke="${L}" stroke-width="3"/>`);
  g += `<ellipse cx="-90" cy="-40" rx="18" ry="12" fill="#fff" stroke="${L}" stroke-width="3"/><ellipse cx="110" cy="45" rx="18" ry="12" fill="#fff" stroke="${L}" stroke-width="3"/>`;
  return g + '</g>';
}
const wira = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${HW} ${HH}" width="${HW}" height="${HH}">` +
  `<defs><radialGradient id="rg" cx=".5" cy=".4" r=".7"><stop offset="0" stop-color="#fff6c9"/><stop offset=".55" stop-color="#cfe6ff"/><stop offset="1" stop-color="#8fc0f5"/></radialGradient></defs>` +
  `<rect width="${HW}" height="${HH}" fill="url(#rg)"/>` +
  Array.from({ length: 14 }, (_, i) => { const a = i * Math.PI / 7; return `<path d="M450 280 L${450 + Math.cos(a) * 700} ${280 + Math.sin(a) * 700} L${450 + Math.cos(a + .12) * 700} ${280 + Math.sin(a + .12) * 700} Z" fill="#fff" opacity=".18"/>`; }).join('') +
  `<g transform="translate(-40 0)">` + amir({ x: 270, y: 300, s: 1.05, kanan: 'depan', kiri: 'depan', mood: 'cakap', lihat: 6 }) + `</g>` +
  `<g transform="translate(40 0)">` + alia({ x: 630, y: 300, s: 1.05, hadap: -1, kanan: 'tunjuk', kiri: 'depan', mood: 'gembira', lihat: 6 }) + `</g>` +
  `<rect x="0" y="560" width="${HW}" height="140" fill="#3a6fd8" stroke="${L}" stroke-width="6"/><rect x="-10" y="540" width="${HW + 20}" height="30" fill="#ffd23f" stroke="${L}" stroke-width="6"/>` +
  komik(450, 520, -3) +
  `<g fill="#ffd23f" stroke="${L}" stroke-width="4"><path d="M120 110 l12 26 l28 4 l-20 20 l5 28 l-25 -13 l-25 13 l5 -28 l-20 -20 l28 -4 Z"/><path d="M790 160 l8 17 l19 3 l-14 13 l3 19 l-16 -9 l-16 9 l3 -19 l-14 -13 l19 -3 Z"/></g>` +
  `</svg>`;
fs.writeFileSync(new URL('hero.svg', DIR), wira);

// Watak untuk banner atas (latar lutsinar) 360x170
const watak = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 170" width="360" height="170"><g>` +
  amir({ x: 100, y: 78, s: .56, kanan: 'bawah', mood: 'gembira', lihat: 4 }) +
  alia({ x: 262, y: 80, s: .56, hadap: -1, mood: 'gembira', lihat: 4 }) + `</g></svg>`;
fs.writeFileSync(new URL('watak.svg', DIR), watak);
console.log('SVG siap:', Object.keys(P).length + 1);
