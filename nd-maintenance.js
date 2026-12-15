/**
 * Mode maintenance realtime.
 * Founder mengatur di Ruangan Founder → nd_settings/maintenance { on, pesan }.
 * Semua halaman dialihkan ke maintenance.html, kecuali:
 *  - founder (ruangan founder tetap bisa dibuka)
 *  - login.html & founder.html (agar founder bisa masuk dan mematikan maintenance)
 */
(function () {
  var FOUNDER_EMAIL = 'raffliraffli649@gmail.com';
  var EXEMPT = ['founder.html', 'login.html', 'register.html', 'maintenance.html', 'admin.html', 'admin-chat.html'];
  var page = (location.pathname.split('/').pop() || 'home.html').toLowerCase();
  if (!page) page = 'home.html';
  if (EXEMPT.indexOf(page) >= 0) return;
  if (!window.NDDB) return;

  var maintOn = null;
  var isFounder = false;
  var authReady = false; // jangan putuskan apa-apa sebelum status login pulih

  function go() {
    if (!authReady || isFounder) return;          // founder selalu bisa masuk semua halaman
    if (maintOn && page !== 'maintenance.html') location.replace('maintenance.html');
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
