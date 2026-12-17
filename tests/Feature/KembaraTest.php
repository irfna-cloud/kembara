<?php

namespace Tests\Feature;

use App\Models\MissionAttempt;
use App\Models\Player;
use App\Models\Theme;
use App\Services\SentenceEvaluator;
use Database\Seeders\BankSoalanSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class KembaraTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(BankSoalanSeeder::class);
    }

    public function test_formula_rasmi_enam_langkah(): void
    {
        $misi = config('kembara.missions');

        $this->assertSame(['KE', 'M', 'B', 'A', 'R', 'A'], array_column($misi, 'huruf'));
        foreach ($misi as $m) {
            $this->assertNotEmpty($m['soalan']);
            $this->assertNotEmpty($m['penanda']);
        }

        $this->getJson('/api/config')->assertOk()->assertJsonCount(6, 'misi');
    }

    public function test_setiap_tema_ada_enam_misi(): void
    {
        foreach (Theme::with('missions')->get() as $tema) {
            $this->assertCount(6, $tema->missions, $tema->slug);
        }
    }

    /** Setiap ayat contoh dalam bank soalan mesti lulus penilai (kualiti bank soalan). */
    public function test_ayat_contoh_bank_soalan_lulus_penilai(): void
    {
        $penilai = app(SentenceEvaluator::class);
        foreach (Theme::with('missions')->get() as $tema) {
            foreach ($tema->missions as $m) {
                $r = $penilai->evaluate($tema, $m->urutan, $m->contoh);
                $this->assertSame('betul', $r['status'], "{$tema->slug} #{$m->urutan}: {$m->contoh} → ".implode(' ', $r['isu']));
            }
        }
    }

    public function test_penilai_menolak_ayat_lemah(): void
    {
        $tema = Theme::with('missions')->where('slug', 'membaca')->first();
        $penilai = app(SentenceEvaluator::class);

        $this->assertSame('salah', $penilai->evaluate($tema, 0, '')['status']);
        $this->assertNotSame('betul', $penilai->evaluate($tema, 3, 'saya suka baca buku')['status']);
        // penanda Mengapa tiada: ayat tidak lulus walaupun bertema
        $this->assertNotSame('betul', $penilai->evaluate($tema, 1, 'Tegasnya, amalan membaca perlu dipupuk sejak bangku sekolah.')['status']);
    }

    public function test_semakan_akhir_perenggan_poster_lulus(): void
    {
        // perenggan contoh ikut poster KEMBARA (topik: Faedah Membaca), dihurai dengan ayat sendiri
        $ayat = Theme::with('missions')->where('slug', 'membaca')->first()->missions->sortBy('urutan')->pluck('contoh')->all();

        $this->postJson('/api/semakan-akhir', ['tema' => 'membaca', 'ayat' => $ayat])
            ->assertOk()->assertJson(['lulus' => true]);

        // bilangan ayat mesti sama dengan bilangan langkah
        $this->postJson('/api/semakan-akhir', ['tema' => 'membaca', 'ayat' => array_merge($ayat, ['Lebih.'])])
            ->assertUnprocessable();
    }

    public function test_api_pemain_dan_had_syiling(): void
    {
        $token = $this->postJson('/api/pemain', ['nama' => 'Ujian', 'watak' => 'melati', 'tema' => 'membaca'])
            ->assertOk()->json('token');

        // 6 misi x (100 + 2 x 20) = 840
        $this->postJson("/api/pemain/{$token}/kemajuan", ['kemajuan' => ['misi' => []], 'syiling' => 840])->assertOk();
        $this->postJson("/api/pemain/{$token}/kemajuan", ['kemajuan' => ['misi' => []], 'syiling' => 841])->assertUnprocessable();

        $this->postJson('/api/semak', ['tema' => 'membaca', 'urutan' => 6, 'ayat' => 'Apa-apa.'])->assertUnprocessable();
        $this->postJson('/api/semak', ['tema' => 'membaca', 'urutan' => 5, 'ayat' => 'Tegasnya, amalan membaca buku perlu dipupuk dalam diri murid sejak bangku sekolah lagi.', 'token' => $token])
            ->assertOk()->assertJson(['status' => 'betul']);
        $this->assertSame(1, MissionAttempt::count());
    }

    public function test_halaman_guru_perlukan_pin(): void
    {
        config(['kembara.guru_pin' => '4321']);
        $pemain = Player::create(['token' => (string) \Illuminate\Support\Str::uuid(), 'nama' => 'Siti', 'watak' => 'aisyah', 'tema' => 'membaca']);
        $cubaan = $pemain->attempts()->create(['urutan' => 0, 'ayat' => 'Ayat yang tidak pasti.', 'status' => 'tidak_pasti', 'perlu_semakan_guru' => true]);

        $this->get('/guru')->assertOk()->assertSee('Masukkan PIN guru');
        $this->post("/guru/cubaan/{$cubaan->id}", ['markah' => 90])->assertForbidden();

        $this->post('/guru/masuk', ['pin' => 'salah'])->assertSessionHasErrors('pin');
        $this->post('/guru/masuk', ['pin' => '4321'])->assertRedirect('/guru');
        $this->get('/guru')->assertOk()->assertSee('Ayat yang tidak pasti.');

        $this->post("/guru/cubaan/{$cubaan->id}", ['markah' => 85, 'ulasan' => 'Bagus'])->assertRedirect();
        $cubaan->refresh();
        $this->assertSame('betul', $cubaan->status);
        $this->assertFalse($cubaan->perlu_semakan_guru);
    }

    public function test_halaman_guru_ditutup_tanpa_pin(): void
    {
        config(['kembara.guru_pin' => null]);
        $this->get('/guru')->assertOk()->assertSee('belum diaktifkan');
    }

    public function test_penanda_hal_ini_kerana_ditegur(): void
    {
        $theme = Theme::with('missions')->where('slug', 'membaca')->first();
        $penilai = app(SentenceEvaluator::class);
        $salah = $penilai->evaluate($theme, 1, 'Hal ini kerana membaca dapat menambahkan ilmu pengetahuan murid.');
        $this->assertStringContainsString('tidak gramatis', implode(' ', $salah['isu']));
        $betul = $penilai->evaluate($theme, 1, 'Hal ini disebabkan oleh buku yang mengandungi pelbagai ilmu pengetahuan.');
        $this->assertStringNotContainsString('tidak gramatis', implode(' ', $betul['isu']));
        $this->assertNotContains('hal ini kerana', config('kembara.missions')[1]['penanda']);
        $this->assertSame('Antibuli', Theme::where('slug', 'anti-buli')->value('nama'));
        $buli = Theme::with('missions')->where('slug', 'anti-buli')->first();
        $r = $penilai->evaluate($buli, 0, 'Kempen anti-buli dapat mewujudkan suasana sekolah yang selamat.');
        $this->assertStringContainsString('antibuli', implode(' ', $r['isu']));
    }
}
