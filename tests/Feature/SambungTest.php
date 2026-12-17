<?php

namespace Tests\Feature;

use App\Models\ManuskripSimpanan;
use App\Models\Player;
use App\Models\Theme;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SambungTest extends TestCase
{
    use RefreshDatabase;

    private function tema(): string
    {
        $this->seed(\Database\Seeders\BankSoalanSeeder::class);

        return Theme::query()->value('slug');
    }

    public function test_game1_sambung_dengan_nama_dan_kelas_dari_peranti_lain(): void
    {
        $token = $this->postJson('/api/pemain', ['nama' => 'Aisyah  binti Ali', 'kelas' => '1 Amanah', 'watak' => 'aisyah', 'tema' => $this->tema()])->json('token');
        $this->postJson("/api/pemain/{$token}/kemajuan", ['kemajuan' => ['nama' => 'Aisyah  binti Ali', 'tema' => 'x', 'misi' => [['selesai' => true]], 'dikemaskini' => '2026-12-14T01:00:00Z'], 'syiling' => 100])->assertOk();

        // ejaan huruf besar/kecil dan ruang berbeza tetap dijumpai
        $r = $this->postJson('/api/pemain/sambung', ['nama' => 'aisyah binti ali', 'kelas' => '1 AMANAH'])->assertOk();
        $this->assertSame($token, $r->json('token'));
        $this->assertTrue($r->json('kemajuan.misi.0.selesai'));

        $this->postJson('/api/pemain/sambung', ['nama' => 'Aisyah binti Ali', 'kelas' => '2 Amanah'])->assertNotFound();
        $this->assertArrayNotHasKey('kunci', Player::first()->toArray());
    }

    public function test_game2_simpan_automatik_dan_sambung(): void
    {
        $data = ['nama' => 'Adi', 'kelas' => '2 Bestari', 'buka' => ['arena' => 2, 'pulih' => 1], 'rekod' => [], 'sesi' => ['kid' => 'k1', 'i' => 1]];
        $this->postJson('/api/manuskrip/simpanan', ['nama' => 'Adi', 'kelas' => '2 Bestari', 'data' => $data, 'dikemaskini' => '2026-12-14T02:00:00Z'])->assertOk()->assertJson(['ok' => true]);

        $r = $this->postJson('/api/manuskrip/sambung', ['nama' => ' adi ', 'kelas' => '2 bestari'])->assertOk();
        $this->assertSame(2, $r->json('data.buka.arena'));
        $this->assertSame('k1', $r->json('data.sesi.kid'));

        // simpanan lama dari peranti lain tidak menimpa kemajuan yang lebih baharu
        $this->postJson('/api/manuskrip/simpanan', ['nama' => 'Adi', 'kelas' => '2 Bestari', 'data' => ['buka' => ['arena' => 1]], 'dikemaskini' => '2026-12-14T01:00:00Z'])->assertJson(['ok' => false, 'lama' => true]);
        $this->assertSame(2, ManuskripSimpanan::first()->data['buka']['arena']);
        $this->assertSame(1, ManuskripSimpanan::count());

        $this->postJson('/api/manuskrip/sambung', ['nama' => 'Adi', 'kelas' => '3 Bestari'])->assertNotFound();
    }
}
