@extends('layouts.app')
@section('title', 'Detail Buku')
@section('content')
<div class="mb-6 flex items-center justify-between gap-4">
    <div>
        <h1 class="text-2xl font-bold text-slate-900">{{ $buku->judul }}</h1>
        <p class="mt-1 text-sm text-slate-500">Detail koleksi buku.</p>
    </div>
    @if (auth()->user()->isAdmin())
        <a href="{{ route('buku.edit', $buku) }}" class="rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-bold text-white">Edit Buku</a>
    @endif
</div>
<div class="max-w-2xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
    <dl class="divide-y divide-slate-100 text-sm">
        <div class="flex justify-between gap-4 py-3"><dt class="text-slate-500">Judul</dt><dd class="font-semibold text-slate-900">{{ $buku->judul }}</dd></div>
        <div class="flex justify-between gap-4 py-3"><dt class="text-slate-500">Penulis</dt><dd>{{ $buku->penulis }}</dd></div>
        <div class="flex justify-between gap-4 py-3"><dt class="text-slate-500">Penerbit</dt><dd>{{ $buku->penerbit }}</dd></div>
        <div class="flex justify-between gap-4 py-3"><dt class="text-slate-500">Tahun terbit</dt><dd>{{ $buku->tahun_terbit }}</dd></div>
        <div class="flex justify-between gap-4 py-3"><dt class="text-slate-500">Stok</dt><dd>{{ $buku->stok }}</dd></div>
    </dl>
    <a href="{{ route('buku.index') }}" class="mt-5 inline-block text-sm font-semibold text-emerald-700 hover:underline">&larr; Kembali ke daftar buku</a>
</div>
@endsection
