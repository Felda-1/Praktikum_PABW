<?php

namespace Modules\Laporan\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Modules\Laporan\Models\Laporan;

class LaporanRequest extends FormRequest
{
    public function authorize(): bool
    {
        $user = $this->user();

        if (! $user || $user->role !== 'petani') {
            return false;
        }

        if ($this->isMethod('post')) {
            return true;
        }

        $laporan = $this->route('laporan');

        return $laporan instanceof Laporan && $laporan->user_id === $user->id;
    }

    public function rules(): array
    {
        return [
            'sensor_id' => ['required', 'integer', 'exists:sensors,id'],
            'deskripsi_laporan' => ['required', 'string', 'max:2000'],
            'file_bukti' => ['nullable', 'file', 'mimes:jpg,jpeg,png,pdf', 'max:2048'],
        ];
    }

    public function messages(): array
    {
        return [
            'sensor_id.required' => 'Sensor wajib dipilih.',
            'sensor_id.exists' => 'Sensor yang dipilih tidak ditemukan.',
            'deskripsi_laporan.required' => 'Deskripsi kondisi wajib diisi.',
            'deskripsi_laporan.max' => 'Deskripsi kondisi maksimal 2000 karakter.',
            'file_bukti.file' => 'Bukti harus berupa file yang valid.',
            'file_bukti.mimes' => 'File bukti harus berformat JPG, PNG, atau PDF.',
            'file_bukti.max' => 'Ukuran file bukti maksimal 2 MB.',
        ];
    }
}
