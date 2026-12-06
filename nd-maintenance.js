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

  function go() {
    if (maintOn && !isFounder) {
      if (page !== 'maintenance.html') location.replace('maintenance.html');
    }
  }

  function start() {
    var auth = NDDB.auth();
    if (!auth) return;
    // Tunggu status login dulu, baru putuskan (supaya founder tidak ikut terkunci)
    auth.onAuthStateChanged(function (u) {
      isFounder = !!u && String(u.email || '').toLowerCase() === FOUNDER_EMAIL;
      if (!u || isFounder) { go(); }
      if (!u) {
        // tamu juga dihitung; go() dipanggil lagi saat data maintenance datang
      }
      if (u && !isFounder) {
        NDDB.db().ref('nd_users/' + u.uid + '/role').once('value').then(function (s) {
          if (s.val() === 'founder') isFounder = true;
          go();
        }).catch(function () { go(); });
      }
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
