/* While the site says Opening Soon (functions/_middleware.js, CLOSED = true), a few pages stay open: Account, Terms, Privacy and the customer pages.
   Their links to the rest of the site used to drop people back on the front page with no reason given. This file is added to those pages only while the
   site is closed, and a tap on a page that isn't open yet says so in a small card instead. data-open is the middleware's own list, so there is one list.
   Our team and our own accounts (cookies dcb_team_ui, dcb_beta_ui) are let through as usual. */
(function () {
  'use strict';
  if (window.dcbClosed) return;
  var me = document.currentScript, open; try { open = new RegExp(me.getAttribute('data-open'), 'i'); } catch (e) { return; }
  var ours = function () { return /(?:^|; )dcb_(?:team|beta)_ui=1/.test(document.cookie); };
  function shut(href) {
    if (ours()) return false;
    var u; try { u = new URL(href, location.href); } catch (e) { return false; }
    if (!/^https?:$/.test(u.protocol) || u.hostname.replace(/^www\./, '') !== location.hostname.replace(/^www\./, '')) return false;
    var p = u.pathname, q = u.searchParams;
    if (p === location.pathname || p === '/' && !u.hash || /^\/(s|o|l|team)\//i.test(p) || /\.[a-z0-9]{2,12}$/i.test(p) && !/\.html$/i.test(p)) return false;
    if (/^\/studio(\.html)?\/?$/i.test(p) && (q.has('review') || q.get('view') === '1' || q.get('attach') === '1')) return false;
    if (/^\/demo\/?$/i.test(p)) return true;
    return !open.test(p);
  }
  var from = null, box = null;
  function hide() { if (!box) return; box.remove(); box = null; if (from && from.focus) from.focus({ preventScroll: true }); }
  function say(name, by) {
    hide(); from = by || null; name = String(name || '').replace(/[→›]/g, '').replace(/\s+/g, ' ').trim(); if (!name || name.length > 40) name = 'That page';
    if (!document.getElementById('dcbShutCss')) { var st = document.createElement('style'); st.id = 'dcbShutCss'; st.textContent =
      '.dcb-shut{position:fixed;inset:0;z-index:2147483100;display:flex;align-items:center;justify-content:center;padding:18px;background:rgba(34,29,41,.45);font:400 17px/1.5 "Source Sans 3",system-ui,sans-serif}' +
      '.dcb-shut>div{width:100%;max-width:420px;box-sizing:border-box;padding:24px 22px;border:1px solid #e9e5ee;border-radius:16px;background:#fff;color:#221d29;text-align:center}' +
      'html .dcb-shut.dcb-shut h2{margin:0 0 8px;font:500 26px/1.2 "Playfair Display",Georgia,serif;color:#221d29}.dcb-shut p{margin:0 0 18px;color:#4d4757}' +
      'html .dcb-shut.dcb-shut :is(a,button){display:flex;align-items:center;justify-content:center;width:100%;box-sizing:border-box;min-height:46px;margin:8px 0 0;padding:8px 14px;border:1px solid #d5cee0;border-radius:10px;background:#fff;color:#221d29;font:600 17px/1.2 "Source Sans 3",system-ui,sans-serif;text-decoration:none;cursor:pointer}' +
      'html .dcb-shut.dcb-shut button{border-color:#6d4bb5;background:#6d4bb5;color:#fff}'; document.head.appendChild(st); }
    box = document.createElement('div'); box.className = 'dcb-shut'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-labelledby', 'dcbShutH');
    box.innerHTML = '<div><h2 id="dcbShutH">Not Open Yet</h2><p><b></b> opens when Dream Cake Builder does. Already ordered a cake? Your order is easy to find.</p><button type="button">Stay on This Page</button><a href="/find-orders">Find My Cake Orders</a><a href="mailto:support@dreamcakebuilder.com">Email Us</a></div>';
    box.querySelector('b').textContent = name;
    box.addEventListener('click', function (e) { if (e.target === box || e.target.closest('button')) hide(); });
    document.body.appendChild(box); box.querySelector('button').focus({ preventScroll: true });
  }
  window.dcbClosed = { is: shut, say: say };
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') hide(); });
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]'); if (!a || a.closest('.dcb-shut') || a.hasAttribute('data-signout') || !shut(a.href)) return;
    e.preventDefault(); e.stopPropagation(); say(a.textContent, a);
  }, true);
})();
