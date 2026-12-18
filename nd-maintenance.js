/**
 * Mode maintenance realtime.
 * Founder mengatur di Ruangan Founder → nd_settings/maintenance { on, pesan }.
 * Semua halaman dialihkan ke maintenance.html, kecuali:
 *  - founder (ruangan founder tetap bisa dibuka)
 *  - login.html & founder.html (agar founder bisa masuk dan mematikan maintenance)
 */
(function () {
  var FOUNDER_EMAIL = 'raffliraffli649@gmail.com';
  // Nama halaman tanpa .html (URL bersih: /akun, /founder) supaya halaman login tidak ikut terkunci
  var EXEMPT = ['founder', 'login', 'register', 'akun', 'maintenance', 'admin', 'admin-chat'];
  var page = (location.pathname.split('/').pop() || 'home').toLowerCase().replace(/\.html$/, '') || 'home';
  if (EXEMPT.indexOf(page) >= 0 || page.indexOf('founder') === 0) return; // halaman founder-* selalu bisa dibuka founder
  if (!window.NDDB) return;

  var maintOn = null;
  var isFounder = false;
  var authReady = false; // jangan putuskan apa-apa sebelum status login pulih

  function go() {
    if (!authReady) return;                       // tunggu status login pulih dulu
    if (maintOn && page !== 'maintenance') location.replace('maintenance.html');
  }

  function start() {
    var auth = NDDB.auth();
    if (!auth) return;
    auth.onAuthStateChanged(function (u) {
      isFounder = !!u && String(u.email || '').toLowerCase() === FOUNDER_EMAIL;
      authReady = true;
      go();
    });
    NDDB.on('nd_settings/maintenance', function (v) {
      maintOn = !!(v && v.on === true);
      go();
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    try { start(); } catch (e) {}
  });
})();
