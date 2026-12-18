<?php

namespace App\Http\Controllers;

use App\Http\Requests\LaporanRequest;
use App\Models\Laporan;
use App\Support\KecamatanBandung;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Storage;
use Illuminate\View\View;

class LaporanController extends Controller
{
    public function index(): View
    {
        return view('laporan.index', [
            'laporans' => Laporan::latest()->paginate(8),
        ]);
    }

    public function create(): View
    {
        return view('laporan.create', [
            'daftarKecamatan' => KecamatanBandung::all(),
        ]);
    }

    public function store(LaporanRequest $request): RedirectResponse
    {
        $data = $request->validated();
        $data['foto'] = $request->file('foto')->store('laporan', 'public');
        $data['status'] = $data['status'] ?? 'Menunggu';

        $laporan = Laporan::create($data);

        return redirect()->route('laporan.show', $laporan)
            ->with('status', 'Laporan banjir berhasil ditambahkan.');
    }

    public function show(Laporan $laporan): View
    {
        return view('laporan.show', compact('laporan'));
    }

    public function edit(Laporan $laporan): View
    {
        return view('laporan.edit', [
            'laporan' => $laporan,
            'daftarKecamatan' => KecamatanBandung::all(),
        ]);
    }

    public function update(LaporanRequest $request, Laporan $laporan): RedirectResponse
    {
        $data = $request->validated();

        if ($request->hasFile('foto')) {
            Storage::disk('public')->delete($laporan->foto);
            $data['foto'] = $request->file('foto')->store('laporan', 'public');
        } else {
            unset($data['foto']);
        }

        $data['status'] = $data['status'] ?? $laporan->status;

        $laporan->update($data);

        return redirect()->route('laporan.show', $laporan)
            ->with('status', 'Laporan banjir berhasil diperbarui.');
    }

    public function destroy(Laporan $laporan): RedirectResponse
    {
        Storage::disk('public')->delete($laporan->foto);
        $laporan->delete();

        return redirect()->route('laporan.index')
            ->with('status', 'Laporan banjir berhasil dihapus.');
    }
}
