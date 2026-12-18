<?php

namespace Modules\Keuangan\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class KeuanganRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    public function rules(): array
    {
        $isUpdate = $this->isMethod('put') || $this->isMethod('patch');

        return [
            'business_id' => ['required', 'integer', 'exists:businesses,id'],
            'jenis' => ['required', Rule::in(['pemasukan', 'pengeluaran'])],
            'kategori' => ['required', 'string', 'max:50'],
            'jumlah' => ['required', 'integer', 'min:1', 'max:1000000000000'],
            'tanggal' => ['required', 'date'],
            'keterangan' => ['nullable', 'string', 'max:150'],
            'bukti' => [$isUpdate ? 'nullable' : 'required', 'file', 'mimes:jpg,jpeg,png,pdf', 'max:2048'],
        ];
    }

    public function messages(): array
    {
        return [
            'business_id.required' => 'Usaha wajib dipilih.',
            'business_id.exists' => 'Usaha tidak ditemukan.',
            'jenis.required' => 'Jenis transaksi wajib dipilih.',
            'jenis.in' => 'Jenis transaksi tidak valid.',
            'kategori.required' => 'Kategori wajib diisi.',
            'jumlah.required' => 'Jumlah wajib diisi.',
            'jumlah.integer' => 'Jumlah harus berupa angka bulat.',
            'jumlah.min' => 'Jumlah minimal Rp 1.',
            'tanggal.required' => 'Tanggal wajib diisi.',
            'tanggal.date' => 'Tanggal tidak valid.',
            'bukti.required' => 'Berkas bukti wajib diunggah.',
            'bukti.file' => 'Berkas bukti tidak valid.',
            'bukti.mimes' => 'Berkas bukti harus berformat JPG, JPEG, PNG, atau PDF.',
            'bukti.max' => 'Ukuran berkas bukti maksimal 2 MB.',
            'bukti.uploaded' => 'Ukuran berkas melebihi batas upload server (2 MB).',
        ];
    }
}
