/*
 * Modul CRUD founder (realtime).
 * Dipakai oleh halaman founder-*.html lewat <main id="crud" data-node data-fields ...>.
 * Akses: founder (email) dan owner (role di nd_users).
 */
(function () {
  var root = document.getElementById('crud');
  if (!root) return;
  var NODE = root.dataset.node;
  var FIXED_KEY = root.dataset.fixedKey === '1';   // true: field 'id' jadi kunci (flash sale)
  var TITLE_KEY = root.dataset.titleKey || 'judul';
  var FIELDS = JSON.parse(root.dataset.fields || '[]');
  var ORDER = root.dataset.order || 'createdAt';
  var rows = {}, editing = null, pendingImg = {};
  var box = document.getElementById('crudBox');
  var list = document.getElementById('crudList');

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function rp(n) { return 'Rp ' + Number(n || 0).toLocaleString('id-ID'); }
  function db() { return NDDB.db(); }
  function msg(t, ok) { var m = document.getElementById('crudMsg'); m.textContent = t; m.style.color = ok ? '#1b5e20' : '#b71c1c'; }

  function resizeImg(file) {
    return new Promise(function (res, rej) {
      var r = new FileReader();
      r.onload = function () {
        var im = new Image();
        im.onload = function () {
          var k = Math.min(1, 640 / Math.max(im.width, im.height));
          var c = document.createElement('canvas');
          c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
          c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
          res(c.toDataURL('image/jpeg', 0.82));
        };
        im.onerror = rej; im.src = r.result;
      };
      r.onerror = rej; r.readAsDataURL(file);
    });
  }

  function fieldHtml(f, val) {
    var id = 'f_' + f.k, v = val == null ? (f.df == null ? "" : f.df) : val;
    var lab = '<label style="font-weight:800;font-size:12px;display:block;margin-top:8px">' + esc(f.l) + '</label>';
    if (f.t === 'area') return lab + '<textarea id="' + id + '" rows="4">' + esc(v) + '</textarea>';
    if (f.t === 'select') return lab + '<select id="' + id + '">' + f.opts.map(function (o) { return '<option' + (o === v ? ' selected' : '') + '>' + esc(o) + '</option>'; }).join('') + '</select>';
    if (f.t === 'bool') return '<label style="display:flex;gap:8px;align-items:center;font-weight:800;margin-top:8px"><input type="checkbox" id="' + id + '" style="width:auto" ' + (v ? 'checked' : '') + '> ' + esc(f.l) + '</label>';
    if (f.t === 'color') return lab + '<input type="color" id="' + id + '" value="' + esc(v || '#FFD600') + '" style="height:44px">';
    if (f.t === 'datetime') {
      var dv = v ? new Date(Number(v) - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16) : '';
      return lab + '<input type="datetime-local" id="' + id + '" value="' + dv + '">';
    }
    if (f.t === 'img') {
      pendingImg[f.k] = v || '';
      return lab + '<div style="display:flex;gap:8px;align-items:center"><img id="' + id + 'Pv" src="' + esc(v || 'logo.png') + '" style="width:64px;height:84px;object-fit:cover;border:2px solid #111;border-radius:8px;background:#fff"><div style="flex:1"><input type="file" accept="image/*" data-img="' + f.k + '" style="font-size:12px"><input type="text" id="' + id + '" placeholder="atau tempel URL gambar" value="' + esc(v && v.indexOf('data:') === 0 ? '' : v) + '" style="font-size:12px"></div></div>';
    }
    if (f.t === 'number') return lab + '<input type="number" id="' + id + '" value="' + esc(v) + '">';
    return lab + '<input type="text" id="' + id + '" value="' + esc(v) + '" ' + (f.k === 'id' && FIXED_KEY ? 'placeholder="contoh: -OxAbc123 (ID produk)"' : '') + '>';
  }

  function openForm(id) {
    editing = id || null;
    var data = id ? (rows[id] || {}) : {};
    pendingImg = {};
    var html = '<h3 style="margin:0 0 6px;font-weight:900">' + (id ? 'Edit' : 'Tambah') + ' ' + esc(root.dataset.title || '') + '</h3>';
    FIELDS.forEach(function (f) {
      if (FIXED_KEY && f.k === 'id') { html += '<label style="font-weight:800;font-size:12px;display:block;margin-top:8px">' + esc(f.l) + '</label><input type="text" id="f_id" value="' + esc(id || '') + '" ' + (id ? 'readonly' : '') + '>'; return; }
      html += fieldHtml(f, data[f.k]);
    });
    html += '<div style="display:flex;gap:8px;margin-top:12px"><button type="button" id="crudSave" class="f-save">Simpan</button>' + (id ? '<button type="button" id="crudCancel" class="f-cancel">Batal</button>' : '') + '</div><p id="crudMsg" style="font-weight:700;font-size:12px"></p>';
    box.innerHTML = html;
    box.style.display = 'block';
    box.querySelectorAll('input[type=file][data-img]').forEach(function (inp) {
      inp.onchange = async function () {
        if (!inp.files[0]) return;
        try {
          var d = await resizeImg(inp.files[0]);
          pendingImg[inp.dataset.img] = d;
          document.getElementById('f_' + inp.dataset.img + 'Pv').src = d;
          document.getElementById('f_' + inp.dataset.img).value = '';
        } catch (e) { msg('Gambar tidak bisa dibaca.', false); }
      };
    });
    document.getElementById('crudSave').onclick = save;
    var c = document.getElementById('crudCancel'); if (c) c.onclick = closeForm;
    box.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  function closeForm() { box.style.display = 'none'; box.innerHTML = ''; editing = null; }

  async function save() {
    var payload = {}, key = editing;
    try {
      for (var i = 0; i < FIELDS.length; i++) {
        var f = FIELDS[i], el = document.getElementById('f_' + f.k);
        var v;
        if (f.t === 'img') v = pendingImg[f.k] || (el ? el.value.trim() : '');
        else if (f.t === 'bool') v = !!el.checked;
        else if (f.t === 'number') v = Number(el.value) || 0;
        else if (f.t === 'datetime') v = el.value ? new Date(el.value).getTime() : 0;
        else if (f.t === 'area' && f.k === 'fitur') v = el.value.split('\n').map(function (s) { return s.trim(); }).filter(Boolean);
        else v = el ? el.value.trim() : '';
        if (f.req && !v && v !== 0) { msg('Isi: ' + f.l, false); return; }
        if (f.k === 'id' && FIXED_KEY) { key = v; if (!key) { msg('Isi ID produk.', false); return; } continue; }
        payload[f.k] = v;
      }
      var old = key ? (rows[key] || {}) : {};
      if (!key) key = db().ref(NODE).push().key;
      payload.createdAt = old.createdAt || Date.now();
      payload.updatedAt = Date.now();
      await db().ref(NODE + '/' + key).set(payload);
      closeForm();
      msg('', true);
    } catch (e) { alert('Gagal menyimpan: ' + (e && e.message || e)); }
  }

  function render() {
    var ids = Object.keys(rows).sort(function (a, b) { return (Number(rows[b][ORDER]) || 0) - (Number(rows[a][ORDER]) || 0); });
    if (!ids.length) { list.innerHTML = '<p style="font-weight:700;font-size:12px">Belum ada data. Tekan "+ Tambah" di atas.</p>'; return; }
    list.innerHTML = ids.map(function (id) {
      var r = rows[id];
      var sub = FIELDS.filter(function (f) { return f.t === 'number' || f.t === 'datetime' || f.k === 'kategori'; }).map(function (f) {
        var v = r[f.k];
        if (f.t === 'number') return rp(v);
        if (f.t === 'datetime') return 'Berakhir: ' + (v ? new Date(Number(v)).toLocaleString('id-ID') : '-');
        return esc(v);
      }).join(' · ');
      var img = r.img ? '<img src="' + esc(r.img) + '" style="width:56px;height:74px;object-fit:cover;border:2px solid #111;border-radius:8px;background:#fff">' : '';
      return '<div class="fc-row" style="display:flex;gap:10px;align-items:center;background:#fff;border:2px solid #111;border-radius:12px;padding:10px;margin:8px 0;box-shadow:3px 3px 0 #111">' + img +
        '<div style="flex:1;min-width:0"><b style="font-size:14px">' + esc(r[TITLE_KEY] || id) + '</b><div style="font-size:11px;word-break:break-all">' + sub + '</div><div style="font-size:10px;opacity:.7">ID: ' + esc(id) + '</div></div>' +
        '<div style="display:flex;flex-direction:column;gap:6px"><button data-e="' + esc(id) + '" class="f-save">Edit</button><button data-d="' + esc(id) + '" class="f-cancel">Hapus</button></div></div>';
    }).join('');
    list.querySelectorAll('[data-e]').forEach(function (b) { b.onclick = function () { openForm(b.dataset.e); }; });
    list.querySelectorAll('[data-d]').forEach(function (b) {
      b.onclick = function () { if (confirm('Hapus data ini?')) db().ref(NODE + '/' + b.dataset.d).remove(); };
    });
  }

  function start() {
    var d = db();
    if (!d) return;
    d.ref(NODE).on('value', function (s) { rows = s.val() || {}; render(); });
  }

  async function gate(user) {
    var ok = NDRoles.isFounder(user);
    if (!ok) {
      try { var s = await NDDB.db().ref('nd_users/' + user.uid + '/role').once('value'); ok = s.val() === 'owner'; } catch (e) {}
    }
    document.getElementById('crudLock').style.display = ok ? 'none' : 'block';
    document.getElementById('crudPanel').style.display = ok ? 'block' : 'none';
    if (ok) { start(); }
  }

  document.addEventListener('DOMContentLoaded', function () {
    document.getElementById('crudAdd').onclick = function () { openForm(null); };
    NDDB.ready();
    firebase.auth().onAuthStateChanged(function (u) {
      if (!u) { document.getElementById('crudLock').style.display = 'block'; document.getElementById('crudPanel').style.display = 'none'; return; }
      ensureRoleThenGate(u);
    });
  });
  async function ensureRoleThenGate(u) {
    try { await NDRoles.ensureUserProfile(u); } catch (e) {}
    gate(u);
  }
})();
