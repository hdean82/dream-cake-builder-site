/* Dream Cake Builder: Cloudflare Turnstile bot check for the public forms (order form, beta sign-up, contact).
   Usually invisible. Each submit gets a one-time pass from the form-pass function and sends it along. */
(() => {
  // OFF (owner, Dec 20, 2026: "remove the robot stop"): forms send right away with no check.
  // The server flag public.dcb_flags bot_check is off too. To turn it back on: set OFF = false here and the flag to true.
  const OFF = true;
  if (OFF) { window.DCBGuard = { mount() {}, async pass() { return null; } }; return; }
  const SITE_KEY = '0x4AAAAAAGYsp85wAG1eZkoL';
  const FN = 'https://gcorvodfcxhumesttwvj.supabase.co/functions/v1/form-pass';
  const wid = {}, tok = {};
  let loading = null;
  function load() {
    if (window.turnstile) return Promise.resolve();
    return loading || (loading = new Promise(res => {
      window.__dcbTsReady = res;
      const s = document.createElement('script');
      s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=__dcbTsReady';
      s.async = true; s.onerror = () => res(); document.head.appendChild(s);
      setTimeout(res, 8000);
    }));
  }
  async function mount(el, form) {
    if (!el) return; await load(); if (!window.turnstile) return;
    try {
      wid[form] = window.turnstile.render(el, { sitekey: SITE_KEY, appearance: 'interaction-only', theme: 'light',
        callback: t => { tok[form] = t; }, 'expired-callback': () => { tok[form] = ''; }, 'error-callback': () => { tok[form] = ''; } });
    } catch (e) { /* the form still works; the server decides */ }
  }
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const BOX = { request: 'cfReq', contact: 'cfContact', beta: 'cfBeta' };
  async function pass(form) {
    // never mounted (a returning visitor tapped straight through without typing): start the check now
    if (wid[form] == null && BOX[form] && document.getElementById(BOX[form])) await mount(document.getElementById(BOX[form]), form);
    let t = tok[form] || '';
    for (let i = 0; i < 50 && !t && window.turnstile && wid[form] != null; i++) { await sleep(200); t = tok[form] || window.turnstile.getResponse(wid[form]) || ''; }
    if (!t && window.turnstile && wid[form] != null) throw new Error('Tap the “I’m not a robot” box just above the button, then send again.');
    const r = await fetch(FN, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ form, token: t }) }).catch(() => null);
    const j = r ? await r.json().catch(() => ({})) : {};
    tok[form] = ''; try { if (window.turnstile && wid[form] != null) window.turnstile.reset(wid[form]); } catch (e) {}
    if (r && !r.ok) throw new Error(j.error || 'The robot check didn’t pass. Please refresh the page and try again.');
    return j.pass || null;
  }
  window.DCBGuard = { mount, pass };
})();
