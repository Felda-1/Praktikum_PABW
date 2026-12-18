<x-app-layout>
    <x-slot name="header">
        <div class="flex flex-wrap items-center justify-between gap-3">
            <div>
                <h2 class="text-xl font-bold leading-tight text-slate-900">Daftar Laporan Banjir</h2>
                <p class="mt-1 text-sm text-slate-500">Kelola laporan warga yang masuk ke BPBD Kabupaten Bandung.</p>
            </div>
            <a href="{{ route('laporan.create') }}" class="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700">+ Tambah Laporan</a>
        </div>
    </x-slot>

    <div class="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        @forelse ($laporans as $laporan)
            @php
                $badge = match ($laporan->status) {
                    'Diproses' => 'bg-blue-100 text-blue-700',
                    'Selesai' => 'bg-emerald-100 text-emerald-700',
                    default => 'bg-amber-100 text-amber-700',
                };
            @endphp
            <article class="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md">
                <a href="{{ route('laporan.show', $laporan) }}" class="block">
                    <img src="{{ asset('storage/' . $laporan->foto) }}" alt="Foto laporan {{ $laporan->nama_pelapor }}" class="h-40 w-full object-cover">
                </a>
                <div class="flex flex-1 flex-col p-4">
                    <div class="flex items-start justify-between gap-2">
                        <h3 class="font-bold leading-snug text-slate-900">{{ $laporan->nama_pelapor }}</h3>
                        <span class="shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold {{ $badge }}">{{ $laporan->status }}</span>
                    </div>
                    <p class="mt-2 text-sm text-slate-600">{{ $laporan->kecamatan }} &middot; {{ $laporan->tinggi_air }} cm</p>
                    <p class="mt-1 line-clamp-2 text-xs text-slate-500">{{ $laporan->lokasi }}</p>
                    <p class="mt-2 text-xs text-slate-400">{{ $laporan->created_at->format('d/m/Y H:i') }} WIB</p>

                    <div class="mt-4 flex items-center gap-3 border-t border-slate-100 pt-3 text-sm">
                        <a href="{{ route('laporan.show', $laporan) }}" class="font-semibold text-blue-600 hover:text-blue-700">Detail</a>
                        <a href="{{ route('laporan.edit', $laporan) }}" class="font-semibold text-slate-600 hover:text-slate-900">Edit</a>
                        <form action="{{ route('laporan.destroy', $laporan) }}" method="POST" class="ml-auto" onsubmit="return confirm('Hapus laporan ini? Foto laporan juga akan dihapus.');">
                            @csrf
                            @method('DELETE')
                            <button type="submit" class="font-semibold text-red-600 hover:text-red-700">Hapus</button>
                        </form>
                    </div>
                </div>
            </article>
        @empty
            <div class="col-span-full rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500">
                Belum ada laporan banjir. Klik tombol Tambah Laporan untuk mulai mengisi data.
            </div>
        @endforelse
    </div>

    <div class="mt-8">
        {{ $laporans->links() }}
    </div>
</x-app-layout>
