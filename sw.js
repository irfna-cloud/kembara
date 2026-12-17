// KOBIK tidak menggunakan service worker. Fail ini hanya membuang service worker
// dan simpanan offline KEMBARA lama daripada peranti yang pernah membukanya.
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) {
  e.waitUntil((async function () {
    var nama = await caches.keys();
    await Promise.all(nama.map(function (n) { return caches.delete(n); }));
    await self.registration.unregister();
    var klien = await self.clients.matchAll({ type: 'window' });
    klien.forEach(function (k) { k.navigate(k.url.split('#')[0].replace(/\/(pengembaraan|manuskrip|panduan|guru)(\/.*)?$/, '/')); });
  })());
});
