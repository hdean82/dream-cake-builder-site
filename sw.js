/* Dream Cake Builder service worker.
   Makes the Orders app and the Studio installable and gives a friendly offline page.
   Safe by design: it only touches same-origin GET requests, never caches data from
   Supabase, sign-in, or team pages, and always tries the network first for pages so
   a new deploy shows up right away. It also shows push notifications and opens the right page when one is tapped. */
const V = 'dcb-app-v3';
// '/offline' without .html: the site redirects /offline.html, and browsers refuse to show a redirected page when offline.
const SHELL = ['/offline', '/assets/app/icon-192.png', '/assets/app/icon-512.png', '/assets/app/apple-touch-icon.png'];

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

  // Pages: network first, fall back to the offline page.
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).catch(() => caches.match('/offline')));
    return;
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
