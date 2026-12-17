<!DOCTYPE html>
<html lang="ms">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <meta name="description" content="KEMBARA: Misteri Enam Khazanah — permainan pengembaraan 3D membina ayat untuk murid Tingkatan 1 hingga 3.">
    <meta name="theme-color" content="#781F2D">
    @include('pwa')
    @fonts
    <title>KEMBARA: Misteri Enam Khazanah</title>
    @include('muat')
    @vite(['resources/css/app.css', 'resources/js/app.js'])
    <script src="/js/lagu.js?v=4" defer></script>
    <script src="/js/talian.js?v=5" defer></script>
</head>
<body>
    <div id="latar" aria-hidden="true"></div>
    <canvas id="kanvas"></canvas>

    <div id="memuat">
        <div class="logo-kecil">Misteri Enam Khazanah</div>
        <h1>KEMBARA</h1>
        <div class="pemuat"></div>
        <p id="memuat-teks" role="status"></p>
        <button id="memuat-ulang" type="button" hidden>Muat Semula</button>
    </div>

    <div id="hud" hidden></div>
    <div id="skrin" class="skrin" hidden></div>

    <div id="kawalan" hidden>
        <div id="joystick"><i></i></div>
        <div class="butang-aksi">
            <button data-b="lari">Lari</button>
            <button data-b="lompat">Lompat</button>
            <button data-b="interaksi" class="utama">Interaksi</button>
        </div>
    </div>

    <div id="modal" hidden></div>

    <noscript>Permainan ini memerlukan JavaScript.</noscript>
</body>
</html>
