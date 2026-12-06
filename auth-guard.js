/**
 * Auth guard — login sekali, tidak spam redirect.
 * Halaman bebas (game, music, baca, tema, login, register): tidak paksa login.
 * Halaman order (joki, topup, dll): wajib login, tapi hormati session yang sudah ada.
 */
(function () {
  var FREE = [
    'login.html', 'register.html', 'game.html', 'play.html', 'music.html',
    'baca.html', 'tema.html', 'home.html', 'channel.html', 'donasi.html',
    'leaderboard.html', 'tools.html', 'home.html', 'home.html', 'landing.html',
    'rental.html', 'hubungi.html', 'maintenance.html', 'akun.html', 'botwa.html', 'antrian.html'
  ];
  var path = (location.pathname || '').split('/').pop() || 'home.html';
  path = path.toLowerCase();

  function isFree() {
    if (!path || path === '' || path === '/') return true;
    for (var i = 0; i < FREE.length; i++) {
      if (path === FREE[i] || path.endsWith('/' + FREE[i])) return true;
    }
    // root domain
    if (path.indexOf('.') < 0) return true;
    return false;
  }

  function loggedFlag() {
    try { return localStorage.getItem('nailong_logged_in') === '1'; } catch (e) { return false; }
  }

  function currentUser() {
    try {
      if (window.VoxyyAuth && VoxyyAuth.getCurrentUser) {
        var u = VoxyyAuth.getCurrentUser();
        if (u) return u;
      }
      if (typeof firebase !== 'undefined' && firebase.auth) {
        return firebase.auth().currentUser || null;
      }
    } catch (e) {}
    return null;
  }

  function markLogged() {
    try {
      localStorage.setItem('nailong_logged_in', '1');
      sessionStorage.removeItem('nailong_login_gate');
    } catch (e) {}
  }

  // Selalu pantau auth → set flag, jangan paksa logout visual
  function bindAuthWatcher() {
    function onUser(user) {
      if (user) markLogged();
    }
    if (window.VoxyyAuth && VoxyyAuth.onAuthChange) {
      VoxyyAuth.onAuthChange(onUser);
      return true;
    }
    try {
      if (typeof firebase !== 'undefined' && firebase.auth) {
        firebase.auth().onAuthStateChanged(onUser);
        return true;
      }
    } catch (e) {}
    return false;
  }

  // Halaman bebas: tidak pernah redirect login
  if (isFree()) {
    var tries = 0;
    var t = setInterval(function () {
      tries++;
      if (bindAuthWatcher() || tries > 20) clearInterval(t);
    }, 250);
    // restore flag jika firebase masih punya user
    setTimeout(function () {
      if (currentUser()) markLogged();
    }, 800);
    return;
  }

  // Halaman terproteksi: tunggu status login pertama dari Firebase (sesi dipulihkan dulu)
  function goLogin() {
    try { sessionStorage.setItem('nailong_return_after_login', location.pathname.split('/').pop() + location.search + location.hash); } catch (e) {}
    location.replace('login.html');
  }
  if (!window.VoxyyAuth || !VoxyyAuth.onAuthChange) return;
  VoxyyAuth.onAuthChange(function (user) {
    if (user) { markLogged(); return; }
    try { localStorage.removeItem('nailong_logged_in'); } catch (e) {}
    goLogin();
  });
})();
