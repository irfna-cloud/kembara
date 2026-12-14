<?php

namespace App\Http\Controllers;

use App\Models\Murid;
use App\Models\Player;
use App\Models\Theme;
use App\Services\SentenceEvaluator;
use App\Support\BankKandungan;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\View\View;

class GameController extends Controller
{
    public function __construct(private SentenceEvaluator $evaluator) {}

    public function index(): View
    {
        return view('game');
    }

    /** Senarai tema + konfigurasi misi (huruf, lokasi, fungsi). */
    public function config(): JsonResponse
    {
        return response()->json([
            'tema' => Theme::orderBy('id')->get(['slug', 'nama', 'tajuk']),
            'misi' => config('kembara.missions'),
            'rubrik' => config('kembara.rubrik'),
            'ejaan_salah' => config('kembara.ejaan_salah'),
            'makna' => config('kembara.makna'),
            'syiling_per_misi' => config('kembara.syiling_per_misi'),
            'syiling_bonus' => config('kembara.syiling_bonus'),
        ]);
    }

    /** Bank soalan bagi satu tema. */
    public function bank(string $slug): JsonResponse
    {
        $theme = Theme::with('missions')->where('slug', $slug)->firstOrFail();

        return response()->json([
            'slug' => $theme->slug,
            'nama' => $theme->nama,
            'tajuk' => $theme->tajuk,
            'kata_tema' => $theme->kata_tema,
            'kata_kunci' => $theme->kata_kunci,
            'pengganggu' => $theme->pengganggu,
            'misi' => $theme->missions->map(fn ($m) => ['urutan' => $m->urutan, 'frasa' => $m->frasa]),
        ]);
    }

    public function createPlayer(Request $request): JsonResponse
    {
        $data = $request->validate([
            'nama' => 'required|string|max:60',
            'watak' => 'required|in:adi,iskandar,aisyah,melati',
            'tema' => 'required|exists:themes,slug',
            'murid_id' => 'nullable|integer|exists:murid,id',
            'kelas' => 'nullable|string|max:30',
            // token dijana dalam peranti supaya pemain boleh mula bermain secara offline
            'token' => 'nullable|uuid',
        ]);
        if (! empty($data['token']) && ($ada = Player::where('token', $data['token'])->first())) {
            return response()->json(['token' => $ada->token]);
        }
        // murid dalam senarai guru: kelas diambil daripada senarai
        if (! empty($data['murid_id'])) {
            $data['kelas'] = Murid::find($data['murid_id'])?->kelas ?? ($data['kelas'] ?? null);
        }

        $player = Player::create(['token' => $data['token'] ?? (string) Str::uuid()] + $data);

        return response()->json(['token' => $player->token]);
    }

    /** Sambung Game 1 dengan nama + kelas: kemajuan terkini pemain itu (dari mana-mana peranti). */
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
        $p = $kunci ? Player::where('kunci', $kunci)->whereNotNull('kemajuan')->orderByDesc('updated_at')->first() : null;
        if (! $p) {
            return response()->json(['ada' => false], 404);
        }

        return response()->json(['ada' => true, 'token' => $p->token, 'kemajuan' => $p->kemajuan, 'dikemaskini' => $p->updated_at?->toIso8601String()]);
    }

    public function showPlayer(string $token): JsonResponse
    {
        $player = Player::where('token', $token)->firstOrFail();

        return response()->json($player->only(['nama', 'watak', 'tema', 'syiling', 'kemajuan', 'manuskrip', 'markah_akhir', 'sijil']));
    }

    public function saveProgress(Request $request, string $token): JsonResponse
    {
        $player = Player::where('token', $token)->firstOrFail();
        // maksimum: bilangan misi x (syiling misi + 2 peti bonus)
        $maks = count(config('kembara.missions')) * (config('kembara.syiling_per_misi') + 2 * config('kembara.syiling_bonus'));
        $data = $request->validate([
            'kemajuan' => 'required|array',
            'syiling' => 'required|integer|min:0|max:'.$maks,
        ]);
        $player->update($data);

        return response()->json(['ok' => true]);
    }

    /** Semak satu ayat misi. Rekod percubaan jika pemain dikenal pasti. */
    public function evaluate(Request $request): JsonResponse
    {
        $data = $request->validate([
            'tema' => 'required|exists:themes,slug',
            'urutan' => 'required|integer|min:0|max:'.(count(config('kembara.missions')) - 1),
            'ayat' => 'nullable|string|max:600',
            'cubaan' => 'nullable|integer|min:1|max:50',
            'token' => 'nullable|uuid',
            'isi' => ['nullable', 'string', 'regex:/^T[1-3]-\d{2}-I[1-3]$/'],
        ]);

        $theme = Theme::with('missions')->where('slug', $data['tema'])->firstOrFail();
        BankKandungan::sesuaikan($theme, $data['isi'] ?? null);
        $result = $this->evaluator->evaluate($theme, $data['urutan'], $data['ayat'] ?? '', $data['cubaan'] ?? 1);

        if (! empty($data['token']) && ($player = Player::where('token', $data['token'])->first())) {
            $player->attempts()->create([
                'urutan' => $data['urutan'],
                'ayat' => $data['ayat'] ?? '',
                'markah' => $result['markah'],
                'status' => $result['status'],
                'pecahan' => $result['pecahan'],
                'perlu_semakan_guru' => $result['perlu_semakan_guru'],
            ]);
        }

        return response()->json($result);
    }

    /** Semakan akhir manuskrip (satu ayat bagi setiap langkah KEMBARA). */
    public function finalCheck(Request $request): JsonResponse
    {
        $data = $request->validate([
            'tema' => 'required|exists:themes,slug',
            'ayat' => 'required|array|size:'.count(config('kembara.missions')),
            'ayat.*' => 'nullable|string|max:600',
            'token' => 'nullable|uuid',
            'isi' => ['nullable', 'string', 'regex:/^T[1-3]-\d{2}-I[1-3]$/'],
        ]);

        $theme = Theme::with('missions')->where('slug', $data['tema'])->firstOrFail();
        BankKandungan::sesuaikan($theme, $data['isi'] ?? null);
        $result = $this->evaluator->evaluateParagraph($theme, $data['ayat']);

        if (! empty($data['token']) && ($player = Player::where('token', $data['token'])->first())) {
            $player->update([
                'manuskrip' => implode(' ', array_map('trim', $data['ayat'])),
                'markah_akhir' => $result['markah'],
                // semakan akhir dibuat sekali sahaja: sijil apabila keenam-enam ayat dihantar
                'sijil' => count(array_filter(array_map('trim', $data['ayat']))) === count(config('kembara.missions')),
            ]);
        }

        return response()->json($result);
    }
}
