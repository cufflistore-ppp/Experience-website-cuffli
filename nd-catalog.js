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
  // v2.0.0: filter chip (Free Fire, ML, PUBG, FC Mobile, Flash Sale)
  var CAT_RX = {
    ff: /free\s?fire|\bff\b/i,
    ml: /mobile\s?legends|\bml\b|mlbb/i,
    pubg: /pubg/i,
    fc: /fc\s?mobile/i
  };
  function matchCat(p, cat) {
    if (!cat || cat === 'all') return true;
    if (cat === 'flash') return !!(p.id && flashOf(p.id));
    var t = [p.judul, p.kategori, p.label, p.deskripsi].join(' ');
    return !!(CAT_RX[cat] && CAT_RX[cat].test(t));
  }
  window.ndHomeCat = window.ndHomeCat || 'all';
  function renderHome() {
    var el = document.getElementById('homeProd');
    if (!el || typeof produkDigital === 'undefined') return;
    var list = produkDigital.filter(function (p) { return matchCat(p, window.ndHomeCat); });
    if (!list.length) {
      el.innerHTML = '<div class="hp-empty">' + (window.ndHomeCat === 'flash' ? 'Belum ada flash sale aktif.' : 'Belum ada produk di kategori ini.') + '</div>';
      return;
    }
    el.innerHTML = list.map(function (p) {
      var f = p.id ? flashOf(p.id) : null;
      var price = f ? f.harga : p.harga;
      var hasVar = Array.isArray(p.variants) && p.variants.length;
      var href = 'detail-produk.html?id=' + encodeURIComponent(p.id);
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
      document.dispatchEvent(new Event('nd-catalog-ready'));
    });
    db.ref('nd_flash').on('value', function (s) {
      state.flash = s.val() || {};
      apply();
      // flash berakhir otomatis: render ulang tiap menit
    });
    setInterval(apply, 60000);
  }

  window.NDCatalog = { flashOf: flashOf, renderHome: renderHome };
  document.addEventListener('click', function (e) {
    var c = e.target.closest && e.target.closest('.nd-chip[data-cat]');
    if (!c) return;
    window.ndHomeCat = c.getAttribute('data-cat');
    document.querySelectorAll('.nd-chip').forEach(function (x) { x.classList.toggle('is-on', x === c); });
    renderHome();
  });
  document.addEventListener('DOMContentLoaded', function () { renderHome(); setTimeout(listen, 0); });
})();
