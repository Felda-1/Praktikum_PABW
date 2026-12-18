@extends('layouts.app')
@section('title', 'Data Buku')
@section('content')
<div class="mb-6 flex flex-wrap items-end justify-between gap-4">
    <div>
        <h1 class="text-2xl font-bold text-slate-900">Data Buku</h1>
        <p class="mt-1 text-sm text-slate-500">Koleksi buku perpustakaan SiPustaka.</p>
    </div>
    @if (auth()->user()->isAdmin())
        <a href="{{ route('buku.create') }}" class="rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-800">+ Tambah Buku</a>
    @endif
</div>

<form method="GET" action="{{ route('buku.index') }}" class="mb-5 flex flex-wrap gap-3">
    <input name="q" value="{{ $q }}" placeholder="Cari judul, penulis, atau penerbit..." class="min-w-[240px] flex-1 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-100">
    <button type="submit" class="rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-700">Cari</button>
    @if ($q !== '')
        <a href="{{ route('buku.index') }}" class="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50">Reset</a>
    @endif
</form>

<div class="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
    <table class="w-full text-left text-sm">
        <thead class="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <tr>
                <th class="px-5 py-3">Judul</th>
                <th class="px-5 py-3">Penulis</th>
                <th class="px-5 py-3">Penerbit</th>
                <th class="px-5 py-3">Tahun</th>
                <th class="px-5 py-3">Stok</th>
                <th class="px-5 py-3"></th>
            </tr>
        </thead>
        <tbody class="divide-y divide-slate-100">
            @forelse ($bukus as $buku)
                <tr class="hover:bg-slate-50">
                    <td class="px-5 py-3.5 font-semibold text-slate-900">{{ $buku->judul }}</td>
                    <td class="px-5 py-3.5">{{ $buku->penulis }}</td>
                    <td class="px-5 py-3.5">{{ $buku->penerbit }}</td>
                    <td class="px-5 py-3.5">{{ $buku->tahun_terbit }}</td>
                    <td class="px-5 py-3.5"><span class="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700">{{ $buku->stok }}</span></td>
                    <td class="px-5 py-3.5">
                        <div class="flex items-center gap-3 text-xs font-semibold">
                            <a href="{{ route('buku.show', $buku) }}" class="text-emerald-700 hover:underline">Detail</a>
                            @if (auth()->user()->isAdmin())
                                <a href="{{ route('buku.edit', $buku) }}" class="text-slate-600 hover:underline">Edit</a>
                                <form action="{{ route('buku.destroy', $buku) }}" method="POST" onsubmit="return confirm('Hapus buku ini?');">
                                    @csrf @method('DELETE')
                                    <button type="submit" class="text-red-600 hover:underline">Hapus</button>
                                </form>
                            @endif
                        </div>
                    </td>
                </tr>
            @empty
                <tr><td colspan="6" class="px-5 py-8 text-center text-slate-500">Tidak ada buku yang ditemukan.</td></tr>
            @endforelse
        </tbody>
    </table>
</div>
<div class="mt-5">{{ $bukus->links() }}</div>
@endsection
