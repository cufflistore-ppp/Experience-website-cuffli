/**
 * v2.0.0: Notifikasi HP (Web Push via Firebase Cloud Messaging).
 * - Pengguna tekan "Aktifkan notifikasi HP" → token disimpan di nd_push/{uid}
 *   (founder juga di nd_push_staff supaya dapat notif order / chat / reaction baru).
 * - Pengiriman lewat /api/notify (butuh env FIREBASE_SERVICE_ACCOUNT di Vercel).
 * - VAPID key dibaca dari nd_settings/push/vapidKey (diisi dari Firebase Console).
 */
(function () {
  var FOUNDER = 'raffliraffli649@gmail.com';
  var MSG_SRC = 'https://www.gstatic.com/firebasejs/10.14.1/firebase-messaging-compat.js';

  function supported() { return 'Notification' in window && 'serviceWorker' in navigator && 'PushManager' in window; }
  function loadMessaging() {
    return new Promise(function (resolve, reject) {
      if (window.firebase && firebase.messaging) return resolve();
      var s = document.createElement('script');
      s.src = MSG_SRC; s.onload = resolve; s.onerror = function () { reject(new Error('Gagal memuat Firebase Messaging')); };
      document.head.appendChild(s);
    });
  }
  function keyOf(token) {
    var h = 0; for (var i = 0; i < token.length; i++) h = (h * 31 + token.charCodeAt(i)) >>> 0;
    return 't' + h.toString(36) + token.slice(-6).replace(/[^\w]/g, '');
  }
  function toast(msg) {
    try { alert(msg); } catch (e) {}
  }

  async function enable() {
    if (!supported()) throw new Error('Browser ini tidak mendukung notifikasi HP. Coba Chrome di Android.');
    var user = firebase.auth().currentUser;
    if (!user) throw new Error('Login dulu');
    var perm = await Notification.requestPermission();
    if (perm !== 'granted') throw new Error('Izin notifikasi ditolak. Aktifkan lewat pengaturan browser.');
    await loadMessaging();
    var reg = await navigator.serviceWorker.register('firebase-messaging-sw.js');
    var vapid = null;
    try { vapid = (await firebase.database().ref('nd_settings/push/vapidKey').once('value')).val(); } catch (e) {}
    if (!vapid) { console.warn('VAPID kosong: isi nd_settings/push/vapidKey'); throw new Error('Notifikasi HP belum tersedia. Hubungi admin.'); }
    var messaging = firebase.messaging();
    var token = await messaging.getToken({ vapidKey: vapid, serviceWorkerRegistration: reg });
    if (!token) throw new Error('Token notifikasi tidak didapat');
    var data = { token: token, at: Date.now(), email: user.email || '' };
    var k = keyOf(token);
    await firebase.database().ref('nd_push/' + user.uid + '/' + k).set(data);
    if ((user.email || '').toLowerCase() === FOUNDER) {
      await firebase.database().ref('nd_push_staff/' + k).set(data);
    }
    messaging.onMessage(function (p) {
      var d = p.data || {};
      try { new Notification(d.title || 'Nailong Digital', { body: d.body || '', icon: 'nd-logo-search.png' }); } catch (e) {}
    });
    return true;
  }

  // Kirim notifikasi: to = 'founder' atau uid pengguna
  async function notify(to, title, body, url) {
    try {
      var user = firebase.auth().currentUser;
      if (!user) return;
      var idToken = await user.getIdToken();
      await fetch('/api/notify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + idToken },
        body: JSON.stringify({ to: to, title: title, body: body, url: url || 'riwayat.html' })
      });
    } catch (e) { /* notifikasi bersifat tambahan, jangan ganggu alur order */ }
  }

  // Notifikasi ke pembeli saat status order berubah (Proses / Sukses / ACC)
  async function notifyOrder(orderKey, status) {
    try {
      var snap = await firebase.database().ref('orders/' + orderKey).once('value');
      var o = snap.val() || {};
      if (!o.uid) return;
      var t = {
        'Proses': ['Pesanan sedang diproses', 'Order ' + (o.kode || '') + ' sedang dikerjakan.'],
        'Sukses': ['Pesanan selesai ✅', 'Order ' + (o.kode || '') + ' (' + (o.paket || 'pesanan') + ') sudah sukses.'],
        'ACC': ['Pesanan di-ACC', 'Order ' + (o.kode || '') + ' sudah di-ACC admin.']
      }[status] || ['Update pesanan', 'Status ' + (o.kode || '') + ': ' + status];
      await notify(o.uid, t[0], t[1], 'riwayat.html');
    } catch (e) {}
  }

  window.NDPush = { enable: enable, notify: notify, notifyOrder: notifyOrder, supported: supported, toast: toast };
})();
