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

// KOBIK: bacaan suara (Web Speech API, dalam pelayar sahaja; tiada data dihantar oleh laman ini).
// Minggu 1-3: dialog watak. Amir = suara lelaki Bahasa Melayu (cth. Microsoft Osman), Alia = suara perempuan (cth. Microsoft Yasmin).
// Minggu 4-5: panel tanpa dialog, jadi pencerita membaca situasi dan penerangan setiap panel.
(function () {
  if (!('speechSynthesis' in window) || !window.SpeechSynthesisUtterance) return;
  var semua = document.querySelector('.dengar-semua');
  var belon = Array.prototype.slice.call(document.querySelectorAll('.belon:not(.kosong)'));
  var item = [];
  if (belon.length) {
    belon.forEach(function (b) {
      var lelaki = b.classList.contains('amir');
      item.push({ sasaran: b, tuan: b, jenis: lelaki ? 'amir' : 'alia', label: 'Dengar dialog ' + (lelaki ? 'Amir' : 'Alia'), teks: function () { return teksBelon(b); } });
    });
  } else {
    Array.prototype.forEach.call(document.querySelectorAll('.komik .panel'), function (li, k) {
      var img = li.querySelector('.panel-gambar img'), kotak = li.querySelector('.panel-gambar');
      if (!img || !kotak) return;
      var ayat = (img.getAttribute('alt') || '').replace(/^Panel\s*\d+\s*:\s*/i, '');
      item.push({ sasaran: kotak, tuan: kotak, jenis: 'narator', label: 'Dengar penerangan panel ' + (k + 1), teks: function () { return 'Panel ' + (k + 1) + '. ' + ayat; } });
    });
  }
  // Soalan bincangan: Amir bertanya, Alia memberi contoh jawapan (tidak termasuk dalam "Dengar semua")
  Array.prototype.forEach.call(document.querySelectorAll('.soalan > li'), function (li, k) {
    var tanya = li.querySelector('.tanya'), jawab = li.querySelector('.jawapan');
    if (tanya) item.push({ ekstra: true, sasaran: tanya, tuan: tanya, akhir: true, jenis: 'amir', label: 'Dengar soalan ' + (k + 1), teks: function () { return teksTanpaLabel(tanya); } });
    if (jawab) item.push({ ekstra: true, sasaran: jawab, tuan: jawab, akhir: true, jenis: 'alia', label: 'Dengar contoh jawapan ' + (k + 1), teks: function () { return teksTanpaLabel(jawab); } });
  });
  if (!item.length) return;

  var sintesis = window.speechSynthesis, suara = [], giliran = [], aktif = null, sesi = 0;
  var LELAKI = /osman|ardi|male|lelaki|laki/i, PEREMPUAN = /yasmin|gadis|damayanti|female|wanita|perempuan/i;
  var labelSemua = semua ? semua.querySelector('span').textContent : '';

  function muat() { suara = sintesis.getVoices(); }
  muat();
  if (sintesis.addEventListener) sintesis.addEventListener('voiceschanged', muat); else sintesis.onvoiceschanged = muat;

  function pilih(lelaki) {
    var corak = lelaki ? LELAKI : PEREMPUAN, lain = lelaki ? PEREMPUAN : LELAKI;
    var calon = [suara.filter(function (v) { return /^ms/i.test(v.lang); }), suara.filter(function (v) { return /^id/i.test(v.lang); })];
    for (var i = 0; i < calon.length; i++) {
      var c = calon[i], tepat = c.filter(function (v) { return corak.test(v.name); })[0];
      if (tepat) return { v: tepat, ubah: false };
      var neutral = c.filter(function (v) { return !lain.test(v.name); })[0] || c[0];
      if (neutral) return { v: neutral, ubah: true };   // tiada suara jantina yang sesuai: ubah nada
    }
    return { v: null, ubah: true };
  }

  function teksTanpaLabel(el) {
    var salin = el.cloneNode(true);
    Array.prototype.forEach.call(salin.querySelectorAll('.dengar, .dengar-teks, .jawapan > strong'), function (x) { x.remove(); });
    return salin.textContent.replace(/\s+/g, ' ').trim();
  }

  function teksBelon(b) {
    var salin = b.cloneNode(true);
    Array.prototype.forEach.call(salin.querySelectorAll('.nama, .dengar'), function (x) { x.remove(); });
    return salin.textContent.replace(/\s+/g, ' ').trim();
  }

  function tanda(it, hidup) {
    if (aktif && aktif !== it) { aktif.sasaran.classList.remove('bercakap'); aktif.butang.setAttribute('aria-pressed', 'false'); }
    aktif = hidup ? it : null;
    if (it) { it.sasaran.classList.toggle('bercakap', hidup); it.butang.setAttribute('aria-pressed', hidup ? 'true' : 'false'); }
  }

  function berhenti() {
    giliran = []; sesi++; sintesis.cancel(); if (aktif) tanda(aktif, false);
    if (semua) { semua.setAttribute('aria-pressed', 'false'); semua.querySelector('span').textContent = labelSemua; }
  }

  function ucap(teks, jenis, lepas) {
    var lelaki = jenis === 'amir', p = pilih(lelaki), u = new SpeechSynthesisUtterance(teks);
    u.lang = p.v ? p.v.lang : 'ms-MY';
    if (p.v) u.voice = p.v;
    u.rate = jenis === 'narator' ? 0.9 : 0.95;
    u.pitch = p.ubah && jenis !== 'narator' ? (lelaki ? 0.8 : 1.25) : 1;
    u.onend = u.onerror = function () { if (lepas) lepas(); };
    sintesis.speak(u);
  }

  function sebut(it, lepas) {
    tanda(it, true);
    ucap(it.teks(), it.jenis, function () { if (aktif === it) tanda(it, false); if (lepas) lepas(); });
  }

  function seterusnya(s) {
    if (s !== sesi) return;   // bacaan sudah dihentikan
    var it = giliran.shift();
    if (it) sebut(it, function () { seterusnya(s); }); else berhenti();
  }

  var IKON = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>';
  item.forEach(function (it) {
    var d = document.createElement('button');
    d.type = 'button'; d.className = it.ekstra ? 'dengar-teks' : it.jenis === 'narator' ? 'dengar dengar-panel' : 'dengar';
    d.setAttribute('aria-pressed', 'false');
    d.setAttribute('aria-label', it.label);
    d.title = it.label;
    d.innerHTML = IKON;
    d.addEventListener('click', function () {
      var sedang = aktif === it;
      berhenti();
      if (!sedang) sebut(it);
    });
    if (it.akhir) it.tuan.appendChild(d); else it.tuan.insertBefore(d, it.tuan.firstChild);
    it.butang = d;
  });

  if (semua) {
    semua.hidden = false;
    semua.setAttribute('aria-pressed', 'false');
    semua.addEventListener('click', function () {
      if (semua.getAttribute('aria-pressed') === 'true') { berhenti(); return; }
      berhenti();
      giliran = item.filter(function (it) { return !it.ekstra; });
      semua.setAttribute('aria-pressed', 'true');
      semua.querySelector('span').textContent = 'Henti bacaan';
      var s = sesi, latar = semua.getAttribute('data-latar');
      if (latar) ucap('Situasi. ' + latar, 'narator', function () { seterusnya(s); });
      else seterusnya(s);
    });
  }
  Array.prototype.forEach.call(document.querySelectorAll('details.contoh'), function (d) {
    d.addEventListener('toggle', function () { if (!d.open && aktif && d.contains(aktif.sasaran)) berhenti(); });
  });
  window.addEventListener('pagehide', function () { sintesis.cancel(); });
})();
