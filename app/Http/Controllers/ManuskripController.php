<?php

namespace App\Http\Controllers;

use App\Models\ManuskripKeputusan;
use App\Models\ManuskripSimpanan;
use App\Models\Murid;
use App\Models\Theme;
use App\Services\SentenceEvaluator;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Illuminate\View\View;

/**
 * Game kedua KEMBARA (papan cerita): Arena Susun Ayat dan Misi Pulihkan Manuskrip.
 * Bank ayat diambil daripada database/data/bank_soalan.php (ayat contoh setiap langkah).
 */
class ManuskripController extends Controller
{
    /** Kata yang tidak dikira semasa menyemak kesinambungan idea. */
    private const KATA_UMUM = [
        'yang', 'dan', 'atau', 'untuk', 'dengan', 'dalam', 'pada', 'kepada', 'daripada', 'oleh', 'ini', 'itu', 'akan',
        'dapat', 'boleh', 'perlu', 'lebih', 'kita', 'mereka', 'setiap', 'semua', 'juga', 'tidak', 'telah', 'sangat',
        'menjadi', 'kerana', 'demikian', 'dikatakan', 'contohnya', 'kesannya', 'tegasnya', 'sebagai', 'contoh',
        'semakin', 'hari', 'masa', 'murid', 'amalan', 'secara', 'sejak', 'bagi', 'ialah', 'adalah', 'merupakan',
    ];

    public function __construct(private SentenceEvaluator $penilai) {}

    public function index(): View
    {
        return view('manuskrip');
    }

    private function bank(): array
    {
        static $bank = null;

        return $bank ??= require database_path('data/bank_soalan.php');
    }

    /** Tema, isi utama dan langkah KEMBARA (tanpa jawapan). */
    public function data(): JsonResponse
    {
        return response()->json([
            'tema' => collect($this->bank())->map(fn ($t, $slug) => [
                'slug' => $slug, 'nama' => $t['nama'], 'tajuk' => $t['tajuk'], 'isi' => $t['isi'] ?? [],
            ])->values(),
            'misi' => collect(config('kembara.missions'))->map(fn ($m) => [
                'huruf' => $m['huruf'], 'fungsi' => $m['fungsi'], 'soalan' => $m['soalan'],
                'huraian' => $m['huraian'], 'penanda' => array_slice($m['penanda'], 0, 4),
            ]),
        ]);
    }

    /** Tiga set Arena Susun Ayat. Tahap 3 menambah empat kad pengganggu daripada tema lain. */
    public function arena(Request $request): JsonResponse
    {
        $tahap = (int) $request->validate(['tahap' => 'required|integer|between:1,3'])['tahap'];
        $bank = $this->bank();
        $pilih = Arr::random(array_keys($bank), 3);

        $set = array_map(function ($slug) use ($bank, $tahap) {
            $t = $bank[$slug];
            $data = [
                'tema' => $slug, 'nama' => $t['nama'], 'tajuk' => $t['tajuk'],
                'ayat' => array_column($t['misi'], 'contoh'),
            ];
            if ($tahap === 3) {
                $lain = collect($bank)->except($slug)->flatMap(fn ($x) => array_column($x['misi'], 'contoh'))->all();
                $data['pengganggu'] = Arr::random($lain, 4);
            }

            return $data;
        }, $pilih);

        return response()->json(['tahap' => $tahap, 'set' => $set]);
    }

    /** Manuskrip dengan ayat hilang: tahap 1 = 3 manuskrip x 1 ayat, tahap 2 = 2 manuskrip x 3 ayat. */
    public function pulih(Request $request): JsonResponse
    {
        $tahap = (int) $request->validate(['tahap' => 'required|integer|between:1,2'])['tahap'];
        $bank = $this->bank();
        [$bil, $hilang] = $tahap === 1 ? [3, 1] : [2, 3];

        $set = array_map(function ($slug) use ($bank, $hilang) {
            $t = $bank[$slug];
            $indeks = (array) array_rand(range(0, 5), $hilang);
            sort($indeks);
            $ayat = array_column($t['misi'], 'contoh');
            foreach ($indeks as $i) {
                $ayat[$i] = null; // jawapan contoh tidak dihantar kepada pelayar
            }

            return ['tema' => $slug, 'nama' => $t['nama'], 'tajuk' => $t['tajuk'], 'ayat' => $ayat, 'hilang' => $indeks];
        }, Arr::random(array_keys($bank), $bil));

        return response()->json(['tahap' => $tahap, 'set' => $set]);
    }

    /**
     * Semak satu ayat murid. Markah 4: fungsi, relevansi isi, tatabahasa, kesinambungan.
     * Ayat yang penilai tidak pasti tidak diberi markah: status "menunggu" (semakan guru).
     */
    public function semak(Request $request): JsonResponse
    {
        $d = $request->validate([
            'tema' => 'required|string|max:40',
            'urutan' => 'required|integer|between:0,5',
            'ayat' => 'nullable|string|max:600',
            'konteks' => 'nullable|array|max:8',
            'konteks.*' => 'nullable|string|max:600',
            'isi' => 'nullable|string|max:120',
            'cubaan' => 'nullable|integer|min:1|max:50',
        ]);
        $theme = Theme::with('missions')->where('slug', $d['tema'])->firstOrFail();
        $ayat = trim((string) ($d['ayat'] ?? ''));
        $konteks = array_values(array_filter(array_map('trim', $d['konteks'] ?? [])));
        $misi = config('kembara.missions')[$d['urutan']];
        $petunjuk = "{$misi['huruf']} ({$misi['fungsi']}) menjawab soalan \"{$misi['soalan']}\" {$misi['huraian']} Cuba penanda seperti: ".implode(', ', array_slice($misi['penanda'], 0, 3)).'.';

        $r = $this->penilai->evaluate($theme, (int) $d['urutan'], $ayat, (int) ($d['cubaan'] ?? 1));
        $isu = $r['isu'];

        $teks = $this->normal($ayat);
        if ($teks !== '' && in_array($teks, array_map(fn ($k) => $this->normal($k), $konteks), true)) {
            return response()->json(['status' => 'salah', 'markah' => ['fungsi' => 0, 'relevansi' => 0, 'tatabahasa' => 0, 'kesinambungan' => 0],
                'jumlah' => 0, 'isu' => ['Ayat ini sudah ada dalam manuskrip. Bina ayat baharu bagi ruang ini.'], 'petunjuk' => $petunjuk]);
        }

        if ($r['status'] === 'tidak_pasti') {
            return response()->json(['status' => 'menunggu', 'markah' => null, 'jumlah' => null,
                'isu' => ['Sistem tidak pasti tentang ayat ini. Ayat disimpan dan akan disemak oleh guru.'], 'petunjuk' => $petunjuk]);
        }

        $p = $r['pecahan'];
        $sambung = $this->bersambung($ayat, $konteks, $d['isi'] ?? null);
        $markah = [
            'fungsi' => ($p['fungsi'] ?? 0) > 0 ? 1 : 0,
            'relevansi' => ($p['tema'] ?? 0) > 0 ? 1 : 0,
            'tatabahasa' => ($p['tatabahasa'] ?? 0) >= 15 && ($p['ejaan'] ?? 0) >= 8 ? 1 : 0, // tanpa noktah = tiada markah tatabahasa
            'kesinambungan' => $sambung ? 1 : 0,
        ];
        if (! $sambung && $teks !== '') {
            $isu[] = $d['urutan'] === 0 && ! empty($d['isi'])
                ? "Ayat KE belum menyatakan isi \"{$d['isi']}\". Gunakan kata kunci isi tersebut."
                : 'Ayat belum bersambung dengan ayat lain dalam perenggan. Ulang kata kunci isi supaya idea berkesinambungan.';
        }
        $jumlah = array_sum($markah);
        $status = match (true) {
            $r['status'] === 'betul' && $sambung => 'tepat',
            $jumlah >= 2 => 'sebahagian',
            default => 'salah',
        };

        return response()->json([
            'status' => $status,
            'markah' => $markah,
            'jumlah' => $jumlah,
            'isu' => $status === 'tepat' ? [] : array_values(array_unique($isu)),
            'petunjuk' => $petunjuk,
        ]);
    }

    /** Simpan keputusan satu tahap. */
    public function keputusan(Request $request): JsonResponse
    {
        $d = $request->validate([
            'kid' => 'required|string|max:40',
            'murid_id' => 'nullable|integer|exists:murid,id',
            'peranti' => 'required|string|max:40',
            'nama' => 'required|string|max:60',
            'kelas' => 'nullable|string|max:30',
            'watak' => 'nullable|string|max:20',
            'permainan' => 'required|in:arena,pulih',
            'tahap' => 'required|integer|between:1,3',
            'skor_pertama' => 'required|integer|min:0|max:72',
            'skor_akhir' => 'required|integer|min:0|max:72',
            'maks' => 'required|integer|min:1|max:72',
            'komponen' => 'nullable|array',
            'masa_saat' => 'nullable|integer|min:0|max:86400',
            'percubaan' => 'nullable|integer|min:0|max:1000',
            'bantuan' => 'nullable|integer|min:0|max:1000',
            'tamat_masa' => 'nullable|boolean',
            'status' => 'required|in:selesai,menunggu',
            'jawapan' => 'nullable|array',
        ]);
        // rekod yang sudah disahkan guru tidak ditimpa
        $k = ManuskripKeputusan::firstOrCreate(['kid' => $d['kid']], $d);

        return response()->json(['ok' => true, 'id' => $k->id]);
    }

    /** Simpan automatik kemajuan penuh Game 2 (satu simpanan bagi setiap nama + kelas). */
    public function simpanan(Request $request): JsonResponse
    {
        $d = $request->validate([
            'nama' => 'required|string|max:60',
            'kelas' => 'required|string|max:30',
            'murid_id' => 'nullable|integer|exists:murid,id',
            'data' => 'required|array',
            'dikemaskini' => 'nullable|date',
        ]);
        if (strlen(json_encode($d['data'])) > 2_000_000) {
            return response()->json(['ok' => false, 'ralat' => 'Simpanan terlalu besar.'], 413);
        }
        $kunci = \App\Support\KunciPemain::buat($d['nama'], $d['kelas']);
        $masa = isset($d['dikemaskini']) ? \Illuminate\Support\Carbon::parse($d['dikemaskini']) : now();
        $ada = ManuskripSimpanan::where('kunci', $kunci)->first();
        // simpanan dari peranti yang ketinggalan tidak menimpa kemajuan yang lebih baharu
        if ($ada && $ada->dikemaskini && $ada->dikemaskini->gt($masa)) {
            return response()->json(['ok' => false, 'lama' => true]);
        }
        ManuskripSimpanan::updateOrCreate(['kunci' => $kunci], [
            'nama' => $d['nama'], 'kelas' => $d['kelas'], 'murid_id' => $d['murid_id'] ?? null,
            'data' => $d['data'], 'dikemaskini' => $masa,
        ]);

        return response()->json(['ok' => true]);
    }

    /** Sambung Game 2 dengan nama + kelas. */
    public function sambung(Request $request): JsonResponse
    {
        $d = $request->validate([
            'nama' => 'required|string|max:60',
            'kelas' => 'nullable|string|max:30',
            'murid_id' => 'nullable|integer',
        ]);
        $kelas = $d['kelas'] ?? null;
        if (! empty($d['murid_id']) && ($m = Murid::find($d['murid_id']))) {
            $kelas = $m->kelas ?? $kelas;
        }
        $kunci = \App\Support\KunciPemain::buat($d['nama'], $kelas);
        $s = $kunci ? ManuskripSimpanan::where('kunci', $kunci)->first() : null;
        if (! $s) {
            return response()->json(['ada' => false], 404);
        }

        return response()->json(['ada' => true, 'data' => $s->data, 'dikemaskini' => $s->dikemaskini?->toIso8601String()]);
    }

    /** Senarai nama murid yang dimasukkan guru (untuk dipilih semasa daftar). */
    public function senaraiMurid(): JsonResponse
    {
        return response()->json(\App\Models\Murid::orderBy('kelas')->orderBy('nama')->get(['id', 'nama', 'kelas']));
    }

    /** Status rekod murid sendiri (Pasport): menunggu / disahkan, markah akhir guru dan ulasan. */
    public function rekod(string $peranti): JsonResponse
    {
        return response()->json(ManuskripKeputusan::where('peranti', $peranti)->latest()->limit(200)
            ->get(['kid', 'permainan', 'tahap', 'skor_pertama', 'skor_akhir', 'maks', 'status', 'ulasan_guru']));
    }

    /** Sekurang-kurangnya satu kata isi dikongsi dengan ayat lain dalam perenggan (atau isi utama). */
    private function bersambung(string $ayat, array $konteks, ?string $isi): bool
    {
        $kata = $this->kataIsi($ayat);
        if (! $kata) {
            return false;
        }
        $rujukan = $this->kataIsi(implode(' ', $konteks).' '.($isi ?? ''));
        foreach ($kata as $w) {
            foreach ($rujukan as $r) {
                if ($w === $r || (mb_strlen($w) >= 5 && mb_strlen($r) >= 5 && (str_contains($w, $r) || str_contains($r, $w)))) {
                    return true;
                }
            }
        }

        return false;
    }

    private function kataIsi(string $s): array
    {
        $w = array_filter(explode(' ', $this->normal($s)), fn ($x) => mb_strlen($x) >= 4 && ! in_array($x, self::KATA_UMUM, true));

        return array_values(array_unique(array_map(fn ($x) => explode('-', $x)[0], $w)));
    }

    private function normal(string $s): string
    {
        $s = mb_strtolower($s);
        $s = preg_replace('/[^\p{L}\p{N}\s-]/u', ' ', $s);

        return trim(preg_replace('/\s+/u', ' ', $s));
    }
}
