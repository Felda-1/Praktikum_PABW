<?php

namespace Modules\Keuangan\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Modules\Keuangan\Http\Requests\Api\KeuanganApiRequest;
use Modules\Keuangan\Models\Keuangan;

class KeuanganApiController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();

        $data = Keuangan::query()
            ->with('business')
            ->when(! $user->isAdmin(), function ($query) use ($user) {
                $query->whereHas('business', fn ($business) => $business->where('user_id', $user->id));
            })
            ->latest('tanggal')
            ->paginate(10);

        return response()->json($data->through(fn (Keuangan $keuangan) => $this->payload($keuangan)));
    }

    public function store(KeuanganApiRequest $request): JsonResponse
    {
        $data = $request->validated();
        $data['bukti'] = $request->file('bukti')->store('keuangan', 'public');

        $keuangan = Keuangan::create($data);

        return response()->json([
            'message' => 'Transaksi keuangan berhasil ditambahkan.',
            'data' => $this->payload($keuangan->load('business')),
        ], 201);
    }

    public function show(Request $request, Keuangan $keuangan): JsonResponse
    {
        $this->authorizeOwner($request, $keuangan);

        return response()->json([
            'message' => 'Detail transaksi keuangan berhasil diambil.',
            'data' => $this->payload($keuangan->load('business')),
        ]);
    }

    public function update(KeuanganApiRequest $request, Keuangan $keuangan): JsonResponse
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

        return response()->json([
            'message' => 'Transaksi keuangan berhasil diperbarui.',
            'data' => $this->payload($keuangan->fresh()->load('business')),
        ]);
    }

    public function destroy(Request $request, Keuangan $keuangan): JsonResponse
    {
        $this->authorizeOwner($request, $keuangan);

        if ($keuangan->bukti) {
            Storage::disk('public')->delete($keuangan->bukti);
        }

        $keuangan->delete();

        return response()->json(['message' => 'Transaksi keuangan berhasil dihapus.']);
    }

    private function authorizeOwner(Request $request, Keuangan $keuangan): void
    {
        abort_if(
            ! $request->user()->isAdmin() && $keuangan->business?->user_id !== $request->user()->id,
            403,
            'Anda tidak berhak mengakses transaksi milik pengguna lain.'
        );
    }

    private function payload(Keuangan $keuangan): array
    {
        return [
            'id' => $keuangan->id,
            'business_id' => $keuangan->business_id,
            'business_nama' => $keuangan->business?->nama,
            'jenis' => $keuangan->jenis,
            'kategori' => $keuangan->kategori,
            'jumlah' => $keuangan->jumlah,
            'tanggal' => $keuangan->tanggal?->format('Y-m-d'),
            'keterangan' => $keuangan->keterangan,
            'bukti' => $keuangan->bukti,
            'bukti_url' => $keuangan->bukti ? Storage::disk('public')->url($keuangan->bukti) : null,
            'created_at' => $keuangan->created_at?->toISOString(),
            'updated_at' => $keuangan->updated_at?->toISOString(),
        ];
    }
}
