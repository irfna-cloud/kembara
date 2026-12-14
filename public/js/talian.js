/* KEMBARA: mod Online / Offline.
 * - Daftar service worker supaya laman boleh dibuka tanpa internet selepas dibuka sekali secara online.
 * - Tab kecil di tepi kanan (bawah butang lagu) menunjukkan mod semasa; tekan untuk penerangan.
 * - Permainan mendengar peristiwa 'online' pelayar untuk menghantar rekod yang tertunda. */
(function () {
    'use strict';
    var SEDIA = 'kembara.sediaOffline';

    if ('serviceWorker' in navigator && (location.protocol === 'https:' || /^(localhost|127\.0\.0\.1)$/.test(location.hostname))) {
        window.addEventListener('load', function () {
            navigator.serviceWorker.register('/sw.js').then(function (r) {
                if (r.active) r.active.postMessage('versi');
            }).catch(function () {});
        });
        navigator.serviceWorker.addEventListener('message', function (e) {
            if (e.data && e.data.jenis === 'sedia') {
                var pertama = !sedia();
                try { localStorage.setItem(SEDIA, e.data.versi); } catch (x) {}
                kemas();
                if (pertama) tunjuk('✓ KEMBARA sudah disimpan dalam peranti ini. Kini boleh dimainkan offline.', 7);
            }
        });
    }

    var tab, nota, masaNota;
    var sedia = function () { try { return !!localStorage.getItem(SEDIA); } catch (x) { return false; } };
    var online = function () { return navigator.onLine !== false; };

    function tunjuk(teks, saat) {
        if (!nota) return;
        nota.textContent = teks;
        nota.classList.add('buka');
        clearTimeout(masaNota);
        masaNota = setTimeout(function () { nota.classList.remove('buka'); }, (saat || 5) * 1000);
    }

    function kemas() {
        if (!tab) return;
        var on = online();
        tab.classList.toggle('luar', !on);
        tab.querySelector('.talian-teks').textContent = on ? 'Online' : 'Offline';
        tab.querySelector('.talian-sedia').textContent = !sedia() && on ? 'Simpan…' : '';
        tab.classList.toggle('belum', !sedia());
        tab.setAttribute('aria-label', on ? 'Mod online. Tekan untuk penerangan' : 'Mod offline. Tekan untuk penerangan');
        tab.title = on ? 'Mod online' : 'Mod offline';
    }

    function terang() {
        if (online()) {
            tunjuk('Mod ONLINE: jawapan dihantar terus kepada guru. '
                + (sedia() ? 'Permainan ini sudah disimpan dalam peranti dan boleh dimainkan offline.' : 'Permainan sedang disimpan dalam peranti untuk dimainkan offline.'), 7);
        } else if (sedia()) {
            tunjuk('Mod OFFLINE: anda masih boleh bermain. Jawapan disimpan dalam peranti dan dihantar automatik apabila internet kembali.', 8);
        } else {
            tunjuk('Mod OFFLINE: peranti ini belum siap menyimpan KEMBARA, jadi sebahagian permainan mungkin tidak dapat dibuka. Sambung internet, buka KEMBARA dan tunggu sehingga mesej "Kini boleh dimainkan offline" muncul.', 10);
        }
    }

    function pasang() {
        var gaya = document.createElement('style');
        gaya.textContent = '.talian-tab{position:fixed;right:0;top:calc(50% + 30px);z-index:2147483000;width:46px;padding:5px 0 4px;border:2px solid #3d1220;border-right:0;border-radius:10px 0 0 10px;background:#fff7e6;box-shadow:-2px 3px 0 #3d1220;cursor:pointer;display:grid;justify-items:center;gap:1px;font:700 9.5px/1.1 Fredoka,system-ui,sans-serif;color:#3d1220;touch-action:manipulation;-webkit-tap-highlight-color:transparent}'
            + '.talian-tab .talian-titik{width:10px;height:10px;border-radius:50%;background:#2e9e4f;box-shadow:0 0 0 2px #c9ecd3}'
            + '.talian-tab.luar{background:#fde7c8}.talian-tab.luar .talian-titik{background:#e07a12;box-shadow:0 0 0 2px #f8d3a6}'
            + '.talian-tab .talian-sedia{font-size:8px;font-weight:600;color:#2e7d45}.talian-tab.belum .talian-sedia{color:#8a5a2b}.talian-tab .talian-sedia:empty{display:none}'
            + '.talian-tab:focus-visible{outline:3px solid #fff;outline-offset:2px}'
            + '.talian-nota{position:fixed;left:50%;bottom:18px;transform:translate(-50%,20px);opacity:0;pointer-events:none;z-index:2147483001;max-width:min(92vw,460px);padding:10px 14px;border-radius:12px;background:#3d1220;color:#fff7e6;font:500 14px/1.35 Fredoka,system-ui,sans-serif;box-shadow:0 6px 18px rgba(0,0,0,.3);transition:.25s}'
            + '.talian-nota.buka{opacity:1;transform:translate(-50%,0)}'
            + '@media print{.talian-tab,.talian-nota{display:none}}';
        document.head.appendChild(gaya);

        tab = document.createElement('button');
        tab.type = 'button';
        tab.className = 'talian-tab';
        tab.innerHTML = '<span class="talian-titik" aria-hidden="true"></span><span class="talian-teks"></span><span class="talian-sedia"></span>';
        tab.addEventListener('click', terang);
        nota = document.createElement('div');
        nota.className = 'talian-nota';
        nota.setAttribute('role', 'status');
        document.body.appendChild(tab);
        document.body.appendChild(nota);
        kemas();
        if (!online()) terang();
    }

    window.addEventListener('online', function () { kemas(); tunjuk('Internet kembali. Mod ONLINE: rekod yang tertunda sedang dihantar kepada guru.', 5); });
    window.addEventListener('offline', function () { kemas(); tunjuk('Tiada internet. Mod OFFLINE: teruskan bermain, jawapan disimpan dalam peranti.', 6); });

    if (document.body) pasang();
    else document.addEventListener('DOMContentLoaded', pasang);
})();
