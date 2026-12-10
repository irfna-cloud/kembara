<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Murid extends Model
{
    protected $table = 'murid';

    protected $fillable = ['nama', 'kelas'];

    public function pemain(): HasMany
    {
        return $this->hasMany(Player::class);
    }

    public function keputusan(): HasMany
    {
        return $this->hasMany(ManuskripKeputusan::class);
    }
}
