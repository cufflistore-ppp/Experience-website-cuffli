/**
 * Gate Sewabot: halaman bot hanya bisa dipakai kalau langganan aktif
 * (nd_users/{uid}/botSub/wa.until > sekarang). Founder & owner bebas.
 * Bot custom (botwa-custom / bot-custom.html) TIDAK pakai gate ini.
 */
(function () {
  var LOGIN = 'login.html?next=' + encodeURIComponent(location.pathname.split('/').pop() || 'botwa.html');
  function go(u) { try { location.replace(u); } catch (e) { location.href = u; } }

  function check(user) {
    if (!user) return go(LOGIN);
    var db = window.NDDB && NDDB.db && NDDB.db();
    if (!db) return; // offline: biarkan (maintenance gate tetap jalan)
    db.ref('nd_users/' + user.uid).once('value').then(function (snap) {
      var u = snap.val() || {};
      if (u.role === 'founder' || u.role === 'owner') return;
      var until = u.botSub && u.botSub.wa && Number(u.botSub.wa.until) || 0;
      if (until > Date.now()) return;
      go('langganan-bot.html');
    }).catch(function () {});
  }

  function start() {
    if (window.VoxyyAuth && VoxyyAuth.onAuthChange) VoxyyAuth.onAuthChange(check);
    else check(null);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
