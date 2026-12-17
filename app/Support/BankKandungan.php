<?php

namespace App\Support;

use App\Models\Theme;

/**
 * Bank Kandungan KEMBARA (dokumen "Bank_Kandungan_KEMBARA.docx"):
 * 3 tingkatan x 10 topik x 3 isi = 90 perenggan model, setiap satu enam ayat KE-M-B-A-R-A.
 * Fail yang sama diimport oleh permainan (resources/js/game/kandungan.js).
 */
class BankKandungan
{
    private static ?array $data = null;

    public static function semua(): array
    {
        return self::$data ??= json_decode(file_get_contents(database_path('data/bank_kandungan.json')), true);
    }

    /** Cari satu isi mengikut ID (contoh T1-01-I1). Pulangkan [topik, isi] atau null. */
    public static function isi(?string $id): ?array
    {
        if (! $id || ! preg_match('/^(T[1-3])-\d{2}-I[1-3]$/', $id, $m)) {
            return null;
        }
        foreach (self::semua()[$m[1]] ?? [] as $topik) {
            foreach ($topik['isi'] as $isi) {
                if ($isi['id'] === $id) {
                    return [$topik, $isi];
                }
            }
        }

        return null;
    }

    /**
     * Sesuaikan tema (dalam memori sahaja, tidak disimpan) dengan isi yang dipilih:
     * kata isi ditambah kepada kata tema, dan frasa susunan ikut ayat model komponen.
     */
    public static function sesuaikan(Theme $theme, ?string $id): Theme
    {
        $cari = self::isi($id);
        if (! $cari || $cari[0]['tema'] !== $theme->slug) {
            return $theme;
        }
        [$topik, $isi] = $cari;
        // kata khusus setiap isi: tidak dikongsi dengan isi lain dalam topik yang sama dan bukan kata tema umum
        $umum = array_map('mb_strtolower', $theme->kata_tema ?? []);
        $kata = fn ($x) => array_values(array_unique(array_map('mb_strtolower', $x['kata'] ?? [])));
        $lain = [];
        foreach ($topik['isi'] as $x) {
            if ($x['id'] !== $isi['id']) {
                $lain[$x['tajuk']] = $kata($x);
            }
        }
        $semuaLain = array_merge([], ...array_values($lain));
        $theme->isiKandungan = [
            'tajuk' => $isi['tajuk'],
            'sendiri' => array_values(array_diff($kata($isi), $semuaLain, $umum)),
            'lain' => array_map(fn ($k) => array_values(array_diff($k, $kata($isi), $umum)), $lain),
        ];
        $theme->kata_tema = array_values(array_unique(array_merge($theme->kata_tema ?? [], $isi['kata'])));
        foreach ($theme->missions as $m) {
            if (isset($isi['frasa'][$m->urutan])) {
                $m->frasa = $isi['frasa'][$m->urutan];
            }
        }

        return $theme;
    }
}
