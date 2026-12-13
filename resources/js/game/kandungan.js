// Bank Kandungan KEMBARA: 3 tingkatan x 10 topik x 3 isi (90 perenggan model, enam ayat KE-M-B-A-R-A).
// Sumber: Bank_Kandungan_KEMBARA.docx. Fail JSON yang sama digunakan oleh pelayan (App\Support\BankKandungan).
import data from '../../../database/data/bank_kandungan.json';

export const TINGKATAN = ['T1', 'T2', 'T3'];
export const KOMPONEN = ['KE', 'M', 'B', 'A (Contoh)', 'R', 'A (Penegasan)'];

export function topikTingkatan(t) {
    return data[t] || [];
}

/** Cari isi mengikut ID (T1-01-I1). Pulangkan { tingkatan, topik, isi } atau null. */
/** Semua slug tema bank (untuk disimpan dalam peranti bagi mod offline). */
export const semuaTema = () => [...new Set(Object.values(data).flat().map((t) => t.tema))];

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

// Kata yang tidak sesuai dijadikan kata kunci (kata fungsi, penanda wacana dan kata umum)
const BUKAN_KUNCI = new Set(('antara manfaatnya termasuklah kebaikannya kesannya ialah adalah merupakan hal ini demikian kerana dikatakan '
    + 'dapat dilakukan dengan contoh yang berkaitan jelaslah bahawa aspek penting dalam konteks perkara perlu diberikan perhatian '
    + 'usaha menangani isu tersebut boleh akan lebih semakin menjadi untuk pada kepada oleh dari daripada bagi juga serta atau '
    + 'tetapi apabila jika sekiranya seperti iaitu setiap secara mereka kita mana para antara langkah diambil peranan dimainkan '
    + 'keluarga sebagai sangat amat telah sudah masih sentiasa tentang mengenai supaya agar dapat dilakukan termasuk '
    + 'baik waktu mengikut mendapat sendiri meminta memberi membuat menggunakan digunakan banyak pelbagai lain mencapai matlamat ').split(/\s+/).filter(Boolean));

// kata majmuk dikekalkan sebagai satu kata kunci
const MAJMUK = ['ibu bapa', 'tingkah laku', 'alam sekitar', 'kitar semula', 'telefon pintar', 'rakan sebaya', 'nilai murni', 'media sosial',
    'bahan bacaan', 'kata laluan', 'jalan raya', 'tenaga elektrik', 'air bersih', 'buah-buahan', 'sayur-sayuran', 'harga diri', 'masa lapang', 'gaya hidup'];
const kataBersih = (teks) => {
    let t = teks.toLowerCase().replace(/[^\p{L}\p{N}\s-]/gu, ' ');
    MAJMUK.forEach((m) => (t = t.replaceAll(m, m.replace(' ', '_'))));
    return t.split(/\s+/).filter((w) => w.length >= 4 && !BUKAN_KUNCI.has(w)).map((w) => w.replace('_', ' '));
};

/**
 * Kata kunci bagi satu komponen isi: diambil daripada ayat contoh komponen itu sendiri
 * (tanpa frasa penanda), kemudian ditambah daripada tajuk isi dan kata isi yang sama.
 * Dengan ini soalan setiap peti sepadan dengan isi dan langkah yang dipilih.
 */
export function kataKunciIsi(isi, i, bil = 4) {
    const frasa = isi.frasa?.[i] || [];
    const tanpaPenanda = frasa.length > 1 ? frasa.slice(1).join(' ') : isi.ayat[i] || '';
    const calon = [...kataBersih(tanpaPenanda), ...kataBersih(isi.tajuk), ...(isi.kata || []).filter((w) => w.length >= 4 && !BUKAN_KUNCI.has(w))];
    return [...new Set(calon)].slice(0, bil);
}
