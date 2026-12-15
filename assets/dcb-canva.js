/* Design in Canva, next to every picture upload (Orders, the Studio, Community).
   It adds a small Canva button beside each picture upload box. The artist starts a new design at the right size,
   or (shop owner only) picks one they already have. The finished picture is then handed to that same upload box,
   so each spot keeps its own resizing, checks and saving. Server side: edge function canva-auth. */
(() => {
  'use strict';
  const FN = 'https://gcorvodfcxhumesttwvj.supabase.co/functions/v1/canva-auth';
  const page = (location.pathname.split('/').pop() || 'index').replace(/\.html$/, '');
  if (!/^(shop|studio|community)$/.test(page) || typeof DCBAuth === 'undefined' || !window.HTMLDialogElement) return;
  const IC = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="vertical-align:-2px;margin-right:5px;flex:none"><path d="M12 3a9 9 0 1 0 0 18c1.4 0 2-1 2-2 0-1.6-1-1.7-1-3 0-1 .8-2 2-2h3a3 3 0 0 0 3-3c0-4.4-4-8-9-8z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10" cy="7" r="1"/><circle cx="15" cy="7" r="1"/></svg>';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // [name, width, height, see-through background wanted]
  const BY_ID = {
    picIn: ['Inspiration Photo', 1200, 1200], kitPicIn: ['Toolbox Photo', 1200, 1200], kitFileIn: ['Toolbox File', 1700, 2200], tplFileIn: ['Email Attachment', 1700, 2200],
    pkIn: ['Package Photo', 1200, 1200], miIn: ['Menu Item Photo', 1200, 1200], pfIn: ['Portfolio Photo', 1200, 1200], galIn: ['Website Gallery Photo', 1200, 1200],
    logoIn: ['Business Logo', 1000, 1000, 1], 'n-files': ['Community Photo', 1200, 1200]
  };
  const SITE = { heroImg: ['Website Main Photo', 1920, 1280], aboutImg: ['About Photo', 1200, 1200], logoImg: ['Website Logo', 900, 300, 1], iconImg: ['Website Icon', 512, 512, 1] };
  const FORM = { logo: ['Order Form Logo', 800, 800, 1], cover: ['Order Form Cover', 1600, 600], bgImg: ['Order Form Background', 1920, 1280] };
  // Real photos only: receipts, customer message screenshots, the cake photo Piper reads and custom piece requests.
  const SKIP = '[data-rcread],#x-rc,#ee-rc,#shotIn,#aiPhoto,.pcdrop input,[class*=pph-] input';

  function spot(i) {
    if (!/image\//.test(i.accept || '') || i.disabled || i.matches(SKIP) || i.style.left === '-9999px') return null;
    const d = i.dataset;
    if (d.wsup) return { key: 'ws:' + d.wsup, s: SITE[d.wsup] || ['Website Photo', 1600, 1200] };
    if (d.wsbup != null) return { key: 'wsb:' + d.wsbup, s: ['Website Section Photo', 1600, 1200] };
    if (d.rfimg) return { key: 'rf:' + d.rfimg, s: FORM[d.rfimg] || ['Order Form Picture', 1600, 1200] };
    if (d.brandlogo) return { key: 'brandlogo', s: BY_ID.logoIn };
    if (i.id && BY_ID[i.id]) return { key: i.id, s: BY_ID[i.id] };
    if (page !== 'studio') return null;
    const l = i.closest('label') || i.previousElementSibling, t = (l ? l.textContent : '').toLowerCase();
    if (/ribbon/.test(t)) return { key: 'ribbon', s: ['Ribbon Picture', 2400, 400] };
    if (/logo/.test(t)) return { key: 'stlogo', s: ['Your Logo', 1000, 1000, 1] };
    if (/topper|png/.test(t)) return { key: /png/.test(t) ? 'stpng' : 'sttopper', s: ['Topper or Charm', 1500, 1500, 1] };
    if (/reference|pin a photo/.test(t)) return { key: /pin/.test(t) ? 'stpin' : 'stref', s: ['Reference Picture', 1200, 1200] };
    return { key: 'stpic', s: ['Cake Picture', 1800, 1800, 1] };
  }
  const list = () => { const n = {}; return [...document.querySelectorAll('input[type=file]')].map(i => { const x = spot(i); if (!x) return null; n[x.key] = (n[x.key] || 0) + 1; return { i, key: x.key + (n[x.key] > 1 ? '#' + n[x.key] : ''), s: x.s }; }).filter(Boolean); };

  let ST = null; // {connected, owner, offered}
  async function call(body, raw) {
    const se = await DCBAuth.session(); if (!se) throw new Error('Sign in first');
    const r = await fetch(FN, { method: 'POST', headers: { Authorization: 'Bearer ' + se.access_token, 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(110000) });
    if (raw && r.ok) return r.blob();
    const j = await r.json().catch(() => ({})); if (!r.ok) { if (r.status === 409 && /connected again/.test(j.error || '') && ST) { ST.connected = false; if (CUR && D && D.open) setTimeout(() => { if (CUR) { paint(); say('Canva needs to be connected again.'); } }, 0); } throw new Error(j.error || 'Canva is unavailable right now'); } return j;
  }
  // Remembered designs, one per upload spot, so the artist can come back later on this device.
  const MK = 'dcb-canva-open', mem = () => { try { return JSON.parse(localStorage.getItem(MK) || '{}'); } catch { return {}; } };
  const keep = (k, v) => { try { const m = mem(); if (v) m[k] = v; else delete m[k]; localStorage.setItem(MK, JSON.stringify(m)); } catch { } };
  const canvaUrl = u => /^https:\/\/([a-z0-9-]+\.)*canva\.com\//.test(u || '');

  function decorate() {
    if (!ST || !(ST.offered || ST.connected)) return;
    const now = list();
    // A button whose upload box is gone or locked goes away with it.
    document.querySelectorAll('[data-cvpick]').forEach(b => { if (!now.some(x => x.key === b.dataset.cvpick)) b.remove(); });
    now.forEach(x => {
      if ([...document.querySelectorAll('[data-cvpick]')].some(b => b.dataset.cvpick === x.key)) return;
      const l = x.i.closest('label'), tile = l && !l.classList.contains('btn'), b = document.createElement('button');
      b.type = 'button'; b.className = 'btn sm cvgo'; b.dataset.cvpick = x.key; b.innerHTML = IC + '<span>Canva</span>';
      b.setAttribute('aria-label', 'Design in Canva: ' + x.s[0]);
      if (page === 'studio') { b.style.margin = '0 0 0 6px'; b.style.verticalAlign = 'middle'; } else if (tile) b.style.margin = '8px 0 0';
      (tile && l.parentElement ? l.parentElement : l || x.i).insertAdjacentElement('afterend', b);
    });
  }
  let t = 0; const soon = () => { if (t) return; t = setTimeout(() => { t = 0; try { decorate(); } catch { } }, 120); };

  const css = document.createElement('style');
  css.textContent = `.cvdlg{border:0;border-radius:12px;padding:0;width:min(560px,calc(100vw - 24px));max-height:min(86vh,760px);background:#fff;color:#3b1530;box-shadow:0 18px 50px -18px #4b103d66;font:400 14px/1.45 Montserrat,system-ui,sans-serif}
.cvdlg::backdrop{background:#2a142677}.cvdlg .cvh{display:flex;align-items:center;gap:8px;padding:14px 16px;border-bottom:1px solid #f1e2ea;position:sticky;top:0;background:#fff;z-index:1}
.cvdlg h2{margin:0;font:500 18px/1.25 Fraunces,Georgia,serif;flex:1}.cvdlg h2 small{display:block;margin-top:3px;font:500 10px/1.2 Montserrat,system-ui,sans-serif;letter-spacing:.06em;color:#7d5a6e}.cvdlg .cvb{padding:14px 16px 18px}.cvdlg p{margin:0 0 10px;color:#7d5a6e;font-size:13px}
.cvdlg button{font:500 13.5px/1.2 Montserrat,system-ui,sans-serif;border:1px solid #efd9e5;background:#fff;color:#3b1530;border-radius:8px;min-height:36px;padding:7px 12px;cursor:pointer;display:inline-flex;align-items:center}
.cvdlg button.pk{background:#c12c7e;border-color:#c12c7e;color:#fff}.cvdlg button:disabled{opacity:.55;cursor:default}.cvdlg button:focus-visible,.cvdlg input:focus-visible{outline:2px solid #c12c7e;outline-offset:2px}
.cvdlg .cvx{border:0;min-width:36px;justify-content:center;font-size:16px}.cvdlg .cvr{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px}
.cvdlg h3{margin:16px 0 8px;padding-top:14px;border-top:1px solid #f1e2ea;font:500 14.5px/1.3 Fraunces,Georgia,serif}
.cvdlg input{width:100%;box-sizing:border-box;border:1px solid #efd9e5;border-radius:8px;padding:8px 10px;font:400 16px/1.3 Montserrat,system-ui,sans-serif;margin-bottom:10px;color:inherit;background:#fff}
.cvdlg .cvg{display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:8px;margin-bottom:10px}
.cvdlg .cvg button{flex-direction:column;align-items:stretch;padding:6px;gap:6px;text-align:left;min-width:0}.cvdlg .cvg img,.cvdlg .cvg i{width:100%;height:92px;object-fit:contain;background:#fbf3f7;border-radius:5px;display:block}
.cvdlg .cvg span{font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.cvdlg .cvs{min-height:20px;margin:0;color:#a3195b}`;
  document.head.appendChild(css);

  let D = null, CUR = null, SEQ = 0;
  function dlg() {
    if (D) return D;
    D = document.createElement('dialog'); D.className = 'cvdlg'; D.setAttribute('aria-label', 'Design in Canva'); document.body.appendChild(D);
    D.addEventListener('click', e => { if (e.target === D) D.close(); }); D.addEventListener('close', () => { SEQ++; CUR = null; });
    return D;
  }
  const say = m => { const s = D && D.querySelector('.cvs'); if (s) s.textContent = m || ''; };
  const busy = on => D.querySelectorAll('button:not(.cvx),input').forEach(b => b.disabled = on);

  function paint() {
    const x = CUR, o = mem()[page + '|' + x.key], first = !ST.connected;
    D.innerHTML = `<div class="cvh"><h2>${esc(x.s[0])}<small>POWERED BY CANVA</small></h2><button type="button" class="cvx" data-c="x" aria-label="Close">✕</button></div><div class="cvb">` + (first
      ? (ST.owner ? `<p>Connect your Canva account once. Then you can design pictures right from Dream Cake Builder.</p><div class="cvr"><button type="button" class="pk" data-c="connect">${IC}Connect Canva</button></div>` : '<p>Ask the shop owner to connect Canva in Business Settings.</p>')
      : (o ? `<p>You started a design for this spot on ${esc(new Date(o.at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }))}. When it's finished in Canva, come back and tap Use This Design.</p><div class="cvr"><button type="button" class="pk" data-c="use">Use This Design</button><button type="button" data-c="open">${IC}Open in Canva</button><button type="button" data-c="fresh">Start Over</button></div>`
        : `<p>Opens a blank design in Canva at a good size for this spot (${x.s[1]} × ${x.s[2]}).</p><div class="cvr"><button type="button" class="pk" data-c="new">${IC}Start a New Design</button></div>`)
      + (ST.owner ? '<h3>Or Use a Design You Already Have</h3><input type="search" placeholder="Search your Canva designs" aria-label="Search your Canva designs"><div class="cvg"></div><div class="cvr"><button type="button" data-c="more" hidden>Show More</button></div>' : ''))
      + '<p class="cvs" role="status"></p></div>';
    if (!first && ST.owner) { let k = 0; D.querySelector('input').addEventListener('input', () => { clearTimeout(k); k = setTimeout(() => load(true), 450); }); load(true); }
  }
  let NEXT = '';
  async function load(reset) {
    const g = D.querySelector('.cvg'), more = D.querySelector('[data-c=more]'), q = D.querySelector('input').value.trim(), me = ++SEQ; if (!g) return;
    if (reset) { NEXT = ''; g.innerHTML = '<p style="grid-column:1/-1;margin:0">Looking in your Canva…</p>'; } more.hidden = true;
    try {
      const j = await call({ action: 'list', q, next: NEXT }); if (me !== SEQ || !g.isConnected) return;
      if (reset) g.innerHTML = '';
      j.items.forEach(d => { const b = document.createElement('button'); b.type = 'button'; b.dataset.c = 'pick'; b.dataset.id = d.id; b.title = d.title; b.innerHTML = (/^data:image\//.test(d.pic) ? `<img src="${esc(d.pic)}" alt="">` : '<i></i>') + `<span>${esc(d.title)}</span>`; g.appendChild(b); });
      if (!g.children.length) g.innerHTML = `<p style="grid-column:1/-1;margin:0">${q ? 'Nothing in your Canva matches that.' : 'No designs in this Canva account yet.'}</p>`;
      NEXT = j.next || ''; more.hidden = !NEXT;
    } catch (e) { if (me === SEQ && g.isConnected) g.innerHTML = `<p style="grid-column:1/-1;margin:0">${esc(e.message)}</p>`; }
  }
  async function use(id) {
    const x = CUR; busy(true); say('Getting your picture from Canva…');
    try {
      const b = await call({ action: 'image', id, clear: !!x.s[3] }, true); if (CUR !== x) return;
      const to = list().find(y => y.key === x.key); if (!to) throw new Error('That upload box is no longer open. Open it and try again.');
      const dt = new DataTransfer(); dt.items.add(new File([b], x.s[0] + '.png', { type: 'image/png' }));
      to.i.files = dt.files; keep(page + '|' + x.key, null); D.close(); 
      // A browser sends both after a file is chosen; some boxes listen to one, some to the other.
      to.i.dispatchEvent(new Event('input', { bubbles: true })); to.i.dispatchEvent(new Event('change', { bubbles: true }));
    } catch (e) { if (CUR === x) { busy(false); say(e.message); } }
  }
  async function act(c, b) {
    const x = CUR, k = page + '|' + x.key;
    if (c === 'x') return D.close();
    if (c === 'more') return load(false);
    if (c === 'pick') return use(b.dataset.id);
    if (c === 'use') return use(mem()[k].id);
    if (c === 'fresh') { keep(k, null); return paint(); }
    if (c === 'connect') {
      b.disabled = true;
      try { const j = await call({ action: 'connect' }); if (!/^https:\/\/www\.canva\.com\/api\/oauth\/authorize\?/.test(j.url || '')) throw new Error("Canva didn't return a sign-in link"); try { sessionStorage.setItem('dcb-cv-back', page === 'shop' ? 'h:' + location.hash.slice(1) : 'u:' + page); } catch { } location.href = j.url; }
      catch (e) { b.disabled = false; say(e.message); }
      return;
    }
    if (c === 'new' || c === 'open') {
      const w = window.open('about:blank', '_blank'); b.disabled = true; say('Opening Canva…');
      try {
        const j = await call(c === 'new' ? { action: 'create', title: x.s[0] + ' - Dream Cake Builder', w: x.s[1], h: x.s[2] } : { action: 'open', id: mem()[k].id });
        if (!canvaUrl(j.url)) throw new Error("Canva didn't return a link");
        if (c === 'new') keep(k, { id: j.id, at: Date.now() });
        if (w) w.location = j.url;
        if (CUR === x) { if (c === 'new') paint(); b.disabled = false; say(w ? '' : 'Your browser blocked Canva. Tap Open in Canva.'); }
      } catch (e) { if (w) w.close(); if (CUR === x) { b.disabled = false; say(e.message); } }
    }
  }
  document.addEventListener('click', e => {
    const o = e.target.closest && e.target.closest('[data-cvpick]');
    if (o) { const x = list().find(y => y.key === o.dataset.cvpick); if (!x) return; e.preventDefault(); dlg(); CUR = x; paint(); if (!D.open) D.showModal(); return; }
    const b = D && D.contains(e.target) && e.target.closest('[data-c]'); if (b && CUR) act(b.dataset.c, b);
  });

  async function start(n) {
    let se = null; try { se = await DCBAuth.session(); } catch { }
    if (!se) { if (n < 6) setTimeout(() => start(n + 1), 4000); return; }
    try { ST = await call({ action: 'status' }); } catch { return; }
    if (!(ST.offered || ST.connected)) return;
    new MutationObserver(soon).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['disabled'] }); soon();
  }
  window.DCBCanva = { refresh: s => { ST = s ? { ...(ST || {}), ...s } : ST; soon(); } };
  setTimeout(() => start(0), 1200);
})();
