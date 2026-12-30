/* Nocturne Bakehouse layouts: Velvet Split (?nv=split), Spotlight Carousel (?nv=spotlight) and Evening Ledger (?nv=ledger,
   which is five pages: ?view=home, gallery, menu, about and request). No prices, no finish picker, no theme switcher, no made-up reviews or questions for a real baker. */
(function () {
  'use strict';
  var D = window.DCB_NOCTURNE;
  /* Preview only (the Test Client with &stock=1): a made-up bakery. A real baker never sees these words. */
  if (D.preview && D.stock) {
    Object.assign(D, {
      persona: true, name: 'Nocturne Bakehouse', baker: 'Simone Laurent', tagline: 'Sculpted cakes for evening celebrations.',
      intro: 'Candlelit cakes for black-tie weddings, anniversaries and formal dinners.',
      about: 'I’m Simone. I bake for the part of the night when the candles are lit and everyone sits a little closer.\n\nEvery cake is sculpted by hand and finished to suit your table.',
      ann: 'Now Taking Spring Wedding Requests', area: '', studio: 'Evening Cake Studio by Simone Laurent', hours: 'Pickup Thursday to Saturday, 10:00 AM to 4:00 PM',
      logo: '', phone: '', email: '', social: [], diet: {}, minDays: 0, full: [], brand: true, accepting: true, delivery: true, policies: '',
      flav: [{ t: 'Cake', items: ['Vanilla Bean', 'Dark Chocolate', 'Champagne', 'Almond', 'Red Velvet'] }, { t: 'Filling', items: ['Salted Caramel', 'Raspberry Preserve', 'Espresso Cream', 'Vanilla Mascarpone', 'Black Cherry'] }],
      reviews: [
        { name: 'Helena M.', cake: 'Black-Tie Wedding', body: 'It looked like part of the room. Guests photographed it before they found their seats.' },
        { name: 'Andre and Joy', cake: '25th Anniversary', body: 'The dark chocolate and black cherry was the best thing on the table.' }],
      faq: [{ q: 'How Far Ahead Should I Ask?', a: 'At least 7 days. Weddings are happiest with a few months.' }, { q: 'When Can I Pick Up?', a: 'Thursday to Saturday. Delivery is quoted separately.' }, { q: 'What About Allergies?', a: 'Tell us about every allergy on your request, including for your guests.' }]
    });
    D.closed = []; for (var c = 0; c < 180; c++) { var cd = new Date(); cd.setDate(cd.getDate() + c); if (cd.getDay() < 4) D.closed.push(cd.getFullYear() + '-' + String(cd.getMonth() + 1).padStart(2, '0') + '-' + String(cd.getDate()).padStart(2, '0')); }
    document.title = 'Nocturne Bakehouse · Custom Cakes';
  }
  /* A baker's site shows the layout they saved. ?nv= works on the Test Client preview only. */
  var asked = D.preview ? new URL(location.href).searchParams.get('nv') : '';
  var edition = asked || D.edition;
  if (edition !== 'spotlight' && edition !== 'ledger') edition = 'split';

  var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var all = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var lead = D.minDays > 7 ? D.minDays : 7;
  var iso = function (d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  var part = function (v, o) { return new Date(v + 'T12:00').toLocaleDateString('en-US', o); };
  var say = function (v) { return part(v, { weekday: 'short', month: 'short', day: 'numeric' }); };
  var name = D.name || 'Our Bakery';
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Gallery ---------- */
  var CATS = [['weddings', 'Weddings', /wedding|vow|bridal|engage/i], ['anniversaries', 'Anniversaries', /anniversar/i], ['celebration', 'Celebration', /./]];
  var ST = '/assets/nocturne/stock/';
  var s = function (f, cat, title, serv) { return { url: ST + f + '.webp', cat: cat, title: title, serv: serv, sample: true }; };
  var SAMPLES = [
    s('tiers', 'weddings', 'Gilded Three Tier', 'About 75 Servings · 6"+8"+10"'),
    s('roses', 'weddings', 'Burgundy Rose Cascade', 'About 36 Servings · 6"+8"'),
    s('pearls', 'anniversaries', 'Champagne Pearls', 'About 36 Servings · 6"+8"'),
    s('figs', 'anniversaries', 'Fig and Dark Chocolate', 'About 24 Servings · 8"'),
    s('espresso', 'celebration', 'Espresso and Gold', 'About 24 Servings · 8"'),
    s('cupcakes', 'celebration', 'Candlelight Cupcakes', 'By the Dozen')
  ];
  var real = (D.gallery || []).map(function (g) {
    var hit = CATS.filter(function (c) { return c[2].test((g.tag || '') + ' ' + (g.title || '')); })[0];
    return { url: g.url, cat: hit ? hit[0] : 'celebration', title: g.title || 'A Cake by ' + name, serv: '' };
  });
  var looks = real.length ? real : D.noGallery ? [] : SAMPLES;
  var hero = D.hero ? { url: D.hero } : looks[0] || { url: ST + 'tiers.webp', sample: true };

  /* ---------- Choices that survive a refresh ---------- */
  var SIZES = [12, 24, 36, 50, 75];
  /* 12 stands for a small gathering of 10 to 15: one 6" or 8" cake. */
  var sizeLabel = function (n) { return n === 12 ? '10 to 15' : n + (n === 75 ? '+' : ''); };
  var shop = new URL(D.reqUrl, location.href).searchParams.get('shop') || name;
  var KEY = 'nbSelection:' + shop;
  var state = { look: '', cake: '', filling: '', servings: 0, tap: 0, date: '', cat: '', open: false };
  try { var kept = JSON.parse(sessionStorage.getItem(KEY)) || {}; Object.keys(state).forEach(function (k) { if (typeof kept[k] === typeof state[k]) state[k] = kept[k]; }); } catch (e) {}
  var save = function () { try { sessionStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} };

  /* ---------- Pickup days (the baker's own closed and full days) ---------- */
  var days = (function () {
    var out = [];
    for (var i = lead; out.length < 9 && i < lead + 150; i++) { var d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + i); var v = iso(d); if ((D.closed || []).indexOf(v) < 0 && (D.full || []).indexOf(v) < 0) out.push(v); }
    return out;
  })();
  /* Later dates (Dec 28): any open day, months ahead. */
  var rule = DCBDayCal({ prefix: 'nb', el: document.createElement('div'), lead: lead, closed: D.closed, onPick: function () {} });
  if (state.date && days.indexOf(state.date) < 0 && !rule.ok(state.date)) state.date = '';

  /* Cake sizes must read the same here as on the order form: same chart, same rule and the baker's own size list.
     SVC and fits() copy SVC and szPlans in request.html; change both together. */
  var SVC = { r: { p: { 4: 6, 5: 8, 6: 12, 7: 14, 8: 20, 9: 24, 10: 28, 11: 34, 12: 40, 13: 48, 14: 63, 16: 77, 18: 100 }, w: { 4: 8, 5: 10, 6: 12, 7: 16, 8: 24, 9: 32, 10: 38, 11: 42, 12: 56, 13: 64, 14: 78, 16: 100, 18: 127 } }, s: { p: { 4: 6, 5: 9, 6: 12, 7: 16, 8: 20, 9: 24, 10: 30, 11: 36, 12: 48, 13: 56, 14: 63, 16: 80, 18: 108 }, w: { 4: 8, 5: 12, 6: 18, 7: 24, 8: 32, 9: 40, 10: 50, 11: 60, 12: 72, 13: 84, 14: 98, 16: 128, 18: 162 } } };
  var sizeForm = null;
  function fits(g, k) {
    var list = (Array.isArray(sizeForm.sizes) && sizeForm.sizes.length ? sizeForm.sizes : ['6"', '8"', '9"', '10"', '12"', '14"']).map(function (t) {
      var m = String(t).match(/(\d+(?:\.\d+)?)\s*(?:"|”|″|in\b|inch)/i); return m && !/\d\s*[x×]\s*\d/i.test(t) ? { in: +m[1], sq: /square/i.test(t) } : null;
    }).filter(function (x) { return x && x.in >= 3 && x.in <= 18; });
    var round = list.filter(function (x) { return !x.sq; }), by = {}, best = {};
    (round.length ? round : list).forEach(function (x) { var v = SVC[x.sq ? 's' : 'r'][k][x.in]; by[x.in] = { in: x.in, sq: x.sq, s: v != null ? v : Math.round((x.sq ? x.in * x.in : Math.PI * x.in * x.in / 4) / (k === 'w' ? 2 : 3)) }; });
    var L = Object.keys(by).map(function (n) { return by[n]; }).sort(function (a, b) { return a.in - b.in; });
    (function walk(i, st, sv) {
      var n = st.length;
      if (n) {
        var ex = sv - g;
        if (ex >= 0) { var gp = st.slice(1).map(function (x, j) { return x.in - st[j].in; }), odd = gp.length ? Math.max.apply(null, gp) - Math.min.apply(null, gp) : 0, b = best[n]; if (!b || ex < b.ex || (ex === b.ex && odd < b.odd)) best[n] = { st: st.slice(), sv: sv, ex: ex, odd: odd }; }
        if (n >= 4) return;
      }
      for (var j = i; j < L.length; j++) { var d = n ? L[j].in - st[n - 1].in : 2; if (d < 1.5) continue; if (d > 4) break; st.push(L[j]); walk(j + 1, st, sv + L[j].s); st.pop(); }
    })(0, [], 0);
    var ns = Object.keys(best).map(Number).sort(function (a, b) { return a - b; }); if (!ns.length) return '';
    var f = ns[0], cap = Math.max(g * 1.6, g + 16);
    var names = ns.filter(function (n) { return n <= f + 2 && (n === f || best[n].sv <= cap); }).map(function (n) { return best[n].st.map(function (x) { return x.in + '"'; }).join('+') + (best[n].st[0].sq ? ' Square' : ''); });
    return names.length > 1 ? names.slice(0, -1).join(', ') + ' or ' + names[names.length - 1] : names[0];
  }
  var servName = function (n) { return sizeLabel(n) + ' Servings'; };
  function sizeNote() {
    var n = state.servings;
    if (!n) return 'Choose about how many guests you will serve.';
    var p = sizeForm && sizeForm.servHelp !== false ? fits(n, 'p') : '', w = p ? fits(n, 'w') : '';
    return (n === 12 ? '' : 'About ') + servName(n) + '. ' + (p ? 'Most events: ' + p + '. ' + (w ? 'Weddings: ' + w + '. ' : '') : '') + 'Your quote confirms the tiers.';
  }

  /* ---------- Page ---------- */
  var accepting = D.accepting !== false;
  var flav = (D.flav || []).filter(function (g) { return g && (g.items || []).length && !/frost|icing|finish|cover|butter ?cream|fondant/i.test(g.t || ''); });
  var kindOf = function (g) { return /fill/i.test(g.t) ? 'filling' : 'cake'; };
  var reviews = (D.reviews || []).filter(function (r) { return r && r.body; }).slice(0, 3);
  var faq = (D.faq || []).filter(function (f) { return f && f.q && f.a; }).slice(0, 6);
  var social = (D.social || []).filter(function (x) { return x && x[1] && /^https?:/i.test(x[1]); });
  var paged = edition === 'ledger';
  var hasAbout = !!(D.about || reviews.length || faq.length), hasMenu = !!(flav.length || accepting);
  var has = { home: true, gallery: !!looks.length, menu: hasMenu, about: hasAbout, request: true };
  var links = paged ? [['hero', 'Home'], looks.length && ['gallery', 'The Gallery'], hasMenu && ['menu', 'Menu & Pairings'], hasAbout && ['about', 'About'], accepting && ['request', 'Start a Request']].filter(Boolean)
    : [looks.length && ['gallery', 'The Gallery'], flav.length && ['menu', 'Pick Your Flavors'], accepting && ['servings', 'Servings'], hasAbout && ['about', 'About'], accepting && ['request', 'Start a Request']].filter(Boolean);
  var PAGE_OF = { hero: 'home', servings: 'menu' };
  function pageUrl(v) { var u = new URL(location.href); u.searchParams.set('view', v); return u.pathname + u.search; }
  var go = function (id, text, cls) { return '<a class="' + cls + '" href="' + (paged ? esc(pageUrl(PAGE_OF[id] || id)) : '#nb-' + id) + '" data-nb-go="' + id + '">' + text + '</a>'; };
  var head = function (label, title) { return '<div class="nb-head"><p class="nb-label">' + label + '</p><h2 tabindex="-1">' + title + '</h2></div>'; };
  var photo = function (l, lazy) { return '<figure class="nb-photo"><img src="' + esc(l.url) + '" alt="' + esc(l.title || 'A cake') + '"' + (lazy ? ' loading="lazy"' : '') + '>' + (l.sample ? '<figcaption class="nb-sample">Sample Photo</figcaption>' : '') + '</figure>'; };

  var initials = name.replace(/^the\s+/i, '').split(/\s+/).map(function (w) { return w.replace(/[^A-Za-z0-9]/g, '').charAt(0); }).filter(Boolean).slice(0, 2).join('').toUpperCase() || 'C';
  var crest = D.logo ? '<img class="nb-crest" src="' + esc(D.logo) + '" alt="">' : '<span class="nb-crest" aria-hidden="true">' + esc(initials) + '</span>';
  var studio = '<p class="nb-studio">' + esc(D.studio || 'Custom Cake Studio' + (D.area ? ' · ' + D.area : '')) + '</p>';
  var header = '<header class="nb-top"><a class="nb-word" href="#nb-hero" data-nb-go="hero">' + crest + '<span>' + esc(name) + '</span></a>' + (paged ? '<nav class="nb-links" aria-label="Pages">' + links.map(function (l) { return go(l[0], l[1], 'nb-drawer-link'); }).join('') + '</nav>' : '') + (accepting ? '<button type="button" class="nb-btn nb-gold nb-top-req" data-nb-go="request">Request</button>' : '') + '<button type="button" class="nb-burger" data-nb-menu aria-expanded="false" aria-controls="nb-drawer"><i></i><span>Menu</span></button></header>';
  var drawer = '<div class="nb-shade" hidden></div><nav class="nb-drawer" id="nb-drawer" aria-label="Menu" hidden><button type="button" class="nb-close" data-nb-close>Close</button>' + links.map(function (l) { return go(l[0], l[1], 'nb-drawer-link'); }).join('') + '</nav>';
  var lede = D.intro ? '<p>' + esc(D.intro) + '</p>' : '';
  var title = '<h1 tabindex="-1">' + esc(D.tagline || 'Sculpted cakes for evening celebrations.') + '</h1>';
  var actions = '<div class="nb-actions">' + (accepting ? '<button type="button" class="nb-btn nb-gold" data-nb-go="request">Start a Request</button>' : '') + (flav.length ? '<button type="button" class="nb-btn nb-line" data-nb-go="menu">View Menu</button>' : '') + '</div>';
  /* The ledger's home: one short client quote and three doors. */
  var quote = reviews.slice().sort(function (a, b) { return a.body.length - b.body.length; })[0];
  var doors = '<nav class="nb-doors" aria-label="Pages">' + [looks.length && ['gallery', 'The Gallery', 'See the cakes'], hasMenu && ['menu', 'Menu &amp; Pairings', 'Flavors, fillings and servings'], accepting && ['request', 'Start a Request', 'Choose your pickup day']].filter(Boolean).map(function (x) { return go(x[0], '<b>' + x[1] + '</b><span>' + x[2] + '</span>', 'nb-door'); }).join('') + '</nav>';
  var annP = D.ann ? '<p class="nb-ann">' + esc(D.ann) + '</p>' : '';
  var pool = looks.length > 3 ? looks.slice(1, 4) : looks.slice(0, 3);
  if (looks === SAMPLES) pool = [SAMPLES[1], SAMPLES[2], SAMPLES[4]];
  var strip = pool.length ? '<div class="nb-strip"><h2>Signature Cakes</h2><div>' + pool.map(function (l) { return go('gallery', photo(l), 'nb-strip-item'); }).join('') + '</div></div>' : '';
  var framed = '<div class="nb-frame">' + photo(hero) + '</div>';
  var heroBlock = '<section class="nb-hero" id="nb-hero">' + annP + '<div class="nb-hero-in"><div class="nb-hero-words">' + studio + title + lede + (paged ? '' : actions) + '</div>' + framed + (paged
    ? strip + doors + (quote ? '<blockquote class="nb-quote"><p>“' + esc(quote.body) + '”</p><cite>' + esc(quote.name) + '</cite></blockquote>' : '')
    : '') + '</div></section>';
  var booking = edition === 'split' && accepting ? '<div class="nb-booking">' + [['gallery', 'Choose a Cake', 'look'], ['servings', 'Choose Servings', 'servings'], ['request', 'Pick a Day', 'date']].filter(function (x) { return x[0] !== 'gallery' || looks.length; }).map(function (x) { return '<button type="button" class="nb-book" data-nb-go="' + x[0] + '"><span>' + x[1] + '</span><b data-nb-show="' + x[2] + '"></b></button>'; }).join('') + '</div>' : '';

  var cats = CATS.filter(function (c) { return looks.some(function (l) { return l.cat === c[0]; }); });
  var pickWord = function (on) { return on ? 'Chosen' : D.inspo ? 'Use as Inspiration' : edition === 'split' ? 'Choose' : 'Choose This Cake'; };
  function card(l, i) {
    return '<li class="nb-card" data-cat="' + l.cat + '">' + (edition === 'ledger' ? '<span class="nb-num">' + String(i + 1).padStart(2, '0') + '</span>' : '') + photo(l, i > 1) + '<div class="nb-cap"><p class="nb-label">' + esc(CATS.filter(function (c) { return c[0] === l.cat; })[0][1]) + '</p><h3>' + esc(l.title) + '</h3>' + '</div></li>';
  }
  var gallery = looks.length ? '<section class="nb-sec nb-gallery" id="nb-gallery">' + head('The Gallery', 'Cakes by Candlelight') + '<div class="nb-filters" role="group" aria-label="Filter cakes"><button type="button" data-nb-cat="" aria-pressed="true">All</button>' + cats.map(function (c) { return '<button type="button" data-nb-cat="' + c[0] + '" aria-pressed="false">' + c[1] + '</button>'; }).join('') + '</div><ul class="nb-cards">' + looks.map(card).join('') + '</ul>' + (edition === 'spotlight' ? '<div class="nb-turn"><button type="button" data-nb-turn="-1" aria-label="Earlier cakes">‹</button><div class="nb-dots" aria-hidden="true"></div><button type="button" data-nb-turn="1" aria-label="More cakes">›</button></div>' : '') + (looks[0].sample ? '<p class="nb-note">Sample photos to spark ideas, not cakes made by ' + esc(name) + '.</p>' : '') + '</section>' : '';
  var kinds = ['cake', 'filling'].filter(function (k) { return flav.some(function (g) { return kindOf(g) === k; }); });
  /* A small color chip for each flavor, matched by name. It is a color cue, not a photo of the cake. */
  var TASTE = [[/white choc/i, '#F3E6CC', '#E2CDA4'], [/red velvet/i, '#8E2430', '#5C1620'], [/choc|cocoa|fudge|ganache/i, '#5A3A2E', '#2E1C17'], [/cookie|oreo/i, '#D9D2C8', '#3B3330'], [/caramel|toffee|dulce/i, '#D8A055', '#A66A2A'], [/espresso|coffee|mocha/i, '#8A6248', '#4A3022'], [/champagne|prosecco/i, '#F1DFB6', '#CFAE6E'], [/almond|hazelnut|amaretto/i, '#E9D5B4', '#B8936A'], [/raspberry/i, '#C2405A', '#8A1F3A'], [/strawberr/i, '#EE9AA2', '#C4525F'], [/cherry/i, '#7A1F35', '#3F0E1D'], [/blueberr|blackberr/i, '#6C6A9A', '#35325C'], [/lemon|citrus/i, '#F6E58D', '#E0BE3F'], [/orange|peach|apricot|mango/i, '#F5B97A', '#D97D3A'], [/apple|cinnamon|spice|carrot|pumpkin/i, '#C98A50', '#8E5426'], [/banana|honey/i, '#F0DA9A', '#C9A24F'], [/coconut/i, '#FBF7EF', '#DDD3C2'], [/pistachio|mint|matcha|lime/i, '#C5D3A4', '#8A9E66'], [/lavender|ube|fig|plum/i, '#B7A2C9', '#7C6392'], [/vanilla|mascarpone|cream|butter/i, '#F7EBCB', '#E3CB95']];
  function chip(n) { var t = TASTE.filter(function (x) { return x[0].test(n); })[0] || [0, '#E6DFD5', '#C9BBA6']; return '<i class="nb-chip" aria-hidden="true" style="--a:' + t[1] + ';--b:' + t[2] + '"></i>'; }
  var kinds = ['cake', 'filling'].filter(function (k) { return flav.some(function (g) { return kindOf(g) === k; }); });
  var menu = flav.length ? '<section class="nb-sec nb-menu" id="nb-menu">' + head('Flavors &amp; Menu', accepting ? 'Pick Your Flavors' : 'Our Flavors') + (accepting ? '<p class="nb-lead">' + (kinds.length > 1 ? 'Tap a flavor, then a filling.' : 'Tap the one you would love.') + '</p>' : '') + '<div class="nb-flavs">' + flav.map(function (g) { var k = kindOf(g); return '<div class="nb-flav"><h3>' + (k === 'filling' ? 'Fillings' : 'Cake Flavors') + '</h3><ul>' + g.items.map(function (f) { var inner = chip(f) + '<span>' + esc(f) + '</span>'; return '<li>' + (accepting ? '<button type="button" class="nb-swatch" data-nb-flav="' + k + '" data-name="' + esc(f) + '" aria-pressed="false">' + inner + '</button>' : '<div class="nb-swatch">' + inner + '</div>') + '</li>'; }).join('') + '</ul></div>'; }).join('') + '</div>' + (accepting ? '<div class="nb-pair" role="status" hidden><p class="nb-pair-chips"></p><p class="nb-pair-text"></p><p class="nb-pair-note">Saved to your request.</p></div>' : '') + '</section>' : '';
  var SIZE_WORDS = ['Small', 'Medium', 'Large', 'Extra Large', 'Grand'];
  var servings = accepting ? '<section class="nb-sec nb-servings" id="nb-servings">' + head('Servings', 'How Many Guests?') + '<div class="nb-sizes" role="group" aria-label="Servings">' + SIZES.map(function (n, i) { return '<button type="button" data-nb-size="' + n + '" aria-pressed="false">' + (edition === 'ledger' ? '<i>' + SIZE_WORDS[i] + '</i>' : '') + '<b>' + sizeLabel(n) + '</b>' + (edition === 'ledger' ? '<span>Servings</span>' : '') + '</button>'; }).join('') + '</div><p class="nb-size-note" role="status"></p></section>' : '';
  /* The baker's own About Photo (Your Website, About). The preview's made-up baker has a sample portrait, and says so. */
  var face = D.persona ? { url: ST + 'baker.webp', title: 'Simone Laurent, sample baker', sample: true } : D.aboutImg ? { url: D.aboutImg, title: D.baker || name } : null;
  var about = D.about || face || reviews.length || faq.length ? '<section class="nb-sec nb-about" id="nb-about">' + head('About', D.baker ? 'From ' + esc(String(D.baker).split(' ')[0]) + '’s Kitchen' : 'From Our Kitchen') + (face ? '<div class="nb-baker">' + photo(face, true) + '</div>' : '') + studio + (D.about ? String(D.about).split(/\n+/).map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') : '') + reviews.map(function (r) { return '<blockquote><p>“' + esc(r.body) + '”</p><cite>' + esc(r.name) + (r.cake ? ' · ' + esc(r.cake) : '') + '</cite></blockquote>'; }).join('') + faq.map(function (f) { return '<details><summary>' + esc(f.q) + '</summary><p>' + esc(f.a) + '</p></details>'; }).join('') + '</section>' : '';
  var row = function (label, key, to) { return '<div class="nb-row"><dt>' + label + '</dt><dd><button type="button" data-nb-go="' + to + '" data-nb-row="' + key + '"></button></dd></div>'; };
  var fixed = function (label, main, small) { return '<div class="nb-row nb-static"><dt>' + label + '</dt><dd>' + main + (small ? '<span>' + small + '</span>' : '') + '</dd></div>'; };
  var thuSat = days.length && days.every(function (v) { return [4, 5, 6].indexOf(new Date(v + 'T12:00').getDay()) > -1; });
  var request = accepting ? '<section class="nb-sec nb-request" id="nb-request">' + head('Review &amp; Request', 'Your Event') + '<div class="nb-sheet">' + (looks.length ? '<div class="nb-chosen"></div>' : '') + '<dl>' + row('Servings', 'servings', 'servings') + (flav.some(function (g) { return kindOf(g) === 'cake'; }) ? row('Flavor', 'cake', 'menu') : '') + (flav.some(function (g) { return kindOf(g) === 'filling'; }) ? row('Filling', 'filling', 'menu') : '') + fixed('Pickup Window', thuSat ? 'Thursday to Saturday' : 'Choose a day below', 'At least ' + lead + ' days ahead.' + (D.delivery ? ' Delivery is quoted separately.' : '')) + fixed('Replies', 'To your email', esc(name) + ' answers the address you enter on the form.') + '</dl><p class="nb-tier-note" hidden></p>' + (days.length ? '<h3 id="nb-days-t">Pickup Day</h3><div class="nb-days" role="group" aria-labelledby="nb-days-t">' + days.map(function (v) { return '<button type="button" data-nb-day="' + v + '" aria-pressed="false" aria-label="' + say(v) + '"><b>' + part(v, { month: 'short', day: 'numeric' }) + '</b><span>' + part(v, { weekday: 'short' }) + '</span></button>'; }).join('') + '</div>' + (rule.tip ? '<p class="nb-cal-tip">' + rule.tip + '</p>' : '') + '<button type="button" class="nb-later" data-later aria-expanded="false">Pick a Later Date</button><div class="nb-calhost" hidden></div>' : '') + '<button type="button" class="nb-btn nb-ink nb-continue" data-nb-open>Review and Request</button></div><div class="nb-formbox" hidden></div></section>' : '<section class="nb-sec nb-request" id="nb-request"><p class="nb-closed">' + esc(name) + ' is not taking new requests right now.</p></section>';
  var footer = '<footer class="nb-foot"><p class="nb-foot-name">' + esc(name) + '</p>' + (D.hours ? '<p>' + esc(D.hours) + '</p>' : '') + (social.length ? '<p class="nb-social">' + social.map(function (x) { return '<a href="' + esc(x[1]) + '" rel="noopener">' + esc(x[0]) + '</a>'; }).join('') + '</p>' : '') + (D.email ? '<p><a class="nb-foot-link" href="mailto:' + esc(D.email) + '">' + esc(D.email) + '</a></p>' : '') + (D.policies ? '<p><a class="nb-foot-link" href="' + esc(D.policies) + '">Policies</a></p>' : '') + (D.persona ? '<p>Design preview. ' + esc(name) + ' is a sample bakery.</p>' : '') + (D.brand === false ? '' : '<p><a class="nb-foot-link" href="https://www.dreamcakebuilder.com" rel="noopener">Sprinkled With Love by Dream Cake Builder</a></p>') + '</footer>';

  document.body.classList.add('nb-' + edition);
  var next = function (id, text) { return accepting && has[PAGE_OF[id] || id] ? '<div class="nb-next"><button type="button" class="nb-btn nb-ink" data-nb-go="' + id + '">' + text + '</button></div>' : ''; };
  var view = function (v, inner) { return inner ? '<div class="nb-view" data-nb-view="' + v + '">' + inner + '</div>' : ''; };
  var main = paged
    ? view('home', heroBlock) + view('gallery', gallery && gallery + next(hasMenu ? 'menu' : 'request', hasMenu ? 'Next: Menu &amp; Pairings' : 'Continue to Your Request')) + view('menu', (menu + servings) && menu + servings + next('request', 'Continue to Your Request')) + view('about', about) + view('request', request)
    : heroBlock + booking + gallery + menu + servings + about + request;
  document.body.innerHTML = header + drawer + '<main>' + main + '</main>' + footer;

  /* ---------- Ledger pages ---------- */
  function viewNow() { var v = new URL(location.href).searchParams.get('view'); return has[v] ? v : 'home'; }
  function showView() {
    var v = viewNow();
    all('[data-nb-view]').forEach(function (e) { e.hidden = e.dataset.nbView !== v; });
    all('.nb-drawer-link').forEach(function (a) { if ((PAGE_OF[a.dataset.nbGo] || a.dataset.nbGo) === v) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    frame(); dots();
  }
  function goTo(id) {
    var to;
    if (paged) {
      var v = PAGE_OF[id] || id; if (!has[v]) v = 'home';
      if (v !== viewNow() || !new URL(location.href).searchParams.get('view')) history.pushState(history.state, '', pageUrl(v));
      showView(); scrollTo(0, 0);
      if (id === 'servings' && (to = document.getElementById('nb-servings'))) to.scrollIntoView();
      var h = $('[data-nb-view="' + v + '"] ' + (v === 'home' ? 'h1' : 'h2')); if (h) h.focus({ preventScroll: true });
    } else if ((to = document.getElementById('nb-' + id))) to.scrollIntoView({ behavior: still ? 'auto' : 'smooth' });
  }
  if (paged) addEventListener('popstate', function () { showView(); scrollTo(0, 0); });

  /* ---------- Spotlight dots ---------- */
  var track = edition === 'spotlight' ? $('.nb-cards') : null, dotBox = $('.nb-dots'), tick = 0;
  function dots() {
    if (!track || !dotBox) return;
    var cards = all('.nb-card', track).filter(function (c) { return !c.hidden; });
    if (dotBox.childElementCount !== cards.length) dotBox.innerHTML = cards.map(function () { return '<i></i>'; }).join('');
    dotBox.hidden = cards.length < 2;
    var mid = track.getBoundingClientRect().left + track.clientWidth / 2, at = 0, best = Infinity;
    cards.forEach(function (c, i) { var r = c.getBoundingClientRect(), d = Math.abs(r.left + r.width / 2 - mid); if (d < best) { best = d; at = i; } });
    /* At either end a wide screen can't centre the last card, so the end dot follows the scroll. */
    if (track.scrollLeft < 4) at = 0; else if (track.scrollLeft > track.scrollWidth - track.clientWidth - 4) at = cards.length - 1;
    all('i', dotBox).forEach(function (d, i) { d.className = i === at ? 'nb-on' : ''; });
    var end = track.scrollWidth - track.clientWidth - 4;
    all('[data-nb-turn]').forEach(function (b) { b.disabled = +b.dataset.nbTurn < 0 ? track.scrollLeft < 4 : track.scrollLeft >= end; });
  }
  if (track) { track.addEventListener('scroll', function () { if (!tick) tick = requestAnimationFrame(function () { tick = 0; dots(); }); }, { passive: true }); addEventListener('resize', dots); }

  /* ---------- Form ---------- */
  var lookNamed = function () { return looks.filter(function (l) { return l.title === state.look; })[0]; };
  function formUrl() {
    var u = new URL(D.reqUrl, location.href), l = lookNamed(), want = '';
    u.searchParams.set('embed', '1');
    if (l) want = 'something like "' + l.title + '"';
    var taste = state.cake ? state.cake + ' cake' + (state.filling ? ' with ' + state.filling + ' filling' : '') : state.filling ? 'a cake with ' + state.filling + ' filling' : '';
    if (taste) want = !want ? taste : state.cake ? want + ', in ' + taste : want + ', with ' + state.filling + ' filling';
    if (want) u.searchParams.set('slice', want.slice(0, 400));
    if (state.servings) { u.searchParams.set('guests', String(state.servings)); if (state.tap) u.searchParams.set('gt', String(state.tap)); }
    if (state.date) u.searchParams.set('date', state.date);
    return u.href;
  }
  function frame() {
    var box = $('.nb-formbox'); if (!box || !state.open || (paged && viewNow() !== 'request')) return;
    var u = formUrl(), f = $('#nb-form');
    box.hidden = false; $('.nb-continue').hidden = true;
    if (f && (f.dataset.u || f.getAttribute('src')) === u) return;
    /* Another size or day tapped: the open form takes just that change, so nothing typed is lost. */
    if (f) { try { if (f.contentWindow.dcbPicks && f.contentWindow.dcbPicks(u)) { f.dataset.u = u; return; } } catch (e) {} f.remove(); }
    f = document.createElement('iframe'); f.id = 'nb-form'; f.title = 'Cake request form for ' + name; f.src = u; box.appendChild(f);
  }
  addEventListener('message', function (e) { var f = $('#nb-form'); if (f && e.source === f.contentWindow && e.data && e.data.type === 'dcb-form-height' && e.data.h > 200 && f.offsetParent) f.style.height = e.data.h + 'px'; });

  function paint() {
    var shown = { look: lookNamed() ? state.look : '', servings: state.servings ? servName(state.servings) : '', cake: state.cake, filling: state.filling, date: state.date ? say(state.date) : '' };
    all('[data-nb-show]').forEach(function (e) { e.textContent = shown[e.dataset.nbShow] || 'Choose'; });
    all('[data-nb-row]').forEach(function (e) { e.textContent = shown[e.dataset.nbRow] || 'Choose'; e.classList.toggle('nb-empty', !shown[e.dataset.nbRow]); });
    all('[data-nb-look]').forEach(function (b) { var on = looks[+b.dataset.nbLook].title === state.look; b.setAttribute('aria-pressed', String(on)); b.textContent = pickWord(on); });
    all('[data-nb-flav]').forEach(function (b) { b.setAttribute('aria-pressed', String(state[b.dataset.nbFlav] === b.dataset.name)); });
    all('[data-nb-size]').forEach(function (b) { b.setAttribute('aria-pressed', String(+b.dataset.nbSize === state.servings)); });
    all('[data-later]').forEach(function (b) { b.textContent = state.date && days.indexOf(state.date) < 0 ? 'Date: ' + say(state.date) + ' (Change)' : 'Pick a Later Date'; });
    all('[data-nb-day]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.nbDay === state.date)); });
    all('[data-nb-cat]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.nbCat === state.cat)); });
    all('.nb-card').forEach(function (e) { e.hidden = !!state.cat && e.dataset.cat !== state.cat; });
    var note = $('.nb-size-note'); if (note) note.textContent = sizeNote();
    var pair = $('.nb-pair');
    if (pair) {
      var picked = kinds.map(function (k) { return state[k] || (k === 'cake' ? 'Choose a Flavor' : 'Choose a Filling'); });
      pair.hidden = !kinds.some(function (k) { return state[k]; });
      $('.nb-pair-text').innerHTML = '<span>Your Pairing:</span> ' + picked.map(esc).join(' + ');
      $('.nb-pair-chips').innerHTML = kinds.map(function (k) { return state[k] ? chip(state[k]) : ''; }).join('');
    }
    all('[data-nb-row]').forEach(function (e) { var k = e.dataset.nbRow; if ((k === 'cake' || k === 'filling') && state[k]) e.insertAdjacentHTML('afterbegin', chip(state[k])); });
    var box = $('.nb-chosen');
    if (box) {
      var l = lookNamed();
      box.innerHTML = l ? photo(l) + '<div><p class="nb-label">Your Cake</p><h3>' + esc(l.title) + '</h3>' + (l.serv ? '<p class="nb-serv">' + esc(l.serv.replace(/^About /, 'Shown at ')) + '</p>' : '') + '<button type="button" class="nb-change" data-nb-go="gallery">Change Cake</button><button type="button" class="nb-change" data-nb-drop>Remove This Idea</button></div>' : '<button type="button" class="nb-btn nb-ink nb-choose" data-nb-go="gallery">Choose a Cake</button>';
    }
    var tn = $('.nb-tier-note'); if (tn) { tn.hidden = !state.servings; tn.textContent = sizeNote(); }
    save(); frame(); dots();
  }

  /* ---------- Menu drawer ---------- */
  var burger = $('.nb-burger'), dr = $('.nb-drawer'), shade = $('.nb-shade');
  function menuSet(on) {
    dr.hidden = shade.hidden = !on; burger.setAttribute('aria-expanded', String(on));
    document.documentElement.classList.toggle('nb-locked', on);
    all('.nb-top,main,.nb-foot').forEach(function (e) { e.inert = on; });
    (on ? $('.nb-close') : burger).focus({ preventScroll: true });
  }
  shade.onclick = function () { menuSet(false); };
  addEventListener('keydown', function (e) { if (e.key === 'Escape' && !dr.hidden) menuSet(false); });

  document.addEventListener('click', function (e) {
    var x;
    if ((x = e.target.closest('[data-nb-turn]'))) { var one = all('.nb-card', track).filter(function (c) { return !c.hidden; })[0]; if (one) track.scrollBy({ left: +x.dataset.nbTurn * (one.offsetWidth + 10), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); return; }
    if (e.target.closest('[data-nb-menu]')) return menuSet(true);
    if (e.target.closest('[data-nb-close]')) return menuSet(false);
    if ((x = e.target.closest('[data-nb-go]'))) {
      if (x.tagName === 'A' && (e.metaKey || e.ctrlKey || e.shiftKey)) return;
      e.preventDefault(); if (!dr.hidden) menuSet(false);
      goTo(x.dataset.nbGo);
      return;
    }
    if ((x = e.target.closest('[data-nb-cat]'))) { state.cat = x.dataset.nbCat; if (track) track.scrollLeft = 0; }
    else if ((x = e.target.closest('[data-nb-look]'))) { var t = looks[+x.dataset.nbLook].title; state.look = state.look === t ? '' : t; }
    else if ((x = e.target.closest('[data-nb-flav]'))) { var k = x.dataset.nbFlav; state[k] = state[k] === x.dataset.name ? '' : x.dataset.name; }
    else if ((x = e.target.closest('[data-nb-size]'))) { state.servings = +x.dataset.nbSize === state.servings ? 0 : +x.dataset.nbSize; state.tap = Date.now(); }
    else if ((x = e.target.closest('[data-later]'))) {
      var host = x.nextElementSibling; host.hidden = !host.hidden; x.setAttribute('aria-expanded', String(!host.hidden));
      if (!host.cal) { var box = document.createElement('div'); host.appendChild(box); host.cal = DCBDayCal({ prefix: 'nb', el: box, lead: lead, closed: D.closed, full: D.full, noTip: true, onPick: function (v) { state.date = v; save(); frame(); paint(); dots(); } }); }
      if (!host.hidden) host.cal.set(state.date);
      return;
    }
    else if ((x = e.target.closest('[data-nb-day]'))) state.date = x.dataset.nbDay === state.date ? '' : x.dataset.nbDay;
    else if (e.target.closest('[data-nb-open]')) state.open = true;
    else if (e.target.closest('[data-nb-drop]')) state.look = '';
    else return;
    paint();
  });

  document.addEventListener('nb-use', function (e) { state.look = e.detail.title; paint(); goTo('request'); });
  paint();
  if (paged) showView();
  var got = function (form) { sizeForm = form; all('.nb-size-note,.nb-tier-note').forEach(function (e) { e.textContent = sizeNote(); }); };
  if (!D.sb) got({});
  else fetch(D.sb + '/rest/v1/rpc/shop_form_info2', { method: 'POST', headers: Object.assign({ 'Content-Type': 'application/json' }, D.headers), body: JSON.stringify({ p_slug: shop, p_form: '' }) })
    .then(function (r) { return r.ok ? r.json() : null; }).then(function (j) { if (j) got(j.form || {}); }).catch(function () {});
  /* Name on three or more lines, or a phone too narrow for both buttons: tuck Request into the menu. */
  (function () {
    var top = document.querySelector('.nb-top'); if (!top) return;
    var word = top.querySelector('.nb-word>span:last-child'), busy = false;
    function fit() {
      top.classList.remove('nb-tight');
      if (word.scrollWidth > word.clientWidth + 1 || word.offsetHeight > parseFloat(getComputedStyle(word).fontSize) * 2.4) top.classList.add('nb-tight');
    }
    function later() { if (busy) return; busy = true; requestAnimationFrame(function () { fit(); busy = false; }); }
    later(); addEventListener('resize', later);
    if (window.ResizeObserver) new ResizeObserver(later).observe(word);
    if (document.fonts) document.fonts.ready.then(later);
  })();
})();
