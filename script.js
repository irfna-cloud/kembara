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
