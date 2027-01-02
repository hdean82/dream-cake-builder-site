/* Ask Piper: the site's AI helper, on every Dream Cake Builder page (loaded by dcb-site.js; never on pages an artist's customers see).
   Signed-in people get answers written by Piper (edge function ask-piper, which only uses assets/help.json).
   Signed-out visitors on our own pages get real answers too, about Dream Cake Builder only, a few a day (ask-piper with x-piper-guest; the server keeps the limit).
   When the limit is hit or Piper can't be reached, they get the matching Help answers, found by plain word matching. */
(function () {
  if (window.PiperHelp) return;
  const URL_ = 'https://gcorvodfcxhumesttwvj.supabase.co', KEY = 'sb_publishable_6ruYyVr__8c65Az5WCsiaA_jD9AcOgb', STORE = 'sb-gcorvodfcxhumesttwvj-auth-token';
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const FACE = '/assets/friends/piper.svg?v=4', BADGE = '/assets/piper-badge.svg?v=6';  // the drawn Piper, on every page (owner, Dec 23)
  const CSS = `img.ffx-hop{transform-origin:50% 92%;animation:ffxhop 2.8s ease-in-out infinite}@keyframes ffxhop{0%,55%,100%{transform:translateY(0) rotate(0) scale(1,1)}10%{transform:translateY(0) scale(1.06,.94)}22%{transform:translateY(-3px) rotate(-6deg) scale(.97,1.03)}34%{transform:translateY(0) rotate(5deg)}44%{transform:translateY(-1px) rotate(-2deg)}}@media(prefers-reduced-motion:reduce){img.ffx-hop{animation:none}}

@media (max-width:820px){body:has(input:focus,textarea:focus,select:focus,[contenteditable]:focus) .pph-btn:not(.st):not(.dock),body:has(.modal.on,dialog[open]) .pph-btn:not(.dock){display:none!important}}
.pph-btn{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:9989;display:flex;align-items:center;gap:7px;border:1px solid #eed3e3;background:#fff;color:#4b103d;border-radius:12px;padding:5px 12px 5px 6px;font:600 15px/1 Fraunces,Georgia,serif;letter-spacing:.01em;box-shadow:0 8px 22px -10px #4b103d77;cursor:pointer}
.pph-btn img{width:32px;height:32px;display:block;border-radius:50%;background:radial-gradient(circle at 50% 38%,#fff 0,#fde3ee 70%,#f9cfe0 100%);border:1px solid #f0a8c8}
@keyframes pphring{0%,70%{opacity:0;transform:scale(.92)}78%{opacity:.75}100%{opacity:0;transform:scale(1.28)}}
.pph-btn.up{bottom:calc(56px + env(safe-area-inset-bottom))}
.pph-btn:hover{border-color:#e39bbd}
html:has(details.menu[open]) .pph-btn{display:none}
@media(max-width:820px){.pph-btn:not(.st),.pph-btn.up:not(.st){left:auto;right:4px;bottom:calc(50px + env(safe-area-inset-bottom));padding:0;border:0;background:none;box-shadow:none}.pph-btn:not(.st) span{display:none}.pph-btn:not(.st){border-radius:50%}.pph-btn:not(.st) img{width:58px;height:58px;border:2px solid #e86aa6;box-shadow:0 8px 18px -6px #4b103d77}.pph-btn:not(.st)::after{content:'';position:absolute;inset:0;border-radius:50%;border:2px solid #e0348a;pointer-events:none;animation:pphring 4.5s ease-out infinite}.pph-btn:not(.st) .pph-hi{left:auto;right:calc(100% + 6px);bottom:16px;border-radius:12px 12px 2px 12px}.pph-btn.shop:not(.st),.pph-btn.shop.up:not(.st){bottom:calc(76px + env(safe-area-inset-bottom))}.pph-btn.home:not(.st),.pph-btn.home.up:not(.st){bottom:calc(82px + env(safe-area-inset-bottom))}html.dcb-nombar .pph-btn.home:not(.st),html.dcb-nombar .pph-btn.home.up:not(.st){bottom:calc(18px + env(safe-area-inset-bottom))}
/* Phones: pin her to the small-viewport height so she holds still while the browser's toolbar slides in and out on scroll (owner, Dec 11: "when scrolling she moves") */
@supports (height:100svh){.pph-btn:not(.st),.pph-btn.up:not(.st){bottom:auto;top:calc(100svh - 58px - 16px - env(safe-area-inset-bottom))}
.pph-btn.shop:not(.st),.pph-btn.shop.up:not(.st){bottom:auto;top:calc(100svh - 58px - 76px - env(safe-area-inset-bottom))}
.pph-btn.home:not(.st),.pph-btn.home.up:not(.st),html.dcb-nombar .pph-btn.home:not(.st),html.dcb-nombar .pph-btn.home.up:not(.st){bottom:auto;top:calc(100svh - 58px - 16px - env(safe-area-inset-bottom));transition:top .25s ease}
body:has(.mbar.on) .pph-btn.home:not(.st){top:calc(100svh - 58px - 82px - env(safe-area-inset-bottom))}}}
.pph-btn.st,.pph-btn.st.up{position:absolute;left:10px;bottom:10px;top:auto;z-index:6;padding:0;border:0;background:none;box-shadow:none;border-radius:50%}
.pph-btn.st::after{content:'';position:absolute;inset:0;border-radius:50%;border:2px solid #e0348a;pointer-events:none;animation:pphring 4.5s ease-out infinite}
.pph-btn.st span{display:none}
.pph-btn.st img{width:60px;height:60px;border:2px solid #e86aa6;box-shadow:0 8px 18px -6px #4b103d77}
.pph-btn.st:hover img,.pph-btn.st:focus-visible img{transform:scale(1.08)}
.pph-btn.st img{transition:transform .15s}
@media(max-width:899px){.pph-btn.st,.pph-btn.st.up{bottom:74px}.pph-btn.st img{width:54px;height:54px}}
.pph-hi{position:absolute;left:calc(100% + 6px);bottom:18px;white-space:nowrap;background:#fff;border:1px solid #eed3e3;border-radius:12px 12px 12px 2px;padding:7px 10px;font:600 14px/1 Fraunces,Georgia,serif;color:#4b103d;box-shadow:0 8px 18px -10px #4b103d77;pointer-events:none;animation:pphhi 7s ease forwards}
.pph-btn:not(.st) .pph-hi{left:0;bottom:calc(100% + 8px)}
@media(max-width:820px){.pph-btn.st .pph-hi{white-space:normal;width:max-content;max-width:calc(100vw - 160px);line-height:1.25;text-align:left;bottom:8px}}
@media(max-width:820px){.pph-btn:not(.st) .pph-hi{left:auto;right:0;bottom:calc(100% + 8px);border-radius:12px 12px 2px 12px}}
@keyframes pphhi{0%{opacity:0;transform:translateY(6px)}8%,85%{opacity:1;transform:none}100%{opacity:0}}
.pph-back[hidden]{display:none!important}
.pph-back{position:fixed;inset:0;z-index:9995;background:#4b103d33;display:flex;align-items:flex-end;justify-content:flex-start;padding:12px}
.pph{width:min(380px,100%);max-height:min(620px,calc(100dvh - 24px));display:flex;flex-direction:column;background:#fff;border:1px solid #eed3e3;border-radius:16px;box-shadow:0 24px 60px -24px #4b103d99;font:14.5px/1.5 Inter,system-ui,sans-serif;color:#3a1230;overflow:hidden}
@media(max-width:560px){.pph-back{padding:0}.pph{width:100%;border-radius:16px 16px 0 0;max-height:86dvh}}
.pph-h{display:flex;align-items:center;gap:10px;padding:12px 14px;border-bottom:1px solid #f3dfe9;background:#fff6fa}
.pph-h img{width:44px;height:52px}
.pph-h b{display:block;font:600 19px/1.2 Fraunces,Georgia,serif;color:#4b103d}
.pph-h span{display:block;font-size:12.5px;color:#7a5a70}
.pph-x{margin-left:auto;border:1px solid #eed3e3;background:#fff;border-radius:10px;padding:7px 10px;font:600 13px/1 Inter,system-ui,sans-serif;color:#4b103d;cursor:pointer}
.pph-log{flex:1;overflow:auto;padding:12px 14px;display:grid;gap:10px;align-content:start}
.pph-m{max-width:92%;padding:9px 12px;border-radius:12px;white-space:pre-wrap;overflow-wrap:anywhere}
.pph-m.p{background:#fdf0f6;border:1px solid #f3dfe9;border-bottom-left-radius:3px;justify-self:start}
.pph-m.u{background:#4b103d;color:#fff;border-bottom-right-radius:3px;justify-self:end}
.pph-m a{color:#b3246f;font-weight:600}
.pph-sug{display:grid;gap:6px}
.pph-sug button{text-align:left;border:1px solid #eed3e3;background:#fff;border-radius:10px;padding:8px 10px;font:inherit;font-size:13.5px;color:#4b103d;cursor:pointer}
.pph-sug button:hover{border-color:#e39bbd;background:#fff6fa}

.pph-say{display:inline-flex;align-items:center;gap:4px;margin-top:8px;border:1px solid #eed3e3;background:#fff;border-radius:8px;padding:5px 9px;font:600 12.5px/1 Inter,system-ui,sans-serif;color:#9a1b5f;cursor:pointer}.pph-say.on{background:#fdf1f6;border-color:#c2317a}
.pph-rate{display:flex;gap:6px;align-items:center;margin-top:8px;font-size:12.5px;color:#7a5a70}
.pph-rate button{border:1px solid #eed3e3;background:#fff;border-radius:8px;padding:4px 9px;font:600 12.5px/1 Inter,system-ui,sans-serif;color:#4b103d;cursor:pointer}

.pph-go{text-decoration:none;display:inline-flex;align-items:center;gap:6px;margin-top:10px;border:1px solid #c2317a;background:#fff;color:#b3246f;border-radius:10px;padding:8px 12px;font:600 13.5px/1 Inter,system-ui,sans-serif;cursor:pointer}
.pph-go:hover{background:#fff0f7}
.pph-do{display:inline-flex;margin-top:10px;margin-right:6px;border:0;background:#c2317a;color:#fff;border-radius:10px;padding:9px 13px;font:600 14.5px/1 Fraunces,Georgia,serif;cursor:pointer}
.pph-do:disabled{opacity:.6}
.pph-m a.pph-do,.pph-m a.pph-go{text-decoration:none}.pph-m a.pph-do{color:#fff}
.pph-left{display:block;margin-top:8px;font-size:12.5px;color:#7a5a70}
.pph-tour{display:inline-flex;margin-top:10px;margin-left:6px;border:0;background:#4b103d;color:#fff;border-radius:10px;padding:9px 13px;font:600 14.5px/1 Fraunces,Georgia,serif;cursor:pointer}
.pph-f{border-top:1px solid #f3dfe9;padding:10px 12px}
.pph-row{display:flex;gap:8px}
.pph-row input{flex:1;min-width:0;border:1px solid #e6cfdc;border-radius:10px;padding:10px 12px;font:inherit;font-size:16px}
.pph-row button{border:0;background:#c2317a;color:#fff;border-radius:10px;padding:0 16px;font:600 15px/1 Fraunces,Georgia,serif;cursor:pointer}
.pph-row button:disabled{opacity:.55}
.pph-n{margin:8px 0 0;font-size:12px;color:#7a5a70}
.pph-n a{color:#b3246f}
/* sleeker panel (Dec 11): round avatar, tight header, wrapped chips, one input pill, the fine print folded */
.pph{width:min(360px,100%);border-radius:18px;font-size:14px;line-height:1.45;border-color:#f0dbe6}
.pph-h{padding:9px 10px 9px 12px;gap:9px;background:#fff;border-bottom:1px solid #f6e6ee}
.pph-h img{width:36px;height:36px;border-radius:50%;background:radial-gradient(circle at 50% 38%,#fff 0,#fde3ee 70%,#f9cfe0 100%);border:1px solid #f0a8c8}
.pph-h b{font:600 16.5px/1.15 Fraunces,Georgia,serif}
.pph-h span{font-size:11.5px;letter-spacing:.02em}
.pph-x{border:0;background:#faf0f5;border-radius:8px;padding:7px 10px;font-size:12.5px}
.pph-log{padding:10px 12px;gap:8px}
.pph-m{padding:7px 11px;border-radius:14px;max-width:88%}
.pph-m.p{background:#fbf1f6;border:0;border-bottom-left-radius:4px}
.pph-m.u{border-bottom-right-radius:4px}
.pph-sug{display:flex;flex-wrap:wrap;gap:6px}
.pph-sug button{border-radius:9px;padding:6px 10px;font-size:13px;line-height:1.25;border-color:#ecd3e0}
.pph-f{padding:8px 10px calc(8px + env(safe-area-inset-bottom));border-top:1px solid #f6e6ee}
.pph-row{gap:2px;align-items:center;border:1.5px solid #e6cfdc;border-radius:12px;padding:3px;background:#fff}
.pph-row:focus-within{border-color:#c2317a}
.pph-row input{border:0;outline:0;padding:8px 9px;background:none;border-radius:9px;box-shadow:none}
.pph-row button{height:36px;border-radius:9px;padding:0 14px;font-size:14px}
.pph-row .pph-mic{border:0!important;padding:0 9px!important;background:none!important}
.pph-row input:focus{box-shadow:none!important;outline:0!important;border:0!important}
.pph-n{margin:6px 2px 0;font-size:11.5px;line-height:1.4}
.pph-more{border:0;background:none;padding:0;font:600 11.5px/1.4 Inter,system-ui,sans-serif;color:#b3246f;cursor:pointer}
@media(max-width:560px){.pph{width:100%;border-radius:18px 18px 0 0;max-height:80dvh}}
.pph-dots i{display:inline-block;width:6px;height:6px;margin-right:4px;border-radius:50%;background:#c2317a;animation:pphd 1s infinite}
.pph-dots i:nth-child(2){animation-delay:.15s}.pph-dots i:nth-child(3){animation-delay:.3s}
@keyframes pphd{0%,100%{opacity:.25}50%{opacity:1}}
.pph-mic{border:1px solid #e6cfdc!important;background:#fff!important;color:#b3246f!important;padding:0 11px!important;display:flex;align-items:center}
.pph-mic svg{width:20px;height:20px;display:block}
.pph-mic.on{background:#c2317a!important;color:#fff!important;border-color:#c2317a!important;animation:pphd 1s infinite}
.pph-greet{position:fixed;left:12px;bottom:calc(64px + env(safe-area-inset-bottom));z-index:9990;width:min(330px,calc(100vw - 24px));background:#fff;border:1px solid #eed3e3;border-radius:16px;box-shadow:0 24px 60px -24px #4b103d99;padding:14px;font:14.5px/1.45 Inter,system-ui,sans-serif;color:#3a1230;animation:pphgr .35s ease}
@keyframes pphgr{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
.pph-greet .gh{display:flex;gap:10px;align-items:center}
.pph-greet .gh img{width:46px;height:54px;flex:none}
.pph-greet b{display:block;font:600 18px/1.2 Fraunces,Georgia,serif;color:#4b103d}
.pph-greet .gh span{font-size:12.5px;color:#7a5a70}
.pph-greet p{margin:10px 0 0}
.pph-greet .gb{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}
.pph-greet button{border:1px solid #eed3e3;background:#fff;color:#4b103d;border-radius:10px;padding:9px 12px;font:600 14px/1 Fraunces,Georgia,serif;cursor:pointer}
.pph-greet button.pri{border:0;background:#c2317a;color:#fff}
.pph-greet button.txt{border:0;background:none;color:#7a5a70;font:600 13px/1 Inter,system-ui,sans-serif;padding:9px 4px}
@media(max-width:820px){.pph-greet{left:12px;right:12px;width:auto;bottom:calc(112px + env(safe-area-inset-bottom))}}
body:has(.modal.on) .pph-greet{display:none}
@media print{.pph-btn,.pph-back,.pph-greet{display:none!important}} .pph-cam{flex:none;border:1px solid #eed3e3!important;background:#fff!important;color:#9a1b5f!important;border-radius:10px!important;padding:0 10px!important;display:flex;align-items:center;cursor:pointer} .pph-cam svg{width:20px;height:20px;display:block} .pph-pv{display:flex;align-items:center;gap:8px;margin:0 0 8px;padding:6px;border:1px solid #eed3e3;border-radius:10px;background:#fff7fa;font:13px/1.3 Inter,system-ui,sans-serif;color:#4b103d} .pph-pv[hidden]{display:none} .pph-pv img{width:44px;height:44px;object-fit:cover;border-radius:8px;flex:none} .pph-pv span{flex:1} .pph-pvx{border:0;background:none;cursor:pointer;font-size:15px;color:#9a1b5f;padding:4px 6px} .pph-uimg{display:block;max-width:160px;max-height:160px;border-radius:10px;margin:0 0 6px auto} .pph-btn.dockd{position:relative!important;inset:auto!important;left:auto!important;right:auto!important;top:auto!important;bottom:auto!important;flex:none;display:inline-flex!important;align-items:center;gap:6px;height:36px;margin:0 6px 0 4px;padding:0 11px 0 5px!important;border:1px solid #eed3e3!important;border-radius:10px!important;background:#fff!important;box-shadow:none!important;font:600 13.5px/1 Inter,system-ui,sans-serif!important;color:#4b103d;animation:none!important;transform:none!important} .pph-btn.dockd img{width:26px!important;height:26px!important} .pph-btn.dockd:hover{background:#fff4f7!important} .pph-btn.dockd .pph-hi{display:none!important} body.pph-top .pph-back{align-items:flex-start;justify-content:flex-end;padding-top:64px} body.pph-top .pph-greet{left:auto;right:16px;top:64px;bottom:auto}
.pph-btn.dock,.pph-btn.dock.up{position:relative!important;top:auto!important;bottom:auto!important;left:auto!important;right:auto!important;flex:none;width:36px;height:36px;margin:0 2px;padding:0!important;border:0!important;background:none!important;box-shadow:none!important;border-radius:50%;z-index:2;display:flex!important;align-items:center;justify-content:center;transform:none!important;will-change:auto!important}
.pph-btn.dock img{width:34px!important;height:34px!important;border:1.5px solid #e86aa6!important;box-shadow:none!important}
.pph-btn.dock span,.pph-btn.dock::after{display:none!important;animation:none!important}
.pph-btn.dock .pph-hi{position:absolute;left:auto!important;right:0!important;top:calc(100% + 8px)!important;bottom:auto!important;border-radius:12px 2px 12px 12px!important;white-space:nowrap}
#appbar:has(.pph-btn.dock) #abSearch{display:none!important}`;
  let items = null, back = null, log = null, input = null, send = null, busy = false; const hist = [];
  const token = async () => {
    try { if (window.DCBAuth) { const s = await DCBAuth.session().catch(() => null); if (s && s.access_token) return s.access_token; } } catch (e) {}
    try { const t = JSON.parse(localStorage.getItem(STORE) || 'null'); if (t && t.access_token && (!t.expires_at || t.expires_at > Date.now() / 1000 + 20)) return t.access_token; } catch (e) {}
    return '';
  };
  // Signed-out visitors: a random id for this browser (only its hash is kept on the server) and today's limit remembered here, so no call is wasted once it's used up.
  const gDay = () => new Date().toLocaleDateString('en-CA', { timeZone: 'America/Chicago' });
  const gVid = () => { try { let v = localStorage.getItem('pph-vid'); if (!/^[A-Za-z0-9-]{16,64}$/.test(v || '')) { v = crypto.randomUUID ? crypto.randomUUID() : Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, '0')).join(''); localStorage.setItem('pph-vid', v); } return v; } catch (e) { return ''; } };
  const gHit = () => { try { const [d, w] = String(localStorage.getItem('pph-glim') || '').split(':'); return d === gDay() ? (w === 'site' ? 'site' : 'visitor') : ''; } catch (e) { return ''; } };
  const JOIN = '<br><a class="pph-do" href="/free-trial">Start Free Trial</a><a class="pph-go" href="/account">Sign In</a>';
  const inStudio = /^\/studio/.test(location.pathname);
  const booksNow = () => { try { return typeof window.__dcbPiperBooks === 'function' ? String(window.__dcbPiperBooks() || '').slice(0, 4900) : ''; } catch (e) { return ''; } };
  const orderNow = () => { try { return typeof window.__dcbPiperOrder === 'function' ? String(window.__dcbPiperOrder() || '').slice(0, 2400) : ''; } catch (e) { return ''; } };
  const cakeNow = () => { try { return inStudio && typeof window.__dcsPiperCake === 'function' ? String(window.__dcsPiperCake() || '').slice(0, 2500) : ''; } catch (e) { return ''; } };
  const studioTab = () => { const t = inStudio && document.querySelector('.tab.on'); return t ? ' (Studio tab: ' + t.textContent.trim() + ')' : ''; };
  const loadHelp = () => items ? Promise.resolve(items) : fetch('/assets/help.json?v=g166').then(r => r.json()).then(j => { const held = inStudio ? j.held || [] : [], ids = new Set(held.map(x => x.id)); return (items = (j.items || []).filter(x => !ids.has(x.id)).concat(held)); /* held = the Studio answers, used only in the Studio until it opens (tools/studio-help.py) */ }).catch(() => (items = []));
  const STOP = new Set('a an the and or but of to in on at for with my your our is are do does did how what why when where can could i you it this that be me from not no'.split(' '));
  // Word matching for signed-out visitors and the contact form: word stems plus a few cake-shop synonyms, so "clients" finds "customer" and "pics" finds "photo".
  const stem = w => w.length > 5 && w.endsWith('ing') ? w.slice(0, -3) : w.length > 4 && w.endsWith('ies') ? w.slice(0, -3) + 'y' : w.length > 4 && w.endsWith('es') ? w.slice(0, -2) : w.length > 3 && w.endsWith('s') && !w.endsWith('ss') ? w.slice(0, -1) : w.length > 4 && w.endsWith('ed') ? w.slice(0, -2) : w;
  // Shorthand people type on phones, expanded before matching ("dep how" finds deposit, "cuppies" finds cupcakes).
  const ABBR = { bday: 'birthday', anniv: 'anniversary', appt: 'appointment', tmrw: 'tomorrow', tmr: 'tomorrow', '2moro': 'tomorrow', wk: 'week', mo: 'month', mth: 'month', yr: 'year', cust: 'customer', cx: 'customer', ord: 'order', qt: 'quote', inv: 'invoice', dep: 'deposit', bal: 'balance', pmt: 'payment', pymt: 'payment', pd: 'paid', acct: 'account', pw: 'password', pwd: 'password', addy: 'address', addr: 'address', del: 'delivery', dlvry: 'delivery', pu: 'pickup', qty: 'quantity', doz: 'dozen', dz: 'dozen', bc: 'buttercream', smbc: 'buttercream', imbc: 'buttercream', abc: 'buttercream', fond: 'fondant', mmf: 'fondant', gan: 'ganache', cuppies: 'cupcake', cc: 'cupcake', cp: 'cake pop', pops: 'cake pop', choc: 'chocolate', van: 'vanilla', strawb: 'strawberry', rv: 'red velvet', gf: 'gluten', df: 'dairy', nf: 'nut', ig: 'instagram', fb: 'facebook', dm: 'message', msg: 'message', txt: 'text', pic: 'photo', pics: 'photo', pix: 'photo', sz: 'size', '2t': 'tier', '3t': 'tier', pls: '', plz: '', thx: '', ty: '', u: '', ur: '' };
  const unabbr = t => String(t).toLowerCase().replace(/[a-z0-9]+/g, w => (w in ABBR ? ABBR[w] : w));
  const words = t => unabbr(t).replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(x => x.length > 2 && !STOP.has(x)).map(stem);
  const SYN = [['price', 'cost', 'charge', 'pric', 'fee', 'quote'], ['customer', 'client'], ['photo', 'picture', 'pic', 'image', 'screenshot'], ['login', 'signin', 'sign', 'password', 'code'], ['invoice', 'bill'], ['payment', 'pay', 'paid', 'deposit', 'stripe'], ['delete', 'remove', 'cancel'], ['text', 'sms', 'notification', 'alert'], ['email', 'mail'], ['decoration', 'decor', 'topper', 'flower', 'figure'], ['tier', 'layer', 'size'], ['frost', 'icing', 'buttercream', 'fondant', 'texture'], ['order', 'booking'], ['voucher', 'gift', 'certificate'], ['remind', 'reminder'], ['allergy', 'allergen', 'intolerance', 'nut', 'gluten'], ['calendar', 'schedule', 'date'], ['staff', 'team', 'employee', 'helper'], ['menu', 'flavor', 'filling'], ['website', 'site', 'embed', 'link'], ['approve', 'approval', 'proof', 'sign'], ['phone', 'iphone', 'android', 'mobile', 'app']].map(g => g.map(stem));
  const group = w => { const g = SYN.find(x => x.includes(w)); return g || [w]; };
  let idx = null;
  function match(q) {
    if (!idx || idx.n !== (items || []).length) idx = { n: (items || []).length, rows: (items || []).map(x => ({ x, tq: new Set(words(x.q)), ta: new Set(words(x.a)) })) };
    const w = [...new Set(words(q))]; if (!w.length) return [];
    const ql = ' ' + unabbr(q).replace(/[^a-z0-9 -]/g, ' ').replace(/\s+/g, ' ') + ' ';
    const kwHit = x => [].concat(x.kw || []).some(k => ql.includes(' ' + k.toLowerCase() + ' ') || (k.length > 5 && ql.includes(k.toLowerCase())));
    return idx.rows.map(r => { let s = 0, hit = 0; w.forEach(k => { const g = group(k); if (r.tq.has(k)) { s += 3; hit++; } else if (g.some(y => r.tq.has(y))) { s += 2.5; hit++; } else if (r.ta.has(k)) { s += 1; hit++; } else if (g.some(y => r.ta.has(y))) s += .5; }); return { x: r.x, s: s + (hit === w.length ? 1.5 : 0) + (kwHit(r.x) ? 8 : 0) }; }).filter(o => o.s >= 2.5).sort((a, b) => b.s - a.s).filter((o, i, all) => all[0].s < 8 || o.s >= all[0].s * .6).slice(0, 2).map(o => o.x);
  }
  // Who the chat belongs to: the signed-in account id, or '' when signed out (card c1a77cbe: a chat started signed out kept showing "sign in and I can answer" after signing in).
  const who = () => { try { const t = JSON.parse(localStorage.getItem(STORE) || 'null'); const tk = t && t.access_token; return tk ? (JSON.parse(atob(tk.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).sub || 'in') : ''; } catch (e) { return ''; } };
  function save() { try { sessionStorage.setItem('pph-chat', JSON.stringify({ w: who(), h: hist.slice(-12), m: [...log.querySelectorAll('.pph-m')].slice(-12).map(d => [d.classList.contains('u') ? 'u' : 'p', d.innerHTML]) })); } catch (e) {} }
  function add(cls, html) { const d = document.createElement('div'); d.className = 'pph-m ' + cls; d.innerHTML = html; log.appendChild(d); log.scrollTop = log.scrollHeight; return d; }
  const goBtn = ids => { const x = (ids || []).map(id => (items || []).find(y => y.id === id)).find(y => y && y.go && y.go.label); const gd = (ids || []).map(id => (items || []).find(y => y.id === id)).find(y => y && y.guide); const gl = gd ? (phonePage() ? '' : ' ') + '<a class="pph-go" href="/help#g-' + esc(gd.guide) + '">Step-by-Step Guide &rarr;</a>' : ''; return x ? '<br><button type="button" class="pph-go" data-go="' + esc(x.id) + '">' + esc(shopOut(x.go) ? 'Sign In to ' + x.go.label : x.go.label) + ' &rarr;</button>' + gl : (gl ? '<br>' + gl : ''); };
  // Orders pages need a sign-in; signed out, /shop lands on Pricing (card c1a77cbe: Open Bakery Books went to the top of Pricing). Send them to sign in, then on to the page.
  const shopOut = g => !!(g && g.href && /^\/shop/.test(g.href) && !who());
  function go(id) { const x = (items || []).find(y => y.id === id), g = x && x.go; if (!g) return;
    { const to = g.tab ? '/studio' : g.href, CL = window.dcbClosed; if (to && CL && CL.is(to)) { add('p', 'That page is not open yet. It opens when Dream Cake Builder does, and I will keep the oven warm.<br>Already ordered a cake? <a href="/find-orders">Find My Cake Orders</a>'); return; } }
    if (shopOut(g)) { location.href = '/account?next=' + encodeURIComponent(/^[a-z0-9/_.#-]*$/i.test(g.href) ? g.href : '/shop'); return; } const here = location.pathname.replace(/\.html$/, '');
    if (g.tab) { const t = /^\/studio/.test(here) && document.querySelector('.tab[data-tab="' + g.tab + '"]'); if (t) { t.click(); close(); } else location.href = '/studio#tab=' + g.tab; return; }
    if (g.href) { const [path, hash] = g.href.split('#'); if (hash && here === path) { if (hash === 'new-order' && location.hash === '#new-order' && window.dcbNewOrder) window.dcbNewOrder(); else location.hash = hash; close(); } else location.href = g.href; } }
  const more = ids => (ids || []).map(id => (items || []).find(x => x.id === id)).filter(Boolean).map(x => `<a href="/help#${esc(x.id)}">${esc(x.q)}</a>`).join('<br>');
  // Piper's 60-second tour for new artists: four short steps, written here (no AI call), each with a button that takes them there.
  // In Orders the tour is about Orders, not the Studio (card 700ade7e).
  // While the Studio is held back (Dec 23) every page but the Studio itself leaves it out. Set STUDIO_HELD to false when it opens.
  const STUDIO_HELD = true;
  const noStudio = () => (STUDIO_HELD && !inStudio) || document.documentElement.classList.contains('vio') || document.documentElement.id === 'ov'; // ov = Orders
  const TOUR = /^\/shop/.test(location.pathname) || noStudio() ? [
    ["Here's the 60-second tour of Orders, fresh out of the oven. Step 1 of 4: Today shows what needs you first: pickups and deliveries, payments due and prep steps. Tap any number to see what's behind it.", ''],
    ['Step 2 of 4: take the order. Tap New Order, add the customer, the date and the cake, then send the quote. Recording a payment turns a quote into a confirmed order. That\'s the icing on the cake.', 'new-order'],
    ['Step 3 of 4: let orders come to you. Share your Order Form link or switch on Your Website, and new requests land in Order Requests.', 'your-website'],
    ["Step 4 of 4: ask me anything. Tap me on any page and type a how-to question, like how do I record a payment. I'm an AI, so I can be wrong, and you can always send the team a message from the Contact page.", '']] : [
    ["Here's the 60-second tour, fresh out of the oven. Step 1 of 4: design a cake in 3D. In the Studio, pick a Starter Cake, start from a blank cake, or hand me a cake photo and I'll pipe up a head start for you to finish.", 'studio-start'],
    ['Step 2 of 4: show your client. Send the design link from the Studio. They spin the cake on their phone and tap Approve Design or Request Changes. No account needed. Easy as pie, and we\'re a cake site.', ''],
    ['Step 3 of 4: take the order. In Orders, tap New Order, add the customer, the date and the cake, then send the quote. Recording a payment turns a quote into a confirmed order. That\'s the icing on the cake.', 'new-order'],
    ["Step 4 of 4: ask me anything. Tap me on any page and type a how-to question. In the Studio I can also change the cake for you. Try: add pink roses to the top tier (Rosie will be thrilled). I'm an AI, so I can be wrong, and you can always send the team a message from the Contact page.", '']];
  // On our phone pages a tour step or an answer glides into sight, starting at its first line, above the typing box. The Studio keeps its own way.
  const phonePage = () => !inStudio && document.documentElement.classList.contains('pearl') && matchMedia('(max-width:900px)').matches;
  const glide = d => { if (!d || !phonePage()) return; requestAnimationFrame(() => { const y = d.getBoundingClientRect().top - log.getBoundingClientRect().top + log.scrollTop - 10; log.scrollTo({ top: Math.max(0, y), behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); }); };
  async function tour(i) { await loadHelp(); const s = TOUR[i]; if (!s) return; const from = log.scrollTop, d = add('p', esc(s[0]) + (s[1] ? goBtn([s[1]]) : '') + (i < TOUR.length - 1 ? (s[1] ? '' : '<br>') + '<button type="button" class="pph-tour" data-step="' + (i + 1) + '">Next Step</button>' : '')); if (phonePage()) { log.scrollTop = from; glide(d); } save(); }
  // Laughs and one-word reactions get a playful line right here, without spending one of the day's questions.
  const LAUGH = /^(l+o+l+z*|lmf?a+o+|rofl|ha(ha)+h?|he(he)+|hah+a*|lol+ok?|😂+|🤣+|😆+|😅+|💀+|haha+|jk|lolol+)[\s!.?😂🤣]*$/i;
  const REACT = /^(ok+|okay|k+|kk|cool|nice|wow|omg|bruh|bro|yay|yep|yup|nope|nah|hmm+|huh|ty|thx|thanks|thank you|👍|❤️|🥰|😍|🙏|💕)[\s!.?]*$/i;
  const LAUGHS = ["I'll take that giggle as a tip. The star kind, obviously. What are we making?", "Careful, if I laugh too hard I start piping on my own. What can I help with?", "That cracked my buttercream a little. Okay, back to business, what do you need?", "Ha! You're a sweet one. Want to tackle an order or a cake design next?", "Glad I could add some sprinkles to your day. What's next on your list?", "Rosie snorted so hard she dropped a petal. What can I help you whip up?", "Laughing is basically a free crumb coat for the soul. Anything I can help with?", "Dot says that was a ten out of ten dots. Need a hand with anything?"];
  const REACTS = ["Sweet. What should we work on next?", "You got it. Need anything else squeezed out of me?", "Piped and done. What's next?", "Happy to help, that's what this bag is for. Anything else?", "Ready when you are. Ask me anything about cakes or the app."];
  const BAGS = new Map();
  // Deal lines like a shuffled deck, so the same one never comes back until all the others have been used.
  const pick = a => { let b = BAGS.get(a); if (!b || !b.length) { const last = b && b.last; b = a.slice().sort(() => Math.random() - .5); if (b[0] === last) b.push(b.shift()); BAGS.set(a, b); } const x = b.shift(); b.last = x; return x; };
  function quick(q) { const t = q.trim(); if (LAUGH.test(t)) return pick(LAUGHS); if (REACT.test(t) && hist.length) return pick(REACTS); return ''; }
  // Photos (Dec 15): the artist can add a photo and ask about it, like checking the spelling on a topper. Shrunk on the phone first.
  // LASTPIC: the photo just asked about goes along with a quick follow-up ("is that spelled right?"), so Piper still sees it.
  let PHOTO = '', LASTPIC = null;
  const tiny = src => new Promise(ok => { const im = new Image(); im.onload = () => { const k = Math.min(1, 360 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(im.width * k)); c.height = Math.max(1, Math.round(im.height * k)); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); ok(c.toDataURL('image/jpeg', .75)); }; im.onerror = () => ok(src); im.src = src; });
  const shrink = f => new Promise((ok, no) => { const u = URL.createObjectURL(f), im = new Image(); im.onload = () => { const m = 1400, k = Math.min(1, m / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas'); c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k); const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); let d = c.toDataURL('image/jpeg', .85); for (const z of [.7, .5, .35]) if (d.length > 1900000) d = c.toDataURL('image/jpeg', z); ok(d); }; im.onerror = () => { URL.revokeObjectURL(u); no(new Error('photo')); }; im.src = u; });
  const showPv = () => { const pv = back && back.querySelector('.pph-pv'); if (!pv) return; pv.hidden = !PHOTO; if (PHOTO) pv.querySelector('img').src = PHOTO; };
  document.addEventListener('click', e => { const c = e.target.closest && e.target.closest('.pph-cam'); if (c) { const f = c.parentNode.querySelector('.pph-file'); if (f) f.click(); } const x = e.target.closest && e.target.closest('.pph-pvx'); if (x) { PHOTO = ''; showPv(); } });
  document.addEventListener('change', async e => { if (!e.target.classList || !e.target.classList.contains('pph-file')) return; const f = e.target.files && e.target.files[0]; e.target.value = ''; if (!f) return; try { PHOTO = await shrink(f); showPv(); if (input) { input.placeholder = 'What should Piper check in this photo?'; input.focus(); } } catch { PHOTO = ''; showPv(); if (log) { add('p', "I couldn't open that one. Try a JPG or PNG photo. If it's an iPhone HEIC photo, take a screenshot of it and add that."); log.scrollTop = log.scrollHeight; } } });
  async function ask(q) {
    q = String(q || '').trim(); if (!q && PHOTO) q = 'What do you see in this photo? Check any wording for spelling.'; if (!q || busy) return;
    const pic = PHOTO; PHOTO = ''; showPv();
    const again = !pic && LASTPIC && LASTPIC.n > 0 && Date.now() - LASTPIC.at < 6e5 && /\b(it|its|it's|that|this|these|those|photo|picture|pic|image|wording|spell\w*|word|letters?|colou?rs?|topper|look|see)\b/i.test(q) ? LASTPIC.src : ''; if (again) LASTPIC.n--; if (input) input.placeholder = phonePage() && innerWidth < 480 ? (innerWidth < 380 ? 'Ask me' : 'Ask me anything') : 'Ask about the app or a cake…';
    { const fun = pic ? '' : quick(q); if (fun) { input.value = ''; add('u', esc(q)); add('p', esc(fun)); hist.push({ role: 'user', text: q }, { role: 'piper', text: fun }); save(); return; } }
    busy = true; send.disabled = true; input.value = '';
    const shot = pic ? await tiny(pic) : '';
    add('u', (pic ? `<img class="pph-uimg" src="${shot}" alt="Your photo">` : '') + esc(q)); const wait = add('p', '<span class="pph-dots" aria-label="Piper is thinking"><i></i><i></i><i></i></span>');
    const slow = setTimeout(() => { if (wait.querySelector('.pph-dots')) { const n = document.createElement('span'); n.style.cssText = 'display:block;margin-top:6px;font-size:12.5px;color:#7a5a70'; n.textContent = 'Still mixing. Bigger questions need a few more seconds in the oven.'; wait.appendChild(n); log.scrollTop = log.scrollHeight; } }, 7000);
    await loadHelp();
    const tk = await token();
    let html = '', rateId = 0;
    if (tk) {
      try {
        const r = await fetch(URL_ + '/functions/v1/ask-piper', { method: 'POST', headers: { apikey: KEY, Authorization: 'Bearer ' + tk, 'Content-Type': 'application/json' }, body: JSON.stringify({ q, ...(pic || again ? { photo: pic || again } : {}), page: (document.title.split(' · ')[0] || '') + ' ' + location.pathname + studioTab(), history: hist.slice(-8), ...(cakeNow() ? { cake: cakeNow(), opts: (typeof window.__dcsPiperOpts === 'function' && window.__dcsPiperOpts()) || undefined } : {}), ...(orderNow() ? { order: orderNow() } : {}), ...(booksNow() ? { books: booksNow() } : {}) }) });
        const j = await r.json().catch(() => ({}));
        if (r.ok && j.answer) { if (pic) LASTPIC = { src: pic, at: Date.now(), n: 4 }; html = esc(j.answer); const m = more(j.ids); if (m) html += '<br><br>' + m; html += goBtn(j.ids); if (Array.isArray(j.actions) && j.actions.length && inStudio && typeof window.__dcsPiperDo === 'function') html += '<br><button type="button" class="pph-do" data-acts="' + esc(JSON.stringify(j.actions)) + '">Do It for Me</button>'; if (j.handoff) html += j.canSend && j.sid ? '<br><button type="button" class="pph-do pph-send" data-sid="' + (+j.sid) + '" data-q="' + esc(q.slice(0, 140)) + '">Send This to the Team</button>' : '<br><br><a href="/contact">Send Us a Message</a>'; hist.push({ role: 'user', text: q }, { role: 'piper', text: j.answer }); lastAnswer = j.answer; if (j.id && !j.handoff) rateId = j.id; }
        else if (pic) { PHOTO = pic; showPv(); }
        if (!(r.ok && j.answer) && r.status !== 401) html = esc(j.error || "I couldn't answer just now. Please try again.") + '<br><br><a href="/contact">Send Us a Message</a>';
      } catch (e) { if (pic) { PHOTO = pic; showPv(); } html = "I couldn't reach my recipe book just now. Please try again in a moment." + (pic ? ' Your photo is still here.' : ''); }
    }
    if (!html && pic) { PHOTO = pic; showPv(); html = 'I need you signed in before I can look at photos. <a href="/account">Sign in</a>, then ask me again.'; }
    if (!html && /\b(f+u+c*k+\w*|sh[i1]t+\w*|damn\w*|bitch\w*|crap\w*|wtf|stfu|a+ss+(hole)?|hell+|piss\w*|dick\w*|bs)\b/i.test(q) && !match(q).length) html = esc(["Whoa, that word isn't on the menu! But I hear you. Tell me what's going on and I'll help.", "Language! You'll curdle my buttercream. What can I help fix?", "I've been squeezed harder than that. What are we working on?"][Math.floor(Math.random() * 3)]);
    let limit = '';
    if (!html && !tk) {
      if (gHit()) limit = gHit();
      else try {
        const r = await fetch(URL_ + '/functions/v1/ask-piper', { method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json', 'x-piper-guest': '1' }, body: JSON.stringify({ q, vid: gVid(), page: (document.title.split(' · ')[0] || '') + ' ' + location.pathname, history: hist.slice(-4), hint: match(q).map(x => x.id) }) });
        const j = await r.json().catch(() => ({}));
        if (r.ok && j.answer) { html = esc(j.answer); const m = more(j.ids); if (m) html += '<br><br>' + m; html += goBtn(j.ids); if (j.handoff) html += '<br><br><a href="/contact">Send Us a Message</a>'; const left = Number(j.left); if (left >= 0 && left <= 2) html += '<span class="pph-left">' + (left ? 'I can answer ' + left + ' more ' + (left === 1 ? 'question' : 'questions') + ' today before you sign in.' : 'That was my last free answer for today.') + ' <a href="/free-trial">Start Free Trial</a> for more.</span>'; hist.push({ role: 'user', text: q }, { role: 'piper', text: j.answer }); lastAnswer = j.answer; }
        else if (r.status === 429 && j.limit) { limit = j.why === 'site' ? 'site' : 'visitor'; try { localStorage.setItem('pph-glim', gDay() + ':' + limit); } catch (e) {} }
      } catch (e) {}
    }
    if (!html) {
      const m = match(q), found = m.length ? 'Here is what Help says:<br><br>' + m.map(x => '<b>' + esc(x.q) + '</b><br>' + esc(x.a).replace(/\n\s*\n/g, '<br><br>')).join('<br><br>') + goBtn(m.map(x => x.id)) : '';
      if (limit) html = (limit === 'site' ? "I've answered so many visitors today that I need a short rest." : "Thanks for all the sweet questions! That's all my free answers for today.") + ' Start a free trial or sign in and I can keep helping in my own words.' + JOIN + (found ? '<br><br>Meanwhile, h' + found.slice(1) : '');
      else html = found || "I don't have a Quick Answer for that one yet. <a href=\"/contact\">Send Us a Message</a> and we'll reply by email.";
    }
    clearTimeout(slow); wait.innerHTML = html;
    { const said = (wait.textContent || '').replace(/Did This Help\?.*$/s, '').trim(); if (TTS && said && !/pph-dots/.test(html)) { const b = document.createElement('button'); b.type = 'button'; b.className = 'pph-say'; b.textContent = '\u{1F50A} Read Aloud'; b.onclick = () => say(b.dataset.t, b); b.dataset.t = (lastAnswer || said).slice(0, 1200); wait.appendChild(b); if (spoke) say(b.dataset.t, b); } spoke = false; lastAnswer = ''; }
    if (rateId) { const r = document.createElement('div'); r.className = 'pph-rate'; r.innerHTML = '<span>Did This Help?</span><button type="button" data-ok="1">Yes</button><button type="button" data-ok="0">No</button>'; wait.appendChild(r);
      r.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const ok = b.dataset.ok === '1'; r.innerHTML = ok ? 'Sweet! Glad that helped.' : 'Thanks for telling me. <a href="/contact">Send Us a Message</a> and we will sort it out.'; save(); fetch(URL_ + '/functions/v1/ask-piper', { method: 'POST', headers: { apikey: KEY, Authorization: 'Bearer ' + tk, 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'rate', id: rateId, ok }) }).catch(() => {}); }); }
    if (phonePage()) glide(wait); else log.scrollTop = log.scrollHeight; save();
    busy = false; send.disabled = false;
  }
  // Piper reads her answer aloud: always offered as a Read Aloud button where the browser can speak, and done by itself when the question was spoken.
  let spoke = false, lastAnswer = '';
  const TTS = false; // Read Aloud removed (owner, Dec 11: disliked the voice). The microphone for asking out loud stays.
  // Ranks voices: natural or premium young-sounding female English voices first (Edge's Ana and Aria, Apple's Ava, Zoe, Samantha and Nicky, Google's US English), then any English female voice.
  function pickVoice(vs) {
    const en = (vs || []).filter(v => /^en(-|_|$)/i.test(v.lang)); if (!en.length) return null;
    const score = v => { const n = v.name; let s = 0;
      if (/natural|neural|premium|enhanced/i.test(n)) s += 40; if (/online/i.test(n)) s += 10;
      if (/\bana\b/i.test(n)) s += 30; if (/aria|jenny|ava|zoe|nicky|samantha|allison|susan|serena|libby|sonia|emma|michelle|karen|moira|tessa|google us english|female/i.test(n)) s += 20;
      if (/david|mark|guy|alex|daniel|fred|ralph|male|tom|aaron|arthur|gordon|rishi|eddy|reed|rocko|grandpa|grandma|bad news|bells|boing|bubbles|cellos|jester|organ|trinoids|whisper|zarvox|superstar|wobble|junior|albert|kathy/i.test(n)) s -= 60;
      if (/en[-_]us/i.test(v.lang)) s += 4; if (v.localService === false) s += 2; return s; };
    return en.slice().sort((a, b) => score(b) - score(a))[0];
  }
  if (TTS) try { window.speechSynthesis.getVoices(); window.speechSynthesis.onvoiceschanged = () => window.speechSynthesis.getVoices(); } catch (e) {}
  function say(text, btn) {
    if (!TTS) return; const ss = window.speechSynthesis;
    if (ss.speaking) { ss.cancel(); document.querySelectorAll('.pph-say.on').forEach(b => { b.classList.remove('on'); b.textContent = '\u{1F50A} Read Aloud'; }); if (btn && btn.dataset.on) { delete btn.dataset.on; return; } }
    // Soft, cute voice (owner, Dec 11: "needs to be soft and cute"): the best natural female voice the device has, a little higher, a little slower, said in short gentle phrases.
    const clean = String(text || '').replace(/General cake advice:\s*/i, '').replace(/https?:\/\/\S+/g, '').replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}✓✕•→]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 1200);
    const u = new SpeechSynthesisUtterance(clean);
    const pick = pickVoice(ss.getVoices()); if (pick) { u.voice = pick; u.lang = pick.lang; }
    const natural = pick && /natural|neural|premium|enhanced|online/i.test(pick.name);
    u.rate = natural ? 0.94 : 0.9; u.pitch = natural ? 1.18 : 1.3; u.volume = 0.9;
    if (btn) { btn.dataset.on = '1'; btn.classList.add('on'); btn.textContent = '\u{23F9} Stop Reading'; u.onend = u.onerror = () => { delete btn.dataset.on; btn.classList.remove('on'); btn.textContent = '\u{1F50A} Read Aloud'; }; }
    ss.speak(u);
  }
  // Speak instead of typing (for frosting-covered hands). Only shown where the browser can listen.
  function voice(mic) {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition; if (!SR || !mic) return;
    mic.hidden = false; let rec = null, heard = '', ph = input.placeholder;
    const stop = () => { mic.classList.remove('on'); mic.setAttribute('aria-pressed', 'false'); input.placeholder = ph; rec = null; };
    mic.onclick = () => {
      if (rec) { try { rec.stop(); } catch (e) {} return; }
      try { rec = new SR(); } catch (e) { return; }
      heard = ''; rec.lang = document.documentElement.lang || 'en-US'; rec.interimResults = true; rec.maxAlternatives = 1;
      rec.onresult = e => { heard = [...e.results].map(r => r[0].transcript).join(' ').trim(); input.value = heard.slice(0, 400); };
      rec.onerror = e => { if (e.error === 'not-allowed' || e.error === 'service-not-allowed') add('p', 'I need permission to use the microphone before I can listen. You can type your question instead.'); else if (e.error !== 'aborted' && e.error !== 'no-speech') add('p', "I couldn't hear that. Please try again, or type your question."); };
      rec.onend = () => { const q = heard; stop(); if (q.length >= 3 && !busy) { spoke = true; ask(q); } };
      try { rec.start(); mic.classList.add('on'); mic.setAttribute('aria-pressed', 'true'); input.placeholder = 'Listening…'; } catch (e) { stop(); }
    };
  }
  // First sign-in on this device: Piper says hi once and offers the tour or a first step. Never for signed-out visitors.
  async function greet() {
    try {
      const tk = await token(); if (!tk || document.querySelector('.pph-greet')) return;
      let uid = ''; try { uid = JSON.parse(atob(tk.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).sub || ''; } catch (e) {}
      const k = 'pph-greet-' + (uid || 'me'); if (localStorage.getItem(k)) return;
      // In the Studio, let the Studio's own first-visit tour go first; Piper greets on the next page instead.
      if (inStudio && (document.querySelector('.tour') || !(localStorage.getItem('dcs-tour') || /(^|; )dcs_tour=1/.test(document.cookie)))) return;
      if (back && !back.hidden) return;
      if (document.documentElement.classList.contains('bin')) return; // the welcome page already offers the tour
      // Never on top of something they are already doing (a setup box, a form). Try again in a little while.
      const a = document.activeElement; const busy = /^\/shop/.test(location.pathname) && !/^#?(today|help)?$/.test(location.hash); /* a new artist is often on their first quote by now */ if (busy || document.querySelector('.modal.on,html.ni') || (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName))) { setTimeout(greet, 20000); return; }
      // Only new accounts get the hello (card 700ade7e: it popped up on a weeks-old account signed in on a new device).
      try { const r = await fetch(URL_ + '/auth/v1/user', { headers: { apikey: KEY, Authorization: 'Bearer ' + tk } }); if (r.ok) { const u = await r.json(), at = Date.parse((u && u.created_at) || ''); if (at && Date.now() - at > 7 * 864e5) { localStorage.setItem(k, '1'); return; } } } catch (e) {}
      if (document.querySelector('.pph-greet')) return;
      localStorage.setItem(k, '1');
      const g = document.createElement('div'); g.className = 'pph-greet'; g.setAttribute('role', 'dialog'); g.setAttribute('aria-label', 'A hello from Piper');
      g.innerHTML = `<div class="gh"><img class="ffx-hop" src="${FACE}" alt=""><div><b>Hi, I'm Piper!</b><span>Your AI Helper</span></div></div><p>I'm a piping bag full of answers. Ask me how-tos on any page${noStudio() ? '' : ', and in the Studio I can turn a cake photo into a 3D head start'}. Want a quick look around?</p><div class="gb"><button type="button" class="pri" data-g="tour">Take the 60-Second Tour</button>${inStudio ? '<button type="button" data-g="photo">Start From a Photo</button>' : noStudio() ? '' : '<button type="button" data-g="studio">Start a Cake</button>'}<button type="button" class="txt" data-g="no">Not Now</button></div>`;
      window.addEventListener('hashchange', () => g.remove(), { once: true }); document.body.appendChild(g); document.querySelectorAll('.pph-hi').forEach(x => x.remove());
      g.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const a = b.dataset.g; g.remove();
        if (a === 'tour') { open(); tour(0); } else if (a === 'studio') location.href = '/studio'; else if (a === 'photo') { const t = document.querySelector('.tab[data-tab="tiers"]'); if (t) t.click(); const u = document.getElementById('aiBtn') || document.querySelector('.aicard .btn.primary'); if (u) u.click(); } });
    } catch (e) {}
  }
  function build() {
    if (!document.getElementById('pph-css')) { const st = document.createElement('style'); st.id = 'pph-css'; st.textContent = CSS; document.head.appendChild(st); }
    back = document.createElement('div'); back.className = 'pph-back'; back.hidden = true; back.style.display = 'none';
    back.innerHTML = `<div class="pph" role="dialog" aria-modal="true" aria-labelledby="pphT"><div class="pph-h"><img class="ffx-hop" src="${BADGE}" alt=""><div><b id="pphT">Ask Piper</b><span>Your AI Helper</span></div><button type="button" class="pph-x">Close</button></div><div class="pph-log" aria-live="polite"></div><div class="pph-f"><div class="pph-pv" hidden><img alt="Your photo"><span>Photo added. Ask Piper about it.</span><button type="button" class="pph-pvx" aria-label="Remove photo">✕</button></div><form class="pph-row"><button type="button" class="pph-cam" aria-label="Add a Photo" title="Add a Photo"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg></button><input type="file" class="pph-file" accept="image/*" hidden><input type="text" maxlength="400" placeholder="Ask about the app or a cake…" aria-label="Your question for Piper" autocomplete="off"><button type="button" class="pph-mic" hidden aria-label="Speak Your Question" title="Speak Your Question"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg></button><button type="submit">Ask</button></form><p class="pph-n">Piper is an AI and can be wrong. <button type="button" class="pph-more" aria-expanded="false">More</button><span hidden> Her cake advice is general, so check allergy and food safety questions against your local rules. ${inStudio ? 'Here she can see a summary of the cake on your screen. ' : ''}${location.pathname.replace(/\.html$/, '') === '/shop' ? 'When a quote or order is open, she can see its dates, items and amounts, but not your customer\'s name or contact details. ' : ''}She can't change your orders or your account. Need a person? <a href="/contact">Send Us a Message</a> and we'll reply by email.</span></p></div></div>`;
    back.dataset.who = who(); document.body.appendChild(back);
    if (phonePage() && innerWidth < 480) back.querySelector('.pph-row input[type=text]').placeholder = innerWidth < 380 ? 'Ask me' : 'Ask me anything'; /* the longer words were cut off on small phones */
    log = back.querySelector('.pph-log'); input = back.querySelector('input[type=text]'); send = back.querySelector('.pph-row button[type=submit]'); voice(back.querySelector('.pph-mic'));
    back.querySelector('.pph-x').onclick = close;
    { const mb = back.querySelector('.pph-more'); mb.onclick = () => { mb.nextElementSibling.hidden = false; mb.remove(); }; }
    back.addEventListener('click', e => { if (e.target === back) close(); });
    back.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
    log.addEventListener('click', e => { const g = e.target.closest('.pph-go'); if (g) go(g.dataset.go); const tb = e.target.closest('.pph-tour'); if (tb) { const n = +tb.dataset.step; tb.remove(); tour(n); } });
    log.addEventListener('click', async e => { const b = e.target.closest('.pph-send'); if (!b || b.disabled) return; b.disabled = true; b.textContent = 'Sending…'; const m = b.closest('.pph-m'); const guess = m ? (m.innerText || '').replace(/Send This to the Team|Sending…/g, '').trim().slice(0, 3000) : ''; let msg = ''; try { const tk = await token(); const r = await fetch(URL_ + '/functions/v1/ask-piper', { method: 'POST', headers: { apikey: KEY, Authorization: 'Bearer ' + tk, 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'escalate', id: +b.dataset.sid, guess }) }); const j = await r.json().catch(() => ({})); msg = r.ok && j.sent ? j.text : (j.error || "I couldn't send it just now. You can send us a message on the Contact page."); if (!(r.ok && j.sent)) msg += '|contact'; } catch (err) { msg = "I couldn't send it just now. You can send us a message on the Contact page.|contact"; } const note = document.createElement('div'); note.style.cssText = 'margin-top:8px;font-size:13px;color:#7a5a70'; const c = /\|contact$/.test(msg); note.innerHTML = esc(msg.replace(/\|contact$/, '')) + (c ? ' <a href="/contact">Send Us a Message</a>' : '');
      // Piper questions go to the team by email, not the board (card 585cbc32): point artists to Give Feedback so it shows on See All Feedback.
      if (!c && window.DCBBeta && window.__dcbBetaReady) note.innerHTML += ' It won\'t show on See All Feedback. Want other artists to see it too?<br><button type="button" class="pph-do pph-fb" data-q="' + esc(b.dataset.q || '') + '">Give Feedback</button>';
      b.replaceWith(note); save(); });
    log.addEventListener('click', e => { const b = e.target.closest('.pph-fb'); if (!b || !window.DCBBeta) return; close(); window.DCBBeta.open({ kind: 'question', title: b.dataset.q || '' }); });
    log.addEventListener('click', async e => { const b = e.target.closest('.pph-do:not(.pph-send):not(.pph-fb)'); if (!b || b.disabled) return; b.disabled = true; let n = 0; try { n = await window.__dcsPiperDo(JSON.parse(b.dataset.acts || '[]')); } catch (err) {} const note = document.createElement('div'); note.style.cssText = 'margin-top:8px;font-size:13px;color:#7a5a70;display:flex;gap:8px;align-items:center'; note.innerHTML = (n ? '<img src="/assets/friends/rosie.svg?v=4" alt="Rosie" width="32" height="48" title="Rosie, Piper\'s decorating friend" style="flex:none">' : '') + '<span>' + (n ? 'Done! Rosie helped place it. Tap Undo at the top of the Studio if you want your cake back the way it was.' : "I couldn't make that change. You can do it yourself in the Studio.") + '</span>'; b.replaceWith(note); save(); if (n) setTimeout(close, 1600); });
    back.querySelector('form').addEventListener('submit', e => { e.preventDefault(); ask(input.value); });
    let old = null; try { old = JSON.parse(sessionStorage.getItem('pph-chat') || 'null'); } catch (e) {}
    if (old && (old.w || '') !== who()) { old = null; try { sessionStorage.removeItem('pph-chat'); } catch (e) {} } /* signed in or out since: start fresh */
    if (old && Array.isArray(old.m) && old.m.length > 1) { old.m.forEach(([c, html]) => { if (!/pph-dots/.test(html)) add(c === 'u' ? 'u' : 'p', html); }); (old.h || []).forEach(x => hist.push(x)); log.querySelectorAll('.pph-rate').forEach(r => { if (r.querySelector('button')) r.remove(); }); log.querySelectorAll('.pph-do,.pph-say').forEach(b => b.remove()); return; }
    add('p', "Hi, I'm Piper, an AI helper for cake artists. I explain how anything on this site works, so you can ask me in plain words. I can make mistakes, so check anything important. Tap one to start, or type your own question:");
    const sug = document.createElement('div'); sug.className = 'pph-sug'; log.appendChild(sug);
    { const b = document.createElement('button'); b.type = 'button'; b.textContent = 'Give Me the 60-Second Tour'; b.onclick = () => tour(0); sug.appendChild(b); }
    loadHelp().then(() => { const p = location.pathname, TABS = { tiers: ['piper-photo', 'studio-tiers'], frost: ['studio-frost', 'studio-fondant'], fx: ['studio-effects', 'studio-frost'], decor: ['studio-decor', 'piper-toppers'], msg: ['studio-message', 'studio-reference'], scene: ['studio-scene', 'studio-approve'], layers: ['studio-layers', 'studio-approve'] }, tabNow = (document.querySelector('.tab.on') || {}).dataset, pick = /studio/.test(p) ? (TABS[tabNow && tabNow.tab] || ['piper-photo', 'studio-start']) : /shop/.test(p) ? ['new-order', 'quote-invoice', 'record-payment'] : noStudio() ? ['new-order', 'quote-invoice', 'sign-in'] : ['piper', 'studio-preview', 'sign-in'];
      pick.map(id => items.find(x => x.id === id)).filter(Boolean).forEach(x => { const b = document.createElement('button'); b.type = 'button'; b.textContent = x.q; b.onclick = () => ask(x.q); sug.appendChild(b); });
      if (orderNow()) { [['What Is Missing on This Order?', 'What is missing on this order?'], ['What Is Still Owed?', 'What is still owed on this order, and when should I collect it?']].forEach(([l, q]) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = l; b.onclick = () => ask(q); sug.appendChild(b); }); }
      if (!cakeNow()) { const b = document.createElement('button'); b.type = 'button'; b.textContent = 'Ask a Cake Question'; b.onclick = () => ask('How far ahead can I bake and decorate a cake?'); sug.appendChild(b); }
      if (booksNow()) { [['How Much Did I Make This Month?', 'How much did I make this month, and how does it compare with last month?'], ['What Did I Spend the Most On?', 'What did I spend the most on this year?']].forEach(([l, q]) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = l; b.onclick = () => ask(q); sug.appendChild(b); }); }
      if (!cakeNow() && !orderNow() && !booksNow()) { const b = document.createElement('button'); b.type = 'button'; b.textContent = 'Write Me an Instagram Caption'; b.onclick = () => ask('Write me a fun Instagram caption for a birthday cake I just finished.'); sug.appendChild(b); }
      if (cakeNow()) { [['How Many Servings Is This Cake?', 'How many servings is this cake?'], ['Give Me Ideas for This Cake', 'Give me two ideas to finish this cake.'], ['How Many Dowels Does This Cake Need?', 'How many dowels and boards does this cake need?']].forEach(([l, q]) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = l; b.onclick = () => ask(q); sug.appendChild(b); }); } });
  }
  function open(q) { if (back && back.dataset.who !== who()) { back.remove(); back = null; hist.length = 0; try { sessionStorage.removeItem('pph-chat'); } catch (e) {} } if (!back) build(); back.hidden = false; back.style.display = ''; side(true); setTimeout(() => { try { (phonePage() ? back.querySelector('.pph-x') : input).focus({ preventScroll: true }); } catch (e) {} }, 60); /* phones: no keyboard until they tap the box */ if (q) ask(q); }
  function close() { try { if (TTS) window.speechSynthesis.cancel(); } catch (e) {} if (back) { back.hidden = true; back.style.display = 'none'; side(false); } }
  // Computers (owner, Jan 2): Piper opens as a side panel, so the page behind stays clear and clickable. Phones and the Studio keep the window. The look is in dcb-buttons.css.
  function side(on) { const H = document.documentElement, w = H.classList.contains('pearl') && matchMedia('(min-width:901px)').matches; H.classList.toggle('pph-side', on && w); const d = back && back.querySelector('.pph'); if (d) d.setAttribute('aria-modal', String(!w)); }
  matchMedia('(min-width:901px)').addEventListener('change', () => { if (back && !back.hidden) side(true); });
  function button() {
    if (document.querySelector('.pph-btn') || document.body.dataset.noPiper) return;
    const st = document.createElement('style'); st.textContent = '.pph-btn{position:fixed}'; document.head.appendChild(st);
    const b = document.createElement('button'); b.type = 'button'; b.className = 'pph-btn'; b.setAttribute('aria-haspopup', 'dialog');
    b.innerHTML = `<img class="ffx-hop" src="${BADGE}" alt=""><span>Ask Piper</span>`; b.setAttribute('aria-label', 'Ask Piper, the AI helper'); b.title = 'Ask Piper for Help'; if (/^\/studio/.test(location.pathname)) b.classList.add('st'); if (/^\/shop/.test(location.pathname)) b.classList.add('shop'); if (/^\/(index(\.html)?)?$/.test(location.pathname)) b.classList.add('home');
    b.onclick = () => open();
    if (!back) build();
    const view = b.classList.contains('st') && document.getElementById('view');
    if (view) { view.appendChild(b); ['pointerdown', 'mousedown', 'touchstart'].forEach(ev => b.addEventListener(ev, e => e.stopPropagation())); } else { b.classList.remove('st'); document.body.appendChild(b); }
    // In the Studio the first-visit tutorial goes alone: the hello bubble waits for another page or visit (Test Round 8).
    try { if (!localStorage.getItem('pph-hi') && !(inStudio && (document.querySelector('.tour') || !(localStorage.getItem('dcs-tour') || /(^|; )dcs_tour=1/.test(document.cookie))))) { localStorage.setItem('pph-hi', '1'); const hi = document.createElement('i'); hi.className = 'pph-hi'; hi.textContent = 'New Here? Tap Me for a Sweet Little Tour!'; hi.style.fontStyle = 'normal'; b.appendChild(hi); setTimeout(() => hi.remove(), 7200); addEventListener('scroll', () => hi.remove(), { once: true, passive: true }); } } catch (e) {}
    // Phones: Piper sits in the page header beside the menu instead of floating over the page (owner, Dec 12: floating she blocked buttons and moved while scrolling).
    const dock = () => { if (b.classList.contains('st') && b.parentNode !== document.body) return; const nv = document.querySelector('.site-head .site-nav'), phone = matchMedia('(max-width:820px)').matches || !!document.getElementById('abMenu') && matchMedia('(max-width:900px)').matches || !!nv && getComputedStyle(nv).display === 'none' && !!document.querySelector('.site-head details.menu'); const host = document.getElementById('abMenu') || document.querySelector('.site-head details.menu');
      // The menu button is last, on the right (owner, Dec 16); Piper sits just before it.
      if (phone && host && host.parentNode) { if (b.nextSibling !== host) host.parentNode.insertBefore(b, host); b.classList.add('dock'); }
      else if (b.classList.contains('dock')) { b.classList.remove('dock'); document.body.appendChild(b); }
      // Computers (owner, Dec 15: the floating button covered the side menu): Piper sits in the top bar, next to the bell.
      const top = !phone && !b.classList.contains('st') && (document.querySelector('.site-head .site-nav') || (matchMedia('(min-width:901px)').matches && document.querySelector('.bar>header.in'))); // Dec 29: the home page's bar docks her too
      if (top) { const bell = top.parentNode.querySelector('.dcb-bell') || top.querySelector('.dcb-bell'); if (bell && bell.parentNode) { if (b.nextSibling !== bell) bell.parentNode.insertBefore(b, bell); } else if (b.parentNode !== top) top.appendChild(b); b.classList.add('dockd'); document.body.classList.add('pph-top'); }
      else if (b.classList.contains('dockd')) { b.classList.remove('dockd'); document.body.classList.remove('pph-top'); if (!b.classList.contains('dock')) document.body.appendChild(b); } };
    dock(); window.addEventListener('resize', dock); setTimeout(dock, 1500);
    const lift = () => b.classList.toggle('up', false);
    lift(); window.addEventListener('dcb-beta-ready', lift); setTimeout(lift, 2500); setTimeout(lift, 6000);
    if (location.hash !== '#piper-tour') setTimeout(greet, 3500);
  }
  // Arriving from a Take Me There button: /studio#tab=decor opens that Studio tab once the Studio is ready.
  { const m = /^#tab=([a-z]+)$/.exec(location.hash); if (m && /^\/studio/.test(location.pathname)) { let n = 0; const iv = setInterval(() => { const t = document.querySelector('.tab[data-tab="' + m[1] + '"]'); if (t && document.getElementById('view')) { clearInterval(iv); setTimeout(() => t.click(), 1500); } else if (++n > 40) clearInterval(iv); }, 500); } }
  if (location.hash === '#piper-tour') setTimeout(() => { open(); tour(0); }, 900);
  // Piper and friends are animated wherever they appear (card c1a77cbe): pages without the friends script get it here.
  if (!document.querySelector('script[src*="friend-fx.js"]')) { const fx = document.createElement('script'); fx.src = '/assets/friend-fx.js?v=fx6'; fx.defer = true; document.head.appendChild(fx); }
  window.PiperHelp = { say: (t, b) => say(t, b), open, close, button, tour: () => { open(); tour(0); }, match: async q => { await loadHelp(); return match(String(q || '')); }, greet };
  if (document.currentScript && document.currentScript.dataset.button !== 'off') { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', button); else button(); }
})();
