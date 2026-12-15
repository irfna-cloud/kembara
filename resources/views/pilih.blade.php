<!DOCTYPE html>
<html lang="ms">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="description" content="KEMBARA: dua permainan membina perenggan untuk murid Tingkatan 1 hingga 3.">
    <meta name="theme-color" content="#781F2D">
    @include('pwa')
    @fonts
    <title>KEMBARA · Pilih Permainan</title>
    @vite(['resources/css/manuskrip.css'])
    <script src="/js/lagu.js?v=3" defer></script>
    <script src="/js/talian.js?v=4" defer></script>
    <script src="/js/pasang.js?v=1" defer></script>
</head>
<body class="halaman-pilih">
    <main class="pilih">
        <header>
            <p class="kecil">Kemahiran menulis perenggan · Tingkatan 1–3</p>
            <h1>KEMBARA</h1>
            <div class="hiasan" aria-hidden="true"><i></i><span>◆</span><i></i></div>
            <p class="reben-pilih">Mengembara Mencari Isi, Menjana Karangan Berkualiti</p>
            <ol class="formula-kembara" aria-label="Formula KEMBARA">
                <li><b>KE</b><span>Kenal pasti isi</span></li>
                <li><b>M</b><span>Mengapa</span></li>
                <li><b>B</b><span>Bagaimana</span></li>
                <li><b>A</b><span>Apa contoh</span></li>
                <li><b>R</b><span>Reaksi / kesan</span></li>
                <li><b>A</b><span>Akhiri dengan penegasan</span></li>
            </ol>
        </header>
        <a class="kad-panduan" href="/panduan">
            <span class="buku" aria-hidden="true">📖</span>
            <span class="teks"><b>Buku Panduan Cara Bermain</b><small>Baru pertama kali? Baca panduan bergambar untuk murid dan guru sebelum bermain.</small></span>
            <em>Buka panduan →</em>
        </a>
        <div class="kad-pasang" id="kad-pasang" hidden>
            <img src="/images/ikon/ikon-192.png" alt="" width="52" height="52">
            <span class="teks"><b>Pasang aplikasi KEMBARA</b><small id="pasang-cara" role="status">Buka terus dari skrin utama peranti, walaupun tanpa internet.</small></span>
            <button type="button" id="pasang-butang">Pasang</button>
        </div>
        <div class="kad-game">
            <a class="game" href="/pengembaraan" style="--gambar: url('/images/latar-kampung.jpg')">
                <span class="nombor">Permainan 1</span>
                <b>Misteri Enam Khazanah</b>
                <span>Pengembaraan 3D. Jelajah enam lokasi, buka peti dan bina ayat KEMBARA untuk memulihkan khazanah istana.</span>
                <em>Main sekarang →</em>
            </a>
            <a class="game" href="/manuskrip" style="--gambar: url('/images/lokasi/singgahsana.jpg')">
                <span class="nombor">Permainan 2</span>
                <b>Balai Bahasa &amp; Istana Manuskrip</b>
                <span>Arena Susun Ayat dan Misi Pulihkan Manuskrip. Enam tahap, pemasa dan Pasport KEMBARA.</span>
                <em>Main sekarang →</em>
            </a>
        </div>
        <footer><a class="pautan-guru" href="/guru">Halaman guru</a></footer>
    </main>
</body>
</html>
