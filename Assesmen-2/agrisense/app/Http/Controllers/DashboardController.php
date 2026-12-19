<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Modules\Laporan\Models\Laporan;
use Modules\Sensor\Models\Sensor;

class DashboardController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();

        if ($user->role === 'admin') {
            return Inertia::render('dashboard', [
                'role' => 'admin',
                'stats' => [
                    'sensor_count' => Sensor::count(),
                    'laporan_count' => Laporan::count(),
                    'petani_count' => User::where('role', 'petani')->count(),
                ],
                'recent_laporans' => Laporan::query()
                    ->with([
                        'sensor:id,nama_sensor,jenis_sensor,lokasi_lahan',
                        'user:id,name,email,role',
                    ])
                    ->latest('id')
                    ->limit(5)
                    ->get(),
            ]);
        }

        return Inertia::render('dashboard', [
            'role' => 'petani',
            'stats' => [
                'sensor_count' => Sensor::count(),
                'laporan_count' => Laporan::where('user_id', $user->id)->count(),
            ],
            'laporans' => Laporan::query()
                ->with('sensor:id,nama_sensor,jenis_sensor,lokasi_lahan')
                ->where('user_id', $user->id)
                ->latest('id')
                ->get(),
        ]);
    }
}
