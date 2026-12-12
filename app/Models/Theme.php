<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Theme extends Model
{
    protected $fillable = ['slug', 'nama', 'tajuk', 'kata_tema', 'kata_kunci', 'pengganggu'];

    /**
     * Isi Bank Kandungan yang sedang dinilai (dalam memori sahaja, tidak disimpan):
     * ['tajuk' => ..., 'sendiri' => kata khusus isi ini, 'lain' => [tajuk isi lain => kata khususnya]].
     */
    public ?array $isiKandungan = null;

    protected function casts(): array
    {
        return [
            'kata_tema' => 'array',
            'kata_kunci' => 'array',
            'pengganggu' => 'array',
        ];
    }

    public function missions(): HasMany
    {
        return $this->hasMany(ThemeMission::class)->orderBy('urutan');
    }
}
