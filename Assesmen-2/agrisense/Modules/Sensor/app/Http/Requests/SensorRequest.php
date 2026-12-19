<?php

namespace Modules\Sensor\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class SensorRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->role === 'admin';
    }

    public function rules(): array
    {
        return [
            'nama_sensor' => ['required', 'string', 'max:255'],
            'jenis_sensor' => ['required', 'string', 'max:100'],
            'lokasi_lahan' => ['required', 'string', 'max:255'],
            'deskripsi' => ['nullable', 'string', 'max:2000'],
            'ambang_batas' => ['nullable', 'integer', 'min:0', 'max:1000000'],
        ];
    }

    public function messages(): array
    {
        return [
            'nama_sensor.required' => 'Nama sensor wajib diisi.',
            'nama_sensor.max' => 'Nama sensor maksimal 255 karakter.',
            'jenis_sensor.required' => 'Jenis sensor wajib dipilih.',
            'lokasi_lahan.required' => 'Lokasi lahan wajib diisi.',
            'ambang_batas.integer' => 'Ambang batas harus berupa angka bulat.',
            'ambang_batas.min' => 'Ambang batas tidak boleh negatif.',
        ];
    }
}
