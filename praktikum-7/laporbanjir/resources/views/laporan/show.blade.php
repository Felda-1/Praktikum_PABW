<x-app-layout>
    <x-slot name="header">
        <div class="flex flex-wrap items-center justify-between gap-3">
            <div>
                <h2 class="text-xl font-bold leading-tight text-slate-900">Detail Laporan Banjir</h2>
                <p class="mt-1 text-sm text-slate-500">Laporan dari {{ $laporan->nama_pelapor }} &middot; {{ $laporan->created_at->format('d/m/Y H:i') }} WIB</p>
            </div>
            <div class="flex flex-wrap items-center gap-2">
                <a href="{{ route('laporan.index') }}" class="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50">&larr; Kembali</a>
                <a href="{{ route('laporan.edit', $laporan) }}" class="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700">Edit Laporan</a>
                <form action="{{ route('laporan.destroy', $laporan) }}" method="POST" onsubmit="return confirm('Hapus laporan ini? Foto laporan juga akan dihapus.');">
                    @csrf
                    @method('DELETE')
                    <button type="submit" class="rounded-lg border border-red-200 bg-white px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-50">Hapus</button>
                </form>
            </div>
        </div>
    </x-slot>

    @php
        $badge = match ($laporan->status) {
            'Diproses' => 'bg-blue-100 text-blue-700',
            'Selesai' => 'bg-emerald-100 text-emerald-700',
            default => 'bg-amber-100 text-amber-700',
        };
    @endphp

    <div class="grid gap-6 lg:grid-cols-[1.15fr_1fr]">
        <div class="overflow-hidden rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
            <img src="{{ asset('storage/' . $laporan->foto) }}" alt="Foto laporan {{ $laporan->nama_pelapor }}" class="max-h-[520px] w-full rounded-xl object-contain bg-slate-100">
        </div>

        <div class="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div class="flex items-center justify-between gap-3">
                <h3 class="text-lg font-bold text-slate-900">{{ $laporan->nama_pelapor }}</h3>
                <span class="rounded-full px-3 py-1 text-xs font-semibold {{ $badge }}">{{ $laporan->status }}</span>
            </div>

            <dl class="mt-5 divide-y divide-slate-100 text-sm">
                <div class="grid grid-cols-3 gap-3 py-3">
                    <dt class="font-semibold text-slate-500">Nomor HP</dt>
                    <dd class="col-span-2 text-slate-800">{{ $laporan->no_hp }}</dd>
                </div>
                <div class="grid grid-cols-3 gap-3 py-3">
                    <dt class="font-semibold text-slate-500">Kecamatan</dt>
                    <dd class="col-span-2 text-slate-800">{{ $laporan->kecamatan }}</dd>
                </div>
                <div class="grid grid-cols-3 gap-3 py-3">
                    <dt class="font-semibold text-slate-500">Lokasi</dt>
                    <dd class="col-span-2 text-slate-800">{{ $laporan->lokasi }}</dd>
                </div>
                <div class="grid grid-cols-3 gap-3 py-3">
                    <dt class="font-semibold text-slate-500">Tinggi air</dt>
                    <dd class="col-span-2 text-slate-800">{{ $laporan->tinggi_air }} cm</dd>
                </div>
                <div class="grid grid-cols-3 gap-3 py-3">
                    <dt class="font-semibold text-slate-500">Keterangan</dt>
                    <dd class="col-span-2 whitespace-pre-line text-slate-800">{{ $laporan->keterangan ?: '-' }}</dd>
                </div>
            </dl>

            <div class="mt-5 rounded-xl bg-slate-50 p-4 text-xs text-slate-500">
                Foto tersimpan di disk <span class="font-mono text-slate-700">public</span> dengan path <span class="font-mono text-slate-700">{{ $laporan->foto }}</span>.
            </div>
        </div>
    </div>
</x-app-layout>
