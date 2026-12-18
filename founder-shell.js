/* v2.0.28: modul bersama halaman founder — gate akses + helper data */
(function () {
  var NDF = (window.NDF = {});
  NDF.esc = function (v) { return String(v == null ? '' : v).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  NDF.rupiah = function (n) { return 'Rp ' + Number(n || 0).toLocaleString('id-ID'); };
  NDF.get = async function (path) { try { var s = await firebase.database().ref(path).once('value'); return s.val(); } catch (e) { return null; } };
  NDF.set = function (path, val) { return firebase.database().ref(path).set(val); };
  NDF.update = function (path, val) { return firebase.database().ref(path).update(val); };
  NDF.on = function (path, cb) { try { firebase.database().ref(path).on('value', function (s) { cb(s.val()); }); } catch (e) {} };
  function lock(show, msg) {
    var l = document.getElementById('lock'), p = document.getElementById('panel');
    if (l) { l.style.display = show ? 'block' : 'none'; var t = l.querySelector('p'); if (t && msg) t.textContent = msg; }
    if (p) p.style.display = show ? 'none' : 'block';
  }
  // gate: hanya email founder; fn dipanggil sekali setelah login founder terbaca
  NDF.gate = function (fn) {
    var started = false;
    firebase.auth().onAuthStateChanged(function (u) {
      if (!u) { lock(true, 'Login dulu dengan akun founder'); return; }
      if (!NDRoles.isFounder(u)) { lock(true, 'Hanya Role Founder'); return; }
      lock(false);
      if (!started) { started = true; try { fn(u); } catch (e) { console.error(e); } }
    });
  };
})();
