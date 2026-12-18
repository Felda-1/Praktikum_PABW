<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class LaporanRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $isUpdate = $this->isMethod('put') || $this->isMethod('patch');

        return [
            'nama_pelapor' => ['required', 'string', 'max:100'],
            'no_hp' => ['required', 'string', 'max:20', 'regex:/^[0-9+\-\s]+$/'],
            'lokasi' => ['required', 'string', 'max:255'],
            'kecamatan' => ['required', 'string', 'max:100'],
            'tinggi_air' => ['required', 'integer', 'min:0', 'max:1000'],
            'keterangan' => ['nullable', 'string', 'max:1000'],
            'foto' => [$isUpdate ? 'nullable' : 'required', 'image', 'mimes:jpg,jpeg,png', 'max:2048'],
            'status' => ['nullable', Rule::in(['Menunggu', 'Diproses', 'Selesai'])],
        ];
    }

    public function messages(): array
    {
        return [
            'nama_pelapor.required' => 'Nama pelapor wajib diisi.',
            'no_hp.required' => 'Nomor HP wajib diisi.',
            'no_hp.regex' => 'Nomor HP hanya boleh berisi angka, tanda +, minus, atau spasi.',
            'lokasi.required' => 'Lokasi wajib diisi.',
            'kecamatan.required' => 'Kecamatan wajib dipilih.',
            'tinggi_air.required' => 'Tinggi air wajib diisi.',
            'tinggi_air.integer' => 'Tinggi air harus berupa angka bulat (cm).',
            'tinggi_air.min' => 'Tinggi air tidak boleh negatif.',
            'tinggi_air.max' => 'Tinggi air maksimal 1000 cm.',
            'keterangan.max' => 'Keterangan maksimal 1000 karakter.',
            'foto.required' => 'Foto wajib diunggah.',
            'foto.image' => 'File yang diunggah harus berupa gambar.',
            'foto.mimes' => 'Foto harus berformat JPG, JPEG, atau PNG.',
            'foto.max' => 'Ukuran foto maksimal 2 MB.',
            'foto.uploaded' => 'Ukuran foto melebihi batas upload server (2 MB).',
            'status.in' => 'Status tidak valid.',
        ];
    }

    public function attributes(): array
    {
        return [
            'nama_pelapor' => 'nama pelapor',
            'no_hp' => 'nomor HP',
            'lokasi' => 'lokasi',
            'kecamatan' => 'kecamatan',
            'tinggi_air' => 'tinggi air',
            'keterangan' => 'keterangan',
            'foto' => 'foto',
            'status' => 'status',
        ];
    }
}
