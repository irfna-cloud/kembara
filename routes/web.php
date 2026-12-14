<?php

use App\Http\Controllers\GameController;
use App\Http\Controllers\GuruController;
use App\Http\Controllers\ManuskripController;
use Illuminate\Support\Facades\Route;

// Pautan utama: pilih permainan
Route::view('/', 'pilih');
// Buku panduan murid & guru (HTML statik)
Route::get('/panduan', fn () => response()->file(resource_path('panduan/index.html'), ['Content-Type' => 'text/html; charset=UTF-8']));
// Game 1: pengembaraan 3D | Game 2: Arena Susun Ayat & Pulihkan Manuskrip
Route::get('/pengembaraan', [GameController::class, 'index']);
Route::get('/sw.js', [\App\Http\Controllers\TalianController::class, 'sw']);
Route::get('/manuskrip', [ManuskripController::class, 'index']);

// 600 seminit: satu kelas (30+ murid) biasanya berkongsi satu IP wifi sekolah
Route::prefix('api')->middleware('throttle:600,1')->group(function () {
    Route::get('/config', [GameController::class, 'config']);
    Route::get('/csrf', [\App\Http\Controllers\TalianController::class, 'csrf']);
    Route::get('/tema/{slug}', [GameController::class, 'bank']);
    Route::get('/murid', [ManuskripController::class, 'senaraiMurid']);
    Route::post('/pemain', [GameController::class, 'createPlayer']);
    Route::post('/pemain/sambung', [GameController::class, 'sambung']);
    Route::get('/pemain/{token}', [GameController::class, 'showPlayer'])->whereUuid('token');
    Route::post('/pemain/{token}/kemajuan', [GameController::class, 'saveProgress'])->whereUuid('token');
    Route::post('/semak', [GameController::class, 'evaluate']);
    Route::post('/semakan-akhir', [GameController::class, 'finalCheck']);

    // game kedua
    Route::get('/manuskrip/data', [ManuskripController::class, 'data']);
    Route::get('/manuskrip/arena', [ManuskripController::class, 'arena']);
    Route::get('/manuskrip/pulih', [ManuskripController::class, 'pulih']);
    Route::post('/manuskrip/semak', [ManuskripController::class, 'semak']);
    Route::post('/manuskrip/keputusan', [ManuskripController::class, 'keputusan']);
    Route::post('/manuskrip/simpanan', [ManuskripController::class, 'simpanan']);
    Route::post('/manuskrip/sambung', [ManuskripController::class, 'sambung']);
    Route::get('/manuskrip/rekod/{peranti}', [ManuskripController::class, 'rekod'])->where('peranti', '[A-Za-z0-9-]{8,40}');
});

// Halaman guru (PIN dalam GURU_PIN)
Route::prefix('guru')->group(function () {
    Route::get('/', [GuruController::class, 'index']);
    Route::post('/masuk', [GuruController::class, 'masuk'])->middleware('throttle:10,1');
    Route::post('/keluar', [GuruController::class, 'keluar']);
    Route::post('/cubaan/{cubaan}', [GuruController::class, 'semak'])->whereNumber('cubaan');
    Route::post('/manuskrip/{keputusan}', [GuruController::class, 'sahkan'])->whereNumber('keputusan');
    Route::get('/manuskrip.csv', [GuruController::class, 'eksport']);
    Route::post('/murid', [GuruController::class, 'tambahMurid']);
    Route::post('/murid/{murid}/padam', [GuruController::class, 'padamMurid'])->whereNumber('murid');
});
