/* Menu ☰ founder (kiri atas, mengambang) + drawer ke semua halaman kerja founder. */
(function () {
  var LINKS = [
    ['home.html', 'fa-arrow-left', 'Kembali ke Home'],
    ['founder.html', 'fa-house', 'Ruangan Founder (ringkasan)'],
    ['founder-format.html', 'fa-clipboard-list', 'Format Joki Masuk'],
    ['founder-acc.html', 'fa-circle-check', 'ACC Pesanan'],
    ['founder-lihat.html?n=orders', 'fa-cart-shopping', 'Semua Pesanan & Joki'],
    ['founder-lihat.html?n=bukti_tf', 'fa-receipt', 'Bukti TF'],
    ['founder-lihat.html?n=jaspost', 'fa-file-lines', 'Hasil Jaspost'],
    ['founder-lihat.html?n=laporan', 'fa-flag', 'Laporan'],
    ['founder-produk.html', 'fa-box-open', 'Produk Digital'],
    ['founder-flash.html', 'fa-bolt', 'Flash Sale'],
    ['founder-jasweb.html', 'fa-globe', 'Jasa Web (Jasweb)'],
    ['founder-partner.html', 'fa-handshake', 'Partner Resmi (daftar)'],
    ['founder-buyer.html', 'fa-user-check', 'Buyer Joki Manen'],
    ['founder-daftar-partner.html', 'fa-user-plus', 'Daftar Partner: harga & kuota'],
    ['founder-harga.html', 'fa-tags', 'Harga Sewabot & Reaction'],
    ['founder-keuangan.html', 'fa-chart-line', 'Keuangan'],
    ['founder-reaction.html', 'fa-server', 'Reaction: API & permintaan'],
    ['founder-owner.html', 'fa-user-shield', 'Owner'],
    ['founder-blacklist.html', 'fa-ban', 'Blacklist'],
    ['founder-kontak.html', 'fa-address-book', 'Kontak WA & Midtrans'],
    ['founder-maintenance.html', 'fa-wrench', 'Maintenance']
  ];
  var css = '.fm-btn{position:fixed;top:12px;right:12px;z-index:9990;width:44px;height:44px;border-radius:50%;border:2.5px solid #111;background:#FFD600;box-shadow:3px 3px 0 #111;font-size:20px;cursor:pointer;display:flex;align-items:center;justify-content:center;color:#111}' +
    '.fm-wrap{position:fixed;inset:0;z-index:9991;background:rgba(0,0,0,.35);display:none}.fm-wrap.open{display:block}' +
    '.fm-drawer{position:absolute;top:0;right:0;bottom:0;width:250px;max-width:82%;background:#FFF5E0;border-left:2.5px solid #111;padding:70px 14px 14px;box-sizing:border-box;overflow:auto}' +
    '.fm-drawer a{display:block;padding:12px;margin:8px 0;border:2px solid #111;border-radius:12px;box-shadow:3px 3px 0 #111;background:#fff;color:#111;font-weight:800;text-decoration:none;font-family:"Courier New",monospace;font-size:13px}' +
    '.fm-drawer a.on{background:#FFD600}.fm-drawer{overflow-y:auto;-webkit-overflow-scrolling:touch}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  var cur = location.pathname.split('/').pop().replace(/\.html$/, '') + (location.search.indexOf('n=') >= 0 ? location.search.replace(/.*n=([a-z_]+).*/, '|$1') : '');
  var btn = document.createElement('button');
  btn.className = 'fm-btn'; btn.setAttribute('aria-label', 'Menu founder'); btn.innerHTML = '<i class="fa-solid fa-bars"></i>';
  var wrap = document.createElement('div'); wrap.className = 'fm-wrap';
  var dr = document.createElement('div'); dr.className = 'fm-drawer';
  dr.innerHTML = LINKS.map(function (l) {
    var key = l[0].replace(/\.html$/, '').replace(/\?n=/, '|');
    var on = (key === cur) ? ' on' : '';
    return '<a class="' + on.trim() + '" href="' + l[0].replace(/\.html$/, '') + '"><i class="fa-solid ' + l[1] + '"></i>&nbsp; ' + l[2] + '</a>';
  }).join('');
  wrap.appendChild(dr);
  btn.onclick = function () { wrap.classList.toggle('open'); };
  wrap.onclick = function (e) { if (e.target === wrap) wrap.classList.remove('open'); };
  document.addEventListener('DOMContentLoaded', function () { document.body.appendChild(btn); document.body.appendChild(wrap); });
})();
