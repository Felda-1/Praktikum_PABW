<?php

namespace Modules\Business\Http\Requests\Api;

use App\Models\Business;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class BusinessApiRequest extends FormRequest
{
    private const JENIS = ['Kuliner', 'Minuman', 'Fashion', 'Jasa', 'Lainnya'];

    public function authorize(): bool
    {
        if (! $this->user()) {
            return false;
        }

        $business = $this->route('business');

        if ($business instanceof Business) {
            return $this->user()->isAdmin() || $business->user_id === $this->user()->id;
        }

        return true;
    }

    public function rules(): array
    {
        $business = $this->route('business');
        $isUpdate = $business instanceof Business;

        return [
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
        ];
    }

    public function messages(): array
    {
        return [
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
        ];
    }
}
