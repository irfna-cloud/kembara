<?php

/*
|--------------------------------------------------------------------------
| KEMBARA: Misteri Tujuh Khazanah
|--------------------------------------------------------------------------
|
| PENTING: "fungsi" setiap huruf di bawah ialah CADANGAN SEMENTARA.
| Mengikut spesifikasi, fungsi ayat bagi setiap huruf mesti mengikut
| akronim rasmi produk Mira. Gantikan 'fungsi', 'huraian' dan 'penanda'
| dengan akronim rasmi tanpa perlu mengubah kod lain.
|
*/

return [

    'missions' => [
        [
            'huruf' => 'K', 'lokasi' => 'Balai Penghadapan', 'slug' => 'balai',
            'fungsi' => 'Kenyataan isi', 'huraian' => 'Nyatakan isi utama atau idea pokok perenggan.',
            'penanda' => ['merupakan', 'ialah', 'adalah', 'salah satu', 'antara', 'amat penting', 'langkah', 'cara'],
            'permata' => 'Delima',
        ],
        [
            'huruf' => 'E', 'lokasi' => 'Perpustakaan Diraja', 'slug' => 'perpustakaan',
            'fungsi' => 'Elaborasi', 'huraian' => 'Huraikan sebab atau jelaskan isi utama.',
            'penanda' => ['hal ini kerana', 'ini kerana', 'hal ini disebabkan', 'disebabkan', 'kerana', 'sebabnya', 'hal ini demikian'],
            'permata' => 'Zamrud',
        ],
        [
            'huruf' => 'M', 'lokasi' => 'Taman Larangan', 'slug' => 'taman',
            'fungsi' => 'Misalan', 'huraian' => 'Berikan contoh yang menyokong isi.',
            'penanda' => ['contohnya', 'misalnya', 'sebagai contoh', 'seperti', 'umpamanya', 'antaranya'],
            'permata' => 'Nilam',
        ],
        [
            'huruf' => 'B', 'lokasi' => 'Gua Misteri', 'slug' => 'gua',
            'fungsi' => 'Bukti', 'huraian' => 'Kemukakan bukti, fakta atau pendapat pakar.',
            'penanda' => ['kajian', 'menurut', 'statistik', 'peratus', 'laporan', 'terbukti', 'data', 'pakar', 'berdasarkan'],
            'permata' => 'Topaz',
        ],
        [
            'huruf' => 'A', 'lokasi' => 'Sungai Hikmah', 'slug' => 'sungai',
            'fungsi' => 'Akibat', 'huraian' => 'Nyatakan kesan atau akibat daripada isi.',
            'penanda' => ['kesannya', 'akibatnya', 'natijahnya', 'menyebabkan', 'mengakibatkan', 'dapat', 'mampu', 'boleh'],
            'permata' => 'Mutiara',
        ],
        [
            'huruf' => 'R', 'lokasi' => 'Menara Diraja', 'slug' => 'menara',
            'fungsi' => 'Rumusan cadangan', 'huraian' => 'Cadangkan langkah atau tindakan yang wajar.',
            'penanda' => ['oleh itu', 'oleh yang demikian', 'justeru', 'sewajarnya', 'seharusnya', 'hendaklah', 'perlu', 'wajar'],
            'permata' => 'Kecubung',
        ],
        [
            'huruf' => 'A', 'lokasi' => 'Singgahsana Agung', 'slug' => 'singgahsana',
            'fungsi' => 'Akhiran', 'huraian' => 'Tutup perenggan dengan kesimpulan.',
            'penanda' => ['kesimpulannya', 'tuntasnya', 'intihanya', 'akhirnya', 'secara keseluruhannya', 'jelaslah', 'konklusinya'],
            'permata' => 'Intan',
        ],
    ],

    // Rubrik (jumlah 100)
    'rubrik' => [
        'fungsi' => 30,
        'tema' => 25,
        'tatabahasa' => 20,
        'kejelasan' => 15,
        'ejaan' => 10,
    ],

    'status' => [
        'betul' => 80,   // 80–100
        'hampir' => 50,  // 50–79
    ],

    'syiling_per_misi' => 100,
    // dua peti bonus di setiap lokasi, sekali sahaja setiap peti
    'syiling_bonus' => 20,

    // PIN halaman guru (/guru). Kosong = halaman ditutup.
    'guru_pin' => env('GURU_PIN'),

    // Singkatan / ejaan tidak baku yang biasa digunakan murid
    'ejaan_salah' => [
        'x', 'tak', 'nk', 'nak', 'utk', 'dgn', 'yg', 'sbb', 'sy', 'kpd', 'pd', 'dlm', 'tu', 'ni',
        'je', 'jer', 'dah', 'org', 'blh', 'bole', 'lg', 'skrg', 'tlg', 'mcm', 'camne', 'kot', 'ape',
        'pastu', 'gak', 'jgn', 'byk', 'sgt', 'ok', 'okay',
    ],

];
