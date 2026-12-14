<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ManuskripSimpanan extends Model
{
    protected $table = 'manuskrip_simpanan';

    protected $fillable = ['kunci', 'nama', 'kelas', 'murid_id', 'data', 'dikemaskini'];

    protected function casts(): array
    {
        return [
            'data' => 'array',
            'dikemaskini' => 'datetime',
        ];
    }
}
