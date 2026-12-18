<x-app-layout>
    <x-slot name="header">
        <div class="flex flex-wrap items-center justify-between gap-3">
            <div>
                <h2 class="text-xl font-bold leading-tight text-slate-900">Edit Laporan Banjir</h2>
                <p class="mt-1 text-sm text-slate-500">Perbarui data, status, atau foto laporan {{ $laporan->nama_pelapor }}.</p>
            </div>
            <a href="{{ route('laporan.show', $laporan) }}" class="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50">&larr; Kembali</a>
        </div>
    </x-slot>

    <div class="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-7">
        @include('laporan._form', [
            'action' => route('laporan.update', $laporan),
            'method' => 'PUT',
            'submitLabel' => 'Perbarui Laporan',
            'showStatus' => true,
            'backUrl' => route('laporan.show', $laporan),
        ])
    </div>
</x-app-layout>
