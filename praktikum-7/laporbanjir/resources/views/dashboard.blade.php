<x-app-layout>
    <x-slot name="header">
        <div class="flex flex-wrap items-center justify-between gap-3">
            <div>
                <h2 class="text-xl font-bold leading-tight text-slate-900">Dashboard Petugas</h2>
                <p class="mt-1 text-sm text-slate-500">Ringkasan laporan banjir yang masuk melalui LaporBanjir.</p>
            </div>
            <a href="{{ route('laporan.create') }}" class="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700">+ Tambah Laporan</a>
        </div>
    </x-slot>

    <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p class="text-sm font-medium text-slate-500">Total laporan</p>
            <p class="mt-2 text-3xl font-bold text-slate-900">{{ $total }}</p>
        </div>
        <div class="rounded-2xl border border-amber-200 bg-amber-50 p-5 shadow-sm">
            <p class="text-sm font-medium text-amber-700">Menunggu</p>
            <p class="mt-2 text-3xl font-bold text-amber-800">{{ $menunggu }}</p>
        </div>
        <div class="rounded-2xl border border-blue-200 bg-blue-50 p-5 shadow-sm">
            <p class="text-sm font-medium text-blue-700">Diproses</p>
            <p class="mt-2 text-3xl font-bold text-blue-800">{{ $diproses }}</p>
        </div>
        <div class="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 shadow-sm">
            <p class="text-sm font-medium text-emerald-700">Selesai</p>
            <p class="mt-2 text-3xl font-bold text-emerald-800">{{ $selesai }}</p>
        </div>
    </div>

    <div class="mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div class="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <h3 class="font-bold text-slate-900">Laporan terbaru</h3>
            <a href="{{ route('laporan.index') }}" class="text-sm font-semibold text-blue-600 hover:text-blue-700">Lihat semua</a>
        </div>
        <div class="overflow-x-auto">
            <table class="w-full text-sm">
                <thead class="bg-slate-50 text-left text-slate-500">
                    <tr>
                        <th class="px-5 py-3 font-semibold">Pelapor</th>
                        <th class="px-5 py-3 font-semibold">Kecamatan</th>
                        <th class="px-5 py-3 font-semibold">Tinggi air</th>
                        <th class="px-5 py-3 font-semibold">Status</th>
                        <th class="px-5 py-3"></th>
                    </tr>
                </thead>
                <tbody class="divide-y divide-slate-100">
                    @forelse ($terbaru as $laporan)
                        @php
                            $badge = match ($laporan->status) {
                                'Diproses' => 'bg-blue-100 text-blue-700',
                                'Selesai' => 'bg-emerald-100 text-emerald-700',
                                default => 'bg-amber-100 text-amber-700',
                            };
                        @endphp
                        <tr class="hover:bg-slate-50">
                            <td class="px-5 py-3 font-semibold text-slate-800">{{ $laporan->nama_pelapor }}</td>
                            <td class="px-5 py-3 text-slate-600">{{ $laporan->kecamatan }}</td>
                            <td class="px-5 py-3 text-slate-600">{{ $laporan->tinggi_air }} cm</td>
                            <td class="px-5 py-3"><span class="rounded-full px-2.5 py-1 text-xs font-semibold {{ $badge }}">{{ $laporan->status }}</span></td>
                            <td class="px-5 py-3 text-right"><a href="{{ route('laporan.show', $laporan) }}" class="font-semibold text-blue-600 hover:text-blue-700">Detail</a></td>
                        </tr>
                    @empty
                        <tr><td colspan="5" class="px-5 py-8 text-center text-slate-500">Belum ada laporan banjir.</td></tr>
                    @endforelse
                </tbody>
            </table>
        </div>
    </div>
</x-app-layout>
