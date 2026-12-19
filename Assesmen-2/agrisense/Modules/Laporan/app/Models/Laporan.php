<?php

namespace Modules\Laporan\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Modules\Sensor\Models\Sensor;

class Laporan extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'sensor_id',
        'deskripsi_laporan',
        'file_bukti',
        'nama_file',
    ];

    protected $appends = [
        'file_url',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(\App\Models\User::class);
    }

    public function sensor(): BelongsTo
    {
        return $this->belongsTo(Sensor::class, 'sensor_id');
    }

    public function getFileUrlAttribute(): ?string
    {
        return $this->file_bukti ? '/storage/'.ltrim($this->file_bukti, '/') : null;
    }
}
