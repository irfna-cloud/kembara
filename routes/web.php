<?php

use App\Http\Controllers\GameController;
use App\Http\Controllers\GuruController;
use Illuminate\Support\Facades\Route;

Route::get('/', [GameController::class, 'index']);

Route::prefix('api')->middleware('throttle:120,1')->group(function () {
    Route::get('/config', [GameController::class, 'config']);
    Route::get('/tema/{slug}', [GameController::class, 'bank']);
    Route::post('/pemain', [GameController::class, 'createPlayer']);
    Route::get('/pemain/{token}', [GameController::class, 'showPlayer'])->whereUuid('token');
    Route::post('/pemain/{token}/kemajuan', [GameController::class, 'saveProgress'])->whereUuid('token');
    Route::post('/semak', [GameController::class, 'evaluate']);
    Route::post('/semakan-akhir', [GameController::class, 'finalCheck']);
});

// Halaman guru (PIN dalam GURU_PIN)
Route::prefix('guru')->group(function () {
    Route::get('/', [GuruController::class, 'index']);
    Route::post('/masuk', [GuruController::class, 'masuk'])->middleware('throttle:10,1');
    Route::post('/keluar', [GuruController::class, 'keluar']);
    Route::post('/cubaan/{cubaan}', [GuruController::class, 'semak'])->whereNumber('cubaan');
});
