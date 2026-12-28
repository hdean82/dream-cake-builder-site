/* Dream Cake Builder plans and billing.
   Pricing page: buttons start a plan (Stripe Checkout, 14 days free with no card the first time) or switch plans.
   Account page: the "Your Plan" card with Manage Billing. Needs assets/dcb-auth.js. */
(() => {
  const SB = 'https://gcorvodfcxhumesttwvj.supabase.co', KEY = 'sb_publishable_6ruYyVr__8c65Az5WCsiaA_jD9AcOgb';
  const NAMES = { studio: 'Studio', orders: 'Orders', business: 'Pro', bakery: 'Bakery', decorator_pro: 'Orders', playground_plus: 'Studio' };
  const RANK = { studio: 1, orders: 2, business: 3, bakery: 4, playground_plus: 1, decorator_pro: 2 };
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const money = c => '$' + (c / 100).toFixed(2).replace(/\.00$/, '');
  const day = iso => iso ? new Date(iso).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' }) : '';
  let tokenP = null;
  async function token() {
    for (let i = 0; i < 40 && !window.DCBAuth; i++) await new Promise(r => setTimeout(r, 100));
    if (!window.DCBAuth) return '';
    try { const s = await window.DCBAuth.session(); return (s && s.access_token) || ''; } catch (e) { return ''; }
  }
  async function api(body) {
    const t = await token(); if (!t) throw new Error('Sign in first.');
    const r = await fetch(SB + '/functions/v1/billing-api', { method: 'POST', headers: { apikey: KEY, Authorization: 'Bearer ' + t, 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(30000) });
    const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error || 'Billing is busy. Please try again.'); return j;
  }
  async function myPlan() {
    const t = await token(); if (!t) return null;
    const r = await fetch(SB + '/rest/v1/rpc/dcb_my_plan', { method: 'POST', headers: { apikey: KEY, Authorization: 'Bearer ' + t, 'Content-Type': 'application/json' }, body: '{}' });
    return r.ok ? r.json() : null;
  }
  const live = p => p && ['active', 'trialing', 'past_due'].includes(p.status) && RANK[p.plan];
  function toast(msg, bad) {
    let t = document.getElementById('dcbBillToast');
    if (!t) { t = document.createElement('div'); t.id = 'dcbBillToast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.textContent = msg; t.className = bad ? 'bad on' : 'on'; clearTimeout(t._h); t._h = setTimeout(() => t.className = '', 4200);
  }
  const css = document.createElement('style');
  css.textContent = `#dcbBillToast{position:fixed;left:50%;bottom:calc(18px + env(safe-area-inset-bottom));transform:translate(-50%,20px);opacity:0;pointer-events:none;z-index:9999;background:#4b103d;color:#fff;padding:11px 16px;border-radius:12px;font:600 14px/1.35 Inter,system-ui,sans-serif;box-shadow:0 12px 30px -12px #4b103d;transition:.2s;max-width:min(92vw,460px);text-align:center}#dcbBillToast.on{opacity:1;transform:translate(-50%,0)}#dcbBillToast.bad{background:#a3324f}
.billtest{display:flex;gap:8px;align-items:center;justify-content:center;margin:22px auto 0;max-width:760px;padding:9px 14px;border:1px dashed #e3a8c7;border-radius:12px;background:#fff8fb;color:#6b2a55;font-size:13.5px;text-align:center}
.plan .fnow{display:block;font-size:12.5px;font-weight:700;color:#22703c;margin:-4px 0 6px}
.plan .price s{font-size:.55em;color:#a27f97;margin-right:6px;font-weight:600}
.plan .btn[aria-busy=true]{opacity:.6;pointer-events:none}
.plan.yours{outline:2px solid #c12c7e;outline-offset:-2px}
.planbox{display:flex;flex-wrap:wrap;gap:12px 18px;align-items:center;justify-content:space-between}
.planbox .pn{font:700 20px/1.2 Fraunces,Georgia,serif;color:#4b103d}.planbox .ps{color:#6b4a62;font-size:14px;margin-top:3px}
.planchips{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}.planchips span{font-size:12px;font-weight:700;padding:3px 9px;border-radius:6px;background:#fde3f0;color:#9a1b5f}.planchips span.ok{background:#e3f5e8;color:#22703c}.planchips span.warn{background:#fff2d6;color:#7a5410}
.planchips span.fbadge{background:linear-gradient(135deg,#fff1c7,#ffd9ec);color:#8a3a00;border:1px solid #f1c27a}.planbox .fnote{margin-top:8px;font-size:12.5px;line-height:1.45;color:#6b4a62;background:#fff8ef;border:1px solid #f4dfb8;border-radius:10px;padding:7px 10px;max-width:520px}
.planbtns{display:flex;flex-wrap:wrap;gap:8px}
.packs{display:grid;gap:8px;margin-top:10px}.pack{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px 12px;border:1px solid #f0d3e2;border-radius:12px;background:#fff}
.pack b{display:block;color:#4b103d;font-size:15px}.pack small{display:block;color:#6b4a62;font-size:13px;line-height:1.4;margin-top:1px}.pack .btn{min-height:36px;padding:6px 12px;font-size:13px}.pack .pr{display:flex;align-items:center;gap:10px;flex:none;font-weight:700;color:#4b103d}
.packleft{margin:8px 0 0;font-size:14px;color:#22703c;font-weight:600}`;
  document.head.appendChild(css);

  // ---------- Pricing page
  async function pricing() {
    const cards = [...document.querySelectorAll('.plan[data-plan]')]; if (!cards.length) return;
    const t = await token(); if (!t) return; // signed out: keep the sign-up buttons
    let P, mine;
    try { [P, mine] = await Promise.all([api({ action: 'plans' }), myPlan()]); } catch (e) { return; }
    const yearly = () => !!document.querySelector('.bill button[data-b="y"].on');
    const has = live(mine);
    // Until live Stripe is on, the page only shows prices: no checkout and no test card for anyone, the owner included (Dec 17).
    // To try a test checkout as the Test Client, open /pricing?billtest=1.

    const open = P.live || (P.open !== false && new URLSearchParams(location.search).get('billtest') === '1');
    if (!open && P.days > 0 && !has) { const n = document.createElement('p'); n.className = 'billtest'; n.innerHTML = `<b>${P.days} free day${P.days === 1 ? '' : 's'} left.</b> Everything is on, and nothing is charged until you pick a plan.`; document.querySelector('.plans').before(n); }
    if (!open && !(P.days > 0) && !has && mine && mine.free_trial_ended && !mine.grant) { const n = document.createElement('p'); n.className = 'billtest'; n.innerHTML = '<span><b>Your 14 days free have ended.</b> Your cakes, orders and customers stay saved, and you can <a href="/my-data">see and download them</a> any time. <a href="contact.html">Send us a message</a> to keep going.</span>'; document.querySelector('.plans').before(n); }
    const draw = () => {
      const y = yearly();
      cards.forEach(c => {
        const plan = c.dataset.plan, btn = c.querySelector('.btn'), price = c.querySelector('.price'), note = c.querySelector('.bnote');
        const reg = P.plans.find(x => x.plan === plan && x.interval === (y ? 'year' : 'month') && !x.founding);
        c.classList.remove('soon'); const soon = c.querySelector('.pop.soon'); if (soon) soon.remove();
        // The page's own prices stay until checkout is open; then Stripe's amounts are shown.
        if (open && reg) price.querySelector('b').textContent = y ? money(Math.round(reg.amount / 12)) : money(reg.amount);
        const cur = has && mine.plan === plan;
        c.classList.toggle('yours', !!cur);
        btn.removeAttribute('href'); btn.setAttribute('role', 'button'); btn.tabIndex = 0;
        btn.textContent = cur ? 'Your Plan' : has ? (RANK[plan] > RANK[mine.plan] ? 'Move Up to ' + NAMES[plan] : 'Switch to ' + NAMES[plan]) : P.trial ? 'Start Free Trial' : 'Choose ' + NAMES[plan];
        btn.dataset.go = cur ? 'account' : has ? 'change' : 'checkout';
        // Signed in but never had the free days: the button still starts them.
        const fresh = !has && mine && mine.tier === 0 && !mine.grant && !mine.free_trial_ended && !mine.plan;
        if (!open && fresh) { btn.textContent = 'Start Free Trial'; btn.href = 'beta#apply'; btn.removeAttribute('role'); delete btn.dataset.go; }
        else if (!open && !cur) { // never a dead button: free days running go to My Plan on the account page, ended ones to a message (owner, Dec 17)
          const [tx, to] = has || mine && mine.grant || P.days > 0 ? ['See My Plan', 'account.html#billingPanel'] : ['Message Us to Keep Going', 'contact.html'];
          btn.textContent = tx; btn.href = to; btn.removeAttribute('role'); delete btn.dataset.go;
        }
        if (note && (has || mine && mine.free_trial_ended)) note.textContent = note.textContent.replace(/^After your 14 days free, (.)/, (m, a) => a.toUpperCase());
        if (note && plan === 'bakery' && !y) note.textContent = 'Billed monthly, per location';
      });
    };
    draw();
    document.querySelectorAll('.bill button').forEach(b => b.addEventListener('click', () => setTimeout(draw, 0)));
    document.addEventListener('click', async e => {
      const btn = e.target.closest('.plan[data-plan] .btn[data-go]'); if (!btn) return; e.preventDefault();
      const plan = btn.closest('.plan').dataset.plan, interval = yearly() ? 'year' : 'month', go = btn.dataset.go;
      if (go === 'account') { location.href = 'account.html#billingPanel'; return; }
      if (go === 'change' && !confirm(`Switch to ${NAMES[plan]}${interval === 'year' ? ' (yearly)' : ''}? It starts right away, and the new price starts with your next bill.`)) return;
      btn.setAttribute('aria-busy', 'true'); const was = btn.textContent; btn.textContent = go === 'change' ? 'Switching…' : 'Opening Checkout…';
      try {
        const r = await api({ action: go === 'change' ? 'change-plan' : 'checkout-plan', plan, interval, locations: mine && mine.locations || 1 });
        if (r.url) { location.href = r.url; return; }
        toast(`You're on ${NAMES[plan]} now.`); mine = await myPlan(); draw();
      } catch (err) { toast(err.message, true); }
      btn.removeAttribute('aria-busy'); if (btn.textContent.endsWith('…')) btn.textContent = was;
    });
    const q = new URLSearchParams(location.search); if (q.get('billing') === 'canceled') toast('Checkout closed. Nothing was charged.');
  }

  // ---------- Account page: Your Plan
  async function account(box) {
    box.hidden = false; box.innerHTML = '<h2>Your Plan</h2><p class="sub">Checking your plan…</p>';
    const q = new URLSearchParams(location.search);
    if (q.get('billing') === 'success' || q.get('billing') === 'returned') { try { await api({ action: 'status' }); } catch (e) {} }
    const p = await myPlan(); if (!p) { box.hidden = true; return; }
    const has = live(p), chips = [];
    let line = '';
    if (has) {
      const per = p.plan === 'bakery' ? ` · ${p.locations || 1} location${(p.locations || 1) > 1 ? 's' : ''}` : '';
      if (p.status === 'trialing') { line = `Free trial until ${day(p.trial_end || p.period_end)}${per}. Add a card any time in Manage Billing so it keeps going.`; chips.push('<span class="ok">Free Trial</span>'); }
      else if (p.status === 'past_due') { line = `Your last payment didn't go through${per}. Update your card in Manage Billing.`; chips.push('<span class="warn">Payment Due</span>'); }
      else if (p.cancel_at_end) { line = `Ends on ${day(p.period_end)}${per}. You can turn it back on in Manage Billing.`; chips.push('<span class="warn">Ending</span>'); }
      else { line = `Renews on ${day(p.period_end)}${per}.`; chips.push('<span class="ok">Active</span>'); }
    } else if (p.grant === 'beta' && p.grant_ends) {
      line = `Everything is on until ${day(p.grant_ends)}. Pick a plan before then so nothing pauses. You keep the rest of your free days.`;
      chips.push('<span class="ok">Free Trial</span>');
    } else if (p.grant) {
      line = p.grant === 'owner' ? 'Owner access: everything is on.' : 'Every Business feature is on, free.';
      chips.push('<span class="ok">' + (p.grant === 'owner' ? 'Owner' : 'Free Access') + '</span>');
    } else line = p.free_trial_ended ? 'Your 14 days free have ended. Your records stay saved and you can download them any time. Picking a plan brings everything back.' : 'No plan yet. Pick one on the Pricing page.';
    if (p.test) chips.push('<span class="warn">Test Mode</span>');
    box.innerHTML = `<h2>Your Plan</h2><div class="planbox"><div><div class="pn">${esc(has ? NAMES[p.plan] : p.grant ? (p.grant_ends ? 'Free Trial' : 'Pro') : 'No Plan Yet')}</div><div class="ps">${esc(line)}</div>${chips.length ? `<div class="planchips">${chips.join('')}</div>` : ''}</div>
      <div class="planbtns"><a class="btn${has ? '' : ' primary'}" href="pricing.html">${has ? 'Change Plan' : 'See Plans'}</a>${p.status ? '<button class="btn" type="button" data-billportal>Manage Billing</button><button class="btn" type="button" data-mydata>Download Everything</button>' : ''}</div></div>
      <p class="msg" id="billMsg" hidden></p>`;
    if (q.get('billing') === 'success') toast(p.status === 'trialing' ? 'Your free trial has started.' : 'Your plan is on.');
  }
  document.addEventListener('click', async e => {
    const b = e.target.closest('[data-billportal]'); if (!b) return;
    b.disabled = true; const was = b.textContent; b.textContent = 'Opening…';
    try { const r = await api({ action: 'portal' }); location.href = r.url; } catch (err) { toast(err.message, true); b.disabled = false; b.textContent = was; }
  });

  // ---------- Account page: Get More Piper (one-time packs, used after the monthly allowance)
  const packHas = p => [p.toppers && p.toppers + ' 3D toppers', p.photos && p.photos + ' photo builds', p.studio && p.studio + ' Studio questions'].filter(Boolean).join(', ');
  async function packs(box) {
    let P; try { P = await api({ action: 'packs' }); } catch (e) { return; }
    const q = new URLSearchParams(location.search), trial = P.kind === 'trial';
    if (!P.can && !trial) return;
    // Packs stay out of sight until a monthly limit is close, unless someone came here to get one.
    if (location.hash !== '#aiPacks' && !q.get('pack') && !q.get('billtest')) {
      const t = await token(), r = t && await fetch(SB + '/rest/v1/rpc/dcb_ai_near_limit', { method: 'POST', headers: { apikey: KEY, Authorization: 'Bearer ' + t, 'Content-Type': 'application/json' }, body: '{}' });
      if (!r || !r.ok || (await r.json()) !== true) return;
    }
    const open = P.live || (P.open && q.get('billtest') === '1'), left = P.left ? packHas(P.left) : '';
    box.innerHTML = `<h2>Get More Piper</h2><p class="sub">Big cake month? Add more toppers and photo builds. You pay once, your monthly allowance is used first, and a pack lasts until it's used up while you have a plan.</p>
      ${left ? `<p class="packleft">Left in your packs: ${esc(left)}</p>` : ''}
      <div class="packs">${P.packs.map(p => `<div class="pack"><div><b>${esc(p.name)}</b><small>${esc(packHas(p))}</small></div><div class="pr"><span>${money(p.cents)}</span>${trial ? '' : `<button class="btn sm" type="button" ${open ? `data-pack="${esc(p.pack)}"` : 'disabled'}>${open ? 'Buy' : 'Opening Soon'}</button>`}</div></div>`).join('')}</div>
      ${trial ? '<p class="sub" style="margin-top:10px">You can buy packs after you pick a plan. <a href="pricing.html">Pick a Plan</a></p>' : ''}`;
    box.hidden = false;
    if (location.hash === '#aiPacks') box.scrollIntoView({ block: 'start' });
    if (q.get('pack') === 'added') { toast('Your pack is ready to use.'); } else if (q.get('pack') === 'canceled') toast('Checkout closed. Nothing was charged.');
    if (q.get('pack')) { q.delete('pack'); history.replaceState(null, '', location.pathname + (q.size ? '?' + q : '') + location.hash); }
  }
  document.addEventListener('click', async e => {
    const b = e.target.closest('[data-pack]'); if (!b || b.disabled) return;
    b.disabled = true; const was = b.textContent; b.textContent = 'Opening…';
    try { const r = await api({ action: 'pack-checkout', pack: b.dataset.pack }); location.href = r.url; } catch (err) { toast(err.message, true); b.disabled = false; b.textContent = was; }
  });

  const start = () => {
    pricing();
    // The Account page draws the panel again after sign-in, so watch for a fresh one.
    const look = () => { const box = document.getElementById('billingPanel'); if (box && !box.dataset.on) { box.dataset.on = '1'; account(box); } const pk = document.getElementById('aiPacks'); if (pk && !pk.dataset.on) { pk.dataset.on = '1'; packs(pk); } };
    if (/account(\.html)?$/.test(location.pathname)) { look(); new MutationObserver(look).observe(document.body, { childList: true, subtree: true }); }
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  window.DCBBilling = { myPlan, api };
})();
