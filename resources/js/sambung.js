// Sambung permainan dengan nama + kelas (dikongsi Game 1 dan Game 2).
// Kunci sama seperti pelayan (App\Support\KunciPemain): huruf kecil, ruang berganda dibuang.
export function kunciPemain(nama, kelas) {
    const n = String(nama ?? '').trim().replace(/\s+/g, ' ').toLowerCase();
    const k = String(kelas ?? '').trim().replace(/\s+/g, ' ').toLowerCase();
    return n && k ? `${n}|${k}`.slice(0, 120) : null;
}

// Simpanan pemain lain dalam peranti yang sama: disimpan berasingan supaya tidak hilang
// apabila murid lain bermain (contohnya peranti dikongsi dalam kelas, atau tiada internet).
const kunciSimpanan = (awalan, kunci) => `${awalan}.pemain.${kunci}`;

export function simpanPemainLain(awalan, d) {
    const k = d && kunciPemain(d.nama, d.kelas);
    if (!k) return;
    try {
        localStorage.setItem(kunciSimpanan(awalan, k), JSON.stringify(d));
    } catch {
        /* storan penuh: simpanan utama masih ada di pelayan jika pernah online */
    }
}

export function ambilPemainLain(awalan, kunci) {
    if (!kunci) return null;
    try {
        return JSON.parse(localStorage.getItem(kunciSimpanan(awalan, kunci)));
    } catch {
        return null;
    }
}

export function buangPemainLain(awalan, kunci) {
    try {
        localStorage.removeItem(kunciSimpanan(awalan, kunci));
    } catch {
        /* abaikan */
    }
}

/** Pilih simpanan yang paling baharu daripada beberapa calon { d, masa }. */
export function terbaharu(calon) {
    const masa = (c) => Date.parse(c.masa || c.d?.dikemaskini || 0) || 0;
    return calon.filter((c) => c && c.d).sort((a, b) => masa(b) - masa(a))[0] || null;
}
