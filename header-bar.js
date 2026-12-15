/**
 * Header: hamburger KIRI (menu pilihan fitur) + lonceng KANAN
 * Isi drawer = katalog layanan, BUKAN halaman akun.
 */
(function () {
  function closeDrawer() {
    var d = document.getElementById('sideDrawer');
    var o = document.getElementById('sideOverlay');
    if (d) d.classList.remove('open');
    if (o) o.classList.remove('show');
  }

  function ensureHeader() {
    var header = document.querySelector('header.header');
    if (!header) return;
    if (header.querySelector('.header-tools')) return;
    var isAdminPage = /admin\.html/i.test(location.pathname || '') || /admin\.html/i.test(location.href || '');

    var help = document.createElement('a');
    help.className = 'btn-help';
    help.href = 'hubungi.html';
    help.setAttribute('aria-label', 'Hubungi kami');
    help.innerHTML = '<i class="fa-solid fa-headset"></i>';

    var right = document.createElement('button');
    right.type = 'button';
    right.className = 'btn-bell';
    right.setAttribute('aria-label', 'Notifikasi');
    right.innerHTML = '<i class="fa-solid fa-bell"></i><span class="bell-dot" id="bellDot" style="display:none;"></span><span class="bell-count" id="bellCount" style="display:none;">0</span>';
    right.onclick = function () { openNotifSheet(); };

    var menu = document.createElement('button');
    menu.type = 'button';
    menu.className = 'btn-hamburger-right';
    menu.setAttribute('aria-label', 'Menu');
    menu.innerHTML = '<span></span><span></span><span></span>';
    menu.onclick = function () {
      var d = document.getElementById('sideDrawer');
      var o = document.getElementById('sideOverlay');
      if (d) d.classList.add('open');
      if (o) o.classList.add('show');
    };

    var tools = document.createElement('div');
    tools.className = 'header-tools';
    tools.appendChild(help);
    tools.appendChild(right);
    tools.appendChild(menu);

    header.classList.add('header-with-tools');
    header.appendChild(tools);

    if (!document.getElementById('sideDrawer')) {
      var overlay = document.createElement('div');
      overlay.id = 'sideOverlay';
      overlay.className = 'side-overlay';
      overlay.onclick = closeDrawer;

      var drawer = document.createElement('div');
      drawer.id = 'sideDrawer';
      drawer.className = 'side-drawer';
      drawer.innerHTML =
        '<div class="side-brand">' +
          '<div class="side-brand-row"><img src="nd-logo-gold.jpg" class="side-brand-logo" alt="ND">' +
          '<div style="flex:1;min-width:0"><div class="side-brand-name">NAILONG DIGITAL <span class="side-dot"></span></div><div class="side-brand-ver">v2.0.0</div></div>' +
          '<button type="button" class="side-close" id="sideClose">&times;</button></div>' +
          '<div class="side-brand-sub">Sewabot, Joki, Produk Digital &amp; Jasweb</div>' +
          '<p class="side-brand-desc">Pusat layanan digital. Order online, bayar QRIS atau saldo, pantau status realtime.</p>' +
          '<a class="side-btn" href="digital.html"><i class="fa-solid fa-box"></i> Lihat Paket</a>' +
        '</div>' +
        '<div class="side-section">BANTUAN</div>' +
        '<a href="riwayat.html"><i class="fa-solid fa-magnifying-glass"></i><span>Cek Pesanan</span></a>' +
        '<a href="pesan.html"><i class="fa-solid fa-cart-plus"></i><span>Buat Pesanan</span></a>' +
        '<a href="hubungi.html"><i class="fa-solid fa-comments"></i><span>Chat Admin</span></a>' +
        '<div class="side-section">LAYANAN</div>' +
        '<a href="digital.html?cat=apk-bug"><i class="fa-solid fa-bug"></i><span>APK Bug</span></a>' +
        '<a href="digital.html?cat=logo-sc"><i class="fa-solid fa-file"></i><span>Logo &amp; SC Bot</span></a>' +
        '<a href="digital.html"><i class="fa-solid fa-box"></i><span>Produk Digital</span></a>' +
        '<a href="digital.html?cat=apk-premium"><i class="fa-solid fa-crown"></i><span>APK Premium / Suntik Sosmed</span></a>' +
        '<a href="joki.html"><i class="fa-solid fa-bolt"></i><span>Joki Kontak</span></a>' +

        '<div class="side-section">UTAMA</div>' +
        '<a href="home.html"><i class="fa-solid fa-house"></i><span>Beranda</span></a>' +
        '<a href="channel.html"><i class="fa-solid fa-comments"></i><span>Channel Testimoni</span><em class="side-tag">Live</em></a>' +
        '<a href="leaderboard.html"><i class="fa-solid fa-trophy"></i><span>Leaderboard</span></a>' +
                
        '<div class="side-section">LAYANAN BOT</div>' +
        '<a href="botwa.html"><i class="fa-brands fa-whatsapp"></i><span>Sewa Bot (JPM / Jaga)</span></a>' +
        
        '<a href="push-kontak.html"><i class="fa-solid fa-paper-plane"></i><span>Push Kontak Otomatis</span></a>' +
        '<a href="joki.html"><i class="fa-solid fa-shield-halved"></i><span>Joki Kontak</span></a>' +
        '<a href="reaction.html"><i class="fa-solid fa-heart"></i><span>Reaction Saluran WA</span></a>' +
        '<a href="jasweb.html"><i class="fa-solid fa-globe"></i><span>Jasa Web</span></a>' +

        '<div class="side-section">TOKO</div>' +
        '<a href="buka-toko.html"><i class="fa-solid fa-store"></i><span>Buka / Kelola Toko</span></a>' +
        '<a href="keranjang.html"><i class="fa-solid fa-cart-shopping"></i><span>Keranjang</span></a>' +
        '<div class="side-section">PRODUK & JASA</div>' +
        '<a href="digital.html"><i class="fa-solid fa-box"></i><span>Produk Digital</span></a>' +
        '<a href="riwayat.html"><i class="fa-solid fa-clock-rotate-left"></i><span>Riwayat</span></a>' +
        '<a href="akun-jual.html"><i class="fa-solid fa-gamepad"></i><span>Akun Game</span></a>' +
        '<a href="pesan.html?type=jaspost"><i class="fa-solid fa-pen"></i><span>Jasa Post</span></a>' +

        '<div class="side-section">PARTNER</div>' +'<a href="daftar-partner.html"><i class="fa-solid fa-handshake"></i><span>Daftar Partner</span></a>' +'<a href="daftar-paid-promote.html"><i class="fa-solid fa-bullhorn"></i><span>Daftar Paid Promote</span></a>' +'<a href="blacklist.html"><i class="fa-solid fa-ban"></i><span>Blacklist</span></a>' +'<a href="buyer-manen.html"><i class="fa-solid fa-book"></i><span>Buyer Manen</span></a>' +'<a href="ajukan-fitur.html"><i class="fa-solid fa-lightbulb"></i><span>Ajukan Fitur</span></a>' +'<div class="side-section">BANTUAN</div>' +
        
        '<a href="donasi.html"><i class="fa-solid fa-hand-holding-heart"></i><span>Donasi</span></a>' +
        '<a href="riwayat.html"><i class="fa-solid fa-clock-rotate-left"></i><span>Riwayat Order</span></a>' +
        '<a href="antrian.html"><i class="fa-solid fa-list-check"></i><span>Cek Antrian</span></a>' +
        '<a href="laporan.html"><i class="fa-solid fa-flag"></i><span>Laporan</span></a>' +
        '<a href="https://wa.me/6285124697215" target="_blank" rel="noopener"><i class="fa-brands fa-whatsapp"></i><span>Hubungi Admin</span></a>' +

        '<div class="side-foot">Menu lain ada di sini. Akun ada di menu bawah.</div>';

      document.body.appendChild(overlay);
      document.body.appendChild(drawer);
      document.getElementById('sideClose').onclick = closeDrawer;
      if (isAdminPage) {
        drawer.innerHTML =
          '<div class="side-drawer-head"><div><div class="side-title">Panel Admin</div><div class="side-sub">Menu khusus admin</div></div>' +
          '<button type="button" class="side-close" id="sideClose">&times;</button></div>' +
          '<div class="side-section">MODERASI</div>' +
          '<a href="admin.html"><i class="fa-solid fa-list"></i><span>Pesanan Customer</span></a>' +
          '<a href="admin.html"><i class="fa-solid fa-comment-dots"></i><span>Teks Joki / Push</span></a>' +
          '<a href="admin.html"><i class="fa-solid fa-store"></i><span>Moderasi Toko</span></a>' +
          '<a href="admin.html"><i class="fa-solid fa-money-bill-wave"></i><span>Pengeluaran Akun</span></a>' +
          '<a href="admin.html"><i class="fa-solid fa-inbox"></i><span>Chat Inbox</span></a>' +
          '<a href="admin.html"><i class="fa-solid fa-broadcast-tower"></i><span>Nomor SW</span></a>' +
          '<div class="side-section">LAINNYA</div>' +
          '<a href="home.html"><i class="fa-solid fa-house"></i><span>Ke Website User</span></a>' +
          '<div class="side-foot">Hanya menu admin — tidak campur menu user.</div>';
        document.getElementById('sideClose').onclick = closeDrawer;
      }
    }

    updateBellBadge();

    try {
      var isAdminPage = /admin\.html/i.test(location.pathname || '') || /admin\.html/i.test(location.href || '');
      if (isAdminPage && document.getElementById('sideDrawer')) {
        document.getElementById('sideDrawer').innerHTML =
          '<div class="side-drawer-head">' +
            '<div><div class="side-title">Admin Menu</div><div class="side-sub">Khusus panel</div></div>' +
            '<button type="button" class="side-close" id="sideClose">&times;</button>' +
          '</div>' +
          '<div class="side-section">PANEL</div>' +
          '<a href="admin.html"><i class="fa-solid fa-gauge"></i><span>Dashboard Admin</span></a>' +
          '<a href="admin.html"><i class="fa-solid fa-box"></i><span>Pesanan</span></a>' +
          '<a href="admin.html"><i class="fa-solid fa-comment-dots"></i><span>Teks Joki</span></a>' +
          '<a href="admin.html"><i class="fa-solid fa-store"></i><span>Moderasi Toko</span></a>' +
          '<a href="admin-chat.html"><i class="fa-solid fa-inbox"></i><span>Chat Inbox</span></a>' +
          '<div class="side-section">LAINNYA</div>' +
          '<a href="home.html"><i class="fa-solid fa-house"></i><span>Ke Website</span></a>' +
          '<a href="riwayat.html"><i class="fa-solid fa-clock-rotate-left"></i><span>Riwayat User</span></a>' +
          '<div class="side-foot">Menu admin terpisah agar tidak berantakan.</div>';
        var sc = document.getElementById('sideClose');
        if (sc) sc.onclick = closeDrawer;
      }
    } catch (e) {}

  }

  // Kumpulkan semua notifikasi. Tiap item punya key unik (order + status, atau chat + waktu balas)
  // supaya bisa ditandai sudah dibaca.
  function collectNotifs() {
    var items = [];
    try {
      var orders = JSON.parse(localStorage.getItem('voxyy_orders') || '[]');
      orders.slice(0, 8).forEach(function (o) {
        var st = String(o.status || '');
        var s = st.toLowerCase();
        if (s.includes('sukses') || s.includes('selesai') || s.includes('batal')) return;
        items.push({
          key: 'order:' + (o.kode || o.paket || '') + ':' + st,
          icon: 'fa-box',
          title: o.paket || 'Order',
          sub: (o.kode || '') + ' · ' + (st || 'Proses'),
          href: 'riwayat.html'
        });
      });
    } catch (e) {}
    try {
      var chats = JSON.parse(localStorage.getItem('nailong_product_chats') || '{}');
      Object.keys(chats).forEach(function (k) {
        var arr = chats[k] || [];
        var last = arr[arr.length - 1];
        if (last && last.from === 'seller') {
          items.push({
            key: 'chat:' + k + ':' + (last.at || 0),
            icon: 'fa-comments',
            title: 'Pesan dibalas penjual',
            sub: (last.text || '').slice(0, 40),
            href: 'riwayat.html'
          });
        }
      });
    } catch (e) {}
    try {
      var unread = parseInt(localStorage.getItem('nailong_unread_admin') || '0', 10);
      if (unread > 0) items.push({ key: 'admin:' + unread, icon: 'fa-user-shield', title: 'Pesan dari admin', sub: unread + ' pesan baru', href: 'riwayat.html' });
    } catch (e) {}
    return items;
  }

  function getSeen() {
    try { return JSON.parse(localStorage.getItem('nailong_notif_seen') || '[]'); } catch (e) { return []; }
  }

  function markAllSeen(items) {
    try {
      var seen = getSeen();
      items.forEach(function (it) { if (seen.indexOf(it.key) < 0) seen.push(it.key); });
      localStorage.setItem('nailong_notif_seen', JSON.stringify(seen.slice(-300)));
      localStorage.removeItem('nailong_unread_admin');
    } catch (e) {}
  }

  // hanya yang belum pernah dibuka yang dihitung
  function countNotifs() {
    var seen = getSeen();
    return collectNotifs().filter(function (it) { return seen.indexOf(it.key) < 0; }).length;
  }

  function updateBellBadge() {
    var n = countNotifs();
    var dot = document.getElementById('bellDot');
    var cnt = document.getElementById('bellCount');
    if (n > 0) {
      if (dot) dot.style.display = 'block';
      if (cnt) { cnt.style.display = 'flex'; cnt.textContent = n > 9 ? '9+' : String(n); }
    } else {
      if (dot) dot.style.display = 'none';
      if (cnt) cnt.style.display = 'none';
    }
  }

  function openNotifSheet() {
    var existing = document.getElementById('notifSheet');
    if (existing) existing.remove();
    var items = collectNotifs();
    if (!items.length) {
      items.push({ key: 'none', icon: 'fa-bell', title: 'Tidak ada notifikasi baru', sub: 'Cek riwayat pesanan', href: 'riwayat.html' });
    }
    var ov = document.createElement('div');
    ov.id = 'notifSheet';
    ov.className = 'notif-sheet-overlay show';
    ov.innerHTML =
      '<div class="notif-sheet">' +
        '<div class="notif-sheet-head"><b>Notifikasi</b><button type="button" id="notifClose">&times;</button></div>' +
        items.map(function (it) {
          return '<a class="notif-item" href="' + it.href + '"><i class="fa-solid ' + it.icon + '"></i><div><div class="ni-t">' + it.title + '</div><div class="ni-s">' + it.sub + '</div></div></a>';
        }).join('') +
        '<a href="riwayat.html" class="btn-pesan" style="display:block;text-align:center;margin-top:10px;">Semua riwayat / pesanan</a>' +
      '</div>';
    document.body.appendChild(ov);
    ov.onclick = function (e) { if (e.target === ov) ov.remove(); };
    document.getElementById('notifClose').onclick = function () { ov.remove(); };
    markAllSeen(items);
    updateBellBadge();
  }

  // expose for refresh
  window.NailongUpdateBell = updateBellBadge;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', ensureHeader);
  } else {
    ensureHeader();
  }
})();
