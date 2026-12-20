/* Dream Cake Builder — small sign-in helper for Supabase Auth.
   Talks to Supabase's sign-in service directly (no library to load) and keeps the
   session under the same browser key the Supabase JS library uses, so a sign-in
   here is shared with the Studio on the same site, and the other way round. */
(function () {
  const URL_ = 'https://gcorvodfcxhumesttwvj.supabase.co';
  const KEY = 'sb_publishable_6ruYyVr__8c65Az5WCsiaA_jD9AcOgb';
  const STORE = 'sb-gcorvodfcxhumesttwvj-auth-token';
  const now = () => Math.floor(Date.now() / 1000);
  // Text-message codes as a second step. Keep false until Twilio is connected in Supabase and phone codes are switched on there.
  const PHONE_MFA = false;

  const read = () => { try { return JSON.parse(localStorage.getItem(STORE)) || null; } catch { return null; } };
  const write = s => {
    try {
      if (!s) { localStorage.removeItem(STORE); }
      else {
        const expires_at = s.expires_at || (now() + (+s.expires_in || 3600));
        const fresh = !localStorage.getItem(STORE);
        localStorage.setItem(STORE, JSON.stringify({ ...s, expires_at }));
        if (fresh) localStorage.setItem('dcb-last-act', String(Date.now()));
      }
    } catch { /* storage unavailable: session lasts for this page only */ }
    window.dispatchEvent(new Event('dcb-auth'));
  };

  async function call(path, { method = 'POST', body, token } = {}) {
    const res = await fetch(URL_ + '/auth/v1/' + path, {
      method,
      headers: { apikey: KEY, 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) },
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(15000)
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const raw = (data.error_description || data.msg || data.message || '').toLowerCase();
      let msg = 'Something went wrong. Please try again.';
      if (raw.includes('invalid login') || raw.includes('invalid_grant') || raw.includes('invalid credentials')) msg = 'That email and password don’t match.';
      else if (raw.includes('not confirmed')) msg = 'Please confirm your email first. Check your inbox for the link.';
      else if (raw.includes('rate') || res.status === 429) msg = 'Too many tries. Please wait a minute and try again.';
      else if (raw.includes('signups not allowed') || raw.includes('user not found')) msg = 'We couldn’t find an account for that email.';
      else if (raw.includes('totp') || raw.includes('invalid code') || raw.includes('mfa_verification')) msg = 'That code didn’t work. Use the newest 6-digit code in your app.';
      else if (raw.includes('sms') || raw.includes('phone')) msg = 'We couldn’t send a text to that number right now. Check the number and try again.';
      else if (raw.includes('password')) msg = data.msg || data.message || msg;
      const e = new Error(msg); e.status = res.status; throw e;
    }
    return data;
  }

  let refreshing = null;
  async function session() {
    const s = read();
    if (!s || !s.access_token) return null;
    if ((s.expires_at || 0) - now() > 60) return s;
    if (!s.refresh_token) { write(null); return null; }
    refreshing = refreshing || call('token?grant_type=refresh_token', { body: { refresh_token: s.refresh_token } })
      .then(d => { write(d); return read(); })
      // Only sign out when the sign-in is truly no good. A weak signal or a sleeping phone keeps the session for the next try.
      .catch(e => { if (e && (e.status === 400 || e.status === 401 || e.status === 403)) { write(null); return null; } return s; })
      .finally(() => { refreshing = null; });
    return refreshing;
  }

  async function signInWithPassword(email, password) {
    const d = await call('token?grant_type=password', { body: { email, password } });
    write(d); return read();
  }
  const sendLink = (email, redirect) => call('otp?redirect_to=' + encodeURIComponent(redirect), { body: { email, create_user: false } });
  // Email Me a Code: our own branded email with a one-time code (and a Sign Me In button).
  async function sendCode(email) {
    const res = await fetch(URL_ + '/functions/v1/sign-in-code', { method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ email }), signal: AbortSignal.timeout(20000) });
    const d = await res.json().catch(() => ({}));
    if (!res.ok) { const e = new Error(d.error || 'Something went wrong. Please try again.'); e.status = res.status; throw e; }
    return d;
  }
  async function verifyCode(email, token) {
    try { const d = await call('verify', { body: { type: 'email', email, token } }); write(d); return read(); }
    catch (e) { if (e.status === 429) throw e; throw new Error('That code didn’t work. Check the newest email, or send a new code.'); }
  }
  const sendReset = (email, redirect) => call('recover?redirect_to=' + encodeURIComponent(redirect), { body: { email } });
  async function updatePassword(password) {
    const s = await session(); if (!s) throw new Error('Please sign in again.');
    await call('user', { method: 'PUT', body: { password }, token: s.access_token });
  }
  // The signed-in person's account (name, email, phone kept with the sign-in).
  async function getUser() {
    const s = await session(); if (!s) throw new Error('Please sign in again.');
    const u = await call('user', { method: 'GET', token: s.access_token }); write({ ...read(), user: u }); return u;
  }
  async function updateUser(body, redirect) {
    const s = await session(); if (!s) throw new Error('Please sign in again.');
    const u = await call('user' + (redirect ? '?redirect_to=' + encodeURIComponent(redirect) : ''), { method: 'PUT', body, token: s.access_token });
    write({ ...read(), user: u }); return u;
  }
  async function signOut() {
    const s = read();
    write(null);
    if (s && s.access_token) { try { await call('logout', { token: s.access_token }); } catch { /* already signed out */ } }
    // Lock this device's private pages too; signing back in unlocks them again.
    try { await fetch('/team/out', { method: 'POST', credentials: 'same-origin' }); } catch { /* offline */ }
    try { document.cookie = 'dcb_team_ui=; Path=/; Max-Age=0; Secure'; document.cookie = 'dcb_beta_ui=; Path=/; Max-Age=0; Secure'; sessionStorage.removeItem('dcb-team-tried'); localStorage.removeItem('dcb-beta-code'); sessionStorage.removeItem('dcb-beta-auth'); sessionStorage.removeItem('dcb-mfa-chk'); } catch { /* ignore */ }
    document.documentElement.classList.remove('team');
    document.querySelectorAll('.dcb-priv, .dcb-privm').forEach(x => x.remove());
    wipeBook();
  }
  // Sim R2 S-07 (owner said yes): signing out removes the saved order book from this device, so a shared or lent computer keeps no customers.
  // Anything not yet saved to the account is kept, so no work is lost; it is removed after the next sign-in finishes saving.
  function wipeBook() {
    try {
      let dirty = false;
      try { const m = JSON.parse(localStorage.getItem('dcs-shop-v1:cloud') || 'null'); dirty = !!(m && m.dirty); } catch { dirty = true; }
      if (dirty) return;
      const drop = [];
      for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && (k === 'dcs-shop-v1' || k.indexOf('dcs-shop-v1:') === 0 || k === 'dcb-order-draft' || k === 'dcb-gh')) drop.push(k); }
      drop.forEach(k => localStorage.removeItem(k));
      sessionStorage.removeItem('dcb-open-order');
    } catch { /* ignore */ }
  }
  // After clicking an email link, Supabase returns here with the session in the address.
  async function fromRedirect() {
    const h = new URLSearchParams(location.hash.slice(1));
    if (h.get('error_description')) { history.replaceState(null, '', location.pathname + location.search); throw new Error(h.get('error_description').replace(/\+/g, ' ')); }
    const access_token = h.get('access_token');
    if (!access_token) return null;
    const s = { access_token, refresh_token: h.get('refresh_token'), expires_in: +h.get('expires_in') || 3600, token_type: 'bearer' };
    try { s.user = await call('user', { method: 'GET', token: access_token }); } catch { /* keep going */ }
    write(s);
    history.replaceState(null, '', location.pathname + location.search);
    return h.get('type') || 'signin';
  }
  // Two-step sign-in (authenticator app codes).
  const claims = t => { try { return JSON.parse(atob(t.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))); } catch { return {}; } };
  async function mfaStatus() {
    const s = await session(); if (!s) return null;
    const u = await call('user', { method: 'GET', token: s.access_token }); write({ ...read(), user: u });
    const all = (u.factors || []).filter(f => f.factor_type === 'totp' || f.factor_type === 'phone'), verified = all.filter(f => f.status === 'verified');
    const aal = claims(read().access_token).aal || 'aal1';
    return { aal, verified, pending: all.filter(f => f.status !== 'verified'), needCode: verified.length > 0 && aal !== 'aal2' };
  }
  async function mfaEnroll() {
    const st = await mfaStatus(); if (!st) throw new Error('Please sign in again.');
    for (const f of st.pending) { try { await call('factors/' + f.id, { method: 'DELETE', token: read().access_token }); } catch { /* old unfinished setup */ } }
    return call('factors', { body: { factor_type: 'totp', friendly_name: 'Authenticator app' }, token: read().access_token });
  }
  // Text-message factor: turn a typed number into +1XXXXXXXXXX (US) or keep an international +number.
  function toE164(raw) {
    const t = String(raw || '').trim(), d = t.replace(/\D/g, '');
    if (t.startsWith('+')) return d.length >= 8 && d.length <= 15 ? '+' + d : '';
    if (d.length === 10) return '+1' + d;
    if (d.length === 11 && d[0] === '1') return '+' + d;
    return '';
  }
  async function mfaEnrollPhone(phone) {
    const st = await mfaStatus(); if (!st) throw new Error('Please sign in again.');
    const num = toE164(phone); if (!num) throw new Error('Enter a 10-digit mobile number.');
    for (const f of st.pending) { try { await call('factors/' + f.id, { method: 'DELETE', token: read().access_token }); } catch { /* old unfinished setup */ } }
    return call('factors', { body: { factor_type: 'phone', friendly_name: 'Text message', phone: num }, token: read().access_token });
  }
  // Sends the text and returns the challenge to check the code against.
  async function mfaSendCode(id) {
    const s = await session(); if (!s) throw new Error('Please sign in again.');
    const c = await call('factors/' + id + '/challenge', { body: { channel: 'sms' }, token: s.access_token });
    return c.id;
  }
  async function mfaVerify(id, code, challengeId) {
    const s = await session(); if (!s) throw new Error('Please sign in again.');
    const cid = challengeId || (await call('factors/' + id + '/challenge', { body: {}, token: s.access_token })).id;
    const d = await call('factors/' + id + '/verify', { body: { challenge_id: cid, code: String(code).replace(/\D/g, '') }, token: s.access_token });
    write({ ...read(), ...d }); return read();
  }
  async function mfaRemove(id) {
    const s = await session(); if (!s) throw new Error('Please sign in again.');
    await call('factors/' + id, { method: 'DELETE', token: s.access_token });
    try { const d = await call('token?grant_type=refresh_token', { body: { refresh_token: read().refresh_token } }); write(d); } catch { /* keeps working */ }
  }
  // Call a database function as the signed-in person.
  async function rpc(fn, body = {}) {
    const s = await session();
    const res = await fetch(URL_ + '/rest/v1/rpc/' + fn, {
      method: 'POST',
      headers: { apikey: KEY, 'Content-Type': 'application/json', Authorization: 'Bearer ' + (s ? s.access_token : KEY) },
      body: JSON.stringify(body), signal: AbortSignal.timeout(15000)
    });
    if (!res.ok) { const e = new Error('request failed'); e.status = res.status; e.detail = String(((await res.json().catch(() => null)) || {}).message || ''); throw e; }
    return res.json();
  }

  // Sign out when idle (protects shared iPads at the counter). Minutes are set per device on Account Settings; 0 = never.
  (function idleGuard() {
    const K = 'dcb-idle-min', L = 'dcb-last-act';
    // Default is Never (Dec 15, owner was tired of signing in again). Shared counter iPads can still pick a time on Account Settings.
    const mins = () => { const v = localStorage.getItem(K); return v === null ? 0 : +v || 0; };
    const touch = () => { try { localStorage.setItem(L, String(Date.now())); } catch { /* ignore */ } };
    let t = 0, warn = null;
    const hideWarn = () => { if (warn) { warn.remove(); warn = null; } };
    ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach(e => addEventListener(e, () => { hideWarn(); const n = Date.now(); if (n - t > 10000) { t = n; touch(); } }, { passive: true, capture: true }));
    async function check() {
      const m = mins(); const s = read(); if (!m || !s || !s.access_token) { hideWarn(); return; }
      const last = +localStorage.getItem(L) || 0; const si = Date.parse((s.user && s.user.last_sign_in_at) || '') || 0; if (!last || si > last) { touch(); return; }
      const left = m * 60000 - (Date.now() - last);
      if (left <= 0) { hideWarn(); await signOut(); try { localStorage.removeItem(L); } catch { /* ignore */ } if (!/\/(request|quote|portal|gallery)(\.html)?$/i.test(location.pathname)) location.href = '/account.html?idle=1'; return; }
      if (left <= 60000 && !warn && !document.hidden) {
        warn = document.createElement('div'); warn.setAttribute('role', 'alert');
        warn.style.cssText = 'position:fixed;left:50%;top:14px;transform:translateX(-50%);z-index:10000;background:#4b103d;color:#fff;border-radius:14px;padding:10px 16px;font:500 14px/1.4 Inter,system-ui,sans-serif;max-width:calc(100vw - 28px);text-align:center;box-shadow:0 10px 30px -10px #4b103d99';
        warn.textContent = 'Still there? For safety, you’ll be signed out in 1 minute. Tap anywhere to stay signed in.';
        document.body.appendChild(warn);
      }
    }
    setInterval(check, 15000); document.addEventListener('visibilitychange', () => { if (!document.hidden) check(); });
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', check); else check();
  })();
  // Owner and admin accounts must use two-step sign-in. Shows a reminder until it's on.
  (function adminMfaNudge() {
    const go = async () => {
      try {
        if (/account\.html|\/account$/.test(location.pathname) || sessionStorage.getItem('dcb-amfa') === 'ok') return;
        const s = read(); if (!s || !s.access_token) return;
        const need = await rpc('dcb_admin_mfa_needed');
        if (!need || !need.needed) { sessionStorage.setItem('dcb-amfa', 'ok'); return; }
        const b = document.createElement('a'); b.href = '/account.html#mfaCard';
        b.style.cssText = 'display:block;background:#fde3f0;color:#9a1b5f;border-bottom:1px solid #eed3e3;padding:9px 14px;text-align:center;font:500 14px/1.4 Inter,system-ui,sans-serif;text-decoration:none';
        b.textContent = need.locked ? 'Owner Tools Are Locked: Turn On Two-Step Sign-In to Unlock Them ›' : 'Owner Accounts Need Two-Step Sign-In. Turn It On by ' + need.by + ' to Keep Owner Access ›';
        document.body.prepend(b);
      } catch { /* offline */ }
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(go, 800)); else setTimeout(go, 800);
  })();

  window.DCBAuth = { phoneMfa: PHONE_MFA, mfaStatus, mfaEnroll, mfaEnrollPhone, mfaSendCode, mfaVerify, mfaRemove, session, signInWithPassword, sendLink, sendCode, verifyCode, sendReset, updatePassword, getUser, updateUser, signOut, fromRedirect, rpc, current: read };
})();
