/* Front-door fixes (Pass 1, Dec 28): the new home page's phone bar says Menu / Close, with Ask Piper inside (dcb-site.js does the same on other pages). */
(function () {
  var d = document, root = d.documentElement;
  function bar() { return d.querySelector('.bar'); }
  function size() { var h = bar(); if (h) root.style.setProperty('--dcbf-h', h.offsetHeight + 'px'); }
  function isOpen() { return !!d.querySelector('.bar details[open]'); }
  function close() { d.querySelectorAll('.bar details[open]').forEach(function (m) { m.open = false; }); }
  function row(panel, cls, label, target) {
    var have = panel.querySelector('.' + cls), there = d.querySelector(target);
    if (!there) { if (have) have.remove(); return; }
    if (have) return;
    var b = d.createElement('button'); b.type = 'button'; b.className = 'dcbf-row ' + cls; b.textContent = label;
    b.onclick = function () { close(); setTimeout(function () { var t = d.querySelector(target); if (t) t.click(); }, 60); };
    panel.appendChild(b);
  }
  // Sign Out sits in this list too once someone is signed in (dcb-site.js handles the tap on [data-signout]).
  function signout(panel) {
    var on = false; try { on = !!JSON.parse(localStorage.getItem('sb-gcorvodfcxhumesttwvj-auth-token')).access_token; } catch (e) {}
    var have = panel.querySelector('[data-signout]');
    if (!on) { if (have) have.remove(); return; }
    if (have) return;
    var x = d.createElement('a'); x.href = '/account'; x.textContent = 'Sign Out'; x.setAttribute('data-signout', '');
    panel.insertBefore(x, panel.querySelector('.dcbf-row'));
  }
  function paint() {
    var open = isOpen(); root.classList.toggle('dcbf-open', open);
    d.querySelectorAll('.bar header summary').forEach(function (s) {
      var t = s.querySelector('.dcbf-t'), word = open ? 'Close' : 'Menu';
      if (!t) { t = d.createElement('span'); t.className = 'dcbf-t'; s.appendChild(t); }
      if (t.textContent !== word) t.textContent = word;
      if (s.getAttribute('aria-label') !== word) s.setAttribute('aria-label', word);
    });
    if (!open) return;
    size();
    d.querySelectorAll('.bar header details>div').forEach(function (p) {
      signout(p);
      row(p, 'dcbf-piper', 'Ask Piper, Our AI Helper', '.pph-btn');
    });
  }
  function start() {
    if (!bar()) return;
    size(); paint();
    d.addEventListener('toggle', function () { setTimeout(paint, 30); }, true);
    var h = bar(); if (h) new MutationObserver(paint).observe(h, { childList: true, subtree: true });
    addEventListener('resize', size);
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', start); else start();
})();
