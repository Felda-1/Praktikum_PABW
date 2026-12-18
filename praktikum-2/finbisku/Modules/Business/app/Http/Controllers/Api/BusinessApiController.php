<?php

namespace Modules\Business\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Business;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Modules\Business\Http\Requests\Api\BusinessApiRequest;

class BusinessApiController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $q = trim((string) $request->query('q', ''));
        $user = $request->user();

        $businesses = Business::query()
            ->withCount('transactions')
            ->when(! $user->isAdmin(), fn ($query) => $query->where('user_id', $user->id))
            ->when($q !== '', function ($query) use ($q) {
                $query->where(function ($sub) use ($q) {
                    $sub->where('nama', 'like', "%{$q}%")
                        ->orWhere('jenis', 'like', "%{$q}%")
                        ->orWhere('kota', 'like', "%{$q}%");
                });
            })
            ->orderBy('nama')
            ->paginate(10);

        return response()->json($businesses->through(fn (Business $business) => $this->payload($business)));
    }

    public function store(BusinessApiRequest $request): JsonResponse
    {
        $data = $request->validated();
        $data['foto'] = $request->file('foto')->store('businesses', 'public');
        $data['user_id'] = $request->user()->id;

        $business = Business::create($data);

        return response()->json([
            'message' => 'Usaha berhasil ditambahkan.',
            'data' => $this->payload($business),
        ], 201);
    }

    public function show(Request $request, Business $business): JsonResponse
    {
        $this->authorizeOwner($request, $business);

        return response()->json([
            'message' => 'Detail usaha berhasil diambil.',
            'data' => $this->payload($business),
        ]);
    }

    public function update(BusinessApiRequest $request, Business $business): JsonResponse
    {
        $data = $request->validated();

        if ($request->hasFile('foto')) {
            if ($business->foto) {
                Storage::disk('public')->delete($business->foto);
            }
            $data['foto'] = $request->file('foto')->store('businesses', 'public');
        } else {
            unset($data['foto']);
        }

        $business->update($data);

        return response()->json([
            'message' => 'Usaha berhasil diperbarui.',
            'data' => $this->payload($business->fresh()),
        ]);
    }

    public function destroy(Request $request, Business $business): JsonResponse
    {
        $this->authorizeOwner($request, $business);

        if ($business->foto) {
            Storage::disk('public')->delete($business->foto);
        }

        $business->delete();

        return response()->json(['message' => 'Usaha berhasil dihapus.']);
    }

    private function authorizeOwner(Request $request, Business $business): void
    {
        abort_if(
            ! $request->user()->isAdmin() && $business->user_id !== $request->user()->id,
            403,
            'Anda tidak berhak mengakses usaha milik pengguna lain.'
        );
    }

    private function payload(Business $business): array
    {
        return [
            'id' => $business->id,
            'user_id' => $business->user_id,
            'nama' => $business->nama,
            'jenis' => $business->jenis,
            'kota' => $business->kota,
            'alamat' => $business->alamat,
            'no_telepon' => $business->no_telepon,
            'email' => $business->email,
            'deskripsi' => $business->deskripsi,
            'foto' => $business->foto,
            'foto_url' => $business->foto ? Storage::disk('public')->url($business->foto) : null,
            'transactions_count' => $business->transactions_count ?? 0,
            'created_at' => $business->created_at?->toISOString(),
            'updated_at' => $business->updated_at?->toISOString(),
        ];
    }
}
