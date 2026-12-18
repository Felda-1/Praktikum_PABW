<?php

use Illuminate\Support\Facades\Route;
use Modules\Keuangan\Http\Controllers\Api\KeuanganApiController;

Route::middleware(['auth:sanctum'])->prefix('v1')->group(function () {
    Route::apiResource('keuangans', KeuanganApiController::class)
        ->parameters(['keuangans' => 'keuangan'])
        ->names('keuangan');
});
