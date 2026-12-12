<?php

use App\Http\Controllers\Auth\LoginController;
use App\Http\Controllers\Auth\RegisterController;
use App\Http\Controllers\LaporanController;
use App\Http\Controllers\ProfilController;
use Illuminate\Support\Facades\Route;

Route::get('/', fn() => redirect()->route('laporan.form'));

// ===== Publik: warga tanpa login =====
Route::get('/lapor', [LaporanController::class, 'create'])->name('laporan.form');
Route::post('/konfirmasi', [LaporanController::class, 'konfirmasi'])->name('laporan.konfirmasi');
Route::get('/konfirmasi', fn() => redirect()->route('laporan.form'));

// ===== Hanya tamu (belum login) =====
Route::middleware('guest')->group(function () {
    Route::get('/register', [RegisterController::class, 'showForm'])->name('register');
    Route::post('/register', [RegisterController::class, 'store'])->name('register.store');

    Route::get('/login', [LoginController::class, 'showForm'])->name('login');
    Route::post('/login', [LoginController::class, 'authenticate'])->name('login.store');
});

// ===== Hanya petugas yang sudah login =====
Route::middleware('auth')->group(function () {
    Route::get('/laporan', [LaporanController::class, 'index'])->name('laporan.index');
    Route::get('/profil', [ProfilController::class, 'show'])->name('profil');
    Route::post('/logout', [LoginController::class, 'logout'])->name('logout');
});