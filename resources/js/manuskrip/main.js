// KEMBARA Permainan 2: Balai Bahasa (Arena Susun Ayat) & Istana Manuskrip (Misi Pulihkan Manuskrip).
// Ikut papan cerita: tiga tahap setiap permainan, semak → kunci yang tepat → betulkan yang salah,
// skor pertama dan skor akhir diasingkan, pemasa (kecuali Tahap 3), Pasport KEMBARA.
import { S, muat, simpan, req, segerak, tarikStatus, uid, kait, kosong, mentah, ganti, hantarPelayan, cariPelayan } from './simpan.js';
import { kunciPemain, simpanPemainLain, ambilPemainLain, buangPemainLain, terbaharu } from '../sambung.js';
import { ditolak } from '../minta.js';
import { bunyi, kemaskini as kemaskiniAudio } from '../game/audio.js';
import { tetapan, simpanTetapan } from '../game/store.js';
import { muatMurid, htmlPilihMurid, sediaPilihMurid } from '../pilih-murid.js';

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const kocok = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const KOD = ['KE', 'M', 'B', 'A1', 'R', 'A2']; // A1 = Apa contoh, A2 = penegasan
const masaTeks = (s) => `${Math.floor(s / 60)} minit ${s % 60} saat`;
const jam = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
const kategori = (p) => (p >= 80 ? 'Menguasai' : p >= 50 ? 'Sederhana' : 'Perlu bimbingan');
const senaraiDan = (a) => (a.length > 1 ? a.slice(0, -1).join(', ') + ' dan ' + a.at(-1) : a[0] || '');
const kiraKata = (t) => (t.trim() ? t.trim().split(/\s+/).length : 0);

const WATAK = [
    { id: 'adi', nama: 'Adi', jenis: 'Wira' },
    { id: 'iskandar', nama: 'Iskandar', jenis: 'Wira' },
    { id: 'aisyah', nama: 'Aisyah', jenis: 'Srikandi' },
    { id: 'melati', nama: 'Melati', jenis: 'Srikandi' },
];

const TAHAP = {
    arena: [
        { nama: 'Pengembara Muda', akt: 'Padankan enam ayat dengan label KE, M, B, A, R, A.', masa: 480, set: 3, unit: 'set' },
        { nama: 'Pendekar Bahasa', akt: 'Susun enam ayat rawak tanpa label fungsi.', masa: 720, set: 3, unit: 'set' },
        { nama: 'Adiwira Bahasa', akt: 'Pilih enam daripada sepuluh kad dan susun. Empat kad ialah pengganggu.', masa: 0, set: 3, unit: 'set' },
    ],
    pulih: [
        { nama: 'Pemulih Manuskrip', akt: 'Bina satu ayat yang hilang dalam setiap manuskrip.', masa: 600, set: 3, unit: 'manuskrip' },
        { nama: 'Penulis Istana', akt: 'Bina tiga ayat yang hilang dalam setiap manuskrip.', masa: 1200, set: 2, unit: 'manuskrip' },
        { nama: 'Mahaguru Karangan', akt: 'Pilih satu tajuk dan bina enam ayat sendiri bagi setiap isi: tiga perenggan.', masa: 0, set: 3, unit: 'perenggan' },
    ],
};
const NAMA_GAME = { arena: 'Arena Susun Ayat', pulih: 'Misi Pulihkan Manuskrip' };
const LOKASI = { arena: 'Balai Bahasa', pulih: 'Istana Manuskrip' };

// Latihan tutorial (tanpa markah), daripada contoh papan cerita
const LATIHAN_ARENA = {
    tema: 'membaca', nama: 'Membaca', tajuk: 'Amalan Membaca',
    ayat: [
        'Amalan membaca dapat menambahkan ilmu pengetahuan.',
        'Hal ini demikian kerana buku mengandungi pelbagai maklumat.',
        'Murid boleh membaca pada waktu lapang.',
        'Sebagai contoh, murid boleh membaca buku ilmiah.',
        'Kesannya, pengetahuan murid semakin luas.',
        'Tegasnya, amalan membaca perlu dijadikan budaya.',
    ],
    pengganggu: ['Aktiviti bersukan menyihatkan badan.', 'Ibu bapa perlu mengawasi telefon anak.', 'Contohnya, kertas dan plastik diasingkan.', 'Kesannya, pencemaran dapat dikurangkan.'],
};
const LATIHAN_PULIH = {
    tema: 'pemakanan-sihat', nama: 'Pemakanan Sihat', tajuk: 'Manuskrip Pemakanan Seimbang',
    ayat: [
        'Amalan pemakanan seimbang menjamin kesihatan tubuh badan.',
        'Hal ini demikian kerana tubuh memerlukan pelbagai nutrien.',
        null,
        'Contohnya, kita boleh mengambil sayur, buah dan makanan berprotein.',
        'Kesannya, tubuh menjadi lebih sihat.',
        'Tegasnya, pemakanan seimbang perlu diamalkan.',
    ],
    hilang: [2],
};

let DATA = null; // tema + misi dari pelayan
let pemasa = null;
const apl = () => $('#apl');

// ---------------------------------------------------------------- umum
function tukar(html, kelas = '') {
    henti();
    apl().className = kelas;
    apl().innerHTML = html;
    window.scrollTo(0, 0);
    $$('[data-bunyi]').forEach((b) => b.addEventListener('click', () => bunyi.klik()));
}

function modal(html, lebar = false) {
    const m = $('#modal');
    m.innerHTML = `<div class="kotak-modal${lebar ? ' lebar' : ''}" role="dialog" aria-modal="true">${html}</div>`;
    m.hidden = false;
    $$('[data-tutup]', m).forEach((b) => (b.onclick = tutupModal));
    m.onclick = (e) => { if (e.target === m) tutupModal(); };
    return m;
}
const tutupModal = () => { $('#modal').hidden = true; $('#modal').innerHTML = ''; };

function sahkan(soalan, ya, teksYa = 'Ya') {
    modal(`<p class="soalan">${soalan}</p><div class="baris-butang"><button class="b" data-tutup>Batal</button><button class="b utama" id="ya">${teksYa}</button></div>`);
    $('#ya').onclick = () => { tutupModal(); ya(); };
}

let tTimer;
function toast(teks, jenis = '') {
    let t = $('#toast');
    if (!t) { t = document.createElement('div'); t.id = 'toast'; document.body.appendChild(t); }
    t.className = 'tunjuk ' + jenis;
    t.textContent = teks;
    clearTimeout(tTimer);
    tTimer = setTimeout(() => (t.className = ''), 3200);
}

function tokGuru(teks, emosi = 'senyum') {
    const gambar = ['senyum', 'gembira', 'fikir', 'semangat'].includes(emosi) ? emosi : 'senyum';
    return `<div class="tok-guru ${emosi}">
        <img src="/images/tok-guru/${gambar}.webp" alt="Tok Guru" width="64" height="64">
        <div class="buih"><b>Tok Guru</b><span>${teks}</span></div>
    </div>`;
}

function kemasSegerak() {
    const n = S.d.rekod.filter((r) => !r.segerak).length;
    const el = $('#segerak');
    el.hidden = n === 0;
    el.textContent = n ? `${n} rekod belum disegerakkan · mencuba semula…` : '';
}

function bunyiAktif() { return tetapan().audio; }
function togolBunyi() {
    const t = tetapan();
    const baru = !t.audio;
    simpanTetapan({ ...t, audio: baru, muzik: baru });
    kemaskiniAudio();
    $$('[data-bunyi-togol]').forEach((b) => (b.textContent = baru ? 'Bunyi: Hidup' : 'Bunyi: Mati'));
}

// ---------------------------------------------------------------- skrin utama
function utama() {
    tukar(`
        <div class="layar-utama">
            <div class="logo"><p class="kecil">Permainan 2</p><h1>KEMBARA</h1><p class="sub">Balai Bahasa &amp; Istana Manuskrip</p></div>
            <div class="wira">${WATAK.filter((w) => w.id === 'adi' || w.id === 'aisyah').map((w) => `<img src="/images/watak/sprite/${w.id}-depan.webp" alt="${w.jenis}">`).join('')}</div>
            <div class="menu">
                <button class="b utama" data-bunyi id="m-mula">Mula</button>
                <button class="b" data-bunyi id="m-sambung">Sambung</button>
                <button class="b" data-bunyi id="m-cara">Cara Bermain</button>
                <a class="b" href="/panduan" target="_blank" rel="noopener">Buku Panduan</a>
                <button class="b" data-bunyi id="m-nota">Nota KEMBARA</button>
                <button class="b" data-bunyi id="m-pasport" ${S.d.nama ? '' : 'disabled'}>Pasport</button>
                <button class="b" id="m-bunyi" data-bunyi-togol>${bunyiAktif() ? 'Bunyi: Hidup' : 'Bunyi: Mati'}</button>
                <a class="b" href="/guru">Mod Guru</a>
                <a class="b" href="/">Pilih Permainan Lain</a>
            </div>
            <p class="kredit">Papan cerita KEMBARA · murid Tingkatan 1–3</p>
        </div>`, 'skrin-utama');
    $('#m-mula').onclick = () => { bunyi.mula(); kemaskiniAudio(); daftar(); };
    $('#m-sambung').onclick = () => { bunyi.mula(); kemaskiniAudio(); skrinSambung(); };
    $('#m-cara').onclick = modalCara;
    $('#m-nota').onclick = modalNota;
    $('#m-pasport').onclick = pasport;
    $('#m-bunyi').onclick = togolBunyi;
}

function modalCara() {
    modal(`<h2>Cara Bermain</h2>
        <ol class="senarai">
            <li><b>Balai Bahasa: Arena Susun Ayat.</b> Pilih kad ayat, kemudian tekan ruang untuk meletakkannya (atau seret kad). Tekan <i>Hantar Jawapan</i>.</li>
            <li><b>Istana Manuskrip: Misi Pulihkan Manuskrip.</b> Baca perenggan, bina ayat yang hilang, tekan <i>Hantar Ayat</i>.</li>
            <li>Setiap jawapan dihantar <b>sekali sahaja</b>. Jawapan terus direkod dan kamu ke soalan seterusnya. Betul diberi markah, salah 0 markah.</li>
            <li>Markah dan jawapan betul dipaparkan di skrin <b>Keputusan</b> pada akhir setiap tahap (tekan <i>Lihat Kesalahan</i>).</li>
            <li>Tahap seterusnya dibuka selepas semua set diselesaikan. Tahap 3 tiada had masa.</li>
            <li><i>Petunjuk</i> menerangkan fungsi ayat, bukan jawapan. Bilangan petunjuk direkodkan.</li>
        </ol>
        <p class="kecil">Panduan penuh bergambar: <a href="/panduan" target="_blank" rel="noopener">Buku Panduan KEMBARA</a>.</p>
        <div class="baris-butang"><button class="b utama" data-tutup>Faham</button></div>`, true);
}

function modalNota() {
    const misi = DATA?.misi || [];
    modal(`<h2>Nota: Formula KEMBARA</h2>
        <table class="nota"><tr><th>Kod</th><th>Fungsi</th><th>Soalan</th><th>Penanda</th></tr>
        ${misi.map((m) => `<tr><td><b>${esc(m.huruf)}</b></td><td>${esc(m.fungsi)}</td><td>${esc(m.soalan)}</td><td>${m.penanda.map(esc).join(', ')}</td></tr>`).join('')}
        </table>
        <div class="baris-butang"><button class="b utama" data-tutup>Tutup</button></div>`, true);
}

// ---------------------------------------------------------------- daftar + watak
async function daftar() {
    tukar(`<div class="panel"><p>Memuatkan senarai murid…</p></div>`, 'skrin-panel');
    const senarai = await muatMurid();
    tukar(`
        <div class="panel">
            ${tokGuru('Selamat datang ke Istana Manuskrip! Siapakah nama kamu?')}
            ${htmlPilihMurid(senarai, { muridId: S.d.murid_id, nama: S.d.nama, kelas: S.d.kelas || '', placeholder: 'Contoh: Aisyah binti Ali' })}
            <h2>Pilih watak</h2>
            <div class="grid-watak">
                ${WATAK.map((w) => `<button class="watak ${S.d.watak === w.id ? 'aktif' : ''}" data-w="${w.id}"><img src="/images/watak/sprite/${w.id}-depan.webp" alt=""><b>${w.nama}</b><span>${w.jenis}</span></button>`).join('')}
            </div>
            <div class="baris-butang"><button class="b" data-bunyi id="kembali">Kembali</button><button class="b utama" data-bunyi id="seterusnya">Seterusnya</button></div>
        </div>`, 'skrin-panel');
    $$('.watak').forEach((b) => (b.onclick = () => { S.d.watak = b.dataset.w; $$('.watak').forEach((x) => x.classList.toggle('aktif', x === b)); }));
    const bacaNama = sediaPilihMurid(senarai, { muridId: S.d.murid_id });
    $('#kembali').onclick = utama;
    $('#seterusnya').onclick = async (e) => {
        const r = bacaNama();
        if (r.ralat) return toast(r.ralat, 'amaran');
        const watak = S.d.watak;
        const k = kunciPemain(r.nama, r.kelas);
        // murid lain di peranti ini: simpan kemajuan murid sebelumnya, kemudian cari rekod murid ini
        if (S.d.nama && kunciPemain(S.d.nama, S.d.kelas) !== k) {
            e.currentTarget.disabled = true;
            e.currentTarget.textContent = 'Menyemak rekod…';
            await tukarPemain(r, k);
        }
        S.d.nama = r.nama;
        S.d.murid_id = r.murid_id;
        S.d.kelas = r.kelas || null;
        S.d.watak = watak;
        simpan();
        peta();
    };
}

const AWALAN = 'kembara.manuskrip';

/** Tukar ke murid lain: simpan murid semasa, kemudian muat rekod murid baharu (peranti atau pelayan) jika ada. */
async function tukarPemain(r, k) {
    const lama = mentah();
    if (lama?.nama) {
        await segerak(kemasSegerak);
        await hantarPelayan();
        simpanPemainLain(AWALAN, mentah() || lama);
    }
    const calon = [];
    const lain = ambilPemainLain(AWALAN, k);
    if (lain) calon.push({ d: lain });
    const pelayan = navigator.onLine !== false ? await cariPelayan(r.nama, r.kelas, r.murid_id) : null;
    if (pelayan?.data) calon.push({ d: pelayan.data, masa: pelayan.data.dikemaskini || pelayan.dikemaskini });
    const pilih = terbaharu(calon);
    if (pilih) {
        ganti(pilih.d);
        toast('Rekod kamu dijumpai. Kemajuan disambung.');
    } else {
        ganti({ ...kosong(), nama: r.nama, kelas: r.kelas || null, murid_id: r.murid_id ?? null });
    }
    buangPemainLain(AWALAN, k);
    return !!pilih;
}

// Sambung Permainan: murid masukkan semula nama dan kelas; permainan disambung dari bahagian terakhir
async function skrinSambung() {
    tukar(`<div class="panel"><p>Memuatkan senarai murid…</p></div>`, 'skrin-panel');
    const senarai = await muatMurid();
    const semasa = S.d.nama ? S.d : null;
    tukar(`
        <div class="panel">
            ${tokGuru('Selamat kembali! Masukkan nama dan kelas yang kamu daftarkan untuk menyambung permainan.')}
            <h2>Sambung Permainan</h2>
            ${htmlPilihMurid(senarai, { muridId: semasa?.murid_id ?? null, nama: semasa?.nama || '', kelas: semasa?.kelas || '', placeholder: 'Contoh: Aisyah binti Ali' })}
            <p class="t-merah" id="ralat-sambung" role="alert"></p>
            <div class="baris-butang"><button class="b" data-bunyi id="kembali">Kembali</button><button class="b utama" data-bunyi id="sambung-cari">Sambung</button></div>
        </div>`, 'skrin-panel');
    const bacaNama = sediaPilihMurid(senarai, { muridId: semasa?.murid_id ?? null });
    $('#kembali').onclick = utama;
    $('#sambung-cari').onclick = async (e) => {
        const btn = e.currentTarget;
        const r = bacaNama();
        if (r.ralat) return toast(r.ralat, 'amaran');
        const k = kunciPemain(r.nama, r.kelas);
        btn.disabled = true;
        btn.textContent = 'Mencari rekod…';
        $('#ralat-sambung').textContent = '';
        const sama = semasa && kunciPemain(semasa.nama, semasa.kelas) === k;
        let ada = sama;
        if (sama) {
            // peranti yang sama: semak juga jika ada kemajuan lebih baharu dari peranti lain
            const pelayan = navigator.onLine !== false ? await cariPelayan(r.nama, r.kelas, r.murid_id) : null;
            const pilih = terbaharu([{ d: mentah() || S.d, sini: true }, pelayan?.data && { d: pelayan.data, masa: pelayan.data.dikemaskini || pelayan.dikemaskini }]);
            if (pilih && !pilih.sini) ganti(pilih.d);
        } else {
            ada = await tukarPemain(r, k);
        }
        if (!ada) {
            // tiada rekod: jangan cipta murid baharu dari skrin Sambung
            ganti(semasa || kosong());
            btn.disabled = false;
            btn.textContent = 'Sambung';
            $('#ralat-sambung').textContent = navigator.onLine !== false
                ? 'Rekod tidak dijumpai untuk nama dan kelas ini. Semak ejaan, atau tekan Kembali dan pilih Mula.'
                : 'Tiada rekod dalam peranti ini untuk nama dan kelas ini. Sambung ke internet untuk mencari rekod kamu di pelayan.';
            return;
        }
        simpan();
        if (S.d.sesi) sambungSesi();
        else { peta(); toast(`Selamat kembali, ${S.d.nama}! Permainan disambung.`); }
    };
}

// ---------------------------------------------------------------- peta + tahap
function terbaik(g, t) {
    const r = S.d.rekod.filter((x) => x.permainan === g && x.tahap === t);
    if (!r.length) return null;
    return r.reduce((a, b) => (b.skor_akhir / b.maks > a.skor_akhir / a.maks ? b : a));
}

function peta() {
    // pemain lama yang mendaftar sebelum medan Kelas wujud: minta kelas dahulu
    if (!S.d.murid_id && !S.d.kelas) return daftar();
    const kad = (g, img) => `
        <section class="bangunan" style="--gambar:url('/images/lokasi/${img}.jpg')">
            <header><span class="lok">${LOKASI[g]}</span><h2>${NAMA_GAME[g]}</h2></header>
            <div class="senarai-tahap">
                ${TAHAP[g].map((t, i) => {
                    const n = i + 1, buka = n <= S.d.buka[g], r = terbaik(g, n);
                    const st = !buka ? '🔒 Berkunci' : r ? (r.luar ? '📶 Menunggu internet' : r.status === 'menunggu' ? '⏳ Menunggu semakan guru' : `✔ ${Math.round((r.skor_akhir / r.maks) * 100)}%`) : 'Belum dimain';
                    return `<button class="tahap ${buka ? '' : 'kunci'} ${r ? 'siap' : ''}" data-g="${g}" data-t="${n}" ${buka ? '' : 'disabled'}><b>Tahap ${n}</b><span>${t.nama}</span><em>${st}</em></button>`;
                }).join('')}
            </div>
        </section>`;
    tukar(`
        <div class="atas"><button class="b kecil" data-bunyi id="ke-utama">← Menu</button><span>${esc(S.d.nama)} <button class="b kecil" data-bunyi id="tukar-nama">Tukar nama</button></span><button class="b kecil" data-bunyi id="ke-pasport">Pasport</button></div>
        ${tokGuru(`Hai ${esc(S.d.nama)}! Pilih permainan. Mulakan dengan Tahap 1; tahap seterusnya akan terbuka selepas semua set diselesaikan.`)}
        <div class="peta">${kad('arena', 'balai')}${kad('pulih', 'singgahsana')}</div>`, 'skrin-peta');
    $('#ke-utama').onclick = utama;
    $('#tukar-nama').onclick = daftar;
    $('#ke-pasport').onclick = pasport;
    $$('.tahap[data-g]').forEach((b) => (b.onclick = () => skrinTahap(b.dataset.g, +b.dataset.t)));
}

function skrinTahap(g, n) {
    const t = TAHAP[g][n - 1], r = terbaik(g, n);
    tukar(`
        <div class="panel">
            <p class="kecil">${LOKASI[g]} · ${NAMA_GAME[g]}</p>
            <h2>Tahap ${n}: ${t.nama}</h2>
            ${tokGuru(t.akt)}
            <div class="info-tahap">
                <div><b>${t.masa ? t.masa / 60 + ' minit' : 'Tiada had'}</b><span>Masa</span></div>
                <div><b>${g === 'pulih' && n === 3 ? '1 tajuk × 3 isi' : `${t.set} ${t.unit}`}</b><span>Bilangan</span></div>
                <div><b>${r ? Math.round((r.skor_akhir / r.maks) * 100) + '%' : '—'}</b><span>Rekod terbaik</span></div>
            </div>
            <div class="baris-butang">
                <button class="b" data-bunyi id="kembali">Kembali</button>
                <button class="b" data-bunyi id="tutorial">Tutorial</button>
                <button class="b utama" data-bunyi id="mula">Mula</button>
            </div>
        </div>`, 'skrin-panel');
    $('#kembali').onclick = peta;
    $('#tutorial').onclick = () => mulaTahap(g, n, true);
    $('#mula').onclick = () => {
        const lama = S.d.sesi;
        if (!lama) return mulaTahap(g, n, false);
        const ket = `${NAMA_GAME[lama.permainan]} Tahap ${lama.tahap}, ${lama.permainan === 'pulih' && lama.tahap === 3 ? 'isi' : 'set'} ${lama.i + 1}/${lama.set.length}`;
        modal(`<p class="soalan">Kamu masih ada satu permainan yang disimpan separuh jalan: <b>${ket}</b>.</p>
            <p>Keputusan tahap yang sudah tamat <b>tidak terjejas</b>. Pilih <i>Sambung</i> untuk menghabiskan permainan itu, atau <i>Mula baharu</i> untuk membuangnya dan bermain tahap ini.</p>
            <div class="baris-butang"><button class="b" data-tutup>Batal</button><button class="b" id="sambung-lama">Sambung</button><button class="b utama" id="mula-baharu">Mula baharu</button></div>`);
        $('#sambung-lama').onclick = () => { tutupModal(); sambungSesi(); };
        $('#mula-baharu').onclick = () => { tutupModal(); lama.tamat = true; S.d.sesi = null; simpan(); mulaTahap(g, n, false); };
    };
}

// ---------------------------------------------------------------- bina sesi
function setArena(t, n) {
    const kad = t.ayat.map((teks, i) => ({ id: 'k' + i, teks, betul: i }));
    if (n === 3) (t.pengganggu || []).forEach((teks, i) => kad.push({ id: 'g' + i, teks, betul: -1 }));
    let k = kocok(kad);
    const s = { tajuk: t.tajuk, nama: t.nama, kad: k, kunci: Array(6).fill(false), tanda: Array(6).fill(null), pertama: null, pertamaBetul: null, pengganggu: null, selesai: false };
    if (n === 2) {
        while (k.every((x, i) => x.betul === i)) k = kocok(kad);
        s.kad = k;
        s.susunan = k.map((x) => x.id);
    } else s.slot = Array(6).fill(null);
    return s;
}

function setPulih(t, isi = null) {
    return {
        tajuk: t.tajuk, nama: t.nama, tema: t.tema, isi,
        ayat: t.ayat.map((teks, i) => (teks !== null ? { diberi: true, teks } : { diberi: false, teks: '', status: null, jumlah: null, markah: null, isu: [], pertama: undefined, isuPertama: null, cubaan: 0, petunjuk: false, urutan: i })),
        selesai: false,
    };
}

async function mulaTahap(g, n, latihan) {
    const t = TAHAP[g][n - 1];
    let set;
    if (latihan) {
        set = g === 'arena' ? [setArena(LATIHAN_ARENA, n)] : [setPulih(LATIHAN_PULIH)];
    } else if (g === 'pulih' && n === 3) {
        return pilihTajuk();
    } else {
        tukar(`<div class="panel"><p>Menyediakan ${t.unit}…</p></div>`, 'skrin-panel');
        try {
            const d = await ambilSet(g, n);
            set = d.set.map((x) => (g === 'arena' ? setArena(x, n) : setPulih(x)));
        } catch {
            modal(`<p class="soalan">Tahap ini belum disimpan dalam peranti dan tiada internet. Sambung internet dan buka Istana Manuskrip sekali; selepas itu tahap ini boleh dimainkan offline.</p><div class="baris-butang"><button class="b utama" data-tutup>OK</button></div>`);
            return skrinTahap(g, n);
        }
    }
    const sesi = { kid: uid(), permainan: g, tahap: n, latihan, set, i: 0, masaBaki: latihan ? null : t.masa || null, saat: 0, tamatMasa: false, percubaan: 0, bantuan: 0, mula: Date.now() };
    if (!latihan) { S.d.sesi = sesi; simpan(); } // sesi baharu menggantikan sesi lama
    main(sesi);
}

function pilihTajuk() {
    tukar(`
        <div class="panel">
            <h2>Tahap 3: Mahaguru Karangan</h2>
            ${tokGuru('Pilih satu tajuk. Kamu akan menerima tiga isi utama. Bina enam ayat KEMBARA bagi setiap isi.', 'fikir')}
            <div class="grid-tajuk">${DATA.tema.map((t) => `<button class="tajuk" data-t="${t.slug}"><b>${esc(t.tajuk)}</b><span>${t.isi.map(esc).join(' · ')}</span></button>`).join('')}</div>
            <div class="baris-butang"><button class="b" data-bunyi id="kembali">Kembali</button></div>
        </div>`, 'skrin-panel');
    $('#kembali').onclick = () => skrinTahap('pulih', 3);
    $$('.tajuk').forEach((b) => (b.onclick = () => {
        const t = DATA.tema.find((x) => x.slug === b.dataset.t);
        const set = t.isi.map((isi) => setPulih({ tema: t.slug, nama: t.nama, tajuk: t.tajuk, ayat: Array(6).fill(null) }, isi));
        const sesi = { kid: uid(), permainan: 'pulih', tahap: 3, latihan: false, set, i: 0, masaBaki: null, saat: 0, tamatMasa: false, percubaan: 0, bantuan: 0, mula: Date.now() };
        S.d.sesi = sesi;
        simpan();
        main(sesi);
    }));
}

function sambungSesi() {
    const s = S.d.sesi;
    if (!s) return utama();
    main(s);
    toast('Permainan disambung: jawapan, masa dan set terakhir dipulihkan.');
}

// ---------------------------------------------------------------- pemasa
function henti() { clearInterval(pemasa); pemasa = null; }

function mulaPemasa(sesi, kemasJam, bilaTamat) {
    henti();
    pemasa = setInterval(() => {
        if (sesi.jeda || document.hidden) return;
        sesi.saat++;
        if (sesi.masaBaki !== null && !sesi.tamatMasa) {
            sesi.masaBaki--;
            if (sesi.masaBaki === 60) { toast('Baki masa 60 saat!', 'amaran'); bunyi.salah(); }
            if (sesi.masaBaki === 15) { toast('Baki masa 15 saat!', 'amaran'); bunyi.salah(); }
            if (sesi.masaBaki <= 0) { sesi.masaBaki = 0; sesi.tamatMasa = true; bilaTamat(); }
        }
        if (sesi.saat % 5 === 0) simpanSesi(sesi);
        kemasJam();
    }, 1000);
}

function simpanSesi(sesi) {
    // sesi yang sudah tamat (atau sesi lain yang telah menggantikannya) tidak boleh ditulis semula:
    // dahulu simpanan automatik selepas Seterusnya memulihkan sesi lama dan memaparkan amaran "belum selesai"
    if (sesi.latihan || sesi.tamat) return;
    if (S.d.sesi && S.d.sesi.kid !== sesi.kid) return;
    S.d.sesi = sesi;
    simpan();
}

// ---------------------------------------------------------------- aktiviti (bingkai bersama)
let sesiKini = null;

// Butang Home (talian.js): simpan sekarang (termasuk sesi yang sedang dimainkan) sebelum keluar
window.KembaraSimpan = async () => {
    if (!S.d.nama) return;
    if (sesiKini && !sesiKini.tamat && !sesiKini.latihan && S.d.sesi?.kid === sesiKini.kid) S.d.sesi = sesiKini;
    simpan();
    await Promise.all([segerak(kemasSegerak), hantarPelayan()]);
};

function main(sesi) {
    sesiKini = sesi;
    const g = sesi.permainan, n = sesi.tahap, t = TAHAP[g][n - 1], set = sesi.set[sesi.i];
    const bil = sesi.set.length;
    const labelSet = g === 'pulih' && n === 3 ? `Isi ${sesi.i + 1}/${bil}` : `Set ${sesi.i + 1}/${bil}`;
    const siap = sesi.set.filter((x) => x.selesai).length;
    tukar(`
        <div class="bar-atas">
            <div><b>${esc(S.d.nama)}</b><span>${NAMA_GAME[g]} · Tahap ${n}${sesi.latihan ? ' · LATIHAN (tanpa markah)' : ''}</span></div>
            <div class="set">${labelSet}</div>
            <div class="jam" id="jam"></div>
            <div class="kemajuan"><i style="width:${(siap / bil) * 100}%"></i></div>
            <div class="alat">
                <button class="b kecil" data-bunyi id="nota">Nota</button>
                ${sesi.masaBaki !== null || !sesi.latihan ? '<button class="b kecil" data-bunyi id="jeda">Jeda</button>' : ''}
                <button class="b kecil" id="bunyi" data-bunyi-togol>${bunyiAktif() ? 'Bunyi: Hidup' : 'Bunyi: Mati'}</button>
                <button class="b kecil" data-bunyi id="keluar">${sesi.latihan ? 'Tamat Latihan' : 'Simpan dan Keluar'}</button>
            </div>
        </div>
        <div id="aktiviti"></div>
        <div id="jeda-tirai" hidden><div><h2>Dijeda</h2><p>Soalan disembunyikan. Pemasa berhenti.</p><button class="b utama" id="sambung-jeda">Sambung</button></div></div>`, 'skrin-aktiviti');

    const kemasJam = () => {
        const el = $('#jam');
        if (!el) return;
        if (sesi.masaBaki !== null && !sesi.tamatMasa) {
            el.textContent = '⏱ ' + jam(sesi.masaBaki);
            el.classList.toggle('amaran', sesi.masaBaki <= 60);
        } else {
            el.textContent = (sesi.tamatMasa ? 'Masa tamat · ' : '⏱ ') + jam(sesi.saat);
            el.classList.toggle('amaran', false);
        }
    };
    kemasJam();
    $('#nota').onclick = () => { if (!sesi.latihan) sesi.bantuan++; modalNota(); };
    $('#bunyi').onclick = togolBunyi;
    $('#jeda')?.addEventListener('click', () => { sesi.jeda = true; $('#jeda-tirai').hidden = false; $('#aktiviti').hidden = true; });
    $('#sambung-jeda').onclick = () => { sesi.jeda = false; $('#jeda-tirai').hidden = true; $('#aktiviti').hidden = false; };
    $('#keluar').onclick = () => {
        if (sesi.latihan) return skrinTahap(g, n);
        sahkan('Simpan dan keluar? Kamu boleh menyambung dari menu utama (butang Sambung).', () => { simpanSesi(sesi); peta(); }, 'Simpan dan Keluar');
    };

    const bilaTamat = () => {
        bunyi.salah();
        modal(`<h2>Masa tamat</h2><p>Jawapan semasa dan skor asal telah disimpan. Kamu boleh meneruskan pembetulan tanpa had masa.</p><div class="baris-butang"><button class="b utama" data-tutup>Teruskan</button></div>`);
        // set semasa yang belum disemak: rekod skor asal daripada jawapan semasa
        if (g === 'arena' && set.pertama === null) semakArena(sesi, true);
        if (g === 'pulih') for (const a of set.ayat) if (!a.diberi && a.pertama === undefined) a.pertama = 0;
        simpanSesi(sesi);
        kemasJam();
    };
    if (sesi.masaBaki !== null || !sesi.latihan) mulaPemasa(sesi, kemasJam, bilaTamat);

    const seterusnya = () => {
        bunyi.betul();
        if (sesi.i < bil - 1) { sesi.i++; simpanSesi(sesi); main(sesi); }
        else tamatTahap(sesi);
    };
    if (g === 'arena') lukisArena(sesi, seterusnya);
    else lukisPulih(sesi, seterusnya);
}

// ---------------------------------------------------------------- Arena Susun Ayat
let pilihan = null; // id kad dipilih

function petunjukFungsi(j) {
    const m = DATA.misi[j];
    return `Ruang ${m.huruf} (${m.fungsi}) menjawab "${m.soalan}" Cari penanda seperti: ${m.penanda.slice(0, 3).join(', ')}.`;
}

function lukisArena(sesi, seterusnya) {
    const n = sesi.tahap, s = sesi.set[sesi.i];
    const kadId = (id) => s.kad.find((k) => k.id === id);
    const huruf = DATA.misi.map((m) => m.huruf);
    const tandaKelas = (j) => (s.kunci[j] ? 'betul' : s.tanda[j] ? 'salah' : '');
    const label = (j) => (n === 1 || s.selesai || s.lihatStruktur ? `<span class="label">${huruf[j]}</span>` : `<span class="label nombor">${j + 1}</span>`);
    const sebab = (j) => {
        const tk = s.tanda[j];
        if (!tk || s.kunci[j]) return '';
        const teks = tk === 'tidak-relevan' ? 'Kad ini tidak berkaitan dengan isi perenggan.'
            : tk === 'salah-tempat' ? 'Kad ini berkaitan tetapi tersalah kedudukan.'
            : tk === 'kosong' ? 'Ruang ini tidak diisi.'
            : n === 1 ? 'Kad ini bukan fungsi ' + huruf[j] + '.' : 'Kad ini tersalah kedudukan.';
        const jawapanBetul = s.kad.find((k) => k.betul === j)?.teks;
        return `<small class="sebab">✘ ${teks} (0 markah)${jawapanBetul ? `<br>Jawapan betul: <b>${esc(jawapanBetul)}</b>` : ''}</small>`;
    };
    const kadHtml = (k, extra = '') => `<button class="kad ${pilihan === k.id ? 'pilih' : ''} ${extra}" draggable="true" data-k="${k.id}">${esc(k.teks)}</button>`;
    const semuaDiisi = n === 2 || s.slot.every((x) => x);
    const pernahSemak = s.pertama !== null;

    let tengah;
    if (n === 2) {
        tengah = `<ol class="susun ${s.selesai ? 'bercahaya' : ''}">${s.susunan.map((id, j) => `
            <li class="ruang ${tandaKelas(j)}" data-r="${j}">${label(j)}
                <div class="isi">${kadHtml(kadId(id), s.kunci[j] ? 'terkunci' : '')}${sebab(j)}</div>
                <div class="anak-panah">${s.kunci[j] ? '<span class="kunci-ikon">🔒</span>' : s.selesai ? '' : `<button class="ap" data-naik="${j}" aria-label="Naik">▲</button><button class="ap" data-turun="${j}" aria-label="Turun">▼</button>`}</div>
            </li>`).join('')}</ol>`;
    } else {
        const guna = new Set(s.slot.filter(Boolean));
        const kolam = s.kad.filter((k) => !guna.has(k.id));
        tengah = `<div class="arena">
            <div class="kolam"><h3>Kad ayat${n === 3 ? ' (pilih 6 daripada 10)' : ''}</h3>${kolam.map((k) => kadHtml(k)).join('') || '<p class="kosong">Semua kad telah diletakkan.</p>'}</div>
            <ol class="ruang-senarai ${s.selesai ? 'bercahaya' : ''}">${s.slot.map((id, j) => `
                <li class="ruang ${tandaKelas(j)} ${id ? '' : 'kosong'}" data-r="${j}" tabindex="0">${label(j)}
                    <div class="isi">${id ? kadHtml(kadId(id), s.kunci[j] ? 'terkunci' : '') : `<span class="letak">${pilihan ? 'Tekan untuk letak kad di sini' : 'Ruang kosong'}</span>`}${sebab(j)}</div>
                    ${s.kunci[j] ? '<span class="kunci-ikon">✔</span>' : s.selesai ? '' : id ? `<button class="ap" data-keluar="${j}" aria-label="Keluarkan kad">✕</button>` : ''}
                </li>`).join('')}</ol>
        </div>`;
    }

    const bilBetul = s.kunci.filter(Boolean).length;
    const arahan = s.selesai ? (bilBetul === 6 ? 'Tahniah! Semua ruang tepat: 6/6 markah.' : `${bilBetul}/6 tepat. Ruang merah mendapat 0 markah; lihat jawapan betul, kemudian tekan Seterusnya.`)
        : (n === 1 ? 'Pilih kad ayat, kemudian tekan ruang berlabel fungsi yang sesuai.' : n === 2 ? 'Susun enam ayat mengikut urutan KEMBARA dengan anak panah atau seret kad.' : 'Pilih enam kad yang berkaitan dengan isi, kemudian susun dalam ruang 1–6.') + ' Jawapan dihantar sekali sahaja dan markah dipaparkan di akhir tahap.';

    $('#aktiviti').innerHTML = `
        <div class="kepala-set"><h2>${esc(s.tajuk)}</h2>${tokGuru(arahan, s.selesai ? (bilBetul === 6 ? 'gembira' : 'semangat') : 'senyum')}</div>
        ${tengah}
        ${s.selesai && (s.lihatPerenggan) ? `<div class="perenggan-akhir">${perengganArena(s)}</div>` : ''}
        <div class="tindakan">
            ${s.selesai
                ? `<button class="b" id="lihat-perenggan">Lihat Perenggan</button><button class="b" id="lihat-struktur">Lihat Struktur</button><button class="b utama" id="seterusnya">Seterusnya</button>`
                : `<button class="b utama" id="semak" ${semuaDiisi ? '' : 'disabled'}>Hantar Jawapan</button>`}
        </div>`;

    const lukis = () => lukisArena(sesi, seterusnya);
    const letak = (id, j) => {
        if (s.kunci[j] || s.selesai) return;
        if (n === 2) {
            const dari = s.susunan.indexOf(id);
            if (dari < 0 || s.kunci[dari]) return;
            [s.susunan[dari], s.susunan[j]] = [s.susunan[j], s.susunan[dari]];
            s.tanda[dari] = s.tanda[j] = null;
        } else {
            const dari = s.slot.indexOf(id);
            if (dari >= 0) { if (s.kunci[dari]) return; s.slot[dari] = s.slot[j]; s.tanda[dari] = null; }
            s.slot[j] = id;
            s.tanda[j] = null;
        }
        pilihan = null;
        bunyi.klik();
        simpanSesi(sesi);
        lukis();
    };

    $$('#aktiviti .kad').forEach((b) => {
        b.onclick = (e) => {
            e.stopPropagation();
            if (b.classList.contains('terkunci') || s.selesai) return;
            const ruang = b.closest('.ruang');
            if (pilihan && ruang && pilihan !== b.dataset.k) return letak(pilihan, +ruang.dataset.r);
            pilihan = pilihan === b.dataset.k ? null : b.dataset.k;
            lukis();
        };
        b.ondragstart = (e) => { if (b.classList.contains('terkunci')) return e.preventDefault(); e.dataTransfer.setData('text/plain', b.dataset.k); };
    });
    $$('#aktiviti .ruang').forEach((r) => {
        r.onclick = () => { if (pilihan) letak(pilihan, +r.dataset.r); };
        r.onkeydown = (e) => { if ((e.key === 'Enter' || e.key === ' ') && pilihan) { e.preventDefault(); letak(pilihan, +r.dataset.r); } };
        r.ondragover = (e) => e.preventDefault();
        r.ondrop = (e) => { e.preventDefault(); const id = e.dataTransfer.getData('text/plain'); if (id) letak(id, +r.dataset.r); };
    });
    $$('[data-keluar]').forEach((b) => (b.onclick = (e) => { e.stopPropagation(); const j = +b.dataset.keluar; s.slot[j] = null; s.tanda[j] = null; simpanSesi(sesi); lukis(); }));
    const gerak = (j, arah) => {
        if (s.selesai) return;
        let k = j + arah;
        while (k >= 0 && k < 6 && s.kunci[k]) k += arah; // langkau kad terkunci
        if (k < 0 || k > 5) return;
        [s.susunan[j], s.susunan[k]] = [s.susunan[k], s.susunan[j]];
        s.tanda[j] = s.tanda[k] = null;
        bunyi.klik();
        simpanSesi(sesi);
        lukis();
    };
    $$('[data-naik]').forEach((b) => (b.onclick = (e) => { e.stopPropagation(); gerak(+b.dataset.naik, -1); }));
    $$('[data-turun]').forEach((b) => (b.onclick = (e) => { e.stopPropagation(); gerak(+b.dataset.turun, 1); }));
    // satu cubaan: jawapan direkod tanpa dipaparkan betul/salah, terus ke set seterusnya
    $('#semak')?.addEventListener('click', () => { semakArena(sesi, true); bunyi.klik(); toast('Jawapan direkod.'); seterusnya(); });
    $('#petunjuk')?.addEventListener('click', () => {
        const salah = s.tanda.map((x, j) => (x && !s.kunci[j] ? j : -1)).filter((j) => j >= 0);
        if (!salah.length) return toast('Tiada ruang salah untuk diberi petunjuk.');
        s.petunjukDibuka = s.petunjukDibuka || {};
        salah.forEach((j) => (s.petunjukDibuka[j] = true));
        if (!sesi.latihan) sesi.bantuan++;
        simpanSesi(sesi);
        lukis();
    });
    $('#lihat-perenggan')?.addEventListener('click', () => { s.lihatPerenggan = !s.lihatPerenggan; lukis(); });
    $('#lihat-struktur')?.addEventListener('click', () => { s.lihatStruktur = true; modalStruktur(s); });
    $('#seterusnya')?.addEventListener('click', seterusnya);
}

function urutanArena(s) {
    return s.susunan ? s.susunan : s.slot;
}

function perengganArena(s) {
    return `<p>${urutanArena(s).map((id) => esc(s.kad.find((k) => k.id === id)?.teks)).join(' ')}</p>`;
}

function modalStruktur(s) {
    modal(`<h2>Struktur KEMBARA</h2><table class="nota">${urutanArena(s).map((id, j) => `<tr><td><b>${DATA.misi[j].huruf}</b></td><td>${DATA.misi[j].fungsi}</td><td>${esc(s.kad.find((k) => k.id === id)?.teks)}</td></tr>`).join('')}</table><div class="baris-butang"><button class="b utama" data-tutup>Tutup</button></div>`, true);
}

function semakArena(sesi, auto = false) {
    const s = sesi.set[sesi.i], n = sesi.tahap;
    const ur = urutanArena(s);
    let betul = 0, gangguDipilih = 0;
    ur.forEach((id, j) => {
        if (s.kunci[j]) { betul++; return; }
        const k = id ? s.kad.find((x) => x.id === id) : null;
        if (!k) s.tanda[j] = 'kosong';
        else if (k.betul === j) { s.kunci[j] = true; s.tanda[j] = null; betul++; }
        else if (k.betul === -1) { s.tanda[j] = 'tidak-relevan'; gangguDipilih++; }
        else s.tanda[j] = n === 3 ? 'salah-tempat' : 'salah';
    });
    if (!sesi.latihan) sesi.percubaan++;
    if (s.pertama === null) {
        s.pertama = betul;
        s.pertamaBetul = [...s.kunci];
        if (n === 3) s.pengganggu = gangguDipilih; // diagnostik ketepatan pemilihan (bukan markah)
    }
    // satu semakan sahaja: set tamat, ruang salah mendapat 0 markah
    s.selesai = true;
    if (betul === 6) bunyi.peti();
    else if (!auto) {
        bunyi.salah();
        toast(`${betul}/6 tepat. Ruang salah mendapat 0 markah. Tekan Seterusnya.`);
    }
    simpanSesi(sesi);
}

// ---------------------------------------------------------------- Misi Pulihkan Manuskrip
function lukisPulih(sesi, seterusnya) {
    const n = sesi.tahap, s = sesi.set[sesi.i];
    const huruf = DATA.misi.map((m) => m.huruf);
    const slot = s.ayat.filter((a) => !a.diberi);
    const lengkap = slot.every((a) => a.status);
    const tahap3 = n === 3;
    const semuaDisemak = sesi.set.every((p) => p.ayat.every((a) => a.diberi || (a.teks.trim() && a.status)));
    const ikon = { tepat: '✔ Tepat', sebahagian: '⚠ Sebahagian tepat', salah: '✘ Salah', menunggu: '⏳ Menunggu semakan guru' };

    const ruang = (a, j) => {
        if (a.diberi) return `<div class="baris diberi"><span class="label">${huruf[j]}</span><p>${esc(a.teks)}</p></div>`;
        const kunci = !!a.status; // satu semakan sahaja
        const m = DATA.misi[j];
        return `<div class="baris ruang-ayat ${a.status ? 'direkod' : ''}" data-j="${j}">
            <span class="label">${huruf[j]}</span>
            <div class="medan-ayat">
                <label for="a${j}">${m.fungsi}: ${esc(m.soalan)}</label>
                <textarea id="a${j}" rows="2" maxlength="600" ${kunci ? 'readonly' : ''} placeholder="Bina ayat ${m.fungsi.toLowerCase()} di sini…">${esc(a.teks)}</textarea>
                <div class="meta-ayat"><span class="kira">${kiraKata(a.teks)} patah perkataan</span>${a.status ? '<span class="status direkod">✔ Direkod</span>' : '<span class="status kosong">Belum dijawab</span>'}</div>
                ${a.petunjuk ? `<p class="petunjuk">💡 ${esc(a.teksPetunjuk || '')}</p>` : ''}
                ${kunci ? '' : `<div class="butang-ayat">
                    <button class="b kecil utama" data-semak="${j}">Hantar Ayat</button>
                    <button class="b kecil" data-petunjuk="${j}">Petunjuk</button>
                    <button class="b kecil" data-padam="${j}">Padam Ayat</button>
                </div>`}
            </div>
        </div>`;
    };

    const tab = tahap3 ? `<div class="tab-isi">${sesi.set.map((p, k) => {
        const siapP = p.ayat.every((a) => a.diberi || a.status);
        return `<button class="${k === sesi.i ? 'aktif' : ''}" data-isi="${k}">Isi ${k + 1}${siapP ? ' ✔' : ''}</button>`;
    }).join('')}</div>` : '';

    const arahan = lengkap ? 'Semua ayat telah direkod. Tekan Seterusnya. Markah dipaparkan di akhir tahap.' : tahap3 ? `Isi utama: "${esc(s.isi)}". Bina enam ayat KEMBARA berdasarkan isi ini. Setiap ayat dihantar sekali sahaja; markah dipaparkan di akhir tahap.` : 'Baca keseluruhan perenggan, bina ayat bagi ruang kosong dan tekan Hantar Ayat. Setiap ayat dihantar sekali sahaja; markah dipaparkan di akhir tahap.';
    $('#aktiviti').innerHTML = `
        <div class="kepala-set"><h2>${esc(s.tajuk)}${tahap3 ? ` · Isi ${sesi.i + 1}: ${esc(s.isi)}` : ''}</h2>${tokGuru(arahan, lengkap ? 'gembira' : 'fikir')}</div>
        ${tab}
        <div class="manuskrip ${lengkap ? 'bercahaya' : ''}">${s.ayat.map(ruang).join('')}</div>
        ${s.pratonton ? `<div class="perenggan-akhir"><h3>Pratonton perenggan</h3><p>${s.ayat.map((a) => esc(a.teks.trim())).filter(Boolean).join(' ')}</p></div>` : ''}
        <div class="tindakan">
            <button class="b" id="pratonton">${s.pratonton ? 'Tutup Pratonton' : 'Pratonton Perenggan'}</button>
            ${!lengkap ? '<button class="b" id="semak-semua">Hantar Semua</button>' : ''}
            ${tahap3 ? `<button class="b" id="draf">Simpan Draf</button>
                ${sesi.i < sesi.set.length - 1 ? '<button class="b" id="isi-seterusnya">Isi Seterusnya →</button>' : ''}
                <button class="b utama" id="hantar" ${semuaDisemak ? '' : 'disabled'} title="Semua 18 ayat perlu disemak dahulu">Hantar kepada Guru</button>`
                : `<button class="b utama" id="seterusnya" ${lengkap ? '' : 'disabled'}>Seterusnya</button>`}
        </div>`;

    const lukis = () => lukisPulih(sesi, seterusnya);
    $$('#aktiviti textarea').forEach((ta) => {
        const j = +ta.id.slice(1), a = s.ayat[j];
        const auto = () => { ta.style.height = 'auto'; ta.style.height = ta.scrollHeight + 'px'; };
        auto();
        ta.oninput = () => {
            a.teks = ta.value;
            ta.closest('.medan-ayat').querySelector('.kira').textContent = `${kiraKata(a.teks)} patah perkataan`;
            auto();
            clearTimeout(ta._t);
            ta._t = setTimeout(() => simpanSesi(sesi), 600);
        };
    });
    $$('[data-semak]').forEach((b) => (b.onclick = async () => {
        if (!s.ayat[+b.dataset.semak].teks.trim()) return toast('Tulis ayat dahulu sebelum menghantar.', 'amaran');
        b.disabled = true; b.textContent = 'Menghantar…'; await semakAyat(sesi, s, +b.dataset.semak); lukis();
    }));
    $$('[data-petunjuk]').forEach((b) => (b.onclick = () => {
        const j = +b.dataset.petunjuk, m = DATA.misi[j], a = s.ayat[j];
        if (!a.petunjuk && !sesi.latihan) sesi.bantuan++;
        a.petunjuk = true;
        a.teksPetunjuk = `${m.huruf} (${m.fungsi}) menjawab "${m.soalan}" ${m.huraian} Penanda yang sesuai: ${m.penanda.slice(0, 3).join(', ')}.`;
        simpanSesi(sesi);
        lukis();
    }));
    $$('[data-padam]').forEach((b) => (b.onclick = () => { const a = s.ayat[+b.dataset.padam]; a.teks = ''; simpanSesi(sesi); lukis(); }));
    $$('[data-guru]').forEach((b) => (b.onclick = () => sahkan('Hantar ayat ini kepada guru untuk disemak? Ayat akan dikunci dan markah ditentukan oleh guru.', () => {
        const a = s.ayat[+b.dataset.guru];
        a.status = 'menunggu'; a.jumlah = null; a.markah = null;
        semakSelesai(s);
        simpanSesi(sesi);
        lukis();
    }, 'Hantar')));
    $$('[data-isi]').forEach((b) => (b.onclick = () => { sesi.i = +b.dataset.isi; simpanSesi(sesi); main(sesi); }));
    $('#isi-seterusnya')?.addEventListener('click', () => { sesi.i++; simpanSesi(sesi); main(sesi); });
    $('#pratonton').onclick = () => { s.pratonton = !s.pratonton; lukis(); };
    $('#draf')?.addEventListener('click', () => { simpanSesi(sesi); toast('Draf disimpan dalam peranti ini.'); });
    $('#semak-semua')?.addEventListener('click', async (e) => {
        e.target.disabled = true;
        e.target.textContent = 'Menghantar…';
        for (const a of s.ayat) if (!a.diberi && a.teks.trim() && !a.status) await semakAyat(sesi, s, a.urutan, true);
        const kosong = s.ayat.filter((a) => !a.diberi && !a.teks.trim()).map((a) => DATA.misi[a.urutan].huruf);
        lukis();
        if (kosong.length) toast(`Belum diisi: ${kosong.join(', ')}. Tulis ayat, kemudian hantar.`, 'amaran');
        else toast('Semua ayat telah direkod. Tekan Seterusnya.');
    });
    $('#hantar')?.addEventListener('click', () => sahkan('Hantar tiga perenggan kepada guru? Selepas dihantar, jawapan tidak boleh diubah lagi.', () => tamatTahap(sesi), 'Hantar'));
    $('#seterusnya')?.addEventListener('click', seterusnya);
}

function konteksAyat(s, j) {
    return s.ayat.filter((a, k) => k !== j && a.teks.trim()).map((a) => a.teks.trim());
}

async function semakAyat(sesi, s, j, senyap = false) {
    const a = s.ayat[j];
    if (!a.teks.trim()) { a.status = 'salah'; a.jumlah = 0; a.isu = ['Ayat masih kosong. Tulis satu ayat lengkap.']; a.markah = null; if (a.pertama === undefined) a.pertama = 0; return; }
    try {
        const r = await req('POST', '/api/manuskrip/semak', { tema: s.tema, urutan: j, ayat: a.teks, konteks: konteksAyat(s, j), isi: s.isi, cubaan: a.cubaan + 1 });
        a.cubaan++;
        if (!sesi.latihan) sesi.percubaan++;
        a.status = r.status;
        a.jumlah = r.jumlah;
        a.markah = r.markah;
        a.isu = r.isu || [];
        if (a.pertama === undefined || a.luar) { a.pertama = r.status === 'menunggu' ? null : r.jumlah; a.isuPertama = a.isu; a.luar = false; }
        if (!senyap) { bunyi.klik(); toast('Ayat direkod.'); }
        semakSelesai(s);
        simpanSesi(sesi);
    } catch (e) {
        if (ditolak(e)) return toast('Ayat tidak dapat dihantar. Semak ayat dan cuba lagi.', 'amaran');
        if (a.status && !a.luar) return; // sudah direkod
        // mod offline: ayat direkod dalam peranti dan disemak oleh pelayan apabila internet kembali
        a.status = 'luar'; a.luar = true; a.jumlah = null; a.markah = null;
        a.isu = ['Ayat direkod semasa offline dan akan disemak apabila internet kembali.'];
        if (a.pertama === undefined) a.pertama = null;
        if (!senyap) { bunyi.klik(); toast('Ayat direkod (offline). Ia akan disemak apabila internet kembali.'); }
        semakSelesai(s);
        simpanSesi(sesi);
    }
}

function semakSelesai(s) {
    const siap = s.ayat.every((a) => a.diberi || a.status);
    if (siap && !s.selesai) s.selesai = true;
}

// ---------------------------------------------------------------- keputusan
function kiraKeputusan(sesi) {
    const g = sesi.permainan;
    const komp = Object.fromEntries(KOD.map((k) => [k, [0, 0]]));
    let pertama = 0, akhir = 0, maks = 0, menunggu = false, luar = false;
    const jawapan = { set: [] };
    if (g === 'arena') {
        for (const s of sesi.set) {
            pertama += s.pertama ?? 0;
            akhir += s.kunci.filter(Boolean).length;
            maks += 6;
            (s.pertamaBetul || Array(6).fill(false)).forEach((b, j) => { komp[KOD[j]][0] += b ? 1 : 0; komp[KOD[j]][1] += 1; });
            jawapan.set.push({ tajuk: s.tajuk, pertama: s.pertama, pengganggu_dipilih: s.pengganggu, ayat: urutanArena(s).map((id, j) => ({ huruf: DATA.misi[j].huruf, teks: s.kad.find((k) => k.id === id)?.teks || '', status: s.kunci[j] ? 'tepat' : 'salah', diberi: false, betul: s.kunci[j] ? undefined : s.kad.find((k) => k.betul === j)?.teks })) });
        }
    } else {
        for (const s of sesi.set) {
            for (const a of s.ayat) {
                if (a.diberi) continue;
                maks += 4;
                if (a.pertama !== null && a.pertama !== undefined) { pertama += a.pertama; komp[KOD[a.urutan]][0] += a.pertama; komp[KOD[a.urutan]][1] += 4; }
                if (a.status === 'menunggu') menunggu = true;
                else if (a.status === 'luar') luar = true;
                else akhir += a.jumlah ?? 0;
            }
            jawapan.set.push({ tema: s.tema, tajuk: s.tajuk, isi: s.isi, ayat: s.ayat.map((a, j) => ({ huruf: DATA.misi[j].huruf, teks: a.teks, diberi: a.diberi, status: a.status, jumlah: a.jumlah, isu: a.diberi ? undefined : a.isuPertama || a.isu })) });
        }
        if (sesi.tahap === 3) menunggu = true; // Tahap 3 sentiasa disahkan oleh guru
    }
    const lemah = KOD.filter((k) => komp[k][1] && komp[k][0] / komp[k][1] < 0.8).sort((a, b) => komp[a][0] / komp[a][1] - komp[b][0] / komp[b][1]);
    return { pertama, akhir, maks, komp, lemah, menunggu, luar, jawapan };
}

async function tamatTahap(sesi) {
    henti();
    // internet sudah kembali: semak dahulu ayat yang direkod semasa offline
    if (sesi.permainan === 'pulih' && navigator.onLine !== false) {
        for (const s of sesi.set) for (const a of s.ayat) if (a.status === 'luar') await semakAyat(sesi, s, a.urutan, true);
    }
    const g = sesi.permainan, n = sesi.tahap, k = kiraKeputusan(sesi);
    if (sesi.latihan) {
        modal(`<h2>Latihan selesai</h2><p>Bagus! Latihan tidak diberi markah. Sekarang mulakan permainan sebenar.</p><div class="baris-butang"><button class="b" data-tutup id="ke-tahap">Kembali</button><button class="b utama" id="mula-sebenar">Mula sebenar</button></div>`);
        $('#ke-tahap').onclick = () => { tutupModal(); skrinTahap(g, n); };
        $('#mula-sebenar').onclick = () => { tutupModal(); n === 3 && g === 'pulih' ? pilihTajuk() : mulaTahap(g, n, false); };
        return;
    }
    const rekod = {
        kid: sesi.kid, murid_id: S.d.murid_id ?? null, permainan: g, tahap: n, skor_pertama: k.pertama, skor_akhir: k.akhir, maks: k.maks,
        komponen: Object.fromEntries(Object.entries(k.komp).filter(([, v]) => v[1])), lemah: k.lemah,
        masa: sesi.saat, percubaan: sesi.percubaan, bantuan: sesi.bantuan, tamat_masa: sesi.tamatMasa,
        status: k.menunggu ? 'menunggu' : 'selesai', luar: k.luar, jawapan: k.jawapan, tarikh: new Date().toISOString(), segerak: false,
        kesalahan: senaraiKesalahan(sesi),
    };
    if (!S.d.rekod.some((r) => r.kid === rekod.kid)) S.d.rekod.push(rekod); // percubaan baharu tidak memadam rekod lama
    if (n < 3) S.d.buka[g] = Math.max(S.d.buka[g], n + 1);
    sesi.tamat = true;
    S.d.sesi = null;
    simpan();
    segerak(kemasSegerak);
    keputusan(rekod);
}

function senaraiKesalahan(sesi) {
    const out = [];
    for (const s of sesi.set) {
        if (sesi.permainan === 'arena') {
            (s.pertamaBetul || []).forEach((b, j) => {
                if (b) return;
                const betul = s.kad.find((k) => k.betul === j)?.teks;
                out.push(`${s.tajuk}: ruang ${DATA.misi[j].huruf} salah (0 markah).${betul ? ` Jawapan betul: ${betul}` : ''}`);
            });
            if (s.pengganggu) out.push(`${s.tajuk}: ${s.pengganggu} kad pengganggu dipilih.`);
        } else {
            for (const a of s.ayat) if (!a.diberi && a.pertama !== null && a.pertama !== undefined && a.pertama < 4) out.push(`${s.tajuk} · ${DATA.misi[a.urutan].huruf}: ${(a.isuPertama || []).join(' ') || 'skor ' + a.pertama + '/4'}`);
        }
    }
    return out;
}

function keputusan(r) {
    const p2 = Math.round((r.skor_akhir / r.maks) * 100);
    const namaKod = { KE: 'KE', M: 'M', B: 'B', A1: 'A (contoh)', R: 'R', A2: 'A (penegasan)' };
    const status = r.luar ? '📶 Sebahagian ayat akan disemak apabila internet kembali' : r.status === 'disahkan' ? 'Disahkan guru' : r.status === 'menunggu' ? '⏳ Menunggu semakan guru' : 'Selesai';
    const ada = r.tahap < 3;
    tukar(`
        <div class="panel keputusan">
            <p class="kecil">${NAMA_GAME[r.permainan]} · Tahap ${r.tahap}: ${TAHAP[r.permainan][r.tahap - 1].nama}</p>
            <h2>Keputusan</h2>
            ${tokGuru(r.luar ? 'Jawapan kamu telah direkod dalam peranti. Markah akan dikira apabila internet kembali.' : p2 >= 80 ? 'Syabas! Kamu menguasai tahap ini.' : 'Usaha yang baik! Teruskan berlatih untuk menguasai formula KEMBARA.', r.luar ? 'semangat' : p2 >= 80 ? 'gembira' : 'semangat')}
            <table class="jadual-keputusan">
                <tr><th>Markah</th><td>${r.luar ? '<b>Belum dikira</b> (ayat disemak apabila internet kembali)' : `<b>${r.skor_akhir}/${r.maks} = ${p2}%</b>${r.status === 'menunggu' ? ' (sementara)' : ''}`}</td></tr>
                <tr><th>Masa menjawab</th><td>${masaTeks(r.masa)}${r.tamat_masa ? ' (masa tamat)' : ''}</td></tr>
                <tr><th>Komponen lemah</th><td>${senaraiDan(r.lemah.slice(0, 3).map((k) => namaKod[k])) || 'Tiada'}${r.lemah.length > 3 ? ` (+${r.lemah.length - 3} lagi)` : ''}</td></tr>
                <tr><th>Bantuan digunakan</th><td>${r.bantuan} petunjuk/nota</td></tr>
                <tr><th>Status</th><td>${status}</td></tr>
                <tr><th>Kategori</th><td>${r.luar ? '—' : kategori(p2)}</td></tr>
            </table>
            <p class="nota-kecil">Ganjaran tidak menambah markah. Kategori ini bukan TP rasmi PBD.</p>
            <div class="baris-butang">
                <button class="b" id="kesalahan">Lihat Kesalahan</button>
                <button class="b" id="perenggan">Lihat Perenggan</button>
                <button class="b" id="semula">Main Semula</button>
                ${ada ? '<button class="b utama" id="tahap-seterusnya">Tahap Seterusnya</button>' : ''}
                <button class="b" id="pasport">Pasport KEMBARA</button>
                <button class="b" id="peta">Kembali ke Peta</button>
            </div>
        </div>`, 'skrin-panel');
    $('#kesalahan').onclick = () => modal(`<h2>Jawapan yang salah</h2>${htmlKesalahan(r)}<div class="baris-butang"><button class="b utama" data-tutup>Tutup</button></div>`, true);
    $('#perenggan').onclick = () => modal(`<h2>Perenggan</h2>${r.jawapan.set.map((s) => `<h3>${esc(s.tajuk)}${s.isi ? ' · ' + esc(s.isi) : ''}</h3><p class="perenggan">${s.ayat.map((a) => esc(a.teks)).join(' ')}</p>`).join('')}<div class="baris-butang"><button class="b utama" data-tutup>Tutup</button></div>`, true);
    $('#semula').onclick = () => skrinTahap(r.permainan, r.tahap);
    $('#tahap-seterusnya')?.addEventListener('click', () => skrinTahap(r.permainan, r.tahap + 1));
    $('#pasport').onclick = pasport;
    $('#peta').onclick = peta;
}

/** Perenggan penuh murid; ayat yang salah ditanda merah, diikuti pembetulan. */
function htmlKesalahan(r) {
    const sets = r.jawapan?.set || [];
    if (!sets.length) return r.kesalahan?.length ? `<ul class="senarai">${r.kesalahan.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : '<p>Tiada kesalahan. Hebat!</p>';
    const arena = r.permainan === 'arena';
    const salah = (a) => !a.diberi && (arena ? a.status === 'salah' : a.status !== 'menunggu' && a.status !== 'luar' && a.jumlah !== null && a.jumlah !== undefined && a.jumlah < 4);
    const tunggu = (a) => !arena && !a.diberi && (a.status === 'menunggu' || a.status === 'luar');
    let ada = false;
    const bah = sets.map((s) => {
        const ayat = s.ayat || [];
        const silap = ayat.filter(salah);
        if (silap.length || ayat.some(tunggu)) ada = true;
        const perenggan = ayat.map((a) => {
            const teks = a.teks ? esc(a.teks) : '<i>(ruang kosong)</i>';
            if (salah(a)) return `<mark class="ayat-salah">${teks}<sup>${esc(a.huruf)}</sup></mark>`;
            if (tunggu(a)) return `<mark class="ayat-tunggu">${teks}<sup>${esc(a.huruf)}</sup></mark>`;
            return `<span>${teks}</span>`;
        }).join(' ');
        // rekod lama tanpa data pembetulan: guna senarai kesalahan asal
        const lama = arena && silap.some((a) => a.betul === undefined);
        const betul = lama
            ? (r.kesalahan || []).filter((x) => x.startsWith(s.tajuk + ':')).map((x) => `<li>${esc(x.slice(s.tajuk.length + 1).trim())}</li>`)
            : silap.map((a) => `<li><b class="huruf-salah">${esc(a.huruf)}</b> ${arena
                ? (a.betul ? `Jawapan betul: <span class="t-hijau">${esc(a.betul)}</span>` : 'Ruang ini sepatutnya diisi.')
                : esc((a.isu || []).join(' ') || `Skor ${a.jumlah}/4.`)}</li>`);
        if (arena && s.pengganggu_dipilih) betul.push(`<li>${s.pengganggu_dipilih} kad pengganggu dipilih.</li>`);
        ayat.filter(tunggu).forEach((a) => betul.push(`<li><b class="huruf-tunggu">${esc(a.huruf)}</b> ${a.status === 'luar' ? 'Akan disemak apabila internet kembali.' : 'Menunggu semakan guru.'}</li>`));
        return `<h3 class="tajuk-salah">${esc(s.tajuk)}${s.isi ? ' · ' + esc(s.isi) : ''}</h3>
            <p class="perenggan perenggan-semak">${perenggan}</p>
            ${betul.length ? `<ul class="senarai pembetulan">${betul.join('')}</ul>` : '<p class="t-hijau">✔ Semua ayat betul.</p>'}`;
    }).join('');
    if (!ada) return '<p>Tiada kesalahan. Hebat!</p>';
    const petunjuk = `<p class="petunjuk-salah"><mark class="ayat-salah">Merah</mark> = ayat yang salah${arena ? '' : ' · <mark class="ayat-tunggu">Kuning</mark> = menunggu semakan'}</p>`;
    return petunjuk + bah;
}

// ---------------------------------------------------------------- pasport
async function pasport() {
    const lukis = () => {
        const sel = [];
        for (const g of ['arena', 'pulih']) TAHAP[g].forEach((t, i) => sel.push({ g, n: i + 1, t, r: terbaik(g, i + 1), pertama: S.d.rekod.filter((x) => x.permainan === g && x.tahap === i + 1)[0] }));
        const siap = sel.filter((x) => x.r);
        const disahkan = siap.filter((x) => x.r.status !== 'menunggu');
        const purata = disahkan.length ? Math.round(disahkan.reduce((a, x) => a + (x.r.skor_akhir / x.r.maks) * 100, 0) / disahkan.length) : null;
        const purataPertama = siap.length ? Math.round(siap.reduce((a, x) => a + (x.pertama.skor_pertama / x.pertama.maks) * 100, 0) / siap.length) : null;
        tukar(`
            <div class="panel pasport">
                <div class="kepala-pasport"><img src="/images/watak/sprite/${S.d.watak}-depan.webp" alt=""><div><p class="kecil">Pasport KEMBARA</p><h2>${esc(S.d.nama)}</h2>
                <p>${purata !== null ? `Skor keseluruhan${disahkan.length < 6 ? ' sementara' : ''}: <b>${purata}%</b> (${kategori(purata)}) · ${disahkan.length}/6 tahap disahkan/selesai` : 'Belum ada tahap selesai.'}${purataPertama !== null ? ` · purata skor pertama ${purataPertama}%` : ''}</p></div></div>
                <div class="grid-cop">${sel.map(({ g, n, t, r, pertama }) => `
                    <div class="cop ${r ? 'dapat' : ''}">
                        <span class="lok">${LOKASI[g]}</span><b>Tahap ${n}</b><span>${t.nama}</span>
                        ${r ? `<em>${Math.round((r.skor_akhir / r.maks) * 100)}%</em><small>Pertama: ${Math.round((pertama.skor_pertama / pertama.maks) * 100)}% · ${r.status === 'disahkan' ? '✔ Disahkan guru' : r.status === 'menunggu' ? '⏳ Menunggu semakan' : 'Selesai'}</small>${r.ulasan ? `<small class="ulasan">Ulasan guru: ${esc(r.ulasan)}</small>` : ''}` : '<em>—</em><small>Belum selesai</small>'}
                    </div>`).join('')}</div>
                <p class="nota-kecil">Skor keseluruhan ialah purata skor akhir tahap yang selesai/disahkan, dengan pemberat sama. Percubaan baharu tidak memadam rekod lama (${S.d.rekod.length} rekod).</p>
                <div class="baris-butang"><button class="b" id="peta">Kembali ke Peta</button><button class="b" id="utama">Menu Utama</button></div>
            </div>`, 'skrin-panel');
        $('#peta').onclick = () => (S.d.nama ? peta() : daftar());
        $('#utama').onclick = utama;
    };
    lukis();
    if (await tarikStatus()) lukis();
}

// ---------------------------------------------------------------- mod offline
// Rekod tahap yang mengandungi ayat offline: semak setiap ayat di pelayan, kemas kini markah, kemudian rekod dihantar.
kait.nilaiSemula = async (r) => {
    for (const set of r.jawapan?.set || []) {
        const teks = set.ayat.map((x) => x.teks || '');
        for (let j = 0; j < set.ayat.length; j++) {
            const ay = set.ayat[j];
            if (ay.status !== 'luar') continue;
            let h;
            try {
                h = await req('POST', '/api/manuskrip/semak', { tema: set.tema, urutan: j, ayat: ay.teks, konteks: teks.filter((t, k) => k !== j && t.trim()), isi: set.isi, cubaan: 1 });
            } catch (e) {
                if (!ditolak(e)) throw e; // masih offline: cuba lagi kemudian
                h = { status: 'menunggu', jumlah: null }; // tidak dapat dinilai: serahkan kepada guru
            }
            ay.status = h.status;
            ay.jumlah = h.jumlah;
            ay.isu = h.isu || [];
            if (h.status === 'menunggu') r.status = 'menunggu';
            else {
                r.skor_akhir += h.jumlah;
                r.skor_pertama += h.jumlah;
                const k = (r.komponen[KOD[j]] ||= [0, 0]);
                k[0] += h.jumlah;
                k[1] += 4;
                if (h.jumlah < 4) (r.kesalahan ||= []).push(`${set.tajuk} · ${DATA.misi[j].huruf}: ${(h.isu || []).join(' ') || 'skor ' + h.jumlah + '/4'}`);
            }
            simpan(); // simpan selepas setiap ayat supaya markah tidak dikira dua kali
        }
    }
    r.lemah = KOD.filter((k) => r.komponen[k]?.[1] && r.komponen[k][0] / r.komponen[k][1] < 0.8)
        .sort((a, b) => r.komponen[a][0] / r.komponen[a][1] - r.komponen[b][0] / r.komponen[b][1]);
    r.luar = false;
    simpan();
};

// Set soalan setiap tahap juga disimpan dalam peranti (localStorage), supaya boleh dimainkan offline
// walaupun simpanan service worker belum siap.
const KUNCI_SET = 'kembara.manuskrip.set.';
const SET_TAHAP = [['arena', 1], ['arena', 2], ['arena', 3], ['pulih', 1], ['pulih', 2]];
function simpanLocal(k, d) {
    try { localStorage.setItem(k, JSON.stringify(d)); } catch {}
    return d;
}
function bacaLocal(k) {
    try { return JSON.parse(localStorage.getItem(k)); } catch { return null; }
}
async function ambilSet(g, n) {
    try {
        return simpanLocal(KUNCI_SET + g + n, await req('GET', `/api/manuskrip/${g}?tahap=${n}`));
    } catch (e) {
        const d = bacaLocal(KUNCI_SET + g + n);
        if (d) return d;
        throw e;
    }
}
async function simpanSemuaSet() {
    for (const [g, n] of SET_TAHAP) if (!bacaLocal(KUNCI_SET + g + n)) await ambilSet(g, n).catch(() => null);
}

// ---------------------------------------------------------------- mula
async function init() {
    muat();
    kemaskiniAudio();
    try {
        DATA = simpanLocal(KUNCI_SET + 'data', await req('GET', '/api/manuskrip/data'));
    } catch {
        DATA = bacaLocal(KUNCI_SET + 'data');
    }
    if (!DATA) {
        apl().innerHTML = `<div class="panel"><h2>Tidak dapat menyambung</h2><p>Buka permainan ini sekali semasa ada internet. Selepas itu ia boleh dimainkan offline. Semak sambungan dan cuba lagi.</p><div class="baris-butang"><button class="b utama" onclick="location.reload()">Cuba lagi</button><a class="b" href="/">Pilih Permainan</a></div></div>`;
        return;
    }
    utama();
    simpanSemuaSet(); // sediakan semua tahap untuk mod offline
    kemasSegerak();
    segerak(kemasSegerak);
    setInterval(() => segerak(kemasSegerak), 30000);
    window.addEventListener('online', () => segerak(kemasSegerak));
}

init();
