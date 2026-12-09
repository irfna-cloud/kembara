<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class MissionAttempt extends Model
{
    protected $fillable = ['player_id', 'urutan', 'ayat', 'markah', 'status', 'pecahan', 'perlu_semakan_guru'];

    protected function casts(): array
    {
        return [
            'pecahan' => 'array',
            'perlu_semakan_guru' => 'boolean',
        ];
    }

    public function player(): BelongsTo
    {
        return $this->belongsTo(Player::class);
    }
}
