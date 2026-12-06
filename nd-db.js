/**
 * NDDB — helper kecil di atas Firebase Realtime DB (dipakai halaman baru).
 * Memakai FIREBASE_CONFIG dari global-orders.js.
 */
(function () {
  function ensure() {
    if (typeof firebase === 'undefined') return false;
    if (!firebase.apps.length && typeof FIREBASE_CONFIG !== 'undefined') {
      firebase.initializeApp(FIREBASE_CONFIG);
    }
    return firebase.apps.length > 0;
  }
  window.NDDB = {
    ready: ensure,
    db: function () { return ensure() ? firebase.database() : null; },
    auth: function () { return ensure() ? firebase.auth() : null; },
    /** Ambil sekali. Mengembalikan Promise<any> */
    get: function (path) {
      var d = this.db();
      if (!d) return Promise.resolve(null);
      return d.ref(path).once('value').then(function (s) { return s.val(); });
    },
    /** Dengarkan perubahan realtime. Mengembalikan fungsi untuk berhenti. */
    on: function (path, cb) {
      var d = this.db();
      if (!d) { cb(null); return function () {}; }
      var ref = d.ref(path);
      var handler = function (s) { cb(s.val()); };
      ref.on('value', handler);
      return function () { ref.off('value', handler); };
    },
    /** Role user yang sedang login (Promise<string>) */
    myRole: function () {
      var a = this.auth();
      if (!a) return Promise.resolve('pengunjung');
      return new Promise(function (resolve) {
        var off = a.onAuthStateChanged(function (u) {
          off();
          if (!u) return resolve('pengunjung');
          if (String(u.email || '').toLowerCase() === 'raffliraffli649@gmail.com') return resolve('founder');
          firebase.database().ref('nd_users/' + u.uid + '/role').once('value')
            .then(function (s) { resolve(s.val() || 'pengunjung'); })
            .catch(function () { resolve('pengunjung'); });
        });
      });
    }
  };
})();
