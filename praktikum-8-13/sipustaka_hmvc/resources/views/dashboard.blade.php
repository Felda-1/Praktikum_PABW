@extends('layouts.app')
@section('title', 'Dashboard')
@section('content')
<div class="mb-7">
    <h1 class="text-2xl font-bold text-slate-900">Dashboard</h1>
    <p class="mt-1 text-sm text-slate-500">Ringkasan koleksi dan aktivitas perpustakaan.</p>
</div>

<div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
    <div class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <p class="text-sm font-semibold text-slate-500">Total Buku</p>
        <p class="mt-2 text-3xl font-black text-emerald-700">{{ $totalBuku }}</p>
    </div>
    <div class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <p class="text-sm font-semibold text-slate-500">Total Peminjaman</p>
        <p class="mt-2 text-3xl font-black text-blue-700">{{ $totalPeminjaman }}</p>
    </div>
    <div class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <p class="text-sm font-semibold text-slate-500">Sedang Dipinjam</p>
        <p class="mt-2 text-3xl font-black text-amber-600">{{ $dipinjam }}</p>
    </div>
    <div class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <p class="text-sm font-semibold text-slate-500">Pengguna Terdaftar</p>
        <p class="mt-2 text-3xl font-black text-slate-800">{{ $totalUser }}</p>
    </div>
</div>

<div class="mt-7 grid gap-5 lg:grid-cols-2">
    <a href="{{ route('buku.index') }}" class="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 transition hover:shadow-md">
        <h2 class="text-lg font-bold text-emerald-900">Koleksi Buku</h2>
        <p class="mt-1 text-sm text-emerald-800">Lihat, cari, dan kelola data buku perpustakaan.</p>
    </a>
    <a href="{{ route('peminjaman.index') }}" class="rounded-2xl border border-blue-200 bg-blue-50 p-6 transition hover:shadow-md">
        <h2 class="text-lg font-bold text-blue-900">Peminjaman Buku</h2>
        <p class="mt-1 text-sm text-blue-800">Catat peminjaman dan unggah bukti peminjaman.</p>
    </a>
</div>
@endsection
