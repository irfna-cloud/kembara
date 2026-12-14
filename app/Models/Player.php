<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Player extends Model
{
    protected $fillable = ['murid_id', 'token', 'nama', 'kelas', 'watak', 'tema', 'syiling', 'kemajuan', 'manuskrip', 'markah_akhir', 'sijil'];

    protected $hidden = ['id', 'kunci'];

    protected static function booted(): void
    {
        // kunci nama + kelas untuk menyambung permainan dari peranti lain
        static::saving(fn (Player $p) => $p->kunci = \App\Support\KunciPemain::buat($p->nama, $p->kelas));
    }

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
