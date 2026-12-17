// Sediakan bahan panel daripada lembaran rujukan (alat/rujukan/):
//  - latar 4:3 daripada lembaran-latar.webp  -> alat/bahan/latar-*.webp
//  - ekspresi Amir & Alia (latar dibuang)     -> alat/bahan/eks-*.webp
// node alat/bahan.mjs [semak.jpg]  (pilihan: simpan kotak potongan untuk semakan)
import { spawn, execFileSync } from 'node:child_process';
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os';
const AKAR = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const RUJ = path.join(AKAR, 'alat', 'rujukan'), OUT = path.join(AKAR, 'alat', 'bahan');
fs.mkdirSync(OUT, { recursive: true });
const b64 = f => 'data:image/webp;base64,' + fs.readFileSync(path.join(RUJ, f)).toString('base64');
const LATAR = b64('lembaran-latar.webp'), WATAK = b64('lembaran-watak.webp');
// nama, x, y, lebar, tinggi (lembaran 1536x1024)
const LATAR_POTONG = [
  ['sekolah', 10, 10, 453, 340], ['kelas', 560, 12, 452, 339], ['koridor', 1062, 12, 450, 337],
  ['jalan', 50, 364, 408, 306], ['taman', 525, 364, 408, 306], ['perpustakaan', 10, 690, 408, 306],
  ['rumah', 430, 720, 354, 266], ['langit', 1150, 700, 376, 282],
];
// nama, x, y, lebar, tinggi, [kawasan dipadam dalam piksel potongan]
const EKS = [
  ['amir-gembira', 62, 8, 236, 236, [[0, 0, 60, 80]]],
  ['amir-sisi', 556, 100, 200, 266, []],
  ['amir-fikir', 316, 296, 236, 348, []],
  ['amir-gelak', 540, 366, 216, 292, []],
  ['amir-terkejut', 302, 670, 236, 330, []],
  ['amir-serius', 545, 670, 234, 330, []],
  ['alia-gembira', 1073, 294, 230, 250, [], [[2, 2], [227, 2]]],
  ['alia-gelak', 1310, 450, 216, 274, [], [[2, 2], [213, 2]]],
  ['alia-fikir', 1068, 547, 236, 226, [], [[4, 60], [4, 120]]],
  ['alia-terkejut', 1092, 767, 208, 242, [], [[2, 2], [205, 2]]],
];
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const PROFIL = fs.mkdtempSync(path.join(os.tmpdir(), 'kobik-edge-'));
const PORT = 9500 + Math.floor(Math.random() * 100);
const tidur = ms => new Promise(r => setTimeout(r, ms));
const e = spawn(EDGE, ['--headless=new', `--remote-debugging-port=${PORT}`, `--user-data-dir=${PROFIL}`, '--no-first-run', 'about:blank'], { stdio: 'ignore' });
try {
  let l; for (let k = 0; k < 160; k++) { try { l = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json(); if (l.find(t => t.type === 'page')) break; } catch { } await tidur(250); }
  const ws = new WebSocket(l.find(t => t.type === 'page').webSocketDebuggerUrl); await new Promise(r => ws.addEventListener('open', r));
  let id = 0; const t = new Map(); ws.addEventListener('message', x => { const m = JSON.parse(x.data); if (t.has(m.id)) { t.get(m.id)(m); t.delete(m.id); } });
  const h = (method, params = {}) => new Promise(r => { const i = ++id; t.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
  const ev = async x => (await h('Runtime.evaluate', { expression: x, returnByValue: true, awaitPromise: true })).result?.result?.value;
  await h('Page.enable');
  await h('Page.navigate', { url: 'data:text/html,<body></body>' }); await tidur(300);
  // fungsi dalam halaman: potong (dan pilihan buang latar terang yang bersambung dengan tepi atas/sisi)
  await ev(`window.muat = s => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.src = s; });
  window.potong = async (src, x0, y0, w, h, ow, kunci, hapus, benih) => {
    const im = await muat(src), oh = Math.round(h * ow / w), c = document.createElement('canvas'); c.width = ow; c.height = oh;
    const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(im, x0, y0, w, h, 0, 0, ow, oh);
    if (kunci) {
      const d = g.getImageData(0, 0, ow, oh), p = d.data, seen = new Uint8Array(ow * oh), q = [];
      const lum = i => (p[i*4] + p[i*4+1] + p[i*4+2]) / 3;
      const tembok = new Uint8Array(ow * oh);
      if (benih) for (let Y = 0; Y < oh; Y++) for (let X = 0; X < ow; X++) { const i = Y * ow + X; if (lum(i) < 175) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const x2 = X + dx, y2 = Y + dy; if (x2 >= 0 && y2 >= 0 && x2 < ow && y2 < oh) tembok[y2 * ow + x2] = 1; } }
      const terang = i => !tembok[i] && Math.min(p[i*4], p[i*4+1], p[i*4+2]) > 172 && lum(i) > 198;
      if (benih) for (const [bx, by] of benih) q.push(Math.round(by * ow / w) * ow + Math.round(bx * ow / w));
      else { for (let i = 0; i < ow; i++) q.push(i); for (let j = 0; j < oh * .55; j++) q.push(j * ow, j * ow + ow - 1); }
      while (q.length) { const i = q.pop(); if (seen[i] || !terang(i)) continue; seen[i] = 1; p[i*4+3] = 0;
        const X = i % ow, Y = (i / ow) | 0; if (X > 0) q.push(i - 1); if (X < ow - 1) q.push(i + 1); if (Y > 0) q.push(i - ow); if (Y < oh - 1) q.push(i + ow); }
      if (benih) for (let r = 0; r < 2; r++) { const tanda = []; for (let i = 0; i < ow * oh; i++) if (!seen[i] && lum(i) > 198) for (const k of [i-1, i+1, i-ow, i+ow]) if (k >= 0 && k < ow*oh && seen[k]) { tanda.push(i); break; } for (const i of tanda) { seen[i] = 1; p[i*4+3] = 0; } }
      for (let i = 0; i < ow * oh; i++) if (!seen[i] && p[i*4+3]) { let n = 0; for (const k of [i-1, i+1, i-ow, i+ow]) if (k >= 0 && k < ow*oh && seen[k]) n++; if (n) p[i*4+3] = 255 - n * 40; }
      const s = ow / w; for (const [a, b, c2, d2] of hapus) for (let Y = Math.round(b*s); Y < Math.min(oh, d2*s); Y++) for (let X = Math.round(a*s); X < Math.min(ow, c2*s); X++) p[(Y*ow + X)*4 + 3] = 0;
      g.putImageData(d, 0, 0);
    }
    return c.toDataURL('image/webp', .9);
  };`);
  const simpan = (n, url) => fs.writeFileSync(path.join(OUT, n + '.webp'), Buffer.from(url.split(',')[1], 'base64'));
  for (const [n, x, y, w, hh] of LATAR_POTONG) simpan('latar-' + n, await ev(`potong(${JSON.stringify(LATAR)}, ${x}, ${y}, ${w}, ${hh}, 800, false, [])`));
  for (const [n, x, y, w, hh, hapus, benih = null] of EKS) {
    simpan('eks-' + n, await ev(`potong(${JSON.stringify(WATAK)}, ${x}, ${y}, ${w}, ${hh}, ${Math.round(w * 1.6)}, true, ${JSON.stringify(hapus)}, ${JSON.stringify(benih)})`));
  }
  console.log('Bahan siap:', LATAR_POTONG.length, 'latar,', EKS.length, 'ekspresi');
  if (process.argv[2]) {
    const sel = fs.readdirSync(OUT).filter(f => f.startsWith('eks-')).map(f => `<figure><img src="data:image/webp;base64,${fs.readFileSync(path.join(OUT, f)).toString('base64')}"><figcaption>${f}</figcaption></figure>`).join('');
    const lat = fs.readdirSync(OUT).filter(f => f.startsWith('latar-')).map(f => `<figure><img src="data:image/webp;base64,${fs.readFileSync(path.join(OUT, f)).toString('base64')}"><figcaption>${f}</figcaption></figure>`).join('');
    const html = `<html><body style="margin:0;font:14px Arial;background:repeating-conic-gradient(#f0a 0 25%,#fde 0 50%) 0 0/20px 20px"><div style="display:grid;grid-template-columns:repeat(6,1fr);gap:6px;padding:6px">${sel}</div><div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;padding:6px">${lat}</div><style>img{width:100%;display:block}figure{margin:0;background:rgba(255,255,255,.4)}</style></body></html>`;
    await h('Emulation.setDeviceMetricsOverride', { width: 1500, height: 1250, deviceScaleFactor: 1, mobile: false });
    await h('Page.navigate', { url: 'data:text/html;base64,' + Buffer.from(html).toString('base64') }); await tidur(1200);
    fs.writeFileSync(process.argv[2], Buffer.from((await h('Page.captureScreenshot', { format: 'jpeg', quality: 75 })).result.data, 'base64'));
  }
  ws.close();
} finally { try { execFileSync('taskkill', ['/PID', String(e.pid), '/T', '/F'], { stdio: 'ignore' }); } catch { } }
