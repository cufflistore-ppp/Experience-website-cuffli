/**
 * ND Light — semua latar gelap / kaca (glass) diganti krem, teks terang jadi hitam.
 * Overlay layar penuh (mis. dim saat popup) tetap dibiarkan.
 */
(function () {
  var CREAM = '#FFFDF6', INK = '#111111';
  var SKIP = { IMG:1, VIDEO:1, CANVAS:1, SVG:1, PATH:1, SCRIPT:1, STYLE:1, I:1, LINK:1, NAV:1, HEADER:0 };

  function rgba(s) {
    var m = String(s || '').match(/rgba?\(([^)]+)\)/);
    if (!m) return null;
    var p = m[1].split(/[ ,\/]+/).filter(Boolean).map(parseFloat);
    return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 };
  }
  function lum(c) { return (0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b) / 255; }

  function isFullOverlay(el, cs, bg) {
    if (cs.position !== 'fixed' || bg.a >= 0.9) return false;
    var r = el.getBoundingClientRect();
    return r.width >= window.innerWidth * 0.9 && r.height >= window.innerHeight * 0.9;
  }

  // latar efektif: naik ke atas sampai ketemu latar yang tidak transparan
  function effectiveBg(el) {
    var n = el;
    while (n && n.nodeType === 1) {
      var c = rgba(getComputedStyle(n).backgroundColor);
      if (c && c.a > 0.5) return c;
      n = n.parentElement;
    }
    return { r: 255, g: 255, b: 255, a: 1 };
  }

  function hasDirectText(el) {
    for (var i = 0; i < el.childNodes.length; i++) {
      var t = el.childNodes[i];
      if (t.nodeType === 3 && t.nodeValue.trim()) return true;
    }
    return false;
  }

  function fix(el) {
    if (SKIP[el.tagName]) return;
    if (el.closest && el.closest('#ndSkeleton, .nd-skeleton-overlay')) return;
    // garis tiga (hamburger) sengaja hitam di atas krem: jangan dikonversi
    if (el.closest && el.closest('.btn-hamburger-right, .btn-hamburger-left, .nd-keep-dark')) return;
    var cs = getComputedStyle(el);
    if (cs.backdropFilter && cs.backdropFilter !== 'none') {
      el.style.setProperty('backdrop-filter', 'none', 'important');
      el.style.setProperty('-webkit-backdrop-filter', 'none', 'important');
    }
    var bg = rgba(cs.backgroundColor);
    if (bg && bg.a > 0.02 && lum(bg) < 0.42 && !isFullOverlay(el, cs, bg) && !el.dataset.ndLight) {
      el.style.setProperty('background-color', CREAM, 'important');
      el.style.setProperty('background-image', 'none', 'important');
      el.dataset.ndLight = '1';
    }
    // teks terang di latar krem jadi hitam
    if (hasDirectText(el)) {
      var fg = rgba(cs.color);
      if (fg && lum(fg) > 0.5 && lum(effectiveBg(el)) > 0.6) {
        el.style.setProperty('color', INK, 'important');
      }
    }
  }

  var scheduled = false;
  function run() {
    scheduled = false;
    var all = document.body ? document.body.querySelectorAll('*') : [];
    for (var i = 0; i < all.length; i++) fix(all[i]);
  }
  function schedule() {
    if (scheduled) return;
    scheduled = true;
    setTimeout(run, 150);
  }

  function start() {
    schedule();
    setTimeout(schedule, 800);
    setTimeout(schedule, 2500);
    var mo = new MutationObserver(schedule);
    mo.observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
