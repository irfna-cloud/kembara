// Lagu latar KEMBARA: dimainkan di semua halaman, disambung dari kedudukan terakhir
// apabila murid bertukar halaman, dengan butang tepi untuk hidup/senyap.
// Keadaan hidup/mati disimpan dalam tetapan permainan (kembara.tetapan.v1 → muzik).
(function () {
    'use strict';
    if (window.KembaraLagu) return;

    var KEY = 'kembara.tetapan.v1';
    var KEY_MASA = 'kembara.lagu.masa';
    var SRC = '/audio/lagu-kembara.mp3';

    function tetapan() {
        try { return Object.assign({ audio: true, muzik: true, volum: 0.6 }, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { return { audio: true, muzik: true, volum: 0.6 }; }
    }
    function simpan(t) {
        try { localStorage.setItem(KEY, JSON.stringify(t)); } catch (e) { /* storan penuh/peribadi */ }
    }

    var lagu = new Audio(SRC);
    lagu.loop = true;
    lagu.preload = 'auto';
    var mula = parseFloat(sessionStorage.getItem(KEY_MASA) || '0');
    if (mula > 0) {
        lagu.addEventListener('loadedmetadata', function () { if (mula < lagu.duration) lagu.currentTime = mula; }, { once: true });
    }

    var butang = document.createElement('button');
    butang.type = 'button';
    butang.className = 'lagu-butang';
    butang.innerHTML = '<span class="lagu-ikon" aria-hidden="true"></span>';

    function hidup() { return tetapan().muzik !== false; }

    function lukis() {
        var on = hidup();
        butang.classList.toggle('senyap', !on);
        butang.classList.toggle('main', on && !lagu.paused);
        butang.setAttribute('aria-pressed', on ? 'true' : 'false');
        butang.setAttribute('aria-label', on ? 'Senyapkan lagu' : 'Hidupkan lagu');
        butang.title = on ? 'Lagu: hidup (tekan untuk senyap)' : 'Lagu: senyap (tekan untuk hidupkan)';
        butang.firstChild.textContent = on ? '🔊' : '🔇';
    }

    function main() {
        var t = tetapan();
        lagu.volume = Math.max(0, Math.min(1, 0.55 * (t.volum == null ? 0.6 : t.volum)));
        if (!hidup()) { lagu.pause(); lukis(); return; }
        var p = lagu.play();
        if (p && p.catch) p.catch(function () { /* pelayar menyekat autoplay: tunggu sentuhan pertama */ });
    }

    // Pelayar hanya membenarkan bunyi selepas pengguna menyentuh/menekan halaman
    function buka() {
        if (hidup() && lagu.paused) main();
        if (!lagu.paused) ['pointerdown', 'keydown', 'touchend'].forEach(function (e) { window.removeEventListener(e, buka, true); });
    }
    ['pointerdown', 'keydown', 'touchend'].forEach(function (e) { window.addEventListener(e, buka, true); });

    butang.addEventListener('click', function (e) {
        e.stopPropagation();
        var t = tetapan();
        t.muzik = !hidup();
        simpan(t);
        main();
        lukis();
        window.dispatchEvent(new CustomEvent('kembara:lagu', { detail: { hidup: t.muzik } }));
    });

    lagu.addEventListener('play', lukis);
    lagu.addEventListener('pause', lukis);

    // simpan kedudukan lagu supaya halaman seterusnya menyambung, bukan bermula semula
    function simpanMasa() { try { sessionStorage.setItem(KEY_MASA, String(lagu.currentTime || 0)); } catch (e) { /* abaikan */ } }
    setInterval(simpanMasa, 1000);
    window.addEventListener('pagehide', simpanMasa);
    // tab disembunyikan (telefon dikunci / tukar aplikasi): berhenti; sambung bila kembali
    document.addEventListener('visibilitychange', function () {
        if (document.hidden) { simpanMasa(); lagu.pause(); } else if (hidup()) main();
    });

    var gaya = document.createElement('style');
    gaya.textContent = '.lagu-butang{position:fixed;right:0;top:50%;transform:translateY(-50%);z-index:2147483000;width:46px;height:46px;padding:0;border:2px solid #3d1220;border-right:0;border-radius:14px 0 0 14px;background:linear-gradient(#f7d27a,#e0a93a);box-shadow:-2px 3px 0 #3d1220;cursor:pointer;display:grid;place-items:center;font-size:22px;line-height:1;touch-action:manipulation;-webkit-tap-highlight-color:transparent}'
        + '.lagu-butang:hover{filter:brightness(1.06)}.lagu-butang:focus-visible{outline:3px solid #fff;outline-offset:2px}'
        + '.lagu-butang.senyap{background:linear-gradient(#e9dcc0,#c9b48a);opacity:.9}'
        + '.lagu-butang.main .lagu-ikon{animation:lagu-denyut 1.6s ease-in-out infinite}'
        + '@keyframes lagu-denyut{50%{transform:scale(1.12)}}'
        + '@media (prefers-reduced-motion:reduce){.lagu-butang.main .lagu-ikon{animation:none}}'
        + '@media print{.lagu-butang{display:none}}';
    document.head.appendChild(gaya);

    function pasang() {
        document.body.appendChild(butang);
        lukis();
        main();
    }
    if (document.body) pasang(); else document.addEventListener('DOMContentLoaded', pasang);

    // ---------------------------------------------------------------- bunyi tekan
    // Bunyi "tik" lembut setiap kali butang, pautan atau kad ditekan (ikut tetapan Bunyi).
    // Dijana dengan Web Audio: tiada fail audio, berfungsi offline.
    var KLIK = 'button, a[href], summary, select, [role="button"], input[type="checkbox"], input[type="radio"], .kad, .tahap, .ruang, .cip, .watak, .kad-watak';
    var actx = null;
    function tik() {
        var t = tetapan();
        if (t.audio === false) return;
        try {
            if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)();
            if (actx.state === 'suspended') actx.resume();
            var mula = actx.currentTime, vol = 0.18 * (typeof t.volum === 'number' ? t.volum : 0.6);
            [[880, 0], [1320, 0.045]].forEach(function (n) {
                var o = actx.createOscillator(), g = actx.createGain(), w = mula + n[1];
                o.type = 'triangle';
                o.frequency.setValueAtTime(n[0], w);
                g.gain.setValueAtTime(0.0001, w);
                g.gain.exponentialRampToValueAtTime(vol, w + 0.008);
                g.gain.exponentialRampToValueAtTime(0.0001, w + 0.09);
                o.connect(g);
                g.connect(actx.destination);
                o.start(w);
                o.stop(w + 0.12);
            });
        } catch (e) { /* pelayar tanpa Web Audio */ }
    }
    document.addEventListener('click', function (e) {
        var el = e.target && e.target.closest ? e.target.closest(KLIK) : null;
        if (!el || el.disabled || el.getAttribute('aria-disabled') === 'true') return;
        if (el.closest('#kawalan')) return; // kawalan 3D (lari/lompat/interaksi) ada bunyi sendiri
        tik();
    }, true);

    // dipanggil oleh tetapan permainan apabila Muzik latar / Bunyi ditukar
    window.KembaraLagu = { segerak: function () { main(); lukis(); }, hidup: hidup, tik: tik };
})();
