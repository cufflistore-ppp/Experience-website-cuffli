/* Penampil data founder (read + hapus): bukti TF, hasil jaspost, pesanan & joki kontak, laporan. */
(function () {
  var NAMES = { bukti_tf: 'Bukti TF', jaspost: 'Hasil Jaspost', orders: 'Pesanan & Joki Kontak', laporan: 'Laporan' };
  var params = new URLSearchParams(location.search);
  var NODE = NAMES[params.get('n')] ? params.get('n') : 'orders';
  var rows = {}, q = '';
  var list = document.getElementById('lhList');
  var title = document.getElementById('lhTitle');
  title.textContent = NAMES[NODE];
  document.title = NAMES[NODE] + ' · Founder · 𝙽𝙰𝙸𝙻𝙾𝙽𝙶 𝙳𝙸𝙶𝙸𝚃𝙰𝙻';

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function isImg(v) { return typeof v === 'string' && (/^data:image\//.test(v) || /^https?:\/\/.+\.(png|jpe?g|webp|gif)/i.test(v)); }
  function label(k) { return k.replace(/([A-Z])/g, ' $1').replace(/_/g, ' '); }
  function fmtVal(v) {
    if (v == null || v === '') return '<span style="opacity:.5">-</span>';
    if (typeof v === 'number' && v > 1000000000000) return esc(new Date(v).toLocaleString('id-ID'));
    if (typeof v === 'object') {
      var parts = [];
      Object.keys(v).forEach(function (k) { if (v[k] !== null && typeof v[k] !== 'object') parts.push(label(k) + ': ' + v[k]); });
      if (parts.length) return esc(parts.join(' · '));
      return esc(JSON.stringify(v).slice(0, 300));
    }
    if (isImg(v)) return '<img src="' + esc(v) + '" style="max-width:100%;border:2px solid #111;border-radius:10px;margin-top:4px">';
    return '<span style="white-space:pre-wrap;word-break:break-word">' + esc(v) + '</span>';
  }
  function card(id, r) {
    var imgs = [];
    Object.keys(r).forEach(function (k) {
      if (isImg(r[k])) imgs.push(r[k]);
      if (Array.isArray(r[k])) r[k].forEach(function (x) { if (isImg(x)) imgs.push(x); });
    });
    var rowsHtml = Object.keys(r).filter(function (k) { return !isImg(r[k]) && !(Array.isArray(r[k]) && r[k].some(isImg)); })
      .map(function (k) { return '<div style="display:flex;gap:8px;padding:4px 0;border-bottom:1px dashed #111"><b style="min-width:92px;font-size:11px">' + esc(label(k)) + '</b><div style="font-size:12px;flex:1;min-width:0">' + fmtVal(r[k]) + '</div></div>'; }).join('');
    var imgHtml = imgs.map(function (s) { return '<img src="' + esc(s) + '" style="max-width:100%;border:2px solid #111;border-radius:10px;margin:6px 0 0">'; }).join('');
    var head = r.kode || r.nama || r.judul || id;
    return '<div style="background:#fff;border:2.5px solid #111;border-radius:14px;box-shadow:4px 4px 0 #111;padding:12px;margin:10px 0;color:#111">' +
      '<div style="display:flex;justify-content:space-between;gap:8px;align-items:center;margin-bottom:6px"><b style="font-size:14px;word-break:break-all">' + esc(head) + '</b>' +
      '<button type="button" data-del="' + esc(id) + '" style="padding:6px 10px;border:2px solid #111;border-radius:10px;background:#ffcdd2;font-weight:900;box-shadow:2px 2px 0 #111;cursor:pointer">Hapus</button></div>' +
      rowsHtml + imgHtml + '</div>';
  }
  function render() {
    var ids = Object.keys(rows).sort(function (a, b) {
      var A = rows[a] || {}, B = rows[b] || {};
      return (Number(B.createdAt) || 0) - (Number(A.createdAt) || 0);
    });
    var shown = ids.filter(function (id) { return !q || JSON.stringify(rows[id]).toLowerCase().indexOf(q) >= 0 || id.toLowerCase().indexOf(q) >= 0; });
    document.getElementById('lhCount').textContent = shown.length + ' dari ' + ids.length + ' data';
    if (!shown.length) { list.innerHTML = '<p style="font-weight:800;text-align:center">Belum ada data.</p>'; return; }
    list.innerHTML = shown.map(function (id) { return card(id, rows[id] || {}); }).join('');
    list.querySelectorAll('[data-del]').forEach(function (b) {
      b.onclick = function () {
        if (!confirm('Hapus data ini?')) return;
        NDDB.db().ref(NODE + '/' + b.getAttribute('data-del')).remove();
      };
    });
  }
  document.getElementById('lhSearch').addEventListener('input', function (e) { q = e.target.value.trim().toLowerCase(); render(); });

  async function gate(u) {
    var ok = NDRoles.isFounder(u);
    if (!ok) { try { var s = await NDDB.db().ref('nd_users/' + u.uid + '/role').once('value'); ok = s.val() === 'owner'; } catch (e) {} }
    document.getElementById('lhLock').style.display = ok ? 'none' : 'block';
    document.getElementById('lhPanel').style.display = ok ? 'block' : 'none';
    if (ok) NDDB.db().ref(NODE).on('value', function (s) { rows = s.val() || {}; render(); });
  }
  document.addEventListener('DOMContentLoaded', function () {
    NDDB.ready();
    firebase.auth().onAuthStateChanged(function (u) {
      if (!u) { document.getElementById('lhLock').style.display = 'block'; return; }
      NDRoles.ensureUserProfile(u).catch(function () {}).then(function () { gate(u); });
    });
  });
})();
