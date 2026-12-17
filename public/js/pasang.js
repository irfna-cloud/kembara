/* KEMBARA: pasang sebagai aplikasi (PWA).
 * - Chrome/Edge/Android: butang "Pasang" membuka dialog pemasangan pelayar.
 * - iPhone/iPad: tiada dialog automatik, jadi kad menunjukkan langkah manual.
 * - Sudah dipasang (dibuka sebagai aplikasi) atau pelayar tidak menyokong: kad tidak muncul. */
(function () {
    'use strict';
    var acara = null;
    var kad = document.getElementById('kad-pasang');
    if (!kad) return;
    var butang = document.getElementById('pasang-butang');
    var cara = document.getElementById('pasang-cara');

    var aplikasi = window.navigator.standalone === true || window.matchMedia('(display-mode: standalone)').matches;
    if (aplikasi || window.top !== window.self) return;

    window.addEventListener('beforeinstallprompt', function (e) {
        e.preventDefault();
        acara = e;
        butang.hidden = false;
        kad.hidden = false;
    });

    butang.addEventListener('click', function () {
        if (!acara) return;
        var a = acara;
        acara = null; // satu acara hanya boleh digunakan sekali
        a.prompt();
        a.userChoice.then(function (p) { if (p.outcome !== 'accepted') kad.hidden = true; });
    });

    window.addEventListener('appinstalled', function () {
        acara = null;
        butang.hidden = true;
        kad.hidden = false;
        cara.textContent = 'KEMBARA sudah dipasang. Buka dari ikon KEMBARA pada peranti anda.';
    });

    // iPadOS menyamar sebagai Mac, tetapi mempunyai skrin sentuh
    var ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    if (ios) {
        butang.hidden = true;
        cara.textContent = 'Tekan butang Kongsi (Share) pada pelayar, kemudian pilih "Add to Home Screen" (Tambah ke Skrin Utama).';
        kad.hidden = false;
    }
})();
