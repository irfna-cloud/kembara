<?php

/*
| Bank soalan KEMBARA mengikut tema.
| - kata_tema   : perkataan yang menandakan ayat berada dalam tema (untuk markah tema)
| - kata_kunci  : kata kunci betul (dipilih oleh murid di peti)
| - pengganggu  : kata kunci yang tidak berkaitan
| - isi         : 3 isi utama (Tahap 3 Pulihkan Manuskrip)
| - misi        : 6 set ikut formula KE-M-B-A-R-A (Kenal pasti isi, Mengapa, Bagaimana,
|                 Apa contoh, Reaksi/kesan, Akhiri dengan penegasan); 'frasa' disusun dalam urutan betul
*/

return [

    'pemakanan-sihat' => [
        'nama' => 'Pemakanan Sihat',
        'tajuk' => 'Kepentingan Amalan Pemakanan Sihat',
        'kata_tema' => ['makan', 'makanan', 'pemakanan', 'seimbang', 'nutrien', 'sihat', 'kesihatan', 'tubuh', 'badan', 'buah', 'sayur', 'diet', 'zat', 'vitamin', 'protein', 'gula', 'lemak', 'minum', 'air', 'obesiti', 'penyakit'],
        'kata_kunci' => ['makanan seimbang', 'nutrien', 'kesihatan tubuh', 'buah-buahan', 'sayur-sayuran', 'zat', 'vitamin', 'protein'],
        'pengganggu' => ['permainan video', 'kereta api', 'telefon pintar', 'bola sepak', 'awan mendung', 'pensel warna'],
        'isi' => ['Pemakanan seimbang menjamin kesihatan tubuh', 'Pemakanan sihat meningkatkan tumpuan belajar', 'Mengurangkan makanan bergula mencegah penyakit'],
        'misi' => [
            ['frasa' => ['Amalan pemakanan sihat', 'dapat menjamin', 'kesihatan tubuh badan.'], 'contoh' => 'Amalan pemakanan sihat dapat menjamin kesihatan tubuh badan yang baik.'],
            ['frasa' => ['Hal ini dikatakan demikian kerana', 'makanan berkhasiat membekalkan nutrien', 'yang diperlukan oleh tubuh.'], 'contoh' => 'Hal ini dikatakan demikian kerana makanan berkhasiat membekalkan zat dan vitamin yang diperlukan oleh tubuh.'],
            ['frasa' => ['Kita boleh', 'mengamalkan pemakanan seimbang', 'dengan mengikut piramid makanan.'], 'contoh' => 'Kita boleh mengamalkan pemakanan seimbang dengan mengikut panduan piramid makanan setiap hari.'],
            ['frasa' => ['Contohnya,', 'buah-buahan dan sayur-sayuran', 'kaya dengan vitamin.'], 'contoh' => 'Contohnya, buah-buahan dan sayur-sayuran kaya dengan vitamin yang menguatkan sistem pertahanan badan.'],
            ['frasa' => ['Kesannya,', 'tubuh menjadi cergas', 'dan tidak mudah sakit.'], 'contoh' => 'Kesannya, tubuh badan menjadi lebih cergas dan tidak mudah diserang penyakit.'],
            ['frasa' => ['Tegasnya,', 'amalan pemakanan sihat', 'perlu dipupuk sejak kecil.'], 'contoh' => 'Tegasnya, amalan pemakanan sihat perlu dipupuk sejak kecil demi kesejahteraan hidup.'],
        ],
    ],

    'alam-sekitar' => [
        'nama' => 'Alam Sekitar',
        'tajuk' => 'Usaha Memelihara Alam Sekitar',
        'kata_tema' => ['alam', 'sekitar', 'persekitaran', 'pencemaran', 'sampah', 'kitar', 'semula', 'pokok', 'hutan', 'sungai', 'udara', 'bumi', 'plastik', 'bersih', 'hijau', 'tenaga', 'iklim', 'haiwan'],
        'kata_kunci' => ['kitar semula', 'pencemaran', 'alam sekitar', 'pokok', 'sungai bersih', 'plastik', 'udara segar', 'hutan'],
        'pengganggu' => ['kek coklat', 'kasut sukan', 'televisyen', 'gula-gula', 'baju raya', 'jam tangan'],
        'isi' => ['Amalan kitar semula', 'Menanam pokok di kawasan rumah', 'Menjaga kebersihan sungai'],
        'misi' => [
            ['frasa' => ['Amalan kitar semula', 'merupakan salah satu usaha', 'memelihara alam sekitar.'], 'contoh' => 'Amalan kitar semula merupakan salah satu usaha untuk memelihara alam sekitar.'],
            ['frasa' => ['Hal ini dikatakan demikian kerana', 'kitar semula mengurangkan', 'sampah di tapak pelupusan.'], 'contoh' => 'Hal ini dikatakan demikian kerana kitar semula dapat mengurangkan longgokan sampah di tapak pelupusan.'],
            ['frasa' => ['Kita boleh', 'mengasingkan sampah', 'mengikut jenis di rumah.'], 'contoh' => 'Kita boleh mengasingkan sampah plastik, kertas dan kaca mengikut jenis di rumah.'],
            ['frasa' => ['Contohnya,', 'botol plastik', 'boleh dikitar semula.'], 'contoh' => 'Contohnya, botol plastik dan surat khabar lama boleh dihantar ke pusat kitar semula.'],
            ['frasa' => ['Kesannya,', 'pencemaran alam sekitar', 'semakin berkurang.'], 'contoh' => 'Kesannya, pencemaran alam sekitar semakin berkurang dan bumi kita menjadi lebih bersih.'],
            ['frasa' => ['Tegasnya,', 'semua pihak perlu', 'menjaga kebersihan alam sekitar.'], 'contoh' => 'Tegasnya, semua pihak perlu berganding bahu menjaga kebersihan alam sekitar.'],
        ],
    ],

    'bersukan' => [
        'nama' => 'Bersukan',
        'tajuk' => 'Manfaat Bersukan',
        'kata_tema' => ['sukan', 'bersukan', 'senaman', 'bersenam', 'aktif', 'cergas', 'kecergasan', 'otot', 'jantung', 'pasukan', 'latihan', 'berlari', 'badan', 'tubuh', 'sihat', 'kesihatan', 'stres', 'disiplin'],
        'kata_kunci' => ['bersenam', 'kecergasan', 'otot', 'jantung sihat', 'semangat berpasukan', 'disiplin', 'berlari', 'aktif'],
        'pengganggu' => ['tidur lewat', 'makanan segera', 'menonton televisyen', 'gula-gula', 'awan', 'meja tulis'],
        'isi' => ['Bersukan menyihatkan tubuh badan', 'Bersukan memupuk semangat berpasukan', 'Bersukan mengurangkan tekanan'],
        'misi' => [
            ['frasa' => ['Bersukan', 'dapat menyihatkan', 'tubuh badan.'], 'contoh' => 'Bersukan dapat menyihatkan tubuh badan dan minda remaja.'],
            ['frasa' => ['Hal ini dikatakan demikian kerana', 'bersenam menguatkan', 'otot dan jantung.'], 'contoh' => 'Hal ini dikatakan demikian kerana aktiviti bersenam dapat menguatkan otot dan jantung kita.'],
            ['frasa' => ['Murid boleh', 'meluangkan masa bersenam', 'sekurang-kurangnya sejam sehari.'], 'contoh' => 'Murid boleh meluangkan masa untuk bersenam sekurang-kurangnya sejam sehari.'],
            ['frasa' => ['Contohnya,', 'berlari dan berenang', 'meningkatkan kecergasan.'], 'contoh' => 'Contohnya, aktiviti berlari dan berenang dapat meningkatkan kecergasan badan.'],
            ['frasa' => ['Kesannya,', 'murid lebih cergas', 'dan mudah fokus.'], 'contoh' => 'Kesannya, murid yang aktif bersukan lebih cergas dan mudah memberi tumpuan.'],
            ['frasa' => ['Tegasnya,', 'amalan bersukan', 'perlu dipupuk sejak bangku sekolah.'], 'contoh' => 'Tegasnya, amalan bersukan perlu dipupuk sejak bangku sekolah lagi.'],
        ],
    ],

    'membaca' => [
        'nama' => 'Membaca',
        'tajuk' => 'Faedah Membaca',
        'kata_tema' => ['baca', 'membaca', 'pembacaan', 'buku', 'ilmu', 'pengetahuan', 'perpustakaan', 'minda', 'kosa', 'kata', 'novel', 'akhbar', 'maklumat', 'bahan', 'pembaca', 'bacaan'],
        'kata_kunci' => ['ilmu pengetahuan', 'buku', 'perpustakaan', 'kosa kata', 'minda', 'maklumat', 'novel', 'bahan bacaan'],
        'pengganggu' => ['bola tampar', 'kuih raya', 'basikal', 'hujan lebat', 'kipas angin', 'kasut'],
        'isi' => ['Membaca menambahkan ilmu pengetahuan', 'Membaca meningkatkan penguasaan bahasa', 'Membaca mengisi masa lapang dengan berfaedah'],
        'misi' => [
            ['frasa' => ['Membaca', 'melahirkan individu', 'yang berpengetahuan tinggi.'], 'contoh' => 'Amalan membaca buku dapat melahirkan individu yang berpengetahuan tinggi.'],
            ['frasa' => ['Hal ini dikatakan demikian kerana', 'membaca dapat menambahkan', 'ilmu pengetahuan dalam pelbagai bidang.'], 'contoh' => 'Hal ini dikatakan demikian kerana membaca dapat menambahkan ilmu pengetahuan murid dalam pelbagai bidang kehidupan.'],
            ['frasa' => ['Murid boleh', 'memperuntukkan masa', 'untuk membaca setiap hari.'], 'contoh' => 'Murid boleh memperuntukkan masa untuk membaca buku setiap hari.'],
            ['frasa' => ['Contohnya,', 'murid membaca buku cerita', 'dan bahan ilmiah.'], 'contoh' => 'Contohnya, murid boleh membaca buku cerita dan bahan ilmiah di perpustakaan.'],
            ['frasa' => ['Kesannya,', 'pengetahuan dan penguasaan kosa kata murid', 'semakin meningkat.'], 'contoh' => 'Kesannya, pengetahuan dan penguasaan kosa kata murid semakin meningkat dari semasa ke semasa.'],
            ['frasa' => ['Tegasnya,', 'amalan membaca', 'perlu dipupuk sejak bangku sekolah.'], 'contoh' => 'Tegasnya, amalan membaca buku perlu dipupuk dalam diri murid sejak bangku sekolah lagi.'],
        ],
    ],

    'kejiranan' => [
        'nama' => 'Kejiranan',
        'tajuk' => 'Semangat Kejiranan',
        'kata_tema' => ['jiran', 'kejiranan', 'tetangga', 'masyarakat', 'komuniti', 'gotong-royong', 'gotong', 'royong', 'bermuafakat', 'perpaduan', 'kampung', 'taman', 'bantu', 'membantu', 'harmoni', 'ziarah', 'rukun'],
        'kata_kunci' => ['jiran tetangga', 'gotong-royong', 'perpaduan', 'masyarakat', 'tolong-menolong', 'rukun tetangga', 'harmoni', 'ziarah'],
        'pengganggu' => ['telefon pintar', 'kapal terbang', 'ais krim', 'gunung', 'komputer riba', 'raket'],
        'isi' => ['Bergotong-royong membersihkan kawasan', 'Menziarahi jiran yang sakit', 'Menjaga keselamatan kawasan perumahan'],
        'misi' => [
            ['frasa' => ['Semangat kejiranan', 'dapat mewujudkan', 'masyarakat yang harmoni.'], 'contoh' => 'Semangat kejiranan dapat mewujudkan masyarakat yang harmoni dan sejahtera di kawasan perumahan.'],
            ['frasa' => ['Hal ini dikatakan demikian kerana', 'jiran ialah orang pertama', 'yang membantu kita.'], 'contoh' => 'Hal ini dikatakan demikian kerana jiran ialah orang pertama yang membantu ketika kita ditimpa kesusahan.'],
            ['frasa' => ['Penduduk boleh', 'mengeratkan hubungan', 'dengan menziarahi jiran.'], 'contoh' => 'Penduduk boleh mengeratkan hubungan dengan menziarahi jiran tetangga pada hari perayaan.'],
            ['frasa' => ['Contohnya,', 'penduduk bergotong-royong', 'membersihkan kawasan taman.'], 'contoh' => 'Contohnya, penduduk taman bergotong-royong membersihkan kawasan perumahan setiap bulan.'],
            ['frasa' => ['Kesannya,', 'perpaduan masyarakat', 'semakin kukuh.'], 'contoh' => 'Kesannya, perpaduan masyarakat berbilang kaum semakin kukuh.'],
            ['frasa' => ['Tegasnya,', 'semangat kejiranan', 'perlu dipupuk dalam masyarakat.'], 'contoh' => 'Tegasnya, semangat kejiranan perlu dipupuk demi kesejahteraan masyarakat.'],
        ],
    ],

    'teknologi' => [
        'nama' => 'Teknologi',
        'tajuk' => 'Teknologi dalam Kehidupan Remaja',
        'kata_tema' => ['teknologi', 'digital', 'internet', 'komputer', 'telefon', 'pintar', 'aplikasi', 'maklumat', 'talian', 'media', 'sosial', 'gajet', 'skrin', 'siber', 'canggih', 'robot', 'kecerdasan'],
        'kata_kunci' => ['internet', 'aplikasi', 'maklumat', 'media sosial', 'gajet', 'pembelajaran dalam talian', 'keselamatan siber', 'komputer'],
        'pengganggu' => ['nasi lemak', 'pokok kelapa', 'kasut sekolah', 'bola jaring', 'hujan', 'bantal'],
        'isi' => ['Teknologi memudahkan pembelajaran', 'Teknologi mempercepat komunikasi', 'Penggunaan gajet secara berhemah'],
        'misi' => [
            ['frasa' => ['Teknologi', 'dapat membantu', 'remaja dalam pembelajaran.'], 'contoh' => 'Teknologi dapat membantu remaja menimba ilmu dengan lebih mudah.'],
            ['frasa' => ['Hal ini dikatakan demikian kerana', 'internet memudahkan', 'pencarian maklumat.'], 'contoh' => 'Hal ini dikatakan demikian kerana internet memudahkan remaja mencari maklumat dengan pantas.'],
            ['frasa' => ['Remaja boleh', 'menggunakan aplikasi pendidikan', 'secara berhemah.'], 'contoh' => 'Remaja boleh menggunakan aplikasi pendidikan secara berhemah untuk mengulang kaji pelajaran.'],
            ['frasa' => ['Contohnya,', 'murid menggunakan aplikasi', 'untuk belajar dalam talian.'], 'contoh' => 'Contohnya, murid menggunakan aplikasi pendidikan untuk belajar dalam talian.'],
            ['frasa' => ['Kesannya,', 'pencapaian akademik remaja', 'semakin meningkat.'], 'contoh' => 'Kesannya, pencapaian akademik remaja semakin meningkat dengan bantuan teknologi.'],
            ['frasa' => ['Tegasnya,', 'teknologi perlu digunakan', 'dengan bijak.'], 'contoh' => 'Tegasnya, teknologi perlu digunakan dengan bijak dan bertanggungjawab oleh remaja.'],
        ],
    ],

    'menabung' => [
        'nama' => 'Menabung',
        'tajuk' => 'Kepentingan Amalan Menabung',
        'kata_tema' => ['tabung', 'menabung', 'tabungan', 'simpan', 'menyimpan', 'simpanan', 'wang', 'duit', 'kewangan', 'bank', 'belanja', 'perbelanjaan', 'berbelanja', 'berjimat', 'jimat', 'cermat', 'ringgit', 'akaun'],
        'kata_kunci' => ['wang saku', 'akaun simpanan', 'berjimat cermat', 'tabung', 'kewangan', 'perbelanjaan', 'bank', 'simpanan'],
        'pengganggu' => ['bola sepak', 'awan mendung', 'kucing', 'pensel warna', 'hujan lebat', 'gitar'],
        'isi' => ['Menabung untuk masa hadapan', 'Menabung memupuk sikap berjimat cermat', 'Menabung membantu ketika kecemasan'],
        'misi' => [
            ['frasa' => ['Amalan menabung', 'dapat menjamin', 'kestabilan kewangan.'], 'contoh' => 'Amalan menabung dapat menjamin kestabilan kewangan kita pada masa hadapan.'],
            ['frasa' => ['Hal ini dikatakan demikian kerana', 'wang simpanan boleh digunakan', 'ketika kecemasan.'], 'contoh' => 'Hal ini dikatakan demikian kerana wang simpanan boleh digunakan ketika berlaku kecemasan.'],
            ['frasa' => ['Murid boleh', 'menyimpan sebahagian wang saku', 'setiap hari.'], 'contoh' => 'Murid boleh menyimpan sebahagian daripada wang saku di dalam tabung setiap hari.'],
            ['frasa' => ['Contohnya,', 'murid menyimpan seringgit', 'di dalam tabung.'], 'contoh' => 'Contohnya, murid boleh menyimpan seringgit sehari di dalam akaun simpanan bank.'],
            ['frasa' => ['Kesannya,', 'murid', 'lebih berjimat cermat.'], 'contoh' => 'Kesannya, murid menjadi lebih berjimat cermat dan bijak mengurus wang.'],
            ['frasa' => ['Tegasnya,', 'amalan menabung', 'perlu dipupuk sejak kecil.'], 'contoh' => 'Tegasnya, amalan menabung perlu dipupuk dalam diri murid sejak kecil lagi.'],
        ],
    ],

    'anti-buli' => [
        'nama' => 'Anti-Buli',
        'tajuk' => 'Kempen Anti-Buli di Sekolah',
        'kata_tema' => ['buli', 'membuli', 'pembuli', 'mangsa', 'sekolah', 'murid', 'rakan', 'kawan', 'guru', 'kaunselor', 'kaunseling', 'disiplin', 'aduan', 'mengadu', 'hormat', 'selamat', 'keselamatan', 'ejek', 'mengejek'],
        'kata_kunci' => ['gejala buli', 'mangsa buli', 'guru kaunseling', 'laporan', 'keselamatan murid', 'hormat-menghormati', 'disiplin', 'rakan sebaya'],
        'pengganggu' => ['nasi lemak', 'kapal terbang', 'pantai', 'jam dinding', 'bunga raya', 'basikal'],
        'isi' => ['Melaporkan kejadian buli', 'Memupuk sikap hormat-menghormati', 'Peranan ibu bapa membanteras buli'],
        'misi' => [
            ['frasa' => ['Kempen anti-buli', 'dapat mewujudkan', 'suasana sekolah yang selamat.'], 'contoh' => 'Kempen anti-buli dapat mewujudkan suasana sekolah yang selamat untuk semua murid.'],
            ['frasa' => ['Hal ini dikatakan demikian kerana', 'mangsa buli', 'berasa takut untuk ke sekolah.'], 'contoh' => 'Hal ini dikatakan demikian kerana mangsa buli sering berasa takut untuk ke sekolah.'],
            ['frasa' => ['Murid boleh', 'melaporkan kejadian buli', 'kepada guru kaunseling.'], 'contoh' => 'Murid boleh melaporkan setiap kejadian buli kepada guru kaunseling dengan segera.'],
            ['frasa' => ['Contohnya,', 'pihak sekolah menganjurkan', 'ceramah anti-buli.'], 'contoh' => 'Contohnya, pihak sekolah boleh menganjurkan ceramah kesedaran tentang bahaya buli kepada murid.'],
            ['frasa' => ['Kesannya,', 'murid berasa', 'lebih selamat di sekolah.'], 'contoh' => 'Kesannya, murid berasa lebih selamat dan seronok untuk belajar di sekolah.'],
            ['frasa' => ['Tegasnya,', 'gejala buli', 'perlu dibanteras bersama.'], 'contoh' => 'Tegasnya, gejala buli perlu dibanteras bersama oleh murid, guru dan ibu bapa.'],
        ],
    ],

    'menghormati-ibu-bapa' => [
        'nama' => 'Menghormati Ibu Bapa',
        'tajuk' => 'Tanggungjawab Menghormati Ibu Bapa',
        'kata_tema' => ['ibu', 'bapa', 'ayah', 'emak', 'keluarga', 'hormat', 'menghormati', 'taat', 'patuh', 'berbakti', 'jasa', 'kasih', 'sayang', 'menyayangi', 'anak', 'derhaka', 'restu', 'nasihat'],
        'kata_kunci' => ['ibu bapa', 'berbakti', 'kasih sayang', 'keluarga', 'menghormati', 'nasihat', 'jasa', 'taat'],
        'pengganggu' => ['kereta api', 'gunung', 'telefon pintar', 'padang bola', 'kek coklat', 'topi'],
        'isi' => ['Membantu kerja rumah', 'Bercakap dengan sopan', 'Mendengar nasihat ibu bapa'],
        'misi' => [
            ['frasa' => ['Menghormati ibu bapa', 'merupakan', 'tanggungjawab setiap anak.'], 'contoh' => 'Menghormati ibu bapa merupakan tanggungjawab utama setiap anak dalam keluarga.'],
            ['frasa' => ['Hal ini dikatakan demikian kerana', 'ibu bapa telah berkorban', 'untuk membesarkan kita.'], 'contoh' => 'Hal ini dikatakan demikian kerana ibu bapa telah banyak berkorban untuk membesarkan anak-anak.'],
            ['frasa' => ['Anak-anak boleh', 'membantu ibu bapa', 'melakukan kerja rumah.'], 'contoh' => 'Anak-anak boleh membantu ibu bapa melakukan kerja rumah pada hujung minggu.'],
            ['frasa' => ['Contohnya,', 'anak bercakap', 'dengan sopan kepada ibu bapa.'], 'contoh' => 'Contohnya, anak-anak perlu bercakap dengan nada yang sopan kepada ibu bapa.'],
            ['frasa' => ['Kesannya,', 'hubungan keluarga', 'semakin erat.'], 'contoh' => 'Kesannya, hubungan kekeluargaan menjadi semakin erat dan penuh kasih sayang.'],
            ['frasa' => ['Tegasnya,', 'anak-anak', 'perlu sentiasa menghormati ibu bapa.'], 'contoh' => 'Tegasnya, setiap anak perlu sentiasa menghormati dan menyayangi ibu bapa mereka.'],
        ],
    ],

    'kesihatan' => [
        'nama' => 'Kesihatan',
        'tajuk' => 'Menjaga Kesihatan Diri',
        'kata_tema' => ['sihat', 'kesihatan', 'tubuh', 'badan', 'penyakit', 'tidur', 'rehat', 'senaman', 'bersenam', 'doktor', 'klinik', 'kebersihan', 'bersih', 'air', 'minum', 'cergas', 'minda', 'kuman', 'jangkitan'],
        'kata_kunci' => ['kesihatan diri', 'tidur yang cukup', 'bersenam', 'kebersihan', 'pemeriksaan kesihatan', 'air kosong', 'tubuh badan', 'penyakit'],
        'pengganggu' => ['permainan video', 'kereta', 'pensel', 'sungai', 'baju raya', 'layang-layang'],
        'isi' => ['Tidur yang mencukupi', 'Menjaga kebersihan diri', 'Pemeriksaan kesihatan berkala'],
        'misi' => [
            ['frasa' => ['Menjaga kesihatan diri', 'dapat', 'mencegah pelbagai penyakit.'], 'contoh' => 'Menjaga kesihatan diri dapat mencegah kita daripada diserang pelbagai penyakit.'],
            ['frasa' => ['Hal ini dikatakan demikian kerana', 'tubuh yang sihat', 'mampu melawan jangkitan.'], 'contoh' => 'Hal ini dikatakan demikian kerana tubuh yang sihat mampu melawan jangkitan kuman dengan lebih baik.'],
            ['frasa' => ['Murid boleh', 'tidur', 'sekurang-kurangnya lapan jam sehari.'], 'contoh' => 'Murid boleh menjaga kesihatan dengan tidur sekurang-kurangnya lapan jam sehari.'],
            ['frasa' => ['Contohnya,', 'murid minum air kosong', 'yang mencukupi.'], 'contoh' => 'Contohnya, murid perlu minum air kosong yang mencukupi setiap hari.'],
            ['frasa' => ['Kesannya,', 'tubuh badan', 'menjadi lebih cergas.'], 'contoh' => 'Kesannya, tubuh badan menjadi lebih cergas dan minda lebih tenang.'],
            ['frasa' => ['Tegasnya,', 'kesihatan diri', 'perlu dijaga sejak muda.'], 'contoh' => 'Tegasnya, kesihatan diri perlu dijaga dengan baik sejak usia muda lagi.'],
        ],
    ],

];
