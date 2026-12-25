/* Menghubungkan paparan ini dengan Google Sheet melalui Apps Script. Tiada data atau PIN disimpan di GitHub. */
(function () {
  var ALAMAT = 'https://script.google.com/macros/s/AKfycbwNgocotT5EjAyKD73IixMV9sarcseZBFWMnBMM58yZ7VjK0CincXQ-gQpFzc0TnWq-/exec';
  window.google = { script: { get run() {
    var ok, gagal, p = {
      withSuccessHandler: function (f) { ok = f; return p; },
      withFailureHandler: function (f) { gagal = f; return p; },
      api: function (m) {
        // text/plain: tiada semakan awal CORS, yang tidak disokong oleh Apps Script
        fetch(ALAMAT, { method: 'POST', credentials: 'omit', body: JSON.stringify(m) })
          .then(function (r) { if (!r.ok) throw new Error('http'); return r.json(); })
          .then(function (r) { if (ok) ok(r); }, function (e) { if (gagal) gagal(e); });
      }
    };
    return p;
  } } };
  if ('serviceWorker' in navigator) addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });

  /* ---------- Popup pasang ---------- */
  var acara = null, dalamApp = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  var UA = navigator.userAgent, ios = /iPhone|iPad|iPod/.test(UA) || (/Macintosh/.test(UA) && navigator.maxTouchPoints > 1), android = /Android/.test(UA);
  function $(i) { return document.getElementById(i); }
  function buka(jenis) {
    if (dalamApp || !$('pasang')) return;
    $('psgA').hidden = jenis !== 'butang'; $('psgI').hidden = jenis !== 'ios'; $('psgM').hidden = jenis !== 'menu'; $('psgS').hidden = jenis !== 'siap';
    $('psgB').hidden = jenis !== 'butang'; $('psgN').textContent = jenis === 'butang' ? 'Nanti' : 'Tutup';
    $('pasang').hidden = false; ($('psgB').hidden ? $('psgN') : $('psgB')).focus({ preventScroll: true });
  }
  function jenis() { return acara ? 'butang' : ios ? 'ios' : 'menu'; }
  addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); acara = e; if (document.readyState !== 'loading') buka('butang'); });
  addEventListener('appinstalled', function () { acara = null; $('psgP').hidden = true; buka('siap'); });
  document.addEventListener('DOMContentLoaded', function () {
    if (dalamApp) return;
    $('psgP').hidden = false;
    $('psgP').onclick = function () { buka(jenis()); };
    $('psgN').onclick = function () { $('pasang').hidden = true; };
    $('psgB').onclick = function () {
      if (!acara) return buka(jenis());
      var a = acara; acara = null; $('pasang').hidden = true; a.prompt();
    };
    if (acara) buka('butang');
    else if (ios) buka('ios');
    else if (android) setTimeout(function () { if (!acara && $('pasang').hidden && !$('masuk').hidden) buka('menu'); }, 5000);
  });

  /* ---------- Butang Balik telefon menutup mushaf, bukan keluar dari app ---------- */
  document.addEventListener('DOMContentLoaded', function () {
    var baca = $('baca'), tanda = false;
    new MutationObserver(function () {
      if (!baca.hidden && !tanda) { tanda = true; history.pushState({ baca: 1 }, ''); }
      else if (baca.hidden && tanda) { tanda = false; if (history.state && history.state.baca) history.back(); }
    }).observe(baca, { attributes: true, attributeFilter: ['hidden'] });
    addEventListener('popstate', function () { if (tanda && !baca.hidden) { tanda = false; $('tutup').click(); } });
  });
})();
