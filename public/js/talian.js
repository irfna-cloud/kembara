/* KEMBARA: mod Online / Offline.
 * - Daftar service worker supaya laman boleh dibuka tanpa internet selepas dibuka sekali secara online.
 * - Tab kecil di tepi kanan (bawah butang lagu) menunjukkan mod semasa; tekan untuk penerangan.
 * - Permainan mendengar peristiwa 'online' pelayar untuk menghantar rekod yang tertunda. */
(function () {
    'use strict';
    var SEDIA = 'kembara.sediaOffline';

    if ('serviceWorker' in navigator && (location.protocol === 'https:' || /^(localhost|127\.0\.0\.1)$/.test(location.hostname))) {
        // Permainan didahulukan: simpanan offline (kira-kira 5 MB) hanya bermula selepas permainan siap dimuat,
        // supaya ia tidak berebut internet dengan CSS, JS dan data permainan.
        window.addEventListener('load', function () {
            var cuba = 0;
            var daftar = function () {
                if (document.querySelector('#memuat, #apl > .memuat') && cuba++ < 60) return setTimeout(daftar, 1000);
                navigator.serviceWorker.register('/sw.js').then(function (r) {
                    if (r.active) r.active.postMessage('versi');
                }).catch(function () {});
            };
            setTimeout(daftar, navigator.serviceWorker.controller ? 0 : 6000);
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
            + '.talian-nota{position:fixed;left:50%;top:14px;transform:translate(-50%,-20px);opacity:0;pointer-events:none;z-index:2147483001;width:max-content;max-width:min(92vw,460px);padding:10px 14px;border-radius:12px;background:#3d1220;color:#fff7e6;font:500 14px/1.35 Fredoka,system-ui,sans-serif;box-shadow:0 6px 18px rgba(0,0,0,.3);transition:.25s}'
            + '.talian-nota.buka{opacity:1;transform:translate(-50%,0)}'
            + '.home-tab{position:fixed;right:0;top:calc(50% - 84px);z-index:2147483000;width:46px;padding:5px 0 4px;border:2px solid #3d1220;border-right:0;border-radius:10px 0 0 10px;background:linear-gradient(#f7d27a,#e0a93a);box-shadow:-2px 3px 0 #3d1220;cursor:pointer;display:grid;justify-items:center;gap:1px;font:700 9.5px/1.1 Fredoka,system-ui,sans-serif;color:#3d1220;text-decoration:none;touch-action:manipulation;-webkit-tap-highlight-color:transparent}'
            + '.home-tab .home-ikon{font-size:18px;line-height:1}.home-tab:hover{filter:brightness(1.06)}.home-tab:focus-visible{outline:3px solid #fff;outline-offset:2px}'
            + '.home-latar{position:fixed;inset:0;z-index:2147483002;display:grid;place-items:center;padding:16px;background:rgb(20 6 9/.72)}.home-latar[hidden]{display:none}'
            + '.home-kotak{width:min(420px,100%);background:#fdf6e3;color:#3d1220;border:3px solid #d4af37;border-radius:18px;padding:20px 20px 16px;box-shadow:0 20px 50px rgb(0 0 0/.5);font:500 15px/1.45 Fredoka,system-ui,sans-serif;text-align:center}'
            + '.home-kotak h2{margin:0 0 6px;font:400 24px/1.2 Rye,Georgia,serif;color:#7a1f2b}.home-kotak p{margin:0 0 14px}'
            + '.home-butang{display:grid;gap:10px}.home-butang button{min-height:46px;border-radius:12px;border:2px solid #3d1220;font:700 16px/1.2 Fredoka,system-ui,sans-serif;cursor:pointer;touch-action:manipulation}'
            + '.home-butang .home-keluar{background:#fff7e6;color:#7a1f2b}.home-butang .home-terus{background:linear-gradient(#f7d27a,#e0a93a);color:#3d1220;box-shadow:0 3px 0 #3d1220}'
            + '.home-butang button:disabled{opacity:.7;cursor:wait}.home-butang button:focus-visible{outline:3px solid #7a1f2b;outline-offset:2px}'
            // skrin kecil: tab lebih sempit supaya tidak menutup butang permainan
            + '@media (max-width:900px){.talian-tab,.home-tab{width:36px;font-size:8.5px}.talian-tab .talian-sedia{display:none}.home-tab .home-ikon{font-size:16px}}'
            + '@media print{.talian-tab,.talian-nota,.home-tab,.home-latar{display:none}}';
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
        pasangHome();
        kemas();
        if (!online()) terang();
    }

    // ---------------------------------------------------------------- butang Home
    // Kembali ke laman Google Sites KEMBARA. Dalam permainan, murid memilih dahulu:
    // Simpan dan Keluar (kemajuan disimpan, boleh disambung dengan nama + kelas) atau Teruskan Permainan.
    var LAMAN_HOME = 'https://sites.google.com/view/kembara-multimedia';
    var latar = null;

    function keHome() { window.location.href = LAMAN_HOME; }

    function tutupDialog() {
        if (!latar) return;
        latar.hidden = true;
        var h = document.querySelector('.home-tab');
        if (h) h.focus();
    }

    function bukaDialog() {
        if (!latar) {
            latar = document.createElement('div');
            latar.className = 'home-latar';
            latar.innerHTML = '<div class="home-kotak" role="dialog" aria-modal="true" aria-labelledby="home-tajuk">'
                + '<h2 id="home-tajuk">Keluar dari permainan?</h2>'
                + '<p>Kemajuan, jawapan dan markah anda disimpan. Untuk menyambung nanti, tekan <b>Sambung</b> dan masukkan nama serta kelas anda.</p>'
                + '<div class="home-butang"><button type="button" class="home-keluar">Simpan dan Keluar</button><button type="button" class="home-terus">Teruskan Permainan</button></div></div>';
            latar.addEventListener('click', function (e) { if (e.target === latar) tutupDialog(); });
            latar.querySelector('.home-terus').addEventListener('click', tutupDialog);
            latar.querySelector('.home-keluar').addEventListener('click', function () {
                var b = this;
                b.disabled = true;
                b.textContent = 'Menyimpan…';
                var simpan;
                try { simpan = Promise.resolve(window.KembaraSimpan()); } catch (e) { simpan = Promise.resolve(); }
                // jangan tunggu terlalu lama jika internet perlahan: simpanan dalam peranti sudah dibuat
                Promise.race([simpan.catch(function () {}), new Promise(function (r) { setTimeout(r, 5000); })]).then(keHome);
            });
            document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && latar && !latar.hidden) tutupDialog(); });
            document.body.appendChild(latar);
        }
        var keluar = latar.querySelector('.home-keluar');
        keluar.disabled = false;
        keluar.textContent = 'Simpan dan Keluar';
        latar.hidden = false;
        latar.querySelector('.home-terus').focus();
    }

    function pasangHome() {
        var h = document.createElement('a');
        h.className = 'home-tab';
        h.href = LAMAN_HOME;
        h.setAttribute('aria-label', 'Home: kembali ke laman KEMBARA');
        h.title = 'Home: kembali ke laman KEMBARA';
        h.innerHTML = '<span class="home-ikon" aria-hidden="true">🏠</span><span>Home</span>';
        h.addEventListener('click', function (e) {
            // halaman permainan: tanya dahulu sebelum keluar
            if (typeof window.KembaraSimpan === 'function') { e.preventDefault(); bukaDialog(); }
        });
        document.body.appendChild(h);
    }

    window.addEventListener('online', function () { kemas(); tunjuk('Internet kembali. Mod ONLINE: rekod yang tertunda sedang dihantar kepada guru.', 5); });
    window.addEventListener('offline', function () { kemas(); tunjuk('Tiada internet. Mod OFFLINE: teruskan bermain, jawapan disimpan dalam peranti.', 6); });

    if (document.body) pasang();
    else document.addEventListener('DOMContentLoaded', pasang);
})();
