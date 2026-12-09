<?php

namespace Database\Seeders;

use App\Models\Theme;
use Illuminate\Database\Seeder;

class BankSoalanSeeder extends Seeder
{
    public function run(): void
    {
        $bank = require database_path('data/bank_soalan.php');

        foreach ($bank as $slug => $data) {
            $theme = Theme::updateOrCreate(['slug' => $slug], [
                'nama' => $data['nama'],
                'tajuk' => $data['tajuk'],
                'kata_tema' => $data['kata_tema'],
                'kata_kunci' => $data['kata_kunci'],
                'pengganggu' => $data['pengganggu'],
            ]);

            foreach ($data['misi'] as $i => $misi) {
                $theme->missions()->updateOrCreate(['urutan' => $i], [
                    'frasa' => $misi['frasa'],
                    'contoh' => $misi['contoh'],
                ]);
            }
            // buang misi lama di luar formula semasa (contoh: urutan 6 daripada versi 7 huruf)
            $theme->missions()->where('urutan', '>=', count($data['misi']))->delete();
        }
    }
}
