<?php

namespace App\Http\Controllers;

use App\Models\ManuskripKeputusan;
use App\Models\MissionAttempt;
use App\Models\Murid;
use App\Models\Player;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Illuminate\View\View;
use Symfony\Component\HttpFoundation\StreamedResponse;

/**
 * Halaman guru: lihat kemajuan pemain dan semak ayat yang ditanda
 * "tidak pasti" oleh penilai automatik.
 */
class GuruController extends Controller
{
    public function index(Request $request): View
    {
        $pin = config('kembara.guru_pin');
        if (! $pin) {
            return view('guru', ['keadaan' => 'tutup']);
        }
        if (! $request->session()->get('guru')) {
            return view('guru', ['keadaan' => 'masuk']);
        }

        $misi = collect(config('kembara.missions'));
        $pemain = Player::latest('updated_at')->limit(200)->get()->map(fn (Player $p) => [
            'nama' => $p->nama,
            'watak' => $p->watak,
            'tema' => $p->tema,
            // Bank Kandungan: ID isi (T1-01-I1) dan markah 1 setiap komponen
            'isi' => $p->kemajuan['isiId'] ?? null,
            'markah_isi' => ($id = $p->kemajuan['isiId'] ?? null) ? ($p->kemajuan['rekodIsi'][$id]['akhir'] ?? null) : null,
            'markah_pertama' => ($p->kemajuan['isiId'] ?? null) ? collect($p->kemajuan['misi'] ?? [])->where('pertama', true)->count() : null,
            'syiling' => $p->syiling,
            'selesai' => collect($p->kemajuan['misi'] ?? [])->where('selesai', true)->count(),
            'markah_akhir' => $p->markah_akhir,
            'manuskrip' => $p->manuskrip,
            'sijil' => $p->sijil,
            'dikemas' => $p->updated_at,
        ]);

        return view('guru', [
            'keadaan' => 'papan',
            'misi' => $misi,
            'perluSemak' => MissionAttempt::with('player')->where('perlu_semakan_guru', true)->latest()->limit(100)->get(),
            'sudahSemak' => MissionAttempt::with('player')->whereNotNull('disemak_pada')->latest('disemak_pada')->limit(20)->get(),
            'pemain' => $pemain,
            'game2' => $this->game2(),
            'gabungan' => $this->gabungan($request->query('kelas')),
            'senaraiKelas' => Murid::whereNotNull('kelas')->pluck('kelas')
                ->merge(Player::whereNotNull('kelas')->distinct()->pluck('kelas'))
                ->merge(ManuskripKeputusan::whereNotNull('kelas')->distinct()->pluck('kelas'))
                ->unique(fn ($k) => mb_strtolower(trim($k)))->sort(SORT_NATURAL | SORT_FLAG_CASE)->values(),
            'kelasDipilih' => $request->query('kelas'),
            'muridSemua' => Murid::orderBy('kelas')->orderBy('nama')->get(),
            'jumlah' => [
                'pemain' => Player::count(),
                'sijil' => Player::where('sijil', true)->count(),
                'cubaan' => MissionAttempt::count(),
                'perlu' => MissionAttempt::where('perlu_semakan_guru', true)->count(),
            ],
        ]);
    }

    /** Ringkasan game kedua: peratus terbaik setiap tahap, peta penguasaan KE..A2, rekod menunggu. */
    private function game2(): array
    {
        $rekod = ManuskripKeputusan::latest()->limit(2000)->get();
        $kod = ['KE', 'M', 'B', 'A1', 'R', 'A2'];

        $rekod->load('murid');
        // murid berdaftar dicantum ikut id (peranti berlainan); yang lain ikut peranti
        $murid = $rekod->groupBy(fn ($k) => $k->murid_id ? 'm'.$k->murid_id : 'p'.$k->peranti)->map(function (Collection $r) use ($kod) {
            $terbaik = fn (string $g) => $r->where('permainan', $g)->groupBy('tahap')
                ->map(fn ($x) => $x->max(fn ($k) => $k->peratus()));
            $arena = $terbaik('arena');
            $pulih = $terbaik('pulih');
            $komp = array_fill_keys($kod, [0, 0]);
            foreach ($r as $k) {
                foreach ((array) $k->komponen as $h => [$d, $m]) {
                    if (isset($komp[$h])) {
                        $komp[$h][0] += $d;
                        $komp[$h][1] += $m;
                    }
                }
            }
            $tahap = $arena->count() + $pulih->count();

            return [
                'nama' => $r->first()->murid?->nama ?? $r->first()->nama,
                'arena' => $arena->isNotEmpty() ? (int) round($arena->avg()) : null,
                'arena_tahap' => $arena->count(),
                'pulih' => $pulih->isNotEmpty() ? (int) round($pulih->avg()) : null,
                'pulih_tahap' => $pulih->count(),
                'status' => $tahap >= 6 ? 'Selesai' : 'Sedang bermain',
                'menunggu' => $r->where('status', 'menunggu')->count(),
                'peta' => array_map(fn ($x) => $x[1] ? (int) round($x[0] / $x[1] * 100) : null, $komp),
                'dikemas' => $r->first()->created_at,
            ];
        })->sortBy('nama')->values();

        $purataKomp = collect($kod)->mapWithKeys(fn ($h) => [$h => $murid->pluck("peta.$h")->filter(fn ($v) => $v !== null)->avg()]);
        $lemah = $purataKomp->filter(fn ($v) => $v !== null)->sort()->keys()->first();

        return [
            'kod' => $kod,
            'murid' => $murid,
            'menunggu' => ManuskripKeputusan::where('status', 'menunggu')->latest()->limit(50)->get(),
            'jumlah' => [
                'murid' => $murid->count(),
                'rekod' => $rekod->count(),
                'menunggu' => $rekod->where('status', 'menunggu')->count(),
                'purata' => $rekod->isNotEmpty() ? (int) round($rekod->avg(fn ($k) => $k->peratus())) : null,
                'lemah' => $lemah,
            ],
        ];
    }

    /**
     * Satu baris bagi setiap murid: Game 1 + Game 2 + status. Murid dalam senarai guru muncul walaupun
     * belum bermain. Pemain yang tidak memilih nama dari senarai dikumpul ikut nama (tidak berdaftar).
     */
    private function gabungan(?string $kelas): Collection
    {
        $kunci = fn (?string $n) => mb_strtolower(trim(preg_replace('/\s+/u', ' ', (string) $n)));
        $pemain = Player::latest('updated_at')->limit(2000)->get(['murid_id', 'nama', 'kelas', 'kemajuan', 'markah_akhir', 'sijil', 'updated_at']);
        $rekod = ManuskripKeputusan::latest()->limit(3000)->get(['murid_id', 'nama', 'kelas', 'permainan', 'tahap', 'skor_akhir', 'maks', 'status', 'created_at']);

        $baris = function (string $nama, ?string $kls, bool $daftar, Collection $p, Collection $r) {
            $terbaik = fn (string $g) => $r->where('permainan', $g)->groupBy('tahap')->map(fn ($x) => $x->max(fn ($k) => $k->peratus()));
            $arena = $terbaik('arena');
            $pulih = $terbaik('pulih');
            $misi = $p->max(fn ($x) => collect($x->kemajuan['misi'] ?? [])->where('selesai', true)->count()) ?? 0;
            $sijil = $p->contains('sijil', true);
            $g2Tahap = $arena->count() + $pulih->count();
            $main = $p->isNotEmpty() || $r->isNotEmpty();

            return [
                'nama' => $nama,
                'kelas' => $kls,
                'berdaftar' => $daftar,
                'g1_markah' => $p->max('markah_akhir'),
                'g1_misi' => $misi,
                'g1_sijil' => $sijil,
                'g1_main' => $p->isNotEmpty(),
                'arena' => $arena->isNotEmpty() ? (int) round($arena->avg()) : null,
                'arena_tahap' => $arena->count(),
                'pulih' => $pulih->isNotEmpty() ? (int) round($pulih->avg()) : null,
                'pulih_tahap' => $pulih->count(),
                'menunggu' => $r->where('status', 'menunggu')->count(),
                'status' => ! $main ? 'Belum bermain' : ($sijil && $g2Tahap >= 6 ? 'Selesai' : 'Sedang bermain'),
                'akhir' => collect([$p->max('updated_at'), $r->max('created_at')])->filter()->max(),
            ];
        };

        $senarai = Murid::when($kelas, fn ($q) => $q->where('kelas', $kelas))->orderBy('kelas')->orderBy('nama')->get();
        $hasil = $senarai->map(fn (Murid $m) => $baris($m->nama, $m->kelas, true,
            $pemain->where('murid_id', $m->id), $rekod->where('murid_id', $m->id)));

        // tidak berdaftar: dikumpul ikut nama + kelas yang ditaip murid; ditapis ikut kelas jika dipilih
        $sama = fn ($x) => ! $kelas || $kunci($x->kelas) === $kunci($kelas);
        $kumpul = fn ($x) => $kunci($x->nama).'|'.$kunci($x->kelas);
        $p0 = $pemain->whereNull('murid_id')->filter($sama)->groupBy($kumpul);
        $r0 = $rekod->whereNull('murid_id')->filter($sama)->groupBy($kumpul);
        foreach ($p0->keys()->merge($r0->keys())->unique() as $k) {
            $p = $p0->get($k, collect());
            $r = $r0->get($k, collect());
            $pertama = $p->first() ?? $r->first();
            $hasil->push($baris($pertama->nama, $pertama->kelas, false, $p, $r));
        }

        return $hasil->values();
    }

    /** Guru menampal senarai nama (satu nama setiap baris) bagi satu kelas. */
    public function tambahMurid(Request $request): RedirectResponse
    {
        abort_unless($request->session()->get('guru'), 403);
        $d = $request->validate([
            'kelas' => 'nullable|string|max:30',
            'senarai' => 'required|string|max:20000',
        ]);
        $kelas = trim((string) ($d['kelas'] ?? '')) ?: null;
        $baru = 0;
        foreach (preg_split('/\r\n|\r|\n/', $d['senarai']) as $nama) {
            $nama = mb_substr(trim(preg_replace('/\s+/u', ' ', $nama)), 0, 60);
            if (mb_strlen($nama) < 2) {
                continue;
            }
            $m = Murid::firstOrCreate(['kelas' => $kelas, 'nama' => $nama]);
            $baru += $m->wasRecentlyCreated ? 1 : 0;
        }

        return redirect('/guru#murid')->with('mesej', "$baru nama ditambah".($kelas ? " ke kelas $kelas" : '').'.');
    }

    /** Padam nama daripada senarai (rekod permainan murid itu kekal sebagai tidak berdaftar). */
    public function padamMurid(Request $request, Murid $murid): RedirectResponse
    {
        abort_unless($request->session()->get('guru'), 403);
        $murid->delete();

        return redirect('/guru#murid')->with('mesej', "{$murid->nama} dipadam daripada senarai.");
    }

    /** Guru mengesahkan (atau mengubah) markah akhir rekod game kedua. */
    public function sahkan(Request $request, ManuskripKeputusan $keputusan): RedirectResponse
    {
        abort_unless($request->session()->get('guru'), 403);
        $d = $request->validate([
            'skor_akhir' => 'required|integer|min:0|max:'.$keputusan->maks,
            'ulasan' => 'nullable|string|max:500',
        ]);
        $keputusan->update([
            'skor_akhir' => (int) $d['skor_akhir'],
            'ulasan_guru' => $d['ulasan'] ?? null,
            'status' => 'disahkan',
            'disahkan_pada' => now(),
        ]);

        return redirect('/guru#game2')->with('mesej', 'Markah '.$keputusan->nama.' disahkan.');
    }

    /** Eksport CSV rekod game kedua (boleh dibuka dalam Excel). */
    public function eksport(Request $request): StreamedResponse
    {
        abort_unless($request->session()->get('guru'), 403);
        $kod = ['KE', 'M', 'B', 'A1', 'R', 'A2'];

        return response()->streamDownload(function () use ($kod) {
            $f = fopen('php://output', 'w');
            fwrite($f, chr(0xEF).chr(0xBB).chr(0xBF)); // BOM supaya Excel membaca UTF-8
            fputcsv($f, array_merge(['ID', 'Nama', 'Permainan', 'Tahap', 'Skor pertama', 'Skor akhir', 'Maksimum', 'Peratus pertama', 'Peratus akhir', 'Kategori'],
                array_map(fn ($h) => "$h (%)", $kod), ['Tempoh (saat)', 'Percubaan', 'Bantuan', 'Tamat masa', 'Status', 'Tarikh']));
            ManuskripKeputusan::orderBy('id')->chunk(500, function ($rekod) use ($f, $kod) {
                foreach ($rekod as $k) {
                    $komp = (array) $k->komponen;
                    fputcsv($f, array_merge([
                        $k->id, $k->nama, $k->permainan === 'arena' ? 'Arena Susun Ayat' : 'Pulihkan Manuskrip', $k->tahap,
                        $k->skor_pertama, $k->skor_akhir, $k->maks, $k->peratusPertama(), $k->peratus(), ManuskripKeputusan::kategori($k->peratus()),
                    ], array_map(fn ($h) => isset($komp[$h]) && $komp[$h][1] ? round($komp[$h][0] / $komp[$h][1] * 100) : '', $kod), [
                        $k->masa_saat, $k->percubaan, $k->bantuan, $k->tamat_masa ? 'Ya' : 'Tidak', $k->status, $k->created_at?->format('Y-m-d H:i'),
                    ]));
                }
            });
            fclose($f);
        }, 'kembara-manuskrip-'.now()->format('Ymd').'.csv', ['Content-Type' => 'text/csv; charset=UTF-8']);
    }

    public function masuk(Request $request): RedirectResponse
    {
        $request->validate(['pin' => 'required|string|max:64']);
        $pin = (string) config('kembara.guru_pin');
        if ($pin === '' || ! hash_equals($pin, (string) $request->input('pin'))) {
            return back()->withErrors(['pin' => 'PIN tidak betul.']);
        }
        $request->session()->regenerate();
        $request->session()->put('guru', true);

        return redirect('/guru');
    }

    public function keluar(Request $request): RedirectResponse
    {
        $request->session()->forget('guru');
        $request->session()->regenerate();

        return redirect('/guru');
    }

    public function semak(Request $request, MissionAttempt $cubaan): RedirectResponse
    {
        abort_unless($request->session()->get('guru'), 403);
        $data = $request->validate([
            'markah' => 'required|integer|min:0|max:100',
            'ulasan' => 'nullable|string|max:500',
        ]);
        $had = config('kembara.status');
        $markah = (int) $data['markah'];
        $cubaan->update([
            'markah' => $markah,
            'status' => $markah >= $had['betul'] ? 'betul' : ($markah >= $had['hampir'] ? 'hampir' : 'salah'),
            'perlu_semakan_guru' => false,
            'ulasan_guru' => $data['ulasan'] ?? null,
            'disemak_pada' => now(),
        ]);

        return redirect('/guru#semak')->with('mesej', 'Semakan disimpan untuk '.$cubaan->player?->nama.'.');
    }
}
