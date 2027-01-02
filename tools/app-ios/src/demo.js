/* ONLY in --demo builds (pictures from the cloud Mac). A pretend baker: every call to our server is answered here, so no real account is used. */
(() => {
  const J = (b, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { 'Content-Type': 'application/json' } });
  const user = { id: 'u1', email: 'nora.ellis@email.com', user_metadata: { first_name: 'Nora', last_name: 'Ellis', business: 'Marigold Lane Cakes' }, factors: [] };
  const sess = { access_token: 'a.e30.c', refresh_token: 'r', expires_in: 360000, token_type: 'bearer', user };
  let rows = [], plan = { tier: 3, trial_used: true };
  const answer = (u, o = {}) => {
    const p = new URL(u, location.href).pathname; let B = {}; try { B = JSON.parse(o.body || '{}'); } catch (e) { }
    if (/auth\/v1\/(token|verify)/.test(p)) return J(sess); if (/auth\/v1\/user/.test(p)) return J(user); if (/auth\/v1/.test(p)) return J({});
    if (/dcb_my_plan/.test(p)) return J(plan); if (/my_trial/.test(p)) return J({ days: 12 });
    if (/app_my_invite/.test(p)) return J({ link: 'https://www.dreamcakebuilder.com/with/marigold-lane', code: 'ROSE27' });
    if (/shop_designs$/.test(p)) { if (o.method === 'POST') { const x = [].concat(B)[0]; rows = [x, ...rows.filter(y => y.name !== x.name)]; return J([]); } return J(rows); }
    return J(/rpc\//.test(p) ? null : /functions/.test(p) ? { ok: true } : []);
  };
  // the real server, with nothing real in the question: shows that the phone can reach it (a polite "no" is the right answer)
  const real = window.fetch.bind(window), SB = 'https://gcorvodfcxhumesttwvj.supabase.co', K = { apikey: 'sb_publishable_6ruYyVr__8c65Az5WCsiaA_jD9AcOgb', 'Content-Type': 'application/json' };
  const reach = async () => { for (const [n, u, b] of [['sign in', '/auth/v1/token?grant_type=password', { email: 'nobody@example.com', password: 'not-a-password' }], ['email code', '/functions/v1/sign-in-code', { email: 'x' }], ['delete', '/functions/v1/account-delete', { confirm: 'x' }], ['photo', '/functions/v1/cake-from-photo', { action: 'status' }]]) { try { const r = await real(SB + u, { method: 'POST', headers: K, body: JSON.stringify(b) }); console.log('DCS-REACH ' + n + ' ' + r.status + ' ' + (await r.text()).slice(0, 120)); } catch (e) { console.log('DCS-REACH ' + n + ' FAILED ' + e.message); } } };
  const patch = w => { const f = w.fetch.bind(w); w.fetch = (u, o) => /supabase\.co/.test(String(u && u.url || u)) ? Promise.resolve(answer(String(u && u.url || u), o)) : f(u, o); };
  patch(window); localStorage.clear(); localStorage.setItem('dcs-tour', '1'); addEventListener('error', e => console.log('DCS-ERROR ' + e.message)); addEventListener('unhandledrejection', e => console.log('DCS-ERROR ' + (e.reason && e.reason.message || e.reason)));
  const $ = s => document.querySelector(s), wait = t => new Promise(r => setTimeout(r, t)), until = async (f, ms = 120000) => { const e = Date.now() + ms; while (!(await f())) { if (Date.now() > e) throw new Error('waited too long: ' + f); await wait(200); } };
  const step = async (n, t = 1200) => { await wait(t); console.log('DCS-STEP ' + n); await wait(14000); };
  const tap = async s => { await until(() => $(s), 15000); $(s).click(); };
  addEventListener('load', async () => {
    try {
      await reach(); await step('01-welcome', 2500); await tap('[data-go=signin]'); await step('02-sign-in'); await tap('[data-go=trial]'); await step('03-free-trial'); await tap('[data-go=signin]'); await wait(500);
      $('[name=email]').value = user.email; $('[name=password]').value = 'pretend'; const t0 = Date.now(); $('form').requestSubmit();
      await until(() => $('#studio iframe') && $('#studio iframe').contentWindow); const w = $('#studio iframe').contentWindow; await until(() => w.document && w.document.documentElement && w.location.href !== 'about:blank'); patch(w); w.addEventListener('error', e => console.log('DCS-ERROR studio: ' + e.message));
      await until(() => $('#app').classList.contains('off')); console.log('DCS-TIME studio opened in ' + (Date.now() - t0) + ' ms'); await step('04-studio', 2500);
      const N = w.__nx; N.applyTheme(N.THEMES.find(x => x.key === 'butterfly') || N.THEMES[0]); await wait(15000); await step('05-butterfly-cake'); console.log('DCS-FRAMES ' + await new Promise(r => { let n = 0; const t = performance.now(), f = () => { n++; N.render(); performance.now() - t < 3000 ? w.requestAnimationFrame(f) : r(Math.round(n / 3)); }; w.requestAnimationFrame(f); }) + ' a second');
      const F = [...w.document.querySelectorAll('#nxFoot button')].filter(b => !/Piper/.test(b.textContent)); F[1].click(); await step('06-colors', 2500); [...w.document.querySelectorAll('#nxFoot button')].filter(b => !/Piper/.test(b.textContent))[3].click(); await step('07-decor', 5000);
      DCSApp.menu(); await step('08-menu'); await tap('[data-go=save]'); await wait(4000); DCSApp.menu(); await wait(300); await tap('[data-go=cakebox]'); await step('09-cake-box', 2000); await tap('[aria-label=Back]'); DCSApp.menu(); await wait(200); await tap('[data-go=plan]'); await step('10-my-plan'); DCSApp.menu(); await wait(200); await tap('[data-go=account]'); await step('11-account');
      DCSApp.menu(); await wait(200); await tap('[data-go=photo]'); await wait(5000); await step('12a-photo'); w.document.querySelector('#photoSave').click(); await step('12-save-photo', 4000);
      { const im = w.document.querySelector('#photoImg'), c = document.createElement('canvas'); c.width = c.height = 40; const x = c.getContext('2d'); x.drawImage(im, 0, 0, 40, 40); const d = x.getImageData(0, 0, 40, 40).data, k = new Set(); for (let i = 0; i < d.length; i += 4) k.add((d[i] >> 4) * 256 + (d[i + 1] >> 4) * 16 + (d[i + 2] >> 4)); console.log('DCS-INFO photo ' + im.naturalWidth + 'x' + im.naturalHeight + ', colors ' + k.size); } console.log('DCS-INFO safe ' + JSON.stringify(DCSApp.safe()) + ' size ' + innerWidth + 'x' + innerHeight); console.log('DCS-DONE');
    } catch (e) { console.log('DCS-ERROR walk: ' + e.message); await wait(3000); console.log('DCS-STEP 99-stuck'); await wait(6000); console.log('DCS-DONE'); }
  });
})();
