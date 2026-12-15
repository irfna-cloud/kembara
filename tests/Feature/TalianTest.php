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
        $this->assertStringContainsString('"/js/talian.js?v=4"', $js);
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

    public function test_pwa_manifest_sah_dan_semua_ikon_wujud(): void
    {
        $m = json_decode(file_get_contents(public_path('manifest.webmanifest')), true, 512, JSON_THROW_ON_ERROR);
        $this->assertSame('standalone', $m['display']);
        $this->assertSame('/', $m['start_url']);
        foreach ($m['icons'] as $i) {
            [$lebar, $tinggi] = getimagesize(public_path($i['src']));
            $this->assertSame($i['sizes'], "{$lebar}x{$tinggi}");
        }
        foreach ($m['shortcuts'] as $s) {
            $this->get($s['url'])->assertOk();
        }
    }

    public function test_pwa_dipautkan_pada_semua_halaman_dan_disimpan_offline(): void
    {
        foreach (['/', '/pengembaraan', '/manuskrip', '/guru'] as $u) {
            $this->get($u)->assertOk()->assertSee('rel="manifest"', false);
        }
        $this->assertStringContainsString('rel="manifest"', file_get_contents(resource_path('panduan/index.html')));
        $js = $this->get('/sw.js')->getContent();
        foreach (['/manifest.webmanifest', '/luar-talian.html', '/js/pasang.js?v=1', '/images/ikon/ikon-192.png'] as $f) {
            $this->assertStringContainsString('"'.$f.'"', $js);
            $this->assertFileExists(public_path(strtok($f, '?')));
        }
    }
}
