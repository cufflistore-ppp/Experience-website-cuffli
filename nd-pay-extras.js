/*
 * Tambahan halaman pembayaran:
 * - timer 20 menit (lalu order kadaluarsa, tombol konfirmasi mati)
 * - hadiah Perak acak 0–500 per pesanan (disimpan di order, di-ACC founder)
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

  var meta = load() || { start: Date.now(), reward: null };
  if (meta.reward === null) meta.reward = Math.floor(Math.random() * 501); // 0–500 Perak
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

  var rewardCard = document.createElement('div');
  rewardCard.className = 'nd-pay-card';
  rewardCard.innerHTML = '<div style="font-weight:900">🎁 Hadiah pembayaran</div><div style="font-size:12px;font-weight:700;margin:4px 0 8px">Buka untuk dapat Perak (0–500)</div>' +
    '<button type="button" class="nd-pay-btn" id="ndRewardBtn">Buka hadiah</button><div class="nd-pay-reward" id="ndRewardVal"></div>';

  if (anchor) { host.insertBefore(timerCard, anchor); host.insertBefore(rewardCard, anchor); }
  else { host.appendChild(timerCard); host.appendChild(rewardCard); }

  function revealed() { return !!meta.revealed; }
  function paintReward() {
    var btn = document.getElementById('ndRewardBtn'), val = document.getElementById('ndRewardVal');
    if (revealed()) { btn.disabled = true; btn.textContent = 'Sudah dibuka'; val.textContent = '+' + meta.reward + ' Perak'; }
  }
  document.getElementById('ndRewardBtn').onclick = function () {
    meta.revealed = true; save(meta); orderPatch({ reward: meta.reward }); paintReward();
  };
  paintReward();

  var expired = false;
  function setExpired() {
    expired = true;
    var cd = document.getElementById('ndPayCd');
    cd.textContent = 'Waktu habis';
    document.getElementById('ndPayNote').textContent = 'Pesanan kadaluarsa. Buat pesanan baru untuk membayar.';
    var k = document.getElementById('btnKonfirmasi');
    if (k) { k.disabled = true; k.style.opacity = '.5'; }
    orderPatch({ status: 'Kadaluarsa' });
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
