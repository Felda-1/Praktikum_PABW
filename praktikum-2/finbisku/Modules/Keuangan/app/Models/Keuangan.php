<?php

namespace Modules\Keuangan\Models;

use App\Models\Business;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Keuangan extends Model
{
    protected $table = 'transactions';

    protected $fillable = [
        'business_id', 'jenis', 'kategori', 'jumlah', 'tanggal', 'keterangan', 'bukti',
    ];

    protected function casts(): array
    {
        return ['jumlah' => 'integer', 'tanggal' => 'date'];
    }

    public function business(): BelongsTo
    {
        return $this->belongsTo(Business::class, 'business_id');
    }
}
