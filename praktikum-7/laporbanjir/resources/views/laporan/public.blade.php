@extends('layouts.public')

@section('content')
    <div class="grid gap-8 lg:grid-cols-[1.05fr_1.2fr] lg:items-start">
        <section class="rounded-2xl bg-gradient-to-br from-blue-700 via-blue-600 to-sky-500 p-7 text-white shadow-lg">
            <span class="inline-flex rounded-full bg-white/15 px-3 py-1 text-xs font-semibold uppercase tracking-wide">BPBD Kabupaten Bandung</span>
            <h1 class="mt-4 text-3xl font-bold leading-tight">Lapor Banjir</h1>
            <p class="mt-3 text-sm leading-relaxed text-blue-50">Sampaikan informasi genangan atau banjir di wilayah Kabupaten Bandung. Laporan Anda akan ditinjau petugas BPBD berdasarkan lokasi, tinggi air, dan foto kondisi di lapangan.</p>

            <div class="mt-6 space-y-3 text-sm">
                <div class="flex gap-3 rounded-xl bg-white/10 p-3">
                    <span class="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/20 font-bold">1</span>
                    <p>Isi data pelapor, lokasi, kecamatan, dan tinggi air.</p>
                </div>
                <div class="flex gap-3 rounded-xl bg-white/10 p-3">
                    <span class="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/20 font-bold">2</span>
                    <p>Unggah foto kondisi lokasi berformat JPG, JPEG, atau PNG maksimal 2 MB.</p>
                </div>
                <div class="flex gap-3 rounded-xl bg-white/10 p-3">
                    <span class="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/20 font-bold">3</span>
                    <p>Petugas BPBD akan memverifikasi dan memproses laporan Anda.</p>
                </div>
            </div>
        </section>

        <section class="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-7">
            <div class="mb-5">
                <h2 class="text-xl font-bold text-slate-900">Form Pelaporan Warga</h2>
                <p class="mt-1 text-sm text-slate-500">Semua kolom bertanda wajib harus diisi dengan benar.</p>
            </div>

            @include('laporan._form', [
                'action' => route('lapor.store'),
                'method' => 'POST',
                'submitLabel' => 'Kirim Laporan',
                'showStatus' => false,
                'backUrl' => route('home'),
            ])
        </section>
    </div>
@endsection
