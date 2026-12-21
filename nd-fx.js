/* v2.0.0: animasi & notifikasi kecil (sukses / proses / logout) */
(function () {
  if (window.NDFx) return;
  var css = '' +
    '.ndfx-wrap{position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;background:rgba(17,17,17,.35);animation:ndfxIn .25s ease both}' +
    '.ndfx-card{background:#FFFDF6;border:3px solid #111;border-radius:20px;box-shadow:6px 6px 0 #111;padding:26px 22px 20px;min-width:240px;max-width:320px;text-align:center;font-family:"Courier New",monospace;color:#111;animation:ndfxPop .45s cubic-bezier(.2,1.4,.4,1) both}' +
    '.ndfx-ic{width:76px;height:76px;margin:0 auto 12px;border-radius:50%;background:#FFD600;border:3px solid #111;box-shadow:3px 3px 0 #111;display:flex;align-items:center;justify-content:center}' +
    '.ndfx-ic svg{width:44px;height:44px}' +
    '.ndfx-ic path{stroke:#111;stroke-width:6;fill:none;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:60;stroke-dashoffset:60;animation:ndfxDraw .5s .25s ease forwards}' +
    '.ndfx-t{font-weight:900;font-size:16px;margin:4px 0 4px}.ndfx-s{font-size:12px;color:#555;font-weight:700}' +
    '.ndfx-spin{width:56px;height:56px;margin:0 auto 12px;border:5px solid #111;border-top-color:#FFD600;border-radius:50%;animation:ndfxSpin .8s linear infinite}' +
    '.ndfx-toast{position:fixed;left:50%;bottom:104px;transform:translateX(-50%);z-index:99999;background:#FFD600;color:#111;border:2.5px solid #111;border-radius:14px;box-shadow:4px 4px 0 #111;padding:10px 16px;font:900 13px "Courier New",monospace;animation:ndfxToast .35s ease both, ndfxOut .35s ease 2.4s forwards;max-width:86vw;text-align:center}' +
    '@keyframes ndfxIn{from{opacity:0}to{opacity:1}}' +
    '@keyframes ndfxPop{from{transform:scale(.6);opacity:0}to{transform:scale(1);opacity:1}}' +
    '@keyframes ndfxDraw{to{stroke-dashoffset:0}}' +
    '@keyframes ndfxSpin{to{transform:rotate(360deg)}}' +
    '@keyframes ndfxToast{from{transform:translate(-50%,20px);opacity:0}to{transform:translate(-50%,0);opacity:1}}' +
    '@keyframes ndfxOut{to{opacity:0;transform:translate(-50%,10px)}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  // Popup sukses dengan centang yang tergambar
  window.NDFx = {
    success: function (title, sub, ms) {
      var w = document.createElement('div'); w.className = 'ndfx-wrap';
      w.innerHTML = '<div class="ndfx-card"><div class="ndfx-ic"><svg viewBox="0 0 48 48"><path d="M12 25 L21 34 L37 15"/></svg></div>' +
        '<div class="ndfx-t">' + esc(title || 'Berhasil') + '</div><div class="ndfx-s">' + esc(sub || '') + '</div></div>';
      document.body.appendChild(w);
      setTimeout(function () { w.style.transition = 'opacity .3s'; w.style.opacity = '0'; setTimeout(function () { w.remove(); }, 320); }, ms || 1800);
    },
    // Popup proses (logout, menyimpan) — mengembalikan fungsi untuk menutup
    busy: function (title) {
      var w = document.createElement('div'); w.className = 'ndfx-wrap';
      w.innerHTML = '<div class="ndfx-card"><div class="ndfx-spin"></div><div class="ndfx-t">' + esc(title || 'Memproses...') + '</div></div>';
      document.body.appendChild(w);
      return function () { w.remove(); };
    },
    toast: function (msg, ms) {
      var t = document.createElement('div'); t.className = 'ndfx-toast'; t.textContent = msg;
      document.body.appendChild(t);
      setTimeout(function () { t.remove(); }, ms || 2800);
    }
  };
})();
