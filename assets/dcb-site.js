/* Clean page addresses: index.html -> /, contact.html#x -> /contact#x (the host 308-redirects .html). */
function dcbClean(h){h=String(h||'');if(/^(https?:|mailto:|tel:|#|\/\/)/.test(h))return h;h=h.replace(/^\/?index\.html/,'/').replace(/\.html(?=[?#]|$)/,'');return h.startsWith('/')?h.replace(/^\/\/+/,'/'):'/'+h}
/* Dream Cake Builder — shared site script: menu, image fallback, waitlist form */
{
  // team devices (unlocked at /team?key=…) also see the Orders links
  // Only while signed in (owner, Dec 16): the cookie lasts a year, so on its own it kept Orders and Private links on signed-out devices.
  const teamOn = () => { try { const s = JSON.parse(localStorage.getItem('sb-gcorvodfcxhumesttwvj-auth-token')); if (s && s.access_token && /(?:^|; )dcb_team(?:_ui)?=/.test(document.cookie)) document.documentElement.classList.add('team'); } catch (e) {} };
  teamOn(); window.addEventListener('dcb-auth', teamOn);

  // close the phone menu after choosing a link or tapping outside
  // (works for the site menu and the Studio's logo menu)
  document.querySelectorAll('details.menu, details.dcb-sitemenu').forEach(menu => {
    menu.addEventListener('click', e => { if (e.target.closest('a')) menu.open = false; });
    document.addEventListener('click', e => { if (menu.open && !menu.contains(e.target)) menu.open = false; });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') menu.open = false; });
  });

  // open pages faster (Safari and Firefox): start fetching a page (and, for the Studio, its 3D engine everywhere) as soon as
  // someone hovers over or touches a link to it, so the click lands on a page that is mostly loaded
  {
    const warm = new Set(), slow = navigator.connection && (navigator.connection.saveData || /2g/.test(navigator.connection.effectiveType || ''));
    const fetchEarly = (href, cors) => { if (warm.has(href)) return; warm.add(href); const l = document.createElement('link'); l.rel = 'prefetch'; l.href = href; if (cors) l.crossOrigin = 'anonymous'; document.head.appendChild(l); };
    const onIntent = e => {
      const a = e.target.closest && e.target.closest('a[href]'); if (!a || slow) return;
      const u = new URL(a.href, location.href);
      if (u.origin !== location.origin || u.pathname === location.pathname || !/(\/|\.html|\/[a-z-]+)$/i.test(u.pathname)) return;
      if (!(HTMLScriptElement.supports && HTMLScriptElement.supports('speculationrules'))) fetchEarly(u.pathname + u.search); // Chrome already does this via speculation rules below
      if (/^\/studio(\.html)?$/i.test(u.pathname)) fetchEarly('https://unpkg.com/three@0.163.0/build/three.module.js', true);
    };
    document.addEventListener('pointerover', onIntent, { passive: true });
    document.addEventListener('touchstart', onIntent, { passive: true });
  }

  // smooth page changes: modern browsers use CSS view transitions (see dcb-theme.css);
  // older ones get a short fade out / fade in here instead
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!('onpagereveal' in window) && !calm) {
    const root = document.documentElement;
    root.classList.add('dcb-fade'); // the old fade-out before leaving a page is gone: it made the background dip (owner, Dec 17)
  }

  // inside the Orders app (shop.html#orders → #calendar …) sections switch with the same soft fade
  if (document.startViewTransition && !calm) {
    let vtBusy = false;
    document.addEventListener('click', e => {
      const a = e.target.closest('a[href*="#"]');
      if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const u = new URL(a.href, location.href);
      if (u.origin !== location.origin || u.pathname !== location.pathname || u.search !== location.search) return;
      const id = decodeURIComponent(u.hash.slice(1));
      if (!id || u.hash === location.hash || document.getElementById(id)) return; // real in-page anchors just scroll
      e.preventDefault();
      if (vtBusy) { location.hash = u.hash; return; } // a fade is already running: just switch, no second fade
      vtBusy = true;
      try {
        const vt = document.startViewTransition(() => new Promise(done => {
          addEventListener('hashchange', () => requestAnimationFrame(done), { once: true });
          setTimeout(done, 400);
          location.hash = u.hash;
        }));
        const free = () => { vtBusy = false; };
        vt.finished.then(free, free);
        vt.ready.catch(() => {});
        vt.updateCallbackDone.catch(() => {});
      } catch (err) { vtBusy = false; location.hash = u.hash; }
    });
  }

  // load the next page early when someone points at a link, so it opens instantly
  if (HTMLScriptElement.supports && HTMLScriptElement.supports('speculationrules') && !document.querySelector('script[type=speculationrules]')) {
    const light = ['/', '/index.html', '/contact.html', '/privacy.html', '/contact', '/privacy'];
    const rules = document.createElement('script');
    rules.type = 'speculationrules';
    rules.textContent = JSON.stringify({
      prerender: [{ where: { or: light.map(h => ({ href_matches: h })) }, eagerness: 'moderate' }],
      prefetch: [{ where: { and: [{ href_matches: '/*' }, { not: { or: light.map(h => ({ href_matches: h })) } }] }, eagerness: 'moderate' }]
    });
    document.head.append(rules);
  }

  // soft placeholder if a picture can't load
  document.querySelectorAll('img[data-fallback]').forEach(img => {
    const fail = () => { img.classList.add('ph'); img.alt = ''; img.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 4 3'%3E%3Cdefs%3E%3ClinearGradient id='g' x2='1' y2='1'%3E%3Cstop stop-color='%23fde3f0'/%3E%3Cstop offset='.55' stop-color='%23efe4fb'/%3E%3Cstop offset='1' stop-color='%23dff3f1'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='4' height='3' fill='url(%23g)'/%3E%3C/svg%3E"; };
    if (img.complete && !img.naturalWidth) fail(); else img.addEventListener('error', fail, { once: true });
  });

  // header: "Sign in" becomes "Account" when signed in on this device
  const acct = () => {
    let on = false;
    try { const t = JSON.parse(localStorage.getItem('sb-gcorvodfcxhumesttwvj-auth-token')); on = !!(t && t.access_token && (!t.expires_at || t.expires_at * 1000 > Date.now() - 864e5 * 30)); } catch {}
    document.querySelectorAll('[data-acct]').forEach(a => { a.textContent = on ? 'My Account' : 'Sign In'; });
  };
  acct(); window.addEventListener('dcb-auth', acct); window.addEventListener('storage', acct);

  // footer year
  document.querySelectorAll('[data-year]').forEach(n => { n.textContent = new Date().getFullYear(); });

  // waitlist forms (any form[data-launch], plus the original #launchForm) save to Supabase launch_subscribers
  const SUPABASE_URL = 'https://gcorvodfcxhumesttwvj.supabase.co';
  const PUBLISHABLE_KEY = 'sb_publishable_6ruYyVr__8c65Az5WCsiaA_jD9AcOgb';
  const LIVE = ['dreamcakebuilder.com', 'www.dreamcakebuilder.com', 'dream-cake-builder-site.pages.dev'];
  document.querySelectorAll('form[data-launch], #launchForm').forEach(form => {
    const status = form.querySelector('[data-launch-status]') || document.getElementById('launchStatus');
    let busy = false;
    form.addEventListener('submit', async e => {
      e.preventDefault();
      if (busy || !form.reportValidity()) return;
      if (form.elements.website && form.elements.website.value) return;   // spam trap
      busy = true;
      const btn = form.querySelector('button');
      btn.disabled = true; status.textContent = 'Joining the list…';
      try {
        if (!LIVE.includes(location.hostname)) { await new Promise(r => setTimeout(r, 500)); status.textContent = 'Preview only: on the live site this adds you to the list.'; return; }
        const res = await fetch(SUPABASE_URL + '/rest/v1/launch_subscribers', {
          method: 'POST',
          headers: { apikey: PUBLISHABLE_KEY, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
          body: JSON.stringify({ email: form.elements.email.value.trim().toLowerCase(), news_updates: !!(form.elements.news && form.elements.news.checked) }),
          signal: AbortSignal.timeout(15000)
        });
        if (!res.ok) { const err = await res.json().catch(() => ({})); if (err.code !== '23505') throw new Error('save failed'); }
        status.textContent = 'You’re on the list! Watch your inbox for our news.';
        form.classList.add('joined');
        form.reset();
      } catch {
        status.textContent = 'We couldn’t save your email. Please try again in a moment.';
      } finally { busy = false; btn.disabled = false; }
    });
  });
}

// Beta testers: a "Report a problem" button on every page, a report form that searches what's already been reported,
// and a light activity trail (pages visited) so the team can see what testers tried. Shared with the Beta board via window.DCBBeta.
(() => {
  const FN = 'https://gcorvodfcxhumesttwvj.supabase.co/functions/v1/beta';
  const AREAS = ['Studio', 'Orders', 'Calendar', 'Website', 'Client Review Link', 'Home Page', 'Account and Sign-In', 'Emails', 'Something Else'];
  const STOP = new Set('the a an and or but to of in on at for with is it its this that was were be are i my me we you when what how why can cant cannot dont doesnt not no from as by up out so just get got have has had do does did after before then than there their into onto would should could will about'.split(' '));
  const code = () => { try { return localStorage.getItem('dcb-beta-code') || ''; } catch (e) { return ''; } };
  const authToken = async () => { try { if (window.DCBAuth) { const s = await window.DCBAuth.session(); if (s && s.access_token) return s.access_token; } } catch (e) {} try { const s = JSON.parse(localStorage.getItem('sb-gcorvodfcxhumesttwvj-auth-token')); if (s && s.access_token && (!s.expires_at || s.expires_at > Date.now() / 1000 + 30)) return s.access_token; } catch (e) {} return ''; };
  async function call(action, body) {
    const h = { 'Content-Type': 'application/json' }, c = code();
    if (!c) { const t = await authToken(); if (t) h.Authorization = 'Bearer ' + t; }
    const r = await fetch(FN, { method: 'POST', headers: h, body: JSON.stringify({ action, code: c, ...(body || {}) }) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || !j.ok) throw Object.assign(new Error(j.error || 'Something went wrong. Please try again.'), { status: r.status });
    return j;
  }
  const words = t => (t || '').toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').split(/\s+/).filter(w => w.length > 2 && !STOP.has(w)).map(w => w.replace(/(ing|ed|es|s)$/, ''));
  function similar(text, reports, n) {
    const q = [...new Set(words(text))]; if (!q.length) return [];
    return reports.map(r => { const w = new Set(words(r.title + ' ' + r.what + ' ' + r.area)); let hit = 0; q.forEach(x => { if (w.has(x)) hit++; else if ([...w].some(y => y.length > 3 && (y.startsWith(x) || x.startsWith(y)))) hit += .6; }); return { r, score: hit / q.length }; })
      .filter(x => x.score >= .34).sort((a, b) => b.score - a.score).slice(0, n || 4).map(x => x.r);
  }
  const STEPS = [['sent', 'Sent'], ['reviewing', 'Reviewing'], ['in_progress', 'In Progress'], ['completed', 'Completed']];
  const heart = (sz = 18) => `<svg class="dcb-heart" width="${sz}" height="${sz}" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7.5-4.6-9.6-9.3C.9 8.3 3 4.5 6.6 4.5c2.1 0 3.6 1.2 5.4 3.2 1.8-2 3.3-3.2 5.4-3.2 3.6 0 5.7 3.8 4.2 7.2C19.5 16.4 12 21 12 21z" fill="#f472b6"/><path d="M8.2 12.4l2.6 2.6 5-5.2" fill="none" stroke="#fff" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const statusLabel = s => s === 'wontfix' ? 'Not Planned' : (STEPS.find(x => x[0] === s) || STEPS[0])[1];
  const guessArea = () => { const p = location.pathname; if (/studio/.test(p)) return 'Studio'; if (/shop/.test(p)) return /calendar/.test(location.hash) ? 'Calendar' : /website/.test(location.hash) ? 'Website' : 'Orders'; if (/^\/site(-templates)?(\.html)?$/.test(p)) return 'Website'; if (/view|review|share/.test(p)) return 'Client Review Link'; if (/account/.test(p)) return 'Account and Sign-In'; if (p === '/' || /index/.test(p)) return 'Home Page'; return ''; };
  let reportsCache = null, built = false, isTester = null;
  async function tester() {
    if (isTester !== null) return isTester;
    if (code()) return (isTester = true);
    try { const v = sessionStorage.getItem('dcb-beta-auth'); if (v) return (isTester = v === '1'); } catch (e) {}
    if (!(await authToken())) return (isTester = false);
    try { await call('check'); isTester = true; } catch (e) { isTester = false; }
    try { sessionStorage.setItem('dcb-beta-auth', isTester ? '1' : '0'); } catch (e) {}
    return isTester;
  }
  const CSS = `.dcb-bug{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:9990;display:flex;align-items:center;gap:6px;border:1px solid #eed3e3;background:#fff;color:#9a1b5f;border-radius:8px;padding:8px 13px;font:600 13px/1 Inter,system-ui,sans-serif;box-shadow:0 8px 22px -10px #4b103d77;cursor:pointer}
.dcb-bug:hover{border-color:#c12c7e}
.dcb-bugd{position:fixed;inset:0;z-index:9991;background:#2b142466;display:flex;align-items:flex-end;justify-content:center;padding:12px}
@media(min-width:640px){.dcb-bugd{align-items:center}}
.dcb-bugd form{background:#fff;color:#4b103d;width:min(520px,100%);border-radius:20px;padding:20px;display:flex;flex-direction:column;gap:13px;font:15px/1.45 Inter,system-ui,sans-serif;max-height:calc(100vh - 24px);overflow:auto}
.dcb-bugd h2{font:600 22px Fraunces,Georgia,serif;margin:0}
.dcb-bugd p{margin:0;color:#79536e;font-size:13.5px}
.dcb-bugd .k{display:flex;flex-wrap:wrap;gap:6px}.dcb-bugd .k label{flex:1 1 calc(50% - 6px);position:relative}@media(min-width:560px){.dcb-bugd .k label{flex:1 1 0}}
.dcb-bugd .k input{position:absolute;opacity:0;pointer-events:none}
.dcb-bugd .k span{display:block;text-align:center;border:1px solid #eed3e3;border-radius:10px;padding:9px 6px;font-weight:600;font-size:13.5px;cursor:pointer}
.dcb-bugd .k input:checked+span{background:#4b103d;color:#fff;border-color:#4b103d}
.dcb-bugd .k input:focus-visible+span{outline:2px solid #c12c7e;outline-offset:2px}
.dcb-bugd label.f{display:flex;flex-direction:column;gap:5px;font-weight:600;font-size:13.5px}
.dcb-bugd textarea,.dcb-bugd input[type=text],.dcb-bugd select{font:inherit;font-weight:400;font-size:16px;padding:10px 12px;border:1px solid #e3c3d4;border-radius:10px;background:#fff;color:#4b103d}
.dcb-bugd textarea{resize:vertical;min-height:84px}
.dcb-bugd .dup{border:1px dashed #f0b6d2;background:#fff7fb;border-radius:14px;padding:12px;display:flex;flex-direction:column;gap:8px}
.dcb-bugd .dup b{font-size:13.5px}
.dcb-bugd .dupi{display:flex;gap:10px;align-items:center;background:#fff;border:1px solid #f3d6e5;border-radius:10px;padding:9px 10px;font-size:13.5px}
.dcb-bugd .dupi .t{flex:1;min-width:0}.dcb-bugd .dupi .t small{display:block;color:#8a6a80;font-size:12px;margin-top:2px}
.dcb-bugd .dupi button{padding:7px 11px;font-size:13px;white-space:nowrap}
.dcb-bugd .dupi button.on{background:#4b103d;color:#fff;border-color:#4b103d}
.dcb-bugd .r{display:flex;gap:8px;justify-content:flex-end;align-items:center;flex-wrap:wrap}
.dcb-bugd button{font:600 14.5px Inter,system-ui,sans-serif;border-radius:10px;padding:11px 16px;cursor:pointer;border:1px solid #eed3e3;background:#fff;color:#4b103d}
.dcb-bugd button.p{background:#c12c7e;border-color:#c12c7e;color:#fff}
.dcb-bugd .s{font-size:13.5px;margin-right:auto}.dcb-bugd .s.bad{color:#b3261e}.dcb-bugd .s.good{color:#22703c}
.dcb-bugd .err{outline:2px solid #e3a1a1;outline-offset:1px}
.dcb-bugd a{color:#9a1b5f}
@media print{.dcb-bug,.dcb-bugd{display:none}}`;
  async function build() {
    if (built || document.documentElement.classList.contains('viewer') || window.top !== window) return;
    if (!(await tester())) return;
    built = true;
    const CSS2 = '.dcb-bug{opacity:.92}.dcb-bug{border-radius:8px!important}@media(max-width:820px){html body .dcb-bug.dcb-bug{background:#c12c7e!important;color:#fff!important;border-color:#c12c7e!important;padding:7px 10px!important;gap:6px;font-size:12px!important;box-shadow:0 6px 18px -8px #4b103d99;opacity:1}}body:has(.modal.on) .dcb-bug,body:has(#modal.on) .dcb-bug,body:has(.tdwarn) .dcb-bug{display:none}.dcb-bug.dcb-bug.dcb-bug{display:none!important}#nav .dcb-fbk{display:flex;align-items:center;gap:10px;width:100%;margin-top:8px;padding:10px 12px;border:0;border-top:1px solid #eed3e3;background:none;color:#9a1b5f;font:600 14px Inter,system-ui,sans-serif;text-align:left;cursor:pointer}.dcb-fbk-end{display:block;margin:28px auto 16px;border:0;background:none;color:#9a1b5f;font:600 13px Inter,system-ui,sans-serif;text-decoration:underline;cursor:pointer}#nav .dcb-fbb{margin-top:0;border-top:0;text-decoration:none}@media print{.dcb-fbk,.dcb-fbk-end{display:none}}';
    { const s2 = document.createElement('style'); s2.textContent = CSS2; document.head.appendChild(s2); }
    const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    if (!document.body.dataset.betaBoard) {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'dcb-bug'; b.setAttribute('aria-haspopup', 'dialog');
      b.innerHTML = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 8v5M12 16.5v.5"/><circle cx="12" cy="12" r="9"/></svg><span>Give Feedback</span>'; b.setAttribute('aria-label', 'Give feedback');
      document.body.appendChild(b);
      b.addEventListener('click', () => open());
      // Feedback lives in the menus, never floating over the page (owner, Dec 20).
      const item = (tag, cls) => { const x = document.createElement(tag); x.className = cls; x.textContent = 'Give Feedback'; if (tag === 'a') x.href = '#'; else x.type = 'button';
        x.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); document.querySelectorAll('details.menu[open]').forEach(m => m.open = false); document.body.classList.remove('navopen', 'dcbnav-open'); open(); }); return x; };
      const place = () => {
        const menus = document.querySelectorAll('.menu-panel, .dcb-menu-panel, #nav, .dcbnav');
        menus.forEach(m => { if (!m.querySelector('.dcb-fbk') && (m.id !== 'nav' || m.children.length)) { const at = m.querySelector(m.matches('.dcbm') ? ':scope > .navfoot' : ':scope > .dcb-privm, :scope > .dcb-out'); m.insertBefore(m.id === 'nav' ? item('button', 'dcb-fbk') : item('a', 'dcb-fbk'), at);
          // See All Feedback link (the board page) right under Give Feedback (owner, Dec 21; one name, Give Feedback, Dec 22); the private menus already have their own copy.
          if (!/\/beta-board/.test(location.pathname)) { const a = document.createElement('a'); a.className = 'dcb-fbk dcb-fbb'; a.href = '/feedback'; a.textContent = 'See All Feedback'; m.insertBefore(a, at); } } });
        // the public menu's own Give Feedback (board) row would repeat it (it may be drawn after this runs)
        menus.forEach(m => { if (m.querySelector('.dcb-fbb')) m.querySelectorAll('a[href*="beta-board"]:not(.navpriv)').forEach(x => { if (!x.closest('.dcb-privm, .navprivg') && !x.dataset.dup) { x.dataset.dup = '1'; x.style.setProperty('display', 'none', 'important'); } }); });
        const end = document.querySelector('.dcb-fbk-end');
        if (!menus.length && !end) document.body.appendChild(item('button', 'dcb-fbk-end')); else if (menus.length && end) end.remove();
      };
      place(); let due = 0; new MutationObserver(() => { if (!due) due = requestAnimationFrame(() => { due = 0; place(); }); }).observe(document.body, { childList: true, subtree: true });
    }
    // activity trail: one note per page per visit
    try { const k = 'dcb-beta-seen:' + location.pathname; if (!sessionStorage.getItem(k)) { sessionStorage.setItem(k, '1'); call('track', { page: (document.title.split(' · ')[0] || '') + ' (' + location.pathname + ')' }).catch(() => {}); } } catch (e) {}
    window.__dcbBetaReady = true;
    window.dispatchEvent(new Event('dcb-beta-ready'));
  }
  async function reports(fresh) { if (!reportsCache || fresh) reportsCache = call('board').then(j => j.reports).catch(e => { reportsCache = null; throw e; }); return reportsCache; }
  function open(pre) {
    pre = pre || {};
    const d = document.createElement('div');
    d.className = 'dcb-bugd';
    const area = pre.area || guessArea();
    d.innerHTML = `<form role="dialog" aria-modal="true" aria-labelledby="dcbBugT" novalidate>
<h2 id="dcbBugT">Give Feedback</h2><p>Tell us what's working and what isn't. Both help. We'll note which page you're on and your device, so you don't need to explain that.</p>
<div class="k" role="radiogroup" aria-label="What is it?"><label><input type="radio" name="kind" value="bug" checked><span>Not Working</span></label><label><input type="radio" name="kind" value="works"><span>Working Well</span></label><label><input type="radio" name="kind" value="idea"><span>An Idea</span></label><label><input type="radio" name="kind" value="question"><span>A Question</span></label></div>
<label class="f">Short Title<input type="text" name="title" maxlength="140" required placeholder="e.g. Sequins don't show on the top tier" autocomplete="off" value="${esc(pre.title || '')}"></label>
<div class="dup" hidden aria-live="polite"></div>
<label class="f">Where Was It?<select name="area" required><option value="">Choose one</option>${AREAS.map(a => `<option${a === area ? ' selected' : ''}>${a}</option>`).join('')}</select></label>
<label class="f"><span data-w>What happened?</span><textarea name="what" maxlength="4000" required placeholder="What were you trying to do, and what did you see?"></textarea></label>
<label class="f"><span data-e>What did you expect to happen?</span><textarea name="expected" maxlength="2000" required style="min-height:64px"></textarea></label>
<div class="r"><p class="s" role="status" aria-live="polite"></p><button type="button" data-x>Cancel</button><button type="submit" class="p">Send Feedback</button></div></form>`;
    document.body.appendChild(d);
    const f = d.querySelector('form'), s = d.querySelector('.s'), send = f.querySelector('.p'), dup = d.querySelector('.dup');
    const close = () => { d.remove(); document.removeEventListener('keydown', key); (document.querySelector('.dcb-bug') || document.querySelector('[data-report]'))?.focus(); };
    const key = e => { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', key);
    d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-x]')) close(); });
    const relabel = () => { const k = f.kind.value; d.querySelector('[data-w]').textContent = k === 'bug' ? 'What happened?' : k === 'works' ? "What's working well?" : k === 'idea' ? "What's your idea?" : "What's your question?"; d.querySelector('[data-e]').textContent = k === 'bug' ? 'What did you expect to happen?' : k === 'works' ? 'How does it help you? (optional)' : k === 'idea' ? 'How would it help you?' : 'What are you trying to do?'; };
    f.addEventListener('change', e => { if (e.target.name === 'kind') relabel(); });
    let list = [];
    reports().then(r => { list = r; look(); }).catch(() => {});
    let tm;
    const look = () => {
      const hits = similar(f.title.value + ' ' + f.what.value, list, 3);
      if (!hits.length) { dup.hidden = true; dup.innerHTML = ''; return; }
      dup.hidden = false;
      dup.innerHTML = '<b>Already reported? Tap “Me too” instead of sending it again.</b>' + hits.map(r => `<div class="dupi"><span class="t">#${r.id} ${esc(r.title)}<small>${esc(statusLabel(r.status))}${r.votes ? ' · ' + r.votes + ' me too' : ''}${r.mine ? ' · your report' : ''}</small></span>${r.mine ? '' : `<button type="button" data-v="${r.id}" class="${r.voted ? 'on' : ''}" aria-pressed="${r.voted}">${r.voted ? 'Me too ✓' : 'Me too'}</button>`}</div>`).join('') + '<p>Something different? Keep going and send yours.</p>';
    };
    f.addEventListener('input', e => { e.target.classList.remove('err'); if (e.target.name === 'title' || e.target.name === 'what') { clearTimeout(tm); tm = setTimeout(look, 220); } });
    dup.addEventListener('click', async e => {
      const b = e.target.closest('[data-v]'); if (!b) return;
      b.disabled = true;
      try { const j = await call('vote', { id: +b.dataset.v }); const r = list.find(x => x.id === +b.dataset.v); if (r) { r.voted = j.voted; r.votes += j.voted ? 1 : -1; } look(); s.textContent = j.voted ? 'Added your me too. You can close this, or send a new report if yours is different.' : 'Removed your me too.'; s.className = 's good'; window.dispatchEvent(new Event('dcb-beta-sent')); }
      catch (err) { s.textContent = err.message; s.className = 's bad'; b.disabled = false; }
    });
    if (pre.kind) { f.kind.value = pre.kind; relabel(); }
    (pre.title ? f.what : f.title).focus();
    if (pre.title) setTimeout(look, 300);
    f.addEventListener('submit', async e => {
      e.preventDefault();
      const need = [[f.title, 4, 'Give your report a short title.'], [f.area, 1, 'Pick where it happened.'], [f.what, 10, 'Tell us a little more about what happened.'], [f.expected, f.kind.value === 'works' ? 0 : 3, f.kind.value === 'bug' ? 'Tell us what you expected to happen.' : 'Fill in the last box too.']];
      for (const [el, n, msg] of need) if (el.value.trim().length < n) { s.textContent = msg; s.className = 's bad'; el.classList.add('err'); el.focus(); return; }
      send.disabled = true; s.textContent = 'Sending…'; s.className = 's';
      const page = (document.title || '') + ' · ' + location.pathname + location.hash;
      const device = `${navigator.userAgent} · screen ${screen.width}x${screen.height} · window ${innerWidth}x${innerHeight}`;
      try {
        const j = await call('report', { kind: f.kind.value, title: f.title.value, area: f.area.value, what: f.what.value, expected: f.expected.value, page, device });
        reportsCache = null;
        s.innerHTML = 'Thank you! Report #' + j.id + ' is on its way. Follow it under <a href="/beta-board">See All Feedback</a>.'; s.className = 's good';
        f.querySelectorAll('input[type=text],textarea').forEach(x => x.value = ''); dup.hidden = true;
        window.dispatchEvent(new CustomEvent('dcb-beta-sent', { detail: { id: j.id } }));
        setTimeout(close, 2600);
      } catch (err) { s.textContent = err.message || 'Your report couldn’t be sent. Check your connection and try again.'; s.className = 's bad'; }
      send.disabled = false;
    });
  }
  window.DCBBeta = { open, call, reports, similar, tester, heart, esc, statusLabel, STEPS, AREAS };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
  window.addEventListener('dcb-beta', () => { isTester = null; build(); });
})();

// Signed in with the owner account: this device unlocks the private pages automatically (no team password needed).
(() => {
  if (/(?:^|; )dcb_team_ui=/.test(document.cookie)) return;
  if (/(?:^|; )dcb_beta_ui=/.test(document.cookie) && !/coming-soon/.test(location.pathname)) return;
  try { if (sessionStorage.getItem('dcb-team-tried')) return; } catch (e) {}
  const token = async () => {
    try { if (window.DCBAuth) { const s = await window.DCBAuth.session(); if (s && s.access_token) return s.access_token; } } catch (e) {}
    try { const s = JSON.parse(localStorage.getItem('sb-gcorvodfcxhumesttwvj-auth-token')); if (s && s.access_token && (!s.expires_at || s.expires_at > Date.now() / 1000 + 30)) return s.access_token; } catch (e) {}
    return '';
  };
  const run = async () => {
    const t = await token(); if (!t) return;
    try { sessionStorage.setItem('dcb-team-tried', '1'); } catch (e) {}
    const r = await fetch('/team/auth', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token: t }) }).catch(() => null);
    if (!r || !r.ok) return;
    const j = await r.json().catch(() => ({}));
    if (j.beta) { if (/coming-soon/.test(location.pathname)) location.replace('/shop'); return; }
    document.documentElement.classList.add('team');
    if (/coming-soon/.test(location.pathname)) location.replace('/shop');
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
  window.addEventListener('dcb-auth', () => { try { sessionStorage.removeItem('dcb-team-tried'); } catch (e) {} run(); });
})();

// Owner and team devices: a "Private" menu with every locked page, so they're one tap away from anywhere on the site.
(() => {
  const LINKS = [['shop.html#today', 'Today'], ['shop.html#kitchen', 'Kitchen'], ['shop.html#orders', 'Orders & Quotes'], ['shop.html#calendar', 'Calendar'], ['shop.html#tastings', 'Tastings'], ['request.html', 'Order Form Page'], ['quote.html', 'Customer Quote Page'], ['portfolio.html', 'Gallery Page'], ['beta-admin', 'Beta Admin'], ['beta-board', 'See All Feedback'], ['queue', 'Work Queue'], ['social', 'Social Queue'], ['pricing', 'Pricing (Draft)'], ['studio.html?edit-themes', 'Edit Themes and Starter Cakes']];
  function add() {
    if (window.DCS_GUEST || !document.documentElement.classList.contains('team') || document.querySelector('.dcb-priv')) return;
    const st = document.createElement('style');
    st.textContent = `.dcb-priv{position:relative}.dcb-priv>summary{list-style:none;cursor:pointer;display:inline-flex;align-items:center;gap:5px;font-weight:600;color:#9a1b5f;border:1px dashed #e3a8c7;border-radius:8px;padding:6px 11px;font-size:14px}.dcb-priv>summary::-webkit-details-marker{display:none}
.dcb-priv .pp{position:absolute;right:0;top:calc(100% + 6px);z-index:60;max-height:calc(100vh - 90px);overflow-y:auto;background:#fff;border:1px solid #eed3e3;border-radius:14px;box-shadow:0 18px 40px -20px #4b103d88;padding:6px;min-width:200px;display:flex;flex-direction:column}
.dcb-priv .pp a{padding:9px 12px;border-radius:9px;color:#4b103d;text-decoration:none;font-size:14.5px;font-weight:500}.dcb-priv .pp a:hover,.dcb-priv .pp a:focus-visible{background:#fff0f7}
.dcb-priv .pp small{padding:6px 12px 4px;color:#8a6a80;font-size:12px}
.menu-panel .dcb-privm,.dcb-menu-panel .dcb-privm{border-top:1px dashed #e3a8c7;margin-top:6px;padding-top:6px;display:flex;flex-direction:column}.dcb-privm small{color:#9a1b5f;font-weight:600;padding:6px 0;font-size:12.5px}`;
    document.head.appendChild(st);
    const html = LINKS.map(([h, l]) => `<a href="${dcbClean(h)}"${/^https:/.test(h) ? ' target="_blank" rel="noopener"' : ''}>${l}</a>`).join('');
    const nav = document.querySelector('.site-nav');
    if (nav && nav.dataset.app) return; // app pages have the side menu's Owner Tools
    if (nav) {
      const d = document.createElement('details'); d.className = 'dcb-priv';
      d.innerHTML = `<summary aria-label="Private pages"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>Private</summary><div class="pp"><small>Only you can see these</small>${html}</div>`;
      const cta = nav.querySelector('.cta'); nav.insertBefore(d, cta || null);
      document.addEventListener('click', e => { if (d.open && !d.contains(e.target)) d.open = false; });
      document.addEventListener('keydown', e => { if (e.key === 'Escape') d.open = false; });
    }
    document.querySelectorAll('.menu-panel, .dcb-menu-panel').forEach(p => { if (p.dataset.who) return; const m = document.createElement('div'); m.className = 'dcb-privm'; m.innerHTML = '<small>Private Pages</small>' + html; p.insertBefore(m, p.querySelector('.dcb-out')); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', add); else add();
  new MutationObserver(add).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
})();

// Notifications bell for signed-in artists: new cake requests, customer approvals, and messages and updates from Dream Cake Builder staff.
(() => {
  const SB = 'https://gcorvodfcxhumesttwvj.supabase.co', KEY = 'sb_publishable_6ruYyVr__8c65Az5WCsiaA_jD9AcOgb', STORE = 'sb-gcorvodfcxhumesttwvj-auth-token';
  const stored = () => { try { const s = JSON.parse(localStorage.getItem(STORE)); return s && s.access_token ? s : null; } catch (e) { return null; } };
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  if (window.self !== window.top || /[?&](embed|preview)=1/.test(location.search)) return;
  const authReady = () => window.DCBAuth ? Promise.resolve() : new Promise(res => { const s = document.createElement('script'); s.src = 'assets/dcb-auth.js'; s.onload = res; s.onerror = res; document.head.appendChild(s); });
  async function token() { if (!stored()) return ''; await authReady(); try { const s = window.DCBAuth && await window.DCBAuth.session(); return s && s.access_token || ''; } catch (e) { return ''; } }
  async function rpc(fn, args) { const t = await token(); if (!t) throw new Error('signin'); const r = await fetch(`${SB}/rest/v1/rpc/${fn}`, { method: 'POST', keepalive: true, headers: { apikey: KEY, Authorization: 'Bearer ' + t, 'Content-Type': 'application/json' }, body: JSON.stringify(args || {}) }); if (!r.ok) throw new Error('failed'); const tx = await r.text(); return tx ? JSON.parse(tx) : null; }
  const IC = {
    request: '<path d="M4 6h16v12H4z"/><path d="m4 7 8 6 8-6"/>',
    stock: '<path d="M3 7l9-4 9 4-9 4z"/><path d="M3 7v10l9 4 9-4V7"/><path d="M12 11v10"/>',
    info: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',
    approved: '<circle cx="12" cy="12" r="9"/><path d="m8 12.5 2.7 2.7L16 10"/>',
    declined: '<circle cx="12" cy="12" r="9"/><path d="m9 9 6 6M15 9l-6 6"/>',
    changes: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
    message: '<path d="M4 5h16v11H9l-5 4z"/>',
    paid: '<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M3 10h18M7 15h3"/>',
    reply: '<path d="M4 5h16v11H9l-5 4z"/><path d="M8 10h8M8 13h5"/>',
    update: '<path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/><circle cx="12" cy="12" r="3"/>',
    tip: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>'
  };
  const KL = { paid: 'Payment Received', reply: 'Customer Reply', request: 'Cake Request', approved: 'Approved', declined: 'Declined', changes: 'Changes Asked', message: 'From Dream Cake Builder', update: 'What’s New', tip: 'Tip', stock: 'Running Low', info: 'Info Update' };
  const ago = d => { const s = (Date.now() - new Date(d)) / 1000; if (s < 60) return 'just now'; if (s < 3600) return Math.floor(s / 60) + ' min ago'; if (s < 86400) return Math.floor(s / 3600) + ' hr ago'; if (s < 604800) return Math.floor(s / 86400) + (s < 172800 ? ' day ago' : ' days ago'); return new Date(d).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }); };
  let D = null, wrap = null, timer = null;
  function css() {
    if (document.getElementById('dcb-bell-css')) return; const st = document.createElement('style'); st.id = 'dcb-bell-css';
    st.textContent = `.dcb-bell{position:relative;flex:none;display:flex}.dcb-bell>button{position:relative;width:40px;height:40px;border-radius:12px;border:1px solid #eed3e3;background:#fff;color:#4b103d;display:grid;place-items:center;cursor:pointer}.dcb-bell>button:hover{background:#fff4f9}.dcb-bell>button:focus-visible{outline:2px solid #c12c7e;outline-offset:2px}.dcb-bell>button svg{width:20px;height:20px}
.dcb-bpanel .bha{display:flex;gap:6px}.dcb-bpanel .bha button{white-space:nowrap}
.dcb-bell .n{position:absolute;top:-5px;right:-5px;min-width:19px;height:19px;padding:0 5px;border-radius:999px;background:#c12c7e;color:#fff;font:700 11px/19px Inter,system-ui,sans-serif;text-align:center;box-shadow:0 0 0 2px #fff}
.dcb-bpanel{position:fixed;z-index:80;width:min(380px,calc(100vw - 16px));max-height:min(560px,calc(100vh - 80px));display:flex;flex-direction:column;background:#fff;border:1px solid #eed3e3;border-radius:18px;box-shadow:0 24px 60px -24px #4b103d99;overflow:hidden;font:15px/1.45 Inter,system-ui,sans-serif;color:#3a1030}
.dcb-bpanel[hidden]{display:none}.dcb-bpanel .bh{display:flex;align-items:center;justify-content:space-between;padding:14px 16px 10px;border-bottom:1px solid #f3e0ea}.dcb-bpanel .bh b{font:600 18px Fraunces,Georgia,serif}.dcb-bpanel .bh button{border:0;background:none;font:inherit;font-size:13px;color:#9a1b5f;cursor:pointer;padding:6px}
.dcb-bpanel .bl{overflow-y:auto;padding:6px}.dcb-bpanel .bi{display:flex;gap:11px;padding:10px;border-radius:12px;color:inherit;text-decoration:none;position:relative}.dcb-bpanel a.bi:hover,.dcb-bpanel a.bi:focus-visible{background:#fff4f9;outline:none}
.dcb-bpanel .bi i{flex:none;width:34px;height:34px;border-radius:10px;display:grid;place-items:center;background:#fde3f0;color:#9a1b5f}.dcb-bpanel .bi i svg{width:18px;height:18px}.dcb-bpanel .bi.k-paid i,.dcb-bpanel .bi.k-approved i{background:#e3f5e8;color:#22703c}.dcb-bpanel .bi.k-declined i,.dcb-bpanel .bi.k-changes i{background:#fff2d6;color:#7a5410}.dcb-bpanel .bi.k-update i,.dcb-bpanel .bi.k-tip i{background:#eaf3ff;color:#244d84}
.dcb-bpanel .bt2{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px}.dcb-bpanel .bt2 small{font-size:11.5px;font-weight:600;color:#8a6a80}.dcb-bpanel .bt2 b{font-weight:600;font-size:14.5px;line-height:1.3}.dcb-bpanel .bt2 span{font-size:13.5px;color:#6b4a62;overflow-wrap:anywhere}.dcb-bpanel .bt2 time{font-size:12px;color:#8a6a80}
.dcb-bpanel .bi.new::after{content:"";position:absolute;right:10px;top:14px;width:8px;height:8px;border-radius:50%;background:#c12c7e}.dcb-bpanel .bi.new .bt2{padding-right:14px}
.dcb-bpanel .bgot{align-self:center;flex:none;border:1px solid #eed3e3;background:#fff;border-radius:8px;padding:5px 9px;font:600 12px Inter,system-ui,sans-serif;color:#9a1b5f;cursor:pointer}.dcb-bpanel .bgot:hover{background:#fff4f9}.dcb-bpanel .bi.new .bgot{margin-right:12px}
.dcb-bpanel .be{padding:30px 20px;text-align:center;color:#8a6a80;font-size:14px}.dcb-bpanel .bf{border-top:1px solid #f3e0ea;padding:10px 16px;font-size:13px;display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap}.dcb-bpanel .bf a{color:#9a1b5f;font-weight:600}
header .dcb-bell{margin-left:6px}.head-in .dcb-bell{margin-left:8px}@media(max-width:860px){.head-in .dcb-bell{margin-left:auto}.head-in .dcb-bell+details.menu{margin-left:8px}}@media(prefers-reduced-motion:no-preference){.dcb-bell.ring>button svg{animation:dcbring .9s ease 1}}@keyframes dcbring{0%,100%{transform:rotate(0)}20%{transform:rotate(14deg)}40%{transform:rotate(-12deg)}60%{transform:rotate(8deg)}80%{transform:rotate(-4deg)}}`;
    document.head.appendChild(st);
  }
  function mount() {
    if (wrap) return true; const hi = document.querySelector('.site-head .head-in'), sh = document.querySelector('header .spacer');
    if (!hi && !sh) return false; css();
    wrap = document.createElement('div'); wrap.className = 'dcb-bell';
    wrap.innerHTML = `<button type="button" aria-label="Notifications" aria-haspopup="dialog" aria-expanded="false"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2.2 2.2 0 0 0 4 0"/></svg><span class="n" hidden></span></button>`;
    if (hi) { const menu = hi.querySelector('details.menu'); if (menu) hi.insertBefore(wrap, menu); else hi.appendChild(wrap); }
    else sh.after(wrap);
    const p = document.createElement('div'); p.className = 'dcb-bpanel'; p.id = 'dcbBellPanel'; p.hidden = true; p.setAttribute('role', 'dialog'); p.setAttribute('aria-label', 'Notifications'); document.body.appendChild(p);
    const btn = wrap.querySelector('button');
    btn.addEventListener('click', () => p.hidden ? open() : close());
    document.addEventListener('click', e => { if (!p.hidden && e.target.isConnected && !p.contains(e.target) && !wrap.contains(e.target)) close(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !p.hidden) { close(); btn.focus(); } });
    addEventListener('resize', () => { if (!p.hidden) place(); });
    return true;
  }
  function place() { const p = document.getElementById('dcbBellPanel'), r = wrap.querySelector('button').getBoundingClientRect(); p.style.top = Math.round(r.bottom + 8) + 'px'; const w = Math.min(380, innerWidth - 16), right = Math.max(8, Math.round(innerWidth - r.right)); const fit = Math.min(right, innerWidth - w - 8); p.style.left = 'auto'; p.style.right = Math.max(8, fit) + 'px'; }
  function badge() { const n = wrap.querySelector('.n'), u = D ? D.unread : 0; n.hidden = !u; n.textContent = u > 9 ? '9+' : String(u); wrap.querySelector('button').setAttribute('aria-label', u ? `Notifications, ${u} new` : 'Notifications'); }
  function draw() {
    const p = document.getElementById('dcbBellPanel'), seen = D && D.seen_at ? new Date(D.seen_at) : new Date(0), items = (D && D.items) || [];
    p.innerHTML = `<div class="bh"><b>Notifications</b><span class="bha">${D && D.unread ? '<button type="button" data-ball>✓ Mark All Read</button>' : ''}<button type="button" data-bclose>✕ Close</button></span></div><div class="bl">${items.length ? items.map(it => { const href = it.link ? (/^https:\/\//.test(it.link) ? it.link : (it.link.startsWith('/') ? it.link : '/' + it.link)) : ''; const inner = `<i aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${IC[it.kind] || IC.message}</svg></i><span class="bt2"><small>${esc(KL[it.kind] || 'Notice')}</small><b>${esc(it.title)}</b>${it.body ? `<span>${esc(it.body)}</span>` : ''}<time datetime="${esc(it.at)}">${esc(ago(it.at))}</time></span>`; const cls = `bi k-${esc(it.kind)}${new Date(it.at) > seen ? ' new' : ''}`, did = ` data-bid="${esc(it.id)}"`; return href ? `<a class="${cls}"${did} href="${esc(href)}"${/^https:\/\//.test(href) ? ' target="_blank" rel="noopener"' : ''}>${inner}</a>` : `<div class="${cls}"${did}>${inner}<button type="button" class="bgot" data-bgot aria-label="Clear this notification">✓ Got It</button></div>`; }).join('') : '<div class="be">You’re all caught up. New cake requests, approvals and news from Dream Cake Builder show up here.</div>'}</div>
     <div class="bf"><a href="/shop#messages">All Messages</a><a href="/shop#requests">All Order Requests</a>${D && D.admin ? '<a href="/beta-admin#notices">Send a notice</a>' : ''}</div>`;
    const c = p.querySelector('[data-bclose]'); if (c) c.onclick = close;
    const m = p.querySelector('[data-ball]'); if (m) m.onclick = () => { rpc('dcb_notifications_seen').catch(() => {}); if (D) { D.unread = 0; D.seen_at = new Date().toISOString(); } wrap.dataset.u = '0'; badge(); draw(); };
    p.querySelectorAll('a.bi,.bf a').forEach(a => a.addEventListener('click', () => { if (a.dataset.bid) done(a.dataset.bid); close(); }));
    p.querySelectorAll('[data-bgot]').forEach(b => b.onclick = e => { e.stopPropagation(); const r = b.closest('[data-bid]'); if (r) { done(r.dataset.bid); draw(); } });
  }
  // An opened (or Got It) item leaves the bell for good; the server keeps the list per account (dcb_notice_read).
  function done(id) { if (!D || !D.items) return; const it = D.items.find(x => x.id === id); if (!it) return; rpc('dcb_notification_read', { p_id: id, p_at: it.at }).catch(() => {}); D.items = D.items.filter(x => x !== it); const seen = D.seen_at ? new Date(D.seen_at) : new Date(0); if (new Date(it.at) > seen && D.unread) D.unread--; wrap.dataset.u = String(D.unread || 0); badge(); }
  async function load() { try { D = await rpc('dcb_my_notifications'); if (!D) return; const before = +(wrap.dataset.u || 0); badge(); if (D.unread > before && before >= 0 && wrap.dataset.u) { wrap.classList.remove('ring'); void wrap.offsetWidth; wrap.classList.add('ring'); } wrap.dataset.u = D.unread; if (!document.getElementById('dcbBellPanel').hidden) draw(); } catch (e) { if (e.message === 'signin') stop(); } }
  function open() { const p = document.getElementById('dcbBellPanel'); draw(); place(); p.hidden = false; wrap.querySelector('button').setAttribute('aria-expanded', 'true'); }
  function close() { const p = document.getElementById('dcbBellPanel'); p.hidden = true; wrap.querySelector('button').setAttribute('aria-expanded', 'false'); }
  function stop() { if (timer) clearInterval(timer); timer = null; if (wrap) { wrap.remove(); wrap = null; const p = document.getElementById('dcbBellPanel'); if (p) p.remove(); } }
  function start() { if (!stored()) { stop(); return; } if (!mount()) return; load(); if (!timer) timer = setInterval(() => { if (!document.hidden) load(); }, 120000); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  addEventListener('dcb-auth', () => setTimeout(start, 50));
  addEventListener('focus', () => { if (wrap) load(); });
})();

// Error reporting: if something breaks in a visitor's browser, quietly note the page and message (no personal details)
// so the team sees real problems before anyone has to report them. Repeats of the same error are counted, not re-sent.
(() => {
  if (!/^https:$/.test(location.protocol)) return;
  const SB = 'https://gcorvodfcxhumesttwvj.supabase.co', KEY = 'sb_publishable_6ruYyVr__8c65Az5WCsiaA_jD9AcOgb';
  const sent = new Set(); let n = 0;
  const ours = src => !src || src.startsWith(location.origin) || src.startsWith(SB);
  const skip = m => /DCS no-webgl|ResizeObserver loop|Script error\.?$|Non-Error promise rejection|AbortError|The operation was aborted|Load failed|Failed to fetch|NetworkError|cancelled|Skipping view transition|Transition was aborted|chrome-extension|moz-extension|safari-(web-)?extension/i.test(m);
  const scrub = x => String(x).replace(/([?&#;](t|code|token|session|access_token|refresh_token|key)=)[^&#\s)'"]*/gi, '$1x');
  function report(message, source, stack) {
    try {
      message = String(message || '').slice(0, 500);
      if (!message || skip(message) || skip(String(stack || '')) || !ours(source || '')) return;
      const key = message + '|' + source; if (sent.has(key) || n >= 10) return; sent.add(key); n++;
      let token = '';
      try { const s = JSON.parse(localStorage.getItem('sb-gcorvodfcxhumesttwvj-auth-token')); if (s && s.access_token && s.expires_at > Date.now() / 1000 + 30) token = s.access_token; } catch (e) {}
      fetch(SB + '/rest/v1/rpc/dcb_log_error', { method: 'POST', keepalive: true,
        headers: { apikey: KEY, Authorization: 'Bearer ' + (token || KEY), 'Content-Type': 'application/json' },
        body: JSON.stringify({ p_page: scrub(location.pathname + location.hash), p_message: scrub(message), p_source: scrub(String(source || '')).slice(0, 300), p_stack: scrub(String(stack || '')).slice(0, 2000), p_agent: navigator.userAgent.slice(0, 300) })
      }).catch(() => {});
    } catch (e) {}
  }
  window.addEventListener('error', e => { if (e && e.message) report(e.message, (e.filename || '') + (e.lineno ? ':' + e.lineno + ':' + (e.colno || 0) : ''), e.error && e.error.stack); });
  window.addEventListener('unhandledrejection', e => { const r = e && e.reason; report(r && (r.message || r) || 'Unhandled promise rejection', (r && r.stack && (String(r.stack).match(/https?:\/\/[^\s)]+/) || [''])[0]) || (location.origin + location.pathname), r && r.stack); });
  window.DCBReportError = report;
})();

/* Show / hide for every password box on the site (sign in, new password, beta setup). */
(function () {
  if (window.__dcbPwEye) return; window.__dcbPwEye = true;
  const css = document.createElement('style');
  css.textContent = '.pweye{position:relative;display:block}.pweye>input{padding-right:62px!important;width:100%}.pweye>button{position:absolute;right:6px;top:50%;transform:translateY(-50%);border:0;background:none;color:var(--rose-ink,#8c1d5c);font:600 12.5px Inter,Arial,sans-serif;padding:6px 8px;border-radius:8px;cursor:pointer;min-height:32px}.pweye>button:hover{background:var(--rose-soft,#fde3ee)}.pweye>button:focus-visible{outline:2px solid var(--rose,#c12c7e)}';
  document.head.appendChild(css);
  const wrap = (inp) => {
    if (inp.dataset.eye || !inp.parentNode) return; inp.dataset.eye = '1';
    const w = document.createElement('span'); w.className = 'pweye';
    inp.parentNode.insertBefore(w, inp); w.appendChild(inp);
    const b = document.createElement('button'); b.type = 'button'; b.textContent = 'Show';
    b.setAttribute('aria-label', 'Show password'); b.setAttribute('aria-pressed', 'false');
    b.addEventListener('click', () => {
      const show = inp.type === 'password'; inp.type = show ? 'text' : 'password';
      b.textContent = show ? 'Hide' : 'Show'; b.setAttribute('aria-label', show ? 'Hide password' : 'Show password'); b.setAttribute('aria-pressed', String(show));
      inp.focus();
    });
    w.appendChild(b);
  };
  const scan = (root) => (root.querySelectorAll ? root.querySelectorAll('input[type=password]') : []).forEach(wrap);
  const start = () => { scan(document); new MutationObserver((ms) => ms.forEach((m) => m.addedNodes.forEach((n) => { if (n.nodeType === 1) { if (n.matches && n.matches('input[type=password]')) wrap(n); scan(n); } }))).observe(document.body, { childList: true, subtree: true }); };
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
  // Before a form is sent, put passwords back to hidden so browsers offer to save them.
  document.addEventListener('submit', () => document.querySelectorAll('.pweye>input').forEach((i) => { if (i.type === 'text') { i.type = 'password'; const b = i.nextSibling; if (b) { b.textContent = 'Show'; b.setAttribute('aria-pressed', 'false'); } } }), true);
})();

/* Title Case for headings, buttons and labels: major words capitalized; a, an, the, and, but, for, nor, or, so, yet,
   at, by, in, of, on, to, up stay lowercase unless they are the first or last word. (CSS alone would capitalize every word.)
   Words an artist or customer typed are never changed: wrap them in data-notc (or class notc), or put them inside
   [data-artist] (card 08548cdf). The Studio check below only matches /studio.html, so the script still runs in the
   Studio (its address is /studio); the Studio channel keeps it that way on purpose. */
(function () {
  if (window.__dcbTitle || /studio\.html$/.test(location.pathname)) return; window.__dcbTitle = true;
  const SEL = '.allclear li b,h1,h2,h3,h4,.btn,.navbtn,.seg button,.tile,label,.lbl,th,.status,.eyebrow,.site-nav a,.menu-panel a,.toggle .t,summary,.pill,.chip,.tag,.tagchip,.cloudchip,.legend span,.mstat .lbl,.tdue,.setup .tb b,.navgroup,.sbhead,.kpis .kpi>span,.kv>span:first-child,.cloudchip span,.cloudchip a,.filters button,.sh,.tplcard .t,.tplgen .t,.prow .pt b,.ptog .pt b,.pjump button,.ptodo-i b,.rqformcard2 b,.tic+.bd .t,.rftabs button,.tycard .t,.back,.linkbtn,[role=tab] b';
  const SKIP = 'p,blockquote,.fsum,.pkgl,input,textarea,select,option,.note,.hint,.d,.fine,.muted,.jl,.toast,#toast,.fl-al b,.pt small,.pv,.rqform-sum small,.rqst,.ostat,.pays small,.tpill,.cnext,.rfrow,.rfcol,.rfolbl,.rfopt,code,pre,[contenteditable],.notc,[data-notc],[data-artist]';
  const SMALL = new Set(['a', 'an', 'the', 'and', 'but', 'for', 'nor', 'or', 'so', 'yet', 'at', 'by', 'in', 'of', 'on', 'to', 'up']);
  const css = document.createElement('style'); css.textContent = '[data-tc],.notc,[data-notc],[data-artist],[data-artist] :is(h1,h2,h3,h4,label,.lbl,summary,button,.btn,a){text-transform:none!important}'; document.head.appendChild(css);
  const cap = (w) => w.charAt(0).toUpperCase() + w.slice(1);
  function word(w, edge) {
    if (!/[a-z]/i.test(w) || /[@/:\\]|\.\w/.test(w)) return w;                 // emails, links, numbers
    const segs = w.split('-');
    return segs.map((p, i) => {
      const m = p.match(/^([^A-Za-z]*)([A-Za-z][\w'’]*)(.*)$/); if (!m) return p;
      const core = m[2];
      if (/[A-Z]/.test(core.slice(1))) return p;                               // iPhone, DCB, McKay: leave as typed
      const lower = core.toLowerCase();
      const small = SMALL.has(lower) && !(i === 0 && (edge || segs.length > 1));   // first part of a compound (To-Do) is capitalized
      return m[1] + (small ? lower : cap(lower)) + m[3];
    }).join('-');
  }
  function fix(el) {
    if (!el.isConnected) return;
    { const anc = el.closest(SKIP); if (anc && !(/^(P|BLOCKQUOTE)$/.test(anc.tagName) && el.matches('.btn,button,a.btn,label,summary,h1,h2,h3,h4'))) return; }
    const nodes = []; const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, { acceptNode: (n) => { const pe = n.parentElement; if (!pe) return NodeFilter.FILTER_ACCEPT; const sk = pe.closest(SKIP); if (sk && el.contains(sk)) return NodeFilter.FILTER_REJECT; const pl = pe.closest('.pill,.tpri,.chip'); return pl && pl !== el && el.contains(pl) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT; } });
    for (let n; (n = tw.nextNode());) if (/\S/.test(n.nodeValue)) nodes.push(n);
    if (!nodes.length) return;
    const parts = nodes.map((n) => n.nodeValue.split(/(\s+)/));
    let total = 0; parts.forEach((p) => p.forEach((t) => { if (/[A-Za-z0-9]/.test(t)) total++; }));   // a ✓ or an emoji isn't the first or last word
    let k = 0, prev = '';
    parts.forEach((p, i) => {
      // "Sign In", "Log In" and "Set Up" and "Turn On" keep both capitals even mid-label (Sign In With a Password, Set Up Your Form).
      const out = p.map((t, j) => { if (!/[A-Za-z0-9]/.test(t)) return t; const edge = k === 0 || k === total - 1 || /^[(\[“"]/.test(t) || (/^(sign|log)$/.test(prev) && /^(in|up|out)$/i.test(t)) || (prev === 'set' && /^up$/i.test(t)) || (/^(turn|switch)$/.test(prev) && /^on$/i.test(t)) || (/^so$/i.test(t) && /^far\b/i.test(p[j + 2] || '')); /* "So Far": "so" is not a joining word there */ k++; prev = t.toLowerCase(); return /[A-Za-z]/.test(t) ? word(t, edge) : t; }).join('');
      if (out !== nodes[i].nodeValue) nodes[i].nodeValue = out;
    });
    el.setAttribute('data-tc', '');
  }
  let queue = new Set(), pending = false;
  const flush = () => { pending = false; const q = queue; queue = new Set(); q.forEach((r) => { if (!r || r.nodeType !== 1 || !r.isConnected) return; if (r.matches(SEL)) fix(r); r.querySelectorAll(SEL).forEach(fix); const up = r.parentElement && r.parentElement.closest(SEL); if (up) fix(up); }); };
  const add = (n) => { if (n) { queue.add(n.nodeType === 1 ? n : n.parentElement); if (!pending) { pending = true; requestAnimationFrame(flush); } } };
  const start = () => { add(document.body); new MutationObserver((ms) => ms.forEach((m) => { if (m.type === 'characterData') add(m.target); else { m.addedNodes.forEach(add); if (m.target.nodeType === 1 && m.target.closest(SEL)) add(m.target); } })).observe(document.body, { childList: true, subtree: true, characterData: true }); };
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
  window.DCBTitle = (s) => String(s).split(/(\s+)/).map((t, i, a) => /[A-Za-z]/.test(t) ? word(t, i === 0 || i === a.length - 1 || (i > 1 && /^(sign|log)$/i.test(a[i - 2]) && /^(in|up|out)$/i.test(t))) : t).join('');
})();

// A "Start Free Trial" button at the top of the phone menu. The pink bar under the header is gone (owner, Dec 17).
(() => {
  const page = (location.pathname.replace(/\.html$/, '').replace(/\/$/, '') || '/index').split('/').pop() || 'index';
  if (!['index', 'contact', 'pricing', 'privacy', 'terms', 'community', 'account', '404', 'coming-soon', 'leave-list'].includes(page)) return;
  try { if (localStorage.getItem('dcb-beta-code') || sessionStorage.getItem('dcb-beta-auth') === '1') return; } catch (e) {}
  const add = () => {
    if (document.documentElement.classList.contains('team') || /(?:^|; )dcb_(team|beta)_ui=/.test(document.cookie)) { document.querySelectorAll('.mbeta,.mpbeta').forEach(x => x.remove()); return; }
    const head = document.querySelector('.site-head .head-in'), menu = head && head.querySelector('.menu');
    if (!head || !menu || document.querySelector('.mbeta,.mpbeta')) return;
    const panel = menu.querySelector('.menu-panel');
    if (panel && !panel.querySelector('.mpbeta')) { const b = document.createElement('a'); b.className = 'mpbeta'; b.href = '/beta#apply'; b.textContent = '★ Start Free Trial'; panel.prepend(b); }
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', add); else add();
})();

// One menu, header and footer on every marketing page (card f2904fd9). tools/site-chrome.py writes the same HTML into every page;
// this keeps the words right once someone is signed in: no Start Free Trial for people who already have an account.
(() => {
  const head = document.querySelector('header.site-head[data-mkt]'), foot = document.querySelector('footer.site-foot[data-mkt]');
  if (!head && !foot) return;
  const signedIn = () => { try { const t = JSON.parse(localStorage.getItem('sb-gcorvodfcxhumesttwvj-auth-token')); return !!(t && t.access_token && (!t.expires_at || t.expires_at * 1000 > Date.now() - 864e5 * 30)); } catch (e) { return false; } };
  const artist = () => document.documentElement.classList.contains('team') || /(?:^|; )dcb_beta_ui=/.test(document.cookie);
  const page = (location.pathname.replace(/\.html$/, '').replace(/\/$/, '') || '/index').split('/').pop() || 'index';
  const swap = (a, on, text) => {
    if (!a.dataset.was) { a.dataset.was = a.textContent; a.dataset.wasHref = a.getAttribute('href'); }
    a.textContent = on ? text : a.dataset.was; a.setAttribute('href', on ? '/shop#today' : a.dataset.wasHref);
  };
  const apply = () => {
    const on = signedIn();
    document.querySelectorAll('[data-trial]').forEach(a => swap(a, on, a.matches('.cta, .mpbeta') ? '🧁 Baker Workspace' : 'Baker Workspace'));
    // Big Start Free Trial buttons in a page (the home page has five) become one way into the app. Pricing and the trial page keep their own buttons.
    if (!['pricing', 'beta', 'free-trial', 'coming-soon'].includes(page)) document.querySelectorAll('main a.btn[href$="beta#apply"], main a.btn[data-was], #mbar a.btn[href$="beta#apply"], #mbar a.btn[data-was]').forEach(a => swap(a, on, 'Go to Baker Workspace'));
    document.querySelectorAll('[data-hide-in]').forEach(a => { a.hidden = on && artist(); });
  };
  apply(); window.addEventListener('dcb-auth', apply); window.addEventListener('storage', apply);
  new MutationObserver(apply).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  // Opening the phone menu never moves the page (testers saw it jump to the top when opened low on a page).
  const menu = head && head.querySelector('details.menu');
  if (menu) { let y = 0; menu.querySelector('summary').addEventListener('click', () => { y = scrollY; }, true);
    menu.addEventListener('toggle', () => { const keep = y; y = 0; if (!menu.open || !keep) return; const back = () => { if (Math.abs(scrollY - keep) > 2) scrollTo(0, keep); }; back(); requestAnimationFrame(back); }); }
})();

// Two-step sign-in: a signed-in account that has it turned on must enter its code before using the site.
(() => {
  if (/\/account(\.html)?$/.test(location.pathname)) return;
  const STORE = 'sb-gcorvodfcxhumesttwvj-auth-token';
  let s = null; try { s = JSON.parse(localStorage.getItem(STORE)); } catch (e) {}
  if (!s || !s.access_token) return;
  let aal = 'aal1'; try { aal = JSON.parse(atob(s.access_token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).aal || 'aal1'; } catch (e) {}
  if (aal === 'aal2') return;
  const key = 'dcb-mfa-chk', mark = s.access_token.slice(-16);
  try { if (sessionStorage.getItem(key) === mark) return; } catch (e) {}
  const u = s.user && Array.isArray(s.user.factors) ? s.user : null;
  const go = user => {
    const need = (user.factors || []).some(f => f.factor_type === 'totp' && f.status === 'verified');
    if (need) location.replace('/account?next=' + encodeURIComponent(location.pathname.replace(/^\//, '') + location.search + location.hash));
    else try { sessionStorage.setItem(key, mark); } catch (e) {}
  };
  if (u) { go(u); return; }
  fetch('https://gcorvodfcxhumesttwvj.supabase.co/auth/v1/user', { headers: { apikey: 'sb_publishable_6ruYyVr__8c65Az5WCsiaA_jD9AcOgb', Authorization: 'Bearer ' + s.access_token } })
    .then(r => r.ok ? r.json() : null).then(user => { if (user) go(user); }).catch(() => {});
})();

// Sign Out in every menu (site menu, Studio menu, Orders app) for anyone signed in.
(() => {
  if (window.DCS_GUEST) return; // the Studio, opened by an artist's customer: no menu of ours
  const STORE = 'sb-gcorvodfcxhumesttwvj-auth-token';
  const signedIn = () => { try { const s = JSON.parse(localStorage.getItem(STORE)); return !!(s && s.access_token); } catch (e) { return false; } };
  const ICON = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3"/><path d="M10 17l-5-5 5-5"/><path d="M5 12h11"/></svg>';
  const add = () => {
    if (!signedIn()) return;
    document.querySelectorAll('.menu-panel, .dcb-menu-panel').forEach(p => {
      if (p.querySelector('.dcb-out')) return;
      const a = document.createElement('a'); a.href = '/account'; a.className = 'dcb-out'; a.setAttribute('data-signout', '');
      a.style.cssText = 'display:flex;align-items:center;gap:8px;border-top:1px dashed #e3a8c7;margin-top:6px;padding-top:10px';
      a.innerHTML = ICON + 'Sign Out'; p.appendChild(a);
    });
  };
  document.addEventListener('click', async e => {
    const b = e.target.closest && e.target.closest('[data-signout]'); if (!b) return;
    e.preventDefault(); b.style.opacity = '.6';
    try {
      if (!window.DCBAuth) await new Promise(res => { const s = document.createElement('script'); s.src = '/assets/dcb-auth.js'; s.onload = res; s.onerror = res; document.head.appendChild(s); });
      if (window.DCBAuth) await window.DCBAuth.signOut(); else localStorage.removeItem(STORE);
    } catch (err) { try { localStorage.removeItem(STORE); } catch (e2) {} }
    location.href = '/account';
  });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', add); else add();
  window.addEventListener('dcb-auth', add);
  setTimeout(add, 1500);
})();

// One app menu: signed-in cake artists (owner or beta) see the same menu everywhere, in the same order as Orders.
(() => {
  if (window.DCS_GUEST) return; // the Studio, opened by an artist's customer: never the artist's menu
  const MENU = [
    ['', [['studio.html', 'Open the Studio']]],
    ['Today', [['shop.html#today', 'Today'], ['shop.html#kitchen', 'Kitchen'], ['shop.html#new-order', 'New Order'], ['shop.html#messages', 'Messages']]],
    ['Orders', [['shop.html#orders', 'Orders & Quotes'], ['shop.html#calendar', 'Calendar'], ['shop.html#tastings', 'Tastings'], ['shop.html#customers', 'Customers'], ['shop.html#reqform', 'Order Form']]],
    ['Grow', [['shop.html#website', 'Your Website'], ['shop.html#portfolio', 'Portfolio & Reviews'], ['community.html', 'Community']]],
    ['Business', [['shop.html#money', 'Bakery Books']]],
    ['Menu & Recipes', [['shop.html#items', 'Menu & Flavors'], ['shop.html#recipes', 'Recipe Box']]],
    ['Settings', [['shop.html#preferences', 'Business Settings'], ['shop.html#branding', 'Branding'], ['account.html', 'Account Settings']]],
    ['Help', [['shop.html#help', 'Help'], ['index.html', 'Home'], ['contact.html', 'Contact']]],
  ];
  const artist = () => document.documentElement.classList.contains('team') || /(?:^|; )dcb_beta_ui=/.test(document.cookie);
  const signedIn = () => { try { const s = JSON.parse(localStorage.getItem('sb-gcorvodfcxhumesttwvj-auth-token')); return !!(s && s.access_token); } catch (e) { return false; } };
  const here = h => { const [p, hash] = h.split('#'); const cur = location.pathname.split('/').pop().replace(/\.html$/, '') || 'index'; return p.replace(/\.html$/, '') === cur && (!hash || hash === location.hash.slice(1).split('/')[0]); }; // #money/expenses still marks Bakery Books
  // The Studio is held back (Dec 23): outside the Studio itself, only our team and dreamcakebuilder.com accounts (the Canva reviewer) see the way in. Same rule as studioOk() in shop.html.
  const studioOk = () => { if (/^\/studio/.test(location.pathname) || document.documentElement.classList.contains('team') || /(?:^|; )dcb_team_ui=/.test(document.cookie)) return true; try { const s = JSON.parse(localStorage.getItem('sb-gcorvodfcxhumesttwvj-auth-token')); return /@dreamcakebuilder\.com$/i.test((s && s.user && s.user.email) || ''); } catch (e) { return false; } };
  // Pages in the new look get the same menu as Orders (assets/dcb-appnav.js). It is redrawn once if our team is recognized later.
  const vio = document.documentElement.classList.contains('vio');
  const appMenu = p => {
    const A = window.DCBAppMenu, t = A.team() ? 't' : 'a'; if (p.dataset.who === t) return;
    p.innerHTML = A.html(); p.dataset.who = t; p.dataset.app = '1'; p.classList.add('dcbm');
    window.dispatchEvent(new Event('dcb-menu'));
  };
  let asked = false, waiting = false;
  const build = () => {
    // On our own pages every signed-in account gets the clean app bar, team device or not (Dec 25). Customer pages keep the old rule.
    if (!signedIn() || (!artist() && !document.querySelector('header.site-head[data-mkt]'))) return;
    if (vio && !window.DCBAppMenu && !asked) { asked = waiting = true; const s = document.createElement('script'); s.src = '/assets/dcb-appnav.js?v=10'; s.onload = s.onerror = () => { waiting = false; build(); }; document.head.appendChild(s); }
    if (vio && window.DCBAppMenu) document.querySelectorAll('.menu-panel').forEach(appMenu);
    document.querySelectorAll('.menu-panel, .dcb-menu-panel').forEach(p => {
      if (p.dataset.app === '1' || waiting) return;
      // The same app menu on every page, so it looks and works the same everywhere.
      const keep = [...p.querySelectorAll('.mp-tour, .dcb-privm, .dcb-out')];
      p.innerHTML = (studioOk() ? '' : '<div class="dcb-soon">Cake Design Studio, Coming Soon</div>') + MENU.slice(studioOk() ? 0 : 1).map(([sec, links]) => (sec ? `<div class="mp-sec dcb-ms">${sec}</div>` : '') + links.map(([h, l]) => `<a href="${dcbClean(h)}"${h === 'studio.html' ? ' class="dcb-studiobtn"' : ''}${here(h) ? ' aria-current="page"' : ''}>${l}</a>`).join('')).join('');
      const st = p.querySelector('a.dcb-studiobtn');
      keep.forEach(k => { if (k.classList.contains('mp-tour')) { if (st) st.after(k); } else p.appendChild(k); });
      p.dataset.app = '1';
    });
    // Desktop top bar and phone quick bar: app links instead of the marketing ones.
    document.querySelectorAll('.site-nav').forEach(n => {
      if (n.dataset.app === '1') return;
      // One way into the app: My Bake Shop. Everything else lives in its sidebar.
      const inApp = /shop(\.html)?$/.test(location.pathname);
      n.innerHTML = `<a class="btn primary sm cta hqbtn" href="/shop#today"${inApp ? ' aria-current="page"' : ''}>${vio ? '' : '🧁 '}Baker Workspace</a>` + [['account.html', 'Account'], ['contact.html', 'Contact']].map(([h, l]) => `<a href="${dcbClean(h)}"${here(h) ? ' aria-current="page"' : ''}>${l}</a>`).join('');
      n.dataset.app = '1';
    });
    const mb = document.getElementById('mbar');
    // Signed in: no phone bar at all (owner, Dec 11: My Bake Shop is already in the menu).
    if (mb && mb.dataset.app !== '1') { mb.innerHTML = ''; mb.hidden = true; mb.style.display = 'none'; mb.dataset.app = '1'; document.documentElement.classList.add('dcb-nombar'); }
    if (!document.getElementById('dcb-ms-css')) { const c = document.createElement('style'); c.id = 'dcb-ms-css'; c.textContent = '#x{}.menu-panel a.dcb-studiobtn{background:linear-gradient(135deg,#c12c7e,#9b4fd1)!important;color:#fff!important;border-radius:12px;font-weight:600;margin:4px 0 6px}.menu-panel a.dcb-studiobtn svg{color:#fff}.menu-panel .dcb-ms{text-transform:uppercase;letter-spacing:.06em;font-size:12px;font-weight:600;color:#7a5a70;margin:10px 12px 4px}.menu-panel .dcb-soon{font-size:15px;line-height:1.3;color:#7a5a70;margin:8px 12px}.menu-panel .dcb-ms:first-child{margin-top:4px}.menu-panel[data-app="1"]{max-height:calc(100dvh - 80px);overflow-y:auto;min-width:230px}'; document.head.appendChild(c); }
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
  new MutationObserver(build).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  setTimeout(build, 1500);
})();

// Every menu looks like the Orders app drawer: sections, an icon beside each link, and a search box.
(() => {
  if (window.DCS_GUEST) return; // an artist's customer has two help rows, nothing to search
  const S = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const IC = {
    sun: S('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'),
    list: S('<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>'),
    plus: S('<path d="M12 5v14M5 12h14"/>'),
    cal: S('<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>'),
    user: S('<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>'),
    inbox: S('<path d="M3 13l3-8h12l3 8v6H3z"/><path d="M3 13h5l1 3h6l1-3h5"/>'),
    chat: S('<path d="M4 5h16v11H10l-5 4v-4H4z"/><path d="M8 9.5h8M8 12.5h5"/>'),
    form: S('<rect x="4.5" y="3" width="15" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>'),
    cube: S('<path d="M12 3 20 7.5v9L12 21l-8-4.5v-9z"/><path d="M12 12 20 7.5M12 12v9M12 12 4 7.5"/>'),
    pic: S('<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/>'),
    whisk: S('<path d="M12 3c-3 0-5 3.5-5 7.5S9.5 16 12 16s5-1.5 5-5.5S15 3 12 3z"/><path d="M12 3v13M9 5.5c.6 3 .6 6.5 0 10M15 5.5c-.6 3-.6 6.5 0 10M12 16v5"/>'),
    cake: S('<path d="M4 20h16v-6H4zM6 14v-4h12v4M8 10V8M12 10V7M16 10V8"/><path d="M4 17c2 1 4-1 6 0s4 1 6 0 3-1 4 0"/>'),
    book: S('<path d="M4 4h7a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H4zM20 4h-6"/><path d="M14 7a3 3 0 0 1 3-3h3v14h-6"/>'),
    shop: S('<rect x="3" y="11" width="18" height="9" rx="2"/><path d="M6 11V6h9v5M15 7h3l1 4M7 15h2M11 15h2M15 15h2"/>'),
    coin: S('<circle cx="12" cy="12" r="9"/><path d="M15 9.5c-.5-1-1.6-1.5-3-1.5-1.7 0-3 .8-3 2s1.3 1.7 3 2 3 .8 3 2-1.3 2-3 2c-1.4 0-2.5-.5-3-1.5M12 6v2M12 16v2"/>'),
    gear: S('<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>'),
    tag: S('<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.4"/>'),
    mail: S('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>'),
    people: S('<circle cx="9" cy="8" r="3.2"/><circle cx="17" cy="9.5" r="2.5"/><path d="M3.5 19c0-3.2 2.5-5.5 5.5-5.5s5.5 2.3 5.5 5.5M14.5 14.2c.8-.5 1.7-.7 2.5-.7 2.5 0 4 1.8 4 4.5"/>'),
    home: S('<path d="M4 11 12 4l8 7v8.5a1 1 0 0 1-1 1h-4.5V15h-5v5.5H5a1 1 0 0 1-1-1z"/>'),
    help: S('<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6M12 17h.01"/>'),
    star: S('<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>'),
    shield: S('<path d="M12 3 4 6v6c0 4.5 3.4 8 8 9 4.6-1 8-4.5 8-9V6z"/>'),
    doc: S('<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/>'),
    lock: S('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'),
    signin: S('<path d="M10 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4"/><path d="M14 17l5-5-5-5M19 12H9"/>'),
    globe: S('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.8 3.8 5.8 3.8 9s-1.2 6.2-3.8 9c-2.6-2.8-3.8-5.8-3.8-9S9.4 5.8 12 3z"/>'),
  };
  const RULES = [
    [/^demo$/, 'globe'], [/calculator/, 'coin'], [/deposit-policy/, 'doc'], [/#piper/, 'chat'], [/^help$/, 'help'], [/find-orders/, 'cake'], [/^story$/, 'star'],
    [/#today\b/, 'sun'], [/#new-order/, 'plus'], [/#orders|^orders$/i, 'list'], [/#calendar|calendar/i, 'cal'], [/#customers/, 'user'],
    [/#requests|requests?$/i, 'inbox'], [/#messages/, 'chat'], [/#reqform|order form/i, 'form'], [/studio\.html|^studio$/i, 'cube'],
    [/#website/, 'globe'], [/portfolio/i, 'pic'], [/#bake|#kitchen/, 'whisk'], [/#items|menu box/i, 'cake'], [/#recipes/, 'book'], [/#counter|storefront/i, 'shop'],
    [/#money/, 'coin'], [/#lists/, 'list'], [/#preferences|#events/, 'gear'], [/#events/, 'tag'], [/#emails/, 'mail'],
    [/^account\b|account\.html|my account|sign in/i, 'signin'], [/community/i, 'people'], [/#help/, 'help'], [/#tools/, 'whisk'],
    [/how-it-works/, 'help'], [/launch-list|waitlist|beta/i, 'star'], [/contact/i, 'mail'], [/privacy/i, 'shield'], [/terms/i, 'doc'],
    [/pricing/i, 'tag'], [/queue|board|admin/i, 'list'], [/index\.html$|^index$|^\/?$|home/i, 'home'],
  ];
  const pick = a => {
    const h = (a.getAttribute('href') || '').replace(/^\//, '').replace(/\.html(?=[?#]|$)/, ''), t = a.textContent.trim();
    if (/#events/.test(h)) return IC.tag;
    for (const [re, k] of RULES) if (re.test(h) || re.test(t)) return IC[k];
    return a.closest('.dcb-privm') ? IC.lock : IC.doc;
  };
  // Signed-out menus get the same sections as the app.
  const GROUPS = [['Explore', /^(index(\.html)?)?$|everything|how-it-works|#piper|studio|pricing|portfolio/], ['Free Tools', /calculator|how-to-price|deposit-policy/], ['Community', /community|story/], ['Your Account', /#orders|#calendar|account|launch-list|beta|find-orders/], ['Help', /contact|privacy|terms|help|guides|status/]];
  // Every public page, so the menu is the same on every page (owner, Dec 14: the menu didn't list all the pages). Pages a page already lists keep its own wording.
  const PUBLIC = [['index.html', 'Home'], ['index.html#everything', 'Everything It Does'], ['index.html#how-it-works', 'How It Works'], ['studio.html', 'Studio'], ['pricing.html', 'Pricing'], ['site-templates.html', 'Website Templates'],
    ['cake-pricing-calculator.html', 'Cake Pricing Calculator'], ['cake-deposit-policy.html', 'Cake Deposit Policies'],
    ['community.html', 'Community'], ['story.html', 'Share Your Story'],
    ['account.html', 'Sign In'], ['beta', 'Start Free Trial'], ['beta-board.html', 'Give Feedback'], ['find-orders.html', 'Find My Cake Orders'], ['index.html#launch-list', 'Get Email News'],
    ['help.html', 'Help'], ['contact.html', 'Contact'], ['status.html', 'Status'], ['privacy.html', 'Privacy'], ['terms.html', 'Terms']];
  const norm = h => { h = String(h || '').replace(/^https?:\/\/[^/]+/, '').replace(/^\//, '').replace(/^beta\.html/, 'beta').replace(/\?.*?(#|$)/, '$1'); if (/^#/.test(h)) h = 'index.html' + h; if (h === '' ) return 'index.html'; if (/^#/.test(h)) return 'index.html' + h; if (!/\.html(?=#|$)/.test(h) && !/^beta(#|$)/.test(h) && /^[a-z0-9-]+(#|$)/.test(h)) h = h.replace(/^([a-z0-9-]+)/, '$1.html'); return h; };
  const group = p => {
    if (p.dataset.app === '1' || p.dataset.grp === '1' || p.querySelector('.mp-sec')) return;
    const links = [...p.children].filter(a => a.tagName === 'A' && !a.matches('.mpbeta,.dcb-out,.dcb-fbk'));
    if (links.length < 3) return;
    const have = new Set(links.map(a => norm(a.getAttribute('href')))), onHome = /^\/(index\.html)?$/.test(location.pathname);
    const extra = PUBLIC.filter(([h]) => !have.has(h) && !(h === 'beta' && p.querySelector('.mpbeta'))).map(([h, t]) => { const a = document.createElement('a'); a.href = onHome && h.startsWith('index.html#') ? h.slice(10) : dcbClean(h); a.textContent = t; return a; });
    const all = links.concat(extra), used = new Set(), frag = document.createDocumentFragment();
    GROUPS.forEach(([name, re]) => {
      const rank = a => { const i = PUBLIC.findIndex(([h]) => h === norm(a.getAttribute('href'))); return i < 0 ? 99 : i; };
      const mine = all.filter(a => !used.has(a) && re.test((a.getAttribute('href') || '').replace(/^\//, ''))).sort((x, y) => rank(x) - rank(y));
      if (!mine.length) return;
      const s = document.createElement('div'); s.className = 'mp-sec dcb-ms'; s.textContent = name; frag.appendChild(s);
      mine.forEach(a => { used.add(a); frag.appendChild(a); });
    });
    const rest = all.filter(a => !used.has(a));
    if (rest.length) { const s = document.createElement('div'); s.className = 'mp-sec dcb-ms'; s.textContent = 'More'; frag.appendChild(s); rest.forEach(a => frag.appendChild(a)); }
    const before = p.querySelector('.dcb-privm, .dcb-out');
    p.insertBefore(frag, before);
    p.dataset.grp = '1';
  };
  const search = p => {
    if (p.querySelector('.dcb-msearch')) return;
    const w = document.createElement('label'); w.className = 'dcb-msearch';
    w.innerHTML = S('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>') + '<input type="search" placeholder="Search" aria-label="Search the menu" autocomplete="off">';
    p.prepend(w);
    const inp = w.querySelector('input');
    inp.addEventListener('input', () => {
      const q = inp.value.trim().toLowerCase();
      let sec = null, any = false; const secs = [];
      let named = false;
      [...p.querySelectorAll('a, .mp-sec, .dcb-privm small')].forEach(el => {
        if (el.closest('.dcb-mnone')) return;
        if (el.matches('.mp-sec, .dcb-privm small')) { sec = { el, n: 0 }; secs.push(sec); return; }
        if (el.matches('.dcb-out')) return;
        const byName = !q || el.textContent.toLowerCase().includes(q), hit = byName || (q.length > 2 && (el.dataset.k || '').includes(q));
        el.toggleAttribute('data-mhide', !hit); if (hit && sec) sec.n++; if (hit) any = true; if (byName) named = true;
      });
      secs.forEach(s => { s.el.toggleAttribute('data-mhide', !!q && !s.n); });
      let e = p.querySelector('.dcb-mnone'); if (!e) { e = document.createElement('div'); e.className = 'dcb-mnone'; w.after(e); }
      // Marketing menu (card f2904fd9): a search the menu can't answer gets a next step, Help's answers and Ask Piper.
      if (p.closest('[data-mkt]') && q) {
        e.innerHTML = '<span>Not in the menu.</span><a class="dcb-mgo" href="/help?q=' + encodeURIComponent(inp.value.trim()) + '">' + IC.help + 'Search Help for “' + inp.value.trim().replace(/[&<>"]/g, '') + '”</a>' + (window.PiperHelp ? '<a class="dcb-mgo" href="#" data-mpiper>' + IC.chat + 'Ask Piper</a>' : '');
        const pp = e.querySelector('[data-mpiper]'); if (pp) pp.onclick = ev => { ev.preventDefault(); ev.stopPropagation(); const d = p.closest('details'); if (d) d.open = false; window.PiperHelp.open(inp.value.trim()); };
        e.hidden = named;
      } else { e.textContent = 'Nothing Matches'; e.hidden = any; }
    });
    inp.addEventListener('keydown', ev => { if (ev.key === 'Enter') { const a = [...p.querySelectorAll('a')].find(x => !x.hasAttribute('data-mhide') && !x.matches('.dcb-out') && !x.closest('[hidden]')); if (a) a.click(); } });
  };
  const deco = () => {
    document.querySelectorAll('.menu-panel, .dcb-menu-panel').forEach(p => {
      group(p);
      p.querySelectorAll('a').forEach(a => { if (a.querySelector('svg') || a.matches('.mpbeta') || p.dataset.who) return; a.insertAdjacentHTML('afterbegin', pick(a)); });
      search(p);
      p.classList.add('dcb-mx');
    });
    if (!document.getElementById('dcb-mx-css')) {
      const c = document.createElement('style'); c.id = 'dcb-mx-css';
      c.textContent = `.dcb-mx{min-width:250px}
.dcb-mx a{display:flex!important;align-items:center;gap:12px}
.dcb-mx a>svg{width:19px;height:19px;flex:none;color:#b0457f}
.dcb-mx a[aria-current=page]>svg,.dcb-mx a:hover>svg{color:inherit}
.dcb-mx .mp-sec,.dcb-mx .dcb-ms{display:block;text-transform:uppercase;letter-spacing:.06em;font-size:12px;font-weight:600;color:#7a5a70;margin:12px 12px 4px;padding:0}
.dcb-mx .dcb-msearch+.mp-sec,.dcb-mx .dcb-msearch+.dcb-mnone+.mp-sec,.dcb-mx .mpbeta+.mp-sec{margin-top:8px}
.dcb-msearch{display:flex;align-items:center;gap:8px;margin:2px 2px 6px;padding:0 12px;border:1px solid #eed3e3;border-radius:8px;background:#fff;color:#8a6a80;cursor:text}
.dcb-msearch svg{width:16px;height:16px;flex:none}
.dcb-msearch input{flex:1;min-width:0;border:0!important;outline:0;background:none!important;box-shadow:none!important;padding:9px 0!important;font:inherit;font-size:16px;color:#3a1030}
.dcb-msearch:focus-within{border-color:#c12c7e;box-shadow:0 0 0 3px #c12c7e22}
.dcb-mnone{padding:10px 12px;color:#8a6a80;font-size:14px}
.dcb-mnone[hidden]{display:none}
.dcb-mnone{display:flex;flex-direction:column;gap:2px}.dcb-mnone>span{padding:0 0 4px}.dcb-mx .dcb-mnone a.dcb-mgo{padding:9px 12px;border-radius:9px;color:var(--rose-ink,#9a1b5f);font-weight:500;text-decoration:none;background:#fff7fb;border:1px solid #f3d6e5}
.dcb-mx [data-mhide],.dcb-mx .mpbeta[data-mhide]{display:none!important}
@media(max-width:900px){
details.menu[open]::before{content:"";position:fixed;inset:0;z-index:89;background:#2a0f2447;animation:dcb-scrim .2s ease-out}
details.menu .menu-panel.dcb-mx{position:fixed!important;top:0!important;bottom:0!important;right:0!important;left:auto!important;width:min(300px,84vw)!important;max-height:none!important;height:100%!important;padding:18px 12px calc(24px + env(safe-area-inset-bottom))!important;border:0!important;border-left:1px solid #eed3e3!important;border-radius:18px 0 0 18px!important;box-shadow:0 10px 40px #4b103d33!important;z-index:90!important;animation:dcb-drawer .26s cubic-bezier(.2,0,0,1)!important}
details.menu .menu-panel.dcb-mx a{min-height:44px;font-size:15px}
}
@keyframes dcb-drawer{from{transform:translateX(105%)}to{transform:none}}
@keyframes dcb-scrim{from{opacity:0}to{opacity:1}}
@media(prefers-reduced-motion:reduce){details.menu .menu-panel.dcb-mx,details.menu[open]::before{animation:none!important}}`;
      document.head.appendChild(c);
    }
  };
  const run = () => setTimeout(deco, 0);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
  document.addEventListener('toggle', e => { if (e.target.matches && e.target.matches('details')) { deco(); if (e.target.open) { const i = e.target.querySelector('.dcb-msearch input'); if (i && i.value) { i.value = ''; i.dispatchEvent(new Event('input')); } } } }, true);
  window.addEventListener('dcb-auth', run);
  window.addEventListener('dcb-menu', run);
  setTimeout(deco, 1700);
  // Phone drawer: tapping the dimmed area closes it, and the page behind doesn't scroll.
  document.addEventListener('click', e => { const d = e.target.closest && e.target.closest('details.menu[open]'); if (d && e.target === d) d.open = false; }, true);
  document.addEventListener('toggle', e => { if (e.target.matches && e.target.matches('details.menu')) document.documentElement.style.overflow = e.target.open && innerWidth <= 900 ? 'hidden' : ''; }, true);
})();
// Ask Piper, the site's AI helper: on our own pages only, never on pages an artist's customers see (quotes, requests, portal, reviews, links).
(function () {
  const p = location.pathname.replace(/\.html$/, '').replace(/\/$/, '') || '/index';
  const OURS = ['/index', '/help', '/guides', '/contact', '/beta', '/free-trial', '/beta-board', '/pricing', '/account', '/studio', '/shop', '/community', '/story', '/status', '/coming-soon', '/cake-pricing-calculator', '/cake-deposit-policy', '/privacy', '/terms'];
  // Every marketing page (header marked data-mkt by tools/site-chrome.py) gets Ask Piper too, so the top bar is the same everywhere (card f2904fd9).
  if ((!OURS.includes(p) && !document.querySelector('header.site-head[data-mkt]')) || window.PiperHelp) return;
  if (/[?&](embed|kiosk)=/.test(location.search)) return;
  if (window.DCS_GUEST) return; // the Studio, opened by an artist's customer: a review link, a quote, an order form
  const s = document.createElement('script'); s.src = '/assets/piper-help.js?v=189'; s.defer = true; document.head.appendChild(s);
  if (p !== '/shop' && p !== '/studio') { const i = document.createElement('script'); i.src = '/assets/dcb-ideas.js?v=5'; i.defer = true; document.head.appendChild(i); }
})();
;(function(){if(document.querySelector('script[src*="dcb-scrollhint"]'))return;const s=document.createElement('script');s.src='/assets/dcb-scrollhint.js?v=3';s.defer=true;document.head.appendChild(s)})();

// A way back (owner, Dec 16): pages opened from a link on an order form say Back to the Order Form, and a signed-in artist looking at an order form gets Back to Orders.
;(function () {
  const q = new URLSearchParams(location.search), from = q.get('from') || '', page = location.pathname.replace(/\.html$/, '').split('/').pop();
  let href = '', label = '';
  if (page === 'request') {
    if (q.get('embed') === '1' || q.get('kiosk') === '1' || q.get('preview') === '1' || window.top !== window || q.get('shop') === 'demo') return;
    let on = false; try { const s = JSON.parse(localStorage.getItem('sb-gcorvodfcxhumesttwvj-auth-token')); on = !!(s && s.access_token && /(?:^|; )dcb_(?:team|beta)_ui=/.test(document.cookie)); } catch (e) {}
    if (!on) return; href = '/shop.html#reqform'; label = 'Back to Orders';
  } else if (/^[a-z0-9-]{1,60}(\/[a-z0-9-]{1,30})?$/.test(from) && /^(|index|privacy|terms)$/.test(page)) { href = '/o/' + from; label = 'Back to the Order Form'; }
  if (!href) return;
  const add = () => {
    const d = document.createElement('div'); d.className = 'dcb-backbar';
    d.innerHTML = '<style>.dcb-backbar{background:#fffaf5;border-bottom:1px solid #eed3e3;padding:6px 12px}.dcb-backbar a{display:inline-flex;align-items:center;gap:6px;min-height:32px;color:#9a1b5f;font:600 14px/1.2 Inter,system-ui,sans-serif;text-decoration:none}.dcb-backbar a:hover{text-decoration:underline}@media print{.dcb-backbar{display:none}}</style><a href="' + href + '"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>' + label + '</a>';
    document.body.prepend(d);
  };
  if (document.body) add(); else document.addEventListener('DOMContentLoaded', add);
})();
;(function(){const s=document.createElement('script');s.src='/assets/dcb-mascot.js?v=2';s.defer=true;document.head.appendChild(s)})();

// Phone top bar on the public and account pages (owner, Dec 28): only the cake, the name and one Menu / Close button.
// The menu is the home page's plain list (owner, Dec 28), with Notifications, Sign Out and Ask Piper inside. Computers are unchanged.
// The list here and the one in index.html must stay the same.
// Only header.site-head[data-mkt]: bakers' websites and customer pages never have it.
(() => {
  const head = document.querySelector('header.site-head[data-mkt]'), menu = head && head.querySelector('details.menu');
  if (!menu) return;
  const sum = menu.querySelector('summary'), panel = menu.querySelector('.menu-panel');
  if (!sum || !panel) return;
  const H = 'html:not(#_):not(#_) .site-head[data-mkt]', st = document.createElement('style');
  st.id = 'dcb-phonebar';
  st.textContent = `.dcb-mw,.dcb-plain{display:none}
@media (max-width:860px){
${H}{-webkit-backdrop-filter:none!important;backdrop-filter:none!important}
${H}:has(details.menu[open]){z-index:10000!important}
${H} .head-in{box-sizing:border-box!important;height:auto!important;min-height:62px!important;width:calc(100% - 16px)!important;padding:8px 10px 8px 12px!important;gap:10px!important}
${H} :is(.site-nav,.dcb-bell,.pph-btn,.dcbnav-btn,.brand .tag){display:none!important}
${H} .brand{position:relative;z-index:2;flex:1 1 0!important;min-width:0!important;overflow:visible!important;white-space:normal!important;gap:8px!important;font-size:18px!important}
${H} .brand img{flex:none;width:40px!important;height:40px!important}
${H} .brand .bt{min-width:0;overflow:visible!important}
${H} .brand .bn{display:block;white-space:normal!important;font-size:18px!important;line-height:1.15!important}
${H} details.menu{display:block!important;flex:none;margin:0 0 0 auto!important;position:static!important}
${H} details.menu>summary{position:relative;z-index:2;display:flex!important;align-items:center;justify-content:center;width:auto!important;min-width:76px!important;height:auto!important;min-height:44px!important;padding:6px 14px!important;box-sizing:border-box;border:1px solid #d5cee0!important;border-radius:10px!important;background:#fff!important;color:#221d29!important;font:600 16px/1.2 "Source Sans 3",Inter,system-ui,sans-serif!important;cursor:pointer}
${H} details.menu>summary svg{display:none!important}
${H} .dcb-mw{display:inline}
${H} details.menu>summary.dcb-new::after{content:"";position:absolute;top:-4px;right:-4px;width:11px;height:11px;border-radius:50%;background:#c12c7e;box-shadow:0 0 0 2px #fff}
${H} details.menu[open]::before{z-index:-2!important}
${H} details.menu .menu-panel{position:absolute!important;z-index:3!important;top:calc(100% + 8px)!important;left:0!important;right:0!important;bottom:auto!important;width:auto!important;min-width:0!important;height:auto!important;max-height:calc(100vh - 96px)!important;max-height:calc(100dvh - 96px)!important;overflow-y:auto!important;box-sizing:border-box;padding:12px 10px 16px!important;border:1px solid #e9e5ee!important;border-radius:18px!important;background:#fff!important;animation:none!important;transform:none!important}
${H} details.menu[open]::before{display:none!important}
${H} .menu-panel{padding:8px 14px 14px!important}
${H} .menu-panel>:not(.dcb-plain):not(.dcb-privm){display:none!important}
${H} .menu-panel .dcb-plain{display:flex!important;flex-direction:column;flex:none}
${H} .menu-panel .dcb-plain a{display:flex!important;align-items:center;justify-content:flex-start!important;flex:none;min-height:46px!important;margin:0!important;padding:4px 0!important;border:0!important;border-bottom:1px solid #f0edf4!important;border-radius:0!important;background:none!important;box-shadow:none!important;color:#221d29!important;font:400 17px/1.3 "Source Sans 3",Inter,system-ui,sans-serif!important;text-transform:none!important;letter-spacing:0!important;overflow-wrap:anywhere}
${H} .menu-panel .dcb-plain a:last-child{border-bottom:0!important}
${H} .menu-panel .dcb-plain a[data-row=piper]{color:#5f3fa6!important;font-weight:600!important}
}`;
  document.head.appendChild(st);

  const word = document.createElement('span'); word.className = 'dcb-mw'; word.textContent = 'Menu'; sum.appendChild(word);
  const bellCount = () => head.querySelector('.dcb-bell .n:not([hidden])');
  const dot = () => sum.classList.toggle('dcb-new', !!bellCount() && !menu.open);
  const signedIn = () => { try { return !!JSON.parse(localStorage.getItem('sb-gcorvodfcxhumesttwvj-auth-token')).access_token; } catch (e) { return false; } };
  const LIST = [['/', 'Home'], ['/#how-it-works', 'How It Works'], ['/pricing', 'Pricing'], ['/cake-pricing-calculator', 'Calculator'], ['/demo', 'Demo Website'], ['/help', 'Help'], ['/contact', 'Contact'], ['/community', 'Community']];
  const row = (box, key, text, href, run) => {
    const a = document.createElement('a'); a.href = href; a.dataset.row = key; a.textContent = text;
    if (run) a.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); menu.open = false; setTimeout(run, 0); });
    box.appendChild(a); return a;
  };
  const fill = () => {
    if (!matchMedia('(max-width:860px)').matches) return;
    let box = panel.querySelector('.dcb-plain');
    if (!box) { box = document.createElement('div'); box.className = 'dcb-plain'; panel.prepend(box); }
    const on = signedIn(), bell = on && head.querySelector('.dcb-bell>button'), n = bell ? bellCount() : null, piper = !!window.PiperHelp;
    const state = [on, !!bell, n && n.textContent, piper].join();
    if (box.dataset.state === state) return;
    box.dataset.state = state; box.textContent = '';
    LIST.forEach(([h, t]) => row(box, t, t, h));
    row(box, 'account', on ? 'My Account' : 'Sign In', '/account');
    row(box, 'trial', on ? 'Baker Workspace' : 'Start Free Trial', on ? '/shop#today' : '/beta#apply');
    if (bell) row(box, 'bell', n ? `Notifications (${n.textContent})` : 'Notifications', '#', () => bell.click());
    if (on) row(box, 'signout', 'Sign Out', '/account').setAttribute('data-signout', '');
    if (piper) row(box, 'piper', 'Ask Piper, Our AI Helper', '#', () => window.PiperHelp.open());
  };
  menu.addEventListener('toggle', () => {
    word.textContent = menu.open ? 'Close' : 'Menu';
    sum.setAttribute('aria-label', menu.open ? 'Close' : 'Menu');
    panel.style.removeProperty('max-height');
    if (menu.open) { fill(); setTimeout(fill, 60); if (matchMedia('(max-width:860px)').matches) panel.style.setProperty('max-height', Math.max(220, innerHeight - panel.getBoundingClientRect().top - 10) + 'px', 'important'); }
    dot();
  });
  new MutationObserver(dot).observe(head, { subtree: true, childList: true, attributes: true, attributeFilter: ['hidden'] });
})();

// Phone menu on our own pages: one dim layer over the whole page, so no words show around or under the open menu (owner, Dec 29).
// It lives in <body>, not in the header: a header with a blur or glass effect traps anything pinned inside it.
(() => {
  if (!document.querySelector('header.site-head[data-mkt], .bar>header')) return;
  const st = document.createElement('style');
  st.textContent = `.dcb-dim{display:none}
@media(max-width:860px){.dcb-dim.on{display:block;position:fixed;inset:0;z-index:99;background:rgba(34,29,41,.72);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px)}}`;
  document.head.appendChild(st);
  const dim = document.createElement('div'); dim.className = 'dcb-dim'; dim.setAttribute('aria-hidden', 'true');
  const menu = () => document.querySelector('header.site-head[data-mkt] details.menu, .bar>header details');
  dim.addEventListener('click', () => { const m = menu(); if (m) m.open = false; });
  const add = () => { document.body.appendChild(dim); paint(); }, paint = () => { const m = menu(); dim.classList.toggle('on', !!(m && m.open)); };
  document.addEventListener('toggle', e => { if (e.target === menu()) paint(); }, true);
  if (document.body) add(); else document.addEventListener('DOMContentLoaded', add);
})();
