<!DOCTYPE html>
<html lang="ms">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <meta name="description" content="KEMBARA Permainan 2: Arena Susun Ayat dan Misi Pulihkan Manuskrip.">
    <meta name="theme-color" content="#781F2D">
    @include('pwa')
    @fonts
    <title>KEMBARA · Balai Bahasa &amp; Istana Manuskrip</title>
    @include('muat')
    @vite(['resources/css/manuskrip.css', 'resources/js/manuskrip/main.js'])
    <script src="/js/lagu.js?v=4" defer></script>
    <script src="/js/talian.js?v=5" defer></script>
</head>
<body class="halaman-manuskrip">
    <div id="apl" aria-live="polite">
        <div class="memuat"><h1>KEMBARA</h1><p>Membuka Istana Manuskrip…</p><div class="bar"><i></i></div></div>
    </div>
    <div id="modal" hidden></div>
    <div id="segerak" hidden></div>
    <noscript>Permainan ini memerlukan JavaScript.</noscript>
</body>
</html>
