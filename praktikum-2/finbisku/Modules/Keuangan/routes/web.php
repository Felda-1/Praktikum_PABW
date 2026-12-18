<?php

use Illuminate\Support\Facades\Route;
use Modules\Keuangan\Http\Controllers\KeuanganController;

Route::middleware('auth')->get('react/keuangan', [KeuanganController::class, 'reactIndex'])->name('react.keuangan.index');

Route::middleware('auth')->prefix('keuangan')->name('keuangan.')->group(function () {
    Route::get('/', [KeuanganController::class, 'index'])->name('index');
    Route::get('/data', [KeuanganController::class, 'data'])->name('data');
    Route::post('/', [KeuanganController::class, 'store'])->name('store');
    Route::put('/{keuangan}', [KeuanganController::class, 'update'])->name('update');
    Route::delete('/{keuangan}', [KeuanganController::class, 'destroy'])->name('destroy');
});
