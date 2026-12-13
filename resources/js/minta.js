// Permintaan JSON ke pelayan (dikongsi Game 1 dan Game 2).
// Halaman yang dibuka secara offline mungkin membawa token CSRF lama: jika ditolak (419), ambil token baharu dan cuba sekali lagi.
const meta = () => {
    let m = document.querySelector('meta[name="csrf-token"]');
    if (!m) {
        m = document.createElement('meta');
        m.name = 'csrf-token';
        document.head.appendChild(m);
    }
    return m;
};

async function tokenBaharu() {
    const r = await fetch('/api/csrf', { headers: { Accept: 'application/json' }, cache: 'no-store' });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    const { token } = await r.json();
    meta().content = token;
}

export async function minta(method, url, body, ulang = true) {
    const res = await fetch(url, {
        method,
        headers: { Accept: 'application/json', 'Content-Type': 'application/json', 'X-CSRF-TOKEN': meta().content || '' },
        body: body ? JSON.stringify(body) : undefined,
    });
    if (res.status === 419 && ulang) {
        await tokenBaharu();
        return minta(method, url, body, false);
    }
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
}

/** Ralat 4xx (selain 408/419/429) bermaksud data ditolak: jangan cuba hantar semula. */
export const ditolak = (e) => /HTTP 4\d\d/.test(String(e?.message)) && !/HTTP (408|419|429)/.test(String(e.message));

export const uuid = () => crypto.randomUUID?.() || 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
});
