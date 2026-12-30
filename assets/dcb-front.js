/* The home page's phone bar says Menu (Pass 1, Dec 28). The menu itself is the shared slide-in one in dcb-appnav.js. */
(function () {
  var d = document;
  function start() {
    var bar = d.querySelector('.bar'); if (!bar) return;
    var size = function () { d.documentElement.style.setProperty('--dcbf-h', bar.offsetHeight + 'px'); };
    bar.querySelectorAll('header summary').forEach(function (s) { var t = d.createElement('span'); t.className = 'dcbf-t'; t.textContent = 'Menu'; s.appendChild(t); s.setAttribute('aria-label', 'Menu'); });
    size(); addEventListener('resize', size);
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', start); else start();
})();
