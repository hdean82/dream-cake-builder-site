import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const T = require(path.join(ROOT, 'assets', 'dcb-site-templates.js'));
const DEMO = JSON.parse(fs.readFileSync(path.join(ROOT, 'assets', 'demo', 'demo-site.json'), 'utf8'));

// ============================================================
// 1. Shared Schema & Tier Gating Unit Tests
// ============================================================
console.log('--- 1. Unit Tests: Schema & Tier Gating ---');
assert.equal(T.TEMPLATES.length, 10, 'Expected exactly 10 templates');
assert.equal(T.LOWER_TEMPLATES.length, 2, 'Expected 2 Lower Tier templates');
assert.equal(T.PRO_TEMPLATES.length, 8, 'Expected 8 Pro Tier templates');
assert.deepEqual(T.LOWER_TEMPLATES.map(t => t.id), ['buttercream-card', 'bakeshop-grid']);
assert.deepEqual(T.PRO_TEMPLATES.map(t => t.id), [
  'atelier-split',
  'lookbook-full-bleed',
  'sprinkle-pop',
  'midnight-velvet',
  'market-stand',
  'storybook-scrapbook',
  'minimal-studio',
  'showcase-hub'
]);
assert.equal(T.TEMPLATES.filter(t => t.status === 'ready').length, 3, 'Expected 3 Wave 1 ready templates');
assert.equal(T.WAVE2_STUBS.length, 7, 'Expected 7 Wave 2 stub templates');

// Tier gating assertions
assert.equal(T.canUseTemplate('buttercream-card', 1), true);
assert.equal(T.canUseTemplate('bakeshop-grid', 2), true);
for (const pt of T.PRO_TEMPLATES) {
  assert.equal(T.canUseTemplate(pt.id, 2), false, `Lower tier should block ${pt.id}`);
  assert.equal(T.canUseTemplate(pt.id, 3), true, `Pro tier should allow ${pt.id}`);
  assert.equal(T.canUseTemplate(pt.id, { business: true }), true, `Business flag should allow ${pt.id}`);
  const gatedRes = T.resolveTemplate(pt.id, 2, { allowPreview: false });
  assert.equal(gatedRes.gated, true);
  assert.equal(gatedRes.effectiveId, 'buttercream-card');
  const prevRes = T.resolveTemplate(pt.id, 2, { allowPreview: true });
  assert.equal(prevRes.gated, true);
  assert.equal(prevRes.effectiveId, pt.id);
}
assert.equal(T.normalizeTemplateId('boutique'), 'buttercream-card');

// Data preservation across all templates
const catMap = new Map();
for (const g of DEMO.gallery) {
  if (!catMap.has(g.cat)) catMap.set(g.cat, { name: g.cat, n: 0, cover: g.thumb });
  catMap.get(g.cat).n++;
}
const data = T.normalizeSiteData({
  S: DEMO.shop_site,
  C: DEMO.shop_site.site,
  form: DEMO.shop_form_info2.form,
  G: { total: DEMO.gallery.length, cats: [...catMap.values()], items: DEMO.gallery },
  lib: true,
  cats: [...catMap.values()],
  flav: DEMO.shop_site.site.flavors,
  FD: DEMO.shop_site.site.fdesc,
  FP: true,
  serv: DEMO.shop_site.site.serv,
  revs: DEMO.shop_reviews_public.reviews,
  faq: DEMO.shop_site.site.faq,
  email: DEMO.shop_form_info2.form.email,
  phone: DEMO.shop_form_info2.form.phone,
  pickAt: DEMO.shop_form_info2.form.pickup,
  showContact: true,
  showForm: true,
  VIEWS: { dates: true, servings: true, gifts: true, guides: true },
  BL: DEMO.shop_site.site.blocks,
  slug: 'demo',
  name: DEMO.shop_site.business,
  todayS: '2026-12-25',
  minD: '2027-01-08'
});
assert.equal(data.gallery.total, DEMO.gallery.length);
assert.equal(data.gallery.items.length, DEMO.gallery.length);
assert.equal(data.gallery.items[0].refId, 'DCB-101');
assert.equal(data.gallery.categories.reduce((s, c) => s + c.count, 0), DEMO.gallery.length);
const pinkChamp = data.flavors.groups[0].items.find(x => x.name === 'Pink Champagne');
assert.equal(pinkChamp.premiumDelta, 10);
assert.equal(pinkChamp.premiumLabel, '+$10 / tier');
const saltedCaramel = data.flavors.groups[1].items.find(x => x.name === 'Salted Caramel');
assert.equal(saltedCaramel.premiumDelta, 8);
assert.equal(saltedCaramel.premiumLabel, '+$8 / tier');
assert.equal(data.contact.email, 'hello@sugarandbloom.example');
assert.equal(data.contact.phone, '(662) 555-0194');
assert.equal(data.steps.length, 4);
assert.equal(data.planHub.giftCards.enabled, true);
assert.equal(data.planHub.openDates.enabled, true);
assert.equal(data.planHub.servingGuide.enabled, true);
assert.equal(data.planHub.cakeGuides.enabled, true);
const likeUrl = data.orderRequest.buildLikeUrl(data.gallery.items[9], '');
assert.match(likeUrl, /ref=DCB-110/);
assert.match(likeUrl, /like=Lambeth/);
console.log(`PASS: All unit assertions passed (${data.gallery.total} gallery items, ${data.gallery.categories.length} categories, ${data.flavors.groups.length} flavor groups, 4 Plan Your Cake cards)`);

// ============================================================
// 2. Local Static Server + Headless Chrome CDP Verification
// ============================================================
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2'
};

function startServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
      let filePath = path.join(ROOT, urlPath === '/' ? 'index.html' : urlPath);
      if (!fs.existsSync(filePath) && fs.existsSync(filePath + '.html')) filePath += '.html';
      if (!filePath.startsWith(ROOT) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        res.writeHead(404);
        res.end('Not found');
        return;
      }
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
      fs.createReadStream(filePath).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      resolve({ server, base: `http://127.0.0.1:${port}` });
    });
  });
}

function findChrome() {
  const candidates = [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'
  ];
  return candidates.find(p => fs.existsSync(p));
}

async function launchChrome(chromePath) {
  const userDataDir = path.join(process.env.TEMP || 'C:\\Temp', 'dcb-verify-' + Date.now());
  const proc = spawn(chromePath, [
    '--headless=new',
    '--remote-debugging-port=0',
    '--disable-gpu',
    '--no-first-run',
    '--no-default-browser-check',
    `--user-data-dir=${userDataDir}`,
    'about:blank'
  ], { stdio: ['ignore', 'ignore', 'pipe'] });

  const wsUrl = await new Promise((resolve, reject) => {
    let buf = '';
    const timer = setTimeout(() => reject(new Error('Chrome startup timeout')), 15000);
    proc.stderr.on('data', chunk => {
      buf += chunk.toString();
      const m = buf.match(/DevTools listening on (ws:\/\/[^\s]+)/);
      if (m) {
        clearTimeout(timer);
        resolve(m[1]);
      }
    });
    proc.on('exit', code => {
      clearTimeout(timer);
      reject(new Error('Chrome exited early with code ' + code + ': ' + buf));
    });
  });

  const port = new URL(wsUrl).port;
  const targets = await fetch(`http://127.0.0.1:${port}/json/list`).then(r => r.json());
  const pageTarget = targets.find(t => t.type === 'page');
  const ws = new WebSocket(pageTarget.webSocketDebuggerUrl);
  await new Promise((res, rej) => {
    ws.addEventListener('open', res, { once: true });
    ws.addEventListener('error', rej, { once: true });
  });

  let seq = 0;
  const pending = new Map();
  const events = [];
  ws.addEventListener('message', (ev) => {
    const msg = JSON.parse(String(ev.data));
    if (msg.id && pending.has(msg.id)) {
      const { res, rej } = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) rej(new Error(msg.error.message));
      else res(msg.result);
    } else if (msg.method) {
      events.push(msg);
    }
  });

  function send(method, params = {}) {
    const id = ++seq;
    return new Promise((res, rej) => {
      pending.set(id, { res, rej });
      ws.send(JSON.stringify({ id, method, params }));
    });
  }

  async function evalJs(expression) {
    const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error('JS Error: ' + (r.exceptionDetails.exception?.description || r.exceptionDetails.text));
    return r.result?.value;
  }

  await send('Page.enable');
  await send('Runtime.enable');

  return {
    proc,
    ws,
    send,
    evalJs,
    events,
    close() {
      try { ws.close(); } catch {}
      try { proc.kill(); } catch {}
      try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch {}
    }
  };
}

async function waitFor(fn, label, timeoutMs = 12000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const ok = await fn();
    if (ok) return ok;
    await new Promise(r => setTimeout(r, 200));
  }
  throw new Error('Timed out waiting for: ' + label);
}

console.log('--- 2. Browser Verification (Desktop 1280x900 & Mobile 390x844) ---');
const { server, base } = await startServer();
const chromePath = findChrome();
if (!chromePath) throw new Error('No Chrome/Edge binary found');
const browser = await launchChrome(chromePath);
const summary = [];

async function checkViewport(label, url, width, height, mobile, assertionsFn, readyExpr) {
  browser.events.length = 0;
  await browser.send('Emulation.setDeviceMetricsOverride', {
    width,
    height,
    deviceScaleFactor: 1,
    mobile
  });
  await browser.send('Page.navigate', { url });
  await waitFor(() => browser.evalJs(`location.href === ${JSON.stringify(url)} && document.readyState === 'complete' && (${readyExpr || "document.querySelector('#app')?.children.length > 0"})`), label);
  await new Promise(r => setTimeout(r, 450));

  const pageErrors = browser.events
    .filter(e => e.method === 'Runtime.exceptionThrown')
    .map(e => e.params.exceptionDetails?.exception?.description || e.params.exceptionDetails?.text || 'exception');
  const overflow = await browser.evalJs(`document.documentElement.scrollWidth - window.innerWidth`);
  assert.ok(pageErrors.length === 0, `${label}: page errors: ${pageErrors.join(' | ')}`);
  assert.ok(overflow <= 4, `${label}: horizontal overflow ${overflow}px`);

  const detail = assertionsFn ? await assertionsFn() : '';
  summary.push(`PASS [${width}x${height}] ${label} (overflow=${overflow}px)${detail ? ' — ' + detail : ''}`);
}

try {
  // 1. Buttercream Card
  for (const [w, h, m] of [[1280, 900, false], [390, 844, true]]) {
    await checkViewport('Buttercream Card', `${base}/site.html?shop=demo&tpl=buttercream-card`, w, h, m, async () => {
      const info = await browser.evalJs(`(async () => {
        const tpl = document.documentElement.getAttribute('data-tpl');
        const steps = document.querySelectorAll('.bc-step').length;
        const accs = document.querySelectorAll('details.bc-acc').length;
        const hasPrem = document.body.innerText.includes('+$10 / tier');
        const stickyDisplay = getComputedStyle(document.getElementById('bcStickyCta')).display;
        // Fill compact quote form & check prefill logic without navigating
        document.getElementById('bcGuests').value = '40';
        document.getElementById('bcFlavor').value = 'Pink Champagne';
        document.getElementById('bcFilling').value = 'Raspberry Mousse';
        const dVal = document.getElementById('bcDate').value;
        return { tpl, steps, accs, hasPrem, stickyDisplay, dVal };
      })()`);
      assert.equal(info.tpl, 'buttercream-card');
      assert.equal(info.steps, 4);
      assert.ok(info.accs >= 3);
      assert.equal(info.hasPrem, true);
      assert.equal(info.stickyDisplay, m ? 'flex' : 'none');
      return `steps=${info.steps}, accordions=${info.accs}, stickyCTA=${info.stickyDisplay}, premium=+$10/tier`;
    }, `!!document.querySelector('[data-bc-hero]')`);
  }

  // 2. Bakeshop Grid
  for (const [w, h, m] of [[1280, 900, false], [390, 844, true]]) {
    await checkViewport('Bakeshop Grid', `${base}/site.html?shop=demo&tpl=bakeshop-grid`, w, h, m, async () => {
      const info = await browser.evalJs(`(async () => {
        const tpl = document.documentElement.getAttribute('data-tpl');
        const bg = getComputedStyle(document.body).backgroundColor;
        const pills = document.querySelectorAll('.bg-pill').length;
        const openBadge = !!document.querySelector('[data-bg-open-date]');
        const cols = getComputedStyle(document.getElementById('bgGrid')).gridTemplateColumns.split(' ').length;
        // Open tap-to-request lightbox
        const firstTile = document.querySelector('#bgGrid .bg-tile');
        firstTile.click();
        await new Promise(r => setTimeout(r, 250));
        const lbOn = document.getElementById('bgLightbox').classList.contains('on');
        const lbRef = document.getElementById('bgLbRef').textContent;
        const lbHref = document.getElementById('bgLbOrder').getAttribute('href');
        document.getElementById('bgLbClose').click();
        return { tpl, bg, pills, openBadge, cols, lbOn, lbRef, lbHref };
      })()`);
      assert.equal(info.tpl, 'bakeshop-grid');
      assert.equal(info.bg, 'rgb(255, 255, 255)');
      assert.ok(info.pills >= 4);
      assert.equal(info.openBadge, true);
      assert.equal(info.cols, m ? 2 : 3);
      assert.equal(info.lbOn, true);
      assert.match(info.lbRef, /DCB-/);
      assert.match(info.lbHref, /ref=DCB-/);
      return `cols=${info.cols}, pills=${info.pills}, lbRef=${info.lbRef}`;
    }, `!!document.querySelector('[data-bg-hero]')`);
  }

  // 3. Atelier Split
  for (const [w, h, m] of [[1280, 900, false], [390, 844, true]]) {
    await checkViewport('Atelier Split', `${base}/site.html?shop=demo&tpl=atelier-split`, w, h, m, async () => {
      const info = await browser.evalJs(`(async () => {
        const tpl = document.documentElement.getAttribute('data-tpl');
        const heroCols = getComputedStyle(document.querySelector('[data-as-hero]')).gridTemplateColumns.split(' ').length;
        const accent = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim().toLowerCase();
        const hubCards = document.querySelectorAll('.as-hub-card').length;
        // Interact with serving slider + flavor chip + gallery lightbox
        const slider = document.getElementById('asGuestRange');
        slider.value = '48';
        slider.dispatchEvent(new Event('input', { bubbles: true }));
        const flavBtn = document.querySelector('[data-as-fkind="flavor"][data-as-fval="Pink Champagne"]');
        if (flavBtn) flavBtn.click();
        const firstCard = document.querySelector('#asGalGrid [data-as-idx="0"]');
        firstCard.click();
        await new Promise(r => setTimeout(r, 250));
        const lbOn = document.getElementById('asLightbox').classList.contains('on');
        const lbText = document.getElementById('asLbOrder').textContent;
        const lbHref = document.getElementById('asLbOrder').getAttribute('href');
        document.getElementById('asLbBriefAdd').click();
        const briefHref = document.getElementById('asBriefGo').getAttribute('href');
        return { tpl, heroCols, accent, hubCards, lbOn, lbText, lbHref, briefHref };
      })()`);
      assert.equal(info.tpl, 'atelier-split');
      assert.equal(info.heroCols, m ? 1 : 2);
      assert.equal(info.accent, '#6d4bb5');
      assert.equal(info.hubCards, 4);
      assert.equal(info.lbOn, true);
      assert.equal(info.lbText, 'Order Something Like This');
      assert.match(info.lbHref, /ref=DCB-/);
      assert.match(info.briefHref, /guests=48/);
      assert.match(info.briefHref, /ref=DCB-/);
      assert.match(info.briefHref, /slice=Pink(\+|%20)Champagne/);
      return `heroCols=${info.heroCols}, accent=${info.accent}, hubCards=${info.hubCards}, briefPrefill=ok`;
    }, `!!document.querySelector('[data-as-hero]')`);
  }

  // 4. Tier gating check (?tier=lower blocks atelier-split -> buttercream-card)
  await checkViewport('Tier Gating (Lower blocks Pro)', `${base}/site.html?shop=demo&tpl=atelier-split&tier=lower`, 1280, 900, false, async () => {
    const res = await browser.evalJs(`({ tpl: document.documentElement.getAttribute('data-tpl'), gated: document.documentElement.getAttribute('data-tpl-gated') })`);
    assert.equal(res.tpl, 'buttercream-card');
    assert.equal(res.gated, '1');
    return `fell back to ${res.tpl}`;
  }, `document.documentElement.getAttribute('data-tpl-gated') === '1'`);

  // 5. Wave 2 stub check (midnight-velvet)
  await checkViewport('Wave 2 Stub (Midnight Velvet)', `${base}/site.html?shop=demo&tpl=midnight-velvet`, 1280, 900, false, async () => {
    const stub = await browser.evalJs(`document.querySelector('[data-tpl-stub]')?.getAttribute('data-tpl-stub')`);
    assert.equal(stub, 'midnight-velvet');
    return `stub=${stub}`;
  }, `!!document.querySelector('[data-tpl-stub]')`);

  // 6. request.html prefill check (desktop + mobile)
  const reqUrl = `${base}/request.html?shop=demo&like=Lambeth%20Vintage%20Piped%20Cake&ref=DCB-110&guests=40&date=2027-02-14&slice=Pink%20Champagne%20cake%20with%20Raspberry%20Mousse%20filling`;
  for (const [w, h, m] of [[1280, 900, false], [390, 844, true]]) {
    await checkViewport('request.html prefill', reqUrl, w, h, m, async () => {
      await waitFor(() => browser.evalJs(`!!document.getElementById('f-details')`), 'request form');
      const info = await browser.evalJs(`({
        likeHtml: document.querySelector('.like')?.innerText || '',
        serv: document.getElementById('f-serv')?.value || '',
        details: document.getElementById('f-details')?.value || ''
      })`);
      assert.match(info.likeHtml, /Ref #DCB-110/);
      assert.equal(info.serv, '40');
      assert.match(info.details, /Ref #DCB-110/);
      assert.match(info.details, /Pink Champagne/);
      return `ref=DCB-110, guests=${info.serv}, details=ok`;
    }, `!!document.getElementById('f-details')`);
  }

  // 7. site-templates.html switcher page (desktop + mobile)
  for (const [w, h, m] of [[1280, 900, false], [390, 844, true]]) {
    await checkViewport('site-templates.html', `${base}/site-templates.html`, w, h, m, async () => {
      const count = await browser.evalJs(`document.querySelectorAll('.tpl-item').length`);
      assert.equal(count, 10);
      return `${count} templates listed`;
    }, `document.querySelectorAll('.tpl-item').length === 10`);
  }

  console.log('\n' + summary.join('\n'));
  console.log('\nALL CHECKS PASSED.');
} finally {
  browser.close();
  server.close();
}
