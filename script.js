// KOBIK: menu lipat untuk telefon. Tiada data dihantar ke mana-mana.
(function () {
  document.documentElement.classList.add('js');
  var butang = document.querySelector('.butang-menu');
  var menu = document.getElementById('menu');
  if (!butang || !menu) return;
  function tetap(buka) {
    menu.classList.toggle('buka', buka);
    butang.setAttribute('aria-expanded', buka ? 'true' : 'false');
  }
  butang.addEventListener('click', function () {
    var buka = !menu.classList.contains('buka');
    tetap(buka);
    if (buka) { var a = menu.querySelector('a'); if (a) a.focus(); }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && menu.classList.contains('buka')) { tetap(false); butang.focus(); }
  });
})();

// KOBIK: bacaan suara dialog (Web Speech API, dalam pelayar sahaja; tiada data dihantar oleh laman ini).
// Amir: suara lelaki Bahasa Melayu (cth. Microsoft Osman). Alia: suara perempuan (cth. Microsoft Yasmin).
(function () {
  if (!('speechSynthesis' in window) || !window.SpeechSynthesisUtterance) return;
  var belon = Array.prototype.slice.call(document.querySelectorAll('.belon:not(.kosong)'));
  if (!belon.length) return;
  var sintesis = window.speechSynthesis, suara = [], giliran = [], aktif = null, sesi = 0, semua = document.querySelector('.dengar-semua');
  var LELAKI = /osman|ardi|male|lelaki|laki/i, PEREMPUAN = /yasmin|gadis|damayanti|female|wanita|perempuan/i;

  function muat() { suara = sintesis.getVoices(); }
  muat();
  if (sintesis.addEventListener) sintesis.addEventListener('voiceschanged', muat); else sintesis.onvoiceschanged = muat;

  function pilih(lelaki) {
    var corak = lelaki ? LELAKI : PEREMPUAN, lain = lelaki ? PEREMPUAN : LELAKI;
    var ms = suara.filter(function (v) { return /^ms/i.test(v.lang); });
    var id = suara.filter(function (v) { return /^id/i.test(v.lang); });
    var calon = [ms, id];
    for (var i = 0; i < calon.length; i++) {
      var c = calon[i], tepat = c.filter(function (v) { return corak.test(v.name); })[0];
      if (tepat) return { v: tepat, ubah: false };
      var neutral = c.filter(function (v) { return !lain.test(v.name); })[0] || c[0];
      if (neutral) return { v: neutral, ubah: true };   // tiada suara jantina yang sesuai: ubah nada
    }
    return { v: null, ubah: true };
  }

  function teks(b) {
    var salin = b.cloneNode(true);
    Array.prototype.forEach.call(salin.querySelectorAll('.nama, .dengar'), function (x) { x.remove(); });
    return salin.textContent.replace(/\s+/g, ' ').trim();
  }

  function tanda(b, hidup) {
    if (aktif && aktif !== b) { aktif.classList.remove('bercakap'); var x = aktif.querySelector('.dengar'); if (x) x.setAttribute('aria-pressed', 'false'); }
    aktif = hidup ? b : null;
    if (b) { b.classList.toggle('bercakap', hidup); var d = b.querySelector('.dengar'); if (d) d.setAttribute('aria-pressed', hidup ? 'true' : 'false'); }
  }

  function berhenti() {
    giliran = []; sesi++; sintesis.cancel(); tanda(aktif, false);
    if (semua) { semua.setAttribute('aria-pressed', 'false'); semua.querySelector('span').textContent = 'Dengar semua dialog'; }
  }

  function sebut(b, lepas) {
    var lelaki = b.classList.contains('amir'), p = pilih(lelaki), u = new SpeechSynthesisUtterance(teks(b));
    u.lang = p.v ? p.v.lang : 'ms-MY';
    if (p.v) u.voice = p.v;
    u.rate = 0.95;
    u.pitch = p.ubah ? (lelaki ? 0.8 : 1.25) : 1;
    u.onend = u.onerror = function () { if (aktif === b) tanda(b, false); if (lepas) lepas(); };
    tanda(b, true);
    sintesis.speak(u);
  }

  function seterusnya(s) {
    if (s !== sesi) return;   // bacaan sudah dihentikan
    var b = giliran.shift();
    if (b) sebut(b, function () { seterusnya(s); }); else berhenti();
  }

  belon.forEach(function (b) {
    var nama = b.classList.contains('amir') ? 'Amir' : 'Alia';
    var d = document.createElement('button');
    d.type = 'button'; d.className = 'dengar';
    d.setAttribute('aria-pressed', 'false');
    d.setAttribute('aria-label', 'Dengar dialog ' + nama);
    d.title = 'Dengar dialog ' + nama;
    d.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>';
    d.addEventListener('click', function () {
      var sedang = aktif === b;
      berhenti();
      if (!sedang) sebut(b);
    });
    b.insertBefore(d, b.firstChild);
  });

  if (semua) {
    semua.hidden = false;
    semua.setAttribute('aria-pressed', 'false');
    semua.addEventListener('click', function () {
      if (semua.getAttribute('aria-pressed') === 'true') { berhenti(); return; }
      berhenti();
      giliran = belon.slice();
      semua.setAttribute('aria-pressed', 'true');
      semua.querySelector('span').textContent = 'Henti bacaan';
      seterusnya(sesi);
    });
  }
  window.addEventListener('pagehide', function () { sintesis.cancel(); });
})();
