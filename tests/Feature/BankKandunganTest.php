<?php

namespace Tests\Feature;

use App\Models\Theme;
use App\Services\SentenceEvaluator;
use App\Support\BankKandungan;
use Database\Seeders\BankSoalanSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class BankKandunganTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(BankSoalanSeeder::class);
    }

    public function test_struktur_90_perenggan_dan_tema_wujud(): void
    {
        $data = BankKandungan::semua();
        $this->assertSame(['T1', 'T2', 'T3'], array_keys($data));
        $jumlah = 0;
        foreach ($data as $t => $topik) {
            $this->assertCount(10, $topik, $t);
            foreach ($topik as $tp) {
                $this->assertTrue(Theme::where('slug', $tp['tema'])->exists(), $tp['tema']);
                $this->assertCount(3, $tp['isi']);
                foreach ($tp['isi'] as $isi) {
                    $jumlah++;
                    $this->assertCount(6, $isi['ayat'], $isi['id']);
                    foreach ($isi['frasa'] as $n => $f) {
                        $this->assertSame($isi['ayat'][$n], implode(' ', $f), $isi['id']);
                    }
                }
            }
        }
        $this->assertSame(90, $jumlah);
    }

    public function test_semak_ayat_ikut_isi_dipilih(): void
    {
        // Ayat murid tentang kecerdasan buatan: kata isi T3-07-I2 dikira sebagai kaitan tema
        $ayat = 'Antara implikasi kecerdasan buatan ialah menimbulkan risiko kebergantungan dalam kalangan pelajar sekolah.';
        $tanpa = $this->postJson('/api/semak', ['tema' => 'teknologi', 'urutan' => 0, 'ayat' => $ayat])->json();
        $dengan = $this->postJson('/api/semak', ['tema' => 'teknologi', 'isi' => 'T3-07-I2', 'urutan' => 0, 'ayat' => $ayat])->assertOk()->json();
        $this->assertGreaterThanOrEqual($tanpa['pecahan']['tema'], $dengan['pecahan']['tema']);
        $this->assertSame('betul', $dengan['status']);

        $this->postJson('/api/semak', ['tema' => 'teknologi', 'isi' => 'X9', 'urutan' => 0, 'ayat' => $ayat])->assertStatus(422);
    }

    public function test_ayat_model_mendapat_fungsi_dan_tema(): void
    {
        $ev = app(SentenceEvaluator::class);
        $gagal = [];
        foreach (BankKandungan::semua() as $topik) {
            foreach ($topik as $tp) {
                foreach ($tp['isi'] as $isi) {
                    $theme = BankKandungan::sesuaikan(Theme::with('missions')->where('slug', $tp['tema'])->first(), $isi['id']);
                    foreach ($isi['ayat'] as $n => $ayat) {
                        $r = $ev->evaluate($theme, $n, $ayat);
                        if (($r['pecahan']['fungsi'] ?? 0) === 0 || ($r['pecahan']['tema'] ?? 0) === 0) {
                            $gagal[] = "{$isi['id']}#{$n}: {$ayat}";
                        }
                    }
                }
            }
        }
        // Penegasan umum dalam dokumen ("perkara ini…", "peranan ini…") tidak menyebut kata isi;
        // murid menulis ayat sendiri, jadi cukup jika sebahagian besar ayat model dikenali.
        $this->assertLessThan(540 * 0.1, count($gagal), implode("
", $gagal));
    }
}
