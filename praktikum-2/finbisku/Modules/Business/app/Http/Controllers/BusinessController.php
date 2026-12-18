<?php

namespace Modules\Business\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Models\Business;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Storage;
use Illuminate\View\View;
use Modules\Business\Http\Requests\BusinessRequest;

class BusinessController extends Controller
{
    public function index(): View
    {
        return view('business::index', [
            'businesses' => Business::withCount('transactions')->orderBy('nama')->paginate(8),
        ]);
    }

    public function create(): View
    {
        return view('business::create');
    }

    public function store(BusinessRequest $request): RedirectResponse
    {
        $data = $request->validated();
        $data['foto'] = $request->file('foto')->store('businesses', 'public');
        $data['user_id'] = auth()->id();

        $business = Business::create($data);

        return redirect()->route('business.show', $business)
            ->with('status', 'Usaha berhasil ditambahkan.');
    }

    public function show(Business $business): View
    {
        return view('business::show', compact('business'));
    }

    public function edit(Business $business): View
    {
        return view('business::edit', compact('business'));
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

        return redirect()->route('business.show', $business)
            ->with('status', 'Usaha berhasil diperbarui.');
    }

    public function destroy(Business $business): RedirectResponse
    {
        if ($business->foto) {
            Storage::disk('public')->delete($business->foto);
        }

        $business->delete();

        return redirect()->route('business.index')
            ->with('status', 'Usaha berhasil dihapus.');
    }
}
