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
  // Elemen bertanda data-baca (halaman Asas Perniagaan): dibaca oleh pencerita
  Array.prototype.forEach.call(document.querySelectorAll('[data-baca]'), function (x) {
    var tuan = x.querySelector('.kepala-konsep, h3') || x;
    item.push({ ekstra: true, sasaran: x, tuan: tuan, akhir: true, jenis: 'narator', label: x.getAttribute('data-label') || 'Dengar', teks: function () { return x.getAttribute('data-baca') || teksTanpaLabel(x); } });
  });
  // Pengenalan situasi: dibaca oleh pencerita (tidak termasuk dalam "Dengar semua")
  Array.prototype.forEach.call(document.querySelectorAll('.teks-situasi:not([data-baca])'), function (p) {
    item.push({ ekstra: true, sasaran: p, tuan: p, akhir: true, jenis: 'narator', label: 'Dengar pengenalan situasi', teks: function () { return teksTanpaLabel(p); } });
  });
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
  window.kobikHentiSuara = berhenti;   // dipanggil apabila murid bertukar halaman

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
      if (latar) ucap(latar, 'narator', function () { seterusnya(s); });
      else seterusnya(s);
    });
  }
  Array.prototype.forEach.call(document.querySelectorAll('details.contoh'), function (d) {
    d.addEventListener('toggle', function () { if (!d.open && aktif && d.contains(aktif.sasaran)) berhenti(); });
  });
  window.addEventListener('pagehide', function () { sintesis.cancel(); });
})();

// KOBIK: aktiviti interaktif. Semua respons disimpan dalam localStorage peranti ini sahaja; tiada data dihantar.
(function () {
  var AWALAN = 'kobik.';
  var S = {
    get: function (k, d) { try { var v = localStorage.getItem(AWALAN + k); return v === null ? d : JSON.parse(v); } catch (x) { return d; } },
    set: function (k, v) { try { localStorage.setItem(AWALAN + k, JSON.stringify(v)); } catch (x) { } },
    del: function (k) { try { localStorage.removeItem(AWALAN + k); } catch (x) { } }
  };
  function $(q, r) { return (r || document).querySelector(q); }
  function $$(q, r) { return Array.prototype.slice.call((r || document).querySelectorAll(q)); }
  function masa(t) { var d = new Date(t); return d.toLocaleDateString('ms-MY') + ', ' + d.toLocaleTimeString('ms-MY', { hour: '2-digit', minute: '2-digit' }); }
  function el(tag, atr, isi) {
    var n = document.createElement(tag);
    if (atr) Object.keys(atr).forEach(function (k) { if (k === 'text') n.textContent = atr[k]; else n.setAttribute(k, atr[k]); });
    (isi || []).forEach(function (c) { if (c) n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return n;
  }

  /* ---------- simpan automatik ruang jawapan ---------- */
  $$('[data-simpan]').forEach(function (t) {
    var k = 'jawapan.' + t.getAttribute('data-simpan');
    t.value = S.get(k, '');
    t.addEventListener('input', function () { S.set(k, t.value); });
  });

  /* ---------- rekod penggunaan petunjuk (Minggu 2) ---------- */
  $$('[data-petunjuk]').forEach(function (d) {
    var k = 'petunjuk.' + d.getAttribute('data-petunjuk');
    if (S.get(k, false)) d.classList.add('dilihat');
    d.addEventListener('toggle', function () { if (d.open) { S.set(k, true); d.classList.add('dilihat'); } });
  });

  /* ---------- hantar / buka semula ---------- */
  function kunci(kump, ya) {
    $$('[data-kumpulan="' + kump + '"]').forEach(function (t) { t.readOnly = ya; t.classList.toggle('terkunci', ya); });
    var h = $('[data-hantar="' + kump + '"]'), b = $('[data-buka-semula="' + kump + '"]'), st = $('[data-status="' + kump + '"]');
    var rek = S.get('hantar.' + kump, null);
    if (h) h.hidden = ya;
    if (b) b.hidden = !ya;
    if (st) st.textContent = ya && rek ? 'Dihantar pada ' + masa(rek.masa) + '.' : '';
  }
  $$('[data-hantar]').forEach(function (h) {
    var kump = h.getAttribute('data-hantar');
    kunci(kump, !!S.get('hantar.' + kump, null));
    h.addEventListener('click', function () {
      var asal = {};
      $$('[data-kumpulan="' + kump + '"]').forEach(function (t) { asal[t.id] = t.value; });
      var lama = S.get('hantar.' + kump, null);
      var dulu = (lama && lama.asal) || S.get('asal.' + kump, null);
      S.set('hantar.' + kump, { masa: Date.now(), asal: dulu || asal, terkini: asal });   // respons asal dikekalkan
      kunci(kump, true);
    });
  });
  $$('[data-buka-semula]').forEach(function (b) {
    var kump = b.getAttribute('data-buka-semula');
    b.addEventListener('click', function () {
      var rek = S.get('hantar.' + kump, null);
      if (rek) { rek.dibuka = Date.now(); S.set('hantar.' + kump, rek); }
      kunci(kump, false);
      var st = $('[data-status="' + kump + '"]');
      if (st) st.textContent = 'Dibuka semula untuk pembetulan. Respons asal tetap disimpan.';
      S.set('hantar.' + kump, null); S.set('asal.' + kump, rek && rek.asal);
    });
  });

  /* ---------- pratonton dialog (Minggu 3) ---------- */
  var prat = $('#pratonton');
  if (prat) {
    // Ruang menaip berada di halaman Uji Kefahaman; setiap textarea menunjuk kepada belon kosongnya dalam komik.
    var pasang = $$('textarea[data-belon]').map(function (t) {
      return { belon: document.getElementById(t.getAttribute('data-belon')), teks: t };
    }).filter(function (p) { return p.belon; });
    var kemas = function () {
      var hidup = prat.getAttribute('aria-pressed') === 'true';
      pasang.forEach(function (p) {
        var v = p.teks.value.trim();
        p.belon.classList.toggle('pratonton', hidup);
        p.belon.classList.toggle('panjang', hidup && v.length > 60);
        p.belon.classList.toggle('sangat-panjang', hidup && v.length > 150);
        p.belon.textContent = hidup ? (v || '…') : '?';
        if (hidup) {
          var nama = document.createElement('b');   // nama penutur kelihatan apabila belon berada di bawah gambar
          nama.className = 'nama'; nama.textContent = (p.belon.classList.contains('amir') ? 'Amir' : 'Alia') + ': ';
          p.belon.insertBefore(nama, p.belon.firstChild);
        }
        if (hidup) p.belon.removeAttribute('aria-hidden'); else p.belon.setAttribute('aria-hidden', 'true');
      });
    };
    prat.addEventListener('click', function () {
      var hidup = prat.getAttribute('aria-pressed') !== 'true';
      prat.setAttribute('aria-pressed', hidup ? 'true' : 'false');
      prat.textContent = hidup ? 'Tutup Pratonton' : 'Pratonton Dialog dalam Komik';
      kemas();
      if (hidup && window.kobikLihatKomik) window.kobikLihatKomik();
    });
    pasang.forEach(function (p) { p.teks.addEventListener('input', kemas); });
  }

  /* ---------- kuiz Minggu 1 ---------- */
  $$('.kuiz-kotak').forEach(function (kotak) {
    var data = document.getElementById(kotak.getAttribute('data-sumber'));
    if (!data) return;
    var Q = JSON.parse(data.textContent), KK = kotak.getAttribute('data-kunci');
    var T = {
      mula: kotak.getAttribute('data-teks-mula') || 'Mulakan Kuiz',
      tutup: kotak.getAttribute('data-teks-tutup') || 'Kuiz ditutup. Guru akan membuka kuiz selepas sesi soal jawab lisan.',
      semula: kotak.getAttribute('data-teks-semula') || 'Set Semula Kuiz'
    };
    var kocak = function (a) { a = a.slice(); for (var x = a.length - 1; x > 0; x--) { var y = Math.floor(Math.random() * (x + 1)), z = a[x]; a[x] = a[y]; a[y] = z; } return a; };
    var asas = function () {
      var susun = {};
      Q.forEach(function (q, j) { if (q.jenis === 'padanan' && q.rawak) susun[j] = kocak(q.kategori); });   // susunan pilihan rawak, tetap bagi satu sesi
      return { mula: false, i: 0, jawapan: {}, alasan: {}, hantar: {}, asal: {}, buka: {}, pembetulan: {}, ringkasan: false, susun: susun };
    };
    var st = S.get(KK, null) || asas();
    if (!st.susun) st.susun = {};
    if (!st.alasan) st.alasan = {};
    var simpan = function () { S.set(KK, st); };
    var normal = function (s) { return String(s || '').toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim(); };
    var betulkah = function (q, v) {
      if (v === undefined || v === null || v === '') return false;
      if (q.jenis === 'pilihan') return v === q.betul;
      if (q.jenis === 'padanan') return q.betul.every(function (b, j) { return v[j] === b; });
      if (q.jenis === 'isi') return normal(v).split(' ').indexOf(q.betul) >= 0;
      return null;   // respons terbuka: disemak guru
    };
    var objektif = function (q) { return q.jenis === 'pilihan' || q.jenis === 'padanan' || q.jenis === 'isi'; };
    var butang = function (teks, kelas, fn, matikan) {
      var b = el('button', { type: 'button', class: 'btn ' + (kelas || ''), text: teks });
      if (matikan) b.disabled = true;
      b.addEventListener('click', fn);
      return b;
    };
    var status = el('p', { class: 'status-hantar', role: 'status', 'aria-live': 'polite' });
    var lapor = function (t) { status.textContent = t; };

    var lukis = function (fokus) {
      kotak.textContent = '';
      if (!st.mula) {
        kotak.appendChild(el('p', { text: T.tutup }));
        kotak.appendChild(el('div', { class: 'baris-hantar' }, [butang(T.mula, 'btn-utama', function () { st.mula = true; simpan(); lukis(true); })]));
        kotak.appendChild(status);
        return;
      }
      if (st.ringkasan) return lukisRingkasan(fokus);
      var i = st.i, q = Q[i], sudah = !!st.hantar[i], v = st.jawapan[i];
      var kad = el('div', { class: 'soalan-kuiz' });
      var tajuk = el('h3', { tabindex: '-1', text: 'Soalan ' + (i + 1) + ' daripada ' + Q.length + ' · ' + q.label });
      var dihantar = Object.keys(st.hantar).length;
      var bar = el('progress', { max: String(Q.length), value: String(dihantar), 'aria-label': 'Kemajuan kuiz' });
      kad.appendChild(el('div', { class: 'kemajuan' }, [bar, el('span', { text: dihantar + ' daripada ' + Q.length + ' soalan dihantar' })]));
      kad.appendChild(tajuk);
      if (q.arahan && q.jenis !== 'terbuka' && q.jenis !== 'lisan' && q.jenis !== 'isi') kad.appendChild(el('p', { class: 'bantu', text: q.arahan }));
      var nama = KK.replace(/\W/g, '') + '-' + i;
      if (q.jenis === 'pilihan') {
        var fs = el('fieldset', { class: 'pilihan' }, [el('legend', { text: q.s })]);
        q.pilihan.forEach(function (p) {
          var r = el('input', { type: 'radio', name: nama, value: p });
          r.checked = v === p; r.disabled = sudah;
          r.addEventListener('change', function () { st.jawapan[i] = p; simpan(); });
          fs.appendChild(el('label', null, [r, ' ' + p]));
        });
        kad.appendChild(fs);
        if (q.alasan) {
          var aid = nama + '-alasan', at = el('textarea', { id: aid, rows: '2' });
          at.value = st.alasan[i] || ''; at.readOnly = sudah;
          at.addEventListener('input', function () { st.alasan[i] = at.value; simpan(); });
          kad.appendChild(el('div', { class: 'ruang' }, [el('label', { for: aid, text: q.alasan }), at]));
        }
      } else if (q.jenis === 'padanan') {
        kad.appendChild(el('p', { class: 'teks-soalan', text: q.s }));
        var jv = v || [];
        q.item.forEach(function (it, j) {
          var sel = el('select', { id: nama + '-' + j });
          sel.appendChild(el('option', { value: '', text: 'Pilih kategori' }));
          (st.susun[i] || q.kategori).forEach(function (c) { var o = el('option', { value: c, text: c }); if (jv[j] === c) o.selected = true; sel.appendChild(o); });
          sel.disabled = sudah;
          sel.addEventListener('change', function () { var a = (st.jawapan[i] || []).slice(); a[j] = sel.value; st.jawapan[i] = a; simpan(); });
          kad.appendChild(el('div', { class: 'padan' }, [el('label', { for: nama + '-' + j, text: it }), sel]));
        });
      } else {
        kad.appendChild(el('label', { class: 'teks-soalan', for: nama, text: q.s }));
        if (q.arahan) kad.appendChild(el('p', { class: 'bantu', text: q.arahan }));
        var t = q.jenis === 'isi' ? el('input', { id: nama, type: 'text', autocomplete: 'off' }) : el('textarea', { id: nama, rows: q.jenis === 'lisan' ? '4' : '3' });
        t.value = v || ''; t.readOnly = sudah;
        t.addEventListener('input', function () { st.jawapan[i] = t.value; simpan(); });
        kad.appendChild(t);
      }
      var baris = el('div', { class: 'baris-hantar' });
      if (!sudah) {
        baris.appendChild(butang('Simpan Jawapan', '', function () { simpan(); lapor('Jawapan disimpan.'); }));
        baris.appendChild(butang('Hantar Jawapan', 'btn-utama', function () {
          var a = st.jawapan[i];
          if (a === undefined || a === '' || (Array.isArray(a) && a.filter(Boolean).length < q.item.length)) { lapor('Lengkapkan jawapan sebelum menghantar.'); return; }
          st.hantar[i] = Date.now(); st.asal[i] = JSON.parse(JSON.stringify(a)); simpan(); lukis(); lapor('Jawapan dihantar.');
        }));
      } else if (!st.buka[i]) {
        baris.appendChild(butang('Paparkan Jawapan Contoh (guru)', 'btn-utama', function () { st.buka[i] = true; simpan(); lukis(); }));
      } else {
        baris.appendChild(butang('Sembunyikan Jawapan', '', function () { st.buka[i] = false; simpan(); lukis(); }));
      }
      kad.appendChild(baris);
      if (sudah && st.buka[i]) {
        var b = betulkah(q, st.asal[i]);
        var sk = el('div', { class: 'skema' }, [el('p', null, [el('strong', { text: 'Jawapan contoh: ' }), q.skema])]);
        if (b === true) sk.appendChild(el('p', { class: 'tanda betul', text: '✓ Jawapan anda betul.' }));
        else if (b === false) sk.appendChild(el('p', { class: 'tanda salah', text: '✗ Jawapan anda belum tepat. Bincangkan pembetulannya.' }));
        else sk.appendChild(el('p', { class: 'tanda', text: 'Respons terbuka: guru menyemak maksud dan alasan, bukan padanan perkataan semata-mata.' }));
        kad.appendChild(sk);
        var pid = nama + '-betul', pb = el('textarea', { id: pid, rows: '2' });
        pb.value = st.pembetulan[i] || '';
        pb.addEventListener('input', function () { st.pembetulan[i] = pb.value; simpan(); });
        kad.appendChild(el('div', { class: 'ruang' }, [el('label', { for: pid, text: 'Pembetulan saya (selepas perbincangan)' }), pb]));
      }
      var nav = el('div', { class: 'baris-hantar nav-kuiz' });
      nav.appendChild(butang('← Soalan Sebelumnya', '', function () { st.i--; simpan(); lukis(true); }, i === 0));
      nav.appendChild(i < Q.length - 1
        ? butang('Soalan Seterusnya →', 'btn-biru', function () { st.i++; simpan(); lukis(true); })
        : butang('Lihat Ringkasan', 'btn-biru', function () { st.ringkasan = true; simpan(); lukis(true); }));
      kad.appendChild(nav);
      kotak.appendChild(kad);
      kotak.appendChild(status);
      kotak.appendChild(kawalan());
      if (fokus) tajuk.focus();
    };
    var kawalan = function () {
      return el('div', { class: 'baris-hantar' }, [
        butang(T.semula, 'kecil-btn', function () {
          if (!window.confirm('Padam semua jawapan kuiz bagi sesi ini dan mula semula? Tindakan ini tidak boleh dibatalkan.')) return;
          st = asas(); st.mula = true; simpan(); lukis(true); lapor('Kuiz telah diset semula.');
        }),
        butang('Tutup Kuiz', 'kecil-btn', function () { st.mula = false; st.ringkasan = false; simpan(); lukis(true); })
      ]);
    };
    var lukisRingkasan = function (fokus) {
      var kad = el('div', { class: 'soalan-kuiz' });
      var tajuk = el('h3', { tabindex: '-1', text: 'Ringkasan kuiz' });
      kad.appendChild(tajuk);
      var ol = el('ol', { class: 'ringkasan' }), skor = 0, dinilai = 0, obj = 0, terbuka = 0;
      Q.forEach(function (q, j) {
        var keadaan = st.hantar[j] ? 'Dihantar' : 'Belum dihantar';
        if (objektif(q)) {
          obj++;
          if (st.hantar[j] && st.buka[j]) { dinilai++; if (betulkah(q, st.asal[j])) { skor++; keadaan += ' · betul'; } else keadaan += ' · belum tepat'; }
        } else { terbuka++; keadaan += ' · disemak oleh guru'; }
        ol.appendChild(el('li', null, [el('strong', { text: q.label + ': ' }), keadaan]));
      });
      kad.appendChild(ol);
      kad.appendChild(el('p', { text: 'Markah objektif: ' + skor + '/' + obj + (dinilai < obj ? ' (' + (obj - dinilai) + ' soalan belum dibuka skemanya)' : '') + '.' + (terbuka ? ' Respons terbuka dinilai oleh guru.' : '') + ' Markah kuiz ialah bukti tambahan, bukan pengganti pentaksiran lisan.' }));
      kad.appendChild(el('div', { class: 'baris-hantar' }, [butang('← Kembali ke Soalan', '', function () { st.ringkasan = false; simpan(); lukis(true); })]));
      kotak.appendChild(kad);
      kotak.appendChild(status);
      kotak.appendChild(kawalan());
      if (fokus) tajuk.focus();
    };
    lukis(false);
  });

  /* ---------- pilih murid secara rawak ---------- */
  var senarai = $('#senarai-murid'), pilihB = $('#pilih-rawak'), hasil = $('#hasil-rawak');
  if (senarai && pilihB) {
    senarai.value = S.get('murid', '');
    var nama = function () { return senarai.value.split('\n').map(function (s) { return s.trim(); }).filter(Boolean); };
    senarai.addEventListener('input', function () { S.set('murid', senarai.value); S.set('giliran', []); });
    pilihB.addEventListener('click', function () {
      var semua = nama();
      if (!semua.length) { hasil.textContent = 'Masukkan senarai murid dahulu.'; return; }
      var sudah = S.get('giliran', []).filter(function (x) { return semua.indexOf(x) >= 0; });
      var baki = semua.filter(function (x) { return sudah.indexOf(x) < 0; });
      var mula = false;
      if (!baki.length) {
        var akhir = sudah[sudah.length - 1];
        sudah = []; mula = true;
        baki = semua.length > 1 ? semua.filter(function (x) { return x !== akhir; }) : semua.slice();   // elak murid yang sama dua kali berturut-turut
      }
      var p = baki[Math.floor(Math.random() * baki.length)];
      sudah.push(p); S.set('giliran', sudah);
      hasil.textContent = (mula ? 'Semua murid sudah mendapat giliran; giliran baharu bermula. ' : '') + 'Giliran: ' + p + ' (' + sudah.length + '/' + semua.length + ')';
    });
    $('#giliran-semula').addEventListener('click', function () { S.set('giliran', []); hasil.textContent = 'Giliran diset semula.'; });
  }

  /* ---------- rubrik dan rekod guru ---------- */
  var borang = $('#borang-rekod'), jadual = $('#jadual-rekod');
  if (borang && jadual) {
    var KR = JSON.parse(borang.getAttribute('data-kriteria')), MARKAH = borang.getAttribute('data-skala') === 'markah';
    var RK = 'rekod' + (borang.getAttribute('data-kunci-rekod') || ''), FAIL = borang.getAttribute('data-fail') || 'rekod-kobik.csv';
    var tarikh = borang.elements.tarikh;
    if (!tarikh.value) { var hari = new Date(); hari.setMinutes(hari.getMinutes() - hari.getTimezoneOffset()); tarikh.value = hari.toISOString().slice(0, 10); }   // tarikh tempatan
    var jumlah = function (r) {
      if (!MARKAH) return '';
      var n = 0, b = 0;
      r.k.forEach(function (v) { if (v === '' || v === null) b++; else n += Number(v); });
      return n + '/' + (20 - b * 4) + (b ? ' (' + b + ' belum ditaksir)' : '');
    };
    var paparan = function () {
      var rek = S.get(RK, []);
      jadual.textContent = '';
      if (!rek.length) { jadual.appendChild(el('p', { class: 'kecil', text: 'Belum ada rekod.' })); return; }
      var t = el('table'), h = el('tr');
      ['Kod', 'Kelas', 'Minggu', 'Tarikh'].concat(KR.map(function (_, j) { return 'K' + (j + 1); }), (MARKAH ? ['Jumlah'] : []).concat(['Bantuan', 'Catatan', ''])).forEach(function (x) { h.appendChild(el('th', { scope: 'col', text: x })); });
      t.appendChild(el('thead', null, [h]));
      var tb = el('tbody');
      rek.forEach(function (r, j) {
        var tr = el('tr');
        [r.kod, r.kelas, r.minggu, r.tarikh].concat(r.k.map(function (v) { return v === '' ? '–' : v; }), (MARKAH ? [jumlah(r)] : []).concat([r.bantuan, r.catatan])).forEach(function (x) { tr.appendChild(el('td', { text: String(x || '') })); });
        var pd = el('button', { type: 'button', class: 'kecil-btn', 'aria-label': 'Padam rekod ' + r.kod, text: 'Padam' });
        pd.addEventListener('click', function () {
          if (!window.confirm('Padam rekod ' + r.kod + '? Tindakan ini tidak boleh dibatalkan.')) return;
          var a = S.get(RK, []); a.splice(j, 1); S.set(RK, a); paparan();
        });
        tr.appendChild(el('td', null, [pd]));
        tb.appendChild(tr);
      });
      t.appendChild(tb);
      jadual.appendChild(el('div', { class: 'gulung' }, [t]));
    };
    borang.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var f = borang.elements;
      var r = {
        kod: f.kod.value.trim(), kelas: f.kelas.value.trim(), tarikh: f.tarikh.value,
        minggu: borang.getAttribute('data-minggu'), tahap: borang.getAttribute('data-bantuan'),
        k: KR.map(function (_, n) { return f['k' + (n + 1)].value; }),
        bantuan: f.bantuan.value.trim(), catatan: f.catatan.value.trim()
      };
      if (!r.kod) { f.kod.focus(); return; }
      var a = S.get(RK, []); a.push(r); S.set(RK, a);
      ['kod', 'bantuan', 'catatan'].forEach(function (k) { f[k].value = ''; });
      KR.forEach(function (_, n) { f['k' + (n + 1)].value = ''; });
      $('#status-rekod').textContent = 'Rekod ' + r.kod + ' disimpan.';
      paparan();
      f.kod.focus();
    });
    $('#muat-csv').addEventListener('click', function () {
      var rek = S.get(RK, []);
      if (!rek.length) { $('#status-rekod').textContent = 'Belum ada rekod untuk dimuat turun.'; return; }
      var q = function (x) { return '"' + String(x == null ? '' : x).replace(/"/g, '""') + '"'; };
      var baris = [['Kod murid', 'Kelas', 'Minggu', 'Tahap bantuan', 'Tarikh'].concat(KR, MARKAH ? ['Jumlah'] : [], ['Bantuan diberikan', 'Catatan']).map(q).join(',')];
      rek.forEach(function (r) { baris.push([r.kod, r.kelas, r.minggu, r.tahap, r.tarikh].concat(r.k.map(function (v) { return v === '' ? 'Belum ditaksir' : v; }), MARKAH ? [jumlah(r)] : [], [r.bantuan, r.catatan]).map(q).join(',')); });
      var blob = new Blob(['﻿' + baris.join('\r\n')], { type: 'text/csv;charset=utf-8' });
      var a = el('a', { href: URL.createObjectURL(blob), download: FAIL });
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
    });
    $('#padam-rekod').addEventListener('click', function () {
      if (!S.get(RK, []).length) return;
      if (!window.confirm('Padam SEMUA rekod murid dalam peranti ini? Tindakan ini tidak boleh dibatalkan.')) return;
      S.del(RK); paparan(); $('#status-rekod').textContent = 'Semua rekod dipadam.';
    });
    paparan();
  }
})();


// KOBIK: navigasi halaman demi halaman bagi semua laman KOBIK
// (cth. Minggu 1-5: 1 Arahan dan Situasi, 2 Komik, 3 Uji Kefahaman). Semua halaman berada dalam dokumen yang sama dan hanya disembunyikan, jadi jawapan murid tidak hilang
// apabila bertukar halaman (jawapan juga disimpan automatik dalam peranti). Tanpa JavaScript, semua halaman dipaparkan berturutan.
(function () {
  var badan = document.body;
  if (!badan.classList.contains('hal-minggu')) return;
  var hal = Array.prototype.slice.call(document.querySelectorAll('.langkah-hal'));
  var jumlah = hal.length;
  var kembali = document.querySelector('[data-kembali]'), seterus = document.querySelector('[data-seterusnya]');
  var kiraan = document.getElementById('kiraan');
  var tab = Array.prototype.slice.call(document.querySelectorAll('.penunjuk-langkah [data-ke]'));
  var hrefKembali = kembali.getAttribute('href'), hrefSeterus = seterus.getAttribute('href');
  var labelAkhir = seterus.getAttribute('data-label-akhir');
  var semasa = 0;
  badan.classList.add('mod-langkah');
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

  function dariHash() { var m = /^#langkah-(\d)$/.exec(location.hash); var n = m ? +m[1] : 1; return n >= 1 && n <= jumlah ? n : 1; }

  function pergi(n, fokus, rekod) {
    if (n === semasa) return;
    if (window.kobikHentiSuara) window.kobikHentiSuara();
    semasa = n;
    hal.forEach(function (h, k) { var ya = k + 1 === n; h.classList.toggle('aktif', ya); h.hidden = !ya; });
    tab.forEach(function (a) { if (+a.getAttribute('data-ke') === n) a.setAttribute('aria-current', 'step'); else a.removeAttribute('aria-current'); });
    kiraan.textContent = n + '/' + jumlah;
    kiraan.setAttribute('aria-label', 'Halaman ' + n + ' daripada ' + jumlah);
    kembali.setAttribute('href', n > 1 ? '#langkah-' + (n - 1) : hrefKembali);
    kembali.hidden = n === 1 && kembali.hasAttribute('data-tiada-sebelum');   // halaman utama tiada halaman sebelumnya
    seterus.setAttribute('href', n < jumlah ? '#langkah-' + (n + 1) : hrefSeterus);
    seterus.textContent = n < jumlah ? 'Seterusnya →' : labelAkhir;
    if (rekod) history.pushState(null, '', '#langkah-' + n);
    else history.replaceState(null, '', '#langkah-' + n);
    hal[n - 1].scrollTop = 0;
    window.scrollTo(0, 0);   // lompatan #langkah-n tidak menatal laman
    if (fokus) { var t = hal[n - 1].querySelector('[tabindex="-1"]'); if (t) t.focus({ preventScroll: true }); }
  }

  function klikLangkah(e, n) { e.preventDefault(); pergi(n, true, true); }
  kembali.addEventListener('click', function (e) { if (semasa > 1) klikLangkah(e, semasa - 1); });
  seterus.addEventListener('click', function (e) { if (semasa < jumlah) klikLangkah(e, semasa + 1); });
  tab.forEach(function (a) { a.addEventListener('click', function (e) { klikLangkah(e, +a.getAttribute('data-ke')); }); });
  window.addEventListener('popstate', function () { pergi(dariHash(), true, false); });
  window.addEventListener('hashchange', function () { pergi(dariHash(), true, false); });

  // Kekunci anak panah kiri/kanan untuk bertukar halaman (kecuali semasa menaip).
  document.addEventListener('keydown', function (e) {
    if (e.altKey || e.ctrlKey || e.metaKey || document.querySelector('dialog[open]')) return;
    var t = e.target.tagName;
    if (t === 'TEXTAREA' || t === 'INPUT' || t === 'SELECT' || e.target.isContentEditable) return;
    if (e.key === 'ArrowRight' && semasa < jumlah) pergi(semasa + 1, true, true);
    if (e.key === 'ArrowLeft' && semasa > 1) pergi(semasa - 1, true, true);
  });

  /* ---------- tetingkap: Lihat Komik dan Ruangan Guru ---------- */
  var komik = document.querySelector('.komik'), asalKomik = document.getElementById('tempat-komik');
  var dk = document.getElementById('dialog-komik'), pembuka = null;
  function buka(d, dari) { if (!d || d.open) return; pembuka = dari || document.activeElement; if (d.showModal) d.showModal(); else d.setAttribute('open', ''); }
  Array.prototype.forEach.call(document.querySelectorAll('dialog.tetingkap'), function (d) {
    d.addEventListener('close', function () {
      if (d === dk) { if (window.kobikHentiSuara) window.kobikHentiSuara(); asalKomik.appendChild(komik); }
      if (pembuka && pembuka.focus) pembuka.focus();
    });
    d.addEventListener('click', function (e) { if (e.target === d) d.close(); });   // klik di luar kotak menutup tetingkap
    Array.prototype.forEach.call(d.querySelectorAll('[data-tutup]'), function (b) { b.addEventListener('click', function () { d.close(); }); });
  });
  // Komik yang sama dipindahkan ke dalam tetingkap supaya butang suara dan pratonton dialog terus berfungsi.
  window.kobikLihatKomik = function (dari) {
    if (!dk) return;
    if (window.kobikHentiSuara) window.kobikHentiSuara();
    dk.querySelector('.isi-komik').appendChild(komik);
    buka(dk, dari);
  };
  Array.prototype.forEach.call(document.querySelectorAll('[data-lihat-komik]'), function (b) {
    b.addEventListener('click', function () { window.kobikLihatKomik(b); });
  });
  Array.prototype.forEach.call(document.querySelectorAll('[data-buka-dialog]'), function (b) {
    b.addEventListener('click', function () { buka(document.getElementById(b.getAttribute('data-buka-dialog')), b); });
  });

  pergi(dariHash(), false, false);
})();
