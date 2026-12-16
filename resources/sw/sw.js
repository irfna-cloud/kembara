// Service worker KEMBARA (mod offline). `KEMBARA` disuntik oleh pelayan: versi + senarai fail.
const CACHE = 'kembara-' + KEMBARA.versi;
const LAGU = 'kembara-lagu'; // lagu besar (4.5 MB) disimpan berasingan supaya tidak dimuat turun semula setiap versi

self.addEventListener('install', (e) => {
    self.skipWaiting();
    e.waitUntil((async () => {
        const c = await caches.open(CACHE);
        // dua muat turun serentak (permainan yang sedang dibuka didahulukan), setiap fail dicuba hingga tiga kali;
        // satu fail gagal tidak menghalang fail lain
        const baki = [...KEMBARA.halaman, ...KEMBARA.aset, ...KEMBARA.api];
        const ambil = async (u) => {
            for (let i = 0; i < 3; i++) {
                try {
                    return await c.add(new Request(u, { cache: 'reload', credentials: 'same-origin' }));
                } catch {
                    await new Promise((r) => setTimeout(r, 800 * (i + 1)));
                }
            }
        };
        await Promise.all(Array.from({ length: 2 }, async () => {
            while (baki.length) await ambil(baki.shift());
        }));
    })());
});

self.addEventListener('activate', (e) => {
    e.waitUntil((async () => {
        for (const k of await caches.keys()) if (k !== CACHE && k !== LAGU) await caches.delete(k);
        await self.clients.claim();
        for (const c of await self.clients.matchAll()) c.postMessage({ jenis: 'sedia', versi: KEMBARA.versi });
        // lagu (4.5 MB) dimuat turun selepas permainan sudah sedia offline, supaya tidak melambatkan
        const l = await caches.open(LAGU);
        if (!(await l.match(KEMBARA.lagu, { ignoreVary: true }))) await l.add(KEMBARA.lagu).catch(() => null);
    })());
});

self.addEventListener('message', (e) => {
    if (e.data === 'versi') e.source?.postMessage({ jenis: 'sedia', versi: KEMBARA.versi });
});

const TANPA_CACHE = ['/guru', '/sw.js', '/api/csrf', '/api/pemain', '/api/manuskrip/rekod'];

self.addEventListener('fetch', (e) => {
    const req = e.request;
    if (req.method !== 'GET') return;
    const url = new URL(req.url);
    if (url.origin !== location.origin) return;
    // Halaman guru tidak pernah disimpan; tanpa internet, papar penerangan dan bukan ralat pelayar
    if (req.mode === 'navigate' && /^\/guru(\/|$)/.test(url.pathname)) {
        return e.respondWith(fetch(req).catch(async () => (await caches.match('/luar-talian.html')) || Response.error()));
    }
    if (TANPA_CACHE.some((p) => url.pathname === p || url.pathname.startsWith(p + '/'))) return;
    if (url.pathname === KEMBARA.lagu) return e.respondWith(lagu(req));
    if (req.mode === 'navigate' || url.pathname.startsWith('/api/')) return e.respondWith(rangkaianDahulu(req, req.mode === 'navigate'));
    e.respondWith(cacheDahulu(req));
});

/** Halaman & data: cuba internet dahulu (data terkini), guna simpanan jika offline atau terlalu lambat. */
async function rangkaianDahulu(req, halaman) {
    const c = await caches.open(CACHE);
    const jaringan = fetch(req).then((res) => {
        if (res.ok) c.put(req, res.clone());
        return res;
    });
    jaringan.catch(() => {});
    try {
        const res = await Promise.race([
            jaringan,
            new Promise((_, gagal) => setTimeout(() => gagal(new Error('lambat')), 8000)),
        ]);
        if (res.status >= 500) throw new Error('pelayan'); // pelayan sedang bangun atau dikemas kini
        return res;
    } catch {
        const ada = await c.match(req, { ignoreSearch: halaman, ignoreVary: true });
        if (ada) return ada;
        // tiada simpanan: terus tunggu pelayan yang lambat, jangan tukar kepada halaman menu
        try {
            return await jaringan;
        } catch {}
        if (halaman) return (await c.match('/', { ignoreVary: true })) || Response.error();
        return new Response(JSON.stringify({ offline: true }), { status: 503, headers: { 'Content-Type': 'application/json' } });
    }
}

/** Aset bernama hash (JS, CSS, gambar): simpanan dahulu, internet jika tiada. */
async function cacheDahulu(req) {
    const c = await caches.open(CACHE);
    const ada = await c.match(req, { ignoreVary: true });
    if (ada) return ada;
    const res = await fetch(req).catch(async () => {
        await new Promise((r) => setTimeout(r, 1000)); // talian terputus seketika: cuba sekali lagi
        return fetch(req);
    });
    if (res.ok) c.put(req, res.clone());
    return res;
}

/** Lagu dari simpanan, termasuk permintaan julat bait (audio melompat ke kedudukan tertentu). */
async function lagu(req) {
    const c = await caches.open(LAGU);
    const ada = await c.match(KEMBARA.lagu, { ignoreVary: true });
    if (!ada) {
        const res = await fetch(req);
        if (res.status === 200) c.put(KEMBARA.lagu, res.clone());
        return res;
    }
    const julat = req.headers.get('range');
    if (!julat) return ada;
    const b = await ada.arrayBuffer();
    const m = /bytes=(\d*)-(\d*)/.exec(julat) || [];
    const mula = m[1] ? +m[1] : 0;
    const akhir = m[2] ? Math.min(+m[2], b.byteLength - 1) : b.byteLength - 1;
    return new Response(b.slice(mula, akhir + 1), {
        status: 206,
        headers: {
            'Content-Type': 'audio/mpeg',
            'Content-Range': `bytes ${mula}-${akhir}/${b.byteLength}`,
            'Content-Length': String(akhir - mula + 1),
            'Accept-Ranges': 'bytes',
        },
    });
}
