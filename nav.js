/**
 * Nav bawah (7 menu) + footer versi v2.0.0 + skeleton saat pindah halaman.
 */
(function () {
  var VERSION = 'v2.0.0';
  var ITEMS = [
    { href: 'botwa.html',   icon: 'fa-solid fa-robot',      label: 'Sewabot',     key: 'sewabot' },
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

  function showSkeleton() {
    if (document.getElementById('ndSkeleton')) return;
    var sk = document.createElement('div');
    sk.id = 'ndSkeleton';
    sk.className = 'nd-skeleton-overlay';
    sk.setAttribute('aria-hidden', 'true');
    sk.innerHTML =
      '<div class="nd-skel-inner">' +
        '<div class="nd-skel-head"><div class="nd-skel-bar nd-skel-logo-c"></div><div class="nd-skel-bar nd-skel-icon"></div><div class="nd-skel-bar nd-skel-icon"></div></div>' +
        '<div class="nd-skel-bar nd-skel-banner"></div>' +
        '<div class="nd-skel-bar nd-skel-search"></div>' +
        '<div class="nd-skel-grid">' +
          '<div class="nd-skel-card"><div class="nd-skel-img"></div><div class="nd-skel-line"></div><div class="nd-skel-line nd-skel-short"></div></div>' +
          '<div class="nd-skel-card"><div class="nd-skel-img"></div><div class="nd-skel-line"></div><div class="nd-skel-line nd-skel-short"></div></div>' +
          '<div class="nd-skel-card"><div class="nd-skel-img"></div><div class="nd-skel-line"></div><div class="nd-skel-line nd-skel-short"></div></div>' +
          '<div class="nd-skel-card"><div class="nd-skel-img"></div><div class="nd-skel-line"></div><div class="nd-skel-line nd-skel-short"></div></div>' +
        '</div>' +
        '<div class="nd-skel-nav"></div>' +
      '</div>';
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
    var done = function () { setTimeout(hideSkeleton, Math.max(0, 650 - (Date.now() - t0))); };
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
