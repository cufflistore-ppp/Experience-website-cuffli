/**
 * Katalog realtime: nd_produk (produk, kategori, harga) + nd_flash (harga flash sale).
 * Kalau database kosong, halaman memakai data bawaan (digital-produk.js).
 */
(function () {
  var state = { produk: null, flash: {} };

  function now() { return Date.now(); }

  function flashOf(id) {
    var f = state.flash[id];
    if (!f || !f.aktif) return null;
    if (f.endsAt && Number(f.endsAt) < now()) return null;
    return f;
  }

  function toArray(obj) {
    return Object.keys(obj || {}).map(function (k) {
      var p = obj[k] || {};
      return {
        id: k,
        judul: p.judul || 'Produk',
        harga: Number(p.harga) || 0,
        deskripsi: p.deskripsi || '',
        fitur: Array.isArray(p.fitur) ? p.fitur : String(p.fitur || '').split('\n').filter(Boolean),
        img: p.img || 'logo.png',
        label: p.label || (p.kategori ? String(p.kategori).toUpperCase() : 'DIGITAL'),
        kategori: p.kategori || 'digital',
        status: p.status || 'TERSEDIA',
        directPay: true
      };
    });
  }

  function apply() {
    if (!state.produk || !state.produk.length) return; // kosong: pakai bawaan
    if (typeof produkDigital === 'undefined') return;
    produkDigital.length = 0;
    state.produk.forEach(function (p) {
      var f = flashOf(p.id);
      if (f) { p.flash = { harga: Number(f.harga) || 0, endsAt: Number(f.endsAt) || 0 }; }
      produkDigital.push(p);
    });
    if (typeof renderDigitalList === 'function') renderDigitalList();
    renderHome();
  }

  function rp(n) { return 'Rp ' + Number(n || 0).toLocaleString('id-ID'); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  // Produk langsung tampil di beranda (#homeProd)
  function renderHome() {
    var el = document.getElementById('homeProd');
    if (!el || typeof produkDigital === 'undefined') return;
    if (!produkDigital.length) { el.innerHTML = ''; return; }
    el.innerHTML = produkDigital.map(function (p) {
      var f = p.id ? flashOf(p.id) : null;
      var price = f ? f.harga : p.harga;
      var hasVar = Array.isArray(p.variants) && p.variants.length;
      var href = hasVar
        ? 'digital.html?cat=' + encodeURIComponent(p.kategori || 'digital')
        : 'pembayaran.html?paket=' + encodeURIComponent(p.judul || 'Produk') + '&total=' + encodeURIComponent(String(price || 0));
      return '<a class="hp-card" href="' + esc(href) + '"><img src="' + esc(p.img || 'logo.png') + '" alt="">' +
        '<div class="hp-b"><b>' + esc(p.judul) + '</b><span>' + (hasVar ? 'Mulai ' : '') + rp(price) + '</span></div></a>';
    }).join('');
  }

  function listen() {
    if (!window.firebase || !firebase.database) return;
    var db = firebase.database();
    db.ref('nd_produk').on('value', function (s) {
      state.produk = toArray(s.val());
      apply();
    });
    db.ref('nd_flash').on('value', function (s) {
      state.flash = s.val() || {};
      apply();
      // flash berakhir otomatis: render ulang tiap menit
    });
    setInterval(apply, 60000);
  }

  window.NDCatalog = { flashOf: flashOf, renderHome: renderHome };
  document.addEventListener('DOMContentLoaded', function () { renderHome(); setTimeout(listen, 0); });
})();
