// Kemajuan disimpan secara setempat (mod offline) dan disegerakkan ke pelayan jika ada sambungan.
const KEY = 'kembara.simpanan.v1';
const KEY_TETAPAN = 'kembara.tetapan.v1';

export function kosong() {
    return {
        nama: '',
        watak: 'pahlawan',
        tema: null,
        token: null,
        syiling: 0,
        misi: Array.from({ length: 7 }, () => ({
            selesai: false,
            ayat: '',
            markah: null,
            cubaan: 0,
            kataKunci: false,
            frasa: false,
        })),
        manuskrip: null,
        akhir: null, // { markah, lulus, tarikh }
        dikemaskini: null,
    };
}

export const state = { data: kosong() };

export function ada() {
    try {
        const d = JSON.parse(localStorage.getItem(KEY));
        return !!(d && d.tema && d.nama);
    } catch {
        return false;
    }
}

export function muat() {
    try {
        const d = JSON.parse(localStorage.getItem(KEY));
        if (d) state.data = { ...kosong(), ...d };
    } catch {
        state.data = kosong();
    }
    return state.data;
}

export function simpan() {
    state.data.dikemaskini = new Date().toISOString();
    localStorage.setItem(KEY, JSON.stringify(state.data));
}

export function reset(keep = {}) {
    state.data = { ...kosong(), ...keep };
    simpan();
}

export function misiTerbuka(i) {
    return i === 0 || state.data.misi[i - 1].selesai;
}

export function bilSelesai() {
    return state.data.misi.filter((m) => m.selesai).length;
}

export function tetapan() {
    try {
        return { audio: true, muzik: true, volum: 0.6, ...JSON.parse(localStorage.getItem(KEY_TETAPAN)) };
    } catch {
        return { audio: true, muzik: true, volum: 0.6 };
    }
}

export function simpanTetapan(t) {
    localStorage.setItem(KEY_TETAPAN, JSON.stringify(t));
}
