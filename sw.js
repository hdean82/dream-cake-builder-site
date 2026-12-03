/* Dream Cake Builder service worker.
   Makes the Orders app and the Studio installable and gives a friendly offline page.
   Safe by design: it only touches same-origin GET requests, never caches data from
   Supabase, sign-in, or team pages, and always tries the network first for pages so
   a new deploy shows up right away. Push notifications can be added here later. */
const V = 'dcb-app-v1';
const SHELL = ['/offline.html', '/assets/app/icon-192.png', '/assets/app/icon-512.png', '/assets/app/apple-touch-icon.png'];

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
    e.respondWith(fetch(req).catch(() => caches.match('/offline.html')));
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
