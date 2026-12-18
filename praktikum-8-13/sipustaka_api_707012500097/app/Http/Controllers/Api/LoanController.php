<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\StoreLoanRequest;
use App\Http\Requests\Api\UpdateLoanRequest;
use App\Http\Resources\LoanResource;
use App\Models\Loan;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class LoanController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $loans = Loan::with('book')
            ->where('user_id', $request->user()->id)
            ->latest()
            ->paginate(10);

        return LoanResource::collection($loans)->response();
    }

    public function store(StoreLoanRequest $request): JsonResponse
    {
        $data = $request->validated();
        $data['user_id'] = $request->user()->id;

        $loan = Loan::create($data);

        return response()->json([
            'message' => 'Peminjaman berhasil ditambahkan.',
            'data' => new LoanResource($loan->load('book')),
        ], 201);
    }

    public function show(Request $request, Loan $loan): JsonResponse
    {
        $this->authorizeOwner($request, $loan);

        return response()->json([
            'message' => 'Detail peminjaman berhasil diambil.',
            'data' => new LoanResource($loan->load('book')),
        ]);
    }

    public function update(UpdateLoanRequest $request, Loan $loan): JsonResponse
    {
        $loan->update($request->validated());

        return response()->json([
            'message' => 'Peminjaman berhasil diperbarui.',
            'data' => new LoanResource($loan->fresh()->load('book')),
        ]);
    }

    public function destroy(Request $request, Loan $loan): JsonResponse
    {
        $this->authorizeOwner($request, $loan);

        $loan->delete();

        return response()->json(['message' => 'Peminjaman berhasil dihapus.']);
    }

    private function authorizeOwner(Request $request, Loan $loan): void
    {
        abort_if($loan->user_id !== $request->user()->id, 403, 'Anda tidak berhak mengakses peminjaman milik pengguna lain.');
    }
}
