// Tests functions/_middleware.js closed (as it is) and open (CLOSED = false): node tools/sim/gate/gate.mjs
import fs from 'fs'; import os from 'os'; import path from 'path'; import { pathToFileURL } from 'url'; import { createHash } from 'crypto';
const src = fs.readFileSync(new URL('../../../functions/_middleware.js', import.meta.url), 'utf8'), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'gate-'));
const sha = t => createHash('sha256').update(t).digest('hex'), K = 'made-up-key', B = 'https://www.dreamcakebuilder.com', env = { TEAM_KEY: K, ASSETS: { fetch: async () => new Response('closed page') } };
let who = {}; globalThis.fetch = async u => new Response(JSON.stringify(/is_site_admin/.test(u) ? !!who.admin : /orders_access/.test(u) ? !!who.orders : /auth\/v1\/user/.test(u) ? { email: who.email, email_confirmed_at: 'x' } : null), { status: 200 });
globalThis.HTMLRewriter = class { on() { return this; } transform(r) { return r; } };
let bad = 0; const ok = (n, a, b) => { const y = JSON.stringify(a) === JSON.stringify(b); if (!y) bad++; console.log(y ? 'ok  ' : 'FAIL', n, y ? '' : JSON.stringify(a) + ' wanted ' + JSON.stringify(b)); };
for (const closed of [true, false]) {
  const f = path.join(dir, closed + '.mjs'); fs.writeFileSync(f, src.replace(/const CLOSED = (true|false);/, `const CLOSED = ${closed};`)); const { onRequest } = await import(pathToFileURL(f));
  const get = async (p, c = '') => { const r = await onRequest({ request: new Request(B + p, { headers: c ? { Cookie: c } : {} }), next: async () => new Response('page', { headers: { 'content-type': 'text/html' } }), env }); return r.status === 302 ? r.headers.get('Location') : r.status === 200 ? await r.text() : r.status; };
  const auth = async w => { who = w; const r = await onRequest({ request: new Request(B + '/team/auth', { method: 'POST', body: '{"token":"t"}' }), next: async () => new Response('page'), env }); return [r.status, r.headers.getSetCookie().map(c => c.split(';')[0])]; };
  const team = 'dcb_team=' + sha('dcb-team|' + K), [, ownC] = await auth({ orders: true, email: 'x@dreamcakebuilder.com' }), own = ownC.join('; '), art = await auth({ orders: true, email: 'artist@example.com' }), artist = art[1].join('; ') || 'dcb_beta=none', out = closed ? '/' : '/#everything', T = closed ? 'closed: ' : 'open: ';
  ok(T + 'visitor, Studio', await get('/studio'), out); ok(T + 'visitor, Studio .html and theme', await get('/studio.html?theme=deco'), out); ok(T + 'visitor, studio-next with view=1', await get('/studio-next?view=1'), out);
  for (const q of ['review=abc', 'view=1', 'attach=1']) ok(T + 'customer link ' + q, await get('/studio?' + q), 'page');
  ok(T + 'team, Studio', await get('/studio', team), 'page'); ok(T + 'team, studio-next goes to the Studio', /\/studio$/.test(await get('/studio-next', team)) ? 'page' : 'no', 'page'); ok(T + 'team, old Studio', await get('/studio-old', team), 'page'); ok(T + 'visitor, old Studio', await get('/studio-old?review=abc'), out); ok(T + 'own account, Studio', await get('/studio', own), 'page'); ok(T + 'own account, Orders', await get('/shop', own), 'page');
  ok(T + 'artist sign-in', art[0], closed ? 403 : 200); ok(T + 'artist, Studio', await get('/studio', artist), out); ok(T + 'artist, Orders', await get('/shop', artist), closed ? '/' : 'page'); ok(T + 'made-up cookie, Studio', await get('/studio', 'dcb_own=abc; dcb_team=abc'), out);
  ok(T + 'front page', await get('/'), closed ? 'closed page' : 'page'); ok(T + 'pricing', await get('/pricing'), closed ? '/' : 'page'); ok(T + 'quote', await get('/quote?id=1'), 'page'); ok(T + 'visitor, Orders', await get('/shop'), closed ? '/' : '/pricing');
}
fs.rmSync(dir, { recursive: true }); console.log(bad ? bad + ' FAILED' : 'ALL PASSED'); process.exit(bad ? 1 : 0);
