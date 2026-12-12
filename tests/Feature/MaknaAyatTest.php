<?php

namespace Tests\Feature;

use Database\Seeders\BankSoalanSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/** Ayat yang maksudnya bertentangan dengan isi tidak boleh dinilai betul. */
class MaknaAyatTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(BankSoalanSeeder::class);
    }

    private function semak(int $urutan, string $ayat): array
    {
        return $this->postJson('/api/semak', ['tema' => 'bersukan', 'isi' => 'T1-05-I1', 'urutan' => $urutan, 'ayat' => $ayat])->assertOk()->json();
    }

    public function test_ayat_bertentangan_tidak_betul(): void
    {
        $r = $this->semak(1, 'Hal ini dikatakan demikian kerana bersenam boleh menyebabkan badan menjadi lemah dan otot serta jantung kurang sihat.');
        $this->assertNotSame('betul', $r['status']);
        $this->assertStringContainsString('bertentangan', implode(' ', $r['isu']));

        $r = $this->semak(2, 'Menerusi aktiviti tidur sepanjang hari tanpa melakukan sebarang pergerakan badan.');
        $this->assertNotSame('betul', $r['status']);
    }

    public function test_ayat_untuk_isi_lain_tidak_betul(): void
    {
        // isi dipilih: Meningkatkan kecergasan; ayat tentang isi Mengeratkan persahabatan
        $r = $this->semak(1, 'Hal ini dikatakan demikian kerana sukan memberi peluang kepada murid untuk bekerjasama dan mengeratkan persahabatan.');
        $this->assertNotSame('betul', $r['status']);
        $this->assertStringContainsString('isi lain', implode(' ', $r['isu']));
    }

    public function test_semua_ayat_model_tidak_ditanda_isi_lain_atau_bertentangan(): void
    {
        foreach (\App\Support\BankKandungan::semua() as $topik) {
            foreach ($topik as $t) {
                foreach ($t['isi'] as $isi) {
                    foreach ($isi['ayat'] as $j => $a) {
                        $r = $this->postJson('/api/semak', ['tema' => $t['tema'], 'isi' => $isi['id'], 'urutan' => $j, 'ayat' => $a])->json();
                        $isu = implode(' ', $r['isu']);
                        $this->assertStringNotContainsString('isi lain', $isu, "{$isi['id']}[$j]");
                        $this->assertStringNotContainsString('bertentangan', $isu, "{$isi['id']}[$j]");
                    }
                }
            }
        }
    }

    public function test_ayat_menyokong_isi_masih_betul(): void
    {
        $this->assertSame('betul', $this->semak(1, 'Hal ini dikatakan demikian kerana bersenam boleh menguatkan otot dan menjadikan jantung lebih sihat.')['status']);
        $this->assertSame('betul', $this->semak(2, 'Hal ini dapat dilakukan dengan bersenam dan berlari secara aktif setiap petang bersama rakan.')['status']);
        // kesan buruk yang dinafikan atau bersyarat tidak dianggap bertentangan
        $this->assertSame('betul', $this->semak(1, 'Hal ini dikatakan demikian kerana bersenam dapat mengurangkan risiko penyakit dan menjadikan badan cergas.')['status']);
        $this->assertStringNotContainsString('bertentangan', implode(' ', $this->semak(4, 'Kesannya, jika murid tidak bersenam, badan akan menjadi lemah dan kecergasan menurun.')['isu']));
    }
}
