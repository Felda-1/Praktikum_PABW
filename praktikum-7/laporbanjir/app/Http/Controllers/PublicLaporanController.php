<?php

namespace App\Http\Controllers;

use App\Http\Requests\LaporanRequest;
use App\Models\Laporan;
use App\Support\KecamatanBandung;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Storage;
use Illuminate\View\View;

class PublicLaporanController extends Controller
{
    public function create(): View
    {
        return view('laporan.public', [
            'daftarKecamatan' => KecamatanBandung::all(),
        ]);
    }

    public function store(LaporanRequest $request): RedirectResponse
    {
        $data = $request->validated();
        $data['foto'] = $request->file('foto')->store('laporan', 'public');
        $data['status'] = 'Menunggu';

        Laporan::create($data);

        return redirect()->route('home')
            ->with('status', 'Laporan banjir berhasil dikirim. Petugas akan meninjau laporan Anda.');
    }
}
