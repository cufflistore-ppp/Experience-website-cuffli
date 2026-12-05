/**
 * Maintenance mode guard.
 * Founder sets localStorage / Firebase flag nd_maintenance = true
 * All pages except founder.html & admin.html redirect to maintenance.html
 */
(function () {
  var path = (location.pathname || '').split('/').pop() || '';
  if (/founder|admin|maintenance|login/i.test(path)) return;

  function check() {
    var on = false;
    try {
      on = localStorage.getItem('nd_maintenance') === '1' || localStorage.getItem('nd_maintenance') === 'true';
    } catch (e) {}
    // also try Firebase if available
    try {
      if (window.firebase && firebase.database) {
        firebase.database().ref('settings/maintenance').once('value').then(function (snap) {
          var v = snap.val();
          if (v === true || v === 1 || v === '1') {
            try { localStorage.setItem('nd_maintenance', '1'); } catch (e) {}
            if (!/maintenance/i.test(location.pathname || '')) location.replace('maintenance.html');
          }
        }).catch(function () {});
      }
    } catch (e) {}
    if (on && !/maintenance/i.test(path)) {
      location.replace('maintenance.html');
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', check);
  } else {
    check();
  }
})();
