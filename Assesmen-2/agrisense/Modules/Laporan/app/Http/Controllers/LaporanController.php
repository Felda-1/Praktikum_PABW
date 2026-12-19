<?php

namespace Modules\Laporan\Http\Controllers;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;
use Modules\Laporan\Http\Requests\LaporanRequest;
use Modules\Laporan\Models\Laporan;
use Modules\Sensor\Models\Sensor;
use Throwable;

class LaporanController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();

        $laporans = Laporan::query()
            ->with([
                'sensor:id,nama_sensor,jenis_sensor,lokasi_lahan',
                'user:id,name,email,role',
            ])
            ->when($user->role !== 'admin', fn ($query) => $query->where('user_id', $user->id))
            ->latest('id')
            ->get();

        return Inertia::render('Laporan/Index', [
            'laporans' => $laporans,
            'sensors' => Sensor::query()
                ->orderBy('nama_sensor')
                ->get(['id', 'nama_sensor', 'jenis_sensor', 'lokasi_lahan']),
            'role' => $user->role,
        ]);
    }

    public function store(LaporanRequest $request): JsonResponse
    {
        $validated = $request->validated();
        $file = $request->file('file_bukti');

        $laporan = Laporan::create([
            'user_id' => $request->user()->id,
            'sensor_id' => $validated['sensor_id'],
            'deskripsi_laporan' => $validated['deskripsi_laporan'],
            'file_bukti' => $file?->store('bukti-laporan', 'public'),
            'nama_file' => $file?->getClientOriginalName(),
        ]);

        $laporan->load(['sensor:id,nama_sensor,jenis_sensor,lokasi_lahan', 'user:id,name,email,role']);

        return response()->json([
            'message' => 'Laporan berhasil dikirim.',
            'laporan' => $laporan,
        ], 201);
    }

    public function update(LaporanRequest $request, Laporan $laporan): JsonResponse
    {
        $validated = $request->validated();
        $oldPath = $laporan->file_bukti;
        $newPath = null;

        $data = [
            'sensor_id' => $validated['sensor_id'],
            'deskripsi_laporan' => $validated['deskripsi_laporan'],
        ];

        if ($request->hasFile('file_bukti')) {
            $file = $request->file('file_bukti');
            $newPath = $file->store('bukti-laporan', 'public');
            $data['file_bukti'] = $newPath;
            $data['nama_file'] = $file->getClientOriginalName();
        }

        try {
            $laporan->update($data);
        } catch (Throwable $exception) {
            $this->deleteStoredFile($newPath);
            throw $exception;
        }

        if ($newPath !== null && $oldPath !== null && $oldPath !== $newPath) {
            $this->deleteStoredFile($oldPath);
        }

        $laporan->load(['sensor:id,nama_sensor,jenis_sensor,lokasi_lahan', 'user:id,name,email,role']);

        return response()->json([
            'message' => 'Laporan berhasil diperbarui.',
            'laporan' => $laporan,
        ]);
    }

    public function destroy(Request $request, Laporan $laporan): JsonResponse
    {
        $user = $request->user();

        if ($user->role !== 'admin' && $laporan->user_id !== $user->id) {
            abort(403, 'Anda tidak memiliki akses untuk menghapus laporan ini.');
        }

        $path = $laporan->file_bukti;
        $laporan->delete();
        $this->deleteStoredFile($path);

        return response()->json([
            'message' => 'Laporan berhasil dihapus.',
        ]);
    }

    private function deleteStoredFile(?string $path): void
    {
        if ($path !== null && str_starts_with($path, 'bukti-laporan/')) {
            Storage::disk('public')->delete($path);
        }
    }
}
