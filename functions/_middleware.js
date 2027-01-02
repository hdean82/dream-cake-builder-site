// Launch teaser: Orders stays private until launch. Customer pages (request form, quotes and invoices, chat) are open.
// The team password lives only in Cloudflare (Pages > Settings > Variables and Secrets > TEAM_KEY), never in this code.
// Visit /team?key=YOUR-PASSWORD once on a device to unlock it; /team?off locks that device again.
// Devices keep a token derived from the password, so changing TEAM_KEY locks every device until it is unlocked again.
const LOCKED = /^\/(shop|calendar|beta-admin)(\.html)?\/?$/i;
const YEAR = 60 * 60 * 24 * 365;

async function sha256(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
}
const same = (a, b) => { if (!a || !b || a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; };
// trimmed because a password pasted into Cloudflare's box often brings a stray space or line break
const teamKey = env => String((env && env.TEAM_KEY) || '').trim();
const tokenFor = env => teamKey(env) ? sha256('dcb-team|' + teamKey(env)) : Promise.resolve('');
function cookie(req, name) {
  const m = (req.headers.get('Cookie') || '').match(new RegExp('(?:^|; )' + name + '=([^;]*)'));
  return m ? decodeURIComponent(m[1]) : '';
}
const go = (url, ...cookies) => {
  const h = new Headers({ Location: url, 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' });
  const status = typeof cookies[cookies.length - 1] === 'number' ? cookies.pop() : 302;
  for (const c of cookies) if (c) h.append('Set-Cookie', c);
  return new Response(null, { status, headers: h });
};
// the token cookie is HttpOnly so page scripts can never read it; dcb_team_ui only says "show the Orders links"
const keyCookie = tok => `dcb_team=${tok}; Path=/; Max-Age=${YEAR}; Secure; HttpOnly; SameSite=Lax`;
const uiCookie = `dcb_team_ui=1; Path=/; Max-Age=${YEAR}; Secure; SameSite=Lax`;
const FORM = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Team sign-in · Dream Cake Builder</title>
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;font:16px system-ui,sans-serif;background:#fdf3f6;color:#3b1d2e}form{background:#fff;padding:28px;border-radius:18px;box-shadow:0 10px 30px #c2185b22;width:min(340px,88vw)}h1{font-size:20px;margin:0 0 14px}input{width:100%;box-sizing:border-box;padding:12px;border:1px solid #e3c3d2;border-radius:10px;font-size:16px}button{margin-top:12px;width:100%;padding:12px;border:0;border-radius:10px;background:#c2185b;color:#fff;font-size:16px;font-weight:600}</style></head>
<body><form method="post" action="/team"><h1>Team sign-in</h1><input type="password" name="key" placeholder="Team password" autocomplete="current-password" autofocus required><button>Unlock this device</button></form></body></html>`;
const clear = ['dcb_team=; Path=/; Max-Age=0; Secure; HttpOnly; SameSite=Lax', 'dcb_team_ui=; Path=/; Max-Age=0; Secure; SameSite=Lax'];
const BETA_OPEN = /^\/(shop|calendar)(\.html)?\/?$/i;
const betaFor = env => teamKey(env) ? sha256((CLOSED ? 'dcb-closed|' : 'dcb-beta|') + teamKey(env)) : Promise.resolve('');
const betaCookie = tok => `dcb_beta=${tok}; Path=/; Max-Age=${60 * 60 * 24 * 30}; Secure; HttpOnly; SameSite=Lax`;
const betaUi = `dcb_beta_ui=1; Path=/; Max-Age=${60 * 60 * 24 * 30}; Secure; SameSite=Lax`;

// Link previews: when an artist shares their order form (iMessage, Instagram, Facebook), show their shop name instead of ours.
const SB = 'https://gcorvodfcxhumesttwvj.supabase.co', SBKEY = 'sb_publishable_6ruYyVr__8c65Az5WCsiaA_jD9AcOgb';
// What the artist makes (Your Website > What Do You Make?): the word in the page title. Same keys as MK in site.html.
const MAKE = { cookies: 'Cookies', cupcakes: 'Cupcakes', treats: 'Treats' };
const makeWord = (m) => (Object.hasOwn(MAKE, String(m)) ? MAKE[m] : 'Cakes');
const siteDesc = (name, m) => (makeWord(m) === 'Cakes' ? `Custom cakes by ${name}. See the gallery and request your cake.` : `Custom ${makeWord(m).toLowerCase()} by ${name}. See the gallery and send a request.`);
async function siteMake(slug) {
  try {
    const r = await fetch(SB + '/rest/v1/rpc/shop_site', { method: 'POST', headers: { apikey: SBKEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_slug: slug }), signal: AbortSignal.timeout(2500), cf: { cacheTtl: 600, cacheEverything: true } });
    const j = r.ok ? await r.json() : null; return (j && j.site && j.site.make) || '';
  } catch { return ''; }
}
async function shopPreview(slug, kind) {
  try {
    const mk = kind === 'site' ? siteMake(slug) : '';
    const r = await fetch(SB + '/rest/v1/rpc/shop_form_info', { method: 'POST', headers: { apikey: SBKEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_slug: slug }), signal: AbortSignal.timeout(2500), cf: { cacheTtl: 600, cacheEverything: true } });
    if (!r.ok) return null;
    const i = await r.json(); if (!i || typeof i.business !== 'string' || !i.business.trim()) return null;
    const f = i.form || {}, name = i.business.trim().slice(0, 80), W = makeWord(i.make), w = W.toLowerCase(), cakes = W === 'Cakes';
    const desc = String(f.intro || '').replace(/\s+/g, ' ').trim().slice(0, 180) || `Tell ${name} about your celebration and request ${cakes ? 'a custom cake' : 'custom ' + w}.`;
    const img = /^https:\/\//.test(f.logo || '') ? f.logo : '';
    if (kind === 'portfolio') return { title: `${name} · ${W.slice(0, -1)} gallery`, desc: `See ${w} by ${name} and request your own.`, img };
    if (kind === 'site') return { title: `${name} · Custom ${makeWord(await mk)}`, desc: String(f.intro || '').replace(/\s+/g, ' ').trim().slice(0, 180) || siteDesc(name, await mk), img };
    if (kind === 'review') return { title: `Leave a review for ${name}`, desc: `${cakes ? 'How was your cake' : 'How were your ' + w}? Share a few words with ${name}.`, img };
    return { title: `Order ${cakes ? 'a cake' : w} from ${name}`, desc, img };
  } catch { return null; }
}
// Design previews (Test Client with &stock=1) get the sample bakery's link card too, so a shared preview never shows the test account.
const STAGED = { boutique: ['Honey & Lace Cakes', 'boutique/stock/hero.webp'], nocturne: ['Nocturne Bakehouse', ''], atelier: ['Maison Vellum', 'atelier/stock/hero-cake.webp'], pantry: ['Oat & Crumb', 'pantry/stock/figs.webp'], confetti: ['Sprinkle & Co.', ''], botanical: ['Thyme & Tier', 'botanical/stock/sage.webp'], sugarbow: ['Sugarbow Bakery', 'sugarbow/stock/cherry.webp'], blushbuttercream: ['Blush & Buttercream', 'sugarbow/stock/ribbon.webp'] };
function stagedCard(slug, url) {
  const look = url.searchParams.get('look');
  if (slug !== 'dcb-test-client' || url.searchParams.get('stock') !== '1' || !Object.hasOwn(STAGED, String(look))) return null;
  const [name, pic] = STAGED[look];
  return { title: `${name} · Custom Cakes`, desc: `Design preview. ${name} is a sample bakery.`, img: `${url.origin}/assets/${pic || 'dcb-logo-transparent-609.png'}` };
}
// An artist renamed their link: send the old one (printed cards, QR codes, Instagram bios) to the new name.
async function movedTo(slug, url) {
  try {
    const r = await fetch(SB + '/rest/v1/rpc/shop_slug_now', { method: 'POST', headers: { apikey: SBKEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_slug: slug }), signal: AbortSignal.timeout(2500) });
    const n = r.ok ? await r.json() : null;
    if (typeof n !== 'string' || !/^[a-z0-9-]{3,60}$/.test(n) || n === slug) return null;
    const u = new URL(url); u.searchParams.set('shop', n);
    return new Response(null, { status: 302, headers: { Location: u.pathname + u.search, 'Cache-Control': 'no-store' } });
  } catch { return null; }
}
// The picture shown when an artist's website link is shared (Facebook, Instagram, texts): their main photo,
// else their About photo, else their newest gallery photo. Photos are private files, so we sign one and pass the bytes on.
async function shareImg(slug, icon) {
  const post = (path, body) => fetch(SB + path, { method: 'POST', headers: { apikey: SBKEY, Authorization: 'Bearer ' + SBKEY, 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(5000) });
  try {
    const j = await (await post('/rest/v1/rpc/shop_site', { p_slug: slug })).json();
    const site = (j && j.site) || {};
    if (icon) { const ic = typeof site.iconImg === 'string' && /^[0-9a-f-]{36}\/portfolio\/site-icon-[\w-]+\.png$/.test(site.iconImg) ? site.iconImg : ''; if (!ic) return null; site.heroImg = ic; site.aboutImg = ''; }
    let pic = [site.heroImg, site.aboutImg].find((x) => typeof x === 'string' && /^[0-9a-f-]{36}\/[\w./-]+$/.test(x));
    if (!pic && !icon) { const g = await (await post('/rest/v1/rpc/shop_gallery_page', { p_slug: slug, p_cat: '', p_q: '', p_offset: 0, p_limit: 1 })).json().catch(() => null); const it = g && g.items && g.items[0]; pic = it && (it.path || it.thumb); }
    if (!pic) return null;
    const sg = await (await post('/storage/v1/object/sign/shop-files', { expiresIn: 600, paths: [pic] })).json();
    const u = Array.isArray(sg) && sg[0] && sg[0].signedURL; if (!u) return null;
    const img = await fetch(SB + '/storage/v1' + u, { signal: AbortSignal.timeout(8000) });
    if (!img.ok) return null;
    return new Response(img.body, { headers: { 'Content-Type': img.headers.get('Content-Type') || 'image/jpeg', 'Cache-Control': 'public, max-age=86400', 'X-Content-Type-Options': 'nosniff' } });
  } catch { return null; }
}
// Quote and invoice links (owner, Dec 23): the card in a text shows the cake picture, the bakery, the cake and the date.
// Never the price or the customer's name, because the card can show on a lock screen. shop_quote_card only reads, so a phone
// drawing the card does not count as the customer opening the quote.
const QTOK = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const sbPost = (path, body, ms) => fetch(SB + path, { method: 'POST', headers: { apikey: SBKEY, 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(ms) });
async function quoteCard(t, logo) {
  try { const r = await sbPost('/rest/v1/rpc/shop_quote_card', { p_token: t, p_logo: !!logo }, logo ? 5000 : 2000); const j = r.ok ? await r.json() : null; return j && typeof j === 'object' ? j : null; } catch { return null; }
}
function quotePreview(c, t, origin) {
  if (!c) return null;
  const W = c.kind === 'quote' ? 'Quote' : 'Invoice', one = (v) => String(v || '').replace(/\s+/g, ' ').trim(), biz = one(c.biz), has = c.pic || c.has_logo;
  // the end of the picture's address changes with the picture, so a new picture is never hidden behind an old saved one
  const v = c.pic ? String(c.pic).replace(/[^0-9a-z]/gi, '').slice(-14) : 'logo';
  return { title: `Your ${W}${biz ? ' From ' + biz : ''}`, desc: [[one(c.item), one(c.date).replace(/^[A-Z][a-z]+day, /, '')].filter(Boolean).join(' · '), c.open ? 'Tap to see the details and approve.' : 'Tap to see the details.'].filter(Boolean).join('. '), img: has ? `${origin}/quote-pic.jpg?t=${t}&v=${v}` : '' };
}
async function quotePic(t) {
  const H = (type) => ({ 'Content-Type': type, 'Cache-Control': 'private, max-age=3600', 'X-Content-Type-Options': 'nosniff', 'X-Robots-Tag': 'noindex' });
  try {
    const c = await quoteCard(t, true); if (!c) return null;
    if (/^[0-9a-f-]{36}\/[\w./-]+$/i.test(c.pic || '')) try {
      const sg = await (await sbPost('/storage/v1/object/sign/shop-files', { expiresIn: 600, paths: [c.pic] }, 5000)).json(), u = Array.isArray(sg) && sg[0] && sg[0].signedURL;
      const img = u ? await fetch(SB + '/storage/v1' + u, { signal: AbortSignal.timeout(8000) }) : null, ty = img && img.ok ? (img.headers.get('Content-Type') || '') : '';
      if (/^image\/(jpeg|png|webp|gif)/.test(ty)) return new Response(img.body, { headers: H(ty) });
    } catch { /* the logo is next */ }
    const m = /^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/=]+)$/.exec(c.logo || '');
    return m ? new Response(Uint8Array.from(atob(m[2]), (x) => x.charCodeAt(0)), { headers: H(m[1]) }) : null;
  } catch { return null; }
}
async function withPreview(res, p, url) {
  if (!p || !(res.headers.get('Content-Type') || '').includes('text/html')) return res;
  const set = (sel, v) => ({ element(e) { e.setAttribute('content', v); } });
  let rw = new HTMLRewriter()
    .on('title', { element(e) { e.setInnerContent(p.title); } })
    .on('meta[property="og:title"]', set(0, p.title)).on('meta[name="twitter:title"]', set(0, p.title))
    .on('meta[property="og:description"]', set(0, p.desc)).on('meta[name="description"]', set(0, p.desc))
    .on('meta[property="og:url"]', set(0, url));
  if (p.img) {
    let had = false, hadT = false;
    const at = (v) => String(v).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
    rw = rw.on('meta[property="og:image"]', { element(e) { had = true; e.setAttribute('content', p.img); } }).on('meta[name="twitter:image"]', set(0, p.img))
      .on('meta[property="og:title"]', { element() { hadT = true; } })
      .on('head', { element(e) { e.onEndTag((end) => { if (!had) end.before(`<meta property="og:image" content="${at(p.img)}"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="${at(p.img)}">`, { html: true }); if (!hadT) end.before(`<meta property="og:title" content="${at(p.title)}"><meta property="og:description" content="${at(p.desc)}"><meta property="og:url" content="${at(url)}">`, { html: true }); }); } });
  }
  const out = rw.transform(res);
  out.headers.set('Cache-Control', 'public, max-age=300');
  return out;
}

// An artist's own web address (like www.yourbakery.com, connected in Orders > Portfolio & Reviews > Your Website)
// shows that artist's website on the front page and nothing else of ours.
const OURS = /^(www\.)?dreamcakebuilder\.com$|\.pages\.dev$|^localhost$|^127\.0\.0\.1$/;
const SITE_CSP = "default-src 'self'; script-src 'self' 'unsafe-inline' https://www.dreamcakebuilder.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' data: https://fonts.gstatic.com; img-src 'self' data: blob: https://gcorvodfcxhumesttwvj.supabase.co; connect-src 'self' https://gcorvodfcxhumesttwvj.supabase.co; frame-src https://www.dreamcakebuilder.com https://www.youtube-nocookie.com https://player.vimeo.com https://www.instagram.com https://www.tiktok.com https://www.facebook.com https://assets.pinterest.com; frame-ancestors 'self'; base-uri 'self'; form-action 'self'; object-src 'none'; upgrade-insecure-requests";
const plain = (text, status) => new Response(`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${text}</title></head><body style="margin:0;min-height:100vh;display:grid;place-items:center;font:17px system-ui,sans-serif;color:#33262a;background:#fffaf9;text-align:center;padding:20px"><p>${text}</p></body></html>`, { status, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } });
async function hostShop(host) {
  const key = new Request('https://site-host.dreamcakebuilder.com/' + encodeURIComponent(host));
  const cache = typeof caches !== 'undefined' && caches.default;
  try { const hit = cache && await cache.match(key); if (hit) return await hit.json(); } catch {}
  const r = await fetch(SB + '/rest/v1/rpc/shop_site_host', { method: 'POST', headers: { apikey: SBKEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_host: host }), signal: AbortSignal.timeout(4000) }).catch(() => null);
  if (!r || !r.ok) return undefined;
  const j = await r.json().catch(() => null);
  // remembered for two minutes, so a website switched on or off shows quickly
  try { if (cache) await cache.put(key, new Response(JSON.stringify(j), { headers: { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=120' } })); } catch {}
  return j;
}
async function artistSite(host, url, request, env, next) {
  const path = url.pathname;
  if (path === '/lilac/assets/favicon.svg') return next();
  if (request.method !== 'GET' && request.method !== 'HEAD') return plain('Not found', 404);
  if (/^\/assets\/painted\/[a-z0-9-]{2,20}\.webp$/.test(path)) return next(); // the paintings of the Painted Garden template
  if (/^\/assets\/classic\/[a-z0-9-]{2,20}\.webp$/.test(path)) return next(); // the frames, floor and plain cakes of the Classic template
  if (/^\/assets\/dollhouse\/[a-z0-9-]{2,20}\.webp$/.test(path)) return next(); // the painted rooms of the Dollhouse template
  if (/^\/assets\/teacake\/[a-z0-9-]{2,20}\.webp$/.test(path)) return next(); // the counter and frosting of the Teacake template
  if (/^\/assets\/(tpl-boutique\.(js|css)|dcb-cake-draw\.js)$/.test(path)) return next(); // the Boutique home page
  if (/^\/assets\/whipped\/[a-z0-9-]{2,20}\.webp$/.test(path)) return next(); // the whipped cream edges of the Whipped template
  if (/^\/assets\/patisserie\/[a-z0-9-]{2,20}\.(webp|svg)$/.test(path)) return next(); // the shopfront art of the Patisserie Window template
  if (/^\/assets\/stock\/[a-z0-9-]{3,34}\.webp$/.test(path)) return next(); // stock photos for premium templates
  if (!/^[a-z0-9.-]{4,253}$/.test(host)) return plain('Not found', 404);
  const shop = await hostShop(host);
  if (shop === undefined) return plain('This website is taking a moment. Please try again shortly.', 503);
  if (!shop || !/^[a-z0-9-]{2,60}$/.test(shop.slug || '')) return plain('This web address is not connected to a website yet.', 404);
  if (path === '/favicon.png' || path === '/favicon.ico' || path === '/apple-touch-icon.png') return (await shareImg(shop.slug, true)) || env.ASSETS.fetch(new Request(new URL('/lilac/assets/favicon.svg', url)));
  if (path === '/site.webmanifest') {
    const nm = String(shop.business || 'Custom Cakes').slice(0, 60);
    return new Response(JSON.stringify({ name: nm, short_name: nm.slice(0, 24), start_url: '/', scope: '/', display: 'browser', background_color: '#ffffff', theme_color: '#ffffff',
      icons: [{ src: '/favicon.png', sizes: '256x256', type: 'image/png', purpose: 'any' }] }), { headers: { 'Content-Type': 'application/manifest+json', 'Cache-Control': 'public, max-age=3600' } });
  }
  if (path === '/share.jpg') return (await shareImg(shop.slug)) || plain('Not found', 404);
  if (path === '/robots.txt') return new Response(`User-agent: *\nAllow: /\nSitemap: https://${host}/sitemap.xml\n`, { headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=3600' } });
  // Every page of the artist's website for Google: built-in pages that are switched on, plus their extra pages.
  if (path === '/sitemap.xml') {
    let site = {};
    try { const r = await fetch(SB + '/rest/v1/rpc/shop_site', { method: 'POST', headers: { apikey: SBKEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_slug: shop.slug }), signal: AbortSignal.timeout(4000) }); const j = r.ok ? await r.json() : null; site = (j && j.site) || {}; } catch {}
    const hid = new Set([...(Array.isArray(site.hide) ? site.hide : []), ...(makeWord(site.make) === 'Cakes' ? [] : ['guides', 'servings'])]), urls = ['/'];
    const views = [['gallery', 'gallery'], ['flavors', 'flavors'], ['about', 'about'], ['reviews', 'reviews'], ['faq', 'faq'], ['guides', 'guides'], ['dates', 'dates'], ['servings', 'servings'], ['info', 'policies']];
    for (const [v, k] of views) if (!hid.has(k)) urls.push('/?v=' + v);
    (Array.isArray(site.pages) ? site.pages : []).slice(0, 8).forEach((g, i) => { if (g && g.menu !== false) urls.push('/?page=' + (i + 1)); });
    const xml = urls.map((u) => `<url><loc>https://${host}${u.replace(/&/g, '&amp;')}</loc></url>`).join('');
    return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${xml}</urlset>\n`, { headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=3600' } });
  }
  // Old page addresses (like /faq.html or /party-cakes.html from the artist's last website) land on the matching part of this one.
  if (path !== '/') { const m = /^\/([a-z0-9-]{1,60})(?:\.html?)?\/?$/i.exec(path); return go(m && m[1].toLowerCase() !== 'index' ? '/?p=' + m[1].toLowerCase() : '/', null, 301); }
  const sv = url.searchParams.get('v') || '', pq = /^[1-8]$/.test(url.searchParams.get('page') || '') ? '?page=' + url.searchParams.get('page') : /^(gallery|menu|flavors|about|reviews|faq|info|order|guides|dates|servings|orders|preorder|gifts|ordering|delivery|contact)$/.test(sv) ? '?v=' + sv : '';
  const res = await env.ASSETS.fetch(new Request(new URL('/site', url), { headers: { Accept: 'text/html' } }));
  if (!res.ok) return plain('This website is taking a moment. Please try again shortly.', 503);
  const name = String(shop.business || 'Custom Cakes').slice(0, 80), area = String(shop.area || '').trim().slice(0, 60), title = `${name} · Custom ${makeWord(shop.make)}${area ? ' in ' + area : ''}`;
  const desc = (String(shop.intro || shop.tagline || '').replace(/\s+/g, ' ').trim() || siteDesc(name, shop.make)).slice(0, 180);
  const at = v => String(v).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  const out = new HTMLRewriter()
    .on('title', { element(e) { e.setInnerContent(title); } })
    .on('meta[name="description"]', { element(e) { e.setAttribute('content', desc); } })
    .on('link[rel="icon"]', { element(e) { e.setAttribute('href', '/favicon.png'); e.removeAttribute('type'); e.after('<link rel="apple-touch-icon" href="/apple-touch-icon.png"><link rel="manifest" href="/site.webmanifest"><meta name="apple-mobile-web-app-title" content="' + at(name.slice(0, 24)) + '">', { html: true }); } })
    .on('head', { element(e) { e.append(`<meta name="dcb-shop" content="${at(shop.slug)}"><meta property="og:title" content="${at(title)}"><meta property="og:description" content="${at(desc)}"><meta property="og:url" content="https://${at(host)}/${pq}"><meta property="og:image" content="https://${at(host)}/share.jpg"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="https://${at(host)}/share.jpg"><link rel="canonical" href="https://${at(host)}/${pq}">`, { html: true }); } })
    .transform(new Response(res.body, { status: 200, headers: { 'Content-Type': 'text/html; charset=utf-8' } }));
  out.headers.set('Content-Security-Policy', SITE_CSP);
  out.headers.set('X-Content-Type-Options', 'nosniff');
  out.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  out.headers.set('Cache-Control', 'public, max-age=120');
  return out;
}

// CLOSED FOR THE REDESIGN (owner, Dec 23: "No one but me"). To open again: set CLOSED to false. Notes: tools/notes/closed.md
// While closed, everyone sees closed.html as the front page and every other page of ours sends them there. Still open: this list,
// which is what a bakery's customers use (order, quote, pay, their website), the sign-in page, the legal pages and
// the owner's Phone Calls page (it shows nothing without the owner's sign-in; the server checks).
const CLOSED = true;
const STAY_OPEN = /^\/(account|site|request|order|quote|portal|review|links|voucher|portfolio|find-orders|confirm|book|chat|books|helper|my-data|unsubscribe|leave-list|privacy|terms|sms-consent|offline|closed|phone|canva-review-6d8ad9bc2b54)(\.html)?\/?$|^\/with\/[a-z0-9-]{3,60}\/?$/i; // /with/<bakery>: a customer's invite to design in the app
const SAY_CLOSED = /^\/(account|privacy|terms|sms-consent|find-orders|my-data|leave-list|unsubscribe)(\.html)?\/?$/i;
const isPage = p => !/\.[a-z0-9]{2,12}$/i.test(p) || /\.html$/i.test(p);
async function closedTo(request, env, url) {
  if (!CLOSED || !['GET', 'HEAD'].includes(request.method)) return false;
  const p = url.pathname, q = url.searchParams;
  if (!isPage(p) || /^\/(team(\/.*)?|s\/.+|o\/.+|app-version|site-icon|share-img)$/i.test(p) || p === '/team/') return false;
  // a customer looking at a cake: a review link, a cake on a quote, or designing one from an order form
  if (/^\/studio(\.html)?\/?$/i.test(p) && (q.has('review') || q.get('view') === '1' || q.get('attach') === '1')) return false;
  if (STAY_OPEN.test(p) && !(/^\/site/i.test(p) && /^demo$/i.test(q.get('shop') || 'demo'))) return false;
  if (p === '/') return true;
  const tok = await tokenFor(env);
  return !(tok && (same(cookie(request, 'dcb_team'), tok) || same(cookie(request, 'dcb_beta'), await betaFor(env))));
}
// THE STUDIO IS HELD BACK (owner, Dec 23): this starts to matter when CLOSED turns false. Artists and visitors go to the home page,
// at "Cake Design Studio, Coming Soon". Still open: customers' cake links (review, view=1, attach=1), the team, and our own accounts
// (the dcb_own cookie from /team/auth; the Canva reviewer is one). When the Studio is back: set STUDIO_HELD to false.
const STUDIO_HELD = true;
const ownFor = env => teamKey(env) ? sha256('dcb-own|' + teamKey(env)) : Promise.resolve('');
async function studioHeld(request, env, url) {
  const m = /^\/studio(-next|-old)?(\.html)?\/?$/i.exec(url.pathname), q = url.searchParams;
  if (CLOSED || !STUDIO_HELD || !m || !['GET', 'HEAD'].includes(request.method)) return false;
  if (!m[1] && (q.has('review') || q.get('view') === '1' || q.get('attach') === '1')) return false;
  const tok = await tokenFor(env);
  return !(tok && (same(cookie(request, 'dcb_team'), tok) || same(cookie(request, 'dcb_own'), await ownFor(env))));
}
// Our own test accounts, and the account the Canva reviewers use, all sit on our own email address.
async function ownAccount(token) {
  const r = await fetch(SB + '/auth/v1/user', { headers: { apikey: SBKEY, Authorization: 'Bearer ' + token } }).catch(() => null);
  const u = r && r.ok ? await r.json().catch(() => null) : null;
  return !!(u && u.email_confirmed_at && /@dreamcakebuilder\.com$/i.test(u.email || ''));
}
// VIEW-ONLY STUDIO LINK for a reviewer (owner, Dec 24: access for Gemini). /studio?guest=CODE opens the Studio and nothing else;
// signed out there, so it is look-only. This repo is public, so only the code's fingerprint is here. Ends by itself on the date.
// To end it sooner: const GUEST = null.
const GUEST = { print: '334b1c88760ed6f87af163bbe49c65192bce05bd249a90c0653658b680718337', until: Date.parse('2027-01-08T06:00:00Z') };
async function guestView(request, url) {
  const code = url.searchParams.get('guest');
  if (!GUEST || !code || !['GET', 'HEAD'].includes(request.method) || !/^\/studio(\.html)?\/?$/i.test(url.pathname) || Date.now() > GUEST.until) return false;
  return same(await sha256('dcb-guest|' + code), GUEST.print);
}
// PRIVATE TRY-OUT OF THE DREAM CAKE STUDIO APP (owner, Jan 1): /try-app/CODE/ serves the app's own screens from app-preview/, so the owner can use it
// on a real iPhone before Apple's program. The code is in the address, so a Home Screen icon keeps working. Only its fingerprint is here (public repo).
// It opens nothing else of ours, and the server still decides who may sign in. To end it: const APP_TRY = null, and delete app-preview/.
const APP_TRY = '5edbaee225d82b7801124840fab29cf1e165ec186cb5fddb925a4afc50b1707b';
async function appTry(request, env, url) {
  const m = /^\/try-app\/([a-z0-9]{12})(\/.*)?$/.exec(url.pathname);
  if (!APP_TRY || !m || !['GET', 'HEAD'].includes(request.method) || !same(await sha256('dcb-app-try|' + m[1]), APP_TRY)) return null;
  if (!m[2]) return Response.redirect(new URL(url.pathname + '/' + url.search, url), 302);
  if (/^\/(assets|lilac)\//.test(m[2])) return Response.redirect(new URL(m[2] + url.search, url), 302); // the site's own pictures and pieces
  const f = m[2] === '/studio.html' ? '/studio' : m[2];
  if (!/^\/(?:[\w-]+\/)?[\w.-]*$/.test(f)) return new Response('Not found', { status: 404 });
  const r = await env.ASSETS.fetch(new Request(new URL('/app-preview' + f, url), { method: request.method, headers: request.headers }));
  const out = new Response(r.body, r);
  for (const [k, v] of [['Cache-Control', 'private, no-cache'], ['X-Robots-Tag', 'noindex, nofollow'], ['Referrer-Policy', 'no-referrer']]) out.headers.set(k, v);
  return out;
}
// On an artist's own web address only these paths are handled here; the rest are plain files, as before.
const ARTIST_PATHS = new Set(["/", "/.gitignore", "/AGENTS.md", "/CLAUDE.md", "/README.md", "/about", "/about-heather", "/about-heather.html", "/about.html", "/app-version", "/apple-touch-icon.png", "/beta-admin", "/beta-admin.html", "/beta-admin/", "/cake-guides", "/cake-guides.html", "/cake-pops", "/cake-pops.html", "/calendar", "/calendar.html", "/contact", "/contact.html", "/cookies", "/cookies.html", "/cupcakes", "/cupcakes.html", "/faq", "/faq.html", "/favicon.ico", "/favicon.png", "/flavor-shop", "/flavor-shop.html", "/flavors", "/flavors.html", "/gallery", "/gallery.html", "/index", "/index.html", "/links", "/links.html", "/lollipops", "/lollipops.html", "/menu", "/menu.html", "/misc-designs", "/misc-designs.html", "/order", "/order.html", "/party-cakes", "/party-cakes.html", "/portfolio", "/portfolio.html", "/pretzels", "/pretzels.html", "/pricing", "/pricing.html", "/pricing/", "/privacy-policy", "/privacy-policy.html", "/quote", "/quote.html", "/request", "/request.html", "/reviews", "/reviews.html", "/rice-krispie-treats", "/rice-krispie-treats.html", "/robots.txt", "/sculpted-cakes", "/sculpted-cakes.html", "/share-img", "/share.jpg", "/shop", "/shop.html", "/shop/", "/site", "/site-icon", "/site.html", "/site.webmanifest", "/sitemap.xml", "/sweet-words", "/sweet-words.html", "/team", "/team/", "/team/auth", "/team/out", "/wedding-cakes", "/wedding-cakes.html"]);
const artistPath = p => ARTIST_PATHS.has(p) || ["/tools/", "/scripts/", "/.github/", "/.claude/", "/s/"].some(x => p.startsWith(x));

async function textLink(code) {
  let to = '';
  try { const r = await fetch('https://gcorvodfcxhumesttwvj.supabase.co/rest/v1/rpc/shop_text_link_open', { method: 'POST', headers: { apikey: 'sb_publishable_6ruYyVr__8c65Az5WCsiaA_jD9AcOgb', 'Content-Type': 'application/json' }, body: JSON.stringify({ p_code: code }), signal: AbortSignal.timeout(6000) }); const j = r.ok ? await r.json() : ''; if (typeof j === 'string' && /^\/(quote|confirm)\?t=[0-9a-f-]{36}$/.test(j)) to = j; } catch {}
  const h = { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex', 'Referrer-Policy': 'no-referrer' };
  return to ? new Response(null, { status: 302, headers: { ...h, Location: 'https://www.dreamcakebuilder.com' + to } })
    : new Response('<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Link Not Found</title><body style="font:18px/1.5 system-ui,sans-serif;max-width:28em;margin:15vh auto;padding:0 20px"><h1 style="font-size:24px">This Link Has Ended</h1><p>Please text or email your bakery for a new one.</p>', { status: 404, headers: { ...h, 'Content-Type': 'text/html; charset=utf-8' } });
}
export async function onRequest({ request, next, env }) {
  const url = new URL(request.url);
  const path = url.pathname;

  const host = url.hostname.toLowerCase();
  // Short links in a bakery's texts (Texting First): /q/<code>, on our address and on the bakery's own. Works while the site is closed.
  const tl = /^\/q\/([a-z0-9]{10})\/?$/i.exec(path);
  if (tl && (request.method === 'GET' || request.method === 'HEAD')) return textLink(tl[1].toLowerCase());
  if (!OURS.test(host)) return artistPath(path) ? artistSite(host, url, request, env, next) : next();

  // Build files (scripts, tools, workflows) live in the repo but are not part of the website.
  if (/^\/(tools|scripts|\.github)(\/|$)/i.test(path) || /^\/(README\.md|CLAUDE\.md|AGENTS\.md|\.gitignore)$/i.test(path) || /^\/\.claude(\/|$)/i.test(path)) return new Response('Not found', { status: 404, headers: { 'Content-Type': 'text/plain', 'X-Robots-Tag': 'noindex' } });

  const tryOut = await appTry(request, env, url); if (tryOut) return tryOut;
  if (/^\/app-preview(\/|$)/i.test(path)) return new Response('Not found', { status: 404, headers: { 'Content-Type': 'text/plain', 'X-Robots-Tag': 'noindex' } });

  if (await guestView(request, url)) {
    const res = await next(), out = new Response(res.body, res);
    for (const [k, v] of [['Cache-Control', 'private, no-store'], ['X-Robots-Tag', 'noindex, nofollow'], ['Referrer-Policy', 'no-referrer']]) out.headers.set(k, v);
    return out;
  }

  if (await closedTo(request, env, url)) {
    if (path !== '/') return go('/', ...clear, 'dcb_beta=; Path=/; Max-Age=0; Secure; HttpOnly; SameSite=Lax', 'dcb_beta_ui=; Path=/; Max-Age=0; Secure; SameSite=Lax');
    const page = await env.ASSETS.fetch(new Request(new URL('/closed', url), { headers: { Accept: 'text/html' } }));
    const out = new Response(request.method === 'HEAD' ? null : page.body, { status: page.ok ? 200 : 503, headers: page.headers });
    out.headers.delete('ETag'); out.headers.set('Cache-Control', 'no-store');
    return out;
  }

  // dcb_beta_ui goes too, so the next page asks /team/auth again and one of our own accounts gets its dcb_own cookie.
  if (await studioHeld(request, env, url)) return go('/#everything', 'dcb_beta_ui=; Path=/; Max-Age=0; Secure; SameSite=Lax');

  // The new Studio's try-out page became the real one (Dec 23).
  if (/^\/studio-next(\.html)?\/?$/i.test(path)) return Response.redirect(new URL('/studio' + url.search, url), 302);

  // Signed in with a site admin account: unlock this device without the team password.
  if (path === '/team/auth') {
    if (request.method !== 'POST') return new Response('Not found', { status: 404 });
    const body = await request.json().catch(() => ({}));
    const token = typeof body.token === 'string' ? body.token.slice(0, 4000) : '';
    let admin = false;
    if (token) {
      const r = await fetch('https://gcorvodfcxhumesttwvj.supabase.co/rest/v1/rpc/is_site_admin', {
        method: 'POST', headers: { apikey: 'sb_publishable_6ruYyVr__8c65Az5WCsiaA_jD9AcOgb', Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' }, body: '{}'
      }).catch(() => null);
      admin = !!(r && r.ok && (await r.json().catch(() => false)) === true);
    }
    const tok = await tokenFor(env);
    // Artists whose plan or free trial includes Orders (Studio + Orders and up) can open Orders and the calendar on their devices, nothing else private.
    if (!admin && token && tok) {
      const r2 = await fetch('https://gcorvodfcxhumesttwvj.supabase.co/rest/v1/rpc/dcb_has_orders_access', {
        method: 'POST', headers: { apikey: 'sb_publishable_6ruYyVr__8c65Az5WCsiaA_jD9AcOgb', Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' }, body: '{}'
      }).catch(() => null);
      if (r2 && r2.ok && (await r2.json().catch(() => false)) === true) {
        const own = CLOSED || STUDIO_HELD ? await ownAccount(token) : false;
        if (CLOSED && !own) return new Response(JSON.stringify({ ok: false }), { status: 403, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
        const h = new Headers({ 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
        if (own) h.append('Set-Cookie', `dcb_own=${await ownFor(env)}; Path=/; Max-Age=${60 * 60 * 24 * 30}; Secure; HttpOnly; SameSite=Lax`);
        h.append('Set-Cookie', betaCookie(await betaFor(env))); h.append('Set-Cookie', betaUi);
        return new Response(JSON.stringify({ ok: true, beta: true }), { status: 200, headers: h });
      }
    }
    if (!admin || !tok) return new Response(JSON.stringify({ ok: false }), { status: 403, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
    const h = new Headers({ 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
    h.append('Set-Cookie', keyCookie(tok)); h.append('Set-Cookie', uiCookie);
    return new Response(JSON.stringify({ ok: true }), { status: 200, headers: h });
  }
  // Signing out locks this device again (the private pages and the Private menu), team and beta alike.
  if (path === '/team/out') {
    if (request.method !== 'POST') return new Response('Not found', { status: 404 });
    const h = new Headers({ 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
    for (const c of [...clear, 'dcb_own=; Path=/; Max-Age=0; Secure; HttpOnly; SameSite=Lax', 'dcb_beta=; Path=/; Max-Age=0; Secure; HttpOnly; SameSite=Lax', 'dcb_beta_ui=; Path=/; Max-Age=0; Secure; SameSite=Lax']) h.append('Set-Cookie', c);
    return new Response('{"ok":true}', { status: 200, headers: h });
  }
  if (path === '/team' || path === '/team/') {
    if (url.searchParams.has('off')) return go('/', ...clear);
    // setup check: says only whether a password is configured, never anything about it
    if (url.searchParams.has('check')) return new Response(teamKey(env) ? 'team password is set, ' + teamKey(env).length + ' characters' + (teamKey(env) !== String(env.TEAM_KEY) ? ' (extra spaces or line breaks were ignored)' : '') : 'team password is NOT set', { headers: { 'Content-Type': 'text/plain', 'Cache-Control': 'no-store' } });
    let key = url.searchParams.get('key') || '';
    if (request.method === 'POST') { try { key = String((await request.formData()).get('key') || '').trim(); } catch { key = ''; } }
    else if (!key) return new Response(FORM, { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } });
    const tok = await tokenFor(env);
    key = key.trim();
    if (key && teamKey(env) && same(await sha256('dcb-team|' + key), tok)) return go('/shop', keyCookie(tok), uiCookie);
    if (request.method === 'POST') {
      const msg = '<p style="color:#b00020;margin:0 0 12px">That password did not match. You typed ' + key.length + ' characters; the saved one has ' + teamKey(env).length + '.</p>';
      return new Response(FORM.replace('</h1>', '</h1>' + msg), { status: 401, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } });
    }
    return go('/coming-soon');
  }

  if (LOCKED.test(path)) {
    const tok = await tokenFor(env);
    const beta = BETA_OPEN.test(path) && tok && same(cookie(request, 'dcb_beta'), await betaFor(env));
    if (!same(cookie(request, 'dcb_team'), tok) && !beta) return go(/^\/beta-admin/i.test(path) ? '/coming-soon' : '/pricing', ...clear); // Dec 16: the app is open, so people without access (a finished trial, or signed out) see the plans
    const res = await next();
    // The Orders app is told which release it is, so a tab left open for days can notice a newer one (see /app-version).
    const ver = String(env.CF_PAGES_COMMIT_SHA || '').slice(0, 12);
    const body = ver && /^\/shop/i.test(path) && (res.headers.get('content-type') || '').includes('text/html')
      ? new HTMLRewriter().on('head', { element(e) { e.append(`<meta name="dcb-v" content="${ver}">`, { html: true }); } }).transform(res).body : res.body;
    const out = new Response(body, res);
    out.headers.set('Cache-Control', 'private, no-store');
    out.headers.set('X-Robots-Tag', 'noindex');
    return out;
  }
  if (path === '/app-version') return new Response(JSON.stringify({ v: String(env.CF_PAGES_COMMIT_SHA || '').slice(0, 12) }), { headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
  if (path === '/site-icon' && request.method === 'GET') {
    const slug = (url.searchParams.get('shop') || '').trim().toLowerCase();
    return (/^[a-z0-9-]{2,60}$/.test(slug) && await shareImg(slug, true)) || next();
  }
  if (path === '/share-img' && request.method === 'GET') {
    const slug = (url.searchParams.get('shop') || '').trim().toLowerCase();
    return (/^[a-z0-9-]{2,60}$/.test(slug) && await shareImg(slug)) || new Response('Not found', { status: 404 });
  }
  // Short website links (card afdc4e34): /s/<name> goes straight to the website and keeps ?v=gallery and the rest, so the short
  // address that site.html puts back in the browser opens the same page when reloaded. Functions win over the old 302 in _redirects.
  {
    const sm = /^\/s\/([A-Za-z0-9-]{2,60})\/?$/.exec(path);
    if (sm && (request.method === 'GET' || request.method === 'HEAD')) {
      const q = new URLSearchParams(url.search); q.delete('shop');
      const t = q.toString();
      return new Response(null, { status: 302, headers: { Location: '/site?shop=' + sm[1].toLowerCase() + (t ? '&' + t : ''), 'Cache-Control': 'no-cache' } });
    }
  }
  if (/^\/site(\.html)?\/?$/i.test(path) && request.method === 'GET') {
    const slug = (url.searchParams.get('shop') || '').trim().toLowerCase();
    if (/^[a-z0-9-]{2,60}$/.test(slug)) {
      const staged = stagedCard(slug, url);
      const [res, p] = await Promise.all([next(), staged || shopPreview(slug, 'site')]);
      if (!p) { const m = await movedTo(slug, url); if (m) return m; }
      if (p && !staged) p.img = `${url.origin}/share-img?shop=${slug}`;
      return withPreview(res, p, url.href);
    }
  }
  // A baker's invite link for the Dream Cake Studio app: /with/<bakery> shows with.html, which reads the name from the address.
  if (/^\/with\/[a-z0-9-]{3,60}\/?$/i.test(path) && ['GET', 'HEAD'].includes(request.method)) {
    const res = await env.ASSETS.fetch(new Request(new URL('/with', url), { headers: { Accept: 'text/html' } })), out = new Response(request.method === 'HEAD' ? null : res.body, res);
    out.headers.delete('ETag'); out.headers.set('Cache-Control', 'no-cache'); out.headers.set('X-Robots-Tag', 'noindex'); return out;
  }
  if (path === '/quote-pic.jpg' && request.method === 'GET') {
    const t = url.searchParams.get('t') || '';
    return (QTOK.test(t) && await quotePic(t)) || new Response('Not found', { status: 404, headers: { 'Cache-Control': 'no-store' } });
  }
  if (/^\/quote(\.html)?\/?$/i.test(path) && request.method === 'GET') {
    const t = url.searchParams.get('t') || '';
    if (QTOK.test(t)) {
      const [res, c] = await Promise.all([next(), quoteCard(t)]);
      const p = quotePreview(c, t, url.origin); if (!p) return res;
      const out = await withPreview(res, p, url.href);
      if (out !== res) { out.headers.set('Cache-Control', 'private, no-cache'); out.headers.delete('ETag'); }
      return out;
    }
  }
  const pv = path.match(/^\/(request|review|portfolio|links|order)(\.html)?\/?$/i);
  if (pv && request.method === 'GET') {
    const slug = (url.searchParams.get('shop') || '').trim().toLowerCase();
    if (/^[a-z0-9-]{2,60}$/.test(slug)) {
      const [res, p] = await Promise.all([next(), stagedCard(slug, url) || shopPreview(slug, pv[1].toLowerCase())]);
      if (!p) { const m = await movedTo(slug, url); if (m) return m; }
      return withPreview(res, p, url.href);
    }
  }
  const res = await next();
  // While closed, our own open pages (Account, Terms, Privacy...) explain a tap on a page that isn't open yet, instead of dropping people on Opening Soon.
  if (!CLOSED || !SAY_CLOSED.test(path) || !(res.headers.get('Content-Type') || '').includes('text/html')) return res;
  return new HTMLRewriter().on('head', { element(e) { e.append(`<script src="/assets/dcb-closed.js?v=1" data-open="${STAY_OPEN.source.replace(/&/g, '&amp;').replace(/"/g, '&quot;')}"></script>`, { html: true }); } }).transform(res);
}
