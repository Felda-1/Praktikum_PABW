<?php

namespace App\Http\Controllers;

use App\Models\Laporan;
use Illuminate\View\View;

class DashboardController extends Controller
{
    public function index(): View
    {
        return view('dashboard', [
            'total' => Laporan::count(),
            'menunggu' => Laporan::where('status', 'Menunggu')->count(),
            'diproses' => Laporan::where('status', 'Diproses')->count(),
            'selesai' => Laporan::where('status', 'Selesai')->count(),
            'terbaru' => Laporan::latest()->take(5)->get(),
        ]);
    }
}
