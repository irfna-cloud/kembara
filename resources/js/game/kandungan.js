// Bank Kandungan KEMBARA: 3 tingkatan x 10 topik x 3 isi (90 perenggan model, enam ayat KE-M-B-A-R-A).
// Sumber: Bank_Kandungan_KEMBARA.docx. Fail JSON yang sama digunakan oleh pelayan (App\Support\BankKandungan).
import data from '../../../database/data/bank_kandungan.json';

export const TINGKATAN = ['T1', 'T2', 'T3'];
export const KOMPONEN = ['KE', 'M', 'B', 'A (Contoh)', 'R', 'A (Penegasan)'];

export function topikTingkatan(t) {
    return data[t] || [];
}

/** Cari isi mengikut ID (T1-01-I1). Pulangkan { tingkatan, topik, isi } atau null. */
export function cariIsi(id) {
    const m = /^(T[1-3])-\d{2}-I[1-3]$/.exec(id || '');
    if (!m) return null;
    for (const topik of data[m[1]] || []) {
        const isi = topik.isi.find((x) => x.id === id);
        if (isi) return { tingkatan: m[1], topik, isi };
    }
    return null;
}

/** Bank tema + isi yang dipilih: tajuk ikut subtopik, frasa susunan ikut ayat model, kata isi menjadi kata tema. */
export function terapIsi(bank, id) {
    const c = cariIsi(id);
    if (!bank || !c || c.topik.tema !== bank.slug) return bank;
    return {
        ...bank,
        tajuk: c.topik.subtopik,
        kata_tema: [...new Set([...(bank.kata_tema || []), ...c.isi.kata])],
        misi: bank.misi.map((m, i) => ({ ...m, frasa: c.isi.frasa[i] || m.frasa })),
        kandungan: { id: c.isi.id, tingkatan: c.tingkatan, topik: c.topik, isi: c.isi },
    };
}

export const labelTingkatan = (t) => 'Tingkatan ' + String(t).replace('T', '');
