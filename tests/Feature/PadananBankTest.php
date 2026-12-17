<?php

namespace Tests\Feature;

use App\Support\BankKandungan;
use Tests\TestCase;

/** Setiap ayat model sepadan dengan soalan (komponen) dan isinya. */
class PadananBankTest extends TestCase
{
    private function norm(string $s): string
    {
        return trim(preg_replace('/\s+/u', ' ', preg_replace('/[^\p{L}\p{N}\s-]/u', ' ', mb_strtolower($s))));
    }

    public function test_ayat_model_ada_penanda_fungsi_dan_menyebut_isi(): void
    {
        $misi = config('kembara.missions');
        foreach (BankKandungan::semua() as $topik) {
            foreach ($topik as $t) {
                foreach ($t['isi'] as $isi) {
                    $this->assertStringContainsString($this->norm($isi['tajuk']), $this->norm($isi['ayat'][0]), "{$isi['id']}: ayat KE mesti menyebut isi");
                    foreach ($isi['ayat'] as $j => $a) {
                        $ada = collect($misi[$j]['penanda'])->contains(fn ($p) => preg_match('/(^|\s)'.preg_quote($p, '/').'(\s|$)/u', $this->norm($a)));
                        $this->assertTrue($ada, "{$isi['id']}[{$misi[$j]['huruf']}] tiada penanda fungsi: $a");
                        $this->assertMatchesRegularExpression('/^\p{Lu}.*[.!?]$/u', $a, "{$isi['id']}[$j]");
                        $this->assertDoesNotMatchRegularExpression('/\b\p{Ll}\p{Lu}|\b(\w+) \1\b/u', $a, "{$isi['id']}[$j]");
                    }
                }
            }
        }
    }
}
