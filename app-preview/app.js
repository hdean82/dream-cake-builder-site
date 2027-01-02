/* Dream Cake Studio app: the screens around the Studio. The look comes from the pictures the owner approved on January 1, 2027.
   CUSTOMERS is on only in builds made with --customers or --demo, until our server is ready for customers. So no button here ever leads nowhere. */
(() => {
const CUSTOMERS = !!window.DCS_CUSTOMERS;
const P = {"trash":"M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13M10.500 11v5M13.500 11v5","more":"M5.500 12h.01M12 12h.01M18.500 12h.01","save":"M12 4v11M7.500 11l4.500 4 4.500-4M5 20h14","text":"M4 5h16v11H10l-4 4v-4H4z","help":"M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M9.500 9.500a2.500 2.500 0 1 1 3.500 2.300c-.7.3-1 .8-1 1.700M12 16.500h.01","find":"M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14M16 16l4.500 4.500","copy":"M9 9h11v11H9zM5 15H4V4h11v1","spark":"M12 3c.8 5 3 7.200 8 8-5 .8-7.200 3-8 8-.8-5-3-7.200-8-8 5-.8 7.200-3 8-8","swap":"M4 9h14l-4-4M20 15H6l4 4","menu":"M4 7h16M4 12h16M4 17h16","undo":"M9 7L4 12l5 5M4 12h10a6 6 0 0 1 0 12","back":"M15 5l-7 7 7 7","x":"M6 6l12 12M18 6L6 18","tiers":"M7 10V6h10v4M4 19v-9h16v9M2.5 19h19","colors":"M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11","piping":"M5 4h14l-5 11h-4zM10 15l1 5h2l1-5M8 8h8","decor":"M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6M12 9c-2-5 2-7 0-7s-2 2 0 7M15 12c5-2 7 2 7 0s-2-2-7 0M12 15c2 5-2 7 0 7s2-2 0-7M9 12c-5 2-7-2-7 0s2 2 7 0","turn":"M4 12c0-2 3.600-4 8-4s8 2 8 4-3.600 4-8 4M12 12.500l-3 3.500 3 3.500","check":"M5 12.500l4.500 4.500L19 7.500","pin":"M12 21c-5-6-7-8-7-11a7 7 0 0 1 14 0c0 3-2 5-7 11M12 12.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5","cal":"M4 6h16v14H4zM4 10h16M8 3v4M16 3v4","people":"M9 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7M2.500 20c0-4 3-6 6.500-6s6.500 2 6.500 6M16 4.500a3.500 3.500 0 0 1 0 6.500M18 14.500c2.200.8 3.500 2.700 3.500 5.500","plus":"M12 5v14M5 12h14","cake":"M5 20v-8h14v8M3 20h18M8 12V9h8v3M12 9V5","box":"M4 8l8-4 8 4v9l-8 4-8-4zM4 8l8 4 8-4M12 12v9","photo":"M4 7h4l1.500-2h5L16 7h4v12H4zM12 16a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7","link":"M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1","star":"M12 4l2.400 5 5.600.7-4.100 3.800 1.100 5.500-5-2.800-5 2.800 1.100-5.500L4 9.700 9.600 9z","user":"M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8M4.500 20c0-4 3.500-6 7.500-6s7.500 2 7.500 6","out":"M14 4h6v6M20 4l-9 9M18 14v6H4V6h6","go":"M9 5l7 7-7 7","share":"M12 15V4M8 7.500L12 4l4 3.500M5 12v8h14v-8","wifi":"M3 9c5.500-5 12.500-5 18 0M6.500 13c3.300-3 7.700-3 11 0M12 18h.01M4 3l16 18","flag":"M6 21V4h12l-3 4 3 4H6","mail":"M4 6h16v12H4zM4 7l8 6 8-6"};
const $ = s => document.querySelector(s), app = $('#app');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const mem = { get: k => { try { return JSON.parse(localStorage.getItem('dcsapp-' + k)); } catch (e) { return null; } }, set: (k, v) => { try { v == null ? localStorage.removeItem('dcsapp-' + k) : localStorage.setItem('dcsapp-' + k, JSON.stringify(v)); return true; } catch (e) { return false; } } };
const okMail = s => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
let back9 = false, bad9 = false, d = {}, now = '', arg = null, me = null, plan = null, trail = [], ready = false, draft = {}, listing = null, invite = null, photoWait = null, mode3 = '';
const size = () => { const w = innerWidth, h = innerHeight; d = { P: w >= 700, S: w < 700 && h < 740, L: w < 700 && h >= 740, w, h }; };

// ---- pieces, the same as in the approved pictures
const ic = (k, s = 22) => `<svg aria-hidden="true" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" style="flex:none"><path d="${P[k]}"></path></svg>`;
const btn = (t, go, c = '', x = '') => `<button type="button" class="btn ${c}" data-go="${go}" ${x}>${t}</button>`;
const sub = (t, x = '') => `<button type="submit" class="btn" ${x}>${t}</button>`;
const lnk = (t, go, x = '') => `<button type="button" class="lnk" data-go="${go}" ${x}>${t}</button>`;
const rnd = (k, l, go) => `<button type="button" class="rnd" aria-label="${l}" data-go="${go}">${ic(k)}</button>`;
const bar = (l, t, r) => `<div class="bar">${l}${t ? `<h1 class="t" style="font-size:${d.P ? 24 : 19}px">${t}</h1>` : '<div class="t"></div>'}${r || '<div style="width:46px"></div>'}</div>`;
const back = t => bar(rnd('back', 'Back', 'back'), t || '');
const fld = (l, n, v = '', x = '') => `<div class="fld"><label>${l}<input name="${n}" value="${esc(v)}" style="margin-top:4px;display:block;font-weight:400" ${x}></label></div>`;
const MAIL = 'type="email" inputmode="email" autocomplete="email" autocapitalize="none" autocorrect="off" spellcheck="false" required';
const head = (t, x) => `<div class="cen"><h1>${t}</h1><p class="cen mut" style="font-size:18px;margin-top:6px">${x}</p></div>`;
const form = (id, h, foot = '') => `<form class="pad" data-form="${id}" novalidate style="${d.P ? 'align-items:center' : ''}"><div class="${d.S ? '' : 'mid'}" style="display:flex;flex-direction:column;gap:${d.S ? 11 : 18}px;${d.P ? 'width:520px;' : ''}padding-bottom:14px">${h}</div></form>${foot ? `<div class="foot">${foot}</div>` : ''}`;
const err = '<p class="err" role="alert"></p>';
const foot = h => `<div class="foot" style="gap:${d.S ? 10 : 12}px">${h}</div>`;
const pic = (k, a, h) => `<div style="height:${h}px;width:100%;position:relative;flex:none"><img src="img/${k}.webp" alt="${a}" style="width:100%;height:100%;object-fit:contain;filter:drop-shadow(0 14px 16px rgba(36,28,44,.12))"></div>`;
const center = (p, h, s, acts, x = '') => `<div class="pad" style="align-items:center;text-align:center;padding-left:28px;padding-right:28px"><div class="mid" style="display:flex;flex-direction:column;align-items:center;gap:${d.S ? 12 : 16}px;width:100%;padding-block:10px">${p}<h1>${h}</h1><p class="cen mut" style="font-size:${d.P ? 20 : 18}px;max-width:480px">${s}</p>${x}</div></div>${foot(acts)}`;
const round = k => `<div class="card" style="width:${d.P ? 150 : 112}px;height:${d.P ? 150 : 112}px;border-radius:50%;display:grid;place-items:center;color:#a8546c;flex:none">${ic(k, d.P ? 72 : 54)}</div>`;
const mi = (k, t, go, r) => `<button type="button" class="row" data-go="${go}">${ic(k)}<span>${t}</span><span class="r">${r || ic('go', 18)}</span></button>`;
const grp = (t, r) => `<div style="flex:none"><div class="lab" style="padding:0 6px ${d.S ? 2 : 5}px;color:#57505f;font-size:15px">${t}</div><div class="card" style="overflow:hidden;border-radius:18px;box-shadow:0 4px 14px rgba(36,28,44,.05)">${r}</div></div>`;
const legal = `<div class="cen mut" style="display:flex;justify-content:center;flex-wrap:wrap;gap:0 8px">${lnk('Privacy Policy', 'web:/privacy')}${lnk('Terms of Use', 'web:/terms')}</div>`;
const list = (k, c, a, g) => `<div class="card" style="text-align:left;padding:${d.S ? '12px 16px' : '18px 20px'};display:flex;flex-direction:column;gap:${g || (d.S ? 8 : 13)}px;width:100%;max-width:520px;flex:none">${a.map(([i, t]) => `<div style="display:flex;gap:11px;line-height:1.3"><span style="color:${c};display:flex">${ic(i || k)}</span><span>${t}</span></div>`).join('')}</div>`;

// ---- who is signed in
const meta = () => (me && me.user && me.user.user_metadata) || {};
const first = () => meta().first_name || (meta().name || '').split(' ')[0] || '', last = () => meta().last_name || (meta().name || '').split(' ').slice(1).join(' ');
const full = () => [first(), last()].filter(Boolean).join(' ') || (cust() && [job.first, job.last].filter(Boolean).join(' ')) || 'Your Account', mail = () => (me && me.user && me.user.email) || '';
const bakery = () => meta().business || meta().business_name || mem.get('bakery') || full();
const tier = () => +(plan && plan.tier) || 0;
/* paying: a real plan that is still renewing. The free trial has every tool but is never listed in Find a Baker */
const renewing = () => !!(plan && plan.plan && ['active', 'trialing', 'past_due'].includes(plan.status) && !plan.cancel_at_end);
const planName = () => plan && plan.plan && ['active', 'trialing', 'past_due'].includes(plan.status) ? (tier() >= 3 ? 'Pro' : 'Basic') : plan && plan.grant && !plan.grant_ends ? 'Pro' : 'Free Trial';
const isPro = () => planName() === 'Pro';

// ---- a stand-in cake drawing, until this phone has a picture of it: her own tiers and colors
const sketch = D => {
  const t = (D && D.tiers) || []; if (!t.length) return '';
  const W = Math.max(...t.map(x => +x.d || 6)), H = t.reduce((n, x) => n + (+x.h || 4), 0), k = Math.min(62 / W, 66 / H); let y = 84, o = '';
  o += `<ellipse cx="50" cy="86" rx="${W * k / 2 + 9}" ry="7" fill="#fff" stroke="#ddd8e0" stroke-width=".7"/>`;
  t.forEach(x => { const w = (+x.d || 6) * k, h = (+x.h || 4) * k, c = /^#[0-9a-f]{6}$/i.test(x.color) ? x.color : '#fbf8f0', r = w * .13; o += `<path d="M${50 - w / 2} ${y - h}v${h}a${w / 2} ${r} 0 0 0 ${w} 0v${-h}z" fill="${c}"/><path d="M${50 - w / 2} ${y - h}v${h}a${w / 2} ${r} 0 0 0 ${w} 0v${-h}z" fill="url(#sh)"/><ellipse cx="50" cy="${y - h}" rx="${w / 2}" ry="${r}" fill="${c}" stroke="rgba(36,28,44,.1)" stroke-width=".5"/>`; y -= h; });
  return `<svg viewBox="0 0 100 100" aria-hidden="true"><defs><linearGradient id="sh"><stop offset="0" stop-color="#241c2c" stop-opacity=".1"/><stop offset=".35" stop-color="#fff" stop-opacity=".18"/><stop offset="1" stop-color="#241c2c" stop-opacity=".16"/></linearGradient></defs>${o}</svg>`;
};
const pics = () => mem.get('pics') || {};
const keepPic = () => { const s = studio(); if (!s) return; const id = s.sid(), p = s.snap(); if (!id || !p) return; const a = pics(); delete a[id]; a[id] = p; const k = Object.keys(a); while (k.length > 60) delete a[k.shift()]; while (!mem.set('pics', a) && k.length) delete a[k.shift()]; };

// ---- the screens
const SC = {
  load: () => '<div class="load"><i></i><p class="mut" style="font-size:18px">Opening your Studio</p></div>',
  welcome: () => `<div style="display:flex;flex-direction:column;align-items:center;gap:${d.S ? 4 : 8}px;padding:${d.S ? 6 : d.P ? 34 : 30}px 20px 0;flex:none"><div class="cen" role="img" aria-label="Dream Cake Studio" style="display:flex;flex-direction:column;align-items:center;gap:${d.P ? 8 : 4}px"><div style="font:500 ${d.P ? 64 : d.S ? 38 : 46}px/1.05 'Playfair Display',serif;letter-spacing:-.3px;white-space:nowrap">Dream Cake</div><div style="display:flex;align-items:center;gap:14px;font-weight:600;font-size:${d.P ? 21 : d.S ? 15 : 17}px;letter-spacing:.34em;line-height:1.2"><span style="width:${d.P ? 70 : 46}px;height:1px;background:#a8546c"></span><span style="margin-right:-.34em">STUDIO</span><span style="width:${d.P ? 70 : 46}px;height:1px;background:#a8546c;margin-left:.34em"></span></div></div><h1 class="cen" style="font-size:${d.P ? 32 : d.S ? 21 : 24}px;margin-top:${d.P ? 8 : 2}px;white-space:nowrap">Design your dream cake in 3D.</h1></div><div class="stage" style="margin:${d.S ? 6 : 14}px 20px ${d.S ? 10 : 18}px"><img src="img/sig_peony.webp" alt="Five tier wedding cake covered in pink peonies"></div>${foot((CUSTOMERS ? btn('Design a Cake', 'design') : '') + btn('I’m a Baker', 'signin', CUSTOMERS ? 'two' : '') + (CUSTOMERS ? `<div style="display:flex;flex-direction:column;align-items:center;margin-top:${d.S ? -6 : -2}px">${lnk('Have a code from your baker?', 'invitecode')}${lnk('Returning customer? Sign in to see saved cakes', 'custback', 'style="font-weight:400!important;font-size:16px!important"')}</div>` : ''))}`,
  signin: () => (trail.length ? back('') : '<div style="height:46px"></div>') + form('signin', head('Welcome Back, Baker', 'Sign in to open your Studio.') + fld('Email', 'email', draft.email || mem.get('email') || '', MAIL) + fld('Password', 'password', '', 'type="password" autocomplete="current-password" required') + err + sub('Sign In') + `<div class="cen" style="display:flex;justify-content:center;flex-wrap:wrap;gap:0 8px">${lnk('Email Me a Code', 'mailcode')}${lnk('Forgot Password', 'forgot')}</div><div style="display:flex;align-items:center;gap:12px;color:#57505f"><span style="flex:1;height:1px;background:#d5cfdb"></span>New here?<span style="flex:1;height:1px;background:#d5cfdb"></span></div>${btn('Start 14 Days Free', 'trial', 'two')}`, CUSTOMERS ? lnk('Design a Cake Instead', 'design') : ''),
  code: () => back('') + form('code', (arg && arg.step ? head('One More Step', 'Type the 6-digit code from your authenticator app.') : head('Check Your Email', `We sent a code to ${esc(draft.email)}. Type it here.`)) + `<div class="fld"><label style="text-align:center">Your Code<input class="code" name="code" inputmode="numeric" autocomplete="one-time-code" maxlength="12" required style="margin-top:6px;display:block"></label></div>` + err + sub('Continue') + (arg && arg.step ? '' : `<div class="cen">${lnk('Send a New Code', 'newcode')}</div><p class="cen mut sm">No email yet? Check your junk or spam folder.</p>`)),
  trial: () => back('') + form('trial', head('Start 14 Days Free', 'The full 3D Studio for your bakery. No card needed.') + `<div class="two2">${fld('First Name', 'first', draft.first, 'autocomplete="given-name" autocapitalize="words" required')}${fld('Last Name', 'last', draft.last, 'autocomplete="family-name" autocapitalize="words" required')}</div>` + fld('Email', 'email', draft.email, MAIL) + fld('Business Name', 'business', draft.business, 'autocomplete="organization" autocapitalize="words" required') + err + `<div>${sub('Start Free')}${legal}</div>`, lnk('Already have an account? Sign In', 'signin')),
  studio: () => '',
  menu: () => {
    const n = studio() ? studio().name() : '';
    const m = `<div class="bar" style="padding:${d.S ? '0 4px' : '4px 4px 2px'}"><div style="flex:1;min-width:0"><h2>${esc(bakery())}</h2><p class="mut sm">${planName() === 'Free Trial' ? 'Free Trial' + (me.days ? ', ' + me.days + (me.days === 1 ? ' Day' : ' Days') + ' Left' : '') : planName() + ' Plan'}</p></div>${rnd('x', 'Close', 'studio')}</div>${grp('Cakes', mi('save', 'Save This Cake', 'save') + mi('plus', 'New Cake', 'fresh') + mi('cake', 'Ready-Made Cakes', 'themes') + mi('box', 'Cake Box', 'cakebox') + mi('photo', 'Save Photo', 'photo'))}${grp('Customers', mi('link', 'Invite a Customer', 'invite') + mi('pin', 'Find a Baker Listing', 'listing'))}${grp('Account', mi('star', 'My Plan', 'plan') + mi('user', 'Account', 'account'))}<div style="flex:none;padding:2px 2px 8px">${btn('Open Baker Workspace ' + ic('out', 20), 'web:/shop', 'two', d.S ? 'style="min-height:46px"' : '')}</div>`;
    return d.P ? `<button type="button" class="scrim" data-go="studio" aria-label="Close the menu"></button><div class="side" role="dialog" aria-label="Menu">${m}</div>` : `<div class="pad" role="dialog" aria-label="Menu" style="gap:${d.S ? 6 : 16}px;padding-bottom:10px">${m}</div>`;
  },
  cakebox: () => {
    const s = studio(), L = s ? s.list() : [], q = (draft.q || '').toLowerCase(), A = L.filter(x => x.name.toLowerCase().includes(q)), pc = pics();
    return bar(rnd('back', 'Back', 'back'), 'Cake Box', rnd('plus', 'New Cake', 'fresh')) + `<div style="padding:0 ${d.P ? 36 : 18}px 12px;flex:none"><label style="position:relative;display:block"><span style="position:absolute;left:15px;top:13px;color:#57505f;display:flex">${ic('find')}</span><input type="search" name="q" value="${esc(draft.q || '')}" placeholder="Search Your Cakes" aria-label="Search your cakes" autocomplete="off" style="width:100%;height:48px;border-radius:24px;border:1px solid #cfc8da;background:#fff;padding:0 18px 0 48px;font-size:17px"></label></div><div class="pad" id="boxes">${boxes(A, pc, L.length)}</div>`;
  },
  invite: () => !isPro() ? back('Invite a Customer') + center(pic('butterfly', 'Two tier lavender cake with a butterfly', d.P ? 420 : d.S ? 190 : 310), 'Invite Links Come With Pro', 'Send one link. Your customer designs their cake, and it comes straight to you. They never see another baker.', btn('See Plans', 'plan'))
    : back('Invite a Customer') + `<div class="pad" style="gap:${d.S ? 10 : 18}px;align-items:center"><div class="mid" style="display:flex;flex-direction:column;align-items:center;gap:${d.S ? 10 : 18}px;width:100%"><p class="cen mut" style="max-width:480px">Customers who use your link design for you, and never see another baker.</p><div class="card" style="width:${d.P ? 330 : d.S ? 196 : 270}px;height:${d.P ? 500 : d.S ? 270 : 400}px;padding:10px;display:flex;flex-direction:column;gap:6px;border-radius:26px;background:radial-gradient(ellipse at 50% 35%,#fbfbfd,#e4e8ee);flex:none"><div class="cen" style="background:rgba(176,98,118,.13);color:#5a2133;border-radius:14px;padding:6px;font-weight:600;font-size:${d.S ? 14 : 15.5}px;line-height:1.2">Designing for ${esc(bakery())}</div><div style="flex:1;min-height:0;position:relative"><img src="img/butterfly.webp" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:contain"></div><div class="cen mut" style="font-size:15px">What your customer sees</div></div>${invite ? `<div class="card" style="width:100%;max-width:520px;padding:${d.S ? '9px 14px' : '14px 18px'};text-align:center"><p style="font-weight:600;overflow-wrap:anywhere;font-size:16.5px;line-height:1.25">${esc(invite.link.replace(/^https:\/\/(www\.)?/, ''))}</p><p class="mut sm" style="margin-top:3px">Or they can type this code: <b style="color:#221d29;font-weight:600;letter-spacing:.06em">${esc(invite.code)}</b></p></div>` : '<p class="cen mut">Getting your link</p>'}${err}</div></div>${foot(btn(ic('copy') + 'Copy Link', 'copylink', '', invite ? '' : 'disabled') + btn(ic('share') + 'Text or Share', 'sharelink', 'two', invite ? '' : 'disabled'))}`,
  listing: () => {
    if (!isPro()) return back('Find a Baker Listing') + center(pic('sig_rosettower', 'Four tier blush and white rosette cake', d.P ? 420 : d.S ? 200 : 320), 'Find a Baker Comes With Pro', 'Customers near you can find your bakery and see your cakes. Listings start once you are on a paid Pro plan.', btn('See Plans', 'plan'));
    const l = listing || {}; return back('Find a Baker Listing') + form('listing', `<div class="card" style="padding:${d.S ? '8px 14px' : '14px 18px'};display:flex;align-items:center;gap:12px"><div style="flex:1"><span class="lab">Show My Bakery</span><p class="mut sm">Customers nearby can find you</p></div><button type="button" class="sw1" role="switch" aria-checked="${!!l.on}" aria-label="Show my bakery in Find a Baker" data-go="toggle"><i></i></button></div>${l.photo ? `<div style="display:flex;gap:14px;align-items:center"><img class="ph" style="width:${d.S ? 92 : 120}px;height:${d.S ? 92 : 120}px;flex:none" src="${esc(l.photo)}" alt="Your listing photo"><div style="flex:1"><span class="lab">Your Listing Photo</span><p class="mut sm">This is the first photo in your gallery.</p></div></div>` : listing ? `<div class="note">${ic('photo')}<span>Add a cake photo to your gallery in Baker Workspace. Bakeries without one are not shown.</span></div>` : ''}` + fld('Bakery Name', 'name', l.name || bakery(), 'required maxlength="80"') + fld('ZIP Code', 'zip', l.zip || '', 'inputmode="numeric" maxlength="5" autocomplete="postal-code" required') + `<div><span class="lab">How Far Do You Serve?</span><div class="chips" style="margin-top:6px">${[10, 25, 50].map(n => `<button type="button" class="${(l.miles || 25) === n ? 'on' : ''}" aria-pressed="${(l.miles || 25) === n}" data-go="miles:${n}">${n} Miles</button>`).join('')}</div></div><p class="cen mut sm">Never shows your address, phone or prices.</p>${err}${sub('Save')}`);
  },
  plan: () => {
    const y = draft.year, on = planName(), card = (n, p, per, li, main) => `<div class="card" style="padding:${d.S ? '12px 16px' : '18px 20px'};display:flex;flex-direction:column;gap:${d.S ? 7 : 12}px;flex:none;${main ? 'box-shadow:0 0 0 2px #a8546c,0 12px 32px rgba(36,28,44,.09)' : ''}"><div style="display:flex;align-items:baseline;justify-content:space-between;gap:8px"><h2 style="font-size:${d.S ? 23 : 27}px">${n}</h2><div style="white-space:nowrap"><b style="font-size:${d.S ? 22 : 25}px;font-weight:600">${p}</b> <span class="mut">${per}</span></div></div><div style="display:flex;flex-direction:column;gap:${d.S ? 3 : 7}px">${li.map(x => `<div style="display:flex;gap:9px;line-height:1.3;font-size:${d.S ? 16 : 17}px"><span style="color:#a8546c;display:flex">${ic('check', 20)}</span><span>${x}</span></div>`).join('')}</div>${on === n ? `<p class="cen" style="font-weight:600;min-height:44px;display:grid;place-items:center;color:#5a2133">This Is Your Plan</p>` : btn('Choose ' + n, 'web:/pricing', main ? '' : 'two', `style="min-height:${d.S ? 46 : 54}px"`)}</div>`;
    return back('My Plan') + `<div class="pad" style="${d.P ? 'padding:0 110px' : ''}"><div class="${d.S ? '' : 'mid'}" style="display:flex;flex-direction:column;gap:${d.S ? 9 : 20}px;padding-block:2px 8px"><div class="seg" style="display:flex;gap:8px"><button type="button" class="${y ? '' : 'on'}" aria-pressed="${!y}" data-go="month">Monthly</button><button type="button" class="${y ? 'on' : ''}" aria-pressed="${!!y}" data-go="year">Yearly</button></div>${card('Basic', y ? '$149.90' : '$14.99', y ? 'a year' : 'a month', ['The full 3D Studio with every tool', 'Baker Workspace for your orders'])}${card('Pro', y ? '$390' : '$39', y ? 'a year' : 'a month', ['Everything in Basic', 'Your own invite link for customers', 'Your bakery in Find a Baker'], 1)}<p class="cen sm mut">You pay safely on our website, then come right back to the app.</p></div></div><div style="flex:none;padding-bottom:${d.S ? 2 : 8}px">${legal}</div>`;
  },
  over: () => center(pic('sig_rosettower', 'Four tier blush and white rosette cake', d.P ? 520 : d.S ? 250 : 400), plan && plan.trial_used ? 'Your Free Days Are Over' : 'Pick a Plan to Start', plan && plan.trial_used ? 'Your cakes are safe. Pick a plan to open them and keep designing.' : 'Your account does not have a plan yet.', btn('See Plans', 'plan') + btn('Account', 'account', 'two')),
  piper: () => center(`<div style="width:${d.P ? 130 : d.S ? 76 : 104}px;height:${d.P ? 130 : d.S ? 76 : 104}px;border-radius:50%;display:grid;place-items:center;color:#7a2c43;background:radial-gradient(circle at 30% 20%,#fff,#f8dbe2 55%,#ecb9c6);box-shadow:inset 0 1.5px 1px #fff,inset 0 0 0 1px rgba(176,98,118,.4),0 14px 30px rgba(186,104,126,.22);flex:none">${ic('spark', d.P ? 62 : d.S ? 40 : 50)}</div>`, 'Meet Piper, Your AI Helper', 'Piper can look at a cake photo and build it in 3D for you.', btn('Allow', 'photoyes') + btn('Not Now', 'photono', 'two'), list('', '#a8546c', [['photo', 'Your photo goes to Anthropic, an outside AI company that reads it.'], ['spark', 'If you ask Piper for a new cake picture, it also goes to fal.ai and Google, which make the picture.'], ['user', 'Please leave people’s faces out of the picture.']])),
  account: () => back('Account') + `<div class="pad" style="gap:${d.S ? 12 : 22}px;${d.P ? 'padding:20px 130px' : ''}"><div class="card" style="padding:${d.S ? '12px 16px' : '18px 20px'};display:flex;align-items:center;gap:14px;flex:none"><div style="width:54px;height:54px;border-radius:50%;display:grid;place-items:center;background:#fbe3e8;color:#6b2338;flex:none">${ic('user', 28)}</div><div style="min-width:0"><h2>${esc(full())}</h2><p class="mut sm" style="overflow-wrap:anywhere">${esc(mail())}</p></div></div>${grp('Support', mi('help', 'Help', 'help') + mi('flag', 'Report a Problem', 'report'))}${grp('Our Promises', mi('link', 'Privacy Policy', 'web:/privacy') + mi('link', 'Terms of Use', 'web:/terms'))}</div>${foot(btn('Sign Out', 'signout', 'two') + lnk('Delete My Account', 'delete', 'style="color:#a12b4a!important"'))}`,
  delete: () => {
    const c = cust(), pay = !c && renewing(), L = c ? [['', `Your saved cakes and their photos`], ['', 'Your name and email'], ['', 'Your sign-in']] : [['', 'Your saved cakes and photos'], ['', 'Your orders and customer list'], ['', 'Your bakery details and sign-in']];
    return back('Delete My Account') + `<div class="pad" style="${d.P ? 'padding:0 130px' : ''}"><div class="mid" style="display:flex;flex-direction:column;gap:${d.S ? 12 : 20}px;padding-block:8px"><h1 class="cen">${pay ? 'Cancel Your Plan First' : 'Delete Your Account for Good?'}</h1>${pay ? `<p class="cen mut" style="font-size:18px">Your ${planName()} plan is still renewing. Cancel it first so you are never charged again. Then you can delete your account.</p>` : ''}<div class="card" style="padding:16px 20px;display:flex;flex-direction:column;gap:${d.S ? 8 : 12}px"><span class="lab">${pay ? 'Deleting' : 'This'} erases:</span>${L.map(x => `<div style="display:flex;gap:10px"><span style="color:#a12b4a;display:flex">${ic('x', 20)}</span>${x[1]}</div>`).join('')}</div><p class="cen mut">${c ? 'A cake you already sent stays with the baker you sent it to. ' : ''}This cannot be undone.</p>${err}</div></div>` + foot(pay ? `<div class="two2" style="width:100%;${d.P ? 'max-width:600px' : ''}">${btn('Cancel Your Plan First', 'web:/account', '', 'style="font-size:17px!important;padding:8px 12px"')}<button type="button" class="wait" disabled>Delete Everything</button></div><p class="cen sm mut">Delete Everything turns on after you cancel.</p>${btn('Keep My Account', 'back', 'two')}` : btn('Keep My Account', 'back') + btn('Delete Everything', 'deleteall', 'del'));
  },
  gone: () => center(round('check'), 'Your Account Is Deleted', 'Your account and cakes are gone. Thank you for designing with us. You are always welcome back.', btn('Done', 'start')),
  help: () => {
    const Q = [['How do I turn my cake?', 'Drag it with one finger. Pinch with two fingers to zoom in.'], ['Where are my saved cakes?', 'Open the menu and tap Cake Box. The same cakes are in your Baker Workspace.'], ['How do I send a cake to a customer?', 'Open the cake, then tap Share at the top.'], ['How do I change or cancel my plan?', 'Open the menu and tap My Plan. Plans are changed on our website.']], o = draft.qa ?? 0; if (cust()) Q.splice(1, 3, ['Where are my saved cakes?', `Open the menu and tap My Cakes. You can keep up to ${MAX}, free.`], ['How do I get my cake made?', 'Tap Get This Cake Made under your cake. Pick your date, and it goes to the baker you choose.'], ['How much will it cost?', 'Your baker will email you the exact price for your cake.']);
    return back(arg ? 'Report a Problem' : 'Help') + `<form class="pad" data-form="help" novalidate style="gap:${d.S ? 10 : 18}px;${d.P ? 'padding:20px 110px' : ''}">${arg ? '' : `<div class="card" style="overflow:hidden;border-radius:18px;flex:none">${Q.map((q, i) => `<button type="button" class="row" aria-expanded="${i === o}" data-go="qa:${i}"><span>${q[0]}</span><span class="r" style="${i === o ? 'transform:rotate(90deg)' : ''}">${ic('go', 18)}</span></button>${i === o ? `<p class="mut" style="padding:0 14px 12px;line-height:1.35">${q[1]}</p>` : ''}`).join('')}</div>`}<h2 style="margin-top:${d.S ? 2 : 8}px">Send Us a Message</h2>${fld('Email', 'email', mail(), MAIL)}<div class="fld"><label>${arg ? 'What went wrong?' : 'How can we help?'}<textarea name="message" rows="${d.S ? 3 : 6}" maxlength="3500" required></textarea></label></div>${err}<div style="padding-bottom:16px">${sub('Send')}</div></form>`;
  },
  sent: () => center(round('check'), 'Thank You', 'We got your message. We will email you back.', btn('Done', cust() && !me ? 'studio' : 'account')),
  nonet: () => center(round('wifi'), 'No Internet Right Now', `Your cake is safe on this ${d.P ? 'iPad' : 'phone'}. Check your connection, then try again.`, btn('Try Again', 'start'))
};
const boxes = (A, pc, n) => A.length ? `<div class="box">${A.map(x => { const id = x.design && x.design.sid, p = pc[id]; return `<div class="card" style="padding:8px 8px 4px"><button type="button" class="pic" data-go="open:${esc(x.name)}" aria-label="Open ${esc(x.name)}">${p ? `<img src="${p}" alt="">` : sketch(x.design)}</button><div style="display:flex;align-items:center;min-height:48px"><span style="flex:1;min-width:0;font-weight:600;font-size:16px;line-height:1.2;padding-left:5px;overflow-wrap:anywhere">${esc(x.name)}</span><button type="button" class="rnd" style="width:44px;height:44px;box-shadow:none;background:none" aria-label="More for ${esc(x.name)}" data-go="more:${esc(x.name)}">${ic('more', 22)}</button></div></div>`; }).join('')}</div>`
  : `<div class="mid cen" style="padding:30px 10px"><h2>${n ? 'No Cake by That Name' : 'Your Cake Box Is Empty'}</h2><p class="cen mut" style="margin-top:8px">${n ? 'Try a shorter word.' : 'Design a cake, then tap Save This Cake in the menu.'}</p></div>`;

// ---- moving between screens
const studio = () => { const f = $('#studio iframe'); try { const s = f && f.contentWindow.DCSStudio; return s && s.ready() ? s : null; } catch (e) { return null; } };
function paint() {
  size(); app.className = 'app gA ' + (d.P ? 'P' : d.S ? 'S' : 'L') + (now === 'studio' ? ' off' : '') + ((now === 'menu' || now === 'custmenu') && d.P || now === 'save' ? ' over' : '');
  app.innerHTML = SC[now](); $('#studio').hidden = !(now === 'studio' || (now === 'menu' || now === 'custmenu') && d.P || now === 'save' || now === 'load'); line9();
  $('#studio').inert = now !== 'studio';
}
function go(s, a = null, o = {}) { if (!o.stay && now && now !== s && !['load', 'code'].includes(now)) trail.push([now, arg]); if (o.root) trail = []; now = s; $('#say').classList.remove('on'); arg = a; paint(); const f = o.focus && app.querySelector(o.focus); if (f) f.focus(); }
function goBack() { let t = trail.pop(); while (t && (t[0] === now || ['load', 'piper', 'badinvite', 'save', 'custsent'].includes(t[0]))) t = trail.pop(); if (!t) t = [cust() ? 'studio' : me ? (tier() ? 'studio' : 'over') : 'welcome', null]; now = t[0]; arg = t[1]; paint(); }
let sayT = 0; const say = (t, ms = 3200) => { const s = $('#say'); s.textContent = t; s.classList.add('on'); clearTimeout(sayT); sayT = setTimeout(() => s.classList.remove('on'), ms); };
const fail = (e, el) => { const t = API.offline(e) ? 'We could not connect. Check your internet and try again.' : (e && e.message) || 'Something went wrong. Please try again.'; const p = (el || app).querySelector('.err'); if (p) { p.textContent = t; p.scrollIntoView({ block: 'nearest' }); } else say(t, 5000); };
const ask = (h, t, yes, no = 'Keep It', bad = true) => new Promise(r => { const a = $('#ask'), was = document.activeElement; a.innerHTML = `<div class="card app gA" role="alertdialog" aria-modal="true" aria-labelledby="askT"><h1 class="cen" id="askT" style="font-size:25px">${h}</h1><p class="cen mut">${t}</p><div style="display:flex;flex-direction:column;gap:10px;margin-top:6px"><button type="button" class="btn ${bad ? '' : 'two'}" data-n>${no}</button><button type="button" class="btn ${bad ? 'del' : ''}" data-y>${yes}</button></div></div>`; a.hidden = false; a.querySelector('[data-n]').focus(); const end = v => { a.hidden = true; a.innerHTML = ''; if (was && was.isConnected) was.focus(); r(v); }; a.querySelector('[data-n]').onclick = () => end(false); a.querySelector('[data-y]').onclick = () => end(true); a.onkeydown = e => { if (e.key === 'Escape') end(false); }; });

// ---- opening
async function start() {
  if (cust()) return startCustomer();
  go('load', null, { root: true });
  try {
    me = await API.session(); if (!me) { me = null; return go(mem.get('seen') ? 'signin' : 'welcome', null, { root: true }); }
    plan = await API.plan(); if (!plan) throw new TypeError('offline');
    const t = tier() && !plan.plan ? await API.trial().catch(() => null) : null; me.days = t && t.days;
  } catch (e) { if (API.offline(e)) return go('nonet', null, { root: true }); me = null; go('signin', null, { root: true }); return fail(e); }
  mem.set('seen', 1);
  if (!tier()) { $('#studio').innerHTML = ''; return go('over', null, { root: true }); }
  openStudio();
}
function openStudio() {
  const m = cust() ? 'c' : 'b'; if (studio() && mode3 === m) return go('studio', null, { root: true });
  ready = false; mode3 = m; $('#studio').innerHTML = `<iframe title="Your 3D cake" src="studio.html${m === 'c' ? '?customer=1' : ''}" allow="fullscreen"></iframe>`;
  setTimeout(() => { if (!ready && now === 'load') go('nonet', null, { root: true }); }, 60000);
}
async function entered() {
  const st = await API.twoStep().catch(() => null);
  if (st && st.needCode) { const f = st.verified.find(x => x.factor_type === 'totp'); if (!f) { await API.signOut(); throw new Error('This account uses text codes. Please sign in on our website.'); } draft.factor = f.id; return go('code', { step: 2 }, { focus: '[name=code]' }); }
  draft = {}; mem.set('role', null); return start();
}
function forget() { ['pics', 'photook', 'bakery', 'role', 'invite', 'notnow', 'shot', 'tagged', 'job', 'cmail'].forEach(k => mem.set(k, null)); ['dcs-designs', 'dcs-gone', 'dcs-autosave', 'dcs-rates'].forEach(k => localStorage.removeItem(k)); $('#studio').innerHTML = ''; me = plan = listing = invite = cakes = swapFor = null; job = {}; draft = {}; }

// ---- forms
const FORMS = {
  async signin(v) { if (!okMail(v.email)) throw new Error('Check your email address.'); if (!v.password) throw new Error('Type your password.'); mem.set('email', v.email); await API.signIn(v.email, v.password); await entered(); },
  async code(v) { const c = v.code.replace(/\D/g, ''); if (c.length < 6) throw new Error('Type the whole code.'); if (arg && arg.step) { await API.checkTwoStep(draft.factor, c); draft = {}; return start(); } await API.checkCode(draft.email, c); if (arg && arg.cust) return signedIn(arg.cust); await entered(); },
  async trial(v) { Object.assign(draft, v); if (!v.first) throw new Error('Add your first name.'); if (!v.last) throw new Error('Add your last name.'); if (!okMail(v.email)) throw new Error('Check your email address.'); if (!v.business) throw new Error('Add your business name. Your own name is fine.'); await API.startTrial(v); mem.set('email', v.email); mem.set('bakery', v.business); await API.sendCode(v.email); go('code', null, { focus: '[name=code]' }); },
  async help(v) { if (!okMail(v.email)) throw new Error('Check your email address.'); if (v.message.length < 3) throw new Error('Type your message first.'); await API.help({ name: me ? full() : 'App customer', email: v.email, message: (arg === 'baker' ? `Problem with a baker, ${(job.baker || {}).name}: ` : arg === 'report' ? 'Problem: ' : '') + v.message }); go('sent', null, { stay: true }); },
  async listing(v) { if (!v.name) throw new Error('Add your bakery name.'); if (!/^\d{5}$/.test(v.zip)) throw new Error('Type your 5-digit ZIP code.'); listing = { ...(listing || {}), name: v.name, zip: v.zip, miles: (listing && listing.miles) || 25 }; await API.saveListing(listing); goBack(); say('Your listing is saved.'); }
};
app.addEventListener('submit', async e => {
  e.preventDefault(); const f = e.target, b = f.querySelector('[type=submit]'); if (b.classList.contains('busy')) return;
  const p = f.querySelector('.err'); if (p) p.textContent = ''; b.classList.add('busy'); const t = b.innerHTML; b.textContent = 'One Moment'; if (document.activeElement) document.activeElement.blur();
  try { await FORMS[f.dataset.form](Object.fromEntries([...new FormData(f)].map(([k, v]) => [k, k === 'password' ? v : String(v).trim()]))); } catch (x) { fail(x, f); }
  b.classList.remove('busy'); b.innerHTML = t;
});
app.addEventListener('input', e => { if (e.target.name === 'q') { draft.q = e.target.value; const L = studio() ? studio().list() : []; $('#boxes').innerHTML = boxes(L.filter(x => x.name.toLowerCase().includes(draft.q.toLowerCase())), pics(), L.length); } });
const typed = () => { const f = app.querySelector('form'); if (f) for (const [k, v] of new FormData(f)) if (k !== 'password') draft[k] = String(v).trim(); };

// ---- buttons
const ACT = {
  back: goBack, start, signin() { typed(); go('signin'); }, trial() { typed(); go('trial'); },
  async mailcode(x, b) { typed(); if (!okMail(draft.email || '')) return fail(new Error('Type your email first, then tap Email Me a Code.')); await hold(b, async () => { mem.set('email', draft.email); await API.sendCode(draft.email); go('code', null, { focus: '[name=code]' }); }); },
  async newcode(x, b) { await hold(b, async () => { await (arg && arg.cust ? API.customerCode(draft.email) : API.sendCode(draft.email)); say('We sent a new code.'); }); },
  async forgot(x, b) { typed(); if (!okMail(draft.email || '')) return fail(new Error('Type your email first, then tap Forgot Password.')); await hold(b, async () => { await API.forgot(draft.email); say('Check your email for a link to make a new password.', 6000); }); },
  studio() { go('studio', null, { root: true }); },
  save() { const s = studio(); if (!s) return; go('studio', null, { root: true }); setTimeout(() => { s.save(); keepPic(); }, 120); },
  fresh() { go('studio', null, { root: true }); studio().fresh(); }, themes() { go('studio', null, { root: true }); studio().readyMade(); }, photo() { go('studio', null, { root: true }); setTimeout(() => studio().photo(), 150); },
  async cakebox() { draft.q = ''; if (studio()) keepOwn(); go('cakebox'); try { await studio().pull(); if (now === 'cakebox' && !draft.q) $('#boxes').innerHTML = boxes(studio().list(), pics(), studio().list().length); } catch (e) { } },
  open(n) { const x = studio().list().find(y => y.name === n); if (!x) return; go('studio', null, { root: true }); studio().open(x); setTimeout(keepOwn, 4500); },
  async more(n) {
    const x = studio().list().find(y => y.name === n); if (!x) return; const a = $('#ask'), was = document.activeElement;
    a.innerHTML = `<div class="card app gA" role="dialog" aria-modal="true" aria-label="${esc(n)}"><h1 class="cen" style="font-size:25px">${esc(n)}</h1><p class="cen mut">Saved ${new Date(x.at).toLocaleDateString(undefined, { month: 'long', day: 'numeric' })}</p><div style="display:flex;flex-direction:column;gap:10px;margin-top:6px"><button type="button" class="btn" data-k="open">Open</button><button type="button" class="btn two" data-k="copy">Make a Copy</button><button type="button" class="btn del" data-k="del">Delete</button><button type="button" class="lnk" data-k="">Close</button></div></div>`; a.hidden = false; a.querySelector('button').focus();
    a.onclick = async e => { const b = e.target.closest('[data-k]'); if (!b && e.target !== a) return; a.hidden = true; a.onclick = null; a.innerHTML = ''; const k = b && b.dataset.k; if (k === 'open') ACT.open(n); else if (k === 'copy') { go('studio', null, { root: true }); studio().open(x, true); } else if (k === 'del') { if (await ask('Delete This Cake?', `“${esc(n)}” will be gone for good, here and in your Baker Workspace.`, 'Delete')) { studio().del(n); const p = pics(); delete p[x.design.sid]; mem.set('pics', p); paint(); say('Deleted.'); } } else if (was && was.isConnected) was.focus(); };
  },
  async invite() { go('invite'); if (!isPro() || invite) return; try { invite = await API.invite(); if (now === 'invite') paint(); } catch (e) { fail(API.offline(e) ? e : new Error('We could not get your link. Please try again later.')); } },
  async copylink() { try { await navigator.clipboard.writeText(invite.link); say('Link copied.'); } catch (e) { say('Press and hold the link to copy it.'); } },
  async sharelink() { const t = { title: bakery(), text: `Design your cake with ${bakery()} in 3D.`, url: invite.link }; if (API.native()) { try { await API.shareLink(t); } catch (e) { } } else if (navigator.share) { try { await navigator.share(t); } catch (e) { } } else ACT.copylink(); },
  async listing() { go('listing'); if (!isPro() || listing) return; try { listing = await API.listing() || {}; if (now === 'listing') paint(); } catch (e) { fail(API.offline(e) ? e : new Error('We could not open your listing. Please try again later.')); } },
  toggle(x, b) { listing = { ...(listing || {}), on: b.getAttribute('aria-checked') !== 'true' }; b.setAttribute('aria-checked', listing.on); },
  miles(n, b) { listing = { ...(listing || {}), miles: +n }; app.querySelectorAll('.chips button').forEach(c => { c.classList.toggle('on', c === b); c.setAttribute('aria-pressed', c === b); }); },
  plan() { go('plan'); }, month() { draft.year = false; paint(); }, year() { draft.year = true; paint(); },
  custback() { mem.set('role', 'customer'); mem.set('seen', 1); back9 = true; startCustomer(); }, account() { if (now === 'sent') trail = trail.filter(t => t[0] !== 'help' && t[0] !== 'account'); go('account'); }, help() { go('help'); }, report() { go('help', 'report'); }, qa(i) { draft.qa = draft.qa === +i || (draft.qa === undefined && +i === 0) ? -1 : +i; paint(); },
  async signout(x, b) { const s = studio(); if (s && !cust() && !s.saved() && s.list().length && !(await ask('Sign Out Now?', 'Some cakes on this device are not in your account yet. Signing out removes them from this device.', 'Sign Out', 'Stay Signed In'))) return; await hold(b, async () => { const c = cust(); await API.signOut(); forget(); go(c ? 'welcome' : 'signin', null, { root: true }); }); },
  delete() { go('delete'); },
  async deleteall(x, b) { if (!(await ask('Are You Sure?', 'Everything will be erased right away. We cannot bring it back.', 'Yes, Delete Everything', 'Keep My Account'))) return; await hold(b, async () => { try { await API.deleteAccount(mail()); } catch (e) { if (e.code === 'plan') { plan = { ...plan, plan: plan.plan || 'orders', status: 'active', cancel_at_end: false }; return paint(); } throw e; } try { await API.signOut(); } catch (e) { } forget(); mem.set('email', null); go('gone', null, { root: true }); }); },
  photoyes() { mem.set('photook', 1); endPhoto(true); }, photono() { endPhoto(false); },
  web(p) { API.open(p); }
};
const keepOwn = () => { const s = studio(); if (s && s.list().some(x => x.design.sid === s.sid())) keepPic(); };
async function hold(b, f) { if (b.classList.contains('busy')) return; b.classList.add('busy'); try { await f(); } catch (e) { fail(e); } b.classList.remove('busy'); }
app.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (!b || b.disabled) return; const g = b.dataset.go, i = g.indexOf(':'), k = i < 0 ? g : g.slice(0, i); ACT[k](i < 0 ? '' : g.slice(i + 1), b); });
app.addEventListener('touchstart', () => { }, { passive: true });
const endPhoto = v => { const w = photoWait; photoWait = null; go('studio', null, { root: true }); if (w) w(v); };

// The free customer side. build.py puts this inside app.js, so it uses the same pieces. Nothing here ever shows a price, a phone number,
// an address, dietary tags or Piper, and a customer invited by a baker never sees another baker.
const cust = () => CUSTOMERS && mem.get('role') === 'customer';
const MAX = 3, DAYS = 7;
let cakes = null, job = mem.get('job') || {}, found = [], gallery = null, swapFor = null, calAt = null;
const keepJob = () => mem.set('job', job);
const inv = () => cust() ? mem.get('invite') : null;
const shot = () => mem.get('shot') || '';
const day = s => { const [y, m, n] = s.split('-').map(Number); return new Date(y, m - 1, n); }, iso = t => `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;
const soonest = () => { const t = new Date(); t.setHours(0, 0, 0, 0); t.setDate(t.getDate() + DAYS); return t; };
const PROMISE = 'Your 3D cake is an inspiration design. Your baker will confirm exact pricing and availability.';
const mine = h => shot() ? `<img src="${shot()}" alt="Your cake" style="display:block;height:${h}px;width:auto;max-width:100%;object-fit:cover;border-radius:24px;flex:none;box-shadow:0 12px 32px rgba(36,28,44,.09)">` : pic('butterfly', 'A 3D cake', h);
const thumb = (c, st) => `<div style="background:radial-gradient(ellipse at 50% 35%,#f8f9fb,#e4e8ee);border-radius:15px;position:relative;overflow:hidden;flex:none;${st}">${c.pic ? `<img src="${esc(c.pic)}" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover">` : `<div style="position:absolute;inset:8px">${sketch(c.design)}</div>`}</div>`;
const sheet = (id, h) => d.P ? `<div class="veil"></div><form class="sheet" data-form="${id}" novalidate style="left:150px;right:150px;bottom:auto;top:330px;border-radius:30px;padding:34px 40px 24px;gap:14px;box-shadow:0 24px 60px rgba(36,28,44,.2)">${h}</form>` : `<div class="veil"></div><form class="sheet" data-form="${id}" novalidate style="padding:24px 22px calc(12px + env(safe-area-inset-bottom));gap:${d.S ? 12 : 16}px">${h}</form>`;
const split = (p, h) => d.P ? `<div class="pad" style="flex-direction:row;gap:30px;padding:10px 36px 0;align-items:center"><div style="flex:1;min-width:0;height:520px;position:relative">${p}</div><div class="card" style="width:424px;padding:26px;display:flex;flex-direction:column;gap:18px;flex:none">${h}</div></div>` : `<div class="pad"><div class="${d.S ? '' : 'mid'}" style="display:flex;flex-direction:column;gap:${d.S ? 8 : 16}px;padding-bottom:4px">${h}</div></div>`;
const bigPic = () => shot() ? `<img src="${shot()}" alt="Your cake" style="position:absolute;inset:0;margin:auto;max-width:100%;max-height:100%;border-radius:24px;box-shadow:0 12px 32px rgba(36,28,44,.09)">` : '';
const when = () => job.date ? day(job.date).toLocaleDateString('en-US', { weekday: d.P ? 'long' : 'short', month: 'long', day: 'numeric' }) : '';
const calendar = () => {
  const lo = soonest(), at = calAt ? day(calAt) : job.date ? day(job.date) : lo, y = at.getFullYear(), m = at.getMonth(), n = new Date(y, m + 1, 0).getDate(), gap = new Date(y, m, 1).getDay(), last = new Date(lo.getFullYear() + 2, lo.getMonth(), 1);
  let h = ['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(x => `<b aria-hidden="true">${x}</b>`).join('') + '<span></span>'.repeat(gap);
  for (let i = 1; i <= n; i++) { const t = new Date(y, m, i), s = iso(t), l = t.toLocaleDateString('en-US', { month: 'long', day: 'numeric' }); h += t < lo ? `<button type="button" class="off" disabled aria-label="${l}, too soon">${i}</button>` : `<button type="button" class="${s === job.date ? 'on' : ''}" aria-pressed="${s === job.date}" aria-label="${l}" data-go="date:${s}">${i}</button>`; }
  const arrow = (k, l, s, off) => `<button type="button" aria-label="${l}" data-go="month9:${s}" ${off ? 'disabled' : ''} style="width:44px;height:${d.S ? 34 : 44}px;border:0;background:none;padding:0;display:grid;place-items:center;${off ? 'opacity:.3' : ''}">${ic(k)}</button>`;
  return `<div style="display:flex;justify-content:space-between;align-items:center;height:${d.S ? 34 : 44}px">${arrow('back', 'Month before', iso(new Date(y, m - 1, 1)), new Date(y, m, 1) <= lo)}<b style="font-weight:600;font-size:18px" aria-live="polite">${at.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</b>${arrow('go', 'Next month', iso(new Date(y, m + 1, 1)), new Date(y, m, 1) >= last)}</div><div class="cal">${h}</div>`;
};

Object.assign(SC, {
  // 1A
  invitecode: () => back('') + form('invitecode', head('Your Baker’s Code', 'Type the code your baker gave you. Your cake will go straight to them.') + `<div class="fld"><label style="text-align:center">Your Code<input class="code" name="code" autocapitalize="characters" autocomplete="off" autocorrect="off" spellcheck="false" maxlength="8" required style="margin-top:6px;display:block;text-transform:uppercase"></label></div>` + err + sub('Continue')),
  // 3
  badinvite: () => center(pic('butterfly', 'Two tier lavender cake with a butterfly', d.P ? 380 : d.S ? 210 : 300), 'This Invite Isn’t Working', 'Ask your baker for a new link. You can keep designing while you wait, and your cake stays safe.', btn('Try Again', 'invitecode') + btn('Keep Designing', 'keep', 'two')),
  // 5
  save: () => sheet('custmail', `<h1 class="cen">Save Your Cake</h1><p class="cen mut" style="font-size:18px">Your cake looks beautiful. Add your email and it will be here when you come back. You can keep up to ${MAX} cakes, free.</p>${fld('Email', 'email', draft.email || mem.get('cmail') || '', MAIL)}${err}${sub(ic('mail') + 'Email Me a Code')}<div class="cen">${lnk('Not Now', 'notnow')}</div>`),
  custsign: () => back('') + form('custmail', head('Welcome Back', 'Type your email and we will send you a code.') + fld('Email', 'email', draft.email || mem.get('cmail') || '', MAIL) + err + sub(ic('mail') + 'Email Me a Code')),
  // 7
  mycakes: () => {
    const C = cakes || [], pick = swapFor, bt = 'style="min-height:44px;font-size:16.5px!important;padding:4px 10px"';
    const one = c => { const a = pick ? btn('Replace', 'swap:' + esc(c.id), 'two', bt) : btn('Open', 'opencake:' + esc(c.id), 'two', bt), t = pick ? '' : `<button type="button" class="rnd" style="width:44px;height:44px;box-shadow:none;background:none" aria-label="Delete ${esc(c.name)}" data-go="delcake:${esc(c.id)}">${ic('trash', 20)}</button>`, w = `Saved ${new Date(c.at).toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}`;
      return d.P ? `<div class="card" style="padding:12px">${thumb(c, 'height:300px')}<div style="display:flex;align-items:center;margin-top:8px;min-height:60px"><div style="flex:1;min-width:0;padding-left:4px"><h2 style="font-size:21px;overflow-wrap:anywhere">${esc(c.name)}</h2><p class="mut sm">${w}</p></div>${t}</div><div style="margin-top:10px">${a}</div></div>` : `<div class="card" style="padding:10px;display:flex;gap:14px;align-items:center;flex:none">${thumb(c, `width:${d.S ? 122 : 150}px;height:${d.S ? 122 : 168}px`)}<div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:3px"><h2 style="overflow-wrap:anywhere">${esc(c.name)}</h2><p class="mut sm">${w}</p><div style="display:flex;gap:6px;align-items:center;margin-top:5px">${a}${t}</div></div></div>`; };
    const full = C.length >= MAX;
    return back(pick ? 'Pick One to Replace' : 'My Cakes') + `<div class="pad" style="gap:${d.S ? 10 : 14}px"><p class="cen mut">${pick ? `Your ${MAX} free spots are full. The cake you pick is replaced by “${esc(pick.name)}.”` : cakes ? `${C.length} of ${MAX} free cakes saved` : 'Getting your cakes'}</p>${C.length ? `<div class="${d.P ? 'row9' : ''}" style="display:flex;${d.P ? '--n:3' : 'flex-direction:column'};gap:${d.S ? 10 : 14}px;${d.P ? 'margin-block:auto' : ''};padding-bottom:10px">${C.map(one).join('')}</div>` : cakes ? `<div class="mid cen" style="padding:20px 10px">${pic('butterfly', '', d.S ? 180 : 260)}<h2 style="margin-top:14px">No Saved Cakes Yet</h2><p class="cen mut" style="margin-top:6px">Design a cake, then tap Save This Cake in the menu.</p></div>` : ''}${err}</div>` + foot(pick ? btn('Keep All ' + MAX, 'keepall') : btn(ic('plus') + 'New Cake', 'newcake'));
  },
  // 8
  custphoto: () => back('Save Photo') + `<div class="pad" style="align-items:center"><div class="mid card" style="width:auto;max-width:100%;padding:0;overflow:hidden;flex:none"><img src="${esc(arg || shot())}" alt="Your cake, with Designed on Dream Cake Studio in the corner" style="display:block;max-width:100%;height:auto;max-height:${Math.round(d.h * (d.P ? .66 : d.S ? .56 : .6))}px"></div></div>${foot(btn(ic('save') + 'Save to ' + (d.P ? 'iPad' : 'Phone'), 'savepic') + btn(ic('share') + 'Text or Share', 'savepic', 'two'))}`,
  // 9
  made: () => back('Get This Cake Made') + `<form data-form="made" novalidate style="display:contents">` + split(bigPic(), `<span class="lab">When is your event?</span><div class="card" id="cal" style="padding:${d.S ? '2px 6px 4px' : '8px 10px 12px'};box-shadow:0 2px 10px rgba(36,28,44,.05);background:#fff">${calendar()}</div><p class="sm mut">${d.S ? 'Bakers need 7 days, so sooner dates are gray.' : 'Bakers need at least 7 days, so sooner dates are grayed out.'}</p><div class="${inv() ? '' : 'two2'}">${fld('Guests, About', 'guests', job.guests || '', 'inputmode="numeric" maxlength="4" autocomplete="off" required')}${inv() ? '' : fld('ZIP Code', 'zip', job.zip || '', 'inputmode="numeric" maxlength="5" autocomplete="postal-code" required')}</div>${d.S ? '' : `<div class="note">${ic('cake')}<span>${PROMISE}</span></div>`}${err}`) + `<div class="foot" style="${d.S ? 'padding:6px 18px 12px;gap:8px' : ''}">${d.S ? `<p class="cen" style="font-size:15px;line-height:1.3;color:#5a2133">${PROMISE}</p>` : ''}${sub('Next')}</div></form>`,
  // 10
  bakers: () => back('Bakers Near You') + `<div class="pad" style="gap:${d.S ? 8 : 12}px;padding-bottom:10px"><p class="cen mut" style="flex:none">Near ${esc(job.zip)}. Tap a baker to see their cakes.</p><div class="${d.P ? 'row9' : ''}" style="display:flex;--n:2;${d.P ? '' : 'flex-direction:column;'}gap:${d.S ? 8 : 12}px">${found.map((b, i) => { const w = `${esc(b.town)}${d.P ? ' · ' : '<br>'}${away(b.miles)}`, g = btn('See Their Cakes', 'baker:' + i, 'two', `style="min-height:${d.P ? 48 : 44}px;${d.P ? '' : 'font-size:16.5px!important;padding:4px 10px'}"`); return d.P ? `<div class="card" style="padding:12px;display:flex;flex-direction:column;gap:10px"><img class="ph" style="height:300px" src="${esc(b.photo)}" alt="Cake by ${esc(b.name)}"><div class="cen"><h2>${esc(b.name)}</h2><p class="mut">${w}</p></div>${g}</div>` : `<div class="card" style="padding:10px;display:flex;gap:13px;align-items:center"><div style="width:${d.S ? 116 : 132}px;height:${d.S ? 116 : 132}px;flex:none"><img class="ph" src="${esc(b.photo)}" alt="Cake by ${esc(b.name)}"></div><div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:${d.S ? 2 : 4}px"><h2 style="font-size:${d.S ? 19 : 21}px;overflow-wrap:anywhere">${esc(b.name)}</h2><p class="mut sm">${w}</p>${g}</div></div>`; }).join('')}</div></div>`,
  // 10A
  bakercakes: () => { const b = job.baker || {}; return back(esc(b.name || '')) + `<div class="pad" style="gap:${d.S ? 8 : 12}px"><p class="cen mut">${esc(b.town || '')} · Real cakes they made</p>${gallery ? `<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:${d.S ? 8 : 12}px;${d.P ? 'width:620px;align-self:center' : ''}">${gallery.map((g, i) => `<img class="ph" style="aspect-ratio:${d.S ? '1.12' : '1/1.04'};height:auto" src="${esc(g)}" alt="Cake ${i + 1} by ${esc(b.name)}">`).join('')}</div>` : '<p class="cen mut mid">Getting their cakes</p>'}${err}</div><div class="foot" style="padding-bottom:6px">${btn('Choose This Baker', 'choose')}${lnk('Report a Problem', 'reportbaker')}</div>`; },
  // 11
  nobakers: () => back('') + center(mine(d.P ? 440 : d.S ? 210 : 330), 'No Bakers Near You Yet', 'We don’t have a baker near you yet. Text your cake to a local baker you love.', btn(ic('text') + 'Text My Cake', 'textcake') + btn(ic('photo') + 'Save Photo', 'custphoto', 'two')),
  // 12
  check: () => {
    const b = job.baker || {}, n = esc(b.name), t = `<div style="display:flex;flex-direction:column;gap:${d.S ? 3 : 7}px;font-weight:600;font-size:16.5px"><div style="display:flex;gap:8px;align-items:center">${ic('cal', 20)}${when()}</div><div style="display:flex;gap:8px;align-items:center">${ic('people', 20)}About ${esc(job.guests)} guest${+job.guests === 1 ? '' : 's'}</div></div>`;
    const p = `<div class="card" style="position:${d.P ? 'absolute;inset:0' : 'relative;width:150px;height:150px;flex:none'};overflow:hidden">${shot() ? `<img src="${shot()}" alt="Your cake" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover">` : ''}</div>`;
    return back('Check and Send') + `<form data-form="send" novalidate style="display:contents">` + split(bigPic(), `${d.P ? `<div><h2>${n}</h2><p class="mut" style="margin-bottom:10px">${esc(b.town)}</p>${t}</div>` : `<div style="display:flex;gap:14px;align-items:center">${p}<div style="min-width:0"><h2 style="overflow-wrap:anywhere">${n}</h2><p class="mut sm" style="margin:2px 0 8px">${esc(b.town)}</p>${t}</div></div>`}<div class="two2">${fld('First Name', 'first', draft.first || job.first || '', 'autocomplete="given-name" autocapitalize="words" maxlength="60" required')}${fld('Last Name', 'last', draft.last || job.last || '', 'autocomplete="family-name" autocapitalize="words" maxlength="60" required')}</div>${me ? `<div><span class="lab">Email</span><p style="overflow-wrap:anywhere">${esc(mail())}</p></div>` : fld('Email', 'email', draft.email || mem.get('cmail') || '', MAIL)}<div class="note">${ic('mail')}<span>Only ${n} will get your cake, date, guest count, name and email.</span></div>${d.S ? '' : `<p class="sm mut">${me ? '' : 'First time here? We email you a quick code before anything is sent. '}${PROMISE}</p>`}${err}`) + `<div class="foot">${d.S && !me ? '<p class="cen mut" style="font-size:15px;line-height:1.3;margin-bottom:5px">First time here? We email you a quick code before anything is sent.</p>' : ''}${sub('Send to ' + n)}</div></form>`;
  },
  // 13
  custsent: () => center(mine(d.P ? 460 : d.S ? 230 : 350) + `<div style="width:56px;height:56px;border-radius:50%;display:grid;place-items:center;color:#4a1526;background:linear-gradient(180deg,#fce2e8,#f0c2cd);box-shadow:inset 0 0 0 1.5px #a8546c;flex:none">${ic('check', 30)}</div>`, 'Your Cake Is on Its Way', `Your cake is on its way to ${esc(((job.baker || {}).name || '').replace(/\.$/, ''))}. They will email you about exact pricing and availability.`, btn('Keep Designing', 'keep')),
  // 14
  custmenu: () => {
    const m = `<div class="bar" style="padding:2px 4px"><div style="flex:1;min-width:0"><h2>Menu</h2><p class="mut sm" style="overflow-wrap:anywhere">${me ? esc(mail()) : inv() ? 'Designing for ' + esc(inv().name) : 'Design for free'}</p></div>${rnd('x', 'Close', 'studio')}</div>${grp('Cakes', mi('save', 'Save This Cake', 'custsave') + mi('box', 'My Cakes', 'mycakes') + mi('plus', 'New Cake', 'newcake') + mi('photo', 'Save Photo', 'custphoto'))}${grp('You', mi('user', me ? 'Account' : 'Sign In', me ? 'account' : 'custsign') + mi('help', 'Help', 'help') + (inv() ? '' : mi('link', 'I Have a Baker’s Code', 'invitecode')))}${grp('Bakers', mi('swap', 'Switch to Baker Sign-In', 'tobaker'))}`;
    return d.P ? `<button type="button" class="scrim" data-go="studio" aria-label="Close the menu"></button><div class="side" role="dialog" aria-label="Menu">${m}</div>` : `<div class="pad" role="dialog" aria-label="Menu" style="gap:${d.S ? 12 : 20}px;padding-bottom:10px">${m}</div>`;
  }
});
const away = n => n < 1 ? 'Less than a mile away' : `${Math.round(n)} mile${Math.round(n) === 1 ? '' : 's'} away`;

// ---- who they are, and their cakes
// pictures of the cake, taken while it is still on the screen: plain, with the corner words, and a small one for My Cakes
const take = () => { const s = studio(); if (!s) return; const p = s.card(false); if (p) { mem.set('shot', p); mem.set('tagged', s.card(true)); small9 = s.snap(); } };
let small9 = '';
async function startCustomer() {
  go('load', null, { root: true }); plan = null; cakes = null;
  try { me = await API.session(); } catch (e) { me = null; }
  openStudio();
  if (me) API.cakes().then(c => { cakes = c; if (now === 'mycakes') paint(); }).catch(() => { });
  const i = inv(); if (i && i.code) API.openInvite(i.code).then(v => { if (v) mem.set('invite', { ...v, code: i.code }); else { mem.set('invite', null); line9(); if (now === 'studio') go('badinvite'); else if (now === 'load') bad9 = true; } line9(); }).catch(() => { });
}
/* "Designing for [Bakery]" sits above the Studio's own top bar; the Studio is told the screen starts that much lower */
function line9() { const e = $('#line'), i = inv(), on = !!i && ['studio', 'save', 'custmenu'].includes(now) && !(now === 'custmenu' && !d.P), had = e.hidden; if (i) e.textContent = 'Designing for ' + i.name; e.hidden = !on; if (i) { if (!had || on) lineH = on ? e.offsetHeight + 16 : lineH; } else lineH = 0; const s = studio(); if (s) s.safe(); }
let lineH = 0;
async function saveCake(into) {
  const s = studio(), c = { ...s.cake(), pic: small9 }; if (!cakes) cakes = await API.cakes();
  const has = cakes.find(x => x.id === c.id);
  if (!has && !into && cakes.length >= MAX) { swapFor = c; go('mycakes'); return false; }
  if (into) { await API.deleteCake(into); cakes = cakes.filter(x => x.id !== into); }
  await API.saveCake(c); cakes = [{ ...c, at: Date.now() }, ...cakes.filter(x => x.id !== c.id)]; swapFor = null; return true;
}
const saidSaved = () => { go('studio', null, { root: true }); say('Your cake is saved.'); };
async function signedIn(next) {
  const st = await API.twoStep().catch(() => null);
  if (st && st.needCode) { await API.signOut(); throw new Error('That email belongs to a baker account. Use Switch to Baker Sign-In in the menu.'); }
  me = await API.session(); mem.set('cmail', mail()); const s = studio(); if (s) s.look(0); cakes = await API.cakes().catch(() => null);
  if (next === 'send') return sendIt();
  if (next === 'save') { if (await saveCake()) saidSaved(); return; }
  trail = []; go(cakes && cakes.length ? 'mycakes' : 'studio', null, { stay: true });
}
async function sendIt() {
  const s = studio(), c = s.cake(), b = job.baker;
  await API.sendCake({ baker: b.id, code: (inv() || {}).code || '', date: job.date, guests: +job.guests, zip: inv() ? '' : job.zip, first: job.first, last: job.last, cake: c.id, name: c.name, design: c.design, pic: shot() });
  go('custsent', null, { root: true }); job = { first: job.first, last: job.last, zip: job.zip, baker: b }; keepJob();
}
async function findBakers() { found = await API.findBakers(job.zip); go(found.length ? 'bakers' : 'nobakers'); }

async function useCode(c) { const i = await API.openInvite(c); if (!i) return go('badinvite'); mem.set('role', 'customer'); mem.set('seen', 1); mem.set('invite', { ...i, code: i.code || c }); if (studio() && mode3 === 'c') return go('studio', null, { root: true }); return startCustomer(); }

Object.assign(FORMS, {
  async custmail(v) { if (!okMail(v.email)) throw new Error('Check your email address.'); draft.email = v.email; await API.customerCode(v.email); go('code', { cust: now === 'save' ? 'save' : 'signin' }, { focus: '[name=code]' }); },
  async invitecode(v) { const c = v.code.replace(/[^a-z0-9]/gi, '').toUpperCase(); if (c.length < 4) throw new Error('Type the whole code.'); await useCode(c); },
  async made(v) { Object.assign(job, { guests: v.guests.replace(/\D/g, ''), zip: v.zip || job.zip || '' }); keepJob(); if (!job.date || day(job.date) < soonest()) throw new Error('Pick the day of your event.'); if (!(+job.guests > 0)) throw new Error('About how many guests? A guess is fine.'); if (inv()) { job.baker = inv(); keepJob(); return go('check'); } if (!/^\d{5}$/.test(job.zip)) throw new Error('Type your 5-digit ZIP code.'); await findBakers(); },
  async send(v) { Object.assign(draft, v); if (!v.first) throw new Error('Add your first name.'); if (!v.last) throw new Error('Add your last name.'); if (!me && !okMail(v.email)) throw new Error('Check your email address.'); job.first = v.first; job.last = v.last; keepJob(); if (me) return sendIt(); await API.customerCode(v.email); go('code', { cust: 'send' }, { focus: '[name=code]' }); }
});
Object.assign(ACT, {
  async design() { mem.set('role', 'customer'); mem.set('seen', 1); await startCustomer(); },
  invitecode() { go('invitecode'); }, custsign() { go('custsign'); },
  keep() { if (!studio() || mode3 !== 'c') { mem.set('role', 'customer'); return startCustomer(); } go('studio', null, { root: true }); },
  notnow() { mem.set('notnow', 1); const s = studio(); if (s) s.look(0); go('studio', null, { root: true }); },
  async custsave(x, b) { if (!me) { go('studio', null, { root: true }); return go('save', null, { stay: true }); } await hold(b, async () => { if (await saveCake()) saidSaved(); }); },
  async mycakes() { swapFor = null; if (!me) return go('custsign'); go('mycakes'); if (!cakes) try { cakes = await API.cakes(); if (now === 'mycakes') paint(); } catch (e) { fail(e); } },
  async swap(id, b) { const old = cakes.find(c => c.id === id); if (!(await ask('Replace This Cake?', `“${esc(old.name)}” will be gone for good.`, 'Replace It'))) return; await hold(b, async () => { if (await saveCake(id)) saidSaved(); }); },
  keepall() { swapFor = null; go('studio', null, { root: true }); },
  async opencake(id) { const c = cakes.find(x => x.id === id); if (!c || !(await sureLose())) return; go('studio', null, { root: true }); studio().open({ name: c.name, design: c.design }); },
  async delcake(id, b) { const c = cakes.find(x => x.id === id); if (!c || !(await ask('Delete This Cake?', `“${esc(c.name)}” will be gone for good.`, 'Delete'))) return; await hold(b, async () => { await API.deleteCake(id); cakes = cakes.filter(x => x.id !== id); paint(); say('Deleted.'); }); },
  async newcake() { if (!(await sureLose())) return; go('studio', null, { root: true }); const s = studio(); s.fresh(); if (!me) { mem.set('notnow', null); s.look(3); } },
  custphoto() { go('custphoto', mem.get('tagged')); },
  savepic() { return sharePic(arg || shot()); }, textcake() { return sharePic(mem.get('tagged') || shot()); },
  'date'(s) { job.date = s; calAt = s; keepJob(); $('#cal').innerHTML = calendar(); app.querySelector('.err').textContent = ''; }, month9(s) { calAt = s; $('#cal').innerHTML = calendar(); },
  async baker(i) { job.baker = found[+i]; keepJob(); gallery = null; go('bakercakes'); try { gallery = (await API.bakerCakes(job.baker.id)).slice(0, 6); if (now === 'bakercakes') paint(); } catch (e) { fail(e); } },
  choose() { go('check'); }, reportbaker() { go('help', 'baker'); },
  tobaker() { trail = []; go('signin'); }
});
// leaving a cake that was changed and never saved
async function sureLose() { const s = studio(); if (!s || s.plain()) return true; const c = s.cake(), k = cakes && cakes.find(x => x.id === c.id); if (k && JSON.stringify(k.design.tiers) === JSON.stringify(c.design.tiers) && k.name === c.name) return true; if (me) return ask('Leave This Cake?', 'Your newest changes are not saved yet. Save This Cake is in the menu.', 'Leave It', 'Go Back'); return ask('Start Over?', 'This cake is not saved. Starting a new one clears it.', 'Start Over', 'Keep This Cake'); }
async function sharePic(p) { const n = ((studio() && studio().name()) || 'cake').replace(/[^\w\- ]+/g, '').trim().replace(/\s+/g, '-').slice(0, 40) || 'cake'; if (!p) return; if (API.native()) { try { await API.sharePicture(p, n + '.jpg'); } catch (e) { say('We could not save the picture. Please try again.', 5000); } return; } const a = document.createElement('a'); a.href = p; a.download = n + '.jpg'; a.click(); }

// ---- what the Studio calls
window.DCSApp = {
  // opened from a baker's invite page (SceneDelegate.swift). A signed-in baker keeps their own Studio.
  invite(c) { if (!CUSTOMERS) return true; if (!now || now === 'load') return false; if (me && !cust()) { say('You are signed in as a baker. Sign out to open a customer invite.', 6000); return true; } useCode(c).catch(e => say(API.offline(e) ? 'We could not connect. Check your internet and try again.' : e.message, 5000)); return true; },
  menu: () => { if (cust()) take(); go(cust() ? 'custmenu' : 'menu'); },
  // customers only: how many free edits are left, the sheet after the last one, and the big button
  look: () => cust() && !me && !mem.get('notnow') && !back9, full: () => { if (cust() && !me && now === 'studio') { take(); go('save', null, { stay: true }); } }, made: () => { take(); calAt = null; go('made'); }, web: u => { const a = new URL(u, location.href); API.open(a.host === location.host || /dreamcakebuilder\.com$/.test(a.host) ? a.pathname + a.search + a.hash : ''); },
  photoOk: () => mem.get('photook') ? Promise.resolve(true) : photoWait ? Promise.resolve(false) : new Promise(r => { photoWait = r; go('piper'); }),
  // the notch and the home bar, for the Studio inside its frame
  safe: () => { const c = getComputedStyle($('#safe')); const t = parseFloat(c.paddingTop) || 0; return { top: lineH ? Math.max(t, 20) + lineH : t, right: parseFloat(c.paddingRight) || 0, bottom: parseFloat(c.paddingBottom) || 0, left: parseFloat(c.paddingLeft) || 0 }; },
  native: () => API.native(), net: (u, o) => window.fetch(u, o),
  async picture(src, name) { try { await API.sharePicture(src, name); } catch (e) { say('We could not save the picture. Please try again.', 5000); } },
  studioReady: () => { ready = true; if (now === 'load') { go('studio', null, { root: true }); if (bad9) { bad9 = false; return go('badinvite'); } if (back9) { back9 = false; if (me) ACT.mycakes(); else go('custsign'); } } }
};
// coming back from the website (paid, or canceled): look at the plan again
document.addEventListener('visibilitychange', async () => { if (document.hidden || !me || !['plan', 'over', 'delete'].includes(now)) return; try { const was = tier(); plan = await API.plan() || plan; if (!was && tier()) return start(); paint(); } catch (e) { } });
if (window.visualViewport) { const kb = () => { const v = visualViewport, k = v.scale > 1.05 ? 0 : Math.max(0, Math.round(innerHeight - v.height)); app.style.setProperty('--kb', (k > 80 ? k : 0) + 'px'); app.classList.toggle('kb', k > 80); if (k > 80) { scrollTo(0, 0); const e = document.activeElement; if (e && app.contains(e)) setTimeout(() => e.scrollIntoView({ block: 'center' }), 30); } }; visualViewport.addEventListener('resize', kb); }
let rt = 0; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { const o = [d.P, d.S].join(); size(); if ([d.P, d.S].join() !== o && !(document.activeElement && /INPUT|TEXTAREA/.test(document.activeElement.tagName))) paint(); }, 200); });
start();
})();
