/* Dream Cake Builder service worker.
   Makes the Orders app and the Studio installable and gives a friendly offline page.
   Safe by design: it only touches same-origin GET requests, never caches data from
   Supabase, sign-in, or team pages, and always tries the network first for pages so
   a new deploy shows up right away. It also shows push notifications and opens the right page when one is tapped. */
const V = 'dcb-app-v3';
// '/offline' without .html: the site redirects /offline.html, and browsers refuse to show a redirected page when offline.
const SHELL = ['/offline', '/assets/app/icon-192.png', '/assets/app/icon-512.png', '/assets/app/apple-touch-icon.png'];

// The Orders app itself is kept on the device, so it opens with no signal and shows the orders already saved there.
// Only the app's page, styles and scripts are kept: never orders, customers or anything from Supabase.
const APP = 'dcb-shop-v1';
const isShop = p => /^\/shop(\.html)?\/?$/i.test(p);
const later = ms => new Promise(r => setTimeout(() => r(null), ms));
// Network first. If it fails, or a weak signal leaves it hanging, the kept copy opens instead and the new one is saved for next time.
async function shopPage(req, e) {
  const c = await caches.open(APP), hit = await c.match('/shop');
  const net = fetch(req).then(res => {
    if (res.ok && !res.redirected && /text\/html/.test(res.headers.get('content-type') || '')) e.waitUntil(c.put('/shop', res.clone()).catch(() => {}));
    return res;
  });
  e.waitUntil(net.catch(() => {}));
  if (!hit) return net.catch(() => caches.match('/offline'));
  const res = await Promise.race([net.catch(() => null), later(8000)]);
  return res && res.status < 500 ? res : hit;
}
async function shopFile(req, e) {
  const c = await caches.open(APP);
  const net = fetch(req).then(res => {
    if (res.ok && res.status === 200 && +(res.headers.get('content-length') || 0) < 700000) {
      const copy = res.clone(), path = new URL(req.url).pathname;
      // Older versions of the same file are let go.
      e.waitUntil(c.keys().then(ks => Promise.all(ks.filter(k => new URL(k.url).pathname === path && k.url !== req.url).map(k => c.delete(k)))).then(() => c.put(req, copy)).catch(() => {}));
    }
    return res;
  });
  e.waitUntil(net.catch(() => {}));
  const hit = await c.match(req) || null;
  if (hit) { const res = await Promise.race([net.catch(() => null), later(5000)]); return res && res.status < 500 ? res : hit; }
  return net.catch(async err => { const old = await c.match(req, { ignoreSearch: true }); if (old) return old; throw err; });
}

self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== V && k.startsWith('dcb-app-')).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || req.headers.has('range')) return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (/^\/(team|functions|api)\b/i.test(url.pathname)) return;

  // Pages: network first, fall back to the offline page (Orders falls back to itself).
  if (req.mode === 'navigate') {
    if (isShop(url.pathname)) { e.respondWith(shopPage(req, e)); return; }
    e.respondWith(fetch(req).catch(() => caches.match('/offline')));
    return;
  }

  // Styles, scripts and little pictures the Orders page asks for.
  if (['script', 'style', 'font', 'image'].includes(req.destination) && /^\/(assets|lilac)\//.test(url.pathname) && !url.pathname.startsWith('/assets/app/')) {
    let from = ''; try { from = new URL(req.referrer).pathname; } catch (x) {}
    if (isShop(from) || /\.css$/.test(from)) { e.respondWith(shopFile(req, e)); return; }
  }

  // Small app icons: cache first. Everything else (3D models, textures, scripts) goes straight to the network.
  if (url.pathname.startsWith('/assets/app/')) {
    e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(V).then(c => c.put(req, copy)); }
      return res;
    })));
  }
});

// ---------- Push notifications ----------
// The server sends {title, body, url, tag}. Every push must show a notification (iPhone requires it).
self.addEventListener('push', e => {
  let m = {};
  try { m = e.data ? e.data.json() : {}; } catch (x) { try { m = { body: e.data.text() }; } catch (y) { m = {}; } }
  const title = String(m.title || 'Dream Cake Builder');
  const opts = { body: String(m.body || ''), icon: '/assets/app/icon-192.png', data: { url: typeof m.url === 'string' && m.url.charAt(0) === '/' ? m.url : '/shop' } };
  if (m.tag) opts.tag = String(m.tag);
  // Always show something, even if the options above are refused, so the phone never treats the push as silent.
  e.waitUntil(self.registration.showNotification(title, opts).catch(() => self.registration.showNotification(title, { body: opts.body }))
    .then(() => badge()));
});
// Red number on the app icon: how many notifications are waiting. Cleared when the app is opened.
function badge() {
  return self.registration.getNotifications().then(l => {
    if (!self.navigator.setAppBadge) return;
    return l.length ? self.navigator.setAppBadge(l.length) : self.navigator.clearAppBadge();
  }).catch(() => {});
}

self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(badge());
  const url = new URL((e.notification.data && e.notification.data.url) || '/shop', self.location.origin);
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
    const open = list.find(c => new URL(c.url).origin === self.location.origin && new URL(c.url).pathname.replace(/\.html$/, '') === url.pathname.replace(/\.html$/, ''));
    if (open) {
      return open.focus().then(c => { if (url.hash) c.postMessage({ type: 'dcb-go', hash: url.hash }); return c; });
    }
    return self.clients.openWindow(url.href);
  }));
});

// The browser replaced our subscription (it expires sometimes). The app saves the new one the next time it opens.
self.addEventListener('pushsubscriptionchange', e => {
  e.waitUntil(self.clients.matchAll({ includeUncontrolled: true }).then(l => l.forEach(c => c.postMessage({ type: 'dcb-push-resub' }))));
});
