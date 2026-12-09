<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ThemeMission extends Model
{
    protected $fillable = ['theme_id', 'urutan', 'frasa', 'contoh'];

    protected function casts(): array
    {
        return ['frasa' => 'array'];
    }

    public function theme(): BelongsTo
    {
        return $this->belongsTo(Theme::class);
    }
}
