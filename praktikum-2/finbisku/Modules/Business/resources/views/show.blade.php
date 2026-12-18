@extends('layouts.user')
@section('title', 'Detail usaha')
@section('content')
<x-page-header :title="$business->nama" :subtitle="'Usaha #'.$business->id">
    <div class="flex flex-wrap items-center gap-2">
        <x-button :href="route('business.edit', $business)">Ubah usaha</x-button>
        <form action="{{ route('business.destroy', $business) }}" method="POST" onsubmit="return confirm('Hapus usaha ini? Transaksi terkait juga akan terhapus.');">
            @csrf
            @method('DELETE')
            <button type="submit" class="inline-flex items-center justify-center gap-2 rounded-btn border border-red-200 bg-white px-4 py-2 text-sm font-semibold text-red-600 transition-all hover:bg-red-50">Hapus usaha</button>
        </form>
    </div>
</x-page-header>

<div class="grid gap-5 lg:grid-cols-[1fr_1.2fr] max-w-5xl">
    <div class="bg-white border border-neutral-200 rounded-card p-3">
        @if ($business->foto)
            <img src="{{ asset('storage/' . $business->foto) }}" alt="Foto {{ $business->nama }}" class="max-h-96 w-full rounded-xl bg-neutral-100 object-contain">
            <p class="mt-2 px-1 text-xs text-neutral-500">Foto tersimpan di <span class="font-mono text-neutral-700">storage/app/public/{{ $business->foto }}</span></p>
        @else
            <div class="flex h-64 items-center justify-center rounded-xl border border-dashed border-neutral-300 bg-neutral-50 text-sm text-neutral-400">Belum ada foto usaha</div>
        @endif
    </div>

    <x-detail-list :items="[
        ['label' => 'Jenis usaha', 'value' => $business->jenis, 'badge' => true],
        ['label' => 'Kota', 'value' => $business->kota],
        ['label' => 'Alamat', 'value' => $business->alamat ?: '-'],
        ['label' => 'Nomor telepon', 'value' => $business->no_telepon ?: '-'],
        ['label' => 'Email usaha', 'value' => $business->email ?: '-'],
        ['label' => 'Deskripsi', 'value' => $business->deskripsi ?: '-'],
        ['label' => 'Jumlah transaksi', 'value' => $business->transactions()->count().' transaksi'],
    ]" />
</div>

<div class="mt-5">
    <x-button :href="route('business.index')" variant="outline">&larr; Kembali</x-button>
</div>
@endsection
