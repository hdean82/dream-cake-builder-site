/* Dream Cake Studio door (Dec 17, 2026): the old 15-minute preview is gone. The Studio is part of the 14 days free.
   Signed out: asks them to start their 14 days or sign in. Signed in with no plan and no free days left: asks them to pick a plan.
   Orders loads this too: there it asks for the Orders plan or higher, and leaves signing in to the app itself.
   Not limited: active artists, team devices, and the customer review and demo views (view=1, ?review=, or inside a frame),
   and a bakery's customer designing from an order form (attach=1 with the shop): it is not their trial to start. */
(() => {
  const q = new URLSearchParams(location.search);
  if (q.get('view') === '1' || q.has('review') || (q.get('attach') === '1' && q.get('shop') && /^\/studio/.test(location.pathname)) || window.DCS_VIEWER || window.top !== window) return;
  if (/(?:^|; )dcb_team(?:_ui)?=/.test(document.cookie)) return;
  const ORDERS = /^\/(shop|calendar)(\.html)?\/?$/i.test(location.pathname), NEED = ORDERS ? 2 : 1;
  const signedIn = () => { try { const s = JSON.parse(localStorage.getItem('sb-gcorvodfcxhumesttwvj-auth-token') || 'null'); return !!(s && (s.access_token || s.refresh_token)); } catch (e) { return false; } };
  const css = document.createElement('style');
  css.textContent = `.dcb-pvx h2,.dcb-pvx a{text-transform:none}
.dcb-pvx{position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;padding:max(12px,env(safe-area-inset-top)) max(16px,env(safe-area-inset-right)) max(12px,env(safe-area-inset-bottom)) max(16px,env(safe-area-inset-left));background:#2b1424b3;backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px)}
.dcb-pvx .c{position:relative;display:flex;flex-direction:column;max-height:100%;width:min(460px,100%);background:#fff;border-radius:26px;overflow:hidden;box-shadow:0 40px 80px -30px #000;font:15.5px/1.55 Inter,system-ui,sans-serif;color:#4b103d;text-align:center}
.dcb-pvx .sc{overflow:hidden auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;min-height:0}
.dcb-pvx .pvclose{position:absolute;top:8px;right:8px;z-index:2;width:44px;height:44px;padding:0;border:1px solid #eed3e3;border-radius:50%;background:#fff;color:#4b103d;display:grid;place-items:center;cursor:pointer}
.dcb-pvx .top{background:#fbe3ee url(assets/home/mascot-bg.png) center/210px auto repeat;padding:26px 20px 16px}.dcb-pvx .top img{width:92px;height:92px;display:block;margin:0 auto}
.dcb-pvx .bd{padding:18px 24px 24px}.dcb-pvx h2{font:600 26px/1.15 Fraunces,Georgia,serif;margin:0 0 8px}.dcb-pvx p{margin:0 0 6px;color:#79536e}
.dcb-pvx .acts{display:flex;flex-direction:column;gap:8px;margin-top:16px}
.dcb-pvx .acts a{display:flex;align-items:center;justify-content:center;min-height:48px;border-radius:12px;text-decoration:none;font-weight:600;border:1px solid #eed3e3;color:#4b103d}
.dcb-pvx .acts a.p{background:#6d4bb5;border-color:#6d4bb5;color:#fff}.dcb-pvx .wait{margin:12px 0 0;padding:10px 12px;border:1px solid #f0c9da;border-radius:12px;background:#fff3f8;color:#4b103d;font-weight:600}.dcb-pvx .small{font-size:13.5px;margin-top:10px}.dcb-pvx .small a{color:#9a1b5f}
/* short phones: a smaller picture and less air, so every button shows */
@media(max-height:680px){.dcb-pvx .top{padding:12px 20px 8px}.dcb-pvx .top img{width:60px;height:60px}.dcb-pvx .bd{padding:14px 20px 16px}.dcb-pvx h2{font-size:23px}.dcb-pvx p{line-height:1.4}.dcb-pvx .acts{margin-top:12px}}
/* a phone held sideways: no picture, buttons side by side */
@media(orientation:landscape) and (max-height:560px){.dcb-pvx .c{width:min(640px,100%)}.dcb-pvx .top{display:none}.dcb-pvx .bd{padding:16px 18px}.dcb-pvx h2{padding:0 44px}.dcb-pvx .acts{flex-direction:row}.dcb-pvx .acts a{flex:1 1 0;min-width:0;padding:4px 8px;line-height:1.2}}`;
  document.head.appendChild(css);
  const back = encodeURIComponent('/studio' + location.search);
  const SAY = {
    look: ['Start Free Trial to Keep Designing', 'Looking around and your first few changes are free. To keep changing the cake, save it or send it to a customer, start your free trial. It’s 14 days, no card needed.', `<a class="p" href="/free-trial">★ Start Free Trial</a><a href="account.html?next=${back}">Sign In</a><a href="#" data-keep>Keep Looking</a>`],
    out: ['Try Everything Free for 14 Days', 'The Studio is included, along with Orders, your website and Piper. No card needed.', `<a class="p" href="/free-trial">★ Start Free Trial</a><a href="account.html?next=${back}">Sign In</a>`],
    orders: ['This Comes With the Basic Plan', 'Move up any time to add quotes, invoices, your calendar and your order form. Anything you saved here is still safe.', '<a class="p" href="pricing.html">See Plans</a><a href="/my-data">View and Download My Data</a><a href="account.html">My Account</a>'],
    none: ['Try Everything Free for 14 Days', 'Your account doesn’t have a plan yet. Start your free trial, 14 days with no card needed.', '<a class="p" href="/free-trial">★ Start Free Trial</a><a href="pricing.html">See Plans</a><a href="/my-data">View and Download My Data</a>'],
    ended: ['Orders and the Studio Are Paused', 'Your free trial or plan has ended. You can still see and download your orders, recipes and tax records. Pick a plan and everything comes right back.', '<a class="p" href="pricing.html">See Plans</a><a href="/my-data">View and Download My Data</a><a href="contact.html">Contact Us</a>']
  };
  // What they tapped decides the first line, so Save talks about saving (Dec 22 beta test).
  const WHY = { save: ['Start Free Trial to Save Cakes', 'Looking around is free. Saving cakes to your Cake Box comes with your free trial, along with more changes and sending them to customers. It’s 14 days, no card needed.'], send: ['Start Free Trial to Send Cakes', 'Looking around is free. Sending a cake to a customer for a quote or a review comes with your free trial. It’s 14 days, no card needed.'], photo: ['Start Free Trial to Save Pictures', 'Looking around is free. Saving a picture of your cake comes with your free trial. It’s 14 days, no card needed.'], piper: ['Start Free Trial to Use Piper', 'Looking around is free. Piper, our AI helper, builds cakes from photos and answers questions once your free trial starts. It’s 14 days, no card needed.'] };
  const whyOf = t => { const id = (t && t.id) || ''; return id === 'saveBtn' || id === 'designsBtn' ? 'save' : id === 'photoBtn' ? 'photo' : (id === 'aiBtn' || (t && t.closest && t.closest('.pph-btn,[data-bh="aiBtn"]'))) ? 'piper' : /^(sendBtn|proofBtn|reviewBtn|sendShopBtn|sendQuoteAct|shopLink)$/.test(id) ? 'send' : ''; };
  function lock(k, why) {
    if (document.querySelector('.dcb-pvx')) return;
    const x = document.createElement('div'); x.className = 'dcb-pvx';
    if (k === 'look') {
      // Look-around mode: a card that can be closed again, nothing stays frozen.
      x.innerHTML = `<div class="c" role="dialog" aria-modal="true" aria-labelledby="pvT"><button type="button" class="pvclose" data-keep aria-label="Close"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg></button><div class="sc"><div class="top"><img src="lilac/assets/favicon.svg" alt=""></div><div class="bd"><h2 id="pvT">${(WHY[why] || SAY.look)[0]}</h2><p>${(WHY[why] || SAY.look)[1]}</p><div class="acts">${SAY.look[2]}</div></div></div></div>`;
      const close = () => x.remove();
      x.addEventListener('click', e => { if (e.target === x || e.target.closest('[data-keep]')) { e.preventDefault(); close(); } });
      document.addEventListener('keydown', function esc(e) { if (e.key === 'Escape') { close(); document.removeEventListener('keydown', esc); } });
      document.body.appendChild(x); x.querySelector('.acts a').focus({ preventScroll: true }); return;
    }
    x.innerHTML = `<div class="c" role="dialog" aria-modal="true" aria-labelledby="pvT"><div class="sc"><div class="top"><img src="lilac/assets/favicon.svg" alt=""></div><div class="bd"><h2 id="pvT">${SAY[k][0]}</h2><p>${SAY[k][1]}</p><div class="acts">${SAY[k][2]}</div><p class="small"><a href="index.html">Back to Home</a></p></div></div></div>`;
    document.body.appendChild(x);
    const still = () => [...document.body.children].forEach(el => { if (el !== x) el.setAttribute('inert', ''); });
    still(); new MutationObserver(still).observe(document.body, { childList: true });
    x.querySelector('a').focus();
  }
  // Order forms stay open after the free days end, so say when customers are waiting. A failed check just leaves the line out.
  async function waiting() {
    try {
      const s = await DCBAuth.session(); if (!s) return;
      const r = await fetch('https://gcorvodfcxhumesttwvj.supabase.co/rest/v1/shop_requests?select=id&status=eq.new&limit=100', { headers: { apikey: 'sb_publishable_6ruYyVr__8c65Az5WCsiaA_jD9AcOgb', Authorization: 'Bearer ' + s.access_token }, signal: AbortSignal.timeout(12000) });
      const n = r.ok ? (await r.json()).length : 0, at = document.querySelector('.dcb-pvx .acts');
      if (!n || !at) return;
      const p = document.createElement('p'); p.className = 'wait'; p.setAttribute('role', 'status');
      p.textContent = `📥 ${n > 99 ? '99+' : n} new request${n === 1 ? ' is' : 's are'} waiting for you`;
      at.before(p);
    } catch (e) {}
  }
  /* Signed-out visitors may look around the Studio (owner, Dec 20): spin, zoom and browse themes and starter cakes.
     studio.html checks window.DCB_LOOK: a few changes are free (owner, Dec 29); after that, and on save, send, photo or upload, it calls DCBTrial.ask(). */
  function look() {
    window.DCB_LOOK = true; document.documentElement.classList.add('dcb-look');
    window.DCBTrial = { ask: () => lock('look') };
    const st = document.createElement('style');
    st.textContent = `.dcb-lookbar{position:absolute;left:50%;bottom:72px;transform:translateX(-50%);z-index:6;display:flex;align-items:center;gap:8px;max-width:calc(100% - 24px);padding:6px 6px 6px 12px;background:#fff;border:1px solid #eed3e3;border-radius:12px;box-shadow:0 6px 18px -12px #4b103d;font:600 12.5px/1.3 Inter,system-ui,sans-serif;color:#4b103d}.dcb-lookbar .t{display:flex;flex-wrap:wrap;gap:0 10px;align-items:baseline}.dcb-lookbar .left{color:#5a3d9e;white-space:nowrap}.dcb-lookbar a{flex:none;display:inline-flex;align-items:center;min-height:34px;padding:0 12px;border-radius:9px;background:#6d4bb5;color:#fff;text-decoration:none}@media(max-width:820px){.dcb-lookbar{bottom:64px;width:max-content;max-width:calc(100% - 140px);padding:3px 3px 3px 10px;font-size:12px;white-space:nowrap}.dcb-lookbar .t{flex-direction:column;gap:1px;line-height:1.15}.dcb-lookbar a{min-height:44px;padding:0 10px}}`;
    document.head.appendChild(st);
    // How many free changes are left, so the sign-up card is never a surprise (Dec 31). The Studio keeps the count and says when it changes.
    const left = () => { const e = document.querySelector('.dcb-lookbar .left'), n = window.__lookLeft == null ? 3 : window.__lookLeft; if (e) e.textContent = (n > 0 ? n : 'No') + ' Free Change' + (n === 1 ? '' : 's') + ' Left'; };
    addEventListener('dcb-look-left', left);
    const put = () => { const v = document.getElementById('view'); if (!v) return false; if (v.querySelector('.dcb-lookbar')) return true; const b = document.createElement('div'); b.className = 'dcb-lookbar'; b.innerHTML = '<span class="t"><span>Just Looking</span><span class="left" aria-live="polite"></span></span><a href="/free-trial">Start Free Trial</a>'; v.appendChild(b); left(); return true; };
    if (!put()) document.addEventListener('DOMContentLoaded', put);
    // Buttons that save, send, upload or use Piper ask first.
    const ASK = '#saveBtn,#sendBtn,#photoBtn,#aiBtn,#designsBtn,#topGalBtn,#sketchBtn,#proofBtn,#reviewBtn,#sendShopBtn,#sendQuoteAct,#shopLink,#sumBtn,input[type=file],label:has(input[type=file]),.pph-btn,[data-bh="aiBtn"]';
    document.addEventListener('click', e => { const t = e.target.closest && e.target.closest(ASK); if (!t || t.closest('.dcb-pvx')) return; e.preventDefault(); e.stopPropagation(); lock('look', whyOf(t)); }, true);
  }
  async function start() {
    if (!signedIn()) { if (!ORDERS) look(); return; }
    // Only a clear "no access" answer locks it. A slow or failed check never does.
    try {
      for (let i = 0; i < 60 && !(window.DCBAuth && DCBAuth.rpc); i++) await new Promise(r => setTimeout(r, 250));
      const t = await DCBAuth.rpc('dcb_plan_tier');
      if (typeof t !== 'number' || t >= NEED) return;
      if (t > 0) return lock('orders');
      const p = await DCBAuth.rpc('dcb_my_plan');
      if (p && p.tier === 0) { const k = p.free_trial_ended || p.plan ? 'ended' : 'none'; lock(k); if (k === 'ended') waiting(); }
    } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
