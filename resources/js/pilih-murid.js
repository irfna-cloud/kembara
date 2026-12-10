// Pilih nama murid daripada senarai guru (dikongsi Game 1 dan Game 2).
// Jika guru belum memasukkan senarai, murid menaip nama seperti biasa.
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const TANPA = '__tanpa__';

export async function muatMurid() {
    try {
        const r = await fetch('/api/murid', { headers: { Accept: 'application/json' } });
        return r.ok ? await r.json() : [];
    } catch {
        return [];
    }
}

const kelasDari = (senarai) => [...new Set(senarai.map((m) => m.kelas || TANPA))];

/** HTML medan nama. `kelasMedan` = kelas CSS label medan dalam permainan itu. */
export function htmlPilihMurid(senarai, { muridId = null, nama = '', kelasMedan = 'medan', placeholder = 'Tulis nama anda' } = {}) {
    const bebas = `<label class="${kelasMedan}" id="pm-bebas" ${senarai.length ? 'hidden' : ''}>${senarai.length ? 'Tulis nama penuh' : 'Nama'}
        <input id="nama" maxlength="40" value="${esc(muridId ? '' : nama)}" placeholder="${esc(placeholder)}" autocomplete="off"></label>`;
    if (!senarai.length) return bebas;
    const kelas = kelasDari(senarai);
    const pilihan = senarai.find((m) => m.id === muridId);
    return `<div class="pilih-murid">
        ${kelas.length > 1 ? `<label class="${kelasMedan}">Kelas
            <select id="pm-kelas"><option value="">Pilih kelas</option>${kelas.map((k) => `<option value="${esc(k)}" ${pilihan && (pilihan.kelas || TANPA) === k ? 'selected' : ''}>${k === TANPA ? 'Tanpa kelas' : esc(k)}</option>`).join('')}</select></label>` : ''}
        <label class="${kelasMedan}">Nama<select id="pm-nama"></select></label>
        <label class="pm-tiada"><input type="checkbox" id="pm-tiada"> Nama saya tiada dalam senarai</label>
        ${bebas}
    </div>`;
}

/** Pasang tingkah laku; pulangkan fungsi yang memberi { murid_id, nama } atau { ralat }. */
export function sediaPilihMurid(senarai, { muridId = null } = {}) {
    const $ = (s) => document.querySelector(s);
    if (!senarai.length) {
        return () => {
            const nama = $('#nama').value.trim().replace(/\s+/g, ' ');
            return nama.length < 2 ? { ralat: 'Sila masukkan nama (sekurang-kurangnya 2 huruf).' } : { murid_id: null, nama };
        };
    }
    const selKelas = $('#pm-kelas'), selNama = $('#pm-nama'), tiada = $('#pm-tiada'), bebas = $('#pm-bebas');
    const isi = () => {
        const k = selKelas ? selKelas.value : null;
        const nama = senarai.filter((m) => !selKelas || (k && (m.kelas || TANPA) === k));
        selNama.innerHTML = `<option value="">${selKelas && !k ? 'Pilih kelas dahulu' : 'Pilih nama kamu'}</option>` +
            nama.map((m) => `<option value="${m.id}" ${m.id === muridId ? 'selected' : ''}>${esc(m.nama)}</option>`).join('');
        selNama.disabled = !nama.length;
    };
    selKelas?.addEventListener('change', isi);
    tiada.addEventListener('change', () => {
        bebas.hidden = !tiada.checked;
        selNama.disabled = tiada.checked;
        if (selKelas) selKelas.disabled = tiada.checked;
        if (tiada.checked) $('#nama').focus();
        else isi();
    });
    isi();
    return () => {
        if (tiada.checked) {
            const nama = $('#nama').value.trim().replace(/\s+/g, ' ');
            return nama.length < 2 ? { ralat: 'Sila tulis nama penuh (sekurang-kurangnya 2 huruf).' } : { murid_id: null, nama };
        }
        const m = senarai.find((x) => String(x.id) === selNama.value);
        return m ? { murid_id: m.id, nama: m.nama } : { ralat: 'Sila pilih nama kamu daripada senarai.' };
    };
}
