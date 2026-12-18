<?php

namespace Modules\Keuangan\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Models\Business;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Storage;
use Illuminate\View\View;
use Inertia\Inertia;
use Inertia\Response;
use Modules\Keuangan\Http\Requests\KeuanganRequest;
use Modules\Keuangan\Models\Keuangan;

class KeuanganController extends Controller
{
    public function index(): View
    {
        return view('keuangan::index', [
            'businesses' => Business::orderBy('nama')->get(),
        ]);
    }

    public function reactIndex(): Response
    {
        return Inertia::render('Keuangan/Index', [
            'businesses' => Business::orderBy('nama')->get(['id', 'nama']),
        ]);
    }

    public function data(): JsonResponse
    {
        $data = Keuangan::with('business')->latest('tanggal')->get()->map(fn (Keuangan $k) => [
            'id' => $k->id,
            'business_id' => $k->business_id,
            'business_nama' => $k->business?->nama ?? '-',
            'jenis' => $k->jenis,
            'kategori' => $k->kategori,
            'jumlah' => $k->jumlah,
            'tanggal' => $k->tanggal?->format('Y-m-d'),
            'keterangan' => $k->keterangan,
            'bukti' => $k->bukti,
            'bukti_url' => $k->bukti ? asset('storage/' . $k->bukti) : null,
        ]);

        return response()->json(['data' => $data]);
    }

    public function store(KeuanganRequest $request): JsonResponse
    {
        $data = $request->validated();
        $data['bukti'] = $request->file('bukti')->store('keuangan', 'public');
        $keuangan = Keuangan::create($data);

        return response()->json(['message' => 'Transaksi keuangan berhasil ditambahkan.', 'data' => $keuangan], 201);
    }

    public function update(KeuanganRequest $request, Keuangan $keuangan): JsonResponse
    {
        $data = $request->validated();

        if ($request->hasFile('bukti')) {
            if ($keuangan->bukti) {
                Storage::disk('public')->delete($keuangan->bukti);
            }
            $data['bukti'] = $request->file('bukti')->store('keuangan', 'public');
        } else {
            unset($data['bukti']);
        }

        $keuangan->update($data);

        return response()->json(['message' => 'Transaksi keuangan berhasil diperbarui.', 'data' => $keuangan->fresh()]);
    }

    public function destroy(Keuangan $keuangan): JsonResponse
    {
        if ($keuangan->bukti) {
            Storage::disk('public')->delete($keuangan->bukti);
        }
        $keuangan->delete();

        return response()->json(['message' => 'Transaksi keuangan berhasil dihapus.']);
    }
}
