/**
 * Bottom nav — solid cream style
 * Sewabot | Joki kontak | Antrian | Home | Rental | Riwayat | Akun
 */
(function () {
  var STANDARD = [
    { href: 'botwa.html', icon: 'fa-brands fa-whatsapp', label: 'Sewabot', key: 'sewabot' },
    { href: 'joki.html', icon: 'fa-solid fa-shield-halved', label: 'Joki kontak', key: 'joki' },
    { href: 'antrian.html', icon: 'fa-solid fa-list-check', label: 'Antrian', key: 'antrian' },
    { href: 'index.html', icon: 'fa-solid fa-house', label: 'Home', key: 'home' },
    { href: 'akun-jual.html', icon: 'fa-solid fa-gamepad', label: 'Rental', key: 'rental' },
    { href: 'riwayat.html', icon: 'fa-solid fa-clock-rotate-left', label: 'Riwayat', key: 'riwayat' },
    { href: 'akun.html', icon: 'fa-solid fa-user', label: 'Akun', key: 'akun' }
  ];

  function currentKey() {
    var p = (location.pathname || '').split('/').pop() || 'index.html';
    if (/botwa|pairing|dual|fun|jpm/.test(p)) return 'sewabot';
    if (/joki|push-kontak/.test(p)) return 'joki';
    if (/antrian/.test(p)) return 'antrian';
    if (/index|home|^$/.test(p)) return 'home';
    if (/akun-jual|rental/.test(p)) return 'rental';
    if (/riwayat|jasweb/.test(p)) return 'riwayat';
    if (/akun|login|register|topup|pembayaran/.test(p)) return 'akun';
    return '';
  }

  function ensureNav() {
    var nav = document.querySelector('.bottom-nav');
    if (!nav) return;
    if (/admin|founder/i.test(location.pathname || '')) return;
    var key = currentKey();
    nav.className = 'bottom-nav nav-7 solid-cream';
    nav.innerHTML = STANDARD.map(function (it) {
      var active = it.key === key ? ' active' : '';
      return '<a href="' + it.href + '" class="nav-item' + active + '" data-nav="' + it.key + '">' +
        '<span class="nav-icon-wrap"><i class="' + it.icon + '"></i></span>' +
        '<span class="nav-label">' + it.label + '</span></a>';
    }).join('');
  }

  function showSkeleton() {
    if (document.getElementById('ndSkeleton')) return;
    var sk = document.createElement('div');
    sk.id = 'ndSkeleton';
    sk.className = 'nd-skeleton-overlay';
    sk.innerHTML =
      '<div class="nd-skel-inner">' +
        '<div class="nd-skel-bar nd-skel-logo"></div>' +
        '<div class="nd-skel-bar nd-skel-banner"></div>' +
        '<div class="nd-skel-row">' +
          '<div class="nd-skel-card"></div><div class="nd-skel-card"></div>' +
        '</div>' +
        '<div class="nd-skel-grid">' +
          '<div class="nd-skel-cell"></div><div class="nd-skel-cell"></div>' +
          '<div class="nd-skel-cell"></div><div class="nd-skel-cell"></div>' +
          '<div class="nd-skel-cell"></div><div class="nd-skel-cell"></div>' +
          '<div class="nd-skel-cell"></div><div class="nd-skel-cell"></div>' +
        '</div>' +
        '<div class="nd-skel-bar nd-skel-wide"></div>' +
        '<div class="nd-skel-bar nd-skel-mid"></div>' +
      '</div>';
    document.body.appendChild(sk);
  }

  function bindNavSkeleton() {
    document.addEventListener('click', function (e) {
      var a = e.target.closest('a[href]');
      if (!a) return;
      var href = a.getAttribute('href') || '';
      if (!href || href.charAt(0) === '#' || href.indexOf('javascript:') === 0) return;
      if (/^https?:\/\//i.test(href) && href.indexOf(location.host) < 0) return;
      if (a.target === '_blank' || e.metaKey || e.ctrlKey || e.shiftKey) return;
      if (href.split('#')[0] === '' || href.split('#')[0] === location.pathname.split('/').pop()) return;
      showSkeleton();
    }, true);
  }

  /* Version footer on all pages */
  function ensureVersionFooter() {
    if (document.getElementById('ndVersionFooter')) return;
    if (/admin|founder/i.test(location.pathname || '')) return;
    var f = document.createElement('div');
    f.id = 'ndVersionFooter';
    f.className = 'nd-version-footer';
    f.textContent = 'v2.0.0';
    document.body.appendChild(f);
  }

  document.addEventListener('DOMContentLoaded', function () {
    ensureNav();
    bindNavSkeleton();
    ensureVersionFooter();
    var old = document.getElementById('ndSkeleton');
    if (old) old.remove();
  });
})();
