/**
 * Gate + pengingat masa sewa Sewabot.
 *
 * - Halaman bot memilih jenis layanan lewat <body data-bot="wa"> atau <body data-bot="tg">.
 *   Kalau tidak diisi, dianggap "wa".
 * - Bot hanya bisa dipakai kalau layanan jenis itu masih aktif
 *   (nd_users/{uid}/botSub/{wa|tg}.until > sekarang). Founder & owner bebas.
 * - Saat sisa masa sewa mencapai 3 hari, 1 hari, 1 jam, dan 10 menit, muncul banner
 *   dan notifikasi HP (kalau notifikasi sudah diaktifkan di Akun). Tiap ambang hanya
 *   sekali per periode langganan. Perpanjangan membuat periode baru, jadi pengingat aktif lagi.
 * - Halaman langganan-bot.html tidak memakai redirect: set window.NDBOT_NOGATE = true
 *   sebelum memuat file ini.
 *
 * Catatan: pengingat jalan saat website dibuka. Notifikasi saat website tertutup butuh
 * penjadwal di server (belum ada).
 */
(function () {
  var DAY = 86400000, HOUR = 3600000, MIN = 60000;
  var NOGATE = window.NDBOT_NOGATE === true;
  var KIND = (document.body && document.body.getAttribute('data-bot')) || 'wa';
  if (KIND !== 'tg') KIND = 'wa';
  var LANG = 'langganan-bot.html';
  var LABEL = { wa: 'Bot WhatsApp', tg: 'Bot Telegram' };
  var STEPS = [
    { id: '3hari', ms: 3 * DAY, text: 'Masa sewa tinggal 3 hari lagi.' },
    { id: '1hari', ms: DAY, text: 'Masa sewa tinggal 1 hari lagi.' },
    { id: '1jam', ms: HOUR, text: 'Masa sewa tinggal 1 jam lagi.' },
    { id: '10menit', ms: 10 * MIN, text: 'Masa sewa tinggal 10 menit lagi!' }
  ];

  var state = { user: null, data: null, timer: null, hooks: [] };

  function go(u) { try { location.replace(u); } catch (e) { location.href = u; } }

  function untilOf(data, kind) {
    var k = kind || KIND;
    return Number(data && data.botSub && data.botSub[k] && data.botSub[k].until) || 0;
  }

  function fmt(ms) {
    if (ms <= 0) return 'habis';
    var d = Math.floor(ms / DAY), h = Math.floor((ms % DAY) / HOUR), m = Math.floor((ms % HOUR) / MIN);
    var s = '';
    if (d) s += d + ' hari ';
    if (d || h) s += h + ' jam ';
    s += Math.max(m, 0) + ' menit';
    return s;
  }

  function isStaff(data) {
    return !!(data && (data.role === 'founder' || data.role === 'owner'));
  }

  function banner(text, tone) {
    var el = document.getElementById('ndSubBanner');
    if (!text) { if (el) el.hidden = true; return; }
    if (!el) {
      el = document.createElement('div');
      el.id = 'ndSubBanner';
      el.setAttribute('role', 'status');
      el.style.cssText = 'margin:10px 16px;padding:10px 12px;border:2.5px solid #111;border-radius:12px;' +
        'box-shadow:3px 3px 0 #111;font:700 13px "Courier New",monospace;color:#111;line-height:1.4;';
      var host = document.querySelector('.lb-wrap') || document.querySelector('main') || document.body;
      host.insertBefore(el, host.firstChild);
    }
    el.style.background = tone === 'habis' ? '#FFB3B3' : '#FFD600';
    el.textContent = text;
    el.hidden = false;
  }

  function notifyOnce(user, data, kind, step) {
    var until = untilOf(data, kind);
    var key = 'nd_sub_warn:' + user.uid + ':' + kind + ':' + until + ':' + step.id;
    try { if (localStorage.getItem(key)) return; localStorage.setItem(key, '1'); } catch (e) {}
    var title = LABEL[kind] + ' hampir habis';
    if (window.NDPush && NDPush.notify) {
      NDPush.notify(user.uid, title, step.text + ' Perpanjang di menu Sewabot.', LANG + '#layanan');
    }
    try {
      if (window.Notification && Notification.permission === 'granted') {
        new Notification(title, { body: step.text });
      }
    } catch (e) {}
  }

  function checkKind(user, data, kind, showBanner) {
    var until = untilOf(data, kind);
    var left = until - Date.now();
    if (left <= 0) {
      if (showBanner) {
        if (!NOGATE) go(LANG + '?habis=' + kind + '#layanan');
      }
      return null;
    }
    var due = null;
    for (var i = 0; i < STEPS.length; i++) {
      if (left <= STEPS[i].ms) due = STEPS[i];
    }
    if (due) {
      notifyOnce(user, data, kind, due);
      return LABEL[kind] + ': ' + due.text + ' (sisa ' + fmt(left) + ')';
    }
    return null;
  }

  // Keputusan utama: dipanggil setiap ada perubahan data dan tiap 30 detik.
  function evaluate() {
    var user = state.user, data = state.data;
    if (!user || !data) return;
    if (isStaff(data)) { banner(''); return; }

    if (NOGATE) {
      // Halaman langganan: cek kedua jenis layanan, banner diurus halaman itu sendiri.
      checkKind(user, data, 'wa', false);
      checkKind(user, data, 'tg', false);
      return;
    }

    var until = untilOf(data);
    if (until - Date.now() <= 0) {
      go(LANG + '?habis=' + KIND + '#layanan');
      return;
    }
    var msg = checkKind(user, data, KIND, true);
    banner(msg ? '⏳ ' + msg : '');
  }

  function onUser(user) {
    state.user = user;
    if (!user) {
      if (!NOGATE) go('login.html?next=' + encodeURIComponent(location.pathname.split('/').pop() + location.hash));
      return;
    }
    var db = window.NDDB && NDDB.db && NDDB.db();
    if (!db) return; // offline: biarkan, maintenance gate tetap jalan
    db.ref('nd_users/' + user.uid).on('value', function (snap) {
      state.data = snap.val() || {};
      state.hooks.forEach(function (fn) { try { fn(state.data); } catch (e) {} });
      evaluate();
    });
  }

  function start() {
    if (window.VoxyyAuth && VoxyyAuth.onAuthChange) VoxyyAuth.onAuthChange(onUser);
    else if (window.firebase && firebase.auth) firebase.auth().onAuthStateChanged(onUser);
    else onUser(null);
    state.timer = setInterval(evaluate, 30000);
  }

  window.NDSub = {
    kind: KIND,
    untilOf: untilOf,
    fmt: fmt,
    isStaff: isStaff,
    // Dipakai halaman langganan untuk menampilkan status realtime.
    watch: function (fn) { state.hooks.push(fn); if (state.data) fn(state.data); },
    banner: banner
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
