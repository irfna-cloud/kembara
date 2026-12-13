<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Player extends Model
{
    protected $fillable = ['murid_id', 'token', 'nama', 'kelas', 'watak', 'tema', 'syiling', 'kemajuan', 'manuskrip', 'markah_akhir', 'sijil'];

    protected $hidden = ['id'];

    protected function casts(): array
    {
        return [
            'kemajuan' => 'array',
            'sijil' => 'boolean',
        ];
    }

    public function attempts(): HasMany
    {
        return $this->hasMany(MissionAttempt::class);
    }
}
