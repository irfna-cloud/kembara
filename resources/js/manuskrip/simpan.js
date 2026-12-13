// Simpanan game kedua dalam peranti + penyegerakan rekod ke pelayan (Supabase) tanpa rekod berganda.
const KUNCI = 'kembara.manuskrip.v1';
const csrf = () => document.querySelector('meta[name="csrf-token"]')?.content;

export const uid = () =>
    (crypto.randomUUID?.() || 'x' + Date.now().toString(36) + Math.random().toString(36).slice(2)).slice(0, 40);

function kosong() {
    return { peranti: uid(), murid_id: null, nama: '', watak: 'aisyah', buka: { arena: 1, pulih: 1 }, rekod: [], sesi: null };
}

export const S = { d: kosong() };

export function muat() {
    try {
        const d = JSON.parse(localStorage.getItem(KUNCI));
        if (d && d.peranti) S.d = { ...kosong(), ...d, buka: { arena: 1, pulih: 1, ...(d.buka || {}) } };
    } catch {}
    return S.d;
}

export function simpan() {
    try {
        localStorage.setItem(KUNCI, JSON.stringify(S.d));
    } catch {}
}

export async function req(method, url, body) {
    const res = await fetch(url, {
        method,
        headers: { Accept: 'application/json', 'Content-Type': 'application/json', 'X-CSRF-TOKEN': csrf() },
        body: body ? JSON.stringify(body) : undefined,
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
}

let sedang = false;
/** Hantar rekod yang belum disegerakkan. Pelayan guna `kid` supaya hantar semula tidak menduplikasi. */
export async function segerak(kemas) {
    if (sedang) return;
    sedang = true;
    try {
        for (const r of S.d.rekod.filter((x) => !x.segerak)) {
            const hantar = (murid_id) => req('POST', '/api/manuskrip/keputusan', {
                    kid: r.kid, murid_id, peranti: S.d.peranti, nama: S.d.nama || 'Murid', kelas: S.d.kelas || null, watak: S.d.watak,
                    permainan: r.permainan, tahap: r.tahap, skor_pertama: r.skor_pertama, skor_akhir: r.skor_akhir,
                    maks: r.maks, komponen: r.komponen, masa_saat: r.masa, percubaan: r.percubaan, bantuan: r.bantuan,
                    tamat_masa: !!r.tamat_masa, status: r.status === 'menunggu' ? 'menunggu' : 'selesai', jawapan: r.jawapan,
                });
            try {
                const id = r.murid_id ?? null;
                try {
                    await hantar(id);
                } catch (e) {
                    // nama telah dipadam guru daripada senarai: simpan sebagai tidak berdaftar
                    if (!(id && String(e.message).includes('422'))) throw e;
                    r.murid_id = null;
                    await hantar(null);
                }
                r.segerak = true;
                simpan();
            } catch {
                break; // tiada internet: cuba lagi kemudian
            }
        }
    } finally {
        sedang = false;
        kemas?.();
    }
}

/** Kemas kini status rekod (disahkan guru, skor akhir guru, ulasan). */
export async function tarikStatus() {
    try {
        const senarai = await req('GET', `/api/manuskrip/rekod/${S.d.peranti}`);
        for (const s of senarai) {
            const r = S.d.rekod.find((x) => x.kid === s.kid);
            if (!r) continue;
            r.segerak = true;
            if (s.status === 'disahkan') {
                r.status = 'disahkan';
                r.skor_akhir = s.skor_akhir;
                r.ulasan = s.ulasan_guru;
            }
        }
        simpan();
        return true;
    } catch {
        return false;
    }
}
