<?php

use Illuminate\Support\Facades\Route;
use Modules\Business\Http\Controllers\BusinessController;
use Modules\Business\Http\Controllers\ReactBusinessController;

Route::middleware('auth')->resource('business', BusinessController::class)->names('business');

Route::middleware('auth')->prefix('react/business')->name('react.business.')->group(function () {
    Route::get('/', [ReactBusinessController::class, 'index'])->name('index');

    Route::middleware('role:admin')->group(function () {
        Route::get('/create', [ReactBusinessController::class, 'create'])->name('create');
        Route::post('/', [ReactBusinessController::class, 'store'])->name('store');
        Route::get('/{business}/edit', [ReactBusinessController::class, 'edit'])->name('edit');
        Route::put('/{business}', [ReactBusinessController::class, 'update'])->name('update');
        Route::delete('/{business}', [ReactBusinessController::class, 'destroy'])->name('destroy');
    });
});
