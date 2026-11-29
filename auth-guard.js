/**
 * Auth guard — login sekali, pindah halaman tanpa login ulang (kecuali logout).
 * FREE: halaman publik (home, login, register, leaderboard, channel, baca, tema, game/play demo).
 * Sisanya wajib login.
 */
(function () {
  var FREE = [
    'login.html', 'register.html', 'index.html',
    'leaderboard.html', 'channel.html', 'tema.html',
    'game.html', 'play.html', 'music.html', 'donasi.html', 'tentang.html'
  ];
  var path = (location.pathname || '').split('/').pop() || 'index.html';
  path = path.split('?')[0].toLowerCase();

  function isFree() {
    if (!path || path === '/' || path === '') return true;
    for (var i = 0; i < FREE.length; i++) {
      if (path === FREE[i]) return true;
    }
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

  function clearLogged() {
    try {
      localStorage.removeItem('nailong_logged_in');
      sessionStorage.removeItem('nailong_login_gate');
    } catch (e) {}
  }

  window.NDAuthGuard = {
    markLogged: markLogged,
    clearLogged: clearLogged,
    isLogged: function () { return !!(loggedFlag() || currentUser()); }
  };

  function bindAuthWatcher() {
    function onUser(user) {
      if (user) markLogged();
      else {
        // jangan clear flag di sini kecuali explicit logout — Firebase restore bisa null sebentar
      }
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

  if (isFree()) {
    var tries = 0;
    var t = setInterval(function () {
      tries++;
      if (bindAuthWatcher() || tries > 24) clearInterval(t);
    }, 250);
    setTimeout(function () { if (currentUser()) markLogged(); }, 600);
    return;
  }

  // Protected
  if (loggedFlag() || currentUser()) {
    markLogged();
    bindAuthWatcher();
    return;
  }

  var waited = 0;
  var iv = setInterval(function () {
    waited++;
    bindAuthWatcher();
    if (loggedFlag() || currentUser()) {
      markLogged();
      clearInterval(iv);
      return;
    }
    if (waited >= 16) {
      clearInterval(iv);
      try {
        if (sessionStorage.getItem('nailong_login_gate') === '1') return;
        sessionStorage.setItem('nailong_login_gate', '1');
      } catch (e) {}
      var next = encodeURIComponent(path || 'index.html');
      location.replace('login.html?next=' + next);
    }
  }, 250);
})();
