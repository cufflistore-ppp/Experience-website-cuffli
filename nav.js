/**
 * Nav bawah (7 menu) + footer versi v2.0.0 + skeleton saat pindah halaman.
 */
(function () {
  var VERSION = 'v2.0.0';
  var ITEMS = [
    { href: 'langganan-bot.html',   icon: 'fa-solid fa-robot',      label: 'Sewabot',     key: 'sewabot' },
    { href: 'joki.html',    icon: 'fa-solid fa-shield-halved',  label: 'Joki kontak', key: 'joki' },
    { href: 'antrian.html', icon: 'fa-solid fa-list-check',     label: 'Antrian',     key: 'antrian' },
    { href: 'home.html',   icon: 'fa-solid fa-house',          label: 'Home',        key: 'home' },
    { href: 'rental.html',  icon: 'fa-solid fa-key',            label: 'Rental',      key: 'rental' },
    { href: 'riwayat.html', icon: 'fa-solid fa-clock-rotate-left', label: 'Riwayat', key: 'riwayat' },
    { href: 'akun.html',    icon: 'fa-solid fa-user',           label: 'Akun',        key: 'akun' }
  ];

  function currentKey() {
    var p = (location.pathname || '').split('/').pop() || 'home.html';
    p = p.split('?')[0].toLowerCase();
    if (/^$|^home\.html$/.test(p)) return "home";
    if (/botwa|pairing|dual|fun|jpm|push-kontak/.test(p)) return 'sewabot';
    if (/^joki|push-kontak/.test(p)) return 'joki';
    if (/antrian/.test(p)) return 'antrian';
    if (/rental/.test(p)) return 'rental';
    if (/riwayat/.test(p)) return 'riwayat';
    if (/akun|login|register|topup|pembayaran/.test(p)) return 'akun';
    return '';
  }

  function ensureNav() {
    var nav = document.querySelector('.bottom-nav');
    if (!nav) {
      nav = document.createElement('nav');
      document.body.appendChild(nav);
    }
    var key = currentKey();
    nav.className = 'bottom-nav nd-nav nav-7';
    nav.setAttribute('aria-label', 'Menu utama');
    nav.innerHTML = ITEMS.map(function (it) {
      var active = it.key === key ? ' active' : '';
      var aria = it.key === key ? ' aria-current="page"' : '';
      return '<a href="' + it.href + '" class="nav-item' + active + '" data-nav="' + it.key + '"' + aria + '>' +
        '<span class="nav-icon-wrap"><i class="' + it.icon + '"></i></span>' +
        '<span class="nav-label">' + it.label + '</span>' +
      '</a>';
    }).join('');
  }

  function ensureVersion() {
    if (document.getElementById('ndVersionFooter')) return;
    var foot = document.createElement('div');
    foot.id = 'ndVersionFooter';
    foot.className = 'nd-version-footer';
    foot.textContent = VERSION;
    document.body.appendChild(foot);
  }

  // v2.0.25: shimmer per halaman — tiap halaman punya bentuk loading sendiri.
  var SKEL_MAP = {
    grid: ['home','digital','produk-toko','jasweb','partner-resmi','buyer-manen','akun-jual','youtube','foto-3d','tools','tools-canvas','rental','toko-detail','index'],
    detail: ['detail-produk','detail'],
    list: ['riwayat','antrian','channel','leaderboard','blacklist','laporan','grup','topup-status','keranjang','founder','founder-lihat','founder-produk','founder-flash','founder-jasweb','founder-partner','founder-buyer','badak-wa','cek-antrian'],
    form: ['pesan','joki','joki-format','daftar-partner','buka-toko','store-settings','bot-custom','ajukan-fitur','kirim-testimoni','kontak-partner','pembayaran','topup','reaction','langganan-bot','login','register','donasi','botwa','botwa-dual','botwa-fun','botwa-jpm','botwa-pairing','push-kontak','tema','kontak-partner'],
    text: ['tentang','baca','maintenance','music'],
    chat: ['ai-chat','nailong-ai','admin-chat','hubungi'],
    profile: ['akun']
  };
  var SKEL_ROTATE = ['grid','list','form','text','detail','chat','profile'];
  function skelLayout() {
    var p = (location.pathname || '').split('/').pop() || 'home';
    p = p.split('?')[0].split('#')[0].toLowerCase().replace(/\.html$/, '') || 'home';
    for (var k in SKEL_MAP) { if (SKEL_MAP[k].indexOf(p) >= 0) return k; }
    var h = 0; for (var i = 0; i < p.length; i++) h = (h * 31 + p.charCodeAt(i)) >>> 0;
    return SKEL_ROTATE[h % SKEL_ROTATE.length];
  }
  var SK = {
    head: '<div class="nd-skel-head"><div class="nd-skel-bar nd-skel-logo-c"></div><div class="nd-skel-bar nd-skel-icon"></div><div class="nd-skel-bar nd-skel-icon"></div></div>',
    grid: '<div class="nd-skel-bar nd-skel-banner"></div><div class="nd-skel-bar nd-skel-search"></div>' +
      '<div class="nd-skel-grid">' + '<div class="nd-skel-card"><div class="nd-skel-img"></div><div class="nd-skel-line"></div><div class="nd-skel-line nd-skel-short"></div></div>'.repeat(4) + '</div>',
    detail: '<div class="nd-skel-bar nd-skel-line nd-skel-back"></div><div class="nd-skel-bar nd-skel-img-big"></div>' +
      '<div class="nd-skel-line nd-skel-h"></div><div class="nd-skel-line nd-skel-short"></div>' +
      '<div class="nd-skel-bar nd-skel-price"></div><div class="nd-skel-row"><div class="nd-skel-bar nd-skel-btn"></div><div class="nd-skel-bar nd-skel-btn"></div></div>',
    list: '<div class="nd-skel-bar nd-skel-search"></div>' +
      '<div class="nd-skel-stack">' + '<div class="nd-skel-row-item"><div class="nd-skel-bar nd-skel-circle"></div><div class="nd-skel-col"><div class="nd-skel-line"></div><div class="nd-skel-line nd-skel-short"></div></div></div>'.repeat(5) + '</div>',
    form: '<div class="nd-skel-bar nd-skel-banner nd-skel-banner-sm"></div>' +
      '<div class="nd-skel-stack">' + '<div class="nd-skel-field"><div class="nd-skel-line nd-skel-label"></div><div class="nd-skel-bar nd-skel-input"></div></div>'.repeat(4) + '</div>' +
      '<div class="nd-skel-bar nd-skel-btn nd-skel-btn-wide"></div>',
    text: '<div class="nd-skel-hero"><div class="nd-skel-bar nd-skel-circle nd-skel-circle-lg"></div><div class="nd-skel-line nd-skel-h nd-skel-center"></div><div class="nd-skel-line nd-skel-short nd-skel-center"></div></div>' +
      '<div class="nd-skel-stack">' + '<div class="nd-skel-bar nd-skel-para"><i></i><i></i><i class="nd-skel-short"></i></div>'.repeat(3) + '</div>',
    chat: '<div class="nd-skel-stack nd-skel-chat">' +
      '<div class="nd-skel-bubble nd-skel-l"></div><div class="nd-skel-bubble nd-skel-r nd-skel-b-s"></div><div class="nd-skel-bubble nd-skel-l nd-skel-b-m"></div>' +
      '<div class="nd-skel-bubble nd-skel-r nd-skel-b-s"></div><div class="nd-skel-bubble nd-skel-l nd-skel-b-l"></div></div>',
    profile: '<div class="nd-skel-hero"><div class="nd-skel-bar nd-skel-circle nd-skel-circle-xl"></div><div class="nd-skel-line nd-skel-h nd-skel-center"></div><div class="nd-skel-line nd-skel-short nd-skel-center"></div></div>' +
      '<div class="nd-skel-bar nd-skel-card-wide"></div><div class="nd-skel-bar nd-skel-card-wide nd-skel-card-sm"></div>'
  };
  var SKEL_KEY = 'nd_skel_n:';
  function skelCount() {
    try {
      var v = parseInt(localStorage.getItem(SKEL_KEY + location.pathname), 10);
      if (v > 0) return Math.min(8, Math.max(2, v));
    } catch (e) {}
    return 4;
  }
  function saveSkelCount() {
    try {
      var sel = '#homeProd > *, #ndList > *, .hp-grid > *, .produk-grid > *, .grid > *, .card-grid > *, .list > *';
      var n = 0;
      document.querySelectorAll(sel).forEach(function (el) { if (el.offsetHeight > 20) n++; });
      if (n > 0) localStorage.setItem(SKEL_KEY + location.pathname, String(n));
    } catch (e) {}
  }
  function showSkeleton() {
    if (document.getElementById('ndSkeleton')) return;
    var sk = document.createElement('div');
    sk.id = 'ndSkeleton';
    sk.className = 'nd-skeleton-overlay';
    sk.setAttribute('aria-hidden', 'true');
    var lay = skelLayout();
    sk.setAttribute('data-layout', lay);
    sk.innerHTML =
      '<div class="nd-skel-inner">' + SK.head + (SK[lay] || SK.grid) + '</div>' +
      '<div class="nd-skel-nav"></div>';
    // v2.0.0: jumlah kartu shimmer mengikuti jumlah produk terakhir yang tampil (produk baru otomatis ikut)
    var grid = sk.querySelector('.nd-skel-grid');
    if (grid) {
      var n = skelCount();
      grid.innerHTML = new Array(n + 1).join('<div class="nd-skel-card"><div class="nd-skel-img"></div><div class="nd-skel-line"></div><div class="nd-skel-line nd-skel-short"></div></div>');
    }
    document.body.appendChild(sk);
  }

  // Shimmer saat halaman pertama dibuka: tampil sampai halaman siap, lalu memudar.
  function hideSkeleton() {
    var sk = document.getElementById('ndSkeleton');
    if (!sk || sk.classList.contains('nd-skel-hide')) return;
    sk.classList.add('nd-skel-hide');
    setTimeout(function () { if (sk.parentNode) sk.parentNode.removeChild(sk); }, 350);
  }
  function initialSkeleton() {
    showSkeleton();
    var t0 = Date.now();
    var done = function () { setTimeout(hideSkeleton, Math.max(0, 650 - (Date.now() - t0))); setTimeout(saveSkelCount, 2500); };
    if (document.readyState === 'complete') done(); else window.addEventListener('load', done);
    setTimeout(hideSkeleton, 4000);
  }

  function bindNavSkeleton() {
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href]');
      if (!a) return;
      var href = a.getAttribute('href') || '';
      if (!href || href.charAt(0) === '#' || href.indexOf('javascript:') === 0) return;
      if (/^https?:\/\//i.test(href) && href.indexOf(location.host) < 0) return;
      if (a.target === '_blank' || e.metaKey || e.ctrlKey || e.shiftKey) return;
      var target = href.split('#')[0].split('?')[0];
      var cur = (location.pathname || '').split('/').pop() || 'home.html';
      if (!target || target === cur) return;
      showSkeleton();
    }, true);
  }

  document.addEventListener('DOMContentLoaded', function () {
    ensureNav();
    ensureVersion();
    bindNavSkeleton();
    initialSkeleton();
  });
})();

/* v2.0.0: tombol upload yang rapi (bukan tulisan "Choose file / Pilih file" bawaan browser).
 * Input file yang terlihat dibungkus tombol "Pilih foto" / "Pilih video" + nama file yang dipilih.
 * Input yang disembunyikan sendiri (display:none / hidden) tidak diubah. */
(function () {
  function labelFor(input) {
    var acc = (input.getAttribute('accept') || '').toLowerCase();
    if (acc.indexOf('video') >= 0 && acc.indexOf('image') < 0) return 'Pilih video';
    if (acc.indexOf('video') >= 0) return 'Pilih foto / video';
    if (acc.indexOf('pdf') >= 0) return 'Pilih berkas';
    return 'Pilih foto';
  }
  function enhance() {
    var inputs = document.querySelectorAll('input[type="file"]');
    Array.prototype.forEach.call(inputs, function (input) {
      if (input.dataset.ndUpload === '1') return;
      if (input.hidden || (input.style && input.style.display === 'none')) return;
      if (input.closest && input.closest('label')) return;
      input.dataset.ndUpload = '1';
      var wrap = document.createElement('label');
      wrap.className = 'nd-file-btn';
      var txt = document.createElement('span');
      txt.textContent = labelFor(input);
      var ic = document.createElement('i');
      ic.className = /video/i.test(input.getAttribute('accept') || '') ? 'fa-solid fa-video' : 'fa-solid fa-camera';
      input.classList.add('nd-file-raw');
      input.parentNode.insertBefore(wrap, input);
      wrap.appendChild(ic);
      wrap.appendChild(txt);
      wrap.appendChild(input);
      input.addEventListener('change', function () {
        var f = input.files && input.files[0];
        txt.textContent = f ? (f.name.length > 28 ? f.name.slice(0, 25) + '…' : f.name) : labelFor(input);
      });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', enhance);
  else enhance();
  // halaman yang merender form belakangan
  setTimeout(enhance, 800);
})();

/* v2.0.0: modul notifikasi HP dimuat di semua halaman */
(function () {
  if (window.NDPush) return;
  var s = document.createElement('script');
  s.src = 'nd-push.js';
  document.head.appendChild(s);
})();

/* v2.0.0: gambar tidak bisa di-download / di-drag / tekan lama untuk simpan (pencegah, bukan pengaman penuh) */
(function () {
  document.addEventListener('contextmenu', function (e) {
    if (e.target && (e.target.tagName === 'IMG' || e.target.tagName === 'VIDEO')) e.preventDefault();
  }, true);
  document.addEventListener('dragstart', function (e) {
    if (e.target && (e.target.tagName === 'IMG' || e.target.tagName === 'VIDEO')) e.preventDefault();
  }, true);
})();

/* v2.0.0: animasi sukses / proses */
(function () {
  if (window.NDFx) return;
  var s = document.createElement('script');
  s.src = 'nd-fx.js';
  document.head.appendChild(s);
})();
