<?php

namespace Tests\Feature;

use App\Models\ManuskripKeputusan;
use Database\Seeders\BankSoalanSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/** Game kedua: Arena Susun Ayat & Misi Pulihkan Manuskrip. */
class ManuskripTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(BankSoalanSeeder::class);
    }

    public function test_pautan_utama_memaparkan_dua_permainan(): void
    {
        $this->get('/')->assertOk()->assertSee('href="/pengembaraan"', false)->assertSee('href="/manuskrip"', false);
        $this->get('/pengembaraan')->assertOk()->assertSee('Misteri Enam Khazanah');
        $this->get('/manuskrip')->assertOk()->assertSee('Istana Manuskrip');
    }

    public function test_bank_sepuluh_tema_dengan_tiga_isi(): void
    {
        $d = $this->getJson('/api/manuskrip/data')->assertOk()->json();
        $this->assertCount(10, $d['tema']);
        foreach ($d['tema'] as $t) {
            $this->assertCount(3, $t['isi'], $t['slug']);
        }
        $this->assertCount(6, $d['misi']);
    }

    public function test_arena_tiga_set_dan_pengganggu_tahap_3(): void
    {
        $d = $this->getJson('/api/manuskrip/arena?tahap=1')->assertOk()->json();
        $this->assertCount(3, $d['set']);
        $this->assertCount(6, $d['set'][0]['ayat']);
        $this->assertArrayNotHasKey('pengganggu', $d['set'][0]);

        $d3 = $this->getJson('/api/manuskrip/arena?tahap=3')->json();
        $this->assertCount(4, $d3['set'][0]['pengganggu']);
        $this->assertEmpty(array_intersect($d3['set'][0]['ayat'], $d3['set'][0]['pengganggu']));
        $this->getJson('/api/manuskrip/arena?tahap=4')->assertStatus(422);
    }

    public function test_pulih_ayat_hilang_tidak_dihantar(): void
    {
        $d1 = $this->getJson('/api/manuskrip/pulih?tahap=1')->assertOk()->json();
        $this->assertCount(3, $d1['set']);
        foreach ($d1['set'] as $s) {
            $this->assertCount(1, $s['hilang']);
            $this->assertNull($s['ayat'][$s['hilang'][0]]);
        }
        $d2 = $this->getJson('/api/manuskrip/pulih?tahap=2')->json();
        $this->assertCount(2, $d2['set']);
        $this->assertCount(3, $d2['set'][0]['hilang']);
        $this->assertCount(3, array_filter($d2['set'][0]['ayat'], fn ($a) => $a === null));
    }

    public function test_semak_ayat_cara_ikut_contoh_papan_cerita(): void
    {
        $konteks = [
            'Amalan pemakanan seimbang menjamin kesihatan tubuh badan.',
            'Hal ini demikian kerana tubuh memerlukan pelbagai nutrien.',
            'Contohnya, kita boleh mengambil sayur, buah dan makanan berprotein.',
            'Kesannya, tubuh menjadi lebih sihat.',
            'Tegasnya, pemakanan seimbang perlu diamalkan.',
        ];
        $betul = $this->postJson('/api/manuskrip/semak', [
            'tema' => 'pemakanan-sihat', 'urutan' => 2, 'konteks' => $konteks,
            'ayat' => 'Kita boleh mengambil makanan seimbang mengikut sukatan yang disarankan oleh doktor.',
        ])->assertOk()->json();
        $this->assertSame('tepat', $betul['status']);
        $this->assertSame(4, $betul['jumlah']);

        // ayat kesan di ruang cara: fungsi salah
        $salah = $this->postJson('/api/manuskrip/semak', [
            'tema' => 'pemakanan-sihat', 'urutan' => 2, 'konteks' => $konteks, 'ayat' => 'Kesannya, badan menjadi sihat.',
        ])->json();
        $this->assertNotSame('tepat', $salah['status']);
        $this->assertSame(0, $salah['markah']['fungsi']);

        // menyalin ayat yang sudah ada tidak diterima
        $salin = $this->postJson('/api/manuskrip/semak', [
            'tema' => 'pemakanan-sihat', 'urutan' => 4, 'konteks' => $konteks, 'ayat' => 'Kesannya, tubuh menjadi lebih sihat.',
        ])->json();
        $this->assertSame('salah', $salin['status']);
    }

    public function test_ayat_ke_mesti_menyatakan_isi_tahap_3(): void
    {
        $r = $this->postJson('/api/manuskrip/semak', [
            'tema' => 'menabung', 'urutan' => 0, 'isi' => 'Menabung membantu ketika kecemasan',
            'ayat' => 'Amalan menabung dapat membantu kita ketika berlaku kecemasan dalam keluarga.',
        ])->json();
        $this->assertSame(1, $r['markah']['kesinambungan']);

        $r2 = $this->postJson('/api/manuskrip/semak', [
            'tema' => 'menabung', 'urutan' => 0, 'isi' => 'Menabung membantu ketika kecemasan',
            'ayat' => 'Bank menawarkan pelbagai perkhidmatan kewangan kepada rakyat.',
        ])->json();
        $this->assertSame(0, $r2['markah']['kesinambungan']);
    }

    public function test_keputusan_disimpan_sekali_walaupun_dihantar_semula(): void
    {
        $rekod = [
            'kid' => 'kid-ujian-1', 'peranti' => 'peranti-ujian-123', 'nama' => 'Ujian', 'permainan' => 'arena', 'tahap' => 1,
            'skor_pertama' => 12, 'skor_akhir' => 18, 'maks' => 18, 'komponen' => ['KE' => [3, 3], 'B' => [1, 3]],
            'masa_saat' => 260, 'percubaan' => 3, 'bantuan' => 2, 'status' => 'selesai',
        ];
        $this->postJson('/api/manuskrip/keputusan', $rekod)->assertOk();
        $this->postJson('/api/manuskrip/keputusan', $rekod)->assertOk();
        $this->assertSame(1, ManuskripKeputusan::count());
        $this->getJson('/api/manuskrip/rekod/peranti-ujian-123')->assertOk()->assertJsonCount(1);
        $this->postJson('/api/manuskrip/keputusan', [...$rekod, 'kid' => 'x2', 'skor_akhir' => 99])->assertStatus(422);
    }

    public function test_guru_sahkan_markah_dan_eksport_csv(): void
    {
        config(['kembara.guru_pin' => '4321']);
        $k = ManuskripKeputusan::create([
            'kid' => 'k1', 'peranti' => 'p1', 'nama' => 'Danish', 'permainan' => 'pulih', 'tahap' => 3,
            'skor_pertama' => 40, 'skor_akhir' => 50, 'maks' => 72, 'komponen' => ['B' => [4, 12]], 'status' => 'menunggu',
            'jawapan' => ['set' => [['tajuk' => 'Menabung', 'isi' => 'Menabung untuk masa hadapan', 'ayat' => [['huruf' => 'KE', 'teks' => 'Ayat murid.', 'status' => 'tepat', 'jumlah' => 4]]]]],
        ]);
        $this->post("/guru/manuskrip/{$k->id}", ['skor_akhir' => 60])->assertForbidden();
        $this->get('/guru/manuskrip.csv')->assertForbidden();

        $this->post('/guru/masuk', ['pin' => '4321'])->assertRedirect('/guru');
        $this->get('/guru')->assertOk()->assertSee('Danish')->assertSee('Ayat murid.');
        $this->post("/guru/manuskrip/{$k->id}", ['skor_akhir' => 99])->assertSessionHasErrors('skor_akhir');
        $this->post("/guru/manuskrip/{$k->id}", ['skor_akhir' => 60, 'ulasan' => 'Bagus'])->assertRedirect('/guru#game2');
        $k->refresh();
        $this->assertSame('disahkan', $k->status);
        $this->assertSame(60, $k->skor_akhir);

        $csv = $this->get('/guru/manuskrip.csv')->assertOk()->streamedContent();
        $this->assertStringContainsString('Danish', $csv);
        $this->assertStringContainsString('Pulihkan Manuskrip', $csv);
    }
}
