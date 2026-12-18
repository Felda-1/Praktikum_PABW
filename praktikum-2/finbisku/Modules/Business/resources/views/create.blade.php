@extends('layouts.user')
@section('title', 'Tambah usaha')
@section('content')
<x-page-header title="Tambah usaha" subtitle="Lengkapi data usaha dan unggah foto usaha." />
<form action="{{ route('business.store') }}" method="POST" enctype="multipart/form-data" class="bg-white border border-neutral-200 rounded-card p-6 max-w-2xl space-y-5" novalidate>
    @csrf

    @if ($errors->any())
        <div class="rounded-btn border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            Periksa kembali isian yang ditandai sebelum menyimpan.
        </div>
    @endif

    <x-field label="Nama usaha" name="nama" placeholder="Contoh: Kopi Senja" />
    <x-field label="Jenis usaha" name="jenis" type="select" :options="['Kuliner', 'Minuman', 'Fashion', 'Jasa', 'Lainnya']" />
    <x-field label="Kota" name="kota" placeholder="Contoh: Bandung" />
    <x-field label="Alamat" name="alamat" placeholder="Alamat lengkap usaha" />
    <x-field label="Nomor telepon" name="no_telepon" placeholder="Contoh: 081234567890" />
    <x-field label="Email usaha" name="email" type="email" placeholder="nama@usaha.id" />
    <x-field label="Deskripsi" name="deskripsi" type="textarea" placeholder="Ceritakan singkat usahamu" />

    <div>
        <label for="foto" class="block text-sm font-semibold text-neutral-700 mb-1.5">Foto usaha</label>
        <input id="foto" name="foto" type="file" accept=".jpg,.jpeg,.png,image/jpeg,image/png"
            class="block w-full cursor-pointer rounded-input border border-neutral-300 bg-white text-sm text-neutral-700 file:mr-4 file:border-0 file:bg-finbisku-gold-50 file:px-4 file:py-2.5 file:text-sm file:font-semibold file:text-finbisku-gold-600 hover:file:bg-finbisku-gold-100">
        <p class="mt-1.5 text-xs text-neutral-500">Format JPG, JPEG, atau PNG. Ukuran maksimal 2 MB.</p>
        @error('foto')<p class="mt-1.5 text-sm font-semibold text-red-600" role="alert">{{ $message }}</p>@enderror
    </div>

    <div class="flex gap-3 pt-2">
        <x-button type="submit">Simpan usaha</x-button>
        <x-button :href="route('business.index')" variant="outline">Batal</x-button>
    </div>
</form>
@endsection
