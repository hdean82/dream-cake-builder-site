/* Dream Cake Builder: install-as-an-app helper.
   Registers the service worker and adds an "Install App" item to the site menu
   (Studio) when the browser allows installing. iPhone and iPad get the
   Add to Home Screen steps instead, since Safari has no install button. */
(function () {
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('/sw.js').catch(function () {});
    });
  }

  // Opening the app clears the red number on its icon and the waiting notifications.
  function clearBadge() {
    try { if (navigator.clearAppBadge) navigator.clearAppBadge().catch(function () {}); } catch (e) {}
    try { if ('serviceWorker' in navigator) navigator.serviceWorker.ready.then(function (r) { return r.getNotifications(); }).then(function (l) { l.forEach(function (n) { n.close(); }); }).catch(function () {}); } catch (e) {}
  }
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') clearBadge(); });
  window.addEventListener('load', clearBadge);

  var standalone = function () { return matchMedia('(display-mode: standalone)').matches || navigator.standalone === true; };
  var iOS = function () { return /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1); };
  var deferred = null;

  function items() { return document.querySelectorAll('[data-dcb-install]'); }
  function hideAll() { items().forEach(function (b) { b.hidden = true; }); }

  function addItem() {
    if (standalone()) return;
    var panels = document.querySelectorAll('.dcb-menu-panel');
    panels.forEach(function (p) {
      if (p.querySelector('[data-dcb-install]')) return;
      var b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('data-dcb-install', '');
      b.textContent = '📲 Install App';
      b.hidden = !deferred && !iOS();
      b.style.cssText = 'display:block;width:100%;text-align:left;margin:6px 0 0;padding:10px 12px;border:1px solid #eed3e3;border-radius:9px;background:#fde3f0;color:#9a1b5f;font:inherit;font-weight:600;cursor:pointer';
      b.addEventListener('click', onClick);
      p.insertBefore(b, p.firstChild);
    });
  }

  function onClick() {
    if (deferred) {
      var ev = deferred; deferred = null;
      ev.prompt();
      ev.userChoice.then(function (c) { if (c.outcome === 'accepted') hideAll(); else items().forEach(function (b) { b.hidden = !iOS(); }); }).catch(function () {});
      return;
    }
    if (iOS()) {
      alert('To install: tap the Share button (the square with an arrow) at the bottom of Safari, scroll down, tap Add to Home Screen, then tap Add.');
    }
  }

  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    deferred = e;
    window.__dcbInstall = e;
    addItem();
    items().forEach(function (b) { b.hidden = false; });
  });
  window.addEventListener('appinstalled', function () { deferred = null; hideAll(); });

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', addItem); else addItem();
})();
