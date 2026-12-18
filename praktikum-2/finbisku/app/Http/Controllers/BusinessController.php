<?php

namespace App\Http\Controllers;

use App\Models\Business;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Illuminate\View\View;

class BusinessController extends Controller
{
    private const JENIS = ['Kuliner', 'Minuman', 'Fashion', 'Jasa', 'Lainnya'];

    public function index(): View
    {
        return view('user.business.index', [
            'businesses' => Business::withCount('transactions')->orderBy('nama')->paginate(8),
        ]);
    }

    public function create(): View
    {
        return view('user.business.create');
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $this->validated($request);
        $data['foto'] = $request->file('foto')->store('businesses', 'public');
        $data['user_id'] = auth()->id();

        $business = Business::create($data);

        return redirect()->route('business.show', $business)
            ->with('status', 'Usaha berhasil ditambahkan.');
    }

    public function show(Business $business): View
    {
        return view('user.business.show', compact('business'));
    }

    public function edit(Business $business): View
    {
        return view('user.business.edit', compact('business'));
    }

    public function update(Request $request, Business $business): RedirectResponse
    {
        $data = $this->validated($request, $business);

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

    private function validated(Request $request, ?Business $business = null): array
    {
        $isUpdate = $business !== null;

        return $request->validate(
            [
                'nama' => ['required', 'string', 'max:255'],
                'jenis' => ['required', Rule::in(self::JENIS)],
                'kota' => ['required', 'string', 'max:100'],
                'alamat' => ['nullable', 'string', 'max:500'],
                'no_telepon' => ['nullable', 'string', 'max:30'],
                'email' => [
                    'nullable',
                    'email',
                    'max:255',
                    Rule::unique('businesses', 'email')->ignore($business?->id),
                ],
                'deskripsi' => ['nullable', 'string', 'max:1000'],
                'foto' => [$isUpdate ? 'nullable' : 'required', 'image', 'mimes:jpg,jpeg,png', 'max:2048'],
            ],
            [
                'nama.required' => 'Nama usaha wajib diisi.',
                'jenis.required' => 'Jenis usaha wajib dipilih.',
                'jenis.in' => 'Jenis usaha tidak valid.',
                'kota.required' => 'Kota wajib diisi.',
                'email.email' => 'Format email tidak valid.',
                'email.unique' => 'Email usaha sudah digunakan.',
                'foto.required' => 'Foto usaha wajib diunggah.',
                'foto.image' => 'File yang diunggah harus berupa gambar.',
                'foto.mimes' => 'Foto harus berformat JPG, JPEG, atau PNG.',
                'foto.max' => 'Ukuran foto maksimal 2 MB.',
                'foto.uploaded' => 'Ukuran foto melebihi batas upload server (2 MB).',
            ],
            [
                'nama' => 'nama usaha',
                'jenis' => 'jenis usaha',
                'kota' => 'kota',
                'alamat' => 'alamat',
                'no_telepon' => 'nomor telepon',
                'email' => 'email',
                'deskripsi' => 'deskripsi',
                'foto' => 'foto',
            ]
        );
    }
}
