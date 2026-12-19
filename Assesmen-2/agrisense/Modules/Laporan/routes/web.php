<?php

use Illuminate\Support\Facades\Route;
use Modules\Laporan\Http\Controllers\LaporanController;

Route::middleware('auth')->group(function () {
    Route::get('laporan', [LaporanController::class, 'index'])->name('laporan.index');

    Route::middleware('role:petani')->group(function () {
        Route::post('laporan', [LaporanController::class, 'store'])->name('laporan.store');
        Route::match(['put', 'patch'], 'laporan/{laporan}', [LaporanController::class, 'update'])->name('laporan.update');
    });

    Route::delete('laporan/{laporan}', [LaporanController::class, 'destroy'])->name('laporan.destroy');
});
