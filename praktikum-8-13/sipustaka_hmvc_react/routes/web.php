<?php

use App\Models\User;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Modules\Buku\Models\Buku;
use Modules\Peminjaman\Models\Peminjaman;

Route::inertia('/', 'welcome')->name('home');

Route::middleware('auth')->group(function () {
    Route::get('dashboard', function () {
        return Inertia::render('dashboard', [
            'stats' => [
                'totalBuku' => Buku::count(),
                'totalPeminjaman' => Peminjaman::count(),
                'dipinjam' => Peminjaman::where('status', 'Dipinjam')->count(),
                'totalUser' => User::count(),
            ],
        ]);
    })->name('dashboard');
});

require __DIR__.'/settings.php';
