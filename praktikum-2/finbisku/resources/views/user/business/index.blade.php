@extends('layouts.user')
@section('title', 'Usaha Saya')
@section('content')
<x-page-header title="Usaha saya" subtitle="Semua usaha yang Anda kelola.">
    <x-button :href="route('business.create')" icon="plus">Tambah usaha</x-button>
</x-page-header>
<div class="bg-white border border-neutral-200 rounded-card overflow-x-auto">
    <table class="w-full text-sm">
        <thead class="bg-neutral-50 text-left text-neutral-500">
            <tr>
                <th class="px-4 py-3 font-semibold">Foto</th>
                <th class="px-4 py-3 font-semibold">Nama usaha</th>
                <th class="px-4 py-3 font-semibold">Jenis</th>
                <th class="px-4 py-3 font-semibold">Kota</th>
                <th class="px-4 py-3 font-semibold"></th>
            </tr>
        </thead>
        <tbody class="divide-y divide-neutral-100">
            @forelse ($businesses as $business)
                <tr class="hover:bg-neutral-50">
                    <td class="px-4 py-3">
                        @if ($business->foto)
                            <img src="{{ asset('storage/' . $business->foto) }}" alt="Foto {{ $business->nama }}" class="h-14 w-20 rounded-lg border border-neutral-200 object-cover">
                        @else
                            <div class="flex h-14 w-20 items-center justify-center rounded-lg border border-dashed border-neutral-300 bg-neutral-50 text-[10px] text-neutral-400">Tanpa foto</div>
                        @endif
                    </td>
                    <td class="px-4 py-3"><a href="{{ route('business.show', $business) }}" class="font-semibold text-finbisku-gold-600 hover:text-finbisku-gold-500">{{ $business->nama }}</a></td>
                    <td class="px-4 py-3"><x-badge>{{ $business->jenis }}</x-badge></td>
                    <td class="px-4 py-3">{{ $business->kota }}</td>
                    <td class="px-4 py-3">
                        <div class="flex items-center gap-3 text-sm">
                            <a href="{{ route('business.show', $business) }}" class="font-semibold text-finbisku-gold-600 hover:text-finbisku-gold-500">Lihat</a>
                            <a href="{{ route('business.edit', $business) }}" class="font-semibold text-neutral-500 hover:text-neutral-800">Ubah</a>
                            <form action="{{ route('business.destroy', $business) }}" method="POST" onsubmit="return confirm('Hapus usaha ini? Transaksi terkait juga akan terhapus.');">
                                @csrf
                                @method('DELETE')
                                <button type="submit" class="font-semibold text-red-600 hover:text-red-700">Hapus</button>
                            </form>
                        </div>
                    </td>
                </tr>
            @empty
                <tr><td colspan="5" class="px-4 py-6 text-center text-neutral-500">Belum ada usaha.</td></tr>
            @endforelse
        </tbody>
    </table>
</div>
<div class="mt-5">
    {{ $businesses->links() }}
</div>
@endsection
