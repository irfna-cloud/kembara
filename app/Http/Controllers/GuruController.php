<?php

namespace App\Http\Controllers;

use App\Models\MissionAttempt;
use App\Models\Player;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\View\View;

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
            'jumlah' => [
                'pemain' => Player::count(),
                'sijil' => Player::where('sijil', true)->count(),
                'cubaan' => MissionAttempt::count(),
                'perlu' => MissionAttempt::where('perlu_semakan_guru', true)->count(),
            ],
        ]);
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
