<?php

namespace App\Support;

use Illuminate\Support\Str;

/**
 * Kunci untuk mengenal pasti murid melalui nama dan kelas (tanpa akaun):
 * huruf kecil, ruang berganda dibuang. "Aisyah  binti Ali" + "1 amanah" → "aisyah binti ali|1 amanah".
 */
class KunciPemain
{
    public static function buat(?string $nama, ?string $kelas): ?string
    {
        $n = Str::lower(Str::squish((string) $nama));
        $k = Str::lower(Str::squish((string) $kelas));
        if ($n === '' || $k === '') {
            return null;
        }

        return Str::limit($n.'|'.$k, 120, '');
    }
}
