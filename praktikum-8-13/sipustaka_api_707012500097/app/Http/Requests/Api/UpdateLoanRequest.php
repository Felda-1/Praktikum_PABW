<?php

namespace App\Http\Requests\Api;

use App\Models\Loan;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateLoanRequest extends FormRequest
{
    public function authorize(): bool
    {
        $loan = $this->route('loan');

        return $this->user() !== null
            && $loan instanceof Loan
            && $loan->user_id === $this->user()->id;
    }

    public function rules(): array
    {
        return [
            'book_id' => ['required', 'integer', 'exists:books,id'],
            'tanggal_pinjam' => ['required', 'date'],
            'tanggal_kembali' => ['nullable', 'required_if:status,Dikembalikan', 'date', 'after_or_equal:tanggal_pinjam'],
            'status' => ['required', Rule::in(['Dipinjam', 'Dikembalikan'])],
        ];
    }

    public function messages(): array
    {
        return [
            'book_id.exists' => 'Buku yang dipilih tidak ditemukan.',
            'status.in' => 'Status harus Dipinjam atau Dikembalikan.',
            'tanggal_kembali.required_if' => 'Tanggal kembali wajib diisi jika status Dikembalikan.',
            'tanggal_kembali.after_or_equal' => 'Tanggal kembali tidak boleh sebelum tanggal pinjam.',
        ];
    }
}
