/* Tap a cake photo to see it bigger. Built by tools/lightbox/build.py for one design (__NAME__); change it there, not here. */
(function () {
  'use strict';
  var CARD = '__CARD__', TITLE = '__TITLE__', CAT = '__CAT__', SCOPE = '__SCOPE__';
  var D = window.__DATA__ || {};
  if (window.__P___box) return;
  window.__P___box = 1;
  var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var list = [], at = 0, box = null, back = null, held = [], startX = null;
  var text = function (c, sel) { var e = sel && c.querySelector(sel); return e ? e.textContent.trim() : ''; };
  function mark() {
    Array.prototype.forEach.call(document.querySelectorAll(CARD), function (c) {
      if (c.dataset.__P__Card || c.tagName === 'BUTTON' || !c.querySelector('img')) return;
      c.dataset.__P__Card = '1'; c.tabIndex = 0; c.setAttribute('role', 'button'); c.setAttribute('aria-haspopup', 'dialog');
      c.onclick = function () {}; /* iPhone Safari only reports a tap on a plain block that has its own click handler */
    });
  }
  function fill() {
    var c = list[at], img = c.querySelector('img'), title = text(c, TITLE), cat = text(c, CAT), sample = !!c.querySelector('em,.__P__-capbar,.__P__-sample,.__P__-sample-badge,figcaption') || !!D.sampleGal;
    box.querySelector('.__P__-box-count').textContent = (at + 1) + ' of ' + list.length;
    var big = box.querySelector('.__P__-box-img'); big.src = img.currentSrc || img.src; big.alt = img.alt;
    box.querySelector('.__P__-box-sample').hidden = !sample;
    box.querySelector('.__P__-box-title').textContent = title;
    box.querySelector('.__P__-box-cat').textContent = cat;
    box.setAttribute('aria-label', title || 'Cake Photo');
  }
  function turn(by) { at = (at + by + list.length) % list.length; fill(); }
  function open(card) {
    list = Array.prototype.filter.call((card.closest(SCOPE) || document).querySelectorAll(CARD), function (c) { return c.getClientRects().length && c.querySelector('img'); });
    at = Math.max(0, list.indexOf(card)); back = card;
    var use = D.accepting !== false ? '<button type="button" class="__P__-box-use">' + (D.inspo ? 'Use as Inspiration' : 'Request a Cake Like This') + '</button>' : '';
    box = document.createElement('div'); box.className = '__P__-box'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true');
    box.innerHTML = '<div class="__P__-box-in"><div class="__P__-box-top"><p class="__P__-box-count" role="status"></p><button type="button" class="__P__-box-close" ><span aria-hidden="true">&times;</span> Close</button></div>' +
      '<div class="__P__-box-stage"><img class="__P__-box-img" alt=""></div><p class="__P__-box-sample">Sample Photo</p><h2 class="__P__-box-title"></h2><p class="__P__-box-cat"></p>' + use +
      (list.length > 1 ? '<div class="__P__-box-turn"><button type="button" data-__P__-turn="-1">← Previous</button><button type="button" data-__P__-turn="1">Next →</button></div>' : '') + '</div>';
    held = Array.prototype.filter.call(document.body.children, function (e) { return !e.inert; });
    held.forEach(function (e) { e.inert = true; });
    document.body.appendChild(box); document.documentElement.classList.add('__P__-box-lock');
    fill(); box.querySelector('.__P__-box-close').focus({ preventScroll: true });
    box.addEventListener('click', function (e) {
      var t;
      if (e.target.closest('.__P__-box-close') || e.target === box) return shut(true);
      if ((t = e.target.closest('[data-__P__-turn]'))) return turn(+t.getAttribute('data-__P__-turn'));
      if (e.target.closest('.__P__-box-use')) {
        var c = list[at], detail = { title: text(c, TITLE), cat: text(c, CAT), card: c };
        shut(false); document.dispatchEvent(new CustomEvent('__P__-use', { detail: detail }));
      }
    });
    var stage = box.querySelector('.__P__-box-stage');
    stage.addEventListener('touchstart', function (e) { startX = e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true });
    stage.addEventListener('touchend', function (e) { if (startX === null || list.length < 2) return; var dx = e.changedTouches[0].clientX - startX; startX = null; if (Math.abs(dx) > 48) turn(dx < 0 ? 1 : -1); }, { passive: true });
  }
  function shut(refocus) {
    if (!box) return;
    box.remove(); box = null; document.documentElement.classList.remove('__P__-box-lock');
    held.forEach(function (e) { e.inert = false; }); held = [];
    if (refocus && back && back.isConnected) back.focus({ preventScroll: true });
  }
  document.addEventListener('click', function (e) {
    if (box) return;
    var card = e.target.closest && e.target.closest(CARD);
    if (!card || !card.querySelector('img')) return;
    e.preventDefault(); e.stopImmediatePropagation(); open(card);
  }, true);
  document.addEventListener('keydown', function (e) {
    if (!box) { var c = (e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches(CARD) && e.target.tagName !== 'BUTTON'; if (c) { e.preventDefault(); e.target.click(); } return; }
    if (e.key === 'Escape') { e.stopImmediatePropagation(); shut(true); }
    else if (e.key === 'ArrowLeft' && list.length > 1) turn(-1);
    else if (e.key === 'ArrowRight' && list.length > 1) turn(1);
    else if (e.key === 'Tab') { var f = box.querySelectorAll('button'), first = f[0], last = f[f.length - 1]; if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); } else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); } }
  }, true);
  /* Close is also caught before anything else on the page can swallow the click, and on the mouse button coming up. */
  var pressed = false, onClose = function (e) { return box && e.target.closest && e.target.closest('.__P__-box-close'); };
  addEventListener('pointerdown', function (e) { pressed = !!onClose(e); }, true);
  addEventListener('pointerup', function (e) { if (pressed && e.pointerType === 'mouse' && e.button === 0 && onClose(e)) shut(true); pressed = false; }, true);
  addEventListener('click', function (e) { if (onClose(e)) { e.preventDefault(); e.stopImmediatePropagation(); shut(true); } }, true);
  addEventListener('popstate', function () { shut(false); });
  new MutationObserver(mark).observe(document.body, { childList: true, subtree: true });
  mark();
})();
