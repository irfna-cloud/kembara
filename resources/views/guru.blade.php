<!DOCTYPE html>
<html lang="ms">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="robots" content="noindex">
    <meta name="theme-color" content="#781F2D">
    @include('pwa')
    @fonts
    <title>Semakan Guru · KEMBARA</title>
    <style>
        :root { --marun: #8f1c36; --emas: #f3c35a; --gelap: #3d1220; --kelabu: #6b4a3a; --latar: #f6ecd6; }
        * { box-sizing: border-box; }
        body { margin: 0; font-family: 'Fredoka', system-ui, -apple-system, 'Segoe UI', sans-serif; min-height: 100vh; background: radial-gradient(circle at 10% 0%, #fffaf0, transparent 50%) fixed, var(--latar); color: var(--gelap); }
        .masuk h2 { border: 0; padding: 0; text-align: center; }
        header { background: repeating-linear-gradient(45deg, rgb(243 195 90 / 0.14) 0 2px, transparent 2px 10px), repeating-linear-gradient(-45deg, rgb(243 195 90 / 0.14) 0 2px, transparent 2px 10px), linear-gradient(180deg, #9a2440, #6e1428); color: #fff; padding: 1rem 1.5rem; display: flex; align-items: center; justify-content: space-between; gap: 1rem; border-bottom: 4px solid var(--emas); }
        header h1 { margin: 0; font-family: 'Rye', Georgia, serif; font-weight: 400; font-size: 1.5rem; letter-spacing: 0.03em; color: #fff5d6; }
        header h1 span { color: var(--emas); }
        main { max-width: 1100px; margin: 0 auto; padding: 1.5rem; }
        h2 { font-size: 1.2rem; margin: 2rem 0 0.75rem; color: var(--marun); padding-left: 0.7rem; border-left: 5px solid var(--emas); }
        .kotak { background: #fff; border: 2px solid var(--gelap); border-radius: 14px; padding: 1.25rem; box-shadow: 0 4px 0 rgb(61 18 32 / 0.15); }
        .masuk { max-width: 380px; margin: 4rem auto; text-align: center; }
        input, textarea, button { font: inherit; }
        input[type=password], input[type=number], textarea { width: 100%; padding: 0.55rem 0.7rem; border: 2px solid #e2c48a; border-radius: 10px; }
        textarea { min-height: 2.6rem; resize: vertical; }
        button { background: var(--marun); color: #fff; border: 0; border-radius: 10px; padding: 0.55rem 1.1rem; font-weight: 700; cursor: pointer; }
        .pautan-atas { display: flex; flex-wrap: wrap; align-items: center; justify-content: flex-end; gap: 0.6rem; } .pautan-atas form { margin: 0; }
        .pautan-atas a { background: linear-gradient(#f7d27a, #e0a93a); color: var(--gelap); text-decoration: none; border-radius: 10px; padding: 0.6rem 1.1rem; font-weight: 700; }
        .pautan-atas a:focus-visible { outline: 3px solid #fff; outline-offset: 2px; }
        @media (max-width: 640px) { header { flex-wrap: wrap; } }
        button.halus { background: transparent; border: 2px solid #fff; }
        .ralat { color: #c0262d; font-weight: 600; }
        .mesej { background: #e6f6ea; border: 2px solid #2e9b55; color: #1d6b39; border-radius: 10px; padding: 0.6rem 0.9rem; margin-bottom: 1rem; }
        .statistik { display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 0.75rem; }
        .statistik div { background: #fff; border: 2px solid var(--gelap); border-radius: 12px; padding: 0.8rem 1rem; }
        .statistik b { display: block; font-size: 1.7rem; color: var(--marun); }
        .statistik span { color: var(--kelabu); font-size: 0.85rem; }
        table { width: 100%; border-collapse: collapse; background: #fff; border: 2px solid var(--gelap); border-radius: 12px; overflow: hidden; }
        th, td { text-align: left; padding: 0.55rem 0.7rem; border-bottom: 1px solid #efe2c4; font-size: 0.92rem; vertical-align: top; }
        th { background: #f6e9cc; font-size: 0.8rem; text-transform: uppercase; letter-spacing: 0.04em; color: var(--kelabu); }
        .ayat { font-size: 1rem; line-height: 1.5; margin: 0.3rem 0 0.7rem; }
        .cubaan { margin-bottom: 0.9rem; }
        .cubaan .meta { color: var(--kelabu); font-size: 0.85rem; }
        .huruf { display: inline-grid; place-items: center; width: 1.7rem; height: 1.7rem; border-radius: 50%; background: var(--marun); color: #fff; font-weight: 700; margin-right: 0.4rem; }
        .borang { display: grid; grid-template-columns: 110px 1fr auto; gap: 0.6rem; align-items: start; }
        .lencana { display: inline-block; padding: 0.1rem 0.55rem; border-radius: 999px; font-size: 0.78rem; font-weight: 700; }
        .betul { background: #dff3e5; color: #1d6b39; } .hampir { background: #fff1cc; color: #8a5a00; } .salah { background: #fde0e0; color: #a3222a; }
        .kosong { color: var(--kelabu); font-style: italic; }
        .gulung { overflow-x: auto; }
        .baris-manuskrip td { background: #fffbea; }
        .baris-manuskrip summary { cursor: pointer; font-weight: 600; color: var(--marun); }
        .baris-manuskrip p { text-indent: 2em; line-height: 1.7; text-align: justify; margin: 0.5rem 0 0; }
        .peta td.p { text-align: center; font-weight: 700; }
        .p-hijau { background: #dff3e5; color: #1d6b39; } .p-jingga { background: #fff1cc; color: #8a5a00; } .p-merah { background: #fde0e0; color: #a3222a; } .p-kelabu { background: #f3ece0; color: #a08f7c; }
        .tab-game { display: flex; gap: 0.5rem; flex-wrap: wrap; margin-top: 1rem; }
        .tab-game a { color: var(--marun); font-weight: 700; }
        a.butang { display: inline-block; background: var(--gelap); color: #fff; text-decoration: none; border-radius: 10px; padding: 0.5rem 1rem; font-weight: 700; }
        .slot-ayat { margin: 0.25rem 0; } .slot-ayat .huruf { width: 1.5rem; height: 1.5rem; font-size: 0.75rem; }
        .diberi { color: var(--kelabu); }
        .tapis { display: flex; gap: 0.5rem; align-items: center; flex-wrap: wrap; margin-bottom: 0.7rem; }
        .tapis select, .borang-murid input { padding: 0.45rem 0.6rem; border: 2px solid #e2c48a; border-radius: 10px; font: inherit; }
        .borang-murid { display: grid; gap: 0.6rem; grid-template-columns: 200px 1fr; }
        .borang-murid textarea { min-height: 8rem; }
        .senarai-murid { display: flex; flex-wrap: wrap; gap: 0.4rem; margin-top: 0.8rem; }
        .senarai-murid form { display: inline-flex; align-items: center; gap: 0.3rem; background: #eef1f7; border-radius: 999px; padding: 0.15rem 0.2rem 0.15rem 0.7rem; font-size: 0.85rem; }
        .senarai-murid button { background: transparent; color: #a3222a; padding: 0.1rem 0.45rem; font-size: 0.85rem; }
        .belum { color: var(--kelabu); }
        @media (max-width: 640px) { .borang { grid-template-columns: 1fr; } }
    </style>
</head>
<body>
<header>
    <h1>KEMBARA · <span>Semakan Guru</span></h1>
    <nav class="pautan-atas" aria-label="Kembali ke permainan">
        <a href="/">← Kembali ke Permainan</a>
    @if ($keadaan === 'papan')
        <form method="post" action="/guru/keluar">@csrf<button class="halus">Log keluar</button></form>
    @endif
    </nav>
</header>
<main>
@if ($keadaan === 'tutup')
    <div class="kotak masuk">
        <h2>Halaman guru belum diaktifkan</h2>
        <p>Tetapkan pembolehubah <code>GURU_PIN</code> dalam <code>.env</code> (atau Environment di Render), kemudian muat semula halaman ini.</p>
    </div>
@elseif ($keadaan === 'masuk')
    <form class="kotak masuk" method="post" action="/guru/masuk">
        @csrf
        <h2>Masukkan PIN guru</h2>
        <p><input type="password" name="pin" autocomplete="current-password" autofocus required></p>
        @error('pin')<p class="ralat">{{ $message }}</p>@enderror
        <button>Masuk</button>
    </form>
@else
    @if (session('mesej'))<div class="mesej">{{ session('mesej') }}</div>@endif

    <div class="statistik">
        <div><b>{{ $jumlah['pemain'] }}</b><span>Pemain</span></div>
        <div><b>{{ $jumlah['sijil'] }}</b><span>Dapat sijil</span></div>
        <div><b>{{ $jumlah['cubaan'] }}</b><span>Ayat dihantar</span></div>
        <div><b>{{ $jumlah['perlu'] }}</b><span>Perlu semakan guru</span></div>
    </div>

    <h2 id="rekod">Rekod murid: Game 1 &amp; Game 2</h2>
    <form class="tapis" method="get" action="/guru#rekod">
        <label>Kelas
            <select name="kelas" onchange="this.form.submit()">
                <option value="">Semua (termasuk tidak berdaftar)</option>
                @foreach ($senaraiKelas as $k)<option value="{{ $k }}" @selected($kelasDipilih === $k)>{{ $k }}</option>@endforeach
            </select>
        </label>
        <span class="meta">{{ $gabungan->where('status', 'Belum bermain')->count() }} belum bermain · {{ $gabungan->where('status', 'Sedang bermain')->count() }} sedang bermain · {{ $gabungan->where('status', 'Selesai')->count() }} selesai</span>
    </form>
    <div class="gulung"><table>
        <tr><th>Nama</th><th>Kelas</th><th>Game 1 · Pengembaraan 3D</th><th>Game 2 · Arena</th><th>Game 2 · Pulihkan</th><th>Status</th><th>Aktiviti terakhir</th></tr>
        @forelse ($gabungan as $m)
            <tr>
                <td>{{ $m['nama'] }} @unless ($m['berdaftar'])<span class="lencana hampir" title="Murid tidak memilih nama dari senarai guru">tidak berdaftar</span>@endunless @if ($m['menunggu'])<span class="lencana hampir">{{ $m['menunggu'] }} menunggu</span>@endif</td>
                <td>{{ $m['kelas'] ?? '—' }}</td>
                <td>@if ($m['g1_main']){{ $m['g1_markah'] !== null ? $m['g1_markah'].'%' : '—' }} · {{ $m['g1_misi'] }}/{{ $misi->count() }} khazanah{{ $m['g1_sijil'] ? ' · sijil' : '' }}@else<span class="belum">Belum</span>@endif</td>
                <td>@if ($m['arena'] !== null){{ $m['arena'] }}% ({{ $m['arena_tahap'] }}/3 tahap)@else<span class="belum">Belum</span>@endif</td>
                <td>@if ($m['pulih'] !== null){{ $m['pulih'] }}% ({{ $m['pulih_tahap'] }}/3 tahap)@else<span class="belum">Belum</span>@endif</td>
                <td><span class="lencana {{ $m['status'] === 'Selesai' ? 'betul' : ($m['status'] === 'Belum bermain' ? 'salah' : 'hampir') }}">{{ $m['status'] }}</span></td>
                <td>{{ $m['akhir'] ? \Illuminate\Support\Carbon::parse($m['akhir'])->format('d/m/Y H:i') : '—' }}</td>
            </tr>
        @empty
            <tr><td colspan="7" class="kosong">Belum ada murid. Tambah senarai nama di bahagian "Senarai murid" di bawah.</td></tr>
        @endforelse
    </table></div>
    <p class="meta">Game 1: markah semakan akhir dan bilangan khazanah. Game 2: purata skor terbaik setiap tahap. Status Selesai = sijil Game 1 dan enam tahap Game 2.</p>

    <h2 id="murid">Senarai murid</h2>
    <div class="kotak">
        <p class="meta">Tampal nama murid, satu nama setiap baris. Murid akan memilih nama sendiri dari senarai semasa mula bermain, jadi rekod dari komputer atau telefon berlainan dicantum bagi murid yang sama. Murid yang belum bermain tetap muncul dalam rekod.</p>
        <form class="borang-murid" method="post" action="/guru/murid">
            @csrf
            <input name="kelas" maxlength="30" placeholder="Kelas (contoh: 2 Bestari)">
            <textarea name="senarai" required placeholder="Aiman bin Ali&#10;Aisyah binti Omar&#10;Danish&#10;Sofia"></textarea>
            <span></span><div><button>Tambah ke senarai</button></div>
        </form>
        @if ($muridSemua->isNotEmpty())
            <div class="senarai-murid">
                @foreach ($muridSemua as $m)
                    <form method="post" action="/guru/murid/{{ $m->id }}/padam" onsubmit="return confirm('Padam {{ addslashes($m->nama) }} daripada senarai? Rekod permainannya kekal sebagai tidak berdaftar.')">
                        @csrf
                        {{ $m->nama }}@if ($m->kelas) <span class="meta">({{ $m->kelas }})</span>@endif
                        <button title="Padam">✕</button>
                    </form>
                @endforeach
            </div>
        @endif
    </div>

    <div class="tab-game">Lompat ke: <a href="#semak">Game 1 · Pengembaraan 3D</a> · <a href="#game2">Game 2 · Arena Susun Ayat &amp; Pulihkan Manuskrip</a></div>

    <h2 id="semak">Game 1 · Ayat perlu disemak ({{ $perluSemak->count() }})</h2>
    <p class="meta">Penilai automatik tidak pasti tentang ayat ini (tiada penanda fungsi dan tiada kata tema), jadi tiada markah diberi. Sila beri markah 0–100.</p>
    @forelse ($perluSemak as $c)
        @php $m = $misi[$c->urutan] ?? null; @endphp
        <div class="kotak cubaan">
            <div class="meta">
                <span class="huruf">{{ $m['huruf'] ?? '?' }}</span>
                <b>{{ $c->player?->nama }}</b> · tema {{ $c->player?->tema }} · misi {{ $m['fungsi'] ?? '' }} · {{ $c->created_at?->format('d/m/Y H:i') }}
            </div>
            <p class="ayat">“{{ $c->ayat }}”</p>
            <form class="borang" method="post" action="/guru/cubaan/{{ $c->id }}">
                @csrf
                <input type="number" name="markah" min="0" max="100" placeholder="Markah" required>
                <textarea name="ulasan" maxlength="500" placeholder="Ulasan untuk murid (pilihan)"></textarea>
                <button>Simpan</button>
            </form>
        </div>
    @empty
        <p class="kosong">Tiada ayat menunggu semakan.</p>
    @endforelse

    @if ($sudahSemak->isNotEmpty())
        <h2>Semakan terkini</h2>
        <div class="gulung"><table>
            <tr><th>Pemain</th><th>Misi</th><th>Ayat</th><th>Markah</th><th>Ulasan</th></tr>
            @foreach ($sudahSemak as $c)
                <tr>
                    <td>{{ $c->player?->nama }}</td>
                    <td>{{ $misi[$c->urutan]['huruf'] ?? '?' }}</td>
                    <td>{{ $c->ayat }}</td>
                    <td><span class="lencana {{ $c->status }}">{{ $c->markah }}</span></td>
                    <td>{{ $c->ulasan_guru }}</td>
                </tr>
            @endforeach
        </table></div>
    @endif

    <h2>Game 1 · Kemajuan pemain</h2>
    <div class="gulung"><table>
        <tr><th>Nama</th><th>Watak</th><th>Tema</th><th>Isi (ID)</th><th>Misi</th><th>Markah komponen</th><th>Syiling</th><th>Markah akhir</th><th>Sijil</th><th>Dikemas kini</th></tr>
        @forelse ($pemain as $p)
            <tr>
                <td>{{ $p['nama'] }}</td>
                <td>{{ ucfirst($p['watak']) }}</td>
                <td>{{ $p['tema'] }}</td>
                <td>{{ $p['isi'] ?? '—' }}</td>
                <td>{{ $p['selesai'] }}/{{ $misi->count() }}</td>
                <td title="Cubaan pertama betul / markah akhir (1 markah setiap komponen)">{{ $p['isi'] ? ($p['markah_pertama'].' → '.($p['markah_isi'] ?? '…').'/6') : '—' }}</td>
                <td>{{ $p['syiling'] }}</td>
                <td>{{ $p['markah_akhir'] ?? '—' }}</td>
                <td>{{ $p['sijil'] ? 'Ya' : '—' }}</td>
                <td>{{ $p['dikemas']?->format('d/m/Y H:i') }}</td>
            </tr>
            @if ($p['manuskrip'])
                <tr class="baris-manuskrip"><td colspan="10"><details><summary>Manuskrip {{ $p['nama'] }} (untuk semakan bersama)</summary><p>{{ $p['manuskrip'] }}</p></details></td></tr>
            @endif
        @empty
            <tr><td colspan="10" class="kosong">Belum ada pemain.</td></tr>
        @endforelse
    </table></div>

    {{-- ============ GAME 2 ============ --}}
    @php
        $g2 = $game2;
        $warna = fn ($v) => $v === null ? 'p-kelabu' : ($v >= 80 ? 'p-hijau' : ($v >= 50 ? 'p-jingga' : 'p-merah'));
        $namaKod = ['KE' => 'Kenal pasti isi', 'M' => 'Mengapa', 'B' => 'Bagaimana', 'A1' => 'Apa contoh', 'R' => 'Reaksi/kesan', 'A2' => 'Akhiri dengan penegasan'];
    @endphp
    <h2 id="game2">Game 2 · Arena Susun Ayat &amp; Misi Pulihkan Manuskrip</h2>
    <div class="statistik">
        <div><b>{{ $g2['jumlah']['murid'] }}</b><span>Murid sudah bermain</span></div>
        <div><b>{{ $g2['jumlah']['rekod'] }}</b><span>Tahap diselesaikan</span></div>
        <div><b>{{ $g2['jumlah']['purata'] !== null ? $g2['jumlah']['purata'].'%' : '—' }}</b><span>Purata skor akhir</span></div>
        <div><b>{{ $g2['jumlah']['lemah'] ?? '—' }}</b><span>Komponen paling lemah{{ $g2['jumlah']['lemah'] ? ' ('.$namaKod[$g2['jumlah']['lemah']].')' : '' }}</span></div>
        <div><b>{{ $g2['jumlah']['menunggu'] }}</b><span>Menunggu pengesahan</span></div>
    </div>
    <p><a class="butang" href="/guru/manuskrip.csv">Eksport Excel/CSV</a></p>

    <h3>Rekod dan peta penguasaan murid</h3>
    <p class="meta">Peratus ialah purata skor terbaik setiap tahap. Peta penguasaan dikira daripada percubaan pertama: hijau ≥80%, jingga 50–79%, merah &lt;50%, kelabu belum ada bukti. A1 = Apa/contoh, A2 = penegasan. Kategori dalaman ini bukan TP rasmi PBD.</p>
    <div class="gulung"><table class="peta">
        <tr><th>Nama</th><th>Arena</th><th>Pulihkan</th><th>Status</th>@foreach ($g2['kod'] as $h)<th>{{ $h }}</th>@endforeach<th>Dikemas kini</th></tr>
        @forelse ($g2['murid'] as $m)
            <tr>
                <td>{{ $m['nama'] }} @if ($m['menunggu'])<span class="lencana hampir">{{ $m['menunggu'] }} menunggu</span>@endif</td>
                <td>{{ $m['arena'] !== null ? $m['arena'].'% ('.$m['arena_tahap'].'/3)' : '—' }}</td>
                <td>{{ $m['pulih'] !== null ? $m['pulih'].'% ('.$m['pulih_tahap'].'/3)' : '—' }}</td>
                <td>{{ $m['status'] }}</td>
                @foreach ($g2['kod'] as $h)<td class="p {{ $warna($m['peta'][$h]) }}">{{ $m['peta'][$h] ?? '—' }}</td>@endforeach
                <td>{{ $m['dikemas']?->format('d/m/Y H:i') }}</td>
            </tr>
        @empty
            <tr><td colspan="11" class="kosong">Belum ada murid bermain game kedua.</td></tr>
        @endforelse
    </table></div>

    <h3>Jawapan menunggu pengesahan guru ({{ $g2['menunggu']->count() }})</h3>
    <p class="meta">Ayat yang sistem tidak pasti dan perenggan Tahap 3 yang dihantar. Skor ayat menunggu belum dikira; masukkan skor akhir dan sahkan.</p>
    @forelse ($g2['menunggu'] as $k)
        <div class="kotak cubaan">
            <div class="meta"><b>{{ $k->nama }}</b> · {{ $k->permainan === 'arena' ? 'Arena Susun Ayat' : 'Pulihkan Manuskrip' }} Tahap {{ $k->tahap }} · skor sistem {{ $k->skor_akhir }}/{{ $k->maks }} (pertama {{ $k->skor_pertama }}) · {{ $k->bantuan }} bantuan · {{ $k->created_at?->format('d/m/Y H:i') }}</div>
            @foreach (($k->jawapan['set'] ?? []) as $set)
                <p><b>{{ $set['tajuk'] ?? '' }}</b>@if (! empty($set['isi'])) — isi: {{ $set['isi'] }}@endif</p>
                @foreach (($set['ayat'] ?? []) as $a)
                    <div class="slot-ayat {{ ! empty($a['diberi']) ? 'diberi' : '' }}">
                        <span class="huruf">{{ $a['huruf'] ?? '?' }}</span>{{ $a['teks'] ?? '' }}
                        @if (empty($a['diberi']))<span class="lencana {{ ($a['status'] ?? '') === 'tepat' ? 'betul' : (($a['status'] ?? '') === 'salah' ? 'salah' : 'hampir') }}">{{ $a['status'] ?? '' }}{{ isset($a['jumlah']) && $a['jumlah'] !== null ? ' '.$a['jumlah'].'/4' : '' }}</span>@endif
                    </div>
                @endforeach
            @endforeach
            <form class="borang" method="post" action="/guru/manuskrip/{{ $k->id }}" style="margin-top:.7rem">
                @csrf
                <input type="number" name="skor_akhir" min="0" max="{{ $k->maks }}" value="{{ $k->skor_akhir }}" required title="Skor akhir / {{ $k->maks }}">
                <textarea name="ulasan" maxlength="500" placeholder="Ulasan untuk murid (pilihan)"></textarea>
                <button>Sahkan</button>
            </form>
        </div>
    @empty
        <p class="kosong">Tiada jawapan menunggu.</p>
    @endforelse
@endif
</main>
</body>
</html>
