/* New Look preview (Dec 22, 2026). OFF for everyone until a device opens /new-look; then every page that loads this file wears
   assets/dcb-fresh.css on that device only. "Back to the Current Look" (or ?look=old) turns it off again.
   Never load this on the Studio or on a page an artist's customers see. To go live for everyone: see tools/notes/new-look.md. */
(function () {
  // OFF since Dec 23: the owner did not like this look. Devices that had it on go back to the normal site. Set OPEN to true to work on a new one.
  var OPEN = false;
  if (!OPEN) { try { localStorage.removeItem('dcbLook'); } catch (e) {} if (/^\/new-look(\.html)?\/?$/.test(location.pathname)) location.replace('/'); return; }
  var root = document.documentElement, KEY = 'dcbLook', V = '2';
  var path = location.pathname.replace(/\.html$/, '').replace(/\/$/, '') || '/', home = path === '/' || path === '/index', preview = path === '/new-look';
  var ask = (/[?&]look=(new|old)\b/.exec(location.search) || [])[1], on = false;
  try {
    if (ask === 'old') localStorage.removeItem(KEY);
    else if (ask === 'new' || preview) localStorage.setItem(KEY, 'new');
    on = localStorage.getItem(KEY) === 'new';
  } catch (e) { on = preview && ask !== 'old'; }
  if (!on) { if (preview) location.replace('/'); return; }
  if (home) { location.replace('/new-look' + location.hash); return; }
  root.classList.add('fresh');
  document.write('<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Onest:wght@600;700;800&family=Figtree:wght@400;500;600;700&display=swap"><link rel="stylesheet" href="/assets/dcb-fresh.css?v=' + V + '">');
  if (window.top !== window) return;
  document.addEventListener('DOMContentLoaded', function () {
    var b = document.createElement('div'); b.className = 'lookbar'; b.setAttribute('role', 'note');
    b.innerHTML = '<span>New Look Preview</span><a href="?look=old">Back to the Current Look</a>';
    b.querySelector('a').onclick = function (e) { e.preventDefault(); try { localStorage.removeItem(KEY); } catch (x) {} if (preview) location.replace('/'); else location.reload(); };
    document.body.insertBefore(b, document.body.firstChild);
  });
})();
