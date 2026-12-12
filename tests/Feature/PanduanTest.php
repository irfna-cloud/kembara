<?php

namespace Tests\Feature;

use Tests\TestCase;

class PanduanTest extends TestCase
{
    public function test_halaman_panduan_dipaparkan_dan_gambar_wujud(): void
    {
        $res = $this->get('/panduan')->assertOk();
        $html = file_get_contents(resource_path('panduan/index.html'));
        $this->assertStringContainsString('Buku Panduan Murid', $html);
        $this->assertStringContainsString('sekali sahaja', $html);
        $this->assertStringContainsString('lagu.js', $html);
        preg_match_all('#src="(/images/panduan/[^"]+)"#', $html, $m);
        $this->assertNotEmpty($m[1]);
        foreach ($m[1] as $src) {
            $this->assertFileExists(public_path(ltrim($src, '/')), "Gambar tiada: $src");
        }
    }

    public function test_halaman_pilih_memaut_ke_panduan(): void
    {
        $this->get('/')->assertOk()->assertSee('href="/panduan"', false);
    }
}
