<?php

namespace Tests\Feature;

use App\Models\ManuskripKeputusan;
use App\Models\Murid;
use App\Models\Player;
use Database\Seeders\BankSoalanSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/** Senarai murid guru (no. 4) dan rekod gabungan Game 1 + Game 2 (no. 5). */
class MuridTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(BankSoalanSeeder::class);
        config(['kembara.guru_pin' => '4321']);
    }

    private function guru(): void
    {
        $this->post('/guru/masuk', ['pin' => '4321']);
    }

    public function test_guru_tampal_senarai_nama_tanpa_pendua(): void
    {
        $this->post('/guru/murid', ['kelas' => '2 Bestari', 'senarai' => "Aiman\nAisyah"])->assertForbidden();
        $this->guru();
        $this->post('/guru/murid', ['kelas' => '2 Bestari', 'senarai' => "Aiman\r\n  Aisyah   binti Omar \n\nA\nAiman"])->assertRedirect('/guru#murid');
        $this->assertSame(['Aiman', 'Aisyah binti Omar'], Murid::orderBy('nama')->pluck('nama')->all());
        $this->getJson('/api/murid')->assertOk()->assertJsonCount(2)->assertJsonFragment(['kelas' => '2 Bestari']);
    }

    public function test_rekod_dari_peranti_berlainan_dicantum_bagi_murid_sama(): void
    {
        $m = Murid::create(['nama' => 'Aisyah', 'kelas' => '2 Bestari']);
        Murid::create(['nama' => 'Sofia', 'kelas' => '2 Bestari']);

        // Game 1 dari komputer, Game 2 dari dua telefon
        $token = $this->postJson('/api/pemain', ['nama' => 'Aisyah', 'watak' => 'aisyah', 'tema' => 'membaca', 'murid_id' => $m->id])->json('token');
        Player::where('token', $token)->update(['markah_akhir' => 88, 'sijil' => true]);
        foreach ([['p-1', 'arena', 1, 18], ['p-2', 'pulih', 1, 6]] as $i => [$peranti, $g, $t, $skor]) {
            $this->postJson('/api/manuskrip/keputusan', [
                'kid' => "k$i", 'murid_id' => $m->id, 'peranti' => $peranti, 'nama' => 'aisyah', 'permainan' => $g, 'tahap' => $t,
                'skor_pertama' => $skor, 'skor_akhir' => $skor, 'maks' => $g === 'arena' ? 18 : 12, 'status' => 'selesai',
            ])->assertOk();
        }
        // pemain lama tanpa senarai
        Player::create(['token' => 'x-1', 'nama' => 'Danish', 'watak' => 'adi', 'tema' => 'membaca']);

        $this->guru();
        $res = $this->get('/guru')->assertOk();
        $gabungan = $res->viewData('gabungan');
        $aisyah = $gabungan->firstWhere('nama', 'Aisyah');
        $this->assertSame(88, $aisyah['g1_markah']);
        $this->assertSame(100, $aisyah['arena']);
        $this->assertSame(50, $aisyah['pulih']);
        $this->assertSame('Sedang bermain', $aisyah['status']);
        $this->assertSame('Belum bermain', $gabungan->firstWhere('nama', 'Sofia')['status']);
        $this->assertFalse($gabungan->firstWhere('nama', 'Danish')['berdaftar']);
        $this->assertCount(1, $res->viewData('game2')['murid']); // dua peranti, satu murid

        // tapis kelas: hanya murid berdaftar kelas itu
        $this->assertCount(2, $this->get('/guru?kelas=2+Bestari')->viewData('gabungan'));
    }

    public function test_padam_nama_kekalkan_rekod_dan_id_tidak_sah_ditolak(): void
    {
        $m = Murid::create(['nama' => 'Danish']);
        ManuskripKeputusan::create(['kid' => 'k1', 'murid_id' => $m->id, 'peranti' => 'p', 'nama' => 'Danish', 'permainan' => 'arena',
            'tahap' => 1, 'skor_pertama' => 9, 'skor_akhir' => 18, 'maks' => 18, 'status' => 'selesai']);
        $this->guru();
        $this->post("/guru/murid/{$m->id}/padam")->assertRedirect('/guru#murid');
        $this->assertSame(0, Murid::count());
        $this->assertNull(ManuskripKeputusan::first()->murid_id);
        $this->postJson('/api/pemain', ['nama' => 'X', 'watak' => 'adi', 'tema' => 'membaca', 'murid_id' => 999])->assertStatus(422);
    }
}
