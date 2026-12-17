<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ManuskripKeputusan extends Model
{
    protected $table = 'manuskrip_keputusan';

    protected $fillable = [
        'kid', 'murid_id', 'peranti', 'nama', 'kelas', 'watak', 'permainan', 'tahap', 'skor_pertama', 'skor_akhir', 'maks',
        'komponen', 'masa_saat', 'percubaan', 'bantuan', 'tamat_masa', 'status', 'jawapan',
        'ulasan_guru', 'disahkan_pada',
    ];

    protected function casts(): array
    {
        return [
            'komponen' => 'array',
            'jawapan' => 'array',
            'tamat_masa' => 'boolean',
            'disahkan_pada' => 'datetime',
        ];
    }

    public function murid(): \Illuminate\Database\Eloquent\Relations\BelongsTo
    {
        return $this->belongsTo(Murid::class);
    }

    /** Peratus skor akhir (0–100). */
    public function peratus(): int
    {
        return $this->maks ? (int) round($this->skor_akhir / $this->maks * 100) : 0;
    }

    public function peratusPertama(): int
    {
        return $this->maks ? (int) round($this->skor_pertama / $this->maks * 100) : 0;
    }

    /** Kategori dalaman ikut papan cerita (bukan TP rasmi PBD). */
    public static function kategori(int $peratus): string
    {
        return match (true) {
            $peratus >= 80 => 'Menguasai',
            $peratus >= 50 => 'Sederhana',
            default => 'Perlu bimbingan',
        };
    }
}
