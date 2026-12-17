// Tukar alat/svg/*.svg kepada assets/*.webp menggunakan Microsoft Edge (headless).
// Pilihan: node alat/webp.mjs [fail-kolaj.jpg]  -> juga simpan kolaj semua gambar untuk semakan.
import { spawn, execFileSync } from 'node:child_process';
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os';
const AKAR = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const SVG = path.join(AKAR, 'alat', 'svg'), OUT = path.join(AKAR, 'assets');
fs.mkdirSync(OUT, { recursive: true });
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const PROFIL = fs.mkdtempSync(path.join(os.tmpdir(), 'kobik-edge-'));
const PORT = 9400 + Math.floor(Math.random() * 300);
const tidur = ms => new Promise(r => setTimeout(r, ms));
const e = spawn(EDGE, ['--headless=new', `--remote-debugging-port=${PORT}`, `--user-data-dir=${PROFIL}`, '--no-first-run', 'about:blank'], { stdio: 'ignore' });
try {
  let l; for (let k = 0; k < 160; k++) { try { l = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json(); if (l.find(t => t.type === 'page')) break; } catch { } await tidur(250); }
  const ws = new WebSocket(l.find(t => t.type === 'page').webSocketDebuggerUrl); await new Promise(r => ws.addEventListener('open', r));
  let id = 0; const t = new Map(); ws.addEventListener('message', x => { const m = JSON.parse(x.data); if (t.has(m.id)) { t.get(m.id)(m); t.delete(m.id); } });
  const h = (method, params = {}) => new Promise(r => { const i = ++id; t.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
  await h('Page.enable');
  await h('Emulation.setDefaultBackgroundColorOverride', { color: { r: 0, g: 0, b: 0, a: 0 } });
  const fail = fs.readdirSync(SVG).filter(f => f.endsWith('.svg')).sort();
  for (const f of fail) {
    const isi = fs.readFileSync(path.join(SVG, f), 'utf8');
    const [, w, hh] = isi.match(/width="(\d+)" height="(\d+)"/);
    await h('Emulation.setDeviceMetricsOverride', { width: +w, height: +hh, deviceScaleFactor: 1, mobile: false });
    const html = `<html><body style="margin:0;overflow:hidden;background:transparent">${isi}</body></html>`;
    await h('Page.navigate', { url: 'data:text/html;base64,' + Buffer.from(html).toString('base64') }); await tidur(300);
    let r;
    for (let cuba = 0; cuba < 5 && !r?.result?.data; cuba++) { if (cuba) await tidur(600); r = await h('Page.captureScreenshot', { format: 'webp', quality: 86 }); }
    if (!r?.result?.data) throw new Error('Gagal menangkap ' + f);
    fs.writeFileSync(path.join(OUT, f.replace('.svg', '.webp')), Buffer.from(r.result.data, 'base64'));
  }
  console.log('WebP siap:', fail.length);
  if (process.argv[2]) {
    const sel = fail.map(f => `<figure><img src="data:image/svg+xml;base64,${Buffer.from(fs.readFileSync(path.join(SVG, f))).toString('base64')}"><figcaption>${f}</figcaption></figure>`).join('');
    const html = `<html><body style="margin:0;background:#ddd;font:14px Arial;display:grid;grid-template-columns:repeat(4,1fr);gap:6px;padding:6px">${sel}<style>img{width:100%;display:block}figure{margin:0}</style></body></html>`;
    await h('Emulation.setDeviceMetricsOverride', { width: 1600, height: 1700, deviceScaleFactor: 1, mobile: false });
    await h('Page.navigate', { url: 'data:text/html;base64,' + Buffer.from(html).toString('base64') }); await tidur(800);
    const r = await h('Page.captureScreenshot', { format: 'jpeg', quality: 80 });
    fs.writeFileSync(process.argv[2], Buffer.from(r.result.data, 'base64'));
  }
  ws.close();
} finally {
  try { execFileSync('taskkill', ['/PID', String(e.pid), '/T', '/F'], { stdio: 'ignore' }); } catch { }
}
