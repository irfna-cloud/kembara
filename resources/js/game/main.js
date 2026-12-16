import { World } from './world.js';
import { muatMurid, htmlPilihMurid, sediaPilihMurid } from '../pilih-murid.js';
import { api } from './api.js';
import { bunyi, kemaskini as kemaskiniAudio } from './audio.js';
import * as S from './store.js';
import { semakOffline, semakanAkhirOffline } from './evaluator.js';
import { uuid } from '../minta.js';
import { kunciPemain, simpanPemainLain, ambilPemainLain, buangPemainLain, terbaharu } from '../sambung.js';
import { WARNA_PERMATA, WATAK, idWatak } from './builders.js';
import { TINGKATAN, KOMPONEN, topikTingkatan, cariIsi, terapIsi, labelTingkatan, kataKunciIsi, semuaTema } from './kandungan.js';

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const hex = (n) => '#' + n.toString(16).padStart(6, '0');
const kocak = (a) => {
    const b = [...a];
    for (let i = b.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [b[i], b[j]] = [b[j], b[i]];
    }
    return b;
};

let cfg = null;
let bank = null;
let world = null;
const D = () => S.state.data;

// ------------------------------------------------------------------ util UI
const skrin = $('#skrin');
const modal = $('#modal');

function tunjuk(html, kelas = '') {
    skrin.className = 'skrin ' + kelas;
    skrin.innerHTML = html;
    skrin.hidden = !html;
    $$('[data-bunyi]', skrin).forEach((b) => b.addEventListener('click', () => bunyi.klik()));
}

function bukaModal(html, kelas = '') {
    modal.innerHTML = `<div class="modal-kotak ${kelas}">${html}</div>`;
    modal.hidden = false;
}

function tutupModal() {
    modal.hidden = true;
    modal.innerHTML = '';
}

function hud(papar) {
    const h = $('#hud');
    h.hidden = !papar;
    if (!papar) return;
    const d = D();
    h.innerHTML = `
        <div class="hud-kiri">
            <img class="hud-avatar" src="/images/watak/${idWatak(d.watak)}.webp" alt="">
            <div>
                <div class="hud-nama">${esc(d.nama)} <span>${WATAK[idWatak(d.watak)].nama}</span></div>
                <div class="hud-tema">${esc(bank?.kandungan ? `${bank.kandungan.id} · ${bank.kandungan.isi.tajuk}` : bank?.nama ?? '')}</div>
            </div>
        </div>
        <div class="hud-permata">
            ${cfg.misi.map((m, i) => `<div class="slot ${d.misi[i].selesai ? 'ada' : ''}" style="--w:${hex(WARNA_PERMATA[i])}" title="${esc(m.permata)}"><span>${m.huruf}</span></div>`).join('')}
        </div>
        <div class="hud-kanan">
            <div class="syiling"><i></i>${d.syiling}</div>
            <button class="btn-kecil" data-h="peta" ${world.mode === 'explore' ? '' : 'hidden'}>Peta</button>
            <button class="btn-kecil" data-h="tetapan">Tetapan</button>
        </div>`;
    $('[data-h=peta]', h)?.addEventListener('click', () => { bunyi.klik(); skrinPeta(); });
    $('[data-h=tetapan]', h).addEventListener('click', () => { bunyi.klik(); modalTetapan(); });
}

function kawalan(papar) {
    $('#kawalan').hidden = !papar || world.tanpa3D; // mod 2D guna butang peti, bukan joystick
}

// ---- penyegerakan (mod online/offline)
// Token pemain dijana dalam peranti, jadi permainan boleh bermula tanpa internet. Apabila online:
// cipta rekod pemain di pelayan (jika belum), hantar kemajuan, kemudian hantar jawapan yang tertunda.
let segerakJalan = null, segerakLagi = false;
async function pastikanPemain(d) {
    if (d.dicipta !== false) return true;
    const t = await api.cipta(d.nama, d.watak, d.tema, d.murid_id ?? null, d.kelas ?? null, d.token);
    if (!t) return false;
    d.dicipta = true;
    if (D() === d) S.simpan();
    return true;
}
async function segerakSekali() {
    const d = D();
    if (!d.token || !d.nama || !d.tema || !api.online) return;
    if (!(await pastikanPemain(d))) return;
    const r = await api.simpan(d.token, d, d.syiling);
    if (r === 'hilang') {
        // rekod pemain telah dipadam di pelayan: cipta semula supaya kemajuan kembali kelihatan kepada guru
        d.dicipta = false;
        if (!(await pastikanPemain(d))) return;
        await api.simpan(d.token, d, d.syiling);
    }
    if (r !== 'gagal') await api.hantarAntrian();
}
function segerak() {
    if (segerakJalan) { segerakLagi = true; return segerakJalan; }
    segerakJalan = segerakSekali().catch(() => {}).finally(() => {
        segerakJalan = null;
        if (segerakLagi) { segerakLagi = false; segerak(); }
    });
    return segerakJalan;
}
function simpan() {
    S.simpan();
    segerak();
}

// Gambar latar 2D di belakang kanvas (kanvas lutsinar dalam mod latar)
function latar(nama) {
    document.body.dataset.latar = nama || '';
}

function toast(teks) {
    document.querySelectorAll('.toast').forEach((x) => x.remove());
    const t = document.createElement('div');
    t.className = 'toast';
    t.textContent = teks;
    document.body.appendChild(t);
    setTimeout(() => t.remove(), 3200);
}

// ------------------------------------------------------------------ menu utama
function skrinMenu() {
    tutupModal();
    hud(false);
    kawalan(false);
    world.modLatar();
    latar('kampung');
    tunjuk(`
        <div class="menu">
            <div class="logo">
                <div class="logo-kecil">Misteri Enam Khazanah</div>
                <h1>KEMBARA</h1>
                <p class="reben">Mengembara Mencari Isi, Menjana Karangan Berkualiti</p>
            </div>
            <div class="menu-butang">
                <button class="btn utama" data-bunyi data-m="mula">Mula Permainan</button>
                <button class="btn" data-bunyi data-m="sambung">Sambung</button>
                <button class="btn" data-bunyi data-m="cara">Cara Bermain</button>
                <a class="btn" href="/panduan" target="_blank" rel="noopener">Buku Panduan</a>
                <button class="btn" data-bunyi data-m="tetapan">Tetapan</button>
                <a class="btn" href="/">Pilih Permainan Lain</a>
            </div>
            <div class="menu-kaki">${api.online ? '' : 'Mod offline: kemajuan disimpan dalam peranti ini dan dihantar kepada guru apabila online.'}</div>
        </div>`, 'tengah');
    $('[data-m=mula]').onclick = async () => {
        bunyi.mula();
        kemaskiniAudio();
        skrinWatak();
    };
    $('[data-m=sambung]').onclick = () => { bunyi.mula(); kemaskiniAudio(); skrinSambung(); };
    $('[data-m=cara]').onclick = modalCara;
    $('[data-m=tetapan]').onclick = modalTetapan;
}

function modalCara() {
    bukaModal(`
        <h2>Cara Bermain</h2>
        <ol class="senarai">
            <li>Masukkan nama dan pilih watak <b>Pahlawan</b> atau <b>Srikandi</b>.</li>
            <li>Pilih tingkatan, topik dan isi karangan. Penjaga khazanah akan memberi misi.</li>
            <li>Buka peta dan masuk ke lokasi yang terbuka.</li>
            <li>Bergerak dengan <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> atau joystick. <kbd>Shift</kbd> untuk lari, <kbd>Space</kbd> untuk lompat, <kbd>E</kbd> untuk interaksi. Seret skrin untuk pusing kamera.</li>
            <li>Hampiri peti bercahaya: cari kata kunci, susun frasa, kemudian bina ayat sendiri.</li>
            <li>Setiap bahagian dijawab <b>sekali sahaja</b>. Jawapan terus direkod dan anda ke soalan seterusnya. Betul 1 markah, salah 0 markah. Markah dipaparkan di <b>laporan akhir</b>.</li>
            <li>Selepas ayat dihantar, peti dibuka: anda dapat permata dan 100 syiling.</li>
            <li>Setiap lokasi ada dua peti bonus biru: +20 syiling setiap satu (sekali sahaja).</li>
            <li>Lengkapkan enam langkah <b>KE → M → B → A → R → A</b>: Kenal pasti isi, Mengapa, Bagaimana, Apa contoh, Reaksi/kesan, Akhiri dengan penegasan.</li>
            <li>Pergi ke Istana Agung untuk membuka Peti Agung, sunting perenggan, dan buat Semakan Akhir (sekali sahaja).</li>
            <li>Lihat markah anda dalam laporan, salin perenggan untuk semakan bersama guru, dan cetak sijil anda.</li>
        </ol>
        <p class="kabur">Panduan penuh bergambar: <a href="/panduan" target="_blank" rel="noopener">Buku Panduan KEMBARA</a>.</p>
        <div class="baris-butang"><button class="btn utama" data-tutup>Faham</button></div>`);
    $('[data-tutup]', modal).onclick = () => { bunyi.klik(); tutupModal(); };
}

function modalTetapan() {
    const t = S.tetapan();
    bukaModal(`
        <h2>Tetapan</h2>
        <label class="suis"><input type="checkbox" data-t="audio" ${t.audio ? 'checked' : ''}> Kesan bunyi</label>
        <label class="suis"><input type="checkbox" data-t="muzik" ${t.muzik ? 'checked' : ''}> Muzik latar</label>
        <label class="julat">Kelantangan <input type="range" min="0" max="1" step="0.05" value="${t.volum}" data-t="volum"></label>
        <div class="baris-butang">
            ${world.mode === 'explore' || !$('#hud').hidden ? '<button class="btn" data-menu>Menu Utama</button>' : ''}
            <button class="btn utama" data-tutup>Simpan</button>
        </div>`);
    $('[data-tutup]', modal).onclick = () => {
        S.simpanTetapan({
            audio: $('[data-t=audio]', modal).checked,
            muzik: $('[data-t=muzik]', modal).checked,
            volum: parseFloat($('[data-t=volum]', modal).value),
        });
        bunyi.mula();
        kemaskiniAudio();
        bunyi.klik();
        tutupModal();
    };
    const m = $('[data-menu]', modal);
    if (m) m.onclick = () => { tutupModal(); skrinMenu(); };
}

// ------------------------------------------------------------------ watak dan tema
async function skrinWatak() {
    const d = D();
    let jenis = idWatak(d.watak);
    world.modLatar(); // tiada model blok: watak dipapar sebagai gambar
    const senarai = await muatMurid();
    tunjuk(`
        <div class="pentas-watak"><img id="potret-besar" alt=""></div>
        <div class="panel panel-kanan panel-watak">
            <div class="langkah">Langkah 1 / 3</div>
            <h2>Siapakah anda, wahai pengembara?</h2>
            ${htmlPilihMurid(senarai, { muridId: d.murid_id ?? null, nama: d.nama, kelas: d.kelas || '' })}
            <div class="pilih-watak">
                ${Object.entries(WATAK).map(([id, w]) => `
                    <button class="kad-watak" data-w="${id}" title="${esc(w.ket)}">
                        <img src="/images/watak/${id}.webp" alt="${esc(w.nama)}" loading="eager">
                        <b>${esc(w.nama)}</b><span>${esc(w.jenis)}</span>
                    </button>`).join('')}
            </div>
            <p class="ket-watak" id="ket-watak"></p>
            <p class="ralat" id="ralat"></p>
            <div class="baris-butang">
                <button class="btn" data-bunyi data-k="kembali">Kembali</button>
                <button class="btn utama" data-bunyi data-k="seterusnya">Seterusnya</button>
            </div>
        </div>`);
    const pilih = (w) => {
        jenis = w;
        $$('.kad-watak').forEach((b) => b.classList.toggle('aktif', b.dataset.w === w));
        $('#ket-watak').innerHTML = `<b>${esc(WATAK[w].nama)}</b> · ${esc(WATAK[w].jenis)} · ${esc(WATAK[w].ket)}`;
        const img = $('#potret-besar');
        img.src = `/images/watak/${w}.webp`;
        img.alt = WATAK[w].nama;
        img.classList.remove('masuk');
        void img.offsetWidth;
        img.classList.add('masuk');
    };
    $$('.kad-watak').forEach((b) => (b.onclick = () => { bunyi.klik(); pilih(b.dataset.w); }));
    pilih(jenis);
    const bacaNama = sediaPilihMurid(senarai, { muridId: d.murid_id ?? null });
    if (!senarai.length) $('#nama').focus();
    $('[data-k=kembali]').onclick = skrinMenu;
    $('[data-k=seterusnya]').onclick = () => {
        const r = bacaNama();
        if (r.ralat) {
            $('#ralat').textContent = r.ralat;
            return;
        }
        d.nama = r.nama;
        d.murid_id = r.murid_id;
        d.kelas = r.kelas || null;
        d.watak = jenis;
        skrinTema();
    };
}

const IKON_TOPIK = { Membaca: '📚', Kesihatan: '🩺', Pemakanan: '🥗', 'Alam sekitar': '🌳', Sukan: '🏸', Kejiranan: '🏡', Teknologi: '💻', Buli: '🛡️', Kewangan: '🪙', Keluarga: '👨‍👩‍👧' };

// Aliran Bank Kandungan: pilih tingkatan -> pilih topik (subtopik ikut tingkatan) -> pilih isi
function skrinTema(tingkatan = D().tingkatan || 'T1') {
    const senarai = topikTingkatan(tingkatan);
    tunjuk(`
        <div class="panel panel-lebar">
            <div class="langkah">Langkah 2 / 3</div>
            <h2>Pilih tingkatan dan topik</h2>
            <div class="pilih-tingkatan" role="tablist">
                ${TINGKATAN.map((t) => `<button class="btn-tingkatan ${t === tingkatan ? 'aktif' : ''}" data-tk="${t}">${labelTingkatan(t)}</button>`).join('')}
            </div>
            <div class="grid-tema">
                ${senarai.map((t) => `<button class="kad-tema" data-t="${t.id}"><i class="ikon-topik" aria-hidden="true">${IKON_TOPIK[t.topik] ?? '📜'}</i><small>${esc(t.id)} · ${esc(t.topik)}</small><b>${esc(t.subtopik)}</b><span>3 isi · 18 markah</span></button>`).join('')}
            </div>
            <div class="baris-butang lekat">
                <button class="btn" data-bunyi data-k="kembali">Kembali</button>
                <button class="btn utama" data-bunyi data-k="mula" disabled>Seterusnya</button>
            </div>
        </div>`, 'tengah gulung');
    let pilihan = null;
    $$('.btn-tingkatan').forEach((b) => (b.onclick = () => { bunyi.klik(); D().tingkatan = b.dataset.tk; skrinTema(b.dataset.tk); }));
    $$('.kad-tema').forEach((b) => (b.onclick = () => {
        bunyi.klik();
        pilihan = senarai.find((t) => t.id === b.dataset.t);
        $$('.kad-tema').forEach((x) => x.classList.toggle('aktif', x === b));
        $('[data-k=mula]').disabled = false;
    }));
    $('[data-k=kembali]').onclick = skrinWatak;
    $('[data-k=mula]').onclick = () => skrinIsi(tingkatan, pilihan);
}

function skrinIsi(tingkatan, topik) {
    const rekod = D().rekodIsi || {};
    tunjuk(`
        <div class="panel panel-lebar">
            <div class="langkah">Langkah 3 / 3 · ${labelTingkatan(tingkatan)} · ${esc(topik.id)}</div>
            <h2>${esc(topik.subtopik)}</h2>
            <p>Arahan: Bina tiga perenggan isi berdasarkan tajuk <b>"${esc(topik.subtopik)}"</b> menggunakan teknik KEMBARA. Pilih satu isi untuk dikembarakan.</p>
            <div class="grid-tema grid-isi">
                ${topik.isi.map((x, n) => {
                    const r = rekod[x.id];
                    return `<button class="kad-tema" data-i="${x.id}"><small>${esc(x.id)}</small><b>Isi ${n + 1}: ${esc(x.tajuk)}</b><span>${r ? `Selesai ✓ · ${r.akhir}/6 markah` : '6 checkpoint · 6 markah'}</span></button>`;
                }).join('')}
            </div>
            <p class="ralat" id="ralat"></p>
            <div class="baris-butang lekat">
                <button class="btn" data-bunyi data-k="kembali">Kembali</button>
                <button class="btn utama" data-bunyi data-k="mula" disabled>Mulakan Pengembaraan</button>
            </div>
        </div>`, 'tengah gulung');
    let isiId = null;
    $$('.kad-tema').forEach((b) => (b.onclick = () => {
        bunyi.klik();
        isiId = b.dataset.i;
        $$('.kad-tema').forEach((x) => x.classList.toggle('aktif', x === b));
        $('[data-k=mula]').disabled = false;
    }));
    $('[data-k=kembali]').onclick = () => skrinTema(tingkatan);
    $('[data-k=mula]').onclick = (e) => mulaIsi(isiId, e.target);
}

async function mulaIsi(isiId, btn = null) {
    const c = cariIsi(isiId);
    if (btn) { btn.disabled = true; btn.textContent = 'Memuatkan bank soalan…'; }
    const asas = await api.bank(c.topik.tema);
    if (!asas) {
        if (btn) {
            $('#ralat').textContent = 'Bank soalan tidak dapat dimuatkan. Semak sambungan internet.';
            btn.disabled = false;
            btn.textContent = 'Mulakan Pengembaraan';
        } else toast('Bank soalan tidak dapat dimuatkan. Semak sambungan internet.');
        return;
    }
    bank = terapIsi(asas, isiId);
    const { nama, watak, murid_id, kelas, rekodIsi } = D();
    // murid lain bermain di peranti ini: simpan kemajuan murid sebelumnya secara berasingan (tidak hilang)
    const lama = S.mentah();
    const muridSama = lama && kunciPemain(lama.nama, lama.kelas) === kunciPemain(nama, kelas);
    if (lama?.nama && !muridSama) simpanPemainLain(AWALAN, lama);
    // token dijana dalam peranti: rekod pemain dicipta di pelayan sekarang (online) atau kemudian (offline)
    S.reset({ nama, watak, murid_id: murid_id ?? null, kelas: kelas ?? null, tema: c.topik.tema, tingkatan: c.tingkatan, isiId, rekodIsi: (muridSama && rekodIsi) || {}, token: uuid(), dicipta: false });
    buangPemainLain(AWALAN, kunciPemain(nama, kelas));
    segerak();
    skrinPenjaga();
}

// ------------------------------------------------------------------ penjaga istana
async function skrinPenjaga() {
    tunjuk('');
    world.modLatar();
    latar('kampung');
    const d = D();
    const id = idWatak(d.watak);
    const halaman = [
        `Selamat datang ke istana, ${esc(d.nama)}. Beta ialah Penjaga Khazanah Kerajaan.`,
        `Enam khazanah diraja telah hilang di enam pelosok negeri. Setiap khazanah terkunci dalam peti yang hanya terbuka dengan <b>ayat yang tepat</b>.`,
        (bank.kandungan
            ? `${labelTingkatan(bank.kandungan.tingkatan)}, tajuk: <b>"${esc(bank.tajuk)}"</b>. Isi yang akan engkau kembangkan: <b>${esc(bank.kandungan.isi.tajuk)}</b> (${esc(bank.kandungan.id)}). Setiap khazanah ialah satu checkpoint bernilai 1 markah.`
            : `Tema pengembaraanmu: <b>${esc(bank.nama)}</b> — "${esc(bank.tajuk)}".`) + ` Ikut enam langkah <b>KE·M·B·A·R·A</b>: Kenal pasti isi, Mengapa, Bagaimana, Apa contoh, Reaksi/kesan, dan Akhiri dengan penegasan.`,
        `Kumpul keenam-enam permata, kemudian datang ke Istana Agung. Peti Agung akan menyatukan ayat-ayatmu menjadi Manuskrip Agung. Sudikah engkau menerima misi ini?`,
    ];
    let i = 0;
    const papar = () => {
        tunjuk(`
            <img class="potret-dialog" src="/images/watak/${id}.webp" alt="${esc(WATAK[id].nama)}">
            <div class="dialog">
                <div class="dialog-nama">Penjaga Khazanah</div>
                <p>${halaman[i]}</p>
                <div class="baris-butang">
                    ${i < halaman.length - 1 ? '<button class="btn utama" data-d="lagi">Teruskan ▸</button>' : '<button class="btn utama" data-d="terima">Terima Misi</button>'}
                </div>
            </div>`, 'bawah');
        const lagi = $('[data-d=lagi]');
        if (lagi) lagi.onclick = () => { bunyi.klik(); i++; papar(); };
        const terima = $('[data-d=terima]');
        if (terima) terima.onclick = () => { bunyi.betul(); simpan(); skrinPeta(); };
    };
    papar();
}

// ------------------------------------------------------------------ peta
// Kedudukan (%) ikut tempat dalam gambar peta: rumah kayu, rumah kecil, taman, gua, jambatan, air terjun, istana
const KEDUDUKAN = [[27, 44], [46, 48], [52, 66], [62, 36], [68, 60], [86, 48]];
const KEDUDUKAN_ISTANA = [88, 24];

function skrinPeta() {
    tutupModal();
    kawalan(false);
    world.modLatar();
    world.mode = 'map';
    latar('peta');
    hud(true);
    const d = D();
    const semua = S.bilSelesai() === cfg.misi.length;
    tunjuk(`
        <div class="peta">
            <h2>Peta Kerajaan</h2>
            <p class="peta-sub">${semua ? 'Semua khazanah telah dikumpul! Pergi ke Istana Agung dan buka Peti Agung.' : 'Pilih lokasi yang terbuka. Lokasi seterusnya terbuka apabila misi sebelumnya selesai.'}</p>
            <div class="peta-gulung"><div class="peta-kanvas">
                <svg viewBox="0 0 100 100" preserveAspectRatio="none" class="laluan">
                    <polyline points="${[...KEDUDUKAN, KEDUDUKAN_ISTANA].map(([x, y]) => `${x},${y}`).join(' ')}" />
                </svg>
                ${cfg.misi.map((m, i) => {
                    const st = d.misi[i].selesai ? 'selesai' : S.misiTerbuka(i) ? 'terbuka' : 'kunci';
                    return `<button class="nod ${st}" data-i="${i}" style="left:${KEDUDUKAN[i][0]}%;top:${KEDUDUKAN[i][1]}%;--w:${hex(WARNA_PERMATA[i])}" ${st === 'kunci' ? 'disabled' : ''}>
                        <span class="huruf">${m.huruf}</span>
                        <span class="label">${esc(m.lokasi)}<small>${st === 'kunci' ? 'Terkunci' : st === 'selesai' ? m.permata + ' ✓' : m.fungsi}</small></span>
                    </button>`;
                }).join('')}
                <button class="nod agung ${semua ? 'terbuka' : 'kunci'}" data-p="agung" style="left:${KEDUDUKAN_ISTANA[0]}%;top:${KEDUDUKAN_ISTANA[1]}%" ${semua ? '' : 'disabled'}>
                    <span class="huruf">♛</span>
                    <span class="label">Istana Agung<small>${semua ? 'Buka Peti Agung' : 'Kumpul semua khazanah'}</small></span>
                </button>
            </div></div>
            ${innerWidth < 760 ? '<p class="peta-petua">Leret peta ke kiri dan kanan ›</p>' : ''}
            <div class="baris-butang">
                <button class="btn" data-bunyi data-p="menu">Menu Utama</button>
                ${semua ? '<button class="btn utama berkilau" data-p="agung-btn">Buka Peti Agung</button>' : ''}
            </div>
        </div>`, 'tengah');
    $$('.nod[data-i]:not([disabled])').forEach((b) => (b.onclick = () => { bunyi.klik(); masukLokasi(+b.dataset.i); }));
    // skrin sempit: tatal peta ke lokasi yang sedang terbuka
    const gulung = $('.peta-gulung');
    const sasar = $('.nod.terbuka') || $$('.nod.selesai').pop();
    if (gulung && sasar && gulung.scrollWidth > gulung.clientWidth) {
        gulung.scrollLeft = sasar.offsetLeft - gulung.clientWidth / 2;
    }
    $('[data-p=menu]').onclick = skrinMenu;
    $$('[data-p=agung], [data-p=agung-btn]').forEach((b) => !b.disabled && (b.onclick = () => { bunyi.klik(); petiAgung(); }));
}

// ------------------------------------------------------------------ eksplorasi
function masukLokasi(i) {
    const m = cfg.misi[i];
    const d = D();
    const r = world.binaLokasi(m.slug, i);
    world.lokasiSemasa = m.slug;
    world.letakPemain(d.watak, r.spawn);
    if (d.misi[i].selesai) {
        world.petiObj.terbuka = true;
        world.petiObj.lid.rotation.x = -1.9;
        if (world.tandaPeti) world.tandaPeti.visible = false;
    }
    // dua peti bonus syiling (simpanan lama tiada medan ini)
    const bonus = (d.misi[i].bonus ??= [false, false]);
    bonus.forEach((dibuka, k) => dibuka && world.bonusSudahDibuka(k));
    const bilBonus = () => bonus.filter(Boolean).length;
    hud(true);
    kawalan(true);
    tunjuk(`
        <div class="sepanduk">
            <div class="sep-huruf" style="--w:${hex(WARNA_PERMATA[i])}">${m.huruf}</div>
            <div><b>${esc(m.lokasi)}</b><span>${d.misi[i].selesai ? 'Khazanah sudah dikumpul. Kembali ke peta untuk misi seterusnya.' : `Langkah <b>${esc(m.fungsi)}</b>: ${esc(m.soalan)} Cari peti yang bercahaya.`}
                <em class="info-bonus" id="info-bonus">Peti bonus biru: ${bilBonus()}/2 dibuka</em></span></div>
        </div>
        <div class="arahan" id="arahan" hidden></div>
        ${world.tanpa3D ? `<div class="peti-2d">
            <button class="btn utama" data-peti="utama">${d.misi[i].selesai ? 'Peti khazanah sudah dibuka' : 'Buka Peti Khazanah'}</button>
            <button class="btn" data-peti="0">Peti bonus 1</button>
            <button class="btn" data-peti="1">Peti bonus 2</button>
            <p>Peranti ini tidak menyokong grafik 3D, jadi lokasi dipaparkan sebagai gambar. Semua misi dan markah tetap sama.</p>
        </div>` : ''}`, 'eksplor');
    world.onDekatPeti = (dekat, jenis) => {
        const a = $('#arahan');
        a.hidden = !dekat;
        if (dekat) a.innerHTML = `Tekan <kbd>E</kbd> atau butang <b>Interaksi</b> untuk membuka ${jenis === 'bonus' ? 'peti bonus syiling' : 'peti khazanah'}`;
    };
    world.onInteraksi = () => bukaCabaran(i);
    world.onBonus = (k) => {
        if (bonus[k]) return;
        const nilai = cfg.syiling_bonus ?? 20;
        bonus[k] = true;
        d.syiling += nilai;
        world.bukaBonus(k);
        bunyi.syiling();
        hud(true);
        simpan();
        $('#info-bonus').textContent = `Peti bonus biru: ${bilBonus()}/2 dibuka`;
        toast(`+${nilai} syiling bonus!${bilBonus() === 2 ? ' Semua peti bonus di sini sudah dibuka.' : ''}`);
    };
    world.onLompat = () => bunyi.lompat();
    if (world.tanpa3D) {
        latar('lokasi');
        $('#latar').style.setProperty('--gambar-lokasi', `url('/images/lokasi/${m.slug}.jpg')`);
        const kemas = () => {
            $('[data-peti=utama]').disabled = world.petiObj.terbuka;
            [0, 1].forEach((k) => ($(`[data-peti="${k}"]`).disabled = !!bonus[k]));
        };
        kemas();
        $('[data-peti=utama]').onclick = () => { if (!world.petiObj.terbuka) world.onInteraksi(); };
        [0, 1].forEach((k) => ($(`[data-peti="${k}"]`).onclick = () => { world.onBonus(k); kemas(); }));
        kemasPeti2D = kemas;
    }
}
let kemasPeti2D = () => {};

// ------------------------------------------------------------------ cabaran
function kataUntukMisi(i) {
    const p = bank.pengganggu;
    // isi daripada bank kandungan: kata kunci diambil daripada isi dan komponen itu sendiri
    let betul = bank.kandungan ? kataKunciIsi(bank.kandungan.isi, i) : [];
    if (betul.length < 4) {
        const k = bank.kata_kunci;
        betul = [...new Set([...betul, ...[0, 1, 2, 3, 4, 5, 6, 7].map((n) => k[(i * 3 + n) % k.length])])].slice(0, 4);
    }
    const kecil = new Set(betul.map((x) => x.toLowerCase()));
    const salah = [0, 1, 2, 3, 4, 5].map((n) => p[(i * 2 + n) % p.length]).filter((x) => !kecil.has(x.toLowerCase())).slice(0, 3);
    // susunan tetap bagi setiap isi dan komponen supaya pilihan tidak berubah apabila peti dibuka semula
    return { betul, semua: [...betul, ...salah].sort((a, b) => a.localeCompare(b, 'ms')) };
}

function bukaCabaran(i) {
    world.mode = 'ui';
    kawalan(false);
    $('#arahan').hidden = true;
    const misi = D().misi[i];
    if (misi.cubaan >= 1 && !misi.selesai) return ganjaran(i); // ayat sudah disemak sekali: terus buka peti
    const langkah = !misi.kataKunci ? 1 : !misi.frasa ? 2 : 3;
    renderCabaran(i, langkah);
}

function tutupCabaran() {
    tutupModal();
    world.mode = 'explore';
    kawalan(true);
    world.sasaranDekat = null; // paparkan semula arahan jika masih dekat
}

function kepalaCabaran(i, langkah) {
    const m = cfg.misi[i];
    return `
        <div class="cab-kepala">
            <div class="sep-huruf" style="--w:${hex(WARNA_PERMATA[i])}">${m.huruf}</div>
            <div><b>${esc(m.lokasi)} · ${esc(m.fungsi)}</b><span>${esc(m.soalan)} ${esc(m.huraian)}</span></div>
            <button class="tutup" data-c="tutup" aria-label="Tutup">✕</button>
        </div>
        <div class="cab-langkah">
            ${['Cari kata kunci', 'Susun frasa', 'Bina ayat'].map((t, n) => `<div class="${n + 1 === langkah ? 'aktif' : n + 1 < langkah ? 'siap' : ''}">${n + 1}. ${t}</div>`).join('')}
        </div>`;
}

function renderCabaran(i, langkah) {
    const misi = D().misi[i];
    if (langkah === 1) {
        const { betul, semua } = kataUntukMisi(i);
        bukaModal(`${kepalaCabaran(i, 1)}
            <p>Pilih <b>empat</b> kata kunci yang berkaitan dengan ${bank.kandungan ? `isi <b>${esc(bank.kandungan.isi.tajuk)}</b> bagi soalan <b>"${esc(cfg.misi[i].soalan)}"</b>` : `tema <b>${esc(bank.nama)}</b>`}.</p>
            <div class="cip-grup">${semua.map((k) => `<button class="cip" data-k="${esc(k)}">${esc(k)}</button>`).join('')}</div>
            <p class="maklum" id="maklum"></p>
            <p class="nota-sekali">Jawapan dihantar <b>sekali sahaja</b>. Markah dipaparkan di laporan akhir.</p>
            <div class="baris-butang"><button class="btn utama" data-c="semak">Hantar Jawapan</button></div>`, 'cabaran');
        $$('.cip', modal).forEach((c) => (c.onclick = () => { if (c.disabled) return; bunyi.klik(); c.classList.toggle('aktif'); }));
        const btn = $('[data-c=semak]', modal);
        btn.onclick = () => {
            const dipilih = $$('.cip.aktif', modal).map((c) => c.dataset.k);
            if (dipilih.length !== 4) {
                $('#maklum').innerHTML = `<span class="merah">Pilih tepat empat kata kunci (dipilih: ${dipilih.length}).</span>`;
                return;
            }
            misi.cubaanLain = (misi.cubaanLain || 0) + 1;
            const tepat = dipilih.filter((k) => betul.includes(k)).length;
            const ok = tepat === 4;
            misi.kataKunci = true;
            misi.kataKunciBetul = ok;
            misi.kataKunciPilih = dipilih;
            simpan();
            // satu cubaan: jawapan terus direkod, markah hanya dipaparkan di laporan akhir
            bunyi.klik();
            toast('Jawapan direkod.');
            renderCabaran(i, 2);
        };
    } else if (langkah === 2) {
        const frasa = bank.misi[i].frasa;
        let urutan = kocak(frasa.map((_, n) => n));
        if (urutan.every((x, n) => x === n)) urutan = [...urutan].reverse();
        bukaModal(`${kepalaCabaran(i, 2)}
            <p>Susun frasa supaya menjadi ayat <b>${esc(cfg.misi[i].fungsi)}</b>${bank.kandungan ? ` (komponen <b>${KOMPONEN[i]}</b>) bagi isi <b>${esc(bank.kandungan.isi.tajuk)}</b>` : ''} yang gramatis.</p>
            <div class="kotak-jawapan" id="jawapan"><span class="kabur">Tekan frasa di bawah mengikut urutan…</span></div>
            <div class="cip-grup" id="baki">${urutan.map((n) => `<button type="button" class="cip" data-f="${n}">${esc(frasa[n])}</button>`).join('')}</div>
            <p class="maklum" id="maklum"></p>
            <p class="nota-sekali">Jawapan dihantar <b>sekali sahaja</b>. Markah dipaparkan di laporan akhir.</p>
            <div class="baris-butang"><button type="button" class="btn utama" data-c="semak">Hantar Jawapan</button></div>`, 'cabaran');
        const kotakJ = $('#jawapan', modal), kotakB = $('#baki', modal), kabur = $('#jawapan .kabur', modal);
        let dikunci = false;
        // satu pendengar untuk semua frasa: lebih stabil pada iPhone/iPad berbanding lukis semula butang
        modal.querySelector('.modal-kotak').addEventListener('click', (e) => {
            const c = e.target.closest('.cip[data-f]');
            if (!c || dikunci) return;
            try { bunyi.klik(); } catch { /* bunyi tidak wajib */ }
            (c.parentElement === kotakB ? kotakJ : kotakB).appendChild(c);
            c.classList.toggle('aktif', c.parentElement === kotakJ);
            kabur.hidden = kotakJ.querySelector('.cip') !== null;
        });
        const btn = $('[data-c=semak]', modal);
        btn.onclick = () => {
            const jawapan = [...kotakJ.querySelectorAll('.cip')].map((c) => +c.dataset.f);
            if (jawapan.length < frasa.length) {
                $('#maklum').innerHTML = '<span class="merah">Gunakan semua frasa.</span>';
                return;
            }
            misi.cubaanLain = (misi.cubaanLain || 0) + 1;
            const ok = jawapan.every((x, n) => frasa[x] === frasa[n]);
            misi.frasa = true;
            misi.frasaBetul = ok;
            misi.frasaJawapan = jawapan.map((x) => frasa[x]).join(' ');
            simpan();
            dikunci = true;
            bunyi.klik();
            toast('Jawapan direkod.');
            renderCabaran(i, 3);
        };
    } else {
        const m = cfg.misi[i];
        bukaModal(`${kepalaCabaran(i, 3)}
            <p>Jawab soalan <b>"${esc(m.soalan)}"</b> dengan <b>ayat anda sendiri</b> ${bank.kandungan ? `bagi isi <b>${esc(bank.kandungan.isi.tajuk)}</b>` : `bertemakan <b>${esc(bank.nama)}</b>`}. Parafrasa yang betul diterima. Gunakan penanda seperti <i>${m.penanda.slice(0, 3).map(esc).join(', ')}</i>.</p>
            <div class="rujukan">Kata kunci: ${kataUntukMisi(i).betul.map((k) => `<span>${esc(k)}</span>`).join('')}</div>
            <textarea id="ayat" rows="3" maxlength="600" placeholder="Taip ayat anda di sini…">${esc(misi.ayat)}</textarea>
            <div id="hasil"></div>
            <p class="nota-sekali">Ayat dihantar <b>sekali sahaja</b>. Peti akan dibuka dan markah dipaparkan di laporan akhir.</p>
            <div class="baris-butang"><button class="btn utama" data-c="semak">Hantar Ayat</button></div>`, 'cabaran');
        $('#ayat').focus();
        $('[data-c=semak]', modal).onclick = () => semakAyat(i);
    }
    $('[data-c=tutup]', modal).onclick = () => { bunyi.klik(); tutupCabaran(); };
}

async function semakAyat(i) {
    const misi = D().misi[i];
    const ayat = $('#ayat').value;
    const btn = $('[data-c=semak]', modal);
    if (!ayat.trim()) {
        $('#hasil').innerHTML = '<p class="maklum"><span class="merah">Tulis ayat anda dahulu.</span></p>';
        return;
    }
    btn.disabled = true;
    $('#ayat').readOnly = true;
    btn.textContent = 'Menghantar…';
    misi.cubaan += 1;
    misi.ayat = ayat;
    if (api.online && D().dicipta === false) await segerak(); // pastikan rekod pemain wujud supaya jawapan sampai kepada guru
    const payload = { tema: D().tema, isi: D().isiId ?? null, urutan: i, ayat, cubaan: misi.cubaan, token: D().token };
    const r = (await api.semak(payload)) || semakOffline(cfg, bank, i, ayat, misi.cubaan);
    misi.markah = r.markah;
    misi.pertama = r.status === 'betul'; // satu cubaan sahaja: 1 markah jika betul, 0 jika salah
    misi.statusAyat = r.status;
    misi.catatan = [...(r.isu || [])].slice(0, 3);
    simpan();
    // jawapan terus direkod; murid tidak melihat betul/salah sehingga laporan akhir
    ganjaran(i);
}

async function ganjaran(i) {
    const d = D();
    const m = cfg.misi[i];
    tutupModal();
    world.mode = 'cutscene';
    bunyi.peti();
    const pertama = !d.misi[i].selesai;
    await world.bukaPeti(i);
    if (pertama) {
        d.misi[i].selesai = true;
        d.syiling += cfg.syiling_per_misi;
        bunyi.syiling();
    }
    simpan();
    hud(true);
    bukaModal(`
        <div class="ganjaran">
            <div class="permata-besar" style="--w:${hex(WARNA_PERMATA[i])}"></div>
            <h2>Khazanah ${esc(m.permata)} diperoleh!</h2>
            <p>${pertama ? `+${cfg.syiling_per_misi} syiling` : 'Syiling hanya diberikan sekali.'} · Ayat ${m.huruf} telah disimpan.</p>
            <p class="markah-komponen">Jawapan anda telah direkod. Markah dipaparkan di laporan akhir.</p>
            <blockquote>${esc(d.misi[i].ayat)}</blockquote>
            ${S.bilSelesai() === cfg.misi.length ? '<p class="seterusnya-nota"><b>Semua khazanah dikumpul!</b> Tekan Seterusnya, kemudian pilih <b>Istana Agung</b> pada peta untuk membuka Peti Agung.</p>' : ''}
            <div class="baris-butang">
                <button class="btn" data-g="jelajah">Terus menjelajah</button>
                <button class="btn utama" data-g="seterusnya">Seterusnya</button>
            </div>
        </div>`);
    $('[data-g=seterusnya]', modal).onclick = () => { bunyi.klik(); skrinPeta(); };
    $('[data-g=jelajah]', modal).onclick = () => { bunyi.klik(); tutupModal(); world.mode = 'explore'; kawalan(true); if (world.tanpa3D) kemasPeti2D(); };
}

// ------------------------------------------------------------------ peti agung dan manuskrip
async function petiAgung() {
    tunjuk('');
    hud(false);
    world.lokasiSemasa = 'agung';
    world.binaPetiAgung(cfg.misi.length);
    bunyi.peti();
    await world.cantumPermata();
    bunyi.betul();
    skrinManuskrip();
}

function skrinManuskrip(hasil = null) {
    const d = D();
    if (!d.manuskrip) d.manuskrip = d.misi.map((m) => (m.ayat || "").trim());
    tunjuk(`
        <div class="manuskrip">
            <div class="manu-kepala">
                <div class="logo-kecil">Manuskrip Agung KEMBARA</div>
                <h2>${esc(bank.tajuk)}</h2>
                <p>Baca dan sunting keenam-enam ayat anda. Pastikan idea bersambung dan tema konsisten, kemudian tekan <b>Semakan Akhir</b>. Semakan akhir dibuat <b>sekali sahaja</b>: ayat betul 1 markah, ayat salah 0 markah.</p>
            </div>
            <div class="manu-isi">
                ${cfg.misi.map((m, i) => {
                    const h = hasil?.ayat?.[i];
                    const ok = h?.status === 'betul';
                    return `<label class="manu-ayat ${h ? h.status : ''}">
                        <span class="manu-huruf" style="--w:${hex(WARNA_PERMATA[i])}">${m.huruf}</span>
                        <span class="manu-fungsi">${esc(m.fungsi)}${h ? (ok ? ' · <b class="tanda-betul">✓ betul (1 markah)</b>' : ' · <b class="tanda-salah">✗ betulkan ayat ini sahaja</b>') : ''} <i>${esc(m.soalan)}</i></span>
                        <textarea data-i="${i}" rows="2" ${ok ? 'readonly title="Komponen ini sudah betul"' : ''}>${esc(d.manuskrip[i])}</textarea>
                        ${h && h.status !== 'betul' ? `<small>${h.isu.map(esc).join(' ')}</small>` : ''}
                    </label>`;
                }).join('')}
            </div>
            <div class="manu-pratonton"><b>Pratonton perenggan</b><p id="perenggan"></p></div>
            <div class="baris-butang manu-tindakan">
                <button class="btn" data-bunyi data-x="peta">Kembali ke Peta</button>
                <button class="btn" data-bunyi data-x="salin">Salin Perenggan</button>
                <button class="btn utama" data-x="semak">Semakan Akhir</button>
            </div>
        </div>`, 'tengah gulung');
    const pratonton = () => ($('#perenggan').textContent = d.manuskrip.filter(Boolean).join(' '));
    $$('.manu-isi textarea').forEach((t) => (t.oninput = () => { d.manuskrip[+t.dataset.i] = t.value; S.simpan(); pratonton(); }));
    pratonton();
    $('[data-x=peta]').onclick = () => { world.lokasiSemasa = null; skrinPeta(); };
    $('[data-x=salin]').onclick = salinPerenggan;
    // auto-besar kotak teks supaya seluruh ayat kelihatan tanpa tatal dalaman
    const besar = (t) => { t.style.height = 'auto'; t.style.height = `${t.scrollHeight + 2}px`; };
    $$('.manu-isi textarea').forEach((t) => { besar(t); t.addEventListener('input', () => besar(t)); });
    // selepas semakan gagal: bawa murid ke ayat pertama yang perlu dibaiki
    const jalankanSemakan = async (btn) => {
        btn.disabled = true;
        btn.textContent = 'Menyemak…';
        const ayat = d.manuskrip.map((s) => s.trim());
        if (api.online && d.dicipta === false) await segerak();
        const r = (await api.semakanAkhir({ tema: d.tema, isi: d.isiId ?? null, ayat, token: d.token })) || semakanAkhirOffline(cfg, bank, ayat);
        const betul = r.ayat.filter((a) => a.status === 'betul').length;
        d.akhir = { markah: r.markah, lulus: r.lulus, betul, status: r.ayat.map((a) => a.status), tarikh: new Date().toISOString() };
        if (d.isiId) d.rekodIsi = { ...(d.rekodIsi || {}), [d.isiId]: { pertama: markahPertama(), akhir: betul } };
        simpan();
        if (r.lulus) bunyi.betul(); else bunyi.salah();
        skrinLaporan();
    };
    $('[data-x=semak]').onclick = (e) => {
        const btn = e.currentTarget;
        const kosong = d.manuskrip.filter((x) => !x.trim()).length;
        bukaModal(`<h2>Hantar Semakan Akhir?</h2>
            <p>Semakan akhir dibuat <b>sekali sahaja</b>. Selepas ini markah direkodkan dan anda terus ke laporan.${kosong ? ` <b class="merah">${kosong} ayat masih kosong (0 markah).</b>` : ''}</p>
            <div class="baris-butang"><button class="btn" data-j="batal">Semak Lagi</button><button class="btn utama" data-j="ya">Hantar</button></div>`);
        $('[data-j=batal]', modal).onclick = () => { bunyi.klik(); tutupModal(); };
        $('[data-j=ya]', modal).onclick = () => { tutupModal(); jalankanSemakan(btn); };
    };
}

// Cadangan pemarkahan Bank Kandungan: 1 markah setiap komponen (6 setiap isi, 18 setiap subtopik)
function markahPertama() {
    return D().misi.filter((m) => m.pertama).length;
}

function markahSubtopik() {
    const k = bank?.kandungan;
    if (!k) return null;
    const rekod = D().rekodIsi || {};
    const siap = k.topik.isi.filter((x) => rekod[x.id]);
    return { siap: siap.length, akhir: siap.reduce((a, x) => a + rekod[x.id].akhir, 0), pertama: siap.reduce((a, x) => a + rekod[x.id].pertama, 0), seterusnya: k.topik.isi.find((x) => !rekod[x.id]) };
}

function hasilTeks() {
    const d = D();
    return [
        'KEMBARA: Misteri Enam Khazanah — Manuskrip Agung',
        `Nama: ${d.nama}`,
        bank.kandungan ? `${labelTingkatan(bank.kandungan.tingkatan)} · ${bank.kandungan.id} · ${bank.tajuk} · Isi: ${bank.kandungan.isi.tajuk}` : `Tema: ${bank.nama} — ${bank.tajuk}`,
        `Markah akhir: ${d.akhir?.markah ?? '-'} / 100`,
        '',
        d.manuskrip.join(' '),
    ].join('\n');
}

function teksSalinan() {
    const d = D();
    return [
        `KEMBARA — Manuskrip Agung`,
        `Nama: ${d.nama}`,
        bank.kandungan ? `${labelTingkatan(bank.kandungan.tingkatan)} · ${bank.kandungan.id} · ${bank.tajuk} · Isi: ${bank.kandungan.isi.tajuk}` : `Tema: ${bank.nama} (${bank.tajuk})`,
        `Markah keseluruhan: ${d.akhir?.markah ?? '-'} / 100`,
        '',
        'Perenggan:',
        d.manuskrip.map((x) => x.trim()).filter(Boolean).join(' '),
        '',
        'Ikut langkah KEMBARA:',
        ...cfg.misi.map((m, i) => `${m.huruf} (${m.fungsi}): ${(d.manuskrip[i] || '').trim()}`),
    ].join('\n');
}

async function salinPerenggan() {
    const teks = teksSalinan();
    let ok = false;
    try {
        await navigator.clipboard.writeText(teks);
        ok = true;
    } catch {
        // pelayar lama / iPad tanpa izin papan klip: guna textarea sementara
        const t = document.createElement('textarea');
        t.value = teks;
        t.setAttribute('readonly', '');
        t.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
        document.body.appendChild(t);
        t.select();
        t.setSelectionRange(0, teks.length);
        try { ok = document.execCommand('copy'); } catch { ok = false; }
        t.remove();
    }
    if (ok) {
        bunyi.betul();
        toast('Perenggan disalin! Tampal (paste) dalam WhatsApp atau Google Classroom untuk dihantar kepada guru.');
    } else {
        bunyi.salah();
        bukaModal(`<h2>Salin perenggan</h2><p>Tekan lama pada teks di bawah, pilih semua, kemudian salin.</p>
            <textarea class="salinan" readonly rows="10">${esc(teks)}</textarea>
            <div class="baris-butang"><button class="btn utama" data-tutup>Tutup</button></div>`);
    }
}

function simpanHasil() {
    const blob = new Blob([hasilTeks()], { type: 'text/plain;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `kembara-${D().nama.replace(/\s+/g, '-').toLowerCase()}.txt`;
    a.click();
    URL.revokeObjectURL(a.href);
}

function skrinLaporan() {
    const d = D();
    const cubaan = d.misi.reduce((s, m) => s + m.cubaan + (m.cubaanLain || 0), 0);
    const cubaanAyat = d.misi.reduce((s, m) => s + m.cubaan, 0);
    const layak = !!d.akhir && S.bilSelesai() === cfg.misi.length;
    const k = bank.kandungan;
    const sub = markahSubtopik();
    const rekod = k ? d.rekodIsi?.[k.id] : null;
    tunjuk(`
        <div class="panel panel-lebar laporan">
            <div class="logo-kecil">Laporan Pengembaraan</div>
            <h2>${esc(d.nama)}</h2>
            ${k ? `<p class="laporan-isi">${labelTingkatan(k.tingkatan)} · ${esc(k.id)} · ${esc(bank.tajuk)} · Isi: <b>${esc(k.isi.tajuk)}</b></p>` : ''}
            <div class="statistik">
                ${k ? `<div><b>${rekod?.akhir ?? '-'}/6</b><span>Markah isi<br><small>1 markah setiap komponen · ${rekod?.pertama ?? markahPertama()}/6 ayat betul semasa membuka peti</small></span></div>
                <div><b>${sub.akhir}/18</b><span>Markah subtopik<br><small>${sub.siap}/3 isi selesai</small></span></div>` : ''}
                <div><b>${d.akhir?.markah ?? '-'}</b><span>Markah keseluruhan</span></div>
                <div><b>${cubaan}</b><span>Jumlah percubaan<br><small>${cubaanAyat} semakan ayat</small></span></div>
                <div><b>${S.bilSelesai()}/${cfg.misi.length}</b><span>Khazanah</span></div>
                <div><b>${d.syiling}</b><span>Syiling</span></div>
            </div>
            <div class="laporan-permata">${cfg.misi.map((m, i) => `<div class="slot ada" style="--w:${hex(WARNA_PERMATA[i])}"><span>${m.huruf}</span></div>`).join('')}</div>
            <div class="manu-pratonton"><b>Hasil penulisan — ${esc(bank.tajuk)}</b><p>${esc(d.manuskrip.join(' '))}</p>
                ${d.akhir?.status ? `<ol class="komponen-hasil">${cfg.misi.map((m, i) => { const ok = d.akhir.status[i] === 'betul'; return `<li class="${ok ? 'betul' : 'salah'}"><span>${KOMPONEN[i] ?? m.huruf}</span><em class="teks">${esc((d.manuskrip[i] || '').trim() || '(kosong)')}</em><b>${ok ? '✓ 1' : '✗ 0'}</b></li>`; }).join('')}</ol>` : ''}</div>
            ${d.akhir ? keputusanBahagian() : ''}
            ${k ? `<div class="manu-pratonton perenggan-model"><b>Perenggan lengkap (contoh model) — ${esc(k.isi.tajuk)}</b>
                <ol class="komponen-model">${k.isi.ayat.map((a, i) => `<li><span>${KOMPONEN[i]}</span> ${esc(a)}</li>`).join('')}</ol>
                <p>${esc(k.isi.ayat.join(' '))}</p>
                <small>Bandingkan dengan perenggan anda. Parafrasa yang betul tetap diterima.</small></div>` : ''}
            <div class="seterusnya">
                <h3>Apa yang perlu dibuat sekarang?</h3>
                <ol>
                    <li><b>Salin perenggan</b> anda, kemudian tampal dan hantar kepada guru (WhatsApp atau Google Classroom) untuk <b>semakan bersama guru</b>.${d.token ? ' Guru juga boleh melihat manuskrip ini di halaman guru.' : ''}</li>
                    <li>${layak ? '<b>Lihat dan cetak sijil</b> Pahlawan Bahasa anda.' : 'Lengkapkan semua khazanah untuk mendapat sijil.'}</li>
                    <li>${sub?.seterusnya ? `Teruskan ke <b>isi seterusnya</b> (${esc(sub.seterusnya.tajuk)}) untuk melengkapkan subtopik (18 markah).` : 'Mahu berlatih lagi? Pilih <b>Topik Baharu</b> dan kembara semula dengan tajuk lain.'}</li>
                </ol>
            </div>
            <div class="baris-butang">
                <button class="btn utama" data-bunyi data-l="salin">Salin Perenggan</button>
                ${layak ? '<button class="btn utama berkilau" data-l="sijil">Lihat Sijil</button>' : ''}
                ${sub?.seterusnya ? `<button class="btn utama" data-bunyi data-l="isi-lagi">Isi Seterusnya: ${esc(sub.seterusnya.tajuk)}</button>` : ''}
                <button class="btn" data-bunyi data-l="simpan">Muat Turun (.txt)</button>
                <button class="btn" data-bunyi data-l="baharu">Topik Baharu</button>
                <button class="btn" data-bunyi data-l="menu">Menu Utama</button>
            </div>
        </div>`, 'tengah gulung');
    butangAkhir();
    const s = $('[data-l=sijil]');
    if (s) s.onclick = () => { bunyi.klik(); skrinSijil(); };
}

// laporan akhir: markah setiap bahagian cabaran peti, dengan jawapan betul bagi yang salah
function keputusanBahagian() {
    const d = D();
    const tanda = (ok) => `<b class="${ok ? 'ya' : 'tidak'}">${ok ? '✓ 1' : '✗ 0'}</b>`;
    const jumlah = d.misi.reduce((s, m) => s + (m.kataKunciBetul ? 1 : 0) + (m.frasaBetul ? 1 : 0) + (m.pertama ? 1 : 0), 0);
    return `<div class="manu-pratonton keputusan-bahagian">
        <b>Markah cabaran peti: ${jumlah}/${d.misi.length * 3}</b>
        <small>Setiap bahagian dijawab sekali. Betul 1 markah, salah 0 markah. Tekan setiap langkah untuk melihat jawapan.</small>
        ${cfg.misi.map((m, i) => {
            const x = d.misi[i];
            const kata = kataUntukMisi(i).betul;
            const frasa = bank.misi[i]?.frasa || [];
            return `<details class="kb-misi"${i === 0 ? ' open' : ''}>
                <summary><span class="manu-huruf" style="--w:${hex(WARNA_PERMATA[i])}">${m.huruf}</span><span class="kb-nama">${esc(m.fungsi)}</span>
                    <span class="kb-ringkas">${tanda(x.kataKunciBetul)}${tanda(x.frasaBetul)}${tanda(x.pertama)}</span></summary>
                <ul>
                    <li>${tanda(x.kataKunciBetul)} <span>Kata kunci${x.kataKunciBetul ? '' : `. Jawapan betul: <em>${kata.map(esc).join(', ')}</em>`}</span></li>
                    <li>${tanda(x.frasaBetul)} <span>Susun frasa${x.frasaBetul ? '' : `. Ayat betul: <em>${esc(frasa.join(' '))}</em>`}</span></li>
                    <li>${tanda(x.pertama)} <span>Bina ayat: <em>${esc(x.ayat || '(kosong)')}</em>${!x.pertama && x.catatan?.length ? `<small>${x.catatan.map(esc).join(' ')}</small>` : ''}</span></li>
                </ul>
            </details>`;
        }).join('')}
    </div>`;
}

function butangAkhir() {
    const pada = (k, fn) => { const b = $(`[data-l=${k}]`); if (b) b.onclick = fn; };
    pada('simpan', simpanHasil);
    pada('salin', salinPerenggan);
    pada('menu', skrinMenu);
    pada('isi-lagi', () => {
        const sub = markahSubtopik();
        if (!sub?.seterusnya) return;
        tutupModal();
        hud(false);
        kawalan(false);
        world.modLatar();
        latar('kampung');
        tunjuk('<div class="panel"><h2>Memuatkan isi seterusnya…</h2></div>', 'tengah');
        mulaIsi(sub.seterusnya.id);
    });
    pada('baharu', () => {
        const { nama, watak, murid_id, kelas, tingkatan, rekodIsi } = D();
        S.reset({ nama, watak, murid_id: murid_id ?? null, kelas: kelas ?? null, tingkatan, rekodIsi: rekodIsi || {} });
        tutupModal();
        hud(false);
        kawalan(false);
        world.modLatar();
        latar('kampung');
        skrinTema(); // dahulu skrin dikosongkan selepas ini, jadi hanya latar kampung kelihatan
    });
}

function skrinSijil() {
    const d = D();
    const tarikh = new Date(d.akhir?.tarikh || Date.now()).toLocaleDateString('ms-MY', { day: 'numeric', month: 'long', year: 'numeric' });
    tunjuk(`
        <div class="sijil-bungkus">
            <div class="sijil" id="sijil">
                <div class="sijil-bingkai">
                    <div class="logo-kecil">Kerajaan KEMBARA</div>
                    <h1>Sijil Pahlawan Bahasa</h1>
                    <p>Dengan ini diperakui bahawa</p>
                    <div class="sijil-nama">${esc(d.nama)}</div>
                    <p>telah berjaya mengumpul enam khazanah KEMBARA dan menyiapkan Manuskrip Agung bertajuk</p>
                    <div class="sijil-tajuk">"${esc(bank.tajuk)}"</div>
                    <div class="lencana">
                        <svg viewBox="0 0 100 100"><polygon points="50,4 61,36 96,36 68,57 78,92 50,71 22,92 32,57 4,36 39,36" /></svg>
                        <span>Pahlawan<br>Bahasa</span>
                    </div>
                    <div class="sijil-kaki">
                        <div><b>${d.akhir?.markah}/100</b><span>Markah</span></div>
                        <div><b>${tarikh}</b><span>Tarikh</span></div>
                        <div><b>Penjaga Khazanah</b><span>Tandatangan</span></div>
                    </div>
                </div>
            </div>
            <div class="baris-butang tiada-cetak">
                <button class="btn utama" data-bunyi data-l="cetak">Cetak Sijil</button>
                <button class="btn" data-bunyi data-l="salin">Salin Perenggan</button>
                <button class="btn" data-bunyi data-l="laporan">Kembali ke Laporan</button>
                <button class="btn" data-bunyi data-l="baharu">Topik Baharu</button>
                <button class="btn" data-bunyi data-l="menu">Menu Utama</button>
            </div>
        </div>`, 'tengah gulung');
    butangAkhir();
    $('[data-l=cetak]').onclick = () => window.print();
    $('[data-l=laporan]').onclick = skrinLaporan;
}

// ------------------------------------------------------------------ sambung
const AWALAN = 'kembara.simpanan';

// Sambung Permainan: murid masukkan semula nama dan kelas; kemajuan terkini dicari dalam peranti dan di pelayan
async function skrinSambung() {
    const semasa = S.ada() ? S.muat() : null;
    tutupModal();
    world.modLatar();
    latar('kampung');
    const senarai = await muatMurid();
    tunjuk(`
        <div class="panel panel-kanan panel-watak">
            <h2>Sambung Permainan</h2>
            <p>Masukkan nama dan kelas yang anda daftarkan. Permainan akan disambung dari bahagian terakhir.</p>
            ${htmlPilihMurid(senarai, { muridId: semasa?.murid_id ?? null, nama: semasa?.nama || '', kelas: semasa?.kelas || '' })}
            <p class="ralat" id="ralat"></p>
            <div class="baris-butang">
                <button class="btn" data-bunyi data-k="kembali">Kembali</button>
                <button class="btn utama" data-bunyi data-k="sambung">Sambung</button>
            </div>
        </div>`, 'tengah');
    const bacaNama = sediaPilihMurid(senarai, { muridId: semasa?.murid_id ?? null });
    if (!senarai.length && !semasa) $('#nama')?.focus();
    $('[data-k=kembali]').onclick = skrinMenu;
    $('[data-k=sambung]').onclick = async (e) => {
        const btn = e.currentTarget;
        const r = bacaNama();
        if (r.ralat) return ($('#ralat').textContent = r.ralat);
        const k = kunciPemain(r.nama, r.kelas);
        btn.disabled = true;
        btn.textContent = 'Mencari rekod…';
        $('#ralat').textContent = '';
        const calon = [];
        if (semasa && kunciPemain(semasa.nama, semasa.kelas) === k) calon.push({ d: semasa, sini: true });
        const lain = ambilPemainLain(AWALAN, k);
        if (lain) calon.push({ d: lain });
        const pelayan = api.online ? await api.cariSimpanan(r.nama, r.kelas, r.murid_id) : null;
        if (pelayan?.kemajuan) calon.push({ d: { ...pelayan.kemajuan, token: pelayan.token, dicipta: true }, masa: pelayan.kemajuan.dikemaskini || pelayan.dikemaskini });
        const pilih = terbaharu(calon.filter((c) => c.d.tema && c.d.nama));
        if (!pilih) {
            btn.disabled = false;
            btn.textContent = 'Sambung';
            $('#ralat').textContent = api.online
                ? 'Rekod tidak dijumpai untuk nama dan kelas ini. Semak ejaan nama dan kelas, atau tekan Kembali dan pilih Mula Permainan.'
                : 'Tiada rekod dalam peranti ini untuk nama dan kelas ini. Sambung ke internet untuk mencari rekod anda di pelayan.';
            return;
        }
        if (!pilih.sini) {
            if (semasa?.nama) {
                await segerak(); // hantar dahulu kemajuan murid sebelumnya
                if (kunciPemain(semasa.nama, semasa.kelas) !== k) simpanPemainLain(AWALAN, S.mentah() || semasa);
            }
            S.ganti(pilih.d);
            if (!D().token) { D().token = uuid(); D().dicipta = false; S.simpan(); }
        }
        buangPemainLain(AWALAN, k);
        segerak();
        btn.textContent = 'Memuatkan…';
        await sambung();
        if ($('[data-k=sambung]')) { btn.disabled = false; btn.textContent = 'Sambung'; }
        else toast(`Selamat kembali, ${D().nama}! Permainan disambung dari bahagian terakhir.`);
    };
}

async function sambung() {
    const d = S.muat();
    bank = terapIsi(await api.bank(d.tema), d.isiId);
    if (!bank) {
        toast('Bank soalan tidak dapat dimuatkan.');
        return;
    }
    if (d.akhir) return skrinLaporan();
    world.lokasiSemasa = null;
    skrinPeta();
}

// ------------------------------------------------------------------ kawalan sentuh
function sediaKawalanSentuh() {
    const pad = $('#joystick');
    const tombol = $('#joystick i');
    let id = null;
    const set = (e) => {
        const r = pad.getBoundingClientRect();
        let x = (e.clientX - r.left - r.width / 2) / (r.width / 2);
        let y = (e.clientY - r.top - r.height / 2) / (r.height / 2);
        const l = Math.hypot(x, y);
        if (l > 1) { x /= l; y /= l; }
        tombol.style.transform = `translate(${x * 35}px, ${y * 35}px)`;
        world.input.x = x;
        world.input.y = -y;
    };
    pad.addEventListener('pointerdown', (e) => { id = e.pointerId; pad.setPointerCapture(id); set(e); e.stopPropagation(); });
    pad.addEventListener('pointermove', (e) => e.pointerId === id && set(e));
    const lepas = () => { id = null; world.input.x = 0; world.input.y = 0; tombol.style.transform = ''; };
    pad.addEventListener('pointerup', lepas);
    pad.addEventListener('pointercancel', lepas);

    // pointerdown + preventDefault: tindak balas segera pada skrin sentuh, dan butang tidak
    // mengambil fokus (jika tidak, kekunci Space/Enter akan 'menekan' butang itu sekali lagi)
    const tekan = (sel, fn) => {
        const b = $(sel);
        b.tabIndex = -1;
        b.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); fn(b); });
    };
    tekan('[data-b=lari]', (b) => {
        world.input.lari = !world.input.lari;
        b.classList.toggle('aktif', world.input.lari);
        b.textContent = world.input.lari ? 'Lari ✓' : 'Lari';
        bunyi.klik();
        toast(world.input.lari ? 'Mod lari: HIDUP. Bergerak dengan WASD atau joystick.' : 'Mod lari: MATI.');
    });
    tekan('[data-b=lompat]', () => (world.input.lompat = true));
    tekan('[data-b=interaksi]', () => world.interaksi());

    let akhirMaklum = 0;
    world.onTiadaInteraksi = ({ terbuka, jarak }) => {
        if (Date.now() - akhirMaklum < 1500) return;
        akhirMaklum = Date.now();
        bunyi.salah();
        toast(terbuka
            ? 'Semua peti di sini sudah dibuka. Tekan Peta untuk misi seterusnya.'
            : `Tiada apa untuk diinteraksi. Peti terdekat kira-kira ${jarak} langkah lagi: ikut cahaya kuning atau biru.`);
    };
}

// ------------------------------------------------------------------ mula
// Butang Home (talian.js): simpan sekarang sebelum keluar
window.KembaraSimpan = async () => {
    if (!D()?.nama || !D().tema) return;
    S.simpan();
    await segerak();
};

async function mula() {
    world = new World($('#kanvas'));
    cfg = await api.config();
    if (!cfg) {
        $('#memuat')?.remove();
        tunjuk('<div class="panel"><h2>Tidak dapat memuatkan permainan</h2><p>Semak sambungan internet dan muat semula halaman. Selepas permainan dibuka sekali secara online, ia boleh dimainkan offline.</p></div>', 'tengah');
        return;
    }
    sediaKawalanSentuh();
    if (S.ada()) {
        S.muat();
        // simpanan lama yang dimulakan offline (tiada token): jana token supaya boleh disegerakkan
        if (!D().token) { D().token = uuid(); D().dicipta = false; S.simpan(); }
    }
    segerak();
    window.addEventListener('online', () => segerak());
    // simpan bank soalan semua topik dalam peranti supaya mana-mana topik boleh dimainkan offline
    (async () => { for (const t of semuaTema()) if (api.online && !api.adaBank(t)) await api.bank(t); })();
    setInterval(() => { if (api.tertunda() || D().dicipta === false) segerak(); }, 60000);
    $('#memuat')?.remove();
    skrinMenu();
}

mula();
