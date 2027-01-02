/* Runs inside the Studio, in the app only. The app's own menu replaces the website's, and no photo leaves without a yes. */
(() => {
  const boss = () => { try { return window.parent !== window && window.parent.DCSApp; } catch (e) { return null; } };
  const $ = s => document.querySelector(s);
  document.documentElement.classList.add('dcsapp');
  const C = !!window.DCS_CUST; // a customer, not a baker

  // The Menu button opens the app's menu. When it is an X (the Studio's own cards), it still closes them.
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('#nxMenuBtn');
    if (b && C && boss()) { e.preventDefault(); e.stopImmediatePropagation(); boss().menu(); return; }
    if (b && b.dataset.a === 'menu' && boss()) { e.preventDefault(); e.stopImmediatePropagation(); boss().menu(); return; }
    // a link to a website page opens in the phone's browser, never on top of the cake
    const a = e.target.closest && e.target.closest('a[href]');
    if (a && !a.download && !/^(#|blob:|data:|javascript:)/i.test(a.getAttribute('href') || '') && boss()) { e.preventDefault(); e.stopImmediatePropagation(); if (!C) boss().web(a.href); }
  }, true);

  // Piper and photos: the first time, the app asks. Every request that carries a picture waits here for the answer.
  const real = window.fetch.bind(window);
  window.fetch = async (u, o) => {
    if (/\/functions\/v1\/(cake-from-photo|cake-idea)\b/.test(String(u && u.url || u)) && o && typeof o.body === 'string' && /"(image|image2|photo)":"[^"]/.test(o.body) && boss() && !(await boss().photoOk())) {
      return new Response(JSON.stringify({ error: 'Your photo was not sent.' }), { status: 400, headers: { 'Content-Type': 'application/json' } });
    }
    // on the iPhone our server's own functions are asked by the app itself, not by the page
    if (/\/functions\/v1\//.test(String(u && u.url || u)) && boss() && boss().native()) return boss().net(u, o);
    return real(u, o);
  };

  // Save Picture opens the iPhone's own share window (Save Image, Messages, Mail)
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('#photoSave'); if (!b || !boss() || !boss().native()) return;
    e.preventDefault(); e.stopImmediatePropagation(); const src = $('#photoImg').src; if (!/^data:image/.test(src)) return;
    boss().picture(src, ((window.__nx.design.name || '').replace(/[^\w\- ]+/g, '').trim().replace(/\s+/g, '-').slice(0, 40) || 'cake') + '.png');
  }, true);

  // where the cake and its board sit on the screen, from -1 to 1
  const frame = () => {
    const N = window.__nx;
    const T = N.T, x = new T.Box3().setFromObject(N.cake), R = Math.max((x.max.x - x.min.x) / 2, N.boardR || 0) * 1.04, q = { l: 1, r: -1, b: 1, t: -1 }, cx = (x.max.x + x.min.x) / 2, cz = (x.max.z + x.min.z) / 2;
    for (const X of [cx - R, cx + R]) for (const Y of [x.min.y, x.max.y]) for (const Z of [cz - R, cz + R]) { const v = new T.Vector3(X, Y, Z).project(N.cam); q.l = Math.min(q.l, v.x); q.r = Math.max(q.r, v.x); q.b = Math.min(q.b, v.y); q.t = Math.max(q.t, v.y); }
    return q;
  };
  // iPad: the panel pushes the cake to one side, so a saved photo is trimmed until the cake is in the middle
  window.__appCrop = c => {
    try {
      if (!document.documentElement.classList.contains('nxpc')) return c;
      const q = frame(), W = c.width, H = c.height, mx = (q.l + q.r + 2) / 4 * W, my = (2 - q.t - q.b) / 4 * H, cw = (q.r - q.l) / 2 * W, ch = (q.t - q.b) / 2 * H;
      const w = Math.min(Math.max(cw * 1.5, ch * 1.2), 2 * mx, 2 * (W - mx)), h = Math.min(Math.max(w * 1.1, ch * 1.3), 2 * my, 2 * (H - my)); if (!(w > 100 && h > 100)) return c;
      const o = document.createElement('canvas'); o.width = Math.round(w); o.height = Math.round(h); o.getContext('2d').drawImage(c, Math.round(mx - w / 2), Math.round(my - h / 2), o.width, o.height, 0, 0, o.width, o.height); return o;
    } catch (e) { return c; }
  };

  const snap = () => {
    // a small picture of the cake for the Cake Box, kept on this phone
    try {
      const N = window.__nx, src = N.view.querySelector('canvas'); if (!src) return '';
      N.render();
      // a square right around the cake and its board, whatever shape the screen is
      const q = frame();
      const W = src.width, H = src.height, mx = (q.l + q.r + 2) / 4 * W, my = (2 - q.t - q.b) / 4 * H, z = Math.min(Math.max((q.r - q.l) / 2 * W, (q.t - q.b) / 2 * H) * 1.02, W, H), c = document.createElement('canvas'); c.width = c.height = 420;
      c.getContext('2d').drawImage(src, Math.max(0, Math.min(W - z, mx - z / 2)), Math.max(0, Math.min(H - z, my - z / 2)), z, z, 0, 0, 420, 420); return c.toDataURL('image/jpeg', .82);
    } catch (e) { return ''; }
  };
  const put = (d, x) => { Object.keys(d).forEach(k => delete d[k]); Object.assign(d, JSON.parse(JSON.stringify(x))); };
  const show = () => setTimeout(() => { try { window.__nx.goView('three', true); } catch (e) { } }, 60);
  window.DCSStudio = {
    ready: () => !!(window.__nx && window.__nx.app && !document.getElementById('loading')),
    list: () => window.__nx.app.list(), pull: () => window.__nx.app.pull(), saved: () => window.__nx.app.saved(), max: () => window.__nx.app.max,
    name: () => window.__nx.design.name || '', sid: () => window.__nx.design.sid || '',
    save: () => window.__nx.app.save(), snap,
    fresh: () => $('#newBtn').click(), readyMade: () => $('#themesBtn').click(), photo: () => $('#photoBtn').click(),
    open: (x, copy) => window.__nx.keepFirst(() => {
      const N = window.__nx; N.app.unpick();
      N.commit(d => { put(d, copy ? N.app.clean(JSON.parse(JSON.stringify(x.design))) : x.design); if (copy) { d.name = 'Copy of ' + x.name; d.sid = N.app.fresh(); d.notes = ''; } });
      N.sel = 0; show(); N.toast(copy ? 'Opened a copy of “' + x.name + '”' : 'Opened “' + x.name + '”');
    }),
    del: n => window.__nx.app.del(n),
    // customers
    cake: () => { const N = window.__nx; if (!N.design.sid) N.design.sid = N.app.fresh(); return { id: N.design.sid, name: (N.design.name || '').trim() || 'My Cake', design: N.app.clean(JSON.parse(JSON.stringify(N.design))) }; },
    plain: () => { const D = window.__nx.design, t = D.tiers[0]; return D.tiers.length === 1 && !(t.decor || []).length && !(D.message && D.message.text) && !D.name && !t.color; },
    look: n => { window.DCB_LOOK = n ? 1 : 0; if (n) window.__nx.app.free(n); }, safe: () => { window.__safe(); dispatchEvent(new Event('resize')); },
    // the whole cake in the middle of an upright picture; tag: the words in the corner of every photo a customer saves
    card: tag => { try {
      const N = window.__nx, src = N.view.querySelector('canvas'), G = N.cake.children.filter(o => o.visible && o.material && o.material.userData && o.material.userData.guide); G.forEach(o => o.visible = false); N.render(); G.forEach(o => o.visible = true);
      const q = frame(), W = src.width, H = src.height, mx = (q.l + q.r + 2) / 4 * W, my = (2 - q.t - q.b) / 4 * H, cw = (q.r - q.l) / 2 * W, ch = (q.t - q.b) / 2 * H;
      const w = Math.min(Math.max(cw * 1.12, ch * .95), 2 * mx, 2 * (W - mx)), h = Math.min(Math.max(w * 1.16, ch * 1.22), 2 * my, 2 * (H - my)), k = Math.min(1, 1100 / h), o = document.createElement('canvas'); o.width = Math.round(w * k); o.height = Math.round(h * k);
      const x = o.getContext('2d'); x.drawImage(src, mx - w / 2, my - h / 2, w, h, 0, 0, o.width, o.height);
      if (tag) { const z = Math.max(15, Math.round(o.width * .036)), T = 'Designed on Dream Cake Studio'; x.font = `600 ${z}px 'Source Sans 3',sans-serif`; const tw = x.measureText(T).width + z * 1.5, th = z * 2.1, X = o.width - tw - z * .8, Y = o.height - th - z * .8; x.fillStyle = 'rgba(255,255,255,.92)'; x.beginPath(); x.roundRect(X, Y, tw, th, z * .95); x.fill(); x.fillStyle = '#6b2338'; x.textBaseline = 'middle'; x.fillText(T, X + z * .75, Y + th / 2 + 1); }
      return o.toDataURL('image/jpeg', .86);
    } catch (e) { return ''; } }
  };
  if (C) {
    const m = document.createElement('button'); m.type = 'button'; m.id = 'nxMade'; m.textContent = 'Get This Cake Made'; m.onclick = () => { const b = boss(); if (b) b.made(); }; document.body.appendChild(m);
    addEventListener('dcb-look-left', () => { if (window.DCB_LOOK && window.__lookLeft < 1) setTimeout(() => { const b = boss(); if (b) b.full(); }, 1100); });
  }
  (function tell() { if (window.DCSStudio.ready()) { const b = boss(); if (b) b.studioReady(); } else setTimeout(tell, 150); })();
})();
