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
  const baju = o.baju || '#f1effb';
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
    const rb = o.rambut || (jenis === 'amir' ? '#5b3423' : '#3b2a22');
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
const alia = o => orang({ jenis: 'alia', tudung: '#dcd5f3', ...o });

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
const svg = body => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${typeof PUDAR === 'string' ? PUDAR : ''}${body}<rect x="2.5" y="2.5" width="${W - 5}" height="${H - 5}" fill="none" stroke="${L}" stroke-width="5"/></svg>`;
const latarSekolah = (a = '#bfe6ff', b = '#eaf7ff') => langit(a, b) + pokok(60, 260, .9) + pokok(740, 250, .9) + bangunan(250, 150, 300, 150);

/* ---------- panel (latar & watak daripada lembaran rujukan; lihat alat/bahan.mjs) ---------- */
const BAHAN = new URL('./bahan/', import.meta.url);
const data = n => 'data:image/webp;base64,' + fs.readFileSync(new URL(n + '.webp', BAHAN)).toString('base64');
const latar = (n, o = {}) => `<image href="${data('latar-' + n)}" x="0" y="0" width="${W}" height="${H}" preserveAspectRatio="xMidYMid slice"/>` +
  (o.gelap ? `<rect width="${W}" height="${H}" fill="#2c3552" opacity="${o.gelap}"/>` : '');
// watak separuh badan; sisi 'kiri' atau 'kanan'; balik = cermin supaya menghadap ke tengah
// Kedudukan dagu (pecahan tinggi gambar) bagi setiap ekspresi; dagu disimpan di atas kaunter dan prop
const DAGU = { 'amir-gembira': .73, 'amir-fikir': .62, 'amir-gelak': .74, 'amir-terkejut': .68, 'amir-serius': .67, 'amir-sisi': .7, 'alia-gembira': .83, 'alia-gelak': .71, 'alia-fikir': .64, 'alia-terkejut': .74 };
function dada(n, sisi, o = {}) {
  const atas = o.atas ?? 240, nis = o.nisbah || 1, f = DAGU[n] || .7;   // kepala di bawah belon dialog
  let h = (o.w || 330) * nis, y = H - h;
  if (y < atas) { h = Math.max(H - atas, Math.min(h, ((o.dagu ?? 500) - atas) / f)); y = atas; }
  const w = h / nis, x = sisi === 'kiri' ? (o.x ?? -6) : W - w + (o.x ?? 6);
  const im = `<image href="${data('eks-' + n)}" width="${w}" height="${h}" preserveAspectRatio="xMidYMax meet" mask="url(#pudar)"/>`;
  return o.balik ? `<g transform="translate(${x + w} ${y}) scale(-1 1)">${im}</g>` : `<g transform="translate(${x} ${y})">${im}</g>`;
}
// Watak separuh badan (hingga pinggang): badan penuh + kepala ekspresi
// Kedudukan mata (titik tengah x, y, jarak antara mata) dalam pecahan lebar gambar ekspresi, dan paras dagu
const MATA = { 'amir-fikir': [.56, .565, .257, .998], 'amir-gelak': [.6, .632, .317, .995], 'amir-gembira': [.637, .463, .217, .73], 'amir-serius': [.653, .667, .267, .95], 'amir-terkejut': [.633, .547, .25, .93],
  'alia-fikir': [.347, .417, .24, .9], 'alia-gelak': [.317, .483, .25, .92], 'alia-gembira': [.413, .533, .3, .91], 'alia-terkejut': [.293, .447, .283, .86] };
// Badan penuh (piksel asal): lebar, tinggi, titik tengah mata x, y, jarak antara mata
// potong: paras (piksel asal) di atasnya kepala asal dibuang supaya kepala ekspresi tidak berlapis
const BADAN = { amir: { w: 298, h: 1010, mx: 211.5, my: 117, d: 50, potong: 178 }, alia: { w: 268, h: 1012, mx: 137.6, my: 143, d: 52, potong: 226 } };
let idK = 0;
// Mula pudar di tepi kanan (pecahan lebar) bagi ekspresi yang ada sisa petak lembaran
const TEPI = { 'alia-fikir': .7, 'alia-gelak': .72, 'alia-gembira': .85, 'alia-terkejut': .8 };
function separuh(siapa, eks, sisi, o = {}) {
  // Kepala ekspresi Alia tidak bercantum kemas dengan tudung badan (bentuk tudung berbeza); guna lukisan asal yang utuh
  if (siapa === 'alia') eks = 'asal';
  // Ekspresi gembira Amir ialah lukisan yang sama dengan badan penuh: guna kepala asal supaya rambut tidak terpotong
  if (siapa === 'amir' && eks === 'gembira') eks = 'asal';
  // Ekspresi fikir ada tangan di dagu tetapi lengan badan penuh di dalam poket (tangan terapung): guna wajah serius
  if (siapa === 'amir' && eks === 'fikir') eks = 'serius';
  const B = BADAN[siapa], s = o.s ?? 1.1, atas = o.atas ?? 100;
  const bw = B.w * s, bx = sisi === 'kiri' ? (o.x ?? -22) : W - bw + (o.x ?? 22);
  const idB = 'bd' + (idK++), yp = atas + B.potong * s;
  const tanpaKepala = eks === 'asal' ? '' : `<mask id="${idB}" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><linearGradient id="${idB}g" x1="0" y1="${yp - 14}" x2="0" y2="${yp + 6}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#000"/><stop offset="1" stop-color="#fff"/></linearGradient><rect width="${W}" height="${H}" fill="url(#${idB}g)"/></mask>`;
  let g = tanpaKepala + `<image href="${data('badan-' + siapa)}" x="${bx}" y="${atas}" width="${bw}" height="${B.h * s}"${tanpaKepala ? ` mask="url(#${idB})"` : ''}/>`;
  if (eks !== 'asal') {
    const [mx, my, d, fd] = MATA[siapa + '-' + eks];
    const ew = (B.d * s * (o.k ?? 1.08)) / d, eh = ew * NISBAH[siapa + '-' + eks];
    const ex = bx + B.mx * s - mx * ew, ey = atas + B.my * s - my * ew;
    const dagu = (fd * ew) / eh, id = 'mk' + (idK++);
    g += `<mask id="${id}" maskContentUnits="objectBoundingBox"><linearGradient id="${id}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="${Math.min(.99, dagu + .03).toFixed(3)}" stop-color="#fff"/><stop offset="${Math.min(1, dagu + .09).toFixed(3)}" stop-color="#000"/></linearGradient><rect width="1" height="1" fill="url(#${id}g)"/><linearGradient id="${id}h"><stop offset="0" stop-opacity="1"/><stop offset=".03" stop-opacity="0"/><stop offset="${TEPI[siapa + '-' + eks] ?? .9}" stop-opacity="0"/><stop offset="1" stop-opacity="1"/></linearGradient><rect width="1" height="1" fill="url(#${id}h)"/><linearGradient id="${id}a" x2="0" y2="1"><stop offset="0" stop-opacity="1"/><stop offset=".015" stop-opacity="0"/></linearGradient><rect width="1" height="1" fill="url(#${id}a)"/>${siapa === 'alia' ? `<radialGradient id="${id}r" cx=".5" cy=".46" r=".54"><stop offset=".8" stop-opacity="0"/><stop offset="1" stop-opacity="1"/></radialGradient><rect width="1" height="1" fill="url(#${id}r)"/>` : ''}</mask>`;   // Alia: pudar bujur buang bucu petak lembaran
    g += `<image href="${data('eks-' + siapa + '-' + eks)}" x="${ex}" y="${ey}" width="${ew}" height="${eh}" mask="url(#${id})"/>`;
  }
  return g;
}
const amirW = (e, o) => separuh('amir', e, 'kiri', o), aliaW = (e, o) => separuh('alia', e, 'kanan', o);
const NISBAH = { 'amir-gembira': 1, 'amir-fikir': 1.475, 'amir-gelak': 1.352, 'amir-terkejut': 1.4, 'amir-serius': 1.41, 'amir-sisi': 1.33, 'alia-gembira': 1.09, 'alia-gelak': 1.27, 'alia-fikir': .96, 'alia-terkejut': 1.16 };
const amirD = (e, o = {}) => dada('amir-' + e, o.sisi || 'kiri', { nisbah: NISBAH['amir-' + e], ...o });
const aliaD = (e, o = {}) => dada('alia-' + e, o.sisi || 'kanan', { nisbah: NISBAH['alia-' + e], ...o });
const hadapanKaunter = (y = 500) => `<rect x="-10" y="${y}" width="${W + 20}" height="${H - y + 10}" fill="#d9a066" stroke="${L}" stroke-width="5"/><rect x="-10" y="${y - 16}" width="${W + 20}" height="20" fill="#c4874d" stroke="${L}" stroke-width="4"/><path d="M0 ${y + 40} L${W} ${y + 40}" stroke="#c4874d" stroke-width="4"/>`;
const atapGerai = (warna = '#e8434e', x = -10, w = W + 20) => atap(x, -6, w, warna);
const peluh = (x, y) => `<path d="M${x} ${y} q12 20 4 30 q-14 -4 -4 -30Z" fill="#8fd3ff" stroke="${L}" stroke-width="3"/>`;
const PUDAR = `<defs><linearGradient id="pk" x1="0" x2="1"><stop offset="0" stop-color="#000"/><stop offset=".09" stop-color="#fff"/><stop offset=".91" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient><linearGradient id="pa" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000"/><stop offset=".07" stop-color="#fff"/></linearGradient><mask id="pudar" maskContentUnits="objectBoundingBox"><rect width="1" height="1" fill="url(#pk)"/><rect width="1" height="1" fill="url(#pa)" style="mix-blend-mode:multiply"/></mask></defs>`;
const P = {};
// Susunan seperti komik rujukan: Amir separuh badan di kiri, Alia di kanan, belon dialog di tengah.
// Prop gerai diletakkan di belakang watak; prop kecil di tengah bawah.
const kecil = (g, cx, cy, k) => `<g transform="translate(${cx} ${cy}) scale(${k}) translate(${-cx} ${-cy})">${g}</g>`;
const gerai2 = (y = 440) => kaunter(170, y, 460, 220);
// Minggu 1: Misi Wang Besar (gerai minuman, hari keusahawanan di sekolah)
P['m1-p1'] = latar('sekolah') + atapGerai() + gerai2() + deret(345, 440, 4, 1, 36, .8) + amirW('gembira') + aliaW('gembira') + duit(420, 545, -6);
P['m1-p2'] = latar('sekolah') + atap(-10, -6, 410, '#e8434e') + atap(400, -6, 410, '#3a6fd8') + `<rect x="396" y="40" width="8" height="420" fill="#b98157" stroke="${L}" stroke-width="3"/>` +
  gerai2() + deret(300, 440, 3, 1, 30, .7) + deret(430, 440, 3, 1, 30, .7) + amirW('serius') + aliaW('gembira');
P['m1-p3'] = latar('sekolah') + atapGerai() + gerai2() + deret(330, 440, 5, 4, 34, .7) + amirW('terkejut') + aliaW('fikir');
P['m1-p4'] = latar('koridor') + amirW('fikir') + aliaW('gembira') + kertas(418, 480, 120, 170, -3, 5);
// Minggu 2: Misi Jualan Minuman (cuaca berubah)
P['m2-p1'] = latar('sekolah') + atapGerai() + gerai2() + jag(418, 444) + deret(330, 440, 2, 1, 34, .8) + deret(480, 440, 2, 1, 34, .8) + amirW('gembira') + aliaW('gelak');
P['m2-p2'] = latar('sekolah', { gelap: .42 }) + awan(400, 70, 1.3, '#8f98ad') + atapGerai() + gerai2() + deret(330, 440, 5, 1, 36, .75) + amirW('terkejut') + aliaW('terkejut') + hujan(0, 800, 90, 600, 90, 3);
P['m2-p3'] = latar('sekolah', { gelap: .4 }) + awan(400, 60, 1.4, '#8f98ad') + atapGerai() + gerai2() + deret(330, 440, 5, 3, 34, .7) + amirW('serius') + aliaW('fikir') + hujan(0, 800, 80, 600, 60, 7);
P['m2-p4'] = latar('koridor', { gelap: .25 }) + hujan(0, 330, 40, 420, 25, 11) + amirW('fikir') + aliaW('fikir') + meja(300, 520, 200, 100) + telefon(355, 520, -8) + jag(448, 520);
// Minggu 3: Misi Perniagaan Kek (tempahan untuk jualan sekolah)
P['m3-p1'] = latar('kelas') + amirW('terkejut') + aliaW('gembira') + meja(290, 520, 220, 100) + kertas(350, 470, 90, 130, -6, 4) + kek(455, 512, .55);
P['m3-p2'] = latar('kelas') + jam(400, 330, 54, 11, 52) + `<path d="M330 290 L346 302 M470 290 L454 302" stroke="#e8434e" stroke-width="6" stroke-linecap="round"/>` +
  amirW('serius') + aliaW('fikir') + meja(290, 520, 220, 100) + mangkuk(360, 510) + tepung(450, 505);
P['m3-p3'] = latar('kelas') + orangLatar(360, 420, .7) + orangLatar(440, 405, .75, '#b6bdd2') + amirW('serius') + aliaW('terkejut') +
  meja(290, 520, 220, 100) + kek(340, 512, .45, true) + kek(400, 512, .45, false) + kek(460, 512, .45, false);
P['m3-p4'] = latar('kelas') + kecil(papan(320, 330, 160, 120, 4, 3, .7), 400, 390, 1) + amirW('gembira') + aliaW('gelak') + meja(290, 525, 220, 90) + kertas(400, 520, 120, 80, 3, 3);
// Minggu 4: Misi Pertandingan Sukan
P['m4-p1'] = latar('koridor') + papan(295, 250, 210, 190, 4, 4, 1) + amirW('terkejut') + aliaW('fikir');
P['m4-p2'] = latar('taman', { gelap: .38 }) + awan(250, 60, 1.2, '#8f98ad') + awan(560, 50, 1.3, '#7f889e') + lopak(400, 585, 150) + lopak(330, 548, 60) + lopak(470, 556, 70) + amirW('serius') + aliaW('terkejut') + hujan(0, 800, 90, 600, 80, 5);
P['m4-p3'] = latar('taman') + amirW('serius') + aliaW('fikir') + kecil(peluh(262, 170), 262, 185, 2.2) + kecil(peluh(95, 215), 95, 230, 1.8) + kecil(peluh(560, 190), 560, 205, 1.8);
P['m4-p4'] = latar('taman') + amirW('gembira') + aliaW('gembira') +
  kecil(`<g><path d="M250 610 C250 470 300 440 400 436 C500 440 550 470 550 610 Z" fill="#7fa7d9" stroke="${L}" stroke-width="5"/><path d="M372 436 L400 470 L428 436" fill="none" stroke="${L}" stroke-width="4"/><rect x="378" y="380" width="44" height="60" fill="#e9b994" stroke="${L}" stroke-width="4"/><ellipse cx="400" cy="350" rx="62" ry="70" fill="#2b2420" stroke="${L}" stroke-width="5"/><ellipse cx="338" cy="360" rx="10" ry="16" fill="#e9b994" stroke="${L}" stroke-width="4"/><ellipse cx="462" cy="360" rx="10" ry="16" fill="#e9b994" stroke="${L}" stroke-width="4"/></g>`, 400, 610, .75);
// Minggu 5: Misi Lawatan Sekolah
P['m5-p1'] = latar('kelas') + kecil(`<g transform="translate(250 60)"><rect width="300" height="210" rx="10" fill="#fff8e1" stroke="${L}" stroke-width="5"/>` + bas(150, 110, .9) + `<path d="M10 150 Q150 130 290 150 L290 200 L10 200 Z" fill="#9be08c" stroke="${L}" stroke-width="4"/></g>`, 400, 60, .55).replace('translate(400 60)', 'translate(400 300)') +
  amirW('gembira') + aliaW('fikir') + kertas(418, 500, 110, 150, 3, 5, false) + syiling(360, 580) + syiling(470, 580, 3);
P['m5-p2'] = latar('perpustakaan') + kecil(bas(340, 370, .8) + `<text x="430" y="390" font-size="70" font-family="Arial" font-weight="700" fill="#e8434e" stroke="${L}" stroke-width="3" text-anchor="middle">&gt;</text>` + syiling(480, 395, 6), 410, 380, .8) +
  amirW('serius') + aliaW('terkejut') + meja(290, 530, 220, 90) + nasi(355, 525) + nasi(450, 525);
P['m5-p3'] = latar('kelas') + kecil(kalendar(110, 40, 260, 210, true) + kalendar(430, 40, 260, 210, true) + `<g stroke="#e8434e" stroke-width="16" stroke-linecap="round"><path d="M370 90 L430 210 M430 90 L370 210"/></g>`, 400, 145, .62).replace('translate(400 145)', 'translate(400 400)') +
  amirW('terkejut') + aliaW('terkejut');
P['m5-p4'] = latar('kelas') + amirW('gembira') + aliaW('gelak') + meja(290, 525, 220, 100) + kertas(360, 520, 100, 80, -3, 3) + kertas(445, 520, 100, 80, 4, 3);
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
// hero.webp kini dibina oleh alat/potong.mjs daripada lembaran watak

// Watak untuk banner atas (latar lutsinar) 360x170
const watak = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 170" width="360" height="170"><g>` +
  amir({ x: 100, y: 78, s: .56, kanan: 'bawah', mood: 'gembira', lihat: 4 }) +
  alia({ x: 262, y: 80, s: .56, hadap: -1, mood: 'gembira', lihat: 4 }) + `</g></svg>`;

console.log('SVG siap:', Object.keys(P).length + 1);
