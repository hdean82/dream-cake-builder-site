// Weekly real-browser test of the live site, run by .github/workflows/browser-check.yml.
// Signs in as Health Check Robot A (sign-in handed out by the robot-pass function, which only answers this repo's
// GitHub runs), unlocks Orders the same way a beta artist does, then opens each page at phone and desktop size.
// Any page error, broken page or missing piece is a failure. Screenshots land in ./browser-check for the run.
// Studio: stuck-on-Preheating fix (import map before modulepreload) confirmed by this check.
import { chromium } from 'playwright';
import fs from 'node:fs';

const SITE = 'https://www.dreamcakebuilder.com';
const FN = 'https://gcorvodfcxhumesttwvj.supabase.co/functions/v1/robot-pass';
const STORE = 'sb-gcorvodfcxhumesttwvj-auth-token';
const OUT = 'browser-check'; fs.mkdirSync(OUT, { recursive: true });
const RUN = process.env.GITHUB_RUN_ID ? `https://github.com/${process.env.GITHUB_REPOSITORY}/actions/runs/${process.env.GITHUB_RUN_ID}` : '';

async function oidc() {
  const u = process.env.ACTIONS_ID_TOKEN_REQUEST_URL, t = process.env.ACTIONS_ID_TOKEN_REQUEST_TOKEN;
  if (!u || !t) throw new Error('No GitHub sign-in token (the workflow needs id-token: write)');
  const r = await fetch(u + '&audience=dreamcakebuilder-robot', { headers: { Authorization: 'Bearer ' + t } });
  return (await r.json()).value;
}
const pass = async (body) => {
  const r = await fetch(FN, { method: 'POST', headers: { Authorization: 'Bearer ' + await oidc(), 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error('robot-pass: ' + (j.error || r.status)); return j;
};

// Harmless browser noise that isn't our bug
const NOISE = /Failed to load resource|ResizeObserver loop|Skipping view transition|Transition was aborted|favicon|Failed to load resource.*(404|net::ERR_ABORTED)|AbortError|The user aborted|403.*functions\/v1\/beta/i;

const failures = [];
// waitForFunction is blocked by the site's security policy, so poll with evaluate instead
async function until(page, fn, ms, what) { const end = Date.now() + ms; while (Date.now() < end) { if (await page.evaluate(fn).catch(() => false)) return; await page.waitForTimeout(400); } throw new Error('timed out waiting for ' + what); }
const seen = (sel) => (page) => page.waitForSelector(sel, { state: 'attached', timeout: 20000 });
const session = await pass({ action: 'session' });
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });

const CHECKS = [
  ['Today', '/shop.html#today', async (p) => { await p.waitForSelector('#main h1', { state: 'attached', timeout: 20000 }); }],
  ['Orders list', '/shop.html#orders', async (p) => { await p.waitForSelector('#main h1', { state: 'attached', timeout: 20000 }); }],
  ['New order and Add Item', '/shop.html#new-order', async (p) => {
    await p.waitForSelector('[data-a="addItem"]', { timeout: 20000 });
    await p.click('[data-a="addItem"]'); await p.waitForSelector('[data-a="pickType"]', { timeout: 10000 });
  }],
  ['Order requests', '/shop.html#requests', async (p) => { await p.waitForSelector('#main h1', { state: 'attached', timeout: 20000 }); await until(p, () => !/Loading your requests/.test(document.querySelector('#main')?.innerText || ''), 20000, 'requests to load'); }],
  ['Messages', '/shop.html#messages', async (p) => { await p.waitForSelector('#main h1', { state: 'attached', timeout: 20000 }); }],
  ['Tier combos', '/shop.html#combos', async (p) => { await p.waitForSelector('#main h1', { state: 'attached', timeout: 20000 }); }],
  ['Money', '/shop.html#money', async (p) => { await p.waitForSelector('#main h1', { state: 'attached', timeout: 20000 }); }],
  ['Calendar', '/shop.html#calendar', async (p) => { await p.waitForSelector('#main h1, #main h2', { state: 'attached', timeout: 20000 }); }],
  ['Order form (customer)', '/request.html?shop=dcb-test-client', async (p) => { await p.locator('input:visible, select:visible').first().waitFor({ timeout: 20000 }); }],
  ['Quote link (customer)', '/quote.html?t=cba29cc4-71e0-4693-add2-12e891135933', async (p) => { await until(p, () => !/Loading/.test(document.querySelector('#app')?.innerText || 'Loading'), 20000, 'the quote to load'); }],
  ['Community', '/community.html', async (p) => { await p.waitForSelector('.brd, .gate', { timeout: 20000 }); }],
  // The 3D view can't always start in GitHub's test machines (no graphics card), so the Studio passes once its controls load without errors
  ['Studio', '/studio.html', async (p) => { await until(p, () => !!document.querySelector('canvas') || /Editing Tier/.test(document.body.innerText), 60000, 'the Studio to load'); }],
];

for (const [label, w, h, mobile] of [['phone', 390, 844, true], ['desktop', 1280, 900, false]]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, isMobile: mobile, hasTouch: mobile, deviceScaleFactor: mobile ? 2 : 1 });
  await ctx.addInitScript(([k, v]) => { try { if (!localStorage.getItem(k)) localStorage.setItem(k, v); } catch {} }, [STORE, JSON.stringify(session)]);
  const page = await ctx.newPage();
  let errs = [];
  page.on('pageerror', (e) => { if (!NOISE.test(String(e))) errs.push(String(e.message || e).slice(0, 200)); });
  page.on('console', (m) => { if (m.type() === 'error' && !NOISE.test(m.text())) errs.push(m.text().slice(0, 200)); });
  page.on('dialog', (d) => d.dismiss());
  // name the exact request that failed, with the server's reason, so a 403 or 500 is easy to trace
  page.on('response', async (r) => { if (r.status() >= 400 && !/favicon|\.map$/.test(r.url())) { let why = ''; try { why = (await r.text()).replace(/\s+/g, ' ').slice(0, 140); } catch {} const line = (`${r.status()} from ${r.request().method()} ${r.url().replace(/^https:\/\/[^/]+/, '').split('?')[0]} ${why}`).trim(); if (!NOISE.test(line)) errs.push(line); } });
  // unlock Orders the way a signed-in beta artist does
  await page.goto(SITE + '/', { waitUntil: 'domcontentloaded' });
  const ok = await page.evaluate(async (t) => (await fetch('/team/auth', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token: t }) })).ok, session.access_token);
  if (!ok) failures.push(`${label}: the robot couldn't unlock Orders`);
  for (const [name, path, check] of CHECKS) {
    errs = [];
    const shot = `${OUT}/${label}-${name.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}.png`;
    try {
      await page.goto(SITE + path.replace(/(\.html)(#|$)/, `$1?v=${Date.now()}$2`), { waitUntil: 'domcontentloaded', timeout: 30000 });
      if (/coming-soon/.test(page.url())) throw new Error('was sent to Coming Soon');
      await check(page);
      await page.waitForTimeout(800);
      const wide = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      if (wide > 4) throw new Error(`page is ${wide}px wider than the screen`);
      if (errs.length) throw new Error('page error: ' + errs[0]);
    } catch (e) {
      const at = await page.evaluate(() => `${location.pathname}${location.hash} · ${(document.querySelector('#main, #app, main')?.innerText || document.body.innerText || '').replace(/\s+/g, ' ').slice(0, 140)}`).catch(() => page.url());
      failures.push(`${name} on ${label}: ${String(e.message || e).split('\n')[0].slice(0, 160)}${errs.length && !/page error/.test(String(e.message)) ? ' (page error: ' + errs[0].slice(0, 120) + ')' : ''} [${at}]`);
    }
    await page.screenshot({ path: shot }).catch(() => {});
  }
  await ctx.close();
}
await browser.close();

console.log(failures.length ? 'Problems:\n- ' + failures.join('\n- ') : `All ${CHECKS.length * 2} page checks passed`);
await pass({ action: 'report', failures, run: RUN, total: CHECKS.length * 2 }).catch((e) => console.log('report not sent: ' + e.message));
process.exit(failures.length ? 1 : 0);
