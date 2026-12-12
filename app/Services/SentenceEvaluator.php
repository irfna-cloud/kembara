<?php

namespace App\Services;

use App\Models\Theme;

/**
 * Semakan ayat berasaskan peraturan (offline-friendly).
 *
 * Rubrik: fungsi 30, tema 25, tatabahasa 20, kejelasan 15, ejaan & tanda baca 10.
 * Semakan ini terhad: jika sistem tidak dapat menilai dengan yakin, status
 * 'tidak_pasti' dipulangkan TANPA markah, dan ayat ditanda untuk semakan guru.
 */
class SentenceEvaluator
{
    /** Kata kerja / kata pemeri biasa (selain kata berimbuhan) */
    private const KATA_KERJA = [
        'ialah', 'adalah', 'merupakan', 'dapat', 'boleh', 'perlu', 'harus', 'mesti', 'ada', 'makan', 'minum',
        'baca', 'tidur', 'pergi', 'datang', 'jadi', 'kena', 'suka', 'mahu', 'ingin', 'hendak', 'hendaklah', 'mampu',
        'bantu', 'jaga', 'buat', 'guna', 'cari', 'lihat', 'tahu', 'faham', 'kekal', 'tinggal', 'pilih',
    ];

    private const KATA_FUNGSI = ['dan', 'yang', 'di', 'ke', 'untuk', 'dengan', 'dalam', 'kita', 'ini', 'itu', 'akan', 'lebih', 'pada', 'kepada', 'oleh'];

    public function evaluate(Theme $theme, int $urutan, ?string $ayat, int $cubaan = 1): array
    {
        $misi = config('kembara.missions')[$urutan];
        $rubrik = config('kembara.rubrik');
        $ayat = trim((string) $ayat);

        if ($ayat === '') {
            return $this->result('salah', 0, [], ['Ayat masih kosong. Tulis satu ayat lengkap.'], $this->petunjuk($theme, $urutan, $cubaan));
        }

        $teks = $this->normalise($ayat);
        $perkataan = $this->words($teks);
        $isu = [];

        // 1. Fungsi ayat (30)
        $fungsi = 0;
        foreach ($misi['penanda'] as $penanda) {
            if ($this->contains($teks, $penanda)) {
                $fungsi = $rubrik['fungsi'];
                break;
            }
        }
        if ($fungsi === 0) {
            $isu[] = "Fungsi ayat belum jelas. Langkah {$misi['huruf']} ({$misi['fungsi']}) menjawab soalan \"{$misi['soalan']}\" {$misi['huraian']}";
        }

        // 2. Tema (25)
        $padanan = $this->themeMatches($theme, $teks, $perkataan);
        $tema = match (true) {
            $padanan >= 2 => $rubrik['tema'],
            $padanan === 1 => 15,
            default => 0,
        };
        if ($tema === 0) {
            $isu[] = "Ayat belum berkaitan dengan tema {$theme->nama}. Gunakan kata kunci tema.";
        } elseif ($tema < $rubrik['tema']) {
            $isu[] = 'Tambahkan satu lagi kata kunci tema supaya isi lebih tepat.';
        }

        // 3. Tatabahasa (20)
        $tatabahasa = $rubrik['tatabahasa'];
        $hurufPertama = mb_substr($ayat, 0, 1);
        if ($hurufPertama !== mb_strtoupper($hurufPertama) || ! preg_match('/\p{L}/u', $hurufPertama)) {
            $tatabahasa -= 5;
            $isu[] = 'Mulakan ayat dengan huruf besar.';
        }
        if ($ayat === mb_strtoupper($ayat) && mb_strlen($ayat) > 3) {
            $tatabahasa -= 5;
            $isu[] = 'Jangan tulis semua perkataan dalam huruf besar.';
        }
        for ($i = 1; $i < count($perkataan); $i++) {
            if ($perkataan[$i] === $perkataan[$i - 1] && ! str_contains($perkataan[$i], '-')) {
                $tatabahasa -= 5;
                $isu[] = "Perkataan \"{$perkataan[$i]}\" berulang. Gunakan tanda sempang untuk kata ganda (contoh: buah-buahan).";
                break;
            }
        }
        if (preg_match('/^(hal )?ini kerana\b/u', $teks)) {
            $tatabahasa -= 5;
            $isu[] = 'Penanda "Hal ini kerana" tidak gramatis. Gunakan "Hal ini disebabkan oleh", "Hal ini berpunca daripada" atau "Hal ini dikatakan demikian kerana".';
        }
        if (! $this->hasVerb($perkataan)) {
            $tatabahasa -= 5;
            $isu[] = 'Pastikan ayat mempunyai predikat yang jelas (contoh: kata kerja seperti "membekalkan" atau kata pemeri "ialah", "merupakan").';
        }
        $tatabahasa = max(0, $tatabahasa);

        // 4. Kejelasan (15)
        $bil = count($perkataan);
        $kejelasan = match (true) {
            $bil < 5 => 0,
            $bil < 8 => 5,
            $bil <= 35 => $rubrik['kejelasan'],
            default => 8,
        };
        if ($bil < 8) {
            $isu[] = 'Ayat terlalu pendek. Tulis sekurang-kurangnya 8 patah perkataan.';
        } elseif ($bil > 35) {
            $isu[] = 'Ayat terlalu panjang. Pecahkan kepada ayat yang lebih ringkas.';
        }
        $kiraan = array_count_values(array_filter($perkataan, fn ($w) => ! in_array($w, self::KATA_FUNGSI) && mb_strlen($w) > 2));
        if ($kiraan && max($kiraan) > 3) {
            $kejelasan = max(0, $kejelasan - 5);
            $isu[] = 'Terdapat perkataan yang diulang terlalu kerap.';
        }

        // 5. Ejaan dan tanda baca (10)
        $ejaan = $rubrik['ejaan'];
        if (! preg_match('/[.!?]$/u', $ayat)) {
            $ejaan -= 4;
            $isu[] = 'Akhiri ayat dengan tanda noktah.';
        }
        $salah = array_values(array_intersect($perkataan, config('kembara.ejaan_salah')));
        if ($salah) {
            $ejaan -= min(6, 3 * count($salah));
            $isu[] = 'Gunakan ejaan baku, bukan singkatan: '.implode(', ', array_unique($salah)).'.';
        }
        if (preg_match('/ {2,}| [,.!?]|,(?=\S)/u', $ayat)) {
            $ejaan -= 2;
            $isu[] = 'Semak jarak dan tanda baca (contoh: "Contohnya, ..." tanpa ruang sebelum koma).';
        }
        if (preg_match('/\banti[ -]buli/u', mb_strtolower($ayat))) {
            $ejaan -= 3;
            $isu[] = 'Eja "antibuli" secara rapat (ejaan baku), bukan "anti-buli" atau "anti buli".';
        }
        $ejaan = max(0, $ejaan);

        $pecahan = compact('fungsi', 'tema', 'tatabahasa', 'kejelasan', 'ejaan');

        // Ayat bermutu dari segi bahasa tetapi tiada penanda fungsi dan tiada kata tema yang dikenali:
        // mungkin parafrasa yang sah. Jangan beri markah rekaan.
        if ($fungsi === 0 && $tema === 0 && $tatabahasa >= 15 && $kejelasan === $rubrik['kejelasan'] && $ejaan >= 8) {
            return $this->result('tidak_pasti', null, $pecahan, [
                'Sistem tidak pasti tentang ayat ini. Ayat anda telah ditanda untuk semakan guru.',
                'Untuk membuka peti sekarang, cuba gunakan kata kunci tema dan penanda fungsi ayat.',
            ], $this->petunjuk($theme, $urutan, $cubaan), true);
        }

        $markah = array_sum($pecahan);

        // Bina ayat sendiri: ayat yang sama dengan frasa yang disusun tidak boleh lulus terus.
        $frasa = $theme->missions->firstWhere('urutan', $urutan)?->frasa ?? [];
        if ($frasa && $this->normalise(implode(' ', $frasa)) === $teks) {
            $markah = min($markah, 70);
            $isu[] = 'Ayat ini sama dengan frasa yang disusun. Bina ayat anda sendiri dengan menambah idea baharu.';
        }

        // Ayat untuk isi lain: contoh menulis tentang "semangat berpasukan" bagi isi "Meningkatkan kecergasan"
        if (($ik = $theme->isiKandungan) && ($lain = $this->isiLain($ik, $perkataan))) {
            $pecahan['tema'] = 0;
            $markah = min(array_sum($pecahan), 45);
            $isu[] = "Ayat ini lebih sesuai untuk isi lain (\"{$lain}\"). Tulis ayat tentang isi \"{$ik['tajuk']}\".";
        }

        // Makna bertentangan: contoh "bersenam menyebabkan badan menjadi lemah" bagi isi meningkatkan kecergasan
        // rujukan = keseluruhan isi (semua ayat contoh), supaya isi tentang kesan buruk tidak tersilap ditanda
        $rujukan = $this->normalise(implode(' ', $theme->missions->map(fn ($m) => implode(' ', $m->frasa ?? []))->all()));
        if ($rujukan !== '' && ! $this->konteksNegatif($rujukan) && ($tanda = $this->maknaNegatif($perkataan)) && ! $this->maknaNegatif($this->words($rujukan))) {
            $pecahan['tema'] = 0;
            $markah = min(array_sum($pecahan), 45);
            $isu[] = "Maksud ayat bertentangan dengan isi (\"{$tanda}\"). Ayat perlu menyokong isi, bukan menyatakan kesan buruk atau perbuatan yang berlawanan.";
        }

        $status = match (true) {
            $markah >= config('kembara.status.betul') && $fungsi > 0 && $tema > 0 => 'betul',
            $markah >= config('kembara.status.hampir') => 'hampir',
            default => 'salah',
        };

        return $this->result($status, $markah, $pecahan, $isu, $status === 'betul' ? [] : $this->petunjuk($theme, $urutan, $cubaan));
    }

    /** Semakan akhir manuskrip: satu ayat bagi setiap langkah KE-M-B-A-R-A. */
    public function evaluateParagraph(Theme $theme, array $ayat): array
    {
        $keputusan = [];
        $isu = [];
        $berTema = 0;

        foreach (config('kembara.missions') as $i => $misi) {
            $r = $this->evaluate($theme, $i, $ayat[$i] ?? '', 1);
            $keputusan[] = ['huruf' => $misi['huruf'], 'fungsi' => $misi['fungsi'], 'status' => $r['status'], 'markah' => $r['markah'], 'isu' => $r['isu']];
            if (($r['pecahan']['tema'] ?? 0) > 0) {
                $berTema++;
            }
            if ($r['status'] !== 'betul') {
                $isu[] = "Ayat {$misi['huruf']} ({$misi['fungsi']}) perlu dibaiki.";
            }
        }

        if ($berTema < count(config('kembara.missions')) - 2) {
            $isu[] = 'Kesinambungan idea lemah: kebanyakan ayat perlu merujuk tema yang sama.';
        }

        $markahSah = array_filter(array_column($keputusan, 'markah'), fn ($m) => $m !== null);
        $purata = $markahSah ? (int) round(array_sum($markahSah) / count($markahSah)) : 0;
        $lulus = empty($isu);

        return [
            'lulus' => $lulus,
            'markah' => $purata,
            'ayat' => $keputusan,
            'isu' => $lulus ? ['Tahniah! Perenggan anda lengkap dan bersambung dengan baik.'] : $isu,
        ];
    }

    private function petunjuk(Theme $theme, int $urutan, int $cubaan): array
    {
        $misi = config('kembara.missions')[$urutan];
        $p = ["Petunjuk 1: Langkah {$misi['huruf']} ({$misi['fungsi']}) menjawab soalan \"{$misi['soalan']}\" {$misi['huraian']}"];
        if ($cubaan >= 2) {
            $p[] = 'Petunjuk 2: Cuba mulakan dengan penanda seperti "'.implode('", "', array_slice($misi['penanda'], 0, 3)).'".';
        }
        if ($cubaan >= 3) {
            $frasa = $theme->missions->firstWhere('urutan', $urutan)?->frasa ?? [];
            $p[] = 'Petunjuk 3: Ikut pola ini, kemudian tambah idea anda sendiri: "'.implode(' ', $frasa).'"';
        }

        return $p;
    }

    private function result(string $status, ?int $markah, array $pecahan, array $isu, array $petunjuk, bool $guru = false): array
    {
        return [
            'status' => $status,
            'markah' => $markah,
            'pecahan' => $pecahan,
            'isu' => $isu,
            'petunjuk' => $petunjuk,
            'perlu_semakan_guru' => $guru,
        ];
    }

    private function themeMatches(Theme $theme, string $teks, array $perkataan): int
    {
        $jumpa = [];
        foreach ($theme->kata_kunci as $frasa) {
            if ($this->contains($teks, mb_strtolower($frasa))) {
                $jumpa[$frasa] = true;
            }
        }
        foreach ($perkataan as $w) {
            $dasar = explode('-', $w)[0];
            foreach ($theme->kata_tema as $kata) {
                if ($w === $kata || $dasar === $kata || (mb_strlen($kata) >= 5 && str_contains($w, $kata))) {
                    $jumpa[$kata] = true;
                }
            }
        }

        return count($jumpa);
    }

    /**
     * Pulangkan frasa yang memberi makna negatif dalam ayat, atau null.
     * Kesan buruk yang dinafikan ("mengurangkan risiko penyakit") dan ayat bersyarat diabaikan.
     */
    private function maknaNegatif(array $w): ?string
    {
        $m = config('kembara.makna');
        if (array_intersect($w, $m['syarat'])) {
            return null;
        }
        $n = count($w);
        for ($i = 0; $i < $n; $i++) {
            $dua = $i + 1 < $n ? $w[$i].' '.$w[$i + 1] : null;
            $neg = in_array($w[$i], $m['negatif'], true) ? $w[$i] : ($dua && in_array($dua, $m['negatif'], true) ? $dua : null);
            if ($neg) {
                $sebelum = array_slice($w, max(0, $i - 6), min(6, $i));
                if (! array_intersect($sebelum, $m['pembatal'])) {
                    return $neg;
                }
            }
            if (in_array($w[$i], $m['penafi'], true)) {
                foreach (array_slice($w, $i + 1, 2) as $k) {
                    if (in_array($k, $m['positif'], true)) {
                        return $w[$i].' '.$k;
                    }
                }
            }
        }

        return null;
    }

    /** Tajuk isi lain jika ayat hanya memuatkan kata khusus isi lain (tiada kata khusus isi ini). */
    private function isiLain(array $ik, array $perkataan): ?string
    {
        $ada = fn (array $senarai) => count(array_filter($senarai, fn ($k) => mb_strlen($k) >= 5 && in_array($k, $perkataan, true)));
        if ($ada($ik['sendiri']) > 0) {
            return null;
        }
        foreach ($ik['lain'] as $tajuk => $kata) {
            if ($ada($kata) >= 2) {
                return $tajuk;
            }
        }

        return null;
    }

    private function konteksNegatif(string $teks): bool
    {
        foreach (config('kembara.makna.konteks') as $k) {
            if ($this->contains($teks, $k) || str_contains($teks, ' '.$k)) {
                return true;
            }
        }

        return false;
    }

    private function hasVerb(array $perkataan): bool
    {
        foreach ($perkataan as $w) {
            if (in_array($w, self::KATA_KERJA, true)) {
                return true;
            }
            if (mb_strlen($w) >= 5 && preg_match('/^(me|mem|men|meng|meny|ber|be|di|ter|per)\p{L}{3,}/u', $w)) {
                return true;
            }
        }

        return false;
    }

    private function contains(string $teks, string $frasa): bool
    {
        return (bool) preg_match('/(^|\s)'.preg_quote($frasa, '/').'(\s|$)/u', $teks);
    }

    private function normalise(string $s): string
    {
        $s = mb_strtolower($s);
        $s = preg_replace('/[^\p{L}\p{N}\s-]/u', ' ', $s);

        return trim(preg_replace('/\s+/u', ' ', $s));
    }

    private function words(string $teks): array
    {
        return $teks === '' ? [] : explode(' ', $teks);
    }
}
