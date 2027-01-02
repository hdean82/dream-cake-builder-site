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
