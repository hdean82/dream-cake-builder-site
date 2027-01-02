/* Only in the private try-out copy on our own website (build.py --web), never in the iPhone app.
   It sits on the same address as the real site, so it keeps its own memory: trying it can't touch the site's sign-in, saved cakes or order book on that device. */
(() => {
  const P = 'tryapp~', S = Storage.prototype, { getItem, setItem, removeItem, key } = S, len = Object.getOwnPropertyDescriptor(S, 'length').get;
  const mine = s => { const a = []; for (let i = 0; i < len.call(s); i++) { const k = key.call(s, i); if (k.startsWith(P)) a.push(k.slice(P.length)); } return a; };
  S.getItem = function (k) { return getItem.call(this, P + k); };
  S.setItem = function (k, v) { setItem.call(this, P + k, v); };
  S.removeItem = function (k) { removeItem.call(this, P + k); };
  S.key = function (i) { return mine(this)[i] ?? null; };
  S.clear = function () { mine(this).forEach(k => removeItem.call(this, P + k)); };
  Object.defineProperty(S, 'length', { configurable: true, get() { return mine(this).length; } });
  const open = IDBFactory.prototype.open; IDBFactory.prototype.open = function (n, v) { return v === undefined ? open.call(this, P + n) : open.call(this, P + n, v); };
  // signing out here signs out this copy only, and never locks or unlocks the site's private pages
  const net = window.fetch.bind(window);
  window.fetch = (u, o) => {
    if (typeof u === 'string') {
      if (/^\/team\//.test(u)) return Promise.resolve(new Response('{"ok":false}', { status: 403, headers: { 'Content-Type': 'application/json' } }));
      if (/\/auth\/v1\/logout$/.test(u)) u += '?scope=local';
    }
    return net(u, o);
  };
  // the phone's own share window stands in for the app's, so Save Image works
  window.DCS_TRY = API => {
    API.native = () => true;
    API.sharePicture = async (d, name) => {
      const [h, b] = d.split(','), t = (/data:([^;]+)/.exec(h) || [])[1] || 'image/jpeg', f = new File([Uint8Array.from(atob(b), c => c.charCodeAt(0))], name, { type: t });
      if (navigator.canShare && navigator.canShare({ files: [f] }) && matchMedia('(pointer:coarse)').matches) { try { await navigator.share({ files: [f] }); } catch (e) { if (e.name !== 'AbortError') throw e; } return; }
      const a = document.createElement('a'); a.href = d; a.download = name; a.click();
    };
    API.shareLink = d => navigator.share ? navigator.share(d) : navigator.clipboard.writeText(d.url);
  };
})();
