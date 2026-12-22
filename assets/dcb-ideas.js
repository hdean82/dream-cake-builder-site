/* Help Shape Dream Cake Builder (owner, Dec 17): a welcome pop-up on the home page asking cake artists for their ideas, and a
   Share an Idea form anyone can use from the footer of every public page. Signed-in artists get the fuller Give Feedback form instead. */
(() => {
  if (window.DCBIdeas || window.top !== window) return;
  const KEY = 'dcb-shape', DAYS = 30, FN = 'https://gcorvodfcxhumesttwvj.supabase.co/functions/v1/contact-message';
  const home = /^\/(index(\.html)?)?$/.test(location.pathname);
  const get = k => { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }, put = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
  const CSS = `.dsh{position:fixed;inset:0;z-index:9992;display:flex;align-items:center;justify-content:center;padding:14px;background:#2b142452;opacity:0;transition:opacity .18s}.dsh.on{opacity:1}
.dsh-c{position:relative;width:min(440px,100%);max-height:calc(100dvh - 28px);overflow:auto;background:#fff;color:#4b103d;border:1px solid #f1dbe7;border-radius:16px;padding:20px;font:15px/1.5 Inter,system-ui,sans-serif;box-shadow:0 18px 50px -18px #4b103d88}
.dsh-c h2{font:600 24px/1.15 Fraunces,Georgia,serif;margin:0 0 8px;padding-right:34px}.dsh-c p{margin:0 0 12px;color:#79536e}.dsh-c .hi{display:flex;gap:14px;align-items:center;margin-bottom:4px}.dsh-c .hi h2{margin:0;padding-right:30px}
.dsh-m{width:84px;height:84px;flex:none;animation:dshbob 2.6s ease-in-out infinite;transform-origin:50% 100%}@keyframes dshbob{0%,100%{transform:rotate(-3deg)}50%{transform:translateY(-6px) rotate(3deg)}}
.dsh-x{position:absolute;right:10px;top:10px;width:40px;height:40px;border:0;background:none;font-size:18px;color:#79536e;cursor:pointer}
.dsh-b{display:grid;gap:8px}.dsh-c .b{font:600 15px Inter,system-ui,sans-serif;min-height:46px;border-radius:10px;border:1px solid #eed3e3;background:#fff;color:#4b103d;cursor:pointer;padding:0 14px}.dsh-c .b.p{background:#c12c7e;border-color:#c12c7e;color:#fff}.dsh-c a.b{display:flex;align-items:center;justify-content:center;text-decoration:none}.dsh-c .b.q{border:0;min-height:40px;color:#79536e;font-weight:500}
.dsh-k{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-bottom:12px}.dsh-k button{font:600 13.5px Inter,system-ui,sans-serif;min-height:42px;border:1px solid #eed3e3;border-radius:10px;background:#fff;color:#4b103d;cursor:pointer;padding:4px 6px}.dsh-k button[aria-pressed=true]{border-color:#c12c7e;box-shadow:inset 0 0 0 1px #c12c7e;background:#fff6fa}
.dsh-c label{display:block;font-weight:600;font-size:13.5px;margin:0 0 10px}.dsh-c input,.dsh-c textarea{display:block;width:100%;box-sizing:border-box;margin-top:4px;font:400 16px Inter,system-ui,sans-serif;color:#4b103d;padding:10px 12px;border:1px solid #e3c3d4;border-radius:10px;background:#fff}.dsh-c textarea{min-height:104px;resize:vertical}
.dsh-2{display:grid;grid-template-columns:1fr 1fr;gap:10px}.dsh-t{position:absolute!important;left:-9999px}.dsh-s{min-height:1.4em;margin:0 0 8px!important;font-size:14px;color:#a3324f!important}.dsh-s.ok{color:#22703c!important}
@media (prefers-reduced-motion:reduce){.dsh-m{animation-duration:5s}}@media print{.dsh{display:none}}`;
  let st, box, back;
  function show(html, label) {
    if (!st) { st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st); }
    if (box) box.remove(); else back = document.activeElement;
    box = document.createElement('div'); box.className = 'dsh'; box.innerHTML = `<div class="dsh-c" role="dialog" aria-modal="true" aria-label="${label}"><button type="button" class="dsh-x" data-x aria-label="Close">✕</button>${html}</div>`;
    document.body.appendChild(box); const b = box; requestAnimationFrame(() => b.classList.add('on'));
    box.addEventListener('click', e => { if (e.target === box || e.target.closest('[data-x]')) close(); });
    const f = box.querySelector('[data-first]'); if (f) f.focus({ preventScroll: true }); return box;
  }
  function close() { if (!box) return; box.remove(); box = null; if (back && back.focus) back.focus({ preventScroll: true }); }
  document.addEventListener('keydown', e => { if (!box) return; if (e.key === 'Escape') close(); if (e.key === 'Tab') { const L = [...box.querySelectorAll('button,input:not([tabindex="-1"]),textarea')]; if (!L.length) return; const a = L[0], z = L[L.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } } });
  const session = () => { try { const s = JSON.parse(localStorage.getItem('sb-gcorvodfcxhumesttwvj-auth-token')); return s && s.user ? s.user : null; } catch (e) { return null; } };
  const guard = () => window.DCBGuard ? Promise.resolve() : new Promise(ok => { const s = document.createElement('script'); s.src = '/assets/dcb-guard.js?v=3'; s.onload = s.onerror = () => ok(); document.head.appendChild(s); });
  const KINDS = { idea: ['An Idea', 'An idea or request', 'What would make this better for you?', "e.g. I'd love a way to…"], bug: ['Not Working', "Something isn't working", 'What happened?', 'What were you trying to do, and what did you see?'], love: ['I Love This', 'Something else', 'What do you love?', 'Tell us what to keep just the way it is'] };
  async function open(kind) {
    kind = KINDS[kind] ? kind : 'idea';
    if (document.getElementById('cForm')) { close(); const f = document.getElementById('cForm'); f.scrollIntoView({ behavior: 'smooth' }); if (f.topic) f.topic.value = KINDS[kind][1]; return; }
    try { if (window.DCBBeta && await window.DCBBeta.tester()) { close(); window.DCBBeta.open({ kind: kind === 'love' ? 'works' : kind }); return; } } catch (e) {}
    const u = session(), nm = String(u && u.user_metadata && (u.user_metadata.name || u.user_metadata.full_name) || '').trim().split(/\s+/), esc = t => String(t || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const d = show(`<h2>Share an Idea</h2><p>Ideas, bugs, little annoyances. A real person reads every one.</p><form novalidate><div class="dsh-k" role="group" aria-label="What is it?">${Object.entries(KINDS).map(([k, v]) => `<button type="button" data-k="${k}" aria-pressed="${k === kind}">${v[0]}</button>`).join('')}</div>
<label><span data-q></span><textarea name="message" maxlength="3800" data-first></textarea></label><div class="dsh-2"><label>First Name<input name="first" autocomplete="given-name" maxlength="50" value="${esc(nm[0])}"></label><label>Last Name<input name="last" autocomplete="family-name" maxlength="50" value="${esc(nm.slice(1).join(' '))}"></label></div>
<label>Your Email<input name="email" type="email" autocomplete="email" maxlength="254" value="${esc(u && u.email)}"></label><label class="dsh-t" aria-hidden="true">Website<input name="website" tabindex="-1" autocomplete="off"></label><div id="cfContact"></div><p class="dsh-s" role="status" aria-live="polite"></p><div class="dsh-b"><button class="b p" type="submit">Send It</button></div></form>`, 'Share an idea');
    const f = d.querySelector('form'), s = d.querySelector('.dsh-s'), go = f.querySelector('.p');
    const lab = () => { d.querySelector('[data-q]').textContent = KINDS[kind][2]; f.message.placeholder = KINDS[kind][3]; }; lab();
    d.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { kind = b.dataset.k; d.querySelectorAll('[data-k]').forEach(x => x.setAttribute('aria-pressed', String(x === b))); lab(); });
    guard().then(() => { if (window.DCBGuard && document.getElementById('cfContact')) window.DCBGuard.mount(document.getElementById('cfContact'), 'contact'); });
    f.onsubmit = async e => {
      e.preventDefault(); const v = n => f[n].value.trim(), bad = (n, t) => { s.className = 'dsh-s'; s.textContent = t; f[n].focus(); };
      if (v('message').length < 5) return bad('message', 'Tell us a little more.'); if (!v('first')) return bad('first', 'Add your first name.'); if (!v('last')) return bad('last', 'Add your last name.'); if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v('email'))) return bad('email', 'Check your email address.');
      go.disabled = true; go.textContent = 'Sending…'; s.textContent = '';
      try {
        const pass = window.DCBGuard ? await window.DCBGuard.pass('contact') : null;
        const r = await fetch(FN, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: v('first') + ' ' + v('last'), email: v('email'), topic: KINDS[kind][1], page: home ? 'Home' : 'Somewhere else', message: `[Share an Idea: ${KINDS[kind][0]}] ` + v('message'), website: v('website'), pass }) }), j = await r.json().catch(() => ({}));
        if (!r.ok || !j.ok) throw new Error(j.error || 'That didn\u2019t send. Please try again.');
        put(KEY, 'sent'); show(`<div class="hi"><img class="dsh-m" src="/lilac/assets/favicon.svg" alt=""><h2>Thank You!</h2></div><p>Your note is in. We read every one, and if we have a question we'll email you.</p><div class="dsh-b"><button type="button" class="b p" data-x data-first>Done</button></div>`, 'Thank you');
      } catch (err) { s.textContent = err.message; go.disabled = false; go.textContent = 'Send It'; }
    };
  }
  function welcome() {
    put(KEY, String(Date.now()));
    const d = show(`<div class="hi"><img class="dsh-m" src="/lilac/assets/favicon.svg" alt="The Dream Cake Builder cake mascot"><h2>Cake Artists, Help Us Shape This!</h2></div><p style="margin-top:10px">Dream Cake Builder was made by a cake artist, and it keeps growing with your ideas. What do you love? What's missing? What drives you up the wall? <b>Every opinion matters.</b></p><div class="dsh-b">${session() ? '<button type="button" class="b p" data-go="idea" data-first>Share an Idea</button>' : '<a class="b p" href="/beta#apply" data-first>Start Free Trial</a><button type="button" class="b" data-go="idea">Share an Idea</button>'}<button type="button" class="b" data-go="bug">Something Isn't Working</button><button type="button" class="b q" data-x>Maybe Later</button></div><p style="margin:10px 0 0;font-size:13.5px;text-align:center">Find this any time under Share an Idea at the bottom of the page.</p>`, 'Help shape Dream Cake Builder');
    d.querySelectorAll('[data-go]').forEach(b => b.onclick = () => open(b.dataset.go));
  }
  window.DCBIdeas = { open, welcome };
  document.addEventListener('click', e => { const a = e.target.closest('[data-share-idea]'); if (a) { e.preventDefault(); open('idea'); } });
  const start = () => {
    const nav = document.querySelector('.site-foot nav'); if (nav && !nav.querySelector('[data-share-idea]')) { const a = document.createElement('a'); a.href = '#'; a.setAttribute('role', 'button'); a.setAttribute('data-share-idea', ''); /* opens the idea form here; it no longer looks like a second Contact link (card f2904fd9) */ a.textContent = 'Share an Idea'; nav.prepend(a); }
    const was = get(KEY); if (!home || location.hash || /[?&](embed|kiosk)=/.test(location.search) || was === 'sent' || +was && Date.now() - +was < DAYS * 864e5) return;
    // Wait until they have looked around: halfway down the page or 30 seconds in (sim round, Dec 20: it covered the top on phones).
    let fired = false; const fire = () => { if (fired) return; if (box || document.querySelector('.dcb-bugd,.menu[open]') || [...document.querySelectorAll('[role=dialog][aria-modal=true]')].some(x => x.getClientRects().length && getComputedStyle(x).visibility !== 'hidden')) return; fired = true; removeEventListener('scroll', onScroll); clearTimeout(tm); welcome(); };
    const onScroll = () => { const h = document.documentElement.scrollHeight - innerHeight; if (h > 0 && scrollY / h >= 0.5) fire(); };
    addEventListener('scroll', onScroll, { passive: true }); const tm = setTimeout(fire, 30000);
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
