// Sambungan ke Laravel (data disimpan di Supabase). Jika tiada internet, permainan terus berjalan (mod offline):
// semakan dibuat dalam peranti dan permintaan disimpan dalam baris gilir, kemudian dihantar apabila online semula.
import { minta, ditolak } from '../minta.js';

const KUNCI_ANTRIAN = 'kembara.antrian.v1';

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

const bacaAntrian = () => {
    try {
        return JSON.parse(localStorage.getItem(KUNCI_ANTRIAN)) || [];
    } catch {
        return [];
    }
};
const tulisAntrian = (a) => {
    try {
        localStorage.setItem(KUNCI_ANTRIAN, JSON.stringify(a));
    } catch {}
};
let menghantar = false;

export const api = {
    get online() {
        return navigator.onLine !== false;
    },

    async config() {
        try {
            return cache('config', await minta('GET', '/api/config'));
        } catch {
            return fromCache('config');
        }
    },

    adaBank(slug) {
        return !!localStorage.getItem('kembara.cache.bank.' + slug);
    },

    async bank(slug) {
        try {
            return cache('bank.' + slug, await minta('GET', '/api/tema/' + slug));
        } catch {
            return fromCache('bank.' + slug);
        }
    },

    /** Cipta (atau sahkan) rekod pemain dengan token yang dijana dalam peranti. Pulangkan token, atau null jika offline. */
    async cipta(nama, watak, tema, murid_id = null, kelas = null, token = null) {
        try {
            return (await minta('POST', '/api/pemain', { nama, watak, tema, murid_id, kelas, token })).token;
        } catch (e) {
            // nama telah dipadam guru daripada senarai: cipta sebagai tidak berdaftar
            if (murid_id && String(e.message).includes('422')) return this.cipta(nama, watak, tema, null, kelas, token);
            return null;
        }
    },

    /** Cari kemajuan terkini dengan nama + kelas. null jika tiada rekod atau tiada internet. */
    async cariSimpanan(nama, kelas, murid_id = null) {
        try {
            return await minta('POST', '/api/pemain/sambung', { nama, kelas, murid_id });
        } catch {
            return null;
        }
    },

    /** 'ok', 'hilang' (rekod pemain tiada di pelayan) atau 'gagal' (tiada internet). */
    async simpan(token, kemajuan, syiling) {
        if (!token) return 'gagal';
        try {
            await minta('POST', `/api/pemain/${token}/kemajuan`, { kemajuan, syiling });
            return 'ok';
        } catch (e) {
            return String(e.message).includes('404') ? 'hilang' : 'gagal';
        }
    },

    async semak(payload) {
        try {
            return await minta('POST', '/api/semak', payload);
        } catch (e) {
            if (!ditolak(e)) this.antri('/api/semak', payload);
            return null;
        }
    },

    async semakanAkhir(payload) {
        try {
            return await minta('POST', '/api/semakan-akhir', payload);
        } catch (e) {
            if (!ditolak(e)) this.antri('/api/semakan-akhir', payload);
            return null;
        }
    },

    /** Simpan permintaan untuk dihantar kemudian (jawapan direkod untuk guru apabila online). */
    antri(url, body) {
        const a = bacaAntrian();
        a.push({ url, body, cuba: 0 });
        tulisAntrian(a.slice(-200));
    },

    tertunda() {
        return bacaAntrian().length;
    },

    /** Hantar baris gilir mengikut urutan. Berhenti jika masih offline. */
    async hantarAntrian() {
        if (menghantar || !this.online) return;
        menghantar = true;
        try {
            // baca semula selepas setiap hantaran: item baharu mungkin ditambah semasa menunggu
            for (let item = bacaAntrian()[0]; item; item = bacaAntrian()[0]) {
                try {
                    await minta('POST', item.url, item.body);
                } catch (e) {
                    const cuba = (item.cuba || 0) + 1;
                    if (!ditolak(e) && cuba < 5) {
                        const a = bacaAntrian();
                        if (a[0]) a[0].cuba = cuba;
                        tulisAntrian(a);
                        break;
                    }
                }
                tulisAntrian(bacaAntrian().slice(1));
            }
        } finally {
            menghantar = false;
        }
    },
};
