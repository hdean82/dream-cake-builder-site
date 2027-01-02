/* Dream Cake Studio app: everything that talks to our services. It uses the same accounts, plans and saved cakes as the website
   (assets/dcb-auth.js does the signing in). No keys or secrets here: KEY is the public one every page of ours already carries. */
(() => {
  const SB = 'https://gcorvodfcxhumesttwvj.supabase.co', KEY = 'sb_publishable_6ruYyVr__8c65Az5WCsiaA_jD9AcOgb';
  const WEB = 'https://www.dreamcakebuilder.com';
  const A = () => window.DCBAuth;
  const offline = e => !navigator.onLine || (e && (e.name === 'TypeError' || e.name === 'TimeoutError' || e.name === 'AbortError'));
  async function post(fn, body, signed) {
    const h = { apikey: KEY, 'Content-Type': 'application/json' };
    if (signed) { const s = await A().session(); if (!s) throw new Error('Please sign in again.'); h.Authorization = 'Bearer ' + s.access_token; }
    const r = await fetch(SB + '/functions/v1/' + fn, { method: 'POST', headers: h, body: JSON.stringify(body), signal: AbortSignal.timeout(signed === 'long' ? 120000 : 25000) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || j.ok === false) throw Object.assign(new Error(j.error || 'Something went wrong. Please try again.'), { status: r.status, code: j.code });
    return j;
  }
  window.API = {
    WEB, offline,
    session: () => A().session(),
    signIn: (e, p) => A().signInWithPassword(e, p),
    sendCode: e => A().sendCode(e),
    checkCode: (e, c) => A().verifyCode(e, c),
    twoStep: () => A().mfaStatus(),
    checkTwoStep: (id, c) => A().mfaVerify(id, c),
    forgot: e => A().sendReset(e, WEB + '/account'),
    signOut: () => A().signOut(),
    // the same free trial as the website: one per baker, 14 days, no card
    startTrial: d => post('beta', { action: 'apply', first: d.first, last: d.last, name: d.first + ' ' + d.last, email: d.email, business: d.business }),
    plan: () => A().rpc('dcb_my_plan'),
    trial: () => A().rpc('my_trial'),
    // confirm is the email they sign in with; the server checks it again and stops while a plan is renewing
    deleteAccount: email => post('account-delete', { confirm: email }, 'long'),
    help: d => post('contact-message', { name: d.name, email: d.email, topic: 'Something else', page: 'Studio', account: d.email, message: '[Dream Cake Studio app] ' + d.message }),
    // ---- server-plan.sql
    invite: () => A().rpc('app_my_invite'),
    async listing() {
      const l = await A().rpc('app_listing_get'), s = l && l.path && await A().session(); if (!s) return l;
      const r = await fetch(SB + '/storage/v1/object/sign/shop-files/' + l.path, { method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json', Authorization: 'Bearer ' + s.access_token }, body: '{"expiresIn":86400}' }).then(x => x.json()).catch(() => ({}));
      if (r.signedURL) l.photo = SB + '/storage/v1' + r.signedURL; return l;
    },
    saveListing: d => A().rpc('app_listing_save', { p: { on: !!d.on, name: d.name, zip: d.zip, miles: d.miles } }).catch(e => { throw e.detail && e.status === 400 ? new Error(e.detail) : e; }),
    // customers
    customerCode: email => post('app-customer', { action: 'code', email }),
    openInvite: async code => (await post('app-customer', { action: 'invite', code })).baker,
    cakes: async () => (await A().rpc('app_cakes')) || [],
    saveCake: c => A().rpc('app_cake_save', { p: { id: c.id, name: c.name, design: c.design, pic: c.pic } }),
    deleteCake: id => A().rpc('app_cake_delete', { p_id: id }),
    findBakers: async zip => (await post('app-customer', { action: 'bakers', zip })).bakers,
    bakerCakes: async id => (await post('app-customer', { action: 'photos', id })).photos,
    sendCake: d => post('app-customer', { action: 'send', ...d }, 'long'),
    // the iPhone itself: its share window, where Save Image, Messages and Mail live
    native: () => !!(window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform()),
    async sharePicture(dataUrl, name) {
      const f = await Capacitor.nativePromise('Filesystem', 'writeFile', { path: name, data: dataUrl.split(',')[1], directory: 'CACHE' });
      try { await Capacitor.nativePromise('Share', 'share', { files: [f.uri] }); } catch (e) { if (!/cancel/i.test(e && e.message || '')) throw e; }
    },
    shareLink: d => Capacitor.nativePromise('Share', 'share', d),
    open: path => window.open(WEB + path, '_blank', 'noopener')
  };
})();
