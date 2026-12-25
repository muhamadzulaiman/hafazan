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
  var siap = false, acara = null, dalamApp = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  var UA = navigator.userAgent, ios = /iPhone|iPad|iPod/.test(UA) || (/Macintosh/.test(UA) && navigator.maxTouchPoints > 1), android = /Android/.test(UA);
  var bukanChrome = /SamsungBrowser|; wv\)|FBAN|FBAV|Instagram|MiuiBrowser|HuaweiBrowser|OPR\/|EdgA|Firefox/.test(UA);
  var mula = Date.now(), dariLain = /[?&]pasang=1/.test(location.search);
  if (dariLain) history.replaceState(null, '', location.pathname);
  function $(i) { return document.getElementById(i); }
  function buka(jenis) {
    if (dalamApp || !$('pasang')) return;
    $('psgA').hidden = jenis !== 'butang'; $('psgI').hidden = jenis !== 'ios'; $('psgM').hidden = jenis !== 'menu'; $('psgS').hidden = jenis !== 'siap';
    $('psgB').hidden = jenis !== 'butang'; $('psgN').textContent = jenis === 'butang' ? 'Nanti' : 'Tutup';
    $('pasang').hidden = false; ($('psgB').hidden ? $('psgN') : $('psgB')).focus({ preventScroll: true });
  }
  function jenis() { return ios ? 'ios' : acara || android ? 'butang' : 'menu'; }
  function minta() { var a = acara; acara = null; $('pasang').hidden = true; a.prompt();
    if (a.userChoice) a.userChoice.then(function (p) { if (p.outcome === 'accepted' && !siap) { $('psgS').innerHTML = 'Telefon sedang memasang. Ikon <b>Mutqin</b> akan keluar di skrin utama sebentar lagi.'; buka('siap'); } });
  }
  // Pelayar dalam app lain (WhatsApp, Samsung dan sebagainya) tidak boleh memasang. Buka terus dalam Chrome.
  function keChrome() {
    if (dariLain) return buka('menu');
    location.href = 'intent://' + location.host + location.pathname + '?pasang=1#Intent;scheme=https;package=com.android.chrome;end';
    setTimeout(function () { if (!document.hidden) buka('menu'); }, 1500);
  }
  addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); acara = e; if (!android && document.readyState !== 'loading') buka('butang'); });
  addEventListener('appinstalled', function () { acara = null; siap = true; $('psgS').innerHTML = 'Sudah dipasang. Buka <b>Mutqin</b> di skrin utama telefon.'; $('psgP').hidden = true; buka('siap'); });
  document.addEventListener('DOMContentLoaded', function () {
    if (dalamApp) return;
    $('psgP').hidden = false;
    $('psgP').onclick = function () { buka(jenis()); };
    $('psgN').onclick = function () { $('pasang').hidden = true; };
    $('psgB').onclick = function () {
      var b = this;
      if (acara) return minta();
      if (!android) return buka('menu');
      // Chrome kadang-kadang perlu sesaat dua selepas halaman dibuka
      var had = Math.max(0, (dariLain ? 3500 : bukanChrome ? 0 : 1500) - (Date.now() - mula)), tamat = Date.now() + had;
      b.disabled = true; b.textContent = 'Sebentar';
      (function tunggu() {
        if (!acara && Date.now() < tamat) return setTimeout(tunggu, 100);
        b.disabled = false; b.textContent = 'Pasang';
        if (acara) minta(); else keChrome();
      })();
    };
    if (acara || ios || android) buka(jenis());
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
