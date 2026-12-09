// Sambungan ke Laravel (data disimpan di Supabase). Jika gagal, permainan terus berjalan secara offline.
const csrf = () => document.querySelector('meta[name="csrf-token"]')?.content;

async function req(method, url, body) {
    const res = await fetch(url, {
        method,
        headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
            'X-CSRF-TOKEN': csrf(),
        },
        body: body ? JSON.stringify(body) : undefined,
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
}

function cache(key, data) {
    try {
        localStorage.setItem('kembara.cache.' + key, JSON.stringify(data));
    } catch {}
    return data;
}

function fromCache(key) {
    try {
        return JSON.parse(localStorage.getItem('kembara.cache.' + key));
    } catch {
        return null;
    }
}

export const api = {
    online: true,

    async config() {
        try {
            return cache('config', await req('GET', '/api/config'));
        } catch {
            this.online = false;
            return fromCache('config');
        }
    },

    async bank(slug) {
        try {
            return cache('bank.' + slug, await req('GET', '/api/tema/' + slug));
        } catch {
            this.online = false;
            return fromCache('bank.' + slug);
        }
    },

    async cipta(nama, watak, tema) {
        try {
            return (await req('POST', '/api/pemain', { nama, watak, tema })).token;
        } catch {
            return null;
        }
    },

    async simpan(token, kemajuan, syiling) {
        if (!token) return;
        try {
            await req('POST', `/api/pemain/${token}/kemajuan`, { kemajuan, syiling });
        } catch {}
    },

    async semak(payload) {
        try {
            const r = await req('POST', '/api/semak', payload);
            this.online = true;
            return r;
        } catch {
            this.online = false;
            return null;
        }
    },

    async semakanAkhir(payload) {
        try {
            return await req('POST', '/api/semakan-akhir', payload);
        } catch {
            return null;
        }
    },
};
