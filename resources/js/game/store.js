// Kemajuan disimpan secara setempat (mod offline) dan disegerakkan ke pelayan jika ada sambungan.
const KEY = 'kembara.simpanan.v1';
const KEY_TETAPAN = 'kembara.tetapan.v1';

// Formula KEMBARA: enam langkah (KE-M-B-A-R-A)
export const BIL_MISI = 6;

const misiKosong = () => ({
    selesai: false,
    ayat: '',
    markah: null,
    cubaan: 0,
    kataKunci: false,
    frasa: false,
});

export function kosong() {
    return {
        nama: '',
        watak: 'pahlawan',
        tema: null,
        tingkatan: null, // T1 | T2 | T3 (Bank Kandungan)
        isiId: null, // contoh T1-01-I1
        rekodIsi: {}, // { 'T1-01-I1': { pertama, akhir } } markah 1 setiap komponen
        token: null,
        syiling: 0,
        misi: Array.from({ length: BIL_MISI }, misiKosong),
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
        // Simpanan versi lama (7 huruf) tidak sepadan dengan formula 6 langkah:
        // kekalkan nama, watak, tema dan syiling; misi dimulakan semula.
        if (state.data.misi?.length !== BIL_MISI) {
            state.data.misi = Array.from({ length: BIL_MISI }, misiKosong);
            state.data.manuskrip = null;
            state.data.akhir = null;
            state.data.syiling = Math.min(state.data.syiling || 0, BIL_MISI * 140);
            simpan();
        }
    } catch {
        state.data = kosong();
    }
    return state.data;
}

export function simpan() {
    state.data.dikemaskini = new Date().toISOString();
    localStorage.setItem(KEY, JSON.stringify(state.data));
}

/** Simpanan dalam peranti seperti yang tersimpan (bukan salinan dalam memori yang mungkin sedang diubah). */
export function mentah() {
    try {
        return JSON.parse(localStorage.getItem(KEY));
    } catch {
        return null;
    }
}

/** Gantikan simpanan semasa (contohnya kemajuan yang ditemui melalui Sambung). */
export function ganti(d) {
    state.data = { ...kosong(), ...d };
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
    localStorage.setItem(KEY_TETAPAN, JSON.stringify({ ...tetapan(), ...t })); // kekalkan tetapan lain (cth. kelantangan lagu)
}
