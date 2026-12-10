/* Bersihkan URL: buang ".html" dan "#" di address bar (tanpa reload). */
(function () {
  try {
    var p = location.pathname;
    if (/\.html$/.test(p)) {
      var n = p.replace(/\.html$/, '');
      if (/\/index$/.test(n)) n = n.replace(/\/index$/, '/');
      history.replaceState(null, '', (n || '/') + location.search);
    }
    if (location.hash && location.hash !== '#') {
      history.replaceState(null, '', location.pathname + location.search);
    }
  } catch (e) {}
})();
