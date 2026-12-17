{{-- Mesti sebelum @vite. Jika CSS atau JS gagal dimuat (talian lemah, pelayan sibuk), muat semula sendiri
     sehingga dua kali; selepas itu terangkan kepada murid dan beri butang, bukan skrin pemuat tanpa penghujung. --}}
<script>
    (function () {
        var KUNCI = 'kembara.muatSemula:' + location.pathname, teks = '', butang = false;
        var kemas = function () {
            var t = document.getElementById('memuat-teks');
            if (!t) return;
            t.textContent = teks;
            var u = document.getElementById('memuat-ulang');
            u.hidden = !butang;
            u.onclick = function () { location.reload(); };
        };
        var papar = function (x, b) { teks = x; butang = butang || !!b; kemas(); };
        var gagal = function () { papar('Permainan tidak dapat dimuatkan. Semak internet, kemudian tekan Muat Semula.', true); };
        var failGagal = function () {
            var n = 2;
            try { n = +sessionStorage.getItem(KUNCI) || 0; sessionStorage.setItem(KUNCI, n + 1); } catch (e) {}
            if (n < 2 && navigator.onLine !== false) {
                papar('Talian perlahan. Mencuba semula…');
                setTimeout(function () { location.reload(); }, 1500 * (n + 1));
            } else gagal();
        };
        window.addEventListener('error', function (e) {
            var t = e.target;
            if (t && t !== window) {
                if ((t.tagName === 'LINK' && t.rel === 'stylesheet') || (t.tagName === 'SCRIPT' && t.type === 'module')) failGagal();
            } else gagal();
        }, true);
        window.addEventListener('unhandledrejection', gagal);
        document.addEventListener('DOMContentLoaded', kemas);
        window.addEventListener('load', function () {
            setTimeout(function () { if (!teks) try { sessionStorage.removeItem(KUNCI); } catch (e) {} }, 3000);
        });
        setTimeout(function () { if (!teks) papar('Sedang memuatkan… Kali pertama mungkin mengambil masa sehingga seminit.'); }, 6000);
        setTimeout(function () { papar('Masih memuatkan. Jika terlalu lama, tekan Muat Semula.', true); }, 45000);
    })();
</script>
