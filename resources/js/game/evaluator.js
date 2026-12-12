// Semakan offline: salinan ringkas peraturan SentenceEvaluator.php, digunakan bila pelayan tidak dapat dihubungi.
const KATA_KERJA = ['ialah', 'adalah', 'merupakan', 'dapat', 'boleh', 'perlu', 'harus', 'mesti', 'ada', 'makan', 'minum', 'baca', 'tidur', 'pergi', 'datang', 'jadi', 'kena', 'suka', 'mahu', 'ingin', 'hendak', 'hendaklah', 'mampu', 'bantu', 'jaga', 'buat', 'guna', 'cari', 'lihat', 'tahu', 'faham', 'kekal', 'tinggal', 'pilih'];
const KATA_FUNGSI = ['dan', 'yang', 'di', 'ke', 'untuk', 'dengan', 'dalam', 'kita', 'ini', 'itu', 'akan', 'lebih', 'pada', 'kepada', 'oleh'];

const norm = (s) => s.toLowerCase().replace(/[^\p{L}\p{N}\s-]/gu, ' ').replace(/\s+/g, ' ').trim();
const has = (teks, f) => new RegExp('(^|\\s)' + f.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(\\s|$)', 'u').test(teks);

function petunjuk(cfg, bank, i, cubaan) {
    const m = cfg.misi[i];
    const p = [`Petunjuk 1: Langkah ${m.huruf} (${m.fungsi}) menjawab soalan "${m.soalan}" ${m.huraian}`];
    if (cubaan >= 2) p.push(`Petunjuk 2: Cuba mulakan dengan penanda seperti "${m.penanda.slice(0, 3).join('", "')}".`);
    if (cubaan >= 3) p.push(`Petunjuk 3: Ikut pola ini, kemudian tambah idea anda sendiri: "${bank.misi[i].frasa.join(' ')}"`);
    return p;
}

// salinan SentenceEvaluator::maknaNegatif
function maknaNegatif(m, w) {
    if (w.some((x) => m.syarat.includes(x))) return null;
    for (let i = 0; i < w.length; i++) {
        const dua = i + 1 < w.length ? `${w[i]} ${w[i + 1]}` : null;
        const neg = m.negatif.includes(w[i]) ? w[i] : dua && m.negatif.includes(dua) ? dua : null;
        if (neg && !w.slice(Math.max(0, i - 6), i).some((x) => m.pembatal.includes(x))) return neg;
        if (m.penafi.includes(w[i])) {
            const k = w.slice(i + 1, i + 3).find((x) => m.positif.includes(x));
            if (k) return `${w[i]} ${k}`;
        }
    }
    return null;
}

export function semakOffline(cfg, bank, i, ayatAsal, cubaan = 1) {
    const m = cfg.misi[i];
    const R = cfg.rubrik;
    const ayat = (ayatAsal || '').trim();
    const out = (status, markah, pecahan, isu, guru = false) => ({
        status, markah, pecahan, isu, perlu_semakan_guru: guru, offline: true,
        petunjuk: status === 'betul' ? [] : petunjuk(cfg, bank, i, cubaan),
    });
    if (!ayat) return out('salah', 0, {}, ['Ayat masih kosong. Tulis satu ayat lengkap.']);

    const teks = norm(ayat);
    const kata = teks.split(' ');
    const isu = [];

    const fungsi = m.penanda.some((p) => has(teks, p)) ? R.fungsi : 0;
    if (!fungsi) isu.push(`Fungsi ayat belum jelas. Langkah ${m.huruf} (${m.fungsi}) menjawab soalan "${m.soalan}" ${m.huraian}`);

    const jumpa = new Set();
    bank.kata_kunci.forEach((k) => has(teks, k.toLowerCase()) && jumpa.add(k));
    kata.forEach((w) => {
        const d = w.split('-')[0];
        bank.kata_tema.forEach((k) => {
            if (w === k || d === k || (k.length >= 5 && w.includes(k))) jumpa.add(k);
        });
    });
    const tema = jumpa.size >= 2 ? R.tema : jumpa.size === 1 ? 15 : 0;
    if (!tema) isu.push(`Ayat belum berkaitan dengan tema ${bank.nama}. Gunakan kata kunci tema.`);
    else if (tema < R.tema) isu.push('Tambahkan satu lagi kata kunci tema supaya isi lebih tepat.');

    let tb = R.tatabahasa;
    const h = ayat[0];
    if (h !== h.toUpperCase() || !/\p{L}/u.test(h)) { tb -= 5; isu.push('Mulakan ayat dengan huruf besar.'); }
    if (ayat === ayat.toUpperCase() && ayat.length > 3) { tb -= 5; isu.push('Jangan tulis semua perkataan dalam huruf besar.'); }
    if (/^(hal )?ini kerana\b/iu.test(ayat.trim())) { tb -= 5; isu.push('Penanda "Hal ini kerana" tidak gramatis. Gunakan "Hal ini disebabkan oleh", "Hal ini berpunca daripada" atau "Hal ini dikatakan demikian kerana".'); }
    for (let k = 1; k < kata.length; k++) {
        if (kata[k] === kata[k - 1] && !kata[k].includes('-')) {
            tb -= 5;
            isu.push(`Perkataan "${kata[k]}" berulang. Gunakan tanda sempang untuk kata ganda (contoh: buah-buahan).`);
            break;
        }
    }
    const kerja = kata.some((w) => KATA_KERJA.includes(w) || (w.length >= 5 && /^(me|mem|men|meng|meny|ber|be|di|ter|per)\p{L}{3,}/u.test(w)));
    if (!kerja) { tb -= 5; isu.push('Pastikan ayat mempunyai predikat yang jelas (contoh: kata kerja seperti "membekalkan" atau kata pemeri "ialah", "merupakan").'); }
    tb = Math.max(0, tb);

    const bil = kata.length;
    let kj = bil < 5 ? 0 : bil < 8 ? 5 : bil <= 35 ? R.kejelasan : 8;
    if (bil < 8) isu.push('Ayat terlalu pendek. Tulis sekurang-kurangnya 8 patah perkataan.');
    else if (bil > 35) isu.push('Ayat terlalu panjang. Pecahkan kepada ayat yang lebih ringkas.');
    const kira = {};
    kata.filter((w) => !KATA_FUNGSI.includes(w) && w.length > 2).forEach((w) => (kira[w] = (kira[w] || 0) + 1));
    if (Object.values(kira).some((n) => n > 3)) { kj = Math.max(0, kj - 5); isu.push('Terdapat perkataan yang diulang terlalu kerap.'); }

    let ej = R.ejaan;
    if (!/[.!?]$/u.test(ayat)) { ej -= 4; isu.push('Akhiri ayat dengan tanda noktah.'); }
    const salah = [...new Set(kata.filter((w) => cfg.ejaan_salah.includes(w)))];
    if (salah.length) { ej -= Math.min(6, 3 * salah.length); isu.push(`Gunakan ejaan baku, bukan singkatan: ${salah.join(', ')}.`); }
    if (/\banti[ -]buli/iu.test(ayat)) { ej -= 3; isu.push('Eja "antibuli" secara rapat (ejaan baku), bukan "anti-buli" atau "anti buli".'); }
    if (/ {2,}| [,.!?]|,(?=\S)/u.test(ayat)) { ej -= 2; isu.push('Semak jarak dan tanda baca (contoh: "Contohnya, ..." tanpa ruang sebelum koma).'); }
    ej = Math.max(0, ej);

    const pecahan = { fungsi, tema, tatabahasa: tb, kejelasan: kj, ejaan: ej };
    if (!fungsi && !tema && tb >= 15 && kj === R.kejelasan && ej >= 8) {
        return out('tidak_pasti', null, pecahan, [
            'Sistem tidak pasti tentang ayat ini. Ayat anda telah ditanda untuk semakan guru.',
            'Untuk membuka peti sekarang, cuba gunakan kata kunci tema dan penanda fungsi ayat.',
        ], true);
    }

    let markah = fungsi + tema + tb + kj + ej;
    if (norm(bank.misi[i].frasa.join(' ')) === teks) {
        markah = Math.min(markah, 70);
        isu.push('Ayat ini sama dengan frasa yang disusun. Bina ayat anda sendiri dengan menambah idea baharu.');
    }
    const rujukan = norm(bank.misi.map((x) => (x.frasa || []).join(' ')).join(' '));
    const konteks = cfg.makna?.konteks?.some((k) => has(rujukan, k) || rujukan.includes(' ' + k));
    const tanda = cfg.makna && rujukan && !konteks ? maknaNegatif(cfg.makna, kata) : null;
    if (tanda && !maknaNegatif(cfg.makna, rujukan.split(' '))) {
        pecahan.tema = 0;
        markah = Math.min(fungsi + tb + kj + ej, 45);
        isu.push(`Maksud ayat bertentangan dengan isi ("${tanda}"). Ayat perlu menyokong isi, bukan menyatakan kesan buruk atau perbuatan yang berlawanan.`);
    }
    const status = markah >= 80 && fungsi && tema ? 'betul' : markah >= 50 ? 'hampir' : 'salah';
    return out(status, markah, pecahan, isu);
}

export function semakanAkhirOffline(cfg, bank, ayat) {
    let berTema = 0;
    const isu = [];
    const hasil = cfg.misi.map((m, i) => {
        const r = semakOffline(cfg, bank, i, ayat[i] || '', 1);
        if ((r.pecahan.tema || 0) > 0) berTema++;
        if (r.status !== 'betul') isu.push(`Ayat ${m.huruf} (${m.fungsi}) perlu dibaiki.`);
        return { huruf: m.huruf, fungsi: m.fungsi, status: r.status, markah: r.markah, isu: r.isu };
    });
    if (berTema < cfg.misi.length - 2) isu.push('Kesinambungan idea lemah: kebanyakan ayat perlu merujuk tema yang sama.');
    const sah = hasil.map((h) => h.markah).filter((m) => m !== null);
    const markah = sah.length ? Math.round(sah.reduce((a, b) => a + b, 0) / sah.length) : 0;
    const lulus = isu.length === 0;
    return { lulus, markah, ayat: hasil, isu: lulus ? ['Tahniah! Perenggan anda lengkap dan bersambung dengan baik.'] : isu, offline: true };
}
