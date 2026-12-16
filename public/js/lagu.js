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
        var asal = { audio: true, muzik: true, volum: 0.6, volLagu: 0.4 };
        try { return Object.assign(asal, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { return asal; }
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
        if (!panel) return;
        butang.setAttribute('aria-expanded', panel.hidden ? 'false' : 'true');
        butang.setAttribute('aria-label', 'Tetapan bunyi');
        butang.title = 'Tetapan bunyi: lagu dan bunyi tekan';
        kemasPanel();
        butang.firstChild.textContent = on ? '🔊' : '🔇';
    }

    var actx = null, gainLagu = null;
    function konteks() {
        if (!actx) { try { actx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { actx = null; } }
        if (actx && actx.state === 'suspended') actx.resume();
        return actx;
    }
    // dipanggil semasa sentuhan pengguna: sambung lagu ke Web Audio supaya kelantangan berfungsi di semua peranti
    function sambungGain() {
        if (gainLagu || !konteks()) return;
        try {
            var src = actx.createMediaElementSource(lagu);
            gainLagu = actx.createGain();
            src.connect(gainLagu);
            gainLagu.connect(actx.destination);
            lagu.volume = 1;
        } catch (e) { gainLagu = null; }
        aturVolum();
    }
    // iPad menggantung bunyi apabila tab disembunyikan: sambung semula pada sentuhan seterusnya
    ['pointerdown', 'touchend', 'keydown'].forEach(function (ev) {
        window.addEventListener(ev, function () { if (actx && actx.state === 'suspended') actx.resume(); }, true);
    });
    function aturVolum() {
        var v = Math.max(0, Math.min(1, Number(tetapan().volLagu)));
        if (gainLagu) gainLagu.gain.value = v;
        else lagu.volume = v;
    }

    function main() {
        aturVolum();
        if (!hidup()) { lagu.pause(); lukis(); return; }
        var p = lagu.play();
        if (p && p.catch) p.catch(function () { /* pelayar menyekat autoplay: tunggu sentuhan pertama */ });
    }

    // Pelayar hanya membenarkan bunyi selepas pengguna menyentuh/menekan halaman
    function buka() {
        sambungGain();
        if (hidup() && lagu.paused) main();
        if (!lagu.paused) ['pointerdown', 'keydown', 'touchend'].forEach(function (e) { window.removeEventListener(e, buka, true); });
    }
    ['pointerdown', 'keydown', 'touchend'].forEach(function (e) { window.addEventListener(e, buka, true); });

    // ---------------------------------------------------------------- panel bunyi
    var panel = document.createElement('div');
    panel.className = 'bunyi-panel';
    panel.hidden = true;
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', 'Tetapan bunyi');
    panel.innerHTML = '<div class="bp-kepala"><b>Bunyi</b><button type="button" class="bp-tutup" aria-label="Tutup">✕</button></div>'
        + '<div class="bp-baris"><button type="button" class="bp-suis" data-s="muzik"></button><span>Lagu</span><output data-o="volLagu"></output></div>'
        + '<input type="range" min="0" max="1" step="0.05" data-v="volLagu" aria-label="Kelantangan lagu">'
        + '<div class="bp-baris"><button type="button" class="bp-suis" data-s="audio"></button><span>Bunyi tekan &amp; kesan</span><output data-o="volum"></output></div>'
        + '<input type="range" min="0" max="1" step="0.05" data-v="volum" aria-label="Kelantangan bunyi tekan">'
        + '<p class="bp-nota">Kiri: perlahan · Kanan: kuat</p>';

    function kemasPanel() {
        var t = tetapan();
        ['muzik', 'audio'].forEach(function (k) {
            var b = panel.querySelector('[data-s="' + k + '"]'), on = t[k] !== false;
            b.textContent = on ? (k === 'muzik' ? '🔊' : '🔔') : (k === 'muzik' ? '🔇' : '🔕');
            b.classList.toggle('mati', !on);
            b.setAttribute('aria-pressed', on ? 'true' : 'false');
            b.setAttribute('aria-label', (k === 'muzik' ? 'Lagu ' : 'Bunyi tekan ') + (on ? 'hidup' : 'senyap'));
        });
        ['volLagu', 'volum'].forEach(function (k) {
            var v = Number(t[k]), inp = panel.querySelector('[data-v="' + k + '"]');
            if (document.activeElement !== inp) inp.value = v;
            inp.style.setProperty('--isi', Math.round(v * 100) + '%');
            panel.querySelector('[data-o="' + k + '"]').textContent = Math.round(v * 100) + '%';
        });
    }
    function maklum(t) {
        window.dispatchEvent(new CustomEvent('kembara:tetapan', { detail: t }));
        window.dispatchEvent(new CustomEvent('kembara:lagu', { detail: { hidup: t.muzik } }));
    }
    function bukaPanel(buka) {
        panel.hidden = !buka;
        lukis();
    }

    butang.addEventListener('click', function (e) {
        e.stopPropagation();
        sambungGain();
        bukaPanel(panel.hidden);
    });
    panel.addEventListener('click', function (e) {
        e.stopPropagation();
        if (e.target.closest('.bp-tutup')) return bukaPanel(false);
        var s = e.target.closest('[data-s]');
        if (!s) return;
        var t = tetapan(), k = s.getAttribute('data-s');
        t[k] = t[k] === false;
        simpan(t);
        if (k === 'muzik') main();
        lukis();
        maklum(t);
    });
    var lepasTik = 0;
    panel.addEventListener('input', function (e) {
        var k = e.target.getAttribute('data-v');
        if (!k) return;
        var t = tetapan();
        t[k] = parseFloat(e.target.value);
        if (k === 'volLagu' && t.volLagu > 0 && t.muzik === false) { t.muzik = true; }
        if (k === 'volum' && t.volum > 0 && t.audio === false) { t.audio = true; }
        simpan(t);
        if (k === 'volLagu') main(); else if (Date.now() - lepasTik > 120) { lepasTik = Date.now(); tik(); }
        lukis();
        maklum(t);
    });
    document.addEventListener('click', function (e) { if (!panel.hidden && !panel.contains(e.target) && e.target !== butang) bukaPanel(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !panel.hidden) { bukaPanel(false); butang.focus(); } });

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
        + '.bunyi-panel{position:fixed;right:54px;top:50%;transform:translateY(-50%);z-index:2147483001;width:min(250px,calc(100vw - 70px));background:#fdf6e3;color:#3d1220;border:3px solid #d4af37;border-radius:16px;padding:.75rem .9rem .6rem;box-shadow:0 14px 34px rgb(0 0 0/.45);font:600 14px/1.3 Fredoka,system-ui,sans-serif}'
        + '.bunyi-panel[hidden]{display:none}'
        + '.bp-kepala{display:flex;justify-content:space-between;align-items:center;margin-bottom:.35rem}.bp-kepala b{font-size:16px;color:#7a1f2b}'
        + '.bp-tutup{border:0;background:none;font-size:16px;cursor:pointer;color:#7a1f2b;padding:.2rem .35rem}'
        + '.bp-baris{display:flex;align-items:center;gap:.5rem;margin-top:.45rem}.bp-baris span{flex:1}.bp-baris output{font-variant-numeric:tabular-nums;color:#7a1f2b;min-width:3ch;text-align:right}'
        + '.bp-suis{width:34px;height:34px;border-radius:10px;border:2px solid #3d1220;background:linear-gradient(#f7d27a,#e0a93a);cursor:pointer;font-size:17px;line-height:1;padding:0;touch-action:manipulation}.bp-suis.mati{background:#e9dcc0;opacity:.85}'
        + '.bunyi-panel input[type=range]{--isi:50%;-webkit-appearance:none;appearance:none;width:100%;height:10px;margin:.55rem 0 .25rem;border-radius:999px;background:linear-gradient(90deg,#b8862b var(--isi),#e9dcc0 var(--isi));outline:none;cursor:pointer;touch-action:none}'
        + '.bunyi-panel input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:26px;height:26px;border-radius:50%;background:#7a1f2b;border:3px solid #fdf6e3;box-shadow:0 1px 4px rgb(0 0 0/.4)}'
        + '.bunyi-panel input[type=range]::-moz-range-thumb{width:22px;height:22px;border-radius:50%;background:#7a1f2b;border:3px solid #fdf6e3}'
        + '.bunyi-panel input[type=range]:focus-visible{box-shadow:0 0 0 3px #7a1f2b55}'
        + '.bp-nota{margin:.3rem 0 0;font-size:11px;font-weight:500;opacity:.7;text-align:center}'
        + '@media (max-width:900px){.lagu-butang{width:36px;height:42px;font-size:18px}.bunyi-panel{right:44px}}'
        + '@media print{.lagu-butang,.bunyi-panel{display:none}}';
    document.head.appendChild(gaya);

    function pasang() {
        document.body.appendChild(butang);
        document.body.appendChild(panel);
        lukis();
        main();
    }
    if (document.body) pasang(); else document.addEventListener('DOMContentLoaded', pasang);

    // ---------------------------------------------------------------- bunyi tekan
    // Bunyi "tik" lembut setiap kali butang, pautan atau kad ditekan (ikut tetapan Bunyi).
    // Dijana dengan Web Audio: tiada fail audio, berfungsi offline.
    var KLIK = 'button:not(.lagu-butang), a[href], summary, select, [role="button"], input[type="checkbox"], input[type="radio"], .kad, .tahap, .ruang, .cip, .watak, .kad-watak';
    function tik() {
        var t = tetapan();
        if (t.audio === false) return;
        try {
            if (!konteks()) return;
            var v = typeof t.volum === 'number' ? t.volum : 0.6;
            if (v <= 0) return;
            var mula = actx.currentTime, vol = 0.32 * v;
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
        if (el.closest('#kawalan') || el.closest('.bunyi-panel')) return; // kawalan 3D (lari/lompat/interaksi) ada bunyi sendiri
        tik();
    }, true);

    // dipanggil oleh tetapan permainan apabila Muzik latar / Bunyi ditukar
    window.KembaraLagu = { segerak: function () { main(); lukis(); }, hidup: hidup, tik: tik };
})();
