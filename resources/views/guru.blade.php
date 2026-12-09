<!DOCTYPE html>
<html lang="ms">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="robots" content="noindex">
    <title>Semakan Guru · KEMBARA</title>
    <style>
        :root { --marun: #8f1c36; --emas: #f3c35a; --gelap: #1d2a44; --kelabu: #5b6478; --latar: #f6f1e7; }
        * { box-sizing: border-box; }
        body { margin: 0; font-family: system-ui, -apple-system, 'Segoe UI', sans-serif; background: var(--latar); color: var(--gelap); }
        header { background: linear-gradient(180deg, #9a2440, #6e1428); color: #fff; padding: 1rem 1.5rem; display: flex; align-items: center; justify-content: space-between; gap: 1rem; border-bottom: 4px solid var(--emas); }
        header h1 { margin: 0; font-size: 1.3rem; letter-spacing: 0.04em; }
        header h1 span { color: var(--emas); }
        main { max-width: 1100px; margin: 0 auto; padding: 1.5rem; }
        h2 { font-size: 1.1rem; margin: 2rem 0 0.75rem; }
        .kotak { background: #fff; border: 2px solid var(--gelap); border-radius: 14px; padding: 1.25rem; box-shadow: 0 4px 0 rgb(29 42 68 / 0.15); }
        .masuk { max-width: 380px; margin: 4rem auto; text-align: center; }
        input, textarea, button { font: inherit; }
        input[type=password], input[type=number], textarea { width: 100%; padding: 0.55rem 0.7rem; border: 2px solid #c9cfdb; border-radius: 10px; }
        textarea { min-height: 2.6rem; resize: vertical; }
        button { background: var(--marun); color: #fff; border: 0; border-radius: 10px; padding: 0.55rem 1.1rem; font-weight: 700; cursor: pointer; }
        button.halus { background: transparent; border: 2px solid #fff; }
        .ralat { color: #c0262d; font-weight: 600; }
        .mesej { background: #e6f6ea; border: 2px solid #2e9b55; color: #1d6b39; border-radius: 10px; padding: 0.6rem 0.9rem; margin-bottom: 1rem; }
        .statistik { display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 0.75rem; }
        .statistik div { background: #fff; border: 2px solid var(--gelap); border-radius: 12px; padding: 0.8rem 1rem; }
        .statistik b { display: block; font-size: 1.7rem; color: var(--marun); }
        .statistik span { color: var(--kelabu); font-size: 0.85rem; }
        table { width: 100%; border-collapse: collapse; background: #fff; border: 2px solid var(--gelap); border-radius: 12px; overflow: hidden; }
        th, td { text-align: left; padding: 0.55rem 0.7rem; border-bottom: 1px solid #e3e6ee; font-size: 0.92rem; vertical-align: top; }
        th { background: #eef1f7; font-size: 0.8rem; text-transform: uppercase; letter-spacing: 0.04em; color: var(--kelabu); }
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
        @media (max-width: 640px) { .borang { grid-template-columns: 1fr; } }
    </style>
</head>
<body>
<header>
    <h1>KEMBARA · <span>Semakan Guru</span></h1>
    @if ($keadaan === 'papan')
        <form method="post" action="/guru/keluar">@csrf<button class="halus">Log keluar</button></form>
    @endif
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

    <h2 id="semak">Ayat perlu disemak ({{ $perluSemak->count() }})</h2>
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

    <h2>Kemajuan pemain</h2>
    <div class="gulung"><table>
        <tr><th>Nama</th><th>Watak</th><th>Tema</th><th>Misi</th><th>Syiling</th><th>Markah akhir</th><th>Sijil</th><th>Dikemas kini</th></tr>
        @forelse ($pemain as $p)
            <tr>
                <td>{{ $p['nama'] }}</td>
                <td>{{ ucfirst($p['watak']) }}</td>
                <td>{{ $p['tema'] }}</td>
                <td>{{ $p['selesai'] }}/{{ $misi->count() }}</td>
                <td>{{ $p['syiling'] }}</td>
                <td>{{ $p['markah_akhir'] ?? '—' }}</td>
                <td>{{ $p['sijil'] ? 'Ya' : '—' }}</td>
                <td>{{ $p['dikemas']?->format('d/m/Y H:i') }}</td>
            </tr>
            @if ($p['manuskrip'])
                <tr class="baris-manuskrip"><td colspan="8"><details><summary>Manuskrip {{ $p['nama'] }} (untuk semakan bersama)</summary><p>{{ $p['manuskrip'] }}</p></details></td></tr>
            @endif
        @empty
            <tr><td colspan="8" class="kosong">Belum ada pemain.</td></tr>
        @endforelse
    </table></div>
@endif
</main>
</body>
</html>
