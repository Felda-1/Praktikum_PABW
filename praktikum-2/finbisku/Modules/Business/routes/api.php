<?php

use Illuminate\Support\Facades\Route;
use Modules\Business\Http\Controllers\Api\BusinessApiController;

Route::middleware(['auth:sanctum'])->prefix('v1')->group(function () {
    Route::apiResource('businesses', BusinessApiController::class)->names('business');
});
