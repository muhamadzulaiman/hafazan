/* Simpan paparan supaya app dibuka cepat dan boleh dibuka tanpa internet. Data sentiasa datang dari Google Sheet. */
var SIMPAN = 'hafazan-6', FAIL = ['./', 'sambungan.js', 'manifest.webmanifest', 'ikon-192.png'];
self.addEventListener('install', function (e) { self.skipWaiting(); e.waitUntil(caches.open(SIMPAN).then(function (c) { return c.addAll(FAIL.map(function (f) { return new Request(f, { cache: 'reload' }); })); })); });
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (k) {
    var lama = k.filter(function (n) { return n.indexOf('hafazan-') === 0 && n !== SIMPAN; });
    return Promise.all(lama.map(function (n) { return caches.delete(n); })).then(function () { return self.clients.claim(); }).then(function () {
      // Selepas naik taraf, muat semula halaman yang masih memakai versi lama
      if (lama.length) self.clients.matchAll({ type: 'window' }).then(function (c) { c.forEach(function (w) { w.navigate(w.url).catch(function () {}); }); });
    });
  }));
});
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url), huruf = /^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if (e.request.method !== 'GET' || (u.origin !== location.origin && !huruf)) return;
  e.respondWith(caches.open(SIMPAN).then(function (c) {
    return c.match(e.request, { ignoreSearch: !huruf }).then(function (ada) {
      if (ada && huruf) return ada;
      var baru = fetch(huruf ? e.request : new Request(u.href, { cache: 'no-cache' })).then(function (r) { if (r.ok || r.type === 'opaque') c.put(e.request, r.clone()); return r; });
      // Ambil yang terbaharu dahulu. Kalau talian lambat atau tiada, guna simpanan
      if (ada) { e.waitUntil(baru.catch(function () {})); return Promise.race([baru.then(function (r) { return r.ok ? r : ada; }), new Promise(function (s) { setTimeout(function () { s(ada); }, 1200); })]).catch(function () { return ada; }); }
      return baru;
    });
  }));
});
