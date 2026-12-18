<?php

namespace Modules\Business\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Models\Business;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;
use Modules\Business\Http\Requests\BusinessRequest;

class ReactBusinessController extends Controller
{
    public function index(Request $request): Response
    {
        $q = trim((string) $request->query('q', ''));

        $businesses = Business::query()
            ->withCount('transactions')
            ->when($q !== '', function ($query) use ($q) {
                $query->where(function ($sub) use ($q) {
                    $sub->where('nama', 'like', "%{$q}%")
                        ->orWhere('jenis', 'like', "%{$q}%")
                        ->orWhere('kota', 'like', "%{$q}%");
                });
            })
            ->orderBy('nama')
            ->paginate(8)
            ->withQueryString();

        return Inertia::render('Business/Index', [
            'businesses' => $businesses,
            'filters' => ['q' => $q],
            'canManage' => $request->user()->isAdmin(),
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Business/Create');
    }

    public function store(BusinessRequest $request): RedirectResponse
    {
        $data = $request->validated();
        $data['foto'] = $request->file('foto')->store('businesses', 'public');
        $data['user_id'] = auth()->id();

        Business::create($data);

        return redirect()->route('react.business.index')->with('success', 'Usaha berhasil ditambahkan melalui modul React.');
    }

    public function edit(Business $business): Response
    {
        return Inertia::render('Business/Edit', ['business' => $business]);
    }

    public function update(BusinessRequest $request, Business $business): RedirectResponse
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

        return redirect()->route('react.business.index')->with('success', 'Usaha berhasil diperbarui melalui modul React.');
    }

    public function destroy(Business $business): RedirectResponse
    {
        if ($business->foto) {
            Storage::disk('public')->delete($business->foto);
        }

        $business->delete();

        return redirect()->route('react.business.index')->with('success', 'Usaha berhasil dihapus melalui modul React.');
    }
}
