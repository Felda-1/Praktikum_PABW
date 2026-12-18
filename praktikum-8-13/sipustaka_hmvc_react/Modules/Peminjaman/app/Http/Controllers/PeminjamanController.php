<?php

namespace Modules\Peminjaman\Http\Controllers;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;
use Modules\Peminjaman\Http\Requests\PeminjamanRequest;
use Modules\Peminjaman\Models\Peminjaman;

class PeminjamanController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Peminjaman/Index');
    }

    public function data(): JsonResponse
    {
        $data = Peminjaman::latest()->get()->map(fn (Peminjaman $p) => [
            'id' => $p->id,
            'nama_peminjam' => $p->nama_peminjam,
            'judul_buku' => $p->judul_buku,
            'tanggal_pinjam' => $p->tanggal_pinjam?->format('Y-m-d'),
            'tanggal_kembali' => $p->tanggal_kembali?->format('Y-m-d'),
            'status' => $p->status,
            'bukti' => $p->bukti,
            'bukti_url' => asset('storage/'.$p->bukti),
        ]);

        return response()->json(['data' => $data]);
    }

    public function store(PeminjamanRequest $request): JsonResponse
    {
        $data = $request->validated();
        $data['bukti'] = $request->file('bukti')->store('peminjaman', 'public');
        $data['user_id'] = $request->user()->id;

        $peminjaman = Peminjaman::create($data);

        return response()->json([
            'message' => 'Peminjaman berhasil ditambahkan.',
            'data' => $peminjaman,
        ], 201);
    }

    public function update(PeminjamanRequest $request, Peminjaman $peminjaman): JsonResponse
    {
        $data = $request->validated();

        if ($request->hasFile('bukti')) {
            Storage::disk('public')->delete($peminjaman->bukti);
            $data['bukti'] = $request->file('bukti')->store('peminjaman', 'public');
        } else {
            unset($data['bukti']);
        }

        $peminjaman->update($data);

        return response()->json([
            'message' => 'Peminjaman berhasil diperbarui.',
            'data' => $peminjaman->fresh(),
        ]);
    }

    public function destroy(Peminjaman $peminjaman): JsonResponse
    {
        Storage::disk('public')->delete($peminjaman->bukti);
        $peminjaman->delete();

        return response()->json(['message' => 'Peminjaman berhasil dihapus.']);
    }
}
