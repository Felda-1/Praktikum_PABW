@extends('layouts.app')
@section('title', 'Edit Buku')
@section('content')
<div class="mb-6">
    <h1 class="text-2xl font-bold text-slate-900">Edit Buku</h1>
    <p class="mt-1 text-sm text-slate-500">{{ $buku->judul }}</p>
</div>
<form action="{{ route('buku.update', $buku) }}" method="POST" class="max-w-2xl space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
    @csrf @method('PUT')
    @if ($errors->any())<div class="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">Periksa kembali isian yang ditandai.</div>@endif
    <div>
        <label class="mb-1 block text-sm font-semibold text-slate-700">Judul</label>
        <input name="judul" value="{{ old('judul', $buku->judul) }}" class="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm">
        @error('judul')<p class="mt-1 text-sm font-semibold text-red-600">{{ $message }}</p>@enderror
    </div>
    <div class="grid gap-4 sm:grid-cols-2">
        <div>
            <label class="mb-1 block text-sm font-semibold text-slate-700">Penulis</label>
            <input name="penulis" value="{{ old('penulis', $buku->penulis) }}" class="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm">
            @error('penulis')<p class="mt-1 text-sm font-semibold text-red-600">{{ $message }}</p>@enderror
        </div>
        <div>
            <label class="mb-1 block text-sm font-semibold text-slate-700">Penerbit</label>
            <input name="penerbit" value="{{ old('penerbit', $buku->penerbit) }}" class="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm">
            @error('penerbit')<p class="mt-1 text-sm font-semibold text-red-600">{{ $message }}</p>@enderror
        </div>
    </div>
    <div class="grid gap-4 sm:grid-cols-2">
        <div>
            <label class="mb-1 block text-sm font-semibold text-slate-700">Tahun terbit</label>
            <input name="tahun_terbit" type="number" value="{{ old('tahun_terbit', $buku->tahun_terbit) }}" class="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm">
            @error('tahun_terbit')<p class="mt-1 text-sm font-semibold text-red-600">{{ $message }}</p>@enderror
        </div>
        <div>
            <label class="mb-1 block text-sm font-semibold text-slate-700">Stok</label>
            <input name="stok" type="number" value="{{ old('stok', $buku->stok) }}" class="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm">
            @error('stok')<p class="mt-1 text-sm font-semibold text-red-600">{{ $message }}</p>@enderror
        </div>
    </div>
    <div class="flex gap-3 pt-2">
        <button type="submit" class="rounded-lg bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-800">Simpan Perubahan</button>
        <a href="{{ route('buku.show', $buku) }}" class="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-600">Batal</a>
    </div>
</form>
@endsection
