<?php

namespace App\Http\Controllers;

use App\Models\Theme;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\File;

/**
 * Mod offline: service worker yang menyimpan halaman, aset dan bank soalan dalam peranti
 * supaya permainan boleh dibuka tanpa internet selepas dibuka sekali secara online.
 */
class TalianController extends Controller
{
    public function sw(): Response
    {
        $fail = fn (string $dir) => is_dir(public_path($dir))
            ? collect(File::allFiles(public_path($dir)))->map(fn ($f) => '/'.$dir.'/'.str_replace('\\', '/', $f->getRelativePathname()))
            : collect();

        $aset = $fail('build/assets')->merge($fail('images'))
            ->merge(['/js/lagu.js?v=4', '/js/talian.js?v=5', '/js/pasang.js?v=1', '/favicon.ico', '/manifest.webmanifest', '/luar-talian.html'])->sort()->values();
        $api = collect(['/api/config', '/api/murid', '/api/manuskrip/data'])
            ->merge(collect([1, 2, 3])->map(fn ($n) => "/api/manuskrip/arena?tahap=$n"))
            ->merge(collect([1, 2])->map(fn ($n) => "/api/manuskrip/pulih?tahap=$n"))
            ->merge(Theme::orderBy('slug')->pluck('slug')->map(fn ($s) => "/api/tema/$s"));
        $halaman = ['/', '/pengembaraan', '/manuskrip', '/panduan'];

        $cap = fn (string $p) => is_file($p) ? filemtime($p) : 0;
        $versi = substr(md5(implode('|', [
            $aset->implode(','), $api->implode(','),
            $cap(public_path('js/talian.js')), $cap(public_path('js/lagu.js')), $cap(public_path('js/pasang.js')),
            $cap(public_path('manifest.webmanifest')), $cap(public_path('luar-talian.html')), $cap(resource_path('panduan/index.html')),
            $cap(resource_path('sw/sw.js')), (string) Theme::max('updated_at'),
        ])), 0, 12);

        $data = json_encode(['versi' => $versi, 'halaman' => $halaman, 'aset' => $aset, 'api' => $api->values(), 'lagu' => '/audio/lagu-kembara.mp3'],
            JSON_UNESCAPED_SLASHES);

        return response("const KEMBARA = $data;\n".file_get_contents(resource_path('sw/sw.js')), 200, [
            'Content-Type' => 'application/javascript; charset=UTF-8',
            'Cache-Control' => 'no-cache, no-store, must-revalidate',
        ]);
    }

    /** Token CSRF baharu: halaman yang dibuka secara offline mungkin membawa token lama. */
    public function csrf(): JsonResponse
    {
        return response()->json(['token' => csrf_token()])->header('Cache-Control', 'no-store');
    }
}
