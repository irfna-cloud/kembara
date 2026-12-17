// Potong bahagian lembaran watak (alat/rujukan/lembaran-watak.webp, 1536x1024) kepada fail dalam assets/.
// node alat/potong.mjs            -> potret Amir & Alia untuk banner
// node alat/potong.mjs semak.jpg  -> juga simpan lembaran dengan kotak potongan untuk semakan
import { spawn, execFileSync } from 'node:child_process';
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os';
const AKAR = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const SUMBER = path.join(AKAR, 'alat', 'rujukan', 'lembaran-watak.webp');
const URL64 = 'data:image/webp;base64,' + fs.readFileSync(SUMBER).toString('base64');
// nama, x, y, lebar, tinggi (piksel lembaran), lebar keluaran
const POTONG = [
  ['amir', 62, 8, 236, 236, 240],
  ['alia', 800, 22, 232, 232, 240],
  ['amir-penuh', 0, 0, 298, 1010, 298],
  ['alia-penuh', 784, 0, 268, 1012, 268],
];
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const PROFIL = fs.mkdtempSync(path.join(os.tmpdir(), 'kobik-edge-'));
const PORT = 9700 + Math.floor(Math.random() * 200);
const tidur = ms => new Promise(r => setTimeout(r, ms));
const e = spawn(EDGE, ['--headless=new', `--remote-debugging-port=${PORT}`, `--user-data-dir=${PROFIL}`, '--no-first-run', 'about:blank'], { stdio: 'ignore' });
try {
  let l; for (let k = 0; k < 160; k++) { try { l = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json(); if (l.find(t => t.type === 'page')) break; } catch { } await tidur(250); }
  const ws = new WebSocket(l.find(t => t.type === 'page').webSocketDebuggerUrl); await new Promise(r => ws.addEventListener('open', r));
  let id = 0; const t = new Map(); ws.addEventListener('message', x => { const m = JSON.parse(x.data); if (t.has(m.id)) { t.get(m.id)(m); t.delete(m.id); } });
  const h = (method, params = {}) => new Promise(r => { const i = ++id; t.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
  await h('Page.enable');
  const tangkap = async (fmt, q) => { let r; for (let c = 0; c < 5 && !r?.result?.data; c++) { if (c) await tidur(600); r = await h('Page.captureScreenshot', { format: fmt, quality: q }); } return Buffer.from(r.result.data, 'base64'); };
  for (const [nama, x, y, w, hh, ow] of POTONG) {
    const s = ow / w, oh = Math.round(hh * s);
    await h('Emulation.setDeviceMetricsOverride', { width: ow, height: oh, deviceScaleFactor: 1, mobile: false });
    const html = `<html><body style="margin:0;overflow:hidden"><div style="width:${ow}px;height:${oh}px;background:url(${URL64}) ${-x * s}px ${-y * s}px / ${1536 * s}px ${1024 * s}px no-repeat"></div></body></html>`;
    await h('Page.navigate', { url: 'data:text/html;base64,' + Buffer.from(html).toString('base64') }); await tidur(500);
    fs.writeFileSync(path.join(AKAR, 'assets', `${nama}.webp`), await tangkap('webp', 88));
  }
  // Gambar utama 900x700: dua watak penuh di atas latar biru-kuning (tanpa tulisan)
  {
    const g = n => 'data:image/webp;base64,' + fs.readFileSync(path.join(AKAR, 'assets', n)).toString('base64');
    await h('Emulation.setDeviceMetricsOverride', { width: 900, height: 700, deviceScaleFactor: 1, mobile: false });
    const sinar = Array.from({ length: 16 }, (_, i) => `rgba(255,255,255,${i % 2 ? 0 : .35}) ${i * 22.5}deg ${(i + 1) * 22.5}deg`).join(',');
    const html = `<html><body style="margin:0;overflow:hidden"><div style="position:relative;width:900px;height:700px;overflow:hidden;
      background:conic-gradient(from 0deg at 50% 38%, ${sinar}), radial-gradient(circle at 50% 38%, #fff6c9 0, #d6eaff 55%, #9cc8f5 100%)">
      <div style="position:absolute;left:0;right:0;bottom:0;height:96px;background:#3a6fd8;border-top:6px solid #2a2340"></div>
      <div style="position:absolute;left:0;right:0;bottom:90px;height:22px;background:#ffd23f;border-top:6px solid #2a2340"></div>
      <canvas id="amir" style="position:absolute;left:150px;top:18px;height:680px"></canvas>
      <canvas id="alia" style="position:absolute;left:575px;top:16px;height:680px"></canvas>
      <canvas id="bamir" style="display:none"></canvas><canvas id="balia" style="display:none"></canvas>
      <svg style="position:absolute;left:330px;top:70px" width="240" height="170" viewBox="0 0 240 170"><path d="M20 20h200a14 14 0 0 1 14 14v80a14 14 0 0 1-14 14H120l-34 30 6-30H20a14 14 0 0 1-14-14V34a14 14 0 0 1 14-14Z" fill="#fff" stroke="#2a2340" stroke-width="6"/><circle cx="80" cy="74" r="10" fill="#2f5fc4"/><circle cx="120" cy="74" r="10" fill="#ffb81c"/><circle cx="160" cy="74" r="10" fill="#d8394a"/></svg>
      <svg style="position:absolute;left:60px;top:70px" width="70" height="70" viewBox="0 0 70 70"><path d="M35 4l9 20 22 3-16 15 4 22-19-11-19 11 4-22L4 27l22-3Z" fill="#ffd23f" stroke="#2a2340" stroke-width="4" stroke-linejoin="round"/></svg>
      <svg style="position:absolute;left:800px;top:240px" width="54" height="54" viewBox="0 0 70 70"><path d="M35 4l9 20 22 3-16 15 4 22-19-11-19 11 4-22L4 27l22-3Z" fill="#ffd23f" stroke="#2a2340" stroke-width="4" stroke-linejoin="round"/></svg>
    </div><script>
    // Buang latar terang yang bersambung dengan tepi gambar (garis luar watak menghentikannya)
    function kunci(id, src, hapus, kananDari, kiriDari = 1e9, bawah = true) { return new Promise(ok => { const im = new Image(); im.onload = () => {
      const c = document.getElementById(id), w = c.width = im.width, h = c.height = im.height, x = c.getContext('2d');
      x.drawImage(im, 0, 0); const d = x.getImageData(0, 0, w, h), p = d.data, seen = new Uint8Array(w * h), q = [];
      const terang = i => { const r = p[i*4], g = p[i*4+1], b = p[i*4+2]; return Math.min(r, g, b) > 176 && (r + g + b) / 3 > 200; };
      for (let i = 0; i < w; i++) { q.push(i); if (bawah) q.push((h - 1) * w + i); } for (let j = 0; j < h; j++) { if (j < kiriDari) q.push(j * w); if (j < kananDari) q.push(j * w + w - 1); }
      while (q.length) { const i = q.pop(); if (seen[i] || !terang(i)) continue; seen[i] = 1; p[i*4+3] = 0;
        const X = i % w, Y = (i / w) | 0; if (X > 0) q.push(i - 1); if (X < w - 1) q.push(i + 1); if (Y > 0) q.push(i - w); if (Y < h - 1) q.push(i + w); }
      for (let i = 0; i < w * h; i++) if (!seen[i] && p[i*4+3]) { const X = i % w, Y = (i / w) | 0; let n = 0;
        for (const k of [i-1, i+1, i-w, i+w]) if (k >= 0 && k < w*h && seen[k]) n++; if (n) p[i*4+3] = 255 - n * 40; }
      for (const [a, b, c2, d2] of hapus) for (let Y = b; Y < d2; Y++) for (let X = a; X < c2; X++) p[(Y * w + X) * 4 + 3] = 0;
      x.putImageData(d, 0, 0); ok(); }; im.src = src; }); }
    Promise.all([kunci('bamir', '${g('amir.webp')}', [], 150, 150, false), kunci('balia', '${g('alia.webp')}', [[205, 0, 240, 70]], 175, 175, false), kunci('amir', '${g('amir-penuh.webp')}', [[284, 640, 298, 840], [55, 5, 104, 72]], 99999), kunci('alia', '${g('alia-penuh.webp')}', [[236, 0, 268, 96], [240, 96, 268, 292], [25, 5, 75, 75]], 290)]).then(() => document.title = 'siap');
    </script></body></html>`;
    await h('Page.navigate', { url: 'data:text/html;base64,' + Buffer.from(html).toString('base64') });
    for (let k = 0; k < 40; k++) { await tidur(250); const r = await h('Runtime.evaluate', { expression: 'document.title', returnByValue: true }); if (r.result?.result?.value === 'siap') break; }
    fs.writeFileSync(path.join(AKAR, 'assets', 'hero.webp'), await tangkap('webp', 88));
    for (const n of ['amir', 'alia']) {
      const r = await h('Runtime.evaluate', { expression: `document.getElementById('b${n}').toDataURL('image/webp', .9)`, returnByValue: true });
      fs.writeFileSync(path.join(AKAR, 'assets', `${n}.webp`), Buffer.from(r.result.result.value.split(',')[1], 'base64'));
    }
    // Badan penuh yang sudah dikunci, untuk panel komik (alat/lukis.mjs)
    fs.mkdirSync(path.join(AKAR, 'alat', 'bahan'), { recursive: true });
    for (const n of ['amir', 'alia']) {
      const r = await h('Runtime.evaluate', { expression: `document.getElementById('${n}').toDataURL('image/webp', .92)`, returnByValue: true });
      fs.writeFileSync(path.join(AKAR, 'alat', 'bahan', `badan-${n}.webp`), Buffer.from(r.result.result.value.split(',')[1], 'base64'));
    }
  }
  if (process.argv[2]) {
    await h('Emulation.setDeviceMetricsOverride', { width: 1536, height: 1024, deviceScaleFactor: 1, mobile: false });
    const kotak = POTONG.map(([n, x, y, w, hh]) => `<div style="position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${hh}px;outline:4px solid red;font:bold 20px Arial;color:red">${n}</div>`).join('');
    const html = `<html><body style="margin:0;position:relative"><img src="${URL64}" style="display:block">${kotak}</body></html>`;
    await h('Page.navigate', { url: 'data:text/html;base64,' + Buffer.from(html).toString('base64') }); await tidur(500);
    fs.writeFileSync(process.argv[2], await tangkap('jpeg', 70));
  }
  console.log('Potongan siap:', POTONG.length);
  ws.close();
} finally { try { execFileSync('taskkill', ['/PID', String(e.pid), '/T', '/F'], { stdio: 'ignore' }); } catch { } }
