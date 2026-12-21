/*
 * Tambahan halaman pembayaran:
 * - timer 20 menit (lalu order kadaluarsa, tombol konfirmasi mati)
 * - hapus tombol batal yang dobel
 */
(function () {
  var params = new URLSearchParams(location.search);
  var kode = params.get('kode');
  if (!kode) return;
  var WINDOW_MS = 20 * 60 * 1000;
  var KEY = 'nd_pay_' + kode;

  function load() { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; } }
  function save(m) { try { localStorage.setItem(KEY, JSON.stringify(m)); } catch (e) {} }
  function orderPatch(p) {
    try { if (window.VoxyyOrders && VoxyyOrders.updateOrderByKode) VoxyyOrders.updateOrderByKode(kode, p); } catch (e) {}
  }

  var meta = load() || { start: Date.now() };
  save(meta);

  // kirim data khusus (coin / kind) dari halaman Reaction ke order
  var kind = params.get('kind'), coins = Number(params.get('coins') || 0);
  if (kind) orderPatch({ kind: kind, coins: coins });

  var css = document.createElement('style');
  css.textContent =
    '.nd-pay-card{background:#FFF5E0;border:2.5px solid #111;border-radius:16px;box-shadow:4px 4px 0 #111;padding:12px;margin:10px 0;color:#111;font-family:"Courier New",monospace;text-align:center}' +
    '.nd-pay-cd{font-size:28px;font-weight:900;letter-spacing:2px}' +
    '.nd-pay-btn{padding:10px 16px;border:2.5px solid #111;border-radius:12px;background:#FFD600;font-weight:900;box-shadow:3px 3px 0 #111;cursor:pointer;color:#111;font-family:inherit}' +
    '.nd-pay-btn:disabled{background:#ddd;cursor:not-allowed;box-shadow:none}' +
    '.nd-pay-reward{font-size:26px;font-weight:900;margin-top:8px}';
  document.head.appendChild(css);

  var anchor = document.getElementById('totalBayar');
  var host = anchor ? anchor.parentNode : document.body;

  var timerCard = document.createElement('div');
  timerCard.className = 'nd-pay-card';
  timerCard.innerHTML = '<div style="font-weight:800;font-size:12px">Selesaikan pembayaran dalam</div><div class="nd-pay-cd" id="ndPayCd">20:00</div><div id="ndPayNote" style="font-size:11px;font-weight:700"></div>';

  if (anchor) host.insertBefore(timerCard, anchor); else host.appendChild(timerCard);

  // v2.0.0: struk TRX untuk transaksi gagal / dibatalkan / telat bayar (sukses tidak pakai struk)
  function fmtRp(n) { return 'Rp ' + Number(n || 0).toLocaleString('id-ID'); }
  function readOrder() {
    try {
      var list = JSON.parse(localStorage.getItem('voxyy_orders') || '[]');
      return list.find(function (o) { return o && o.kode === kode; }) || null;
    } catch (e) { return null; }
  }
  function showStruk(status, alasan) {
    var o = readOrder() || {};
    var paket = (typeof NDOrderLabel !== 'undefined' ? NDOrderLabel.text(o || { kode: kode }) : (o.paket || params.get('paket') || 'Order'));
    var jenis = (typeof NDOrderLabel !== 'undefined' ? NDOrderLabel.label(o || { kode: kode }) : '');
    var nominal = Number(o.finalAmount != null ? o.finalAmount : (o.amount != null ? o.amount : (o.harga != null ? o.harga : o.total)));
    var total = isFinite(nominal) && nominal > 0 ? 'Rp ' + nominal.toLocaleString('id-ID') : (params.get('total') || 'Rp 0');
    var masa = Number(o.hari) > 0 ? (o.hari + ' hari') : '';
    var waktu = new Date().toLocaleString('id-ID');
    var box = document.getElementById('ndStruk');
    if (!box) {
      box = document.createElement('div');
      box.id = 'ndStruk';
      box.className = 'nd-struk';
      var target = host.firstChild || host;
      if (host.firstChild) host.insertBefore(box, host.firstChild); else host.appendChild(box);
    }
    box.innerHTML =
      '<div class="nd-struk-paper">' +
        '<div class="nd-struk-head">NAILONG DIGITAL</div>' +
        '<div class="nd-struk-sub">STRUK TRANSAKSI</div>' +
        '<div class="nd-struk-dash"></div>' +
        '<div class="nd-struk-row"><span>TRX</span><b>' + kode + '</b></div>' +
        '<div class="nd-struk-row"><span>Waktu</span><b>' + waktu + '</b></div>' +
        (jenis ? '<div class="nd-struk-row"><span>Jenis</span><b>' + jenis + '</b></div>' : '') +
        '<div class="nd-struk-row"><span>Paket</span><b>' + paket + '</b></div>' +
        (masa ? '<div class="nd-struk-row"><span>Masa aktif</span><b>' + masa + '</b></div>' : '') +
        '<div class="nd-struk-row"><span>Total</span><b>' + total + '</b></div>' +
        '<div class="nd-struk-dash"></div>' +
        '<div class="nd-struk-status nd-st-' + status.toLowerCase().replace(/[^a-z]/g, '') + '">' + status + '</div>' +
        '<p class="nd-struk-note">' + alasan + '</p>' +
        '<div class="nd-struk-dash"></div>' +
        '<div class="nd-struk-foot">Terima kasih · Nailong Digital</div>' +
      '</div>' +
      '<div class="nd-struk-actions">' +
        '<a href="riwayat.html" class="nd-pay-btn">Lihat Riwayat</a>' +
        '<a href="home.html" class="nd-pay-btn">Kembali ke Home</a>' +
      '</div>';
    var tc = document.querySelector('.nd-pay-card');
    if (tc) tc.style.display = 'none';
    var k = document.getElementById('btnKonfirmasi');
    if (k) { k.disabled = true; k.style.opacity = '.5'; }
    box.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  window.ndShowStruk = function (status, alasan) {
    expired = true;
    if (status === 'DIBATALKAN') orderPatch({ status: 'Dibatalkan' });
    showStruk(status, alasan);
    try {
      var u = (window.firebase && firebase.auth && firebase.auth().currentUser) || null;
      if (window.NailongChannel && NailongChannel.postOrderResult) NailongChannel.postOrderResult(readOrder() || { kode: kode, paket: params.get('paket'), total: params.get('total') }, u, status);
    } catch (e) {}
  };

  var expired = false;
  function setExpired() {
    expired = true;
    orderPatch({ status: 'Kadaluarsa' });
    window.ndShowStruk('GAGAL - TELAT BAYAR', 'Waktu pembayaran 20 menit sudah habis. Transaksi dibatalkan otomatis. Silakan buat pesanan baru.');
  }
  function tick() {
    if (expired) return;
    var left = meta.start + WINDOW_MS - Date.now();
    if (left <= 0) { setExpired(); return; }
    var s = Math.ceil(left / 1000);
    document.getElementById('ndPayCd').textContent = String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
  }
  tick();
  setInterval(tick, 1000);

  // buang tombol batal yang dobel (sisa halaman lama)
  document.addEventListener('DOMContentLoaded', function () {
    var dup = document.querySelectorAll('#btnCancelOrder');
    if (dup.length > 1) dup[1].remove();
  });
})();
