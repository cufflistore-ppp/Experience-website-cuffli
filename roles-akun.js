/**
 * Halaman akun: kartu stadium + role HANYA jika sudah login.
 * Guest = login dulu, tidak auto-masuk.
 */
(function () {
  function el(html) {
    var d = document.createElement('div');
    d.innerHTML = html.trim();
    return d.firstChild;
  }

  function removeCard() {
    var old = document.getElementById('ndRoleCard');
    if (old) old.remove();
  }

  function mount(profile, user) {
    removeCard();
    if (!user) return;

    var host = document.getElementById('viewLoggedIn') || document.querySelector('.akun-page');
    if (!host) return;

    var role = (profile && profile.role) || 'pengunjung';
    var label = window.NDRoles ? NDRoles.roleLabel(role) : role;
    var name = (profile && profile.name) || user.displayName || 'User';
    var photo = (profile && profile.photo) || user.photoURL || 'nd-logo-gold.jpg';
    var idp = (profile && profile.idPublic) || ('ND' + (user.uid || '').slice(-6).toUpperCase());
    var changes = Number((profile && profile.profileChangeCount) || 0);
    var left = Math.max(0, 3 - changes);
    var canStore = role === 'partner' || role === 'founder';
    var canGrup = false;
    var isFounder = role === 'founder';
    var canEdit = left > 0;

    var ndEsc = function (v) { return String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
    // v2.0.0: foto & nama bisa diganti kapan saja (tanpa batas), langsung tersimpan permanen
    var card = el(
      '<div id="ndRoleCard" class="nd-role-wrap">' +
        '<div class="nd-stadium-card">' +
          '<label class="nd-av-wrap" for="ndEditPhotoFile" title="Ganti foto profil">' +
            '<img class="nd-st-avatar" id="ndAvPreview" src="' + ndEsc(photo) + '" alt="" onerror="this.src=\'nd-logo-gold.jpg\'">' +
            '<span class="nd-av-cam"><i class="fa-solid fa-camera"></i></span>' +
          '</label>' +
          '<div class="nd-st-info">' +
            '<div class="nd-st-name" id="ndNameView">' + ndEsc(name) + '</div>' +
            '<div class="nd-st-id">ID: ' + ndEsc(idp) + '</div>' +
            '<div class="nd-st-role">Role: <b>' + ndEsc(label) + '</b></div>' +
          '</div>' +
        '</div>' +
        '<div class="nd-edit-box">' +
          '<label>Nama profil</label>' +
          '<div class="nd-name-row">' +
            '<input id="ndEditName" maxlength="40" value="' + ndEsc(name) + '">' +
            '<button type="button" class="nd-name-ok" id="ndSaveName"><i class="fa-solid fa-check"></i> Konfirmasi</button>' +
          '</div>' +
          '<p class="nd-hint">Ketuk foto profil untuk pilih foto dari galeri. Foto dan nama langsung tersimpan dan bisa diubah lagi kapan saja.</p>' +
          '<input type="file" id="ndEditPhotoFile" accept="image/*" style="display:none">' +
          '<p id="ndEditMsg" style="font-size:12px;font-weight:700;margin:6px 0 0;color:#111"></p>' +
        '</div>' +
        '<div class="nd-role-actions">' +
          (role === 'pengunjung' || String(role).indexOf('buyer_sultan') === 0
            ? '<a class="nd-role-btn" href="daftar-partner.html"><i class="fa-solid fa-handshake"></i> Daftar Partner</a>'
            : '') +
          (canStore
            ? '<a class="nd-role-btn accent" href="buka-toko.html"><i class="fa-solid fa-store"></i> Kelola Toko Saya</a>' +
              '<a class="nd-role-btn" href="store-settings.html"><i class="fa-solid fa-qrcode"></i> QRIS & Kontak Toko</a>' +
              '<a class="nd-role-btn" href="kirim-testimoni.html"><i class="fa-solid fa-camera"></i> Upload Bukti TF / Testimoni</a>'
            : '') +
          (canGrup
            ? '<a class="nd-role-btn accent" href="grup.html"><i class="fa-solid fa-users"></i> Tambah Grup Paid Promote</a>'
            : '') +
          (isFounder
            ? '<a class="nd-role-btn founder" href="founder.html"><i class="fa-solid fa-briefcase"></i> Ruangan Kerja Founder</a>'
            : '') +
          '<a class="nd-role-btn ghost" href="blacklist.html"><i class="fa-solid fa-ban"></i> Blacklist Partner/PP</a>' +
          '<a class="nd-role-btn ghost" href="buyer-manen.html"><i class="fa-solid fa-book"></i> Buyer Manen</a>' +
          '<a class="nd-role-btn ghost" href="channel.html"><i class="fa-solid fa-comments"></i> Channel Testimoni</a>' +
          '<button type="button" class="nd-role-btn accent" id="ndPushBtn"><i class="fa-solid fa-bell"></i> Aktifkan notifikasi HP</button>' +
          '<button type="button" class="nd-role-btn" id="ndLogoutBtn" style="width:100%;background:#ffcdd2;border:2.5px solid #111;box-shadow:4px 4px 0 #111;border-radius:14px;font-weight:900;padding:12px;cursor:pointer;color:#111;">' +
            '<i class="fa-solid fa-right-from-bracket"></i> Logout' +
          '</button>' +
        '</div>' +
      '</div>'
    );

    var first = host.firstChild;
    host.insertBefore(card, first);

    // foto dari galeri -> kecilkan ke 256px JPEG -> langsung simpan permanen
    var fileInput = document.getElementById('ndEditPhotoFile');
    if (fileInput) {
      fileInput.onchange = function () {
        var f = fileInput.files && fileInput.files[0];
        var msg = document.getElementById('ndEditMsg');
        if (!f) return;
        if (!/^image\//.test(f.type)) { msg.textContent = 'File harus berupa gambar'; return; }
        msg.textContent = 'Menyimpan foto...';
        var rd = new FileReader();
        rd.onload = function () {
          var img = new Image();
          img.onload = async function () {
            var max = 256, w = img.width, h = img.height, k = Math.min(1, max / Math.max(w, h));
            var c = document.createElement('canvas');
            c.width = Math.round(w * k); c.height = Math.round(h * k);
            c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
            var data = c.toDataURL('image/jpeg', 0.85);
            try {
              await NDRoles.updateProfile(user.uid, { photo: data });
              msg.textContent = 'Foto profil tersimpan.';
              setTimeout(boot, 400);
            } catch (e) { msg.textContent = e.message || String(e); }
          };
          img.onerror = function () { msg.textContent = 'Foto tidak bisa dibaca'; };
          img.src = rd.result;
        };
        rd.readAsDataURL(f);
      };
    }

    var nb = document.getElementById('ndSaveName');
    if (nb) {
      nb.onclick = async function () {
        var msg = document.getElementById('ndEditMsg');
        var nm = document.getElementById('ndEditName').value.trim();
        if (!nm) { msg.textContent = 'Nama tidak boleh kosong'; return; }
        msg.textContent = 'Menyimpan nama...';
        try {
          await NDRoles.updateProfile(user.uid, { name: nm });
          msg.textContent = 'Nama tersimpan.';
          setTimeout(boot, 400);
        } catch (e) { msg.textContent = e.message || String(e); }
      };
    }

    var pb = document.getElementById('ndPushBtn');
    if (pb) pb.onclick = async function () {
      try { await NDPush.enable(); alert('Notifikasi HP aktif di perangkat ini.'); }
      catch (e) { alert(e.message || String(e)); }
    };

    var lo = document.getElementById('ndLogoutBtn');
    if (lo) {
      lo.onclick = async function () {
        var done = window.NDFx ? NDFx.busy('Sedang logout...') : function () {};
        try {
          if (window.VoxyyAuth && VoxyyAuth.signOut) await VoxyyAuth.signOut();
          else if (firebase.auth) await firebase.auth().signOut();
        } catch (e) {}
        try { localStorage.removeItem('nailong_logged_in'); } catch (e) {}
        done();
        if (window.NDFx) NDFx.success('Berhasil logout', 'Sampai jumpa lagi!', 1400);
        removeCard();
        var g = document.getElementById('viewGuest');
        var l = document.getElementById('viewLoggedIn');
        if (g) g.style.display = 'block';
        if (l) l.style.display = 'none';
        var bl = document.getElementById('btnLogout');
        // also trigger original logout if any
        if (bl) try { bl.click(); } catch (e) {}
        location.href = 'akun.html';
      };
    }
  }

  async function boot() {
    if (!window.NDRoles) return;
    var user = null;
    try {
      if (window.VoxyyAuth && VoxyyAuth.currentUser) user = VoxyyAuth.currentUser();
      if (!user && typeof firebase !== 'undefined' && firebase.auth) user = firebase.auth().currentUser;
    } catch (e) {}

    // jangan pakai localStorage palsu sebagai login
    if (!user) {
      removeCard();
      var g = document.getElementById('viewGuest');
      var l = document.getElementById('viewLoggedIn');
      if (g) g.style.display = 'block';
      if (l) l.style.display = 'none';
      return;
    }
    var profile = await NDRoles.ensureUserProfile(user);
    mount(profile, user);
  }

  document.addEventListener('DOMContentLoaded', function () {
    setTimeout(boot, 600);
    if (typeof firebase !== 'undefined' && firebase.auth) {
      firebase.auth().onAuthStateChanged(function (u) {
        if (!u) {
          removeCard();
          var g = document.getElementById('viewGuest');
          var l = document.getElementById('viewLoggedIn');
          if (g) g.style.display = 'block';
          if (l) l.style.display = 'none';
        } else {
          setTimeout(boot, 300);
        }
      });
    }
  });
})();
