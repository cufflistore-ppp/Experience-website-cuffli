/*
 * Daftar publik realtime: Jasweb, Partner Resmi, Buyer Joki Manen.
 * Isi halaman: <div id="ndList" data-node="nd_jasweb" data-type="jasweb"></div>
 * Data dikelola founder lewat founder-*.html (RTDB).
 */
(function () {
  var box = document.getElementById('ndList');
  if (!box) return;
  var NODE = box.dataset.node, TYPE = box.dataset.type;
  var WA = '';
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function rp(n) { return 'Rp ' + Number(n || 0).toLocaleString('id-ID'); }
  // warna naik sesuai harga (kalau founder belum set warna sendiri)
  function tier(h) {
    h = Number(h) || 0;
    if (h < 100000) return { bg: '#FFD600', fg: '#111' };
    if (h < 300000) return { bg: '#FF9F1C', fg: '#111' };
    if (h < 600000) return { bg: '#FF5A5F', fg: '#fff' };
    if (h < 1000000) return { bg: '#7B2CBF', fg: '#fff' };
    return { bg: '#111', fg: '#FFD600' };
  }
  function waLink(text) {
    var t = encodeURIComponent(text);
    return WA ? 'https://wa.me/' + WA + '?text=' + t : 'hubungi.html';
  }
  function toList(v) {
    return Object.keys(v || {}).map(function (k) { return Object.assign({ id: k }, v[k]); })
      .filter(function (r) { return r.aktif !== false; })
      .sort(function (a, b) { return (Number(a.harga) || 0) - (Number(b.harga) || 0) || (Number(a.createdAt) || 0) - (Number(b.createdAt) || 0); });
  }
  function render(rows) {
    if (!rows.length) { box.innerHTML = '<p style="font-weight:800;text-align:center;padding:30px 0">Belum ada data.</p>'; return; }
    if (TYPE === 'jasweb') {
      box.innerHTML = '<div class="nl-grid">' + rows.map(function (r) {
        var t = tier(r.harga), bg = r.warna || t.bg, fg = r.warna ? '#111' : t.fg;
        var feats = (Array.isArray(r.fitur) ? r.fitur : String(r.fitur || '').split('\n')).filter(Boolean);
        var img = r.img ? '<img src="' + esc(r.img) + '" alt="" class="nl-img">' : '';
        return '<div class="nl-card" style="background:' + bg + ';color:' + fg + '">' + img +
          '<div class="nl-body"><b class="nl-name">' + esc(r.judul) + '</b>' +
          '<div class="nl-price">' + (Number(r.harga) ? rp(r.harga) : 'Hubungi') + '</div>' +
          '<ul>' + feats.map(function (f) { return '<li>' + esc(f) + '</li>'; }).join('') + '</ul>' +
          '<a class="nl-btn" href="' + esc(waLink('Halo, saya mau pesan Jasa Web paket ' + (r.judul || ''))) + '" target="_blank" rel="noopener">Pesan</a></div></div>';
      }).join('') + '</div>';
    } else if (TYPE === 'partner') {
      box.innerHTML = rows.map(function (r) {
        var img = r.img ? '<img src="' + esc(r.img) + '" alt="" class="nl-logo">' : '<div class="nl-logo nl-logo-ph"><i class="fa-solid fa-store"></i></div>';
        return '<div class="nl-row">' + img + '<div style="flex:1"><b>' + esc(r.judul) + '</b><div class="nl-desc">' + esc(r.deskripsi) + '</div>' +
          (r.kontak ? '<a class="nl-btn" target="_blank" rel="noopener" href="https://wa.me/' + esc(String(r.kontak).replace(/\D/g, '')) + '">Hubungi</a>' : '') + '</div></div>';
      }).join('');
    } else {
      box.innerHTML = '<div class="nl-grid">' + rows.map(function (r) {
        var img = r.img ? '<img src="' + esc(r.img) + '" alt="" class="nl-img">' : '';
        return '<div class="nl-card nl-plain">' + img + '<div class="nl-body"><b class="nl-name">' + esc(r.nama) + '</b>' +
          (r.id_akun ? '<div class="nl-desc">ID: ' + esc(r.id_akun) + '</div>' : '') +
          (r.catatan ? '<div class="nl-desc">' + esc(r.catatan) + '</div>' : '') + '</div></div>';
      }).join('') + '</div>';
    }
  }
  var st = document.createElement('style');
  st.textContent = '.nl-wrap{padding:14px 14px 120px;max-width:1100px;margin:0 auto}' +
    '.nl-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:12px}@media(min-width:760px){.nl-grid{grid-template-columns:repeat(4,1fr)}}' +
    '.nl-card{aspect-ratio:3/4;border:2.5px solid #111;border-radius:16px;box-shadow:4px 4px 0 #111;overflow:hidden;display:flex;flex-direction:column;position:relative}' +
    '.nl-img{width:100%;height:42%;object-fit:cover;border-bottom:2.5px solid #111;background:#fff}' +
    '.nl-plain{background:#FFF5E0;color:#111}.nl-plain .nl-img{height:60%}' +
    '.nl-body{padding:10px;display:flex;flex-direction:column;gap:4px;flex:1;min-height:0;overflow:hidden}' +
    '.nl-name{font-size:14px;font-weight:900}.nl-price{font-weight:900;font-size:15px}' +
    '.nl-body ul{margin:0;padding-left:16px;font-size:11px;font-weight:700;line-height:1.5;overflow:hidden}' +
    '.nl-btn{margin-top:auto;align-self:flex-start;display:inline-block;padding:7px 12px;border:2.5px solid #111;border-radius:10px;background:#FFFDF6;color:#111;font-weight:900;text-decoration:none;box-shadow:2px 2px 0 #111}' +
    '.nl-row{display:flex;gap:12px;align-items:center;background:#FFF5E0;border:2.5px solid #111;box-shadow:4px 4px 0 #111;border-radius:16px;padding:12px;margin-bottom:12px;color:#111}' +
    '.nl-logo{width:70px;height:70px;object-fit:contain;border:2px solid #111;border-radius:12px;background:#fff;flex-shrink:0}' +
    '.nl-logo-ph{display:flex;align-items:center;justify-content:center;font-size:24px}' +
    '.nl-desc{font-size:12px;font-weight:700;margin:4px 0;color:#111}';
  document.head.appendChild(st);
  document.addEventListener('DOMContentLoaded', function () {
    box.className = 'nl-wrap';
    NDDB.ready();
    NDDB.get('nd_settings/kontak/wa').then(function (w) { if (w) WA = String(w).replace(/\D/g, ''); }).catch(function () {});
    NDDB.on(NODE, function (v) { render(toList(v)); });
  });
})();
