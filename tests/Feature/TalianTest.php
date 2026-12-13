<?php

namespace Tests\Feature;

use App\Models\Player;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class TalianTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(\Database\Seeders\BankSoalanSeeder::class);
    }

    public function test_service_worker_menyenaraikan_halaman_aset_dan_bank(): void
    {
        $res = $this->get('/sw.js')->assertOk();
        $this->assertStringStartsWith('application/javascript', $res->headers->get('Content-Type'));
        $js = $res->getContent();
        $this->assertStringContainsString('const KEMBARA = {', $js);
        $this->assertStringContainsString('"/pengembaraan"', $js);
        $this->assertStringContainsString('"/api/manuskrip/data"', $js);
        $this->assertMatchesRegularExpression('#"/api/tema/[a-z0-9-]+"#', $js);
        $this->assertStringContainsString('"/js/talian.js?v=2"', $js);
        $this->assertStringContainsString("addEventListener('fetch'", $js);
    }

    public function test_token_csrf_baharu(): void
    {
        $this->getJson('/api/csrf')->assertOk()->assertJsonStructure(['token']);
    }

    public function test_pemain_dicipta_dengan_token_peranti_tanpa_berganda(): void
    {
        $token = '0b6f6c2e-6d2a-4c8e-9a51-3f0d4b7a1c22';
        $tema = \App\Models\Theme::value('slug');
        $badan = ['nama' => 'Luar Talian', 'watak' => 'adi', 'tema' => $tema, 'kelas' => '1 Amanah', 'token' => $token];
        $this->postJson('/api/pemain', $badan)->assertOk()->assertJson(['token' => $token]);
        $this->postJson('/api/pemain', $badan)->assertOk()->assertJson(['token' => $token]); // hantar semula selepas offline
        $this->assertSame(1, Player::where('token', $token)->count());

        // jawapan yang tertunda dihantar selepas rekod pemain wujud: direkod untuk guru
        $this->postJson('/api/semak', ['tema' => $tema, 'urutan' => 0, 'ayat' => 'Membaca ialah amalan yang baik.', 'cubaan' => 1, 'token' => $token])->assertOk();
        $this->assertSame(1, Player::where('token', $token)->first()->attempts()->count());
    }

    public function test_semua_halaman_memuat_skrip_talian(): void
    {
        foreach (['/', '/pengembaraan', '/manuskrip'] as $u) {
            $this->get($u)->assertOk()->assertSee('/js/talian.js', false);
        }
        $this->assertStringContainsString('/js/talian.js', file_get_contents(resource_path('panduan/index.html')));
    }
}
