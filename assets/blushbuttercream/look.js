/* Blush & Buttercream layouts: Showcase (?bv=showcase), Gallery First (?bv=gallery) and Separate Pages (?bv=pages, which is
   ?view=home, portfolio, flavors, about, social and request). No prices, no finish picker, no theme switcher,
   and no made-up reviews, stars or questions for a real baker. */
(function () {
  'use strict';
  var D = window.DCB_BLUSHBUTTERCREAM;
  /* Preview only (the Test Client with &stock=1): a made-up bakery. A real baker never sees these words. */
  var demo = !!(D.preview && D.stock);
  if (demo) {
    Object.assign(D, {
      name: 'Blush & Buttercream', baker: 'Camille Ross', tagline: 'Pretty cakes, made for your sweetest days.',
      intro: 'Soft buttercream, fresh flowers and ribbon details for birthdays, weddings and every happy reason in between.',
      about: 'Hi, I’m Camille. I bake from my home studio, and I still tie every ribbon by hand.\n\nEach cake is made for one date and one family.',
      ann: 'Now Booking Spring Celebrations', area: '', hours: 'Pickup Thursday to Saturday, 10:00 AM to 4:00 PM',
      logo: '', phone: '', email: '', aboutImg: '/assets/blushbuttercream/stock/baker.webp', social: [['Instagram', ''], ['TikTok', '']], diet: {}, minDays: 0, full: [], brand: true, accepting: true, delivery: true, policies: '',
      flav: [{ t: 'Cake', items: ['Vanilla Bean', 'Strawberry', 'Lemon', 'Chocolate', 'Red Velvet'] }, { t: 'Filling', items: ['Raspberry Preserve', 'Vanilla Mascarpone', 'Lemon Curd', 'Chocolate Ganache', 'Cream Cheese'] }],
      reviews: [
        { name: 'Alana P.', cake: 'First Birthday', body: 'The prettiest cake at the party, and not a crumb was left.', rating: 5 },
        { name: 'Jordan and Sam', cake: 'Wedding', body: 'Camille understood exactly what we meant by soft and romantic.', rating: 5 },
        { name: 'Renee W.', cake: 'Baby Shower', body: 'Easy to order, lovely to pick up, and so good to eat.', rating: 5 }],
      faq: [{ q: 'How Far Ahead Should I Ask?', a: 'At least 7 days. Weddings are happiest with a few months.' }, { q: 'When Can I Pick Up?', a: 'Thursday to Saturday. Delivery is quoted separately.' }, { q: 'What About Allergies?', a: 'Tell us about every allergy on your request, including your guests’.' }]
    });
    D.closed = []; for (var c = 0; c < 180; c++) { var cd = new Date(); cd.setDate(cd.getDate() + c); if (cd.getDay() < 4) D.closed.push(cd.getFullYear() + '-' + String(cd.getMonth() + 1).padStart(2, '0') + '-' + String(cd.getDate()).padStart(2, '0')); }
    document.title = 'Blush & Buttercream · Custom Cakes';
  }
  /* A baker's site shows the layout they saved. ?bv= works on the Test Client preview only. */
  var edition = (D.preview && new URL(location.href).searchParams.get('bv')) || D.edition;
  if (edition !== 'gallery' && edition !== 'pages') edition = 'showcase';
  var paged = edition === 'pages';

  var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var all = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var lead = D.minDays > 7 ? D.minDays : 7;
  var iso = function (d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  var part = function (v, o) { return new Date(v + 'T12:00').toLocaleDateString('en-US', o); };
  var name = D.name || 'Our Bakery';
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var accepting = D.accepting !== false;
  /* A live page with no real cake photos draws none of our sample pictures (previews still do). */
  var bare = !!D.noStock;
  /* The baker's optional lines (Your Website > Notes for Customers). Blank ones draw nothing. */
  var note = function (k) { return window.DCBNote ? window.DCBNote(D, 'bb', k) : ''; };
  var rush = function () { var s = window.DCBSoon && window.DCBSoon(lead); return s && s.ask ? '<p class="bb-note bb-note-rush">' + s.html + '</p>' : ''; };

  /* ---------- Cakes ---------- */
  var s = function (f, cat, title) { return { url: '/assets/' + f + '.webp', cat: cat, title: title, sample: true }; };
  var SAMPLES = [
    s('sugarbow/stock/ribbon', 'Birthdays', 'Pink Ribbon Round'),
    s('sugarbow/stock/rosettes', 'Celebrations', 'Rosette Garden'),
    s('sugarbow/stock/cherry-tiers', 'Birthdays', 'Cherry Vintage Tiers'),
    s('atelier/stock/cake-05', 'Weddings', 'Violet Ribbon Tiers'),
    s('sugarbow/stock/pansy', 'Celebrations', 'Pressed Pansy Cake'),
    s('sugarbow/stock/ivory', 'Weddings', 'Ivory Piped Round'),
    s('sugarbow/stock/cupcakes', 'Little Treats', 'Birthday Cupcakes'),
    s('sugarbow/stock/pops', 'Little Treats', 'Party Cake Pops')
  ];
  /* The baker's own photo categories. A photo with none shows no label. */
  var asCake = function (g) { return { url: g.url, cat: g.tag || '', title: g.title || 'A Cake by ' + name, blur: !!g.blur, sample: false }; };
  var real = (D.gallery || []).map(asCake);
  var looks = real.length ? real : D.noGallery ? [] : SAMPLES;
  var clear = looks.filter(function (l) { return !l.blur; });
  var pick = function (i) { return clear.length ? clear[i % clear.length] : SAMPLES[i % SAMPLES.length]; };
  var hero = D.hero ? { url: D.hero } : bare ? null : pick(0);

  /* ---------- Filter pills ---------- */
  var counts = {};
  if (real.length && (D.cats || []).length) D.cats.forEach(function (c) { if (c.name && c.n > 0) counts[c.name] = c.n; });
  else looks.forEach(function (l) { if (l.cat) counts[l.cat] = (counts[l.cat] || 0) + 1; });
  var order = (D.gcats || []).length ? D.gcats : ['Weddings', 'Birthdays', 'Celebrations', 'Little Treats'];
  var rank = function (c) { var i = order.indexOf(c); return i < 0 ? order.length : i; };
  var pills = Object.keys(counts).map(function (c, i) { return [c, i]; }).sort(function (a, b) { return rank(a[0]) - rank(b[0]) || a[1] - b[1]; }).map(function (x) { return x[0]; });
  var filt = '', shown = looks, fetched = {}, asked = 0;

  /* ---------- Flavors ---------- */
  var groups = (D.flav || []).filter(function (g) { return g && (g.items || []).length && !/frost|icing|finish|cover|butter ?cream|fondant/i.test(g.t || ''); });
  var listOf = function (fill) { return groups.filter(function (g) { return /fill/i.test(g.t) === fill; }).reduce(function (a, g) { return a.concat(g.items); }, []); };
  var cakes = listOf(false), fills = listOf(true);
  /* Each flavor shows only a picture of that flavor. One we have no picture for shows the cake icon instead. */
  var FLAVPIC = [[/red velvet/i, 'blushbuttercream/stock/red-velvet'], [/white choc/i, ''], [/lemon/i, 'blushbuttercream/stock/lemon'], [/chocolate|cocoa/i, 'atelier/stock/cake-03'], [/strawberr/i, 'sugarbow/stock/berry'], [/^vanilla/i, 'sugarbow/stock/ivory']];
  var picFor = function (c) { var hit = FLAVPIC.filter(function (x) { return x[0].test(c); })[0]; return hit ? hit[1] : ''; };
  var PAIRS = [['Vanilla Bean', 'Raspberry Preserve'], ['Strawberry', 'Vanilla Mascarpone'], ['Chocolate', 'Chocolate Ganache'], ['Lemon', 'Lemon Curd'], ['Red Velvet', 'Cream Cheese']];
  var tiles = (demo ? PAIRS : cakes.slice(0, 10).map(function (c) { return [c, '']; })).map(function (p) { return { cake: p[0], filling: p[1], img: picFor(p[0]) }; });

  /* ---------- Choices that survive a refresh ---------- */
  var SIZES = [24, 36, 50, 75];
  var shop = new URL(D.reqUrl, location.href).searchParams.get('shop') || name;
  var KEY = 'bbSelection:' + shop;
  var state = { look: '', lookUrl: '', vibe: '', cake: '', filling: '', servings: 0, tap: 0, date: '', open: false };
  try { var kept = JSON.parse(sessionStorage.getItem(KEY)) || {}; Object.keys(state).forEach(function (k) { if (typeof kept[k] === typeof state[k]) state[k] = kept[k]; }); } catch (e) {}
  var save = function () { try { sessionStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} };
  var days = [];
  for (var i = lead; days.length < 9 && i < lead + 150; i++) { var d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + i); var v = iso(d); if ((D.closed || []).indexOf(v) < 0 && (D.full || []).indexOf(v) < 0) days.push(v); }
  if (days.indexOf(state.date) < 0) state.date = '';
  var servName = function (n) { return n + (n === 75 ? '+' : '') + ' Servings'; };
  var thuSat = days.length && days.every(function (v) { return [4, 5, 6].indexOf(new Date(v + 'T12:00').getDay()) > -1; });

  /* ---------- Page pieces ---------- */
  var reviews = (D.reviews || []).filter(function (r) { return r && r.body; }).slice(0, 3);
  var faq = (D.faq || []).filter(function (f) { return f && f.q && f.a; }).slice(0, 6);
  var social = (D.social || []).filter(function (x) { return x && x[1] && /^https?:/i.test(x[1]); });
  var posts = (D.social || []).filter(function (x) { return x && /instagram|tiktok/i.test(x[0]) && (demo || /^https?:/i.test(x[1])); });
  var has = { vibe: accepting, home: true, portfolio: !!looks.length, flavors: !!tiles.length, about: !!(D.about || reviews.length || faq.length), social: !!posts.length, request: true };
  var links = [paged && ['home', 'Home'], has.portfolio && ['portfolio', 'Portfolio'], has.flavors && ['flavors', 'Flavors'], has.about && ['about', 'About'], has.social && ['social', 'Social'], accepting && ['request', 'Request']].filter(Boolean);
  function pageUrl(v) { var u = new URL(location.href); u.searchParams.set('view', v); return u.pathname + u.search; }
  var go = function (id, text, cls) { return '<a class="' + cls + '" href="' + (paged ? esc(pageUrl(id)) : '#bb-' + id) + '" data-bb-go="' + id + '">' + text + '</a>'; };
  var btn = function (to, text, cls) { return '<button type="button" class="bb-btn ' + (cls || '') + '" data-bb-go="' + to + '">' + text + '</button>'; };
  var head = function (eyebrow, title, note) { return '<div class="bb-head"><p class="bb-eyebrow">' + eyebrow + '</p><h2 tabindex="-1">' + title + '</h2>' + (note ? '<p>' + note + '</p>' : '') + '</div>'; };
  var cap = function (l) { return l && l.sample ? '<figcaption class="bb-capbar">Sample Photo</figcaption>' : ''; };
  var photo = function (l, lazy, cls) { return '<figure class="bb-photo ' + (cls || '') + '"><span class="bb-pic"><img src="' + esc(l.url) + '" alt="' + esc(l.title || 'A cake by ' + name) + '"' + (lazy ? ' loading="lazy"' : '') + '></span>' + cap(l) + '</figure>'; };
  var svg = function (p) { return '<svg viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + p + '</svg>'; };
  var ICON = {
    cake: svg('<path d="M8 40h32M11 40V27h26v13M11 31c3 4 6 4 8.700 0 3 4 6 4 8.600 0 3 4 6 4 8.700 0M17 27v-7h14v7M24 20v-5M24 15c-3-2-1-6 0-7 1 1 3 5 0 7z"/>'),
    heart: svg('<path d="M24 39S8 29 8 18a8 8 0 0 1 16-3 8 8 0 0 1 16 3c0 11-16 21-16 21z"/>'),
    note: svg('<path d="M7 13h34v22H7zM7 14l17 13 17-13"/>')
  };

  var initials = name.split(/\s+/).map(function (w) { return w.replace(/^[^A-Za-zÀ-ÿ0-9]+/, '').charAt(0); }).filter(Boolean).slice(0, 2).join('').toUpperCase() || 'B';
  var seal = D.logo ? '<img class="bb-seal" src="' + esc(D.logo) + '" alt="">' : '<span class="bb-seal" aria-hidden="true">' + esc(initials) + '</span>';
  var navLinks = links.map(function (l) { return go(l[0], l[1], 'bb-link'); }).join('');
  var header = '<p class="bb-ann">' + esc(D.ann || 'Custom Cakes, Made to Order') + '</p>' +
    '<header class="bb-top">' + go('home', seal + '<span>' + esc(name) + '</span>', 'bb-brand') + '<nav class="bb-nav" aria-label="Sections">' + navLinks + '</nav>' +
    '<button type="button" class="bb-burger" aria-expanded="false" aria-controls="bb-drawer" ><span class="bb-bars" aria-hidden="true"><i></i><i></i><i></i></span><b class="bb-burger-word">Menu</b></button></header>';
  var drawer = '<div class="bb-shade" hidden></div><div class="bb-drawer" id="bb-drawer" role="dialog" aria-modal="true" aria-label="Menu" hidden><button type="button" class="bb-x" aria-label="Close Menu"><span aria-hidden="true">×</span> Close</button><nav>' + navLinks + '</nav></div>';

  /* Tasting notes describe the flavor itself. A flavor with no matching word shows no note. */
  var NOTES = [[/red velvet/i, 'Mild cocoa with a soft, velvety crumb.'], [/vanilla/i, 'Warm, mellow vanilla that goes with almost anything.'], [/strawberr/i, 'Bright, fruity and sweet, like early summer.'], [/lemon/i, 'Zesty and fresh, with a little tang.'], [/chocolate|cocoa/i, 'Deep cocoa for the chocolate lovers at the table.'], [/carrot/i, 'Gently spiced and cozy.'], [/funfetti|confetti|sprinkle/i, 'Classic birthday sweetness with a pop of color.'], [/almond/i, 'Nutty and fragrant.'], [/coconut/i, 'Soft, tropical sweetness.'], [/marble/i, 'Vanilla and chocolate swirled together.']];
  var noteFor = function (f) { var n = NOTES.filter(function (x) { return x[0].test(f); })[0]; return n ? n[1] : ''; };

  /* Party vibes: a cake style and a pairing from this baker's own flavors. */
  var VIBES = [
    ['Vintage Bow', 'Heart or round cake with ruffled piping and satin bows.', /vanilla/i, /raspberry|strawberry/i, 'sugarbow/stock/ribbon'],
    ['Garden Party', 'Pressed or piped blooms in soft garden colors.', /lemon/i, /lemon/i, 'sugarbow/stock/pansy'],
    ['Sweet & Simple', 'A smooth single tier with one neat piped border.', /strawberr/i, /vanilla|mascarpone/i, 'sugarbow/stock/ivory'],
    ['Full Romance', 'Tall tiers dressed with roses.', /red velvet/i, /cream cheese/i, 'sugarbow/stock/rosettes']];
  var match = function (list, re, i) { return list.filter(function (x) { return re.test(x); })[0] || (list.length ? list[i % list.length] : ''); };
  var vibes = VIBES.map(function (v, i) { return { name: v[0], style: v[1], cake: match(cakes, v[2], i), filling: match(fills, v[3], i), img: v[4] }; });

  var spark = '<svg class="bb-spark" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1c1 7 4 10 11 11-7 1-10 4-11 11-1-7-4-10-11-11 7-1 10-4 11-11z"/></svg>';
  var heroBit = '<section class="bb-hero' + (hero ? '' : ' bb-nophoto') + '" id="bb-home">' + (hero ? photo(hero, false, 'bb-hero-pic') + (accepting ? '<div class="bb-quick">' + btn('request', 'Request a Cake', 'bb-solid bb-pill') + '</div>' : '') : '') + '<div class="bb-hero-block">' + spark + spark + spark + spark + spark +
    '<p class="bb-eyebrow">' + esc(D.baker ? 'Baked by ' + String(D.baker).split(' ')[0] : 'Made to order') + '</p><h1 tabindex="-1">' + esc(D.tagline || 'Cakes made for your sweetest days.') + '</h1>' +
    (D.intro ? '<p>' + esc(D.intro) + '</p>' : '') + note('start') + (D.area ? '<p class="bb-area">' + esc(D.area) + '</p>' : '') +
    (accepting ? btn('request', 'Request a Cake', 'bb-solid bb-pill') : has.portfolio ? btn('portfolio', 'See Our Cakes', 'bb-solid bb-pill') : '') + '</div></section>';

  var words = ['Custom Cakes', 'Made to Order', 'Birthdays', 'Weddings', 'Celebrations'];
  var run = words.map(function (w) { return '<span>' + w + '</span><span aria-hidden="true">✿</span>'; }).join('');
  var ticker = '<div class="bb-ticker">' +
    '<p class="bb-sr">' + words.join(', ') + '</p><div class="bb-run" aria-hidden="true"><div>' + run + run + '</div><div>' + run + run + '</div></div></div>' +
    '<div class="bb-stamp" aria-hidden="true"><svg viewBox="0 0 100 100"><defs><path id="bb-ring" d="M50 12a38 38 0 1 1-.1 0"/></defs><text><textPath href="#bb-ring" textLength="236">BAKED TO ORDER · MADE BY HAND ·</textPath></text></svg><b>' + esc(initials) + '</b></div>';

  function card(l) { return '<li class="bb-card' + (l.blur ? ' bb-veil' : '') + '" tabindex="0" role="button" aria-haspopup="dialog">' + photo(l, true) + '<h3>' + esc(l.title) + '</h3>' + (l.cat ? '<p class="bb-cat">' + esc(l.cat) + '</p>' : '') + '</li>'; }
  var filterBar = pills.length > 1 ? '<div class="bb-drop"><button type="button" class="bb-drop-btn" data-bb-dd aria-expanded="false" aria-controls="bb-drop-list"><span>All Cakes</span><i aria-hidden="true">▾</i></button><ul id="bb-drop-list" hidden>' + [''].concat(pills).map(function (c) { return '<li><button type="button" data-bb-filter="' + esc(c) + '" aria-pressed="' + (c === '') + '">' + esc(c || 'All Cakes') + '</button></li>'; }).join('') + '</ul></div>' : '';
  var portfolio = has.portfolio ? '<section class="bb-sec" id="bb-portfolio">' + head('From the studio', 'Our Cakes', 'Tap a photo to see it bigger.') + filterBar + '<ul class="bb-cards" aria-live="polite">' + looks.map(card).join('') + '</ul>' + (looks[0].sample ? '<p class="bb-note">Sample photos to spark ideas, not cakes made by ' + esc(name) + '.</p>' : '') + '</section>' : '';

  var flavors = has.flavors ? '<div class="bb-band bb-dots"><section class="bb-sec" id="bb-flavors">' + head('Pick your favorite', 'Signature Flavors', accepting ? 'Tap a card to add it to your request.' : '') + note('flavors') +
    '<ul class="bb-strip">' + tiles.map(function (t, i) { return '<li><button type="button" class="bb-arch" data-bb-tile="' + i + '" aria-pressed="false">' + (bare || !t.img ? '<span class="bb-arch-pic bb-arch-blank">' + ICON.cake + '</span>' : '<span class="bb-arch-pic"><img src="/assets/' + t.img + '.webp" alt="" loading="lazy"></span><span class="bb-capbar">Sample Photo</span>') + '<em class="bb-badge" aria-hidden="true">✓ Selected</em><b>' + esc(t.cake) + '</b>' + (t.filling ? '<small>with ' + esc(t.filling) + '</small>' : '') + '</button></li>'; }).join('') + '</ul>' +
    '<div class="bb-taste" aria-live="polite" hidden></div></section></div>' : '';

  var party = '<div class="bb-band bb-party"><section class="bb-sec" id="bb-vibe">' + head('Just for fun', 'Pick Your Party Vibe', 'Tap a mood for a cake idea.') +
    '<div class="bb-vibes" role="group" aria-label="Party vibe">' + vibes.map(function (v, i) { return '<button type="button" data-bb-vibe="' + i + '" aria-pressed="false">' + esc(v.name) + '</button>'; }).join('') + '</div><div class="bb-pairing" aria-live="polite"></div></section></div>';

  var craft = '<section class="bb-sec bb-craft" aria-label="How We Bake"><ul>' +
    [[ICON.cake, 'Baked to Order', 'Every cake is baked for your date.'], [ICON.heart, 'Designed for You', 'Your colors, your theme, your day.'], [ICON.note, 'A Personal Reply', 'You hear back from the baker.']].map(function (x) { return '<li>' + x[0] + '<h3>' + x[1] + '</h3><p>' + x[2] + '</p></li>'; }).join('') + '</ul></section>';
  var info = '<ul class="bb-info"><li>' + 'Order at Least ' + lead + ' Days Ahead</li><li>' + (thuSat ? 'Thu–Sat Pickup' : 'Pickup by Date') + '</li><li>' + (D.delivery ? 'Delivery Quoted Separately' : 'Ask About Pickup') + '</li><li>Direct Baker Replies</li></ul>';

  var banner = '<div class="bb-band bb-stripes"><section class="bb-banner' + (bare ? ' bb-nophoto' : '') + '">' + (bare ? '' : photo(pick(3), true, 'bb-round')) + '<div class="bb-banner-mid"><p class="bb-eyebrow">Save your date</p><h2>Now Booking Celebrations</h2>' + (accepting ? btn('request', 'Start Your Request', 'bb-solid bb-pill') : '<p>Requests are closed right now.</p>') + '</div>' + (bare ? '' : photo(pick(2), true, 'bb-round')) + '</section></div>';

  var stars = function (n) { n = Math.round(+n); return n > 0 && n <= 5 ? '<p class="bb-stars" role="img" aria-label="' + n + ' out of 5 stars">' + '★★★★★'.slice(0, n) + '</p>' : ''; };
  var quotes = reviews.length ? '<div class="bb-quotes">' + reviews.map(function (r) { return '<blockquote><span class="bb-mark" aria-hidden="true">“</span>' + stars(r.rating) + '<p>' + esc(r.body) + '</p><footer><span class="bb-initial" aria-hidden="true">' + esc(String(r.name || '?').charAt(0).toUpperCase()) + '</span><cite>' + esc(r.name) + (r.cake ? '<small>' + esc(r.cake) + '</small>' : '') + '</cite></footer></blockquote>'; }).join('') + '</div>' : '';
  var about = has.about ? '<section class="bb-sec bb-about" id="bb-about">' + head('Hello there', D.baker ? 'Meet ' + esc(String(D.baker).split(' ')[0]) : 'About Our Bakery') + (D.aboutImg ? photo({ url: D.aboutImg, title: D.baker || name, sample: demo }, true, 'bb-round') : '') +
    String(D.about || '').split(/\n+/).filter(Boolean).map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') + (reviews.length ? '<h3 class="bb-sub">Kind Words</h3>' + quotes : '') +
    (faq.length ? '<div class="bb-faq">' + faq.map(function (f) { return '<details><summary>' + esc(f.q) + '</summary><p>' + esc(f.a) + '</p></details>'; }).join('') + '</div>' : '') + '</section>' : '';

  var reels = posts.length ? [0, 1, 2].map(function (i) {
    var p = posts[i % posts.length], l = bare ? null : pick(i + 1), inner = '<span class="bb-reel-pic">' + (bare ? '' : '<img src="' + esc(l.url) + '" alt="" loading="lazy">') + '</span>' + (!bare && l.sample ? '<span class="bb-capbar">Sample Photo</span>' : '') + '<b>' + esc(p[0]) + '</b>';
    return /^https?:/i.test(p[1]) ? '<a class="bb-reel" href="' + esc(p[1]) + '" target="_blank" rel="noopener" aria-label="Visit us on ' + esc(p[0]) + '">' + inner + '</a>' : '<button type="button" class="bb-reel" data-bb-reel="' + esc(p[0]) + '">' + inner + '</button>';
  }).join('') : '';
  var socialBit = has.social ? '<section class="bb-sec" id="bb-social">' + head('Behind the scenes', 'Follow Along') + '<div class="bb-reels">' + reels + '</div><p class="bb-reel-note" role="status"></p></section>' : '';

  var row = function (label, key, to) { return '<div><dt>' + label + '</dt><dd><button type="button" data-bb-go="' + to + '" data-bb-row="' + key + '"></button></dd></div>'; };
  var request = accepting
    ? '<section class="bb-sec bb-request" id="bb-request">' + head('Let’s make it yours', 'Request Your Cake') + '<div class="bb-ticket">' + (looks.length ? '<div class="bb-chosen"></div>' : '') +
      '<dl>' + row('Party Vibe', 'vibe', 'vibe') + (has.flavors ? row('Flavor', 'cake', 'flavors') + (fills.length ? row('Filling', 'filling', 'flavors') : '') : '') + '</dl>' +
      '<h3 id="bb-size-t">How Many Servings?</h3><div class="bb-sizes" role="group" aria-labelledby="bb-size-t">' + SIZES.map(function (n) { return '<button type="button" data-bb-size="' + n + '" aria-pressed="false">' + n + (n === 75 ? '+' : '') + '</button>'; }).join('') + '</div><p class="bb-small bb-size-note" role="status"></p>' +
      (days.length ? '<h3 id="bb-days-t">Pickup Day</h3><div class="bb-days" role="group" aria-labelledby="bb-days-t">' + days.map(function (v) { return '<button type="button" data-bb-day="' + v + '" aria-pressed="false" aria-label="' + part(v, { weekday: 'long', month: 'long', day: 'numeric' }) + '"><b>' + part(v, { month: 'short', day: 'numeric' }) + '</b><span>' + part(v, { weekday: 'short' }) + '</span></button>'; }).join('') + '</div>' : '') +
      '<p class="bb-small">Please ask at least ' + lead + ' days ahead.' + (D.delivery ? ' Delivery is quoted separately.' : '') + ' Replies go to the email you enter.</p>' + rush() + note('area') + note('delivery') + note('reply') +
      '<button type="button" class="bb-btn bb-solid bb-pill bb-continue" data-bb-open>Continue Your Request</button></div><div class="bb-formbox" hidden></div></section>'
    : '<section class="bb-sec bb-request" id="bb-request"><p class="bb-closed">' + esc(name) + ' is not taking new requests right now.</p></section>';

  var footer = '<footer class="bb-foot">' + seal + '<p class="bb-foot-name">' + esc(name) + '</p>' + (has.flavors ? '' : note('flavors')) + (accepting ? '' : note('area') + note('delivery')) + note('reply') + (D.hours ? '<p>' + esc(D.hours) + '</p>' : '') + (D.phone ? '<p><a href="tel:' + esc(String(D.phone).replace(/[^\d+]/g, '')) + '">' + esc(D.phone) + '</a></p>' : '') + (D.email ? '<p><a href="mailto:' + esc(D.email) + '">' + esc(D.email) + '</a></p>' : '') + (social.length ? '<p class="bb-social">' + social.map(function (x) { return '<a href="' + esc(x[1]) + '" rel="noopener">' + esc(x[0]) + '</a>'; }).join('') + '</p>' : '') + (D.policies ? '<p><a href="' + esc(D.policies) + '">Policies</a></p>' : '') + (demo ? '<p>Design preview. ' + esc(name) + ' is a sample bakery.</p>' : '') + (D.brand === false ? '' : '<p><a href="https://www.dreamcakebuilder.com" rel="noopener">Sprinkled With Love by Dream Cake Builder</a></p>') + '</footer>';

  document.body.classList.add('bb-' + edition);
  var next = function (id, text) { return accepting && has[id] ? '<div class="bb-next">' + btn(id, text, 'bb-solid bb-pill') + '</div>' : ''; };
  var view = function (v, inner) { return inner ? '<div data-bb-view="' + v + '">' + inner + '</div>' : ''; };
  var main;
  if (paged) main = view('home', heroBit + ticker + craft + info + party + banner) + view('portfolio', portfolio && portfolio + next(has.flavors ? 'flavors' : 'request', has.flavors ? 'Next: Choose a Flavor' : 'Continue to Your Request')) +
    view('flavors', flavors && flavors + next('request', 'Continue to Your Request')) + view('about', about) + view('social', socialBit) + view('request', request);
  else if (edition === 'gallery') main = portfolio + flavors + party + heroBit + ticker + craft + info + banner + about + socialBit + request;
  else main = heroBit + ticker + flavors + party + craft + info + portfolio + banner + about + socialBit + request;
  document.body.innerHTML = header + '<main>' + main + '</main>' + footer + drawer;

  /* ---------- Menu ---------- */
  var burger = $('.bb-burger'), panel = $('.bb-drawer'), shade = $('.bb-shade'), menuHeld = [];
  function menu(open, refocus) {
    if (open === !panel.hidden) return;
    panel.hidden = shade.hidden = !open; burger.setAttribute('aria-expanded', String(open)); burger.querySelector('.bb-burger-word').textContent = open ? 'Close' : 'Menu'; document.documentElement.classList.toggle('bb-locked', open);
    if (open) { menuHeld = Array.prototype.filter.call(document.body.children, function (e) { return e !== panel && e !== shade && !e.inert; }); menuHeld.forEach(function (e) { e.inert = true; }); $('.bb-x').focus(); }
    else { menuHeld.forEach(function (e) { e.inert = false; }); menuHeld = []; if (refocus) burger.focus(); }
  }

  /* ---------- Moving around ---------- */
  function viewNow() { var v = new URL(location.href).searchParams.get('view'); return has[v] ? v : 'home'; }
  function showView() {
    var v = viewNow();
    all('[data-bb-view]').forEach(function (e) { e.hidden = e.dataset.bbView !== v; });
    all('.bb-link').forEach(function (a) { if (a.dataset.bbGo === v) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    frame();
  }
  function goTo(id) {
    var to;
    if (id === 'vibe') {
      if (paged && viewNow() !== 'home') { history.pushState(history.state, '', pageUrl('home')); showView(); }
      var sec = document.getElementById('bb-vibe'); if (sec) sec.scrollIntoView({ behavior: still ? 'auto' : 'smooth' });
      return;
    }
    if (paged) {
      var v = has[id] ? id : 'home';
      if (v !== viewNow() || !new URL(location.href).searchParams.get('view')) history.pushState(history.state, '', pageUrl(v));
      showView(); scrollTo(0, 0);
      var h = $('[data-bb-view="' + v + '"] ' + (v === 'home' ? 'h1' : 'h2')); if (h) h.focus({ preventScroll: true });
    } else if ((to = document.getElementById('bb-' + id))) to.scrollIntoView({ behavior: still ? 'auto' : 'smooth' });
  }
  if (paged) addEventListener('popstate', function () { menu(false); shut(false); showView(); scrollTo(0, 0); });

  /* ---------- Order form ---------- */
  var lookNamed = function () { return shown.concat(looks).filter(function (l) { return l.title === state.look; })[0] || (state.look && state.lookUrl && !D.stock ? { title: state.look, url: state.lookUrl, cat: '', sample: false } : undefined); };
  function formUrl() {
    var u = new URL(D.reqUrl, location.href), l = lookNamed(), want = l ? 'something like "' + l.title + '"' : '';
    var taste = state.cake ? state.cake + ' cake' + (state.filling ? ' with ' + state.filling + ' filling' : '') : state.filling ? 'a cake with ' + state.filling + ' filling' : '';
    if (taste) want = !want ? taste : state.cake ? want + ', in ' + taste : want + ', with ' + state.filling + ' filling';
    var v = vibes.filter(function (x) { return x.name === state.vibe; })[0];
    if (v) want = (want ? want + '. ' : '') + v.name + ' vibe: ' + v.style;
    u.searchParams.set('embed', '1');
    if (want) u.searchParams.set('slice', want.slice(0, 400));
    if (state.servings) { u.searchParams.set('guests', String(state.servings)); if (state.tap) u.searchParams.set('gt', String(state.tap)); }
    if (state.date) u.searchParams.set('date', state.date);
    return u.href;
  }
  function frame() {
    var box = $('.bb-formbox'); if (!box || !state.open || (paged && viewNow() !== 'request')) return;
    var u = formUrl(), f = $('#bb-form');
    box.hidden = false; $('.bb-continue').hidden = true;
    if (f && f.getAttribute('src') === u) return;
    if (f) f.remove();
    f = document.createElement('iframe'); f.id = 'bb-form'; f.title = 'Cake request form for ' + name; f.src = u; box.appendChild(f);
  }
  addEventListener('message', function (e) { var f = $('#bb-form'); if (f && e.source === f.contentWindow && e.data && e.data.type === 'dcb-form-height' && e.data.h > 200 && f.offsetParent) f.style.height = e.data.h + 'px'; });

  /* The flavor the customer is looking at (it joins the request only when they add it). */
  var seen = -1;
  function taste() {
    var box = $('.bb-taste'); if (!box) return;
    var on = seen >= 0 && tiles[seen].cake === state.cake ? tiles[seen] : tiles.filter(function (t) { return t.cake === state.cake; })[0];
    box.hidden = !on; if (!on) { box.dataset.of = ''; return; }
    var note = noteFor(on.cake), of = on.cake + '|' + state.filling;
    if (box.dataset.of === of) return;
    box.dataset.of = of;
    box.innerHTML = '<h3>' + esc(on.cake + (state.filling ? ' with ' + state.filling : '')) + '</h3>' + (note ? '<p>' + esc(note) + '</p>' : '') +
      (fills.length ? '<p class="bb-small">Choose a filling</p><div class="bb-fills" role="group" aria-label="Filling">' + fills.map(function (f) { return '<button type="button" data-bb-fill="' + esc(f) + '" aria-pressed="' + (f === state.filling) + '">' + esc(f) + (D.diet && D.diet[f] && D.diet[f].length ? ' <small>' + esc(D.diet[f].join(', ')) + '</small>' : '') + '</button>'; }).join('') + '</div>' : '') +
      (accepting ? '<p class="bb-added">✓ Added to your request</p><button type="button" class="bb-btn bb-solid bb-pill" data-bb-go="request">Go to My Request</button>' : '');
  }

  var vibeAt = 0;
  function pairing() {
    var box = $('.bb-pairing'); if (!box) return;
    all('[data-bb-vibe]').forEach(function (b) { b.setAttribute('aria-pressed', String(+b.dataset.bbVibe === vibeAt)); });
    var v = vibes[vibeAt], used = state.vibe === v.name;
    if (box.dataset.of === v.name + used) return;
    var fresh = box.dataset.of && box.dataset.of.indexOf(v.name) !== 0;
    box.dataset.of = v.name + used;
    var mix = v.cake ? v.cake + ' cake' + (v.filling ? ' with ' + v.filling : '') : '';
    box.innerHTML = '<div class="bb-pair' + (bare ? ' bb-nophoto' : '') + (fresh ? ' bb-swap' : '') + '">' + (bare ? '' : '<figure class="bb-photo"><span class="bb-pic"><img src="/assets/' + v.img + '.webp" alt="" loading="lazy"></span><figcaption class="bb-capbar">Sample Photo</figcaption></figure>') +
      '<div><h3>' + esc(v.name) + '</h3><p>' + esc(v.style) + '</p>' + (mix ? '<p class="bb-mix">' + esc(mix) + '</p>' : '') + '</div>' +
      (accepting ? '<button type="button" class="bb-btn bb-solid bb-pill" data-bb-use>' + (used ? '✓ Added. Go to Request' : 'Use This Pairing') + '</button>' : '') + '</div>';
  }

  function paint() {
    all('[data-bb-row]').forEach(function (e) { var t = state[e.dataset.bbRow]; e.textContent = t || 'Choose'; if (e.dataset.bbRow === 'vibe') e.closest('div').hidden = !t; });
    all('[data-bb-tile]').forEach(function (b) { b.setAttribute('aria-pressed', String(tiles[+b.dataset.bbTile].cake === state.cake && (seen < 0 || tiles[seen].cake !== state.cake || +b.dataset.bbTile === seen))); });
    all('[data-bb-size]').forEach(function (b) { b.setAttribute('aria-pressed', String(+b.dataset.bbSize === state.servings)); });
    all('[data-bb-day]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.bbDay === state.date)); });
    var note = $('.bb-size-note'); if (note) note.textContent = state.servings ? 'About ' + servName(state.servings) + '. Your quote confirms the tiers.' : 'Choose about how many people you will serve.';
    var box = $('.bb-chosen');
    if (box) { var l = lookNamed(); box.innerHTML = l ? photo(l) + '<div><h3>' + esc(l.title) + '</h3><button type="button" class="bb-text" data-bb-go="portfolio">Change Cake</button><button type="button" class="bb-text" data-bb-drop>Remove This Idea</button></div>' : '<button type="button" class="bb-btn" data-bb-go="portfolio">Choose a Cake Photo</button>'; }
    taste(); pairing(); save(); frame();
  }

  /* ---------- Filtering ---------- */
  function cards() { var ul = $('.bb-cards'); if (ul) ul.innerHTML = shown.map(card).join(''); }
  /* A baker with more photos than the first batch: ask for the whole category. */
  function more(cat) {
    var head = Object.assign({ 'Content-Type': 'application/json' }, D.headers);
    return fetch(D.sb + '/rest/v1/rpc/shop_gallery_page', { method: 'POST', headers: head, body: JSON.stringify({ p_slug: D.slug, p_cat: cat, p_q: '', p_offset: 0, p_limit: 48 }) })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (g) {
        var items = (g && g.items) || []; if (!items.length) return null;
        return fetch(D.sb + '/storage/v1/object/sign/shop-files', { method: 'POST', headers: head, body: JSON.stringify({ expiresIn: 86400, paths: items.map(function (x) { return x.thumb || x.path; }) }) })
          .then(function (r) { return r.ok ? r.json() : []; })
          .then(function (signed) {
            var urls = {}; signed.forEach(function (x) { if (x.signedURL && x.path) urls[x.path] = D.sb + '/storage/v1' + x.signedURL; });
            return items.map(function (x) { return asCake({ url: urls[x.thumb || x.path], title: x.title, tag: x.cat, blur: x.blur }); }).filter(function (l) { return l.url; });
          });
      }).catch(function () { return null; });
  }
  function drop(open, refocus) {
    var b = $('[data-bb-dd]'); if (!b || (b.getAttribute('aria-expanded') === 'true') === open) return;
    b.setAttribute('aria-expanded', String(open)); $('#bb-drop-list').hidden = !open;
    if (!open && refocus) b.focus();
  }
  function filter(cat) {
    var label = $('[data-bb-dd] span'); if (label) label.textContent = cat || 'All Cakes';
    filt = cat; var turnNo = ++asked;
    all('[data-bb-filter]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.bbFilter === cat)); });
    var here = fetched[cat] || (cat ? looks.filter(function (l) { return l.cat === cat; }) : looks);
    shown = here; cards();
    if (cat && real.length && D.slug && !fetched[cat] && counts[cat] > here.length) more(cat).then(function (list) {
      if (!list) return; fetched[cat] = list;
      if (turnNo === asked) { shown = list; cards(); }
    });
  }

  /* ---------- Bigger cake view ---------- */
  var at = 0, box = null, back = null, held = [], startX = null;
  function fill() {
    var l = shown[at];
    $('.bb-box-count', box).textContent = (at + 1) + ' of ' + shown.length;
    var img = $('.bb-box-img', box); img.src = l.url; img.alt = l.title;
    $('.bb-box-sample', box).hidden = !l.sample;
    $('.bb-box-title', box).textContent = l.title;
    $('.bb-box-cat', box).textContent = l.cat;
    box.setAttribute('aria-label', l.title);
  }
  function turn(by) { at = (at + by + shown.length) % shown.length; fill(); }
  function open(cardEl) {
    at = all('.bb-card').indexOf(cardEl); back = cardEl;
    box = document.createElement('div'); box.className = 'bb-box'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true');
    box.innerHTML = '<div class="bb-box-in"><div class="bb-box-top"><p class="bb-box-count" role="status"></p><button type="button" class="bb-box-close"><span aria-hidden="true">×</span> Close</button></div>' +
      '<div class="bb-box-stage"><img class="bb-box-img" alt=""></div><p class="bb-box-sample">Sample Photo</p><h2 class="bb-box-title"></h2><p class="bb-box-cat"></p>' +
      (accepting ? '<button type="button" class="bb-box-use">' + (D.inspo ? 'Use as Inspiration' : 'Request a Cake Like This') + '</button>' : '') +
      (shown.length > 1 ? '<div class="bb-box-turn"><button type="button" data-bb-turn="-1">← Previous</button><button type="button" data-bb-turn="1">Next →</button></div>' : '') + '</div>';
    held = Array.prototype.filter.call(document.body.children, function (e) { return !e.inert; });
    held.forEach(function (e) { e.inert = true; });
    document.body.appendChild(box); document.documentElement.classList.add('bb-locked');
    fill(); $('.bb-box-close', box).focus({ preventScroll: true });
    var stage = $('.bb-box-stage', box);
    stage.addEventListener('touchstart', function (e) { startX = e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true });
    stage.addEventListener('touchend', function (e) { if (startX === null || shown.length < 2) return; var dx = e.changedTouches[0].clientX - startX; startX = null; if (Math.abs(dx) > 48) turn(dx < 0 ? 1 : -1); }, { passive: true });
  }
  function shut(refocus) {
    if (!box) return;
    box.remove(); box = null; document.documentElement.classList.remove('bb-locked');
    held.forEach(function (e) { e.inert = false; }); held = [];
    if (refocus && back && back.isConnected) back.focus({ preventScroll: true });
  }

  document.addEventListener('click', function (e) {
    var x;
    if (box) {
      if (e.target.closest('.bb-box-close') || e.target === box) shut(true);
      else if ((x = e.target.closest('[data-bb-turn]'))) turn(+x.dataset.bbTurn);
      else if (e.target.closest('.bb-box-use')) { state.look = shown[at].title; state.lookUrl = shown[at].url; shut(false); paint(); goTo('request'); }
      return;
    }
    if ((x = e.target.closest('.bb-card'))) { open(x); return; }
    if ((x = e.target.closest('[data-bb-dd]'))) { drop(x.getAttribute('aria-expanded') !== 'true'); return; }
    if ((x = e.target.closest('[data-bb-filter]'))) { filter(x.dataset.bbFilter); drop(false, true); return; }
    drop(false);
    if (e.target.closest('.bb-burger')) { menu(true); return; }
    if (e.target.closest('.bb-x') || e.target === shade) { menu(false, true); return; }
    if ((x = e.target.closest('[data-bb-go]'))) {
      if (x.tagName === 'A' && (e.metaKey || e.ctrlKey || e.shiftKey)) return;
      e.preventDefault(); menu(false); goTo(x.dataset.bbGo); return;
    }
    if ((x = e.target.closest('[data-bb-reel]'))) { $('.bb-reel-note').textContent = 'On your site, this opens your ' + x.dataset.bbReel + '.'; return; }
    if ((x = e.target.closest('[data-bb-tile]'))) {
      var t = tiles[+x.dataset.bbTile];
      if (x.getAttribute('aria-pressed') === 'true') { seen = -1; state.cake = state.filling = ''; }
      else { seen = +x.dataset.bbTile; state.cake = t.cake; if (t.filling) state.filling = t.filling; }
    }
    else if ((x = e.target.closest('[data-bb-fill]'))) state.filling = state.filling === x.dataset.bbFill ? '' : x.dataset.bbFill;
    else if ((x = e.target.closest('[data-bb-vibe]'))) vibeAt = +x.dataset.bbVibe;
    else if (e.target.closest('[data-bb-use]')) {
      var v = vibes[vibeAt];
      if (state.vibe === v.name) { goTo('request'); return; }
      state.vibe = v.name; if (v.cake) state.cake = v.cake; if (v.filling) state.filling = v.filling; seen = -1;
    }
    else if ((x = e.target.closest('[data-bb-size]'))) { state.servings = +x.dataset.bbSize === state.servings ? 0 : +x.dataset.bbSize; state.tap = Date.now(); }
    else if ((x = e.target.closest('[data-bb-day]'))) state.date = x.dataset.bbDay === state.date ? '' : x.dataset.bbDay;
    else if (e.target.closest('[data-bb-open]')) state.open = true;
    else if (e.target.closest('[data-bb-drop]')) state.look = state.lookUrl = '';
    else return;
    paint();
  });
  document.addEventListener('keydown', function (e) {
    if (!box) {
      if (e.key === 'Escape') { drop(false, true); menu(false, true); }
      else if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('.bb-card')) { e.preventDefault(); open(e.target); }
      return;
    }
    if (e.key === 'Escape') shut(true);
    else if (e.key === 'ArrowLeft' && shown.length > 1) turn(-1);
    else if (e.key === 'ArrowRight' && shown.length > 1) turn(1);
    else if (e.key === 'Tab') { var f = box.querySelectorAll('button'), first = f[0], last = f[f.length - 1]; if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); } else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); } }
  });
  vibeAt = Math.max(0, vibes.map(function (v) { return v.name; }).indexOf(state.vibe));
  paint();
  if (paged) showView();

  /* Header turns into a floating pill once the page moves. */
  var top = $('.bb-top');
  var lift = function () { top.classList.toggle('bb-float', top.getBoundingClientRect().top < 1 && scrollY > 40); };
  addEventListener('scroll', lift, { passive: true }); lift();

  /* Cards glide in as they come into view. */
  if (!still && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (seenNow) {
      seenNow.forEach(function (x) {
        if (!x.isIntersecting) return;
        io.unobserve(x.target); x.target.classList.add('bb-in');
        setTimeout(function () { x.target.classList.remove('bb-rv', 'bb-in'); }, 800);
      });
    }, { rootMargin: '0px 0px -6% 0px' });
    all('.bb-card,.bb-craft li,.bb-body blockquote,.bb-reel,.bb-pairing').forEach(function (e) { e.classList.add('bb-rv'); io.observe(e); });
  }
})();
