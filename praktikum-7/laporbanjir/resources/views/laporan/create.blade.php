<x-app-layout>
    <x-slot name="header">
        <div class="flex flex-wrap items-center justify-between gap-3">
            <div>
                <h2 class="text-xl font-bold leading-tight text-slate-900">Tambah Laporan Banjir</h2>
                <p class="mt-1 text-sm text-slate-500">Masukkan data laporan baru sebagai petugas BPBD.</p>
            </div>
            <a href="{{ route('laporan.index') }}" class="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50">&larr; Kembali</a>
        </div>
    </x-slot>

    <div class="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-7">
        @include('laporan._form', [
            'action' => route('laporan.store'),
            'method' => 'POST',
            'submitLabel' => 'Simpan Laporan',
            'showStatus' => true,
            'backUrl' => route('laporan.index'),
        ])
    </div>
</x-app-layout>
