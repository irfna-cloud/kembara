<?php

/*
|--------------------------------------------------------------------------
| KEMBARA: Misteri Enam Khazanah
|--------------------------------------------------------------------------
|
| Formula rasmi KEMBARA (poster BMP3123): "Satu pengembaraan, enam langkah
| menjana idea". Setiap misi = satu langkah KE-M-B-A-R-A, dengan soalan
| panduan yang sama seperti pada poster. Lokasi ketujuh (Singgahsana Agung)
| ialah tempat Peti Agung, bukan misi.
|
*/

return [

    'missions' => [
        [
            'huruf' => 'KE', 'lokasi' => 'Balai Penghadapan', 'slug' => 'balai',
            'fungsi' => 'Kenal Pasti Isi', 'soalan' => 'Apakah isi utama?',
            'huraian' => 'Nyatakan isi utama atau idea pokok perenggan.',
            'penanda' => ['merupakan', 'ialah', 'adalah', 'salah satu', 'antara', 'dapat', 'mampu', 'melahirkan', 'membantu', 'faedah', 'kepentingan', 'peranan', 'langkah', 'cara', 'termasuklah', 'berperanan', 'punca', 'puncanya', 'kesan', 'implikasi', 'manfaat', 'kebaikan', 'keburukan'],
            'permata' => 'Delima',
        ],
        [
            'huruf' => 'M', 'lokasi' => 'Perpustakaan Diraja', 'slug' => 'perpustakaan',
            'fungsi' => 'Mengapa', 'soalan' => 'Mengapakah perkara ini penting?',
            'huraian' => 'Huraikan sebab isi itu penting.',
            // "Hal ini kerana" tidak gramatis: tidak dicadangkan, dan ditegur oleh penilai
            'penanda' => ['hal ini dikatakan demikian kerana', 'hal ini disebabkan oleh', 'hal ini berpunca daripada', 'hal ini demikian kerana', 'disebabkan oleh', 'berpunca daripada', 'kerana', 'sebabnya', 'lantaran'],
            'permata' => 'Zamrud',
        ],
        [
            'huruf' => 'B', 'lokasi' => 'Taman Larangan', 'slug' => 'taman',
            'fungsi' => 'Bagaimana', 'soalan' => 'Bagaimanakah perkara ini dilakukan?',
            'huraian' => 'Terangkan cara atau langkah untuk melakukannya.',
            'penanda' => ['dengan cara', 'melalui', 'menerusi', 'caranya', 'boleh', 'hendaklah', 'perlulah', 'memperuntukkan', 'meluangkan', 'secara', 'dengan', 'apabila', 'berlaku'],
            'permata' => 'Nilam',
        ],
        [
            'huruf' => 'A', 'lokasi' => 'Gua Misteri', 'slug' => 'gua',
            'fungsi' => 'Apa Contoh', 'soalan' => 'Apakah contoh yang sesuai?',
            'huraian' => 'Berikan contoh yang menyokong isi.',
            'penanda' => ['contohnya', 'misalnya', 'sebagai contoh', 'umpamanya', 'antaranya', 'seperti', 'contoh yang berkaitan', 'contoh'],
            'permata' => 'Topaz',
        ],
        [
            'huruf' => 'R', 'lokasi' => 'Sungai Hikmah', 'slug' => 'sungai',
            'fungsi' => 'Reaksi/Kesan', 'soalan' => 'Apakah kesan daripada tindakan ini?',
            'huraian' => 'Nyatakan kesan atau hasil daripada tindakan itu.',
            'penanda' => ['kesannya', 'akibatnya', 'natijahnya', 'hasilnya', 'impaknya', 'dengan itu', 'dengan demikian', 'menyebabkan', 'mengakibatkan', 'semakin'],
            'permata' => 'Mutiara',
        ],
        [
            'huruf' => 'A', 'lokasi' => 'Menara Diraja', 'slug' => 'menara',
            'fungsi' => 'Akhiri dengan Penegasan', 'soalan' => 'Apakah rumusan bagi isi tersebut?',
            'huraian' => 'Tutup perenggan dengan penegasan atau rumusan.',
            'penanda' => ['tegasnya', 'jelaslah', 'kesimpulannya', 'tuntasnya', 'intihanya', 'pendek kata', 'ringkasnya', 'oleh itu', 'oleh yang demikian', 'justeru', 'sewajarnya'],
            'permata' => 'Kecubung',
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

    // Semakan makna: ayat yang menyatakan kesan buruk / perbuatan berlawanan sedangkan
    // ayat contoh (frasa) bersifat positif dianggap bertentangan dengan isi.
    'makna' => [
        // kata/frasa berkesan buruk
        'negatif' => [
            'lemah', 'melemahkan', 'sakit', 'berpenyakit', 'penyakit', 'letih', 'lesu', 'malas', 'bermalas-malasan',
            'gemuk', 'obes', 'obesiti', 'rosak', 'merosakkan', 'membahayakan', 'berbahaya', 'bahaya', 'buruk',
            'memburukkan', 'menjejaskan', 'terjejas', 'mudarat', 'memudaratkan', 'negatif', 'tertekan', 'murung',
            'merugikan', 'membazir', 'membazirkan', 'cedera', 'mencederakan', 'membunuh', 'mengantuk', 'pasif',
            'tidur sepanjang', 'duduk sepanjang', 'berehat sepanjang', 'baring sepanjang', 'sia-sia',
        ],
        // kata positif yang menjadi negatif jika didahului "tidak", "kurang", "tanpa", "jangan"
        'positif' => [
            'sihat', 'cergas', 'aktif', 'kuat', 'baik', 'bertenaga', 'berkesan', 'selamat', 'gembira', 'bermanfaat',
            'berguna', 'produktif', 'menyihatkan', 'menguatkan', 'mencergaskan', 'meningkatkan', 'membantu',
            'berfaedah', 'melakukan', 'bersenam', 'bergerak', 'pergerakan', 'beriadah', 'bersukan', 'berlari',
            'bersenam', 'bermain', 'menjaga', 'mengamalkan', 'bersungguh-sungguh', 'berdisiplin',
        ],
        'penafi' => ['tidak', 'kurang', 'tanpa', 'jangan', 'bukan', 'jarang', 'enggan', 'gagal'],
        // kata yang membatalkan kesan buruk (contoh: "mengurangkan risiko penyakit")
        'pembatal' => [
            'tidak', 'bukan', 'tanpa', 'elak', 'mengelak', 'mengelakkan', 'dielakkan', 'mencegah', 'menghindari',
            'menghindarkan', 'terhindar', 'dijauhi', 'menjauhi', 'jauh', 'mengurangkan', 'menurunkan', 'melawan',
            'bebas', 'risiko', 'merawat', 'membantu', 'menolong', 'menziarahi', 'melawat', 'ketika', 'semasa', 'tentang', 'mengenai', 'kesedaran', 'menyedari', 'sedar', 'memahami', 'daripada', 'mengatasi', 'menangani', 'menghalang', 'kurang',
        ],
        // isi yang memang membincangkan perkara negatif: semakan makna tidak dijalankan
        'konteks' => [
            'keburukan', 'mengganggu', 'gangguan', 'ketagihan', 'penipuan', 'risiko', 'masalah', 'gejala', 'buli',
            'obesiti', 'pencemaran', 'punca', 'bahaya', 'ancaman', 'jenayah', 'rokok', 'dadah', 'vape', 'tekanan',
            'negatif', 'kesan buruk', 'menangani', 'mengatasi', 'membanteras', 'mencegah', 'kemalangan', 'penyakit',
            'stres', 'tertekan', 'pembaziran', 'hutang', 'kemiskinan', 'ponteng', 'vandalisme', 'lemah', 'merosot',
        ],
        // ayat bersyarat ("Jika tidak bersenam, badan menjadi lemah") ialah kontras yang sah
        'syarat' => ['jika', 'sekiranya', 'kalau', 'andai', 'andainya', 'seandainya', 'jikalau', 'tanpanya'],
    ],

    // Singkatan / ejaan tidak baku yang biasa digunakan murid
    'ejaan_salah' => [
        'x', 'tak', 'nk', 'nak', 'utk', 'dgn', 'yg', 'sbb', 'sy', 'kpd', 'pd', 'dlm', 'tu', 'ni',
        'je', 'jer', 'dah', 'org', 'blh', 'bole', 'lg', 'skrg', 'tlg', 'mcm', 'camne', 'kot', 'ape',
        'pastu', 'gak', 'jgn', 'byk', 'sgt', 'ok', 'okay',
    ],

];
