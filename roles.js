/**
 * Nailong Digital — Role & Partner system
 * Roles: founder | owner | partner | paid_promote | buyer_sultan | pengunjung
 * Data di Firebase RTDB agar tidak hilang saat update website.
 */
(function () {
  // 6 role: founder, owner (diangkat founder), partner, paid_promote, buyer_sultan, pengunjung
  var ROLES = {
    founder: { label: 'Founder', color: '#111' },
    owner: { label: 'Owner', color: '#111' },
    partner: { label: 'Partner', color: '#FF8C00' },
    paid_promote: { label: 'Paid Promote', color: '#FFD600' },
    buyer_sultan: { label: 'Buyer Sultan', color: '#c9a227' },
    pengunjung: { label: 'Pengunjung', color: '#555' }
  };

  // role lama (buyer_sultan_1/2/3) dianggap buyer_sultan
  function normRole(r) {
    r = String(r || '');
    if (r.indexOf('buyer_sultan') === 0) return 'buyer_sultan';
    return ROLES[r] ? r : 'pengunjung';
  }

  function emailKey(e) {
    return String(e || '').trim().toLowerCase().replace(/[.#$\[\]\/]/g, '_');
  }

  var FOUNDER_EMAILS = [
    'raffliraffli649@gmail.com'
  ];

  var PRICE = { partner: 150000 };

  function db() {
    try {
      if (typeof firebase === 'undefined') return null;
      if (!firebase.apps.length && window.VoxyyOrders && window.VoxyyOrders.FIREBASE_CONFIG) {
        firebase.initializeApp(window.VoxyyOrders.FIREBASE_CONFIG);
      }
      return firebase.database();
    } catch (e) { return null; }
  }

  function uidOf(user) {
    return user && (user.uid || user.id) || null;
  }

  function isFounder(user) {
    if (!user) return false;
    var em = String(user.email || '').toLowerCase();
    if (FOUNDER_EMAILS.indexOf(em) >= 0) return true;
    return false;
  }

  // Batas daftar: 1 perangkat maksimal 2 akun baru (anti bot). Login tetap bebas.
  var SIGNUP_CAP = 2;
  function deviceId() {
    try {
      var id = localStorage.getItem('nd_device_id');
      if (!id) {
        id = 'd' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
        localStorage.setItem('nd_device_id', id);
      }
      return id;
    } catch (e) { return 'd_nostorage'; }
  }
  async function claimSignupSlot(uid) {
    var base = db().ref('nd_device_signups/' + deviceId());
    var snap = await base.once('value');
    var list = snap.val() || {};
    if (list[uid]) return true;
    if (Object.keys(list).length >= SIGNUP_CAP) return false;
    await base.child(uid).set(Date.now());
    return true;
  }

  async function ensureUserProfile(user) {
    if (!user || !db()) return null;
    var uid = uidOf(user);
    var ref = db().ref('nd_users/' + uid);
    var snap = await ref.once('value');
    var cur = snap.val() || {};
    if (!cur.createdAt && !isFounder(user)) {
      var okSlot = false;
      try { okSlot = await claimSignupSlot(uid); } catch (e) { okSlot = true; }
      if (!okSlot) {
        try { await user.delete(); } catch (e) { try { await firebase.auth().signOut(); } catch (e2) {} }
        throw new Error('Batas daftar akun di perangkat ini (maks 2 akun) sudah tercapai.');
      }
    }
    var role = normRole(cur.role);
    var em = String(user.email || '').toLowerCase();
    if (role === 'owner' || role === 'pengunjung') {
      // owner diangkat founder lewat email (nd_owners/{email})
      var ownSnap = em ? await db().ref('nd_owners/' + emailKey(em)).once('value') : null;
      role = (ownSnap && ownSnap.val()) ? 'owner' : (role === 'owner' ? 'pengunjung' : role);
    }
    if (isFounder(user)) role = 'founder';
    var patch = {
      uid: uid,
      email: user.email || cur.email || '',
      name: user.displayName || cur.name || 'User',
      photo: user.photoURL || cur.photo || '',
      role: role,
      updatedAt: Date.now()
    };
    if (!cur.createdAt) patch.createdAt = Date.now();
    if (!cur.idPublic) patch.idPublic = 'ND' + String(uid).slice(-6).toUpperCase();
    await ref.update(patch);
    try {
      var cache = JSON.parse(localStorage.getItem('nd_profile_cache') || '{}');
      cache[uid] = { name: patch.name, photo: patch.photo, role: patch.role };
      localStorage.setItem('nd_profile_cache', JSON.stringify(cache));
    } catch (e) {}
    return Object.assign({}, cur, patch);
  }

  async function appointOwner(email) {
    if (!db()) throw new Error('Database offline');
    var k = emailKey(email);
    if (!k || k.indexOf('@') < 0) throw new Error('Email tidak valid');
    await db().ref('nd_owners/' + k).set({ email: String(email).trim().toLowerCase(), at: Date.now() });
  }

  async function removeOwner(email) {
    if (!db()) throw new Error('Database offline');
    await db().ref('nd_owners/' + emailKey(email)).remove();
  }

  async function listOwners() {
    if (!db()) return [];
    var snap = await db().ref('nd_owners').once('value');
    var all = snap.val() || {};
    return Object.keys(all).map(function (k) { return all[k]; });
  }

  async function getProfile(uid) {
    if (!uid || !db()) return null;
    var snap = await db().ref('nd_users/' + uid).once('value');
    return snap.val();
  }

  async function setRole(uid, role, extra) {
    if (!uid || !db()) return;
    var data = Object.assign({ role: role, roleUpdatedAt: Date.now() }, extra || {});
    await db().ref('nd_users/' + uid).update(data);
  }

  // v2.0.28: kuota pendaftar Partner per siklus (diatur founder di nd_settings/partner)
  // cfg: { harga, max, cycleDays, base } — base = waktu mulai siklus (ms), di-reset founder
  async function partnerSlotInfo() {
    var cfg = {};
    try { cfg = (await db().ref('nd_settings/partner').once('value')).val() || {}; } catch (e) {}
    var harga = Number(cfg.harga) || PRICE.partner;
    var max = Number(cfg.max) || 0;               // 0 = tanpa batas
    var days = Number(cfg.cycleDays) || 30;
    var period = days * 86400000;
    var base = Number(cfg.base) || 0;
    var now = Date.now();
    var info = { harga: harga, max: max, days: days, enabled: max > 0 && base > 0, used: 0, open: true, start: 0, next: 0 };
    if (!info.enabled) return info;
    var idx = Math.floor((now - base) / period);
    info.start = base + idx * period;
    info.next = info.start + period;
    var all = {};
    try { all = (await db().ref('nd_applications').once('value')).val() || {}; } catch (e) {}
    Object.keys(all).forEach(function (k) {
      var a = all[k] || {};
      if (a.type === 'partner' && a.status !== 'rejected' && (Number(a.createdAt) || 0) >= info.start) info.used++;
    });
    info.open = info.used < max;
    return info;
  }

  async function submitApplication(type, payload) {
    if (!db()) throw new Error('Database offline');
    var id = 'app_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8);
    var row = Object.assign({}, payload, {
      id: id,
      type: type, // partner | paid_promote
      status: 'pending', // pending | approved | rejected
      createdAt: Date.now()
    });
    await db().ref('nd_applications/' + id).set(row);
    if (payload.uid) {
      await db().ref('nd_users/' + payload.uid).update({
        pendingApp: id,
        pendingAppType: type
      });
    }
    return id;
  }

  async function listApplications(type, status) {
    if (!db()) return [];
    var snap = await db().ref('nd_applications').once('value');
    var all = snap.val() || {};
    return Object.keys(all).map(function (k) { return all[k]; })
      .filter(function (a) {
        if (type && a.type !== type) return false;
        if (status && a.status !== status) return false;
        return true;
      })
      .sort(function (a, b) { return (b.createdAt || 0) - (a.createdAt || 0); });
  }

  async function approveApplication(appId, founderUid) {
    if (!db()) return;
    var ref = db().ref('nd_applications/' + appId);
    var snap = await ref.once('value');
    var app = snap.val();
    if (!app) throw new Error('Aplikasi tidak ditemukan');
    var role = app.type === 'partner' ? 'partner' : 'paid_promote';
    await ref.update({ status: 'approved', approvedAt: Date.now(), approvedBy: founderUid || '' });
    if (app.uid) {
      await setRole(app.uid, role, {
        storeEnabled: true,
        groupJoined: true,
        approvedAppId: appId
      });
    }
    return app;
  }

  async function rejectApplication(appId, reason) {
    if (!db()) return;
    await db().ref('nd_applications/' + appId).update({
      status: 'rejected',
      rejectedAt: Date.now(),
      rejectReason: reason || ''
    });
  }

  async function blacklistUser(uid, reason, evidence, byUid) {
    if (!db() || !uid) return;
    var profile = await getProfile(uid);
    var id = 'bl_' + Date.now();
    var row = {
      id: id,
      uid: uid,
      name: (profile && profile.name) || '',
      email: (profile && profile.email) || '',
      photo: (profile && profile.photo) || '',
      roleBefore: (profile && profile.role) || 'pengunjung',
      storeName: (profile && profile.storeName) || '',
      idents: (profile && profile.idents) || null,
      ktpUrl: (profile && profile.ktpUrl) || '',
      faceKtpUrl: (profile && profile.faceKtpUrl) || '',
      reason: reason || '',
      evidence: evidence || '',
      byUid: byUid || '',
      createdAt: Date.now()
    };
    await db().ref('nd_blacklist/' + id).set(row);
    // role back to pengunjung, close store, clear products flag
    await setRole(uid, 'pengunjung', {
      blacklisted: true,
      blacklistId: id,
      storeEnabled: false,
      storeClosed: true,
      groupJoined: false,
      productsHidden: true
    });
    // hide products
    try {
      var ps = await db().ref('nd_stores/' + uid + '/products').once('value');
      var products = ps.val() || {};
      Object.keys(products).forEach(function (pid) {
        db().ref('nd_stores/' + uid + '/products/' + pid).update({ hidden: true, blacklisted: true });
      });
      await db().ref('nd_stores/' + uid).update({ closed: true, closedAt: Date.now() });
    } catch (e) {}
    return id;
  }

  async function listBlacklist() {
    if (!db()) return [];
    var snap = await db().ref('nd_blacklist').once('value');
    var all = snap.val() || {};
    return Object.keys(all).map(function (k) { return all[k]; })
      .sort(function (a, b) { return (b.createdAt || 0) - (a.createdAt || 0); });
  }

  async function saveStore(uid, data) {
    if (!db() || !uid) return;
    var want = String((data && data.name) || '').trim().toLowerCase();
    if (want) {
      var all = (await db().ref('nd_stores').once('value')).val() || {};
      var dup = Object.keys(all).some(function (k) {
        if (k === uid) return false;
        var nm = String((all[k] && all[k].name) || '').trim().toLowerCase();
        return nm && nm === want;
      });
      if (dup) throw new Error('Nama toko sudah digunakan, pilih nama lain');
    }
    await db().ref('nd_stores/' + uid).update(Object.assign({}, data, { updatedAt: Date.now() }));
    await db().ref('nd_users/' + uid).update({
      storeName: data.name || '',
      storeBanner: data.banner || '',
      storePhoto: data.photo || ''
    });
  }

  async function updateLeaderboardSultans(top3) {
    // top3 = [{uid, name, photo, trxCount}, ...]
    if (!db() || !top3 || !top3.length) return;
    for (var i = 0; i < top3.length && i < 3; i++) {
      var t = top3[i];
      if (!t.uid) continue;
      var role = 'buyer_sultan';
      var cur = await getProfile(t.uid);
      if (cur && (cur.role === 'founder' || cur.role === 'owner' || cur.role === 'partner' || cur.role === 'paid_promote')) continue;
      await setRole(t.uid, role, { trxCount: t.trxCount || 0 });
    }
  }

  
  async function updateProfile(uid, patch) {
    if (!uid || !db()) throw new Error('Offline');
    var ref = db().ref('nd_users/' + uid);
    var snap = await ref.once('value');
    var cur = snap.val() || {};
    var changes = Number(cur.profileChangeCount || 0);
    var wantName = patch.name != null && String(patch.name).trim() && String(patch.name).trim() !== String(cur.name || '');
    var wantPhoto = patch.photo != null && String(patch.photo).trim() && String(patch.photo).trim() !== String(cur.photo || '');
    if (wantName || wantPhoto) {
      if (changes >= 3) throw new Error('Batas ganti profil sudah 3x. Tidak bisa ganti lagi.');
      changes += 1;
    }
    var data = {
      profileChangeCount: changes,
      profileUpdatedAt: Date.now()
    };
    if (patch.name != null) data.name = String(patch.name).trim().slice(0, 40);
    if (patch.photo != null) data.photo = String(patch.photo).trim();
    await ref.update(data);
    // sync chat/channel local members if any
    try {
      var m = JSON.parse(localStorage.getItem('nailong_channel_members') || '{}');
      if (m[uid]) {
        if (data.name) m[uid].name = data.name;
        if (data.photo) m[uid].photo = data.photo;
        localStorage.setItem('nailong_channel_members', JSON.stringify(m));
      }
    } catch (e) {}
    return Object.assign({}, cur, data);
  }

  async function postPartnerTestimoni(payload) {
    // payload: {uid, storeName, role, product, amount, tfPhoto, photo, name, trxCount}
    if (!db()) throw new Error('Offline');
    var id = 'tes_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7);
    var row = Object.assign({
      id: id,
      at: Date.now(),
      source: payload.source || 'auto'
    }, payload || {});
    await db().ref('nd_testimoni/' + id).set(row);
    // also mirror to local channel feed for UI that still reads local
    try {
      var feed = JSON.parse(localStorage.getItem('nailong_channel_feed') || '[]');
      feed.unshift({
        id: id,
        type: 'partner_trx',
        uid: row.uid || '',
        name: row.name || row.storeName || 'Partner',
        photo: row.photo || '',
        storeName: row.storeName || '',
        role: row.role || '',
        product: row.product || '',
        amount: row.amount || '',
        tfPhoto: row.tfPhoto || '',
        trxCount: row.trxCount || 0,
        text: (row.storeName ? row.storeName + ' · ' : '') + (row.product || 'TRX') + (row.amount ? ' · ' + row.amount : ''),
        at: row.at
      });
      localStorage.setItem('nailong_channel_feed', JSON.stringify(feed.slice(0, 200)));
    } catch (e) {}
    // bump trx count on user
    if (row.uid) {
      var p = await getProfile(row.uid);
      var n = Number((p && p.trxCount) || 0) + 1;
      await db().ref('nd_users/' + row.uid).update({ trxCount: n });
    }
    return id;
  }

  async function listTestimoni(limit) {
    if (!db()) return [];
    var snap = await db().ref('nd_testimoni').once('value');
    var all = snap.val() || {};
    return Object.keys(all).map(function (k) { return all[k]; })
      .sort(function (a, b) { return (b.at || 0) - (a.at || 0); })
      .slice(0, limit || 50);
  }

  window.NDRoles = {
    ROLES: ROLES,
    normRole: normRole,
    appointOwner: appointOwner,
    removeOwner: removeOwner,
    listOwners: listOwners,
    PRICE: PRICE,
    partnerSlotInfo: partnerSlotInfo,
    FOUNDER_EMAILS: FOUNDER_EMAILS,
    isFounder: isFounder,
    ensureUserProfile: ensureUserProfile,
    getProfile: getProfile,
    setRole: setRole,
    submitApplication: submitApplication,
    listApplications: listApplications,
    approveApplication: approveApplication,
    rejectApplication: rejectApplication,
    blacklistUser: blacklistUser,
    listBlacklist: listBlacklist,
    saveStore: saveStore,
    updateLeaderboardSultans: updateLeaderboardSultans,
    updateProfile: updateProfile,
    postPartnerTestimoni: postPartnerTestimoni,
    listTestimoni: listTestimoni,
    roleLabel: function (r) { return (ROLES[r] && ROLES[r].label) || r || 'Pengunjung'; }
  };
})();
