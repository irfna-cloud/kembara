<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class MissionAttempt extends Model
{
    protected $fillable = ['player_id', 'urutan', 'ayat', 'markah', 'status', 'pecahan', 'perlu_semakan_guru', 'ulasan_guru', 'disemak_pada'];

    protected function casts(): array
    {
        return [
            'pecahan' => 'array',
            'perlu_semakan_guru' => 'boolean',
            'disemak_pada' => 'datetime',
        ];
    }

    public function player(): BelongsTo
    {
        return $this->belongsTo(Player::class);
    }
}
