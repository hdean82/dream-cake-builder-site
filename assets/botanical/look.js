/* Botanical Garden editions: The Conservatory (?wv=conservatory), The Tasting Room (?wv=tasting) and The Glasshouse Pages (?wv=pages&view=portfolio). No prices, no finish picker, no theme switcher, no made-up reviews or questions for a real baker. */
(function () {
  'use strict';
  var D = window.DCB_BOTANICAL;
  /* A baker's site shows the edition they saved. ?wv= works on the Test Client preview only. */
  var q = D.preview ? new URL(location.href).searchParams.get('wv') : '';
  var edition = q || D.edition;
  var tasting = edition === 'tasting', suite = edition === 'pages';
  var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var all = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var lead = D.minDays > 7 ? D.minDays : 7;
  var iso = function (d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  var day = function (n) { var d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + n); return d; };
  var part = function (v, o) { return new Date(v + 'T12:00').toLocaleDateString('en-US', o); };
  var say = function (v) { return part(v, { weekday: 'short', month: 'short', day: 'numeric' }); };
  var name = D.name, shortName = String(name).replace(/\.$/, ''), first = String(D.baker || '').split(' ')[0];
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Portfolio ---------- */
  var CATS = [['weddings', 'Weddings', /wedding|vow|bridal|engage/i], ['garden', 'Garden Parties', /garden|shower|party|brunch|tea/i], ['milestones', 'Milestones', /birthday|anniversar|graduat|retire|milestone|baptism/i], ['tastings', 'Tastings', /tasting|sample|flight|mini|cupcake box/i]];
  var ST = '/assets/botanical/stock/';
  var s = function (f, cat, title, serv, guests) { return { url: ST + f + '.webp', cat: cat, title: title, serv: serv, guests: guests, sample: true }; };
  var SAMPLES = [
    s('fern', 'weddings', 'Pressed Fern Tiers', 'About 36 Servings · 6"+8"', 36),
    s('figs', 'garden', 'Fig and Thyme', 'About 20 Servings · 8"', 20),
    s('pansy', 'milestones', 'Pansy Candle Cake', 'About 20 Servings · 6" Tall', 20),
    s('flight', 'tastings', 'Tasting Flight', 'Six Slices to Share', 0),
    s('sage', 'weddings', 'Sage and Garden Roses', 'About 75 Servings · 6"+8"+10"', 75),
    s('leaf', 'milestones', 'Painted Leaf Cake', 'About 20 Servings · 6" Tall', 20),
    s('cupcakes', 'garden', 'Violet Cupcakes', 'By the Dozen', 12),
    s('minis', 'tastings', 'Three Little Cakes', '3 Mini Cakes, About 6 Servings', 6)
  ];
  var real = (D.gallery || []).map(function (g) {
    var hit = CATS.filter(function (c) { return c[2].test(g.tag || '') || c[2].test(g.title || ''); })[0];
    return { url: g.url, cat: hit ? hit[0] : 'more', title: g.title || 'A Cake by ' + shortName, serv: '', guests: 0 };
  });
  var looks = real.length ? real : D.noGallery ? [] : SAMPLES;
  var sampled = looks.length && looks[0].sample;
  var cats = CATS.concat([['more', 'More Cakes']]).filter(function (c) { return looks.some(function (l) { return l.cat === c[0]; }); });
  var catName = function (k) { return (cats.filter(function (c) { return c[0] === k; })[0] || ['', ''])[1]; };
  var hero = D.hero ? { url: D.hero } : looks.filter(function (l) { return l.sample; })[0] || looks[0];
  if (!D.hero && D.stock) hero = s('sage', '', '', '', 0);

  /* ---------- Pickup days ---------- */
  var state = { look: -1, date: '', cat: '', cake: '', filling: '', faq: '', servings: 0 };
  var SIZES = [24, 36, 50, 75];
  /* Cake sizes must read the same here as on the order form: same chart, same rule and the baker's own size list.
     SVC and fits() copy SVC and szPlans in request.html; change both together. */
  var SVC={r:{p:{4:8,5:6,6:12,7:12,8:20,9:24,10:28,11:34,12:40,13:48,14:63,16:77,18:100},w:{4:8,5:10,6:12,7:16,8:24,9:32,10:38,11:42,12:56,13:64,14:78,16:100,18:127}},s:{p:{4:6,5:9,6:12,7:16,8:20,9:24,10:30,11:36,12:48,13:56,14:63,16:80,18:108},w:{4:8,5:12,6:18,7:24,8:32,9:40,10:50,11:60,12:72,13:84,14:98,16:128,18:162}}};
  var sizeForm = null;
  function fits(g, k) {
    var all_ = (Array.isArray(sizeForm.sizes) && sizeForm.sizes.length ? sizeForm.sizes : ['6"', '8"', '9"', '10"', '12"', '14"']).map(function (t) {
      var m = String(t).match(/(\d+(?:\.\d+)?)\s*(?:"|”|″|in\b|inch)/i); return m && !/\d\s*[x×]\s*\d/i.test(t) ? { in: +m[1], sq: /square/i.test(t) } : null;
    }).filter(function (x) { return x && x.in >= 3 && x.in <= 18; });
    var round = all_.filter(function (x) { return !x.sq; }), by = {}, best = {};
    (round.length ? round : all_).forEach(function (x) { var s = SVC[x.sq ? 's' : 'r'][k][x.in]; by[x.in] = { in: x.in, sq: x.sq, s: s != null ? s : Math.round((x.sq ? x.in * x.in : Math.PI * x.in * x.in / 4) / (k === 'w' ? 2 : 3)) }; });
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
  function sizeNote(n) {
    var p = sizeForm && sizeForm.servHelp !== false ? fits(n, 'p') : '', w = p ? fits(n, 'w') : '';
    return sizeName(n) + '. ' + (p ? 'Party slices: ' + p + '. ' + (w ? 'Wedding slices: ' + w + '. ' : '') : '') + 'Your quote confirms the tiers.';
  }
  (function () {
    var slug_ = new URL(D.reqUrl, location.href).searchParams.get('shop');
    var got = function (form) { sizeForm = form; var t = $('.bg-tier'); if (t && pickSize) t.textContent = sizeNote(pickSize); };
    if (!D.sb) { got({}); return; }
    fetch(D.sb + '/rest/v1/rpc/shop_form_info2', { method: 'POST', headers: Object.assign({ 'Content-Type': 'application/json' }, D.headers), body: JSON.stringify({ p_slug: slug_, p_form: '' }) })
      .then(function (r) { return r.ok ? r.json() : null; }).then(function (j) { if (j) got(j.form || {}); }).catch(function () {});
  })();
  var draft = { cake: '', filling: '' }, comparing = [], viewing = -1, pickSize = 0;
  var isFull = function (v) { return (D.full || []).indexOf(v) > -1; };
  function openDays(n) {
    var out = [];
    for (var i = lead; out.length < n && i < lead + 150; i++) { var v = iso(day(i)); if ((D.closed || []).indexOf(v) < 0) out.push(v); }
    return out;
  }
  var days = openDays(9);
  var season = function () { var m = +(days[0] || iso(day(lead))).slice(5, 7); return m < 3 || m === 12 ? 'Winter' : m < 6 ? 'Spring' : m < 9 ? 'Summer' : 'Autumn'; };
  var hours = String(D.hours || '').replace(/^pickup\s+/i, '');
  var times = (function () { var t = /(\d{1,2}(?::\d\d)?\s*[AP]M)\s*(?:to|-|–)\s*(\d{1,2}(?::\d\d)?\s*[AP]M)/i.exec(hours); return t ? t[1] + ' to ' + t[2] : ''; })();
  var pickupLine = function () { var names = []; openDays(14).forEach(function (v) { var n = part(v, { weekday: 'short' }); if (names.indexOf(n) < 0) names.push(n); }); var order = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']; names.sort(function (a, b) { return order.indexOf(a) - order.indexOf(b); }); return names.length && names.length < 7 ? names.join(', ') : ''; };

  function availability() {
    if (!D.accepting) return '<section class="bg-avail"><p class="bg-closed">' + esc(shortName) + ' is not taking new requests right now.</p></section>';
    if (!days.length) return '';
    var when = [pickupLine(), times].filter(Boolean).join(' · ');
    return '<section class="bg-avail" aria-label="Pickup Days"><div class="bg-avail-head"><h2>' + season() + ' Pickup Days</h2><p>' + (when ? '<span>' + esc(when) + '</span> ' : '') + '<span>' + lead + '-Day Lead Time</span></p></div><div class="bg-days">' +
      days.map(function (v) { return '<button type="button" class="bg-day" data-day="' + v + '" aria-pressed="false" aria-label="' + say(v) + (isFull(v) ? ', booked, ask for the waitlist' : ', open') + '"><b>' + part(v, { month: 'short', day: 'numeric' }) + '</b><span>' + part(v, { weekday: 'short' }) + ' · ' + (isFull(v) ? 'Waitlist' : 'Open') + '</span></button>'; }).join('') + '</div></section>';
  }

  /* ---------- Shared parts ---------- */
  var leafMark = '<svg class="bg-mark" viewBox="0 0 48 48" aria-hidden="true"><path d="M8 46V22C8 11 15 3 24 3s16 8 16 19v24z" fill="none" stroke="currentColor" stroke-width="2"/><path d="M24 40V19M24 27c-6 0-9-3-9-8 6 0 9 3 9 8zm0 5c6 0 9-3 9-8-6 0-9 3-9 8z" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var brand = function () { return '<a class="bg-brand" href="#bg-top">' + (D.logo ? '<img alt="" src="' + esc(D.logo) + '">' : leafMark) + '<span><b>' + esc(name) + '</b>' + (D.baker ? '<i>Baked by ' + esc(D.baker) + '</i>' : '') + '</span></a>'; };
  var pic = function (l, cls, lazy) { return '<span class="bg-pic ' + (cls || '') + '"><img src="' + esc(l.url) + '" alt="' + esc(l.title || 'A cake by ' + shortName) + '"' + (lazy ? ' loading="lazy"' : '') + '>' + (l.sample ? '<em>Sample Photo</em>' : '') + '</span>'; };
  var card = function (l) {
    var i = looks.indexOf(l);
    return '<li class="bg-look bg-cake-card' + (l.sample && /minis/.test(l.url) ? ' bg-wide' : '') + '" data-cat="' + l.cat + '">' + pic(l, '', i > 1) + '<div class="bg-cap"><p>' + esc(catName(l.cat)) + '</p><h3>' + esc(l.title) + '</h3>' + (l.serv ? '<span>' + esc(l.serv) + '</span>' : '') + (D.accepting ? '<button type="button" class="bg-select" data-look="' + i + '" aria-label="Select Look: ' + esc(l.title) + '">Select Look</button><button type="button" class="bg-cmp" data-cmp="' + i + '" aria-pressed="false" aria-label="Compare ' + esc(l.title) + '">Compare This</button>' : '') + '</div></li>';
  };
  var sampleNote = sampled ? '<p class="bg-note">Sample photos to spark ideas, not cakes made by ' + esc(shortName) + '.</p>' : '';
  var starters = function () {
    return '<div class="bg-starters bg-filter-row" role="group" aria-label="Choose a Kind of Cake"><button type="button" class="bg-starter" data-cat="" aria-pressed="true"><span class="bg-arch"><img src="' + esc((looks[4] || looks[0]).url) + '" alt=""></span><b>All</b></button>' + cats.map(function (c) { var l = looks.filter(function (x) { return x.cat === c[0]; })[0]; return '<button type="button" class="bg-starter" data-cat="' + c[0] + '" aria-pressed="false"><span class="bg-arch"><img src="' + esc(l.url) + '" alt=""></span><b>' + c[1] + '</b></button>'; }).join('') + '</div>';
  };
  var flavors = function () {
    var g = (D.flav || []).filter(function (x) { return x.u !== 'dozen' && x.items && x.items.length && !/frost|cover|finish/i.test(x.t); });
    if (!g.length) return '';
    return '<section id="bg-flavors" class="bg-sec bg-flavors"><h2>From the Kitchen Garden</h2>' + (D.accepting ? '<p class="bg-lede">Choose a cake flavor and a filling, then attach the pair to your request.</p>' : '') + '<div>' + g.map(function (x) { var k = /fill/i.test(x.t) ? 'filling' : 'cake'; return '<div><h3>' + (k === 'filling' ? 'Fillings' : 'Cake Flavors') + '</h3><ul>' + x.items.map(function (f) { return '<li>' + (D.accepting ? '<button type="button" class="bg-pair" data-pair="' + k + '" data-name="' + esc(f) + '" aria-pressed="false">' + esc(f) + '</button>' : '<span>' + esc(f) + '</span>') + '</li>'; }).join('') + '</ul></div>'; }).join('') + '</div>' + (D.accepting ? '<div class="bg-tray"><p><span>Your Pairing</span><b data-tray aria-live="polite">Nothing chosen yet</b></p><button type="button" class="bg-btn bg-solid" data-attach>Attach Pairing to Request</button></div>' : '') + '</section>';
  };
  var about = String(D.about || '').split(/\n\s*\n/).filter(Boolean).slice(0, 3);
  var story = function () {
    if (!about.length) return '';
    var img = D.persona ? { url: ST + 'table.webp', sample: true, title: 'A botanical baking table' } : D.aboutImg ? { url: D.aboutImg, title: D.baker || name } : null;
    return '<section id="bg-story" class="bg-sec bg-story">' + (img ? pic(img, '', true) : '') + '<div><h2>' + (first ? 'Meet ' + esc(first) : 'About Us') + '</h2>' + about.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') + (D.baker ? '<p class="bg-sign">' + esc(D.baker) + '</p>' : '') + '</div></section>';
  };
  var reviews = function () {
    var r = (D.reviews || []).filter(function (x) { return x.body; }).slice(0, 3);
    return r.length ? '<section class="bg-sec bg-reviews"><h2>Notes From the Table</h2><div>' + r.map(function (x) { return '<blockquote><p>' + esc(x.body) + '</p><footer>' + esc(x.name) + (x.cake ? ' · ' + esc(x.cake) : '') + '</footer></blockquote>'; }).join('') + '</div></section>' : '';
  };
  var faq = function () {
    var f = D.faq || [];
    return f.length ? '<section id="bg-questions" class="bg-sec bg-faq"><h2>Questions</h2>' + f.map(function (x) { return '<details><summary>' + esc(x.q) + '</summary><p>' + esc(x.a) + '</p>' + (D.accepting ? '<button type="button" class="bg-select" data-ask="' + esc(x.q) + '">Ask about this in my request</button>' : '') + '</details>'; }).join('') + '</section>' : '';
  };
  var footer = function () {
    var l = [];
    if (D.policies) l.push('<a href="' + esc(D.policies) + '">Policies</a>');
    (D.social || []).forEach(function (x) { l.push('<a href="' + esc(x[1]) + '" target="_blank" rel="noopener">' + esc(x[0]) + '</a>'); });
    if (D.email) l.push('<a href="mailto:' + esc(D.email) + '">Email Us</a>');
    var facts = [D.place || D.area, hours ? 'Pickup ' + hours : '', D.delivery ? 'Delivery Quoted Separately' : ''].filter(Boolean);
    return '<footer class="bg-foot">' + leafMark + '<p class="bg-foot-name">' + esc(name) + '</p>' + (facts.length ? '<p>' + facts.map(esc).join('<br>') + '</p>' : '') + (l.length ? '<p class="bg-foot-links">' + l.join('') + '</p>' : '') +
      '<p class="bg-fine">© ' + new Date().getFullYear() + ' ' + esc(name) + (D.persona ? '<br>Design preview. ' + esc(name) + ' is a sample bakery.' : '') + '</p>' + (D.brand ? '<p class="bg-fine"><a href="https://www.dreamcakebuilder.com" rel="noopener">Sprinkled With Love by Dream Cake Builder</a></p>' : '') + '</footer>';
  };
  var intro = function () { return (D.kicker ? '<p class="bg-kicker">' + esc(D.kicker) + '</p>' : '') + '<h1>' + esc(D.tagline) + '</h1>' + (D.intro ? '<p>' + esc(D.intro) + '</p>' : ''); };
  var picks = '<div class="bg-picks" data-picks></div>';

  var filterStrip = function () { return '<div class="bg-strip"><div class="bg-filters bg-filter-row" role="group" aria-label="Kinds of Cake"><button type="button" class="bg-filter" data-cat="" aria-pressed="true">All</button>' + cats.map(function (c) { return '<button type="button" class="bg-filter" data-cat="' + c[0] + '" aria-pressed="false">' + c[1] + '</button>'; }).join('') + '</div></div>'; };
  var tools = function () { return D.accepting && looks.length > 1 ? '<div class="bg-tools"><button type="button" class="bg-toggle" data-compare-mode aria-pressed="false">Compare</button><p role="status" data-compare-note></p><button type="button" class="bg-select" data-compare-open hidden>See Them Side by Side</button></div>' : ''; };

  /* ---------- A: The Conservatory ---------- */
  function conservatory() {
    return (D.ann ? '<p class="bg-ann">' + esc(D.ann) + '</p>' : '') +
      '<header id="bg-top" class="bg-head">' + brand() + '<nav aria-label="Sections">' + (looks.length ? '<a href="#bg-portfolio">Portfolio</a>' : '') + (about.length ? '<a href="#bg-story">Our Story</a>' : '') + ((D.faq || []).length ? '<a href="#bg-questions">Questions</a>' : '') + '</nav>' + (D.accepting ? '<button type="button" class="bg-btn bg-solid" data-open>Start a Request</button>' : '') + '</header>' +
      '<main><section class="bg-hero"><div class="bg-hero-words">' + intro() + (D.accepting && looks.length ? '<a class="bg-btn bg-solid" href="#bg-portfolio">Browse the Portfolio</a>' : '') + '</div>' + (hero ? pic(hero, 'bg-window') : '') + '</section>' +
      availability() +
      (looks.length ? '<section id="bg-portfolio" class="bg-sec bg-portfolio"><h2>Tap to Start</h2><p class="bg-lede">Pick a kind of celebration, then build from any cake you love.</p>' + starters() + '<div class="bg-showing"><p role="status" data-showing></p><button type="button" class="bg-link" data-cat="" hidden>Show Every Cake</button></div>' + tools() + sampleNote + '<ul class="bg-masonry">' + looks.map(card).join('') + '</ul></section>' : '') +
      flavors() + story() + reviews() + faq() + '</main>' + footer() +
      (D.accepting ? '<div class="bg-shade" hidden></div><aside class="bg-sheet" role="dialog" aria-modal="true" aria-labelledby="bg-sheet-t" hidden><div class="bg-sheet-head"><h2 id="bg-sheet-t">Your Request</h2><button type="button" class="bg-btn" data-close>Close</button></div><div class="bg-sheet-body">' + picks + availability() + '<div data-form></div></div></aside>' : '');
  }

  /* ---------- B: The Tasting Room ---------- */
  function tastingRoom() {
    return (D.ann ? '<p class="bg-ann">' + esc(D.ann) + '</p>' : '') +
      '<div class="bg-split"><aside class="bg-rail" id="bg-top"><button type="button" class="bg-fold" data-fold aria-expanded="true">Hide Panel</button>' + brand() + '<div class="bg-rail-story">' + intro() + '</div>' + availability() +
      (D.accepting ? '<div class="bg-booking"><h2>Your Booking</h2><dl data-booking></dl><button type="button" class="bg-btn bg-solid" data-open>Review and Send</button></div>' : '') + '</aside>' +
      '<main class="bg-room">' + (hero ? '<div class="bg-frame">' + pic(D.hero ? hero : { url: ST + 'fern-wide.webp', sample: true, title: 'A two-tier cake with pressed flowers in a conservatory' }, 'bg-banner') + '</div>' : '') +
      (looks.length ? '<section id="bg-portfolio" class="bg-menu"><h2>Tap to Start</h2><p class="bg-lede">Choose a cake from the menu and it goes into your request.</p>' + filterStrip() + tools() + sampleNote + cats.map(function (c) { return '<section id="bg-c-' + c[0] + '" class="bg-course"><h3>' + c[1] + '</h3><ul>' + looks.filter(function (l) { return l.cat === c[0]; }).map(card).join('') + '</ul></section>'; }).join('') + '</section>' : '') +
      flavors() +
      (D.accepting ? '<section id="bg-request" class="bg-sec bg-request" hidden><h2 tabindex="-1">Finish Your Request</h2>' + picks + '<div data-form></div></section>' : '') +
      story() + reviews() + faq() + footer() + '</main></div>' ;
  }

  /* ---------- C: The Glasshouse Pages ---------- */
  var slug = function (t) { return String(t).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); };
  var VIEWS = [['overview', 'Overview'], ['portfolio', 'Portfolio'], ['tasting', 'Tasting'], ['about', 'About'], ['request', 'Request']].filter(function (v) { return v[0] === 'portfolio' ? looks.length : v[0] !== 'request' || D.accepting; });
  var has = function (k) { return VIEWS.some(function (v) { return v[0] === k; }); };
  function viewUrl(k) {
    var u = withPicks(new URL(location.href));
    if (k === 'overview') u.searchParams.delete('view'); else u.searchParams.set('view', k);
    return u.pathname + u.search;
  }
  var go_ = function (k, label, cls) { return has(k) ? '<a class="' + (cls || 'bg-select') + '" href="' + esc(viewUrl(k)) + '" data-go="' + k + '">' + label + '</a>' : ''; };
  var view = function (k, html) { return '<section class="bg-view" data-view="' + k + '" hidden>' + html + '</section>'; };
  var heading = function (t, lede) { return '<div class="bg-page-head"><h1 tabindex="-1">' + t + '</h1>' + (lede ? '<p class="bg-lede">' + lede + '</p>' : '') + '</div>'; };
  function pages() {
    var door = function (k, label, l, text) { return l && has(k) ? '<li>' + pic(l, '', true) + '<div><h2>' + label + '</h2><p>' + text + '</p>' + go_(k, 'Open ' + label) + '</div></li>' : ''; };
    var taste = looks.filter(function (l) { return l.cat === 'tastings'; });
    var aboutImg = D.persona ? { url: ST + 'table.webp', sample: true, title: 'A botanical baking table' } : D.aboutImg ? { url: D.aboutImg, title: D.baker || name } : looks[1];
    return (D.ann ? '<p class="bg-ann">' + esc(D.ann) + '</p>' : '') +
      '<header id="bg-top" class="bg-suite-head">' + brand() + '<nav aria-label="Pages">' + VIEWS.map(function (v) { return go_(v[0], v[1], 'bg-tab'); }).join('') + '</nav></header><main>' +
      view('overview', '<div class="bg-hero"><div class="bg-hero-words">' + intro() + go_('portfolio', 'View the Portfolio', 'bg-btn bg-solid') + '</div>' + (hero ? pic(hero, 'bg-window') : '') + '</div>' + availability() +
        '<ul class="bg-doors">' + door('portfolio', 'Portfolio', looks[4] || looks[0], 'Cakes for weddings, garden parties and milestone days.') + door('tasting', 'Tasting', taste[0], 'Cake flavors, fillings and slices to share.') + door('about', 'About', aboutImg, first ? 'Meet ' + esc(first) + ' and read the common questions.' : 'Our story and the common questions.') + '</ul>') +
      (has('portfolio') ? view('portfolio', '<div class="bg-sec bg-portfolio">' + heading('Portfolio', 'Select a cake and it goes with you to your request.') + filterStrip() + tools() + '<p class="bg-sr" role="status" data-showing></p>' + sampleNote + '<ul class="bg-masonry">' + looks.map(card).join('') + '</ul></div>') : '') +
      view('tasting', '<div class="bg-sec">' + heading('Tasting', 'Choose what you would like to taste, then tell us about your day.') + (taste.length ? sampleNote + '<ul class="bg-plates">' + taste.map(card).join('') + '</ul>' : '') + '</div>' + flavors()) +
      view('about', (story() || '<div class="bg-sec">' + heading('About') + '</div>') + reviews() + faq()) +
      (D.accepting ? view('request', '<div class="bg-sec bg-request">' + heading('Your Request') + picks + '<p class="bg-change">' + go_('portfolio', 'Change Cake') + '</p></div>' + availability() + '<div class="bg-sec bg-formwrap" data-form></div>') : '') +
      '</main>' + footer();
  }
  var current = '';
  function show(k, push, focus) {
    if (!has(k)) k = 'overview';
    current = k;
    if (push) history.pushState({ bg: k }, '', viewUrl(k));
    document.body.classList.toggle('bg-reviewing', k === 'request');
    all('.bg-view').forEach(function (v) { v.hidden = v.dataset.view !== k; });
    all('[data-go]').forEach(function (a) { a.setAttribute('href', viewUrl(a.dataset.go)); if (a.classList.contains('bg-tab')) { if (a.dataset.go === k) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); } });
    isOpen = k === 'request'; frame();
    document.title = k === 'overview' ? name + ' · Custom Cakes' : VIEWS.filter(function (v) { return v[0] === k; })[0][1] + ' · ' + name;
    if (focus) { scrollTo(0, 0); var h = $('.bg-view[data-view="' + k + '"] h1, .bg-view[data-view="' + k + '"] h2'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } }
  }
  function fromUrl() { recall(); return new URL(location.href).searchParams.get('view') || 'overview'; }

  document.body.className = 'bg-body ' + (suite ? 'bg-suite' : tasting ? 'bg-tasting' : 'bg-conservatory');

  /* ---------- The request ---------- */
  var pairing = function () { return [state.cake, state.filling].filter(Boolean).join(' + '); };
  function formUrl() {
    var u = new URL(D.reqUrl, location.href), l = looks[state.look], want = '';
    u.searchParams.set('embed', '1');
    if (l) {
      var size = servingText(l);
      want = 'something like "' + l.title + '"' + (size ? ' (' + catName(l.cat) + ', ' + size + ')' : l.cat !== 'more' ? ' (' + catName(l.cat) + ')' : '');
      if (state.servings || l.guests) u.searchParams.set('guests', String(state.servings || l.guests));
    }
    if (state.cake || state.filling) want += (want ? ', with ' : 'a cake with ') + [state.cake && state.cake + ' cake', state.filling && state.filling + ' filling'].filter(Boolean).join(' and ');
    if (state.faq) want += (want ? '. ' : '') + 'I have a question: ' + state.faq;
    if (want) u.searchParams.set('slice', want.slice(0, 400));
    if (state.date) u.searchParams.set('date', state.date);
    return u.href;
  }
  function sizeName(n) { return 'About ' + n + (n === 75 ? '+' : '') + ' Servings'; }
  function servingText(l) { return state.servings && (!l || state.servings !== l.guests) ? sizeName(state.servings) : l ? l.serv : ''; }
  var isOpen = false, opener = null;
  function frame() {
    var box = $('[data-form]'); if (!box || !isOpen) return;
    var u = formUrl(), f = $('#bg-form');
    if (f && f.getAttribute('src') === u) return;
    if (f) f.remove();
    f = document.createElement('iframe'); f.id = 'bg-form'; f.title = 'Cake request form for ' + name; f.src = u; box.appendChild(f);
  }
  // every line of the booking is a way to choose (or change) it
  var JUMP = { 'Cake': 'cake', 'Cake Idea': 'cake', 'Servings': 'servings', 'Cake Flavor': 'flavor', 'Filling': 'filling', 'Pairing': 'flavor', 'Pickup Day': 'date', 'Question': 'question' };
  function canJump(k) { return k === 'date' ? !!days.length : k === 'question' ? !!(D.faq || []).length : k === 'flavor' || k === 'filling' ? !!$('#bg-flavors') : !!looks.length; }
  function pickRow(r) {
    var k = JUMP[r[0]], v = r[1] ? esc(r[1]) : '';
    return '<div><dt>' + r[0] + '</dt><dd>' + (canJump(k) ? '<button type="button" class="bg-row' + (v ? '' : ' bg-empty') + '" data-jump="' + k + '" aria-label="' + (v ? 'Change ' : 'Choose ') + r[0] + (v ? ', now ' + v : '') + '">' + (v || 'Choose') + '</button>' : v || 'Not chosen yet') + '</dd></div>';
  }
  function jump(k) {
    var from = $('[data-review]'), l = looks[state.look];
    shut();
    if (k === 'servings' && l && sizeable(l)) { seeCake(state.look, from); return; }
    var page = k === 'cake' || k === 'servings' ? 'portfolio' : k === 'date' ? 'overview' : k === 'question' ? 'about' : 'tasting';
    if (suite) show(page, true, true);
    var at = k === 'date' ? all('.bg-avail').filter(function (e) { return e.offsetParent; })[0] : k === 'question' ? $('#bg-questions') : k === 'flavor' || k === 'filling' ? all('#bg-flavors h3').filter(function (h) { return (h.textContent === 'Fillings') === (k === 'filling'); })[0] || $('#bg-flavors') : $('#bg-portfolio') || $('.bg-view[data-view="portfolio"]');
    if (at) at.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' });
    if (k === 'servings') toast('Pick a Cake, Then Your Servings');
  }
  function paint() {
    var l = looks[state.look];
    all('.bg-day').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.day === state.date)); });
    all('[data-look]').forEach(function (b) { var on = +b.dataset.look === state.look; b.setAttribute('aria-pressed', String(on)); b.textContent = on ? 'Selected' : D.inspo ? 'Use as Inspiration' : 'Select Look'; });
    all('[data-pair]').forEach(function (e) { e.setAttribute('aria-pressed', String(draft[e.dataset.pair] === e.dataset.name)); });
    var drafted = [draft.cake, draft.filling].filter(Boolean).join(' + '), same = draft.cake === state.cake && draft.filling === state.filling;
    all('[data-tray]').forEach(function (e) { e.textContent = drafted || 'Nothing chosen yet'; });
    all('[data-attach]').forEach(function (b) { b.disabled = same; b.textContent = same && drafted ? 'Attached to Request' : !drafted && !same ? 'Remove Pairing' : 'Attach Pairing to Request'; });
    all('[data-cmp]').forEach(function (b) { var on = comparing.indexOf(+b.dataset.cmp) > -1; b.setAttribute('aria-pressed', String(on)); b.textContent = on ? 'Comparing' : 'Compare This'; });
    var comparingOn = document.body.classList.contains('bg-comparing');
    all('[data-compare-mode]').forEach(function (b) { b.setAttribute('aria-pressed', String(comparingOn)); });
    all('[data-compare-note]').forEach(function (p) { p.textContent = comparingOn ? (comparing.length < 2 ? 'Choose ' + (2 - comparing.length) + (comparing.length ? ' more cake' : ' cakes') : '2 cakes chosen') : ''; });
    all('[data-compare-open]').forEach(function (b) { b.hidden = !(comparingOn && comparing.length === 2); });
    var when = state.date ? say(state.date) + (isFull(state.date) ? ' (Waitlist)' : '') : '';
    var rows = [['Cake Idea', l ? l.title : ''], ['Pairing', pairing()], ['Pickup Day', when]];
    var chosen = rows.filter(function (r) { return r[1]; }).length;
    if (state.faq) rows.push(['Question', state.faq]);
    all('[data-ask]').forEach(function (b) { var on = b.dataset.ask === state.faq; b.setAttribute('aria-pressed', String(on)); b.textContent = on ? 'Added to Your Request' : 'Ask About This'; });
    all('[data-sheet-rows]').forEach(function (e) {
      var full = [['Cake', l ? l.title : ''], ['Servings', servingText(l)], ['Cake Flavor', state.cake], ['Filling', state.filling], ['Pickup Day', when]].concat(state.faq ? [['Question', state.faq]] : []);
      e.innerHTML = full.map(pickRow).join('');
    });
    all('[data-picks]').forEach(function (e) { e.innerHTML = rows.map(function (r) { return r[1] ? '<p><span>' + r[0] + '</span><b>' + esc(r[1]) + '</b></p>' : ''; }).join(''); });
    all('[data-booking]').forEach(function (e) { e.innerHTML = rows.map(pickRow).join(''); });
    all('[data-count]').forEach(function (e) { e.textContent = 'Request (' + chosen + ')'; });
    all('[data-summary]').forEach(function (e) { var n = state.servings || (l && l.guests); e.textContent = l ? l.title + (n ? ' · ' + n + (n === 75 ? '+' : '') + ' Servings' : '') : pairing() || 'Pick a Cake'; });
    remember();
    frame();
  }
  // picks survive a refresh: they live in the address and in this tab's storage
  var storeKey = 'bgSelectionState:' + (new URL(location.href).searchParams.get('shop') || slug(name));
  var PARAMS = ['cake', 'date', 'flavor', 'filling', 'ask', 'serves'];
  function withPicks(u) {
    var l = looks[state.look], v = [l ? slug(l.title) : '', state.date, state.cake, state.filling, state.faq, state.servings || ''];
    PARAMS.forEach(function (k, i) { if (v[i]) u.searchParams.set(k, v[i]); else u.searchParams.delete(k); });
    return u;
  }
  function remember() {
    var l = looks[state.look];
    try { sessionStorage.setItem(storeKey, JSON.stringify({ cakeId: l ? slug(l.title) : null, cakeName: l ? l.title : null, servings: state.servings || l && l.guests || null, pairing: { cakeFlavor: state.cake || null, filling: state.filling || null }, pickupDate: state.date || null, pickupStatus: state.date ? (isFull(state.date) ? 'waitlist' : 'open') : null, faqQuestion: state.faq || null })); } catch (e) {}
    history.replaceState(history.state, '', withPicks(new URL(location.href)).href);
  }
  function recall() {
    var p = new URL(location.href).searchParams, v = PARAMS.map(function (k) { return p.get(k) || ''; });
    if (!v.join('')) {
      try { var m = JSON.parse(sessionStorage.getItem(storeKey)) || {}; var g = m.pairing || {}; v = [m.cakeId, m.pickupDate, g.cakeFlavor, g.filling, m.faqQuestion, m.servings].map(function (x) { return x || ''; }); } catch (e) {}
    }
    var known = function (x) { return (D.flav || []).some(function (f) { return (f.items || []).indexOf(x) > -1; }) ? x : ''; };
    state.look = -1; looks.forEach(function (l, i) { if (v[0] && state.look < 0 && slug(l.title) === v[0]) state.look = i; });
    state.date = days.indexOf(v[1]) > -1 ? v[1] : '';
    state.cake = known(v[2]); state.filling = known(v[3]);
    state.faq = (D.faq || []).some(function (x) { return x.q === v[4]; }) ? v[4] : '';
    state.servings = SIZES.indexOf(+v[5]) > -1 ? +v[5] : 0;
    draft = { cake: state.cake, filling: state.filling };
  }
  function open(from) {
    if (!D.accepting) return;
    if (suite) { show('request', true, true); return; }
    isOpen = true; opener = from || null;
    if (tasting) {
      var sec = $('#bg-request'); sec.hidden = false; frame();
      // the booking strip steps aside only while the form is on screen
      if (!sec.bgSeen) { sec.bgSeen = new IntersectionObserver(function (es) { document.body.classList.toggle('bg-reviewing', es[es.length - 1].isIntersecting); }, { rootMargin: '0px 0px -35% 0px' }); sec.bgSeen.observe(sec); }
      sec.scrollIntoView({ behavior: still ? 'auto' : 'smooth' }); $('h2', sec).focus({ preventScroll: true });
    } else {
      var dr = $('.bg-sheet'); dr.hidden = false; $('.bg-shade').hidden = false; document.documentElement.classList.add('bg-locked');
      all('.bg-head,main,.bg-foot,.bg-ann,.bg-top,.bg-booking-bar').forEach(function (e) { e.inert = true; });
      frame(); dr.offsetWidth; dr.classList.add('bg-in'); $('[data-close]', dr).focus();
    }
  }
  function close() {
    var dr = $('.bg-sheet'); if (!dr || dr.hidden) return;
    isOpen = false; dr.classList.remove('bg-in'); dr.hidden = true; $('.bg-shade').hidden = true; document.documentElement.classList.remove('bg-locked');
    all('.bg-head,main,.bg-foot,.bg-ann,.bg-top,.bg-booking-bar').forEach(function (e) { e.inert = false; });
    if (opener && opener.isConnected) opener.focus();
  }
  var sizeable = function (l) { return l.cat !== 'tastings' && l.serv !== 'By the Dozen'; };
  function shape(l) {
    var t = (String(l.serv).match(/\d+"/g) || []).length;
    return l.serv === 'By the Dozen' ? 'Cupcakes' : /Slices/.test(l.serv) ? 'Slices' : /Mini/.test(l.serv) ? 'Three Mini Cakes' : t ? ['', 'Single Tier', 'Two Tiers', 'Three Tiers'][t] : 'Ask Us';
  }
  var similar = function (i) { return looks.map(function (l, n) { return n; }).filter(function (n) { return looks[n].cat === looks[i].cat; }); };
  function cakeBody() {
    var l = looks[viewing], note = pickSize ? sizeNote(pickSize) : l.serv ? 'Pictured: ' + l.serv + '.' : 'Choose about how many servings you need.';
    $('[data-cake-body]').innerHTML = '<figure><img src="' + esc(l.url) + '" alt="' + esc(l.title) + '">' + (l.sample ? '<figcaption>Sample Photo</figcaption>' : '') + '</figure><p class="bg-cat">' + esc(catName(l.cat)) + '</p><h2 id="bg-cake-t">' + esc(l.title) + '</h2>' +
      (sizeable(l) ? '<div class="bg-sizes" role="group" aria-label="Servings">' + SIZES.map(function (n) { return '<button type="button" data-size="' + n + '" aria-pressed="' + (n === pickSize) + '">' + n + (n === 75 ? '+' : '') + '</button>'; }).join('') + '</div><p class="bg-tier" role="status">' + esc(note) + '</p>' : '<p class="bg-tier">' + esc(l.serv) + '</p>') +
      '<button type="button" class="bg-btn bg-solid" data-add>' + (D.inspo ? 'Use as Inspiration' : 'Add to Request') + '</button>' + (similar(viewing).length > 1 ? '<button type="button" class="bg-select" data-swap>Swap Similar Look</button>' : '');
  }
  function seeCake(i, from) {
    viewing = i; var l = looks[i], n = state.look === i && state.servings || l.guests;
    pickSize = sizeable(l) && SIZES.indexOf(n) > -1 ? n : 0;
    cakeBody(); panel('.bg-cake-sheet', true, from);
  }
  function choose(i, size) {
    state.look = i; state.servings = size && size !== looks[i].guests ? size : 0;
    shut(true); paint(); if (suite) show(current); toast('Added to Your Request');
  }
  function seeCompare(from) {
    $('[data-compare-body]').innerHTML = comparing.map(function (i) {
      var l = looks[i];
      return '<div><img src="' + esc(l.url) + '" alt="' + esc(l.title) + '">' + (l.sample ? '<em>Sample Photo</em>' : '') + '<h3>' + esc(l.title) + '</h3><dl><dt>Occasion</dt><dd>' + esc(catName(l.cat)) + '</dd><dt>Servings</dt><dd>' + esc(String(l.serv || 'Ask Us').split(' · ')[0]) + '</dd><dt>Tier Shape</dt><dd>' + shape(l) + '</dd></dl><button type="button" class="bg-btn bg-solid" data-choose="' + i + '">Select This Look</button></div>';
    }).join('');
    panel('.bg-compare', true, from);
  }
  var toastTimer;
  function toast(text) { var t = $('.bg-toast'); if (!t) return; t.textContent = text; t.classList.add('bg-in'); clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.classList.remove('bg-in'); t.textContent = ''; }, 2600); }
  function filter(c) {
    state.cat = state.cat === c ? '' : c;
    all('.bg-masonry .bg-look').forEach(function (li) { li.hidden = !!state.cat && li.dataset.cat !== state.cat; });
    all('.bg-course').forEach(function (e) { e.hidden = !!state.cat && e.id !== 'bg-c-' + state.cat; });
    if ($('.bg-masonry')) $('.bg-masonry').classList.toggle('bg-filtered', !!state.cat);
    all('[data-jumpcat]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.jumpcat === state.cat)); });
    all('.bg-starter,.bg-filter').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.cat === state.cat)); });
    var t = $('[data-showing]'); if (t) t.textContent = state.cat ? 'Showing ' + catName(state.cat) : '';
    if ($('.bg-showing .bg-link')) $('.bg-showing .bg-link').hidden = !state.cat;
  }
  function chrome() {
    var routes = suite ? VIEWS.map(function (v) { return go_(v[0], v[1], 'bg-tab'); }).join('') :
      [['bg-top', 'Overview', true], ['bg-portfolio', 'Portfolio', looks.length], ['bg-flavors', 'Tasting', $('#bg-flavors')], ['bg-story', 'About', about.length]].filter(function (r) { return r[2]; }).map(function (r) { return '<a class="bg-tab" href="#' + r[0] + '">' + r[1] + '</a>'; }).join('') + (D.accepting ? '<button type="button" class="bg-tab" data-open>Request</button>' : '');
    var kinds = looks.length ? '<h2>Kinds of Cake</h2><div class="bg-kinds">' + [['', 'All']].concat(cats).map(function (c) { return '<button type="button" data-jumpcat="' + c[0] + '" aria-pressed="' + !c[0] + '">' + c[1] + '</button>'; }).join('') + '</div>' : '';
    document.body.insertAdjacentHTML('afterbegin', (D.ann ? '<p class="bg-ann bg-ann-m">' + esc(D.ann) + '</p>' : '') +
      '<div class="bg-top"><button type="button" class="bg-menu-btn" data-menu aria-expanded="false" aria-controls="bg-nav"><i aria-hidden="true"></i>Menu</button><a class="bg-word" href="#bg-top">' + esc(name) + '</a>' + (D.accepting ? '<button type="button" class="bg-count" data-review data-count>Request (0)</button>' : '<span></span>') + '</div>');
    document.body.insertAdjacentHTML('beforeend',
      (D.accepting ? '<div class="bg-booking-bar"><p data-summary>Pick a Cake</p><button type="button" class="bg-btn bg-solid" data-review>Review</button></div>' : '') +
      (D.accepting ? '<div class="bg-review" role="dialog" aria-modal="true" aria-labelledby="bg-review-t" hidden><div class="bg-drawer-top"><h2 id="bg-review-t">Your Booking</h2><button type="button" class="bg-select" data-shut>Close</button></div><dl data-sheet-rows></dl><button type="button" class="bg-btn bg-solid" data-continue>Continue to Request</button></div>' : '') +
      '<div class="bg-veil" hidden></div><div class="bg-toast" role="status"></div>' +
      '<aside class="bg-cake-sheet" role="dialog" aria-modal="true" aria-labelledby="bg-cake-t" hidden><div class="bg-drawer-top"><p>A Closer Look</p><button type="button" class="bg-select" data-shut>Close</button></div><div data-cake-body></div></aside>' +
      '<div class="bg-compare" role="dialog" aria-modal="true" aria-labelledby="bg-compare-t" hidden><div class="bg-drawer-top"><h2 id="bg-compare-t">Side by Side</h2><button type="button" class="bg-select" data-shut>Close</button></div><div data-compare-body></div></div>' +
      '<aside id="bg-nav" class="bg-drawer" role="dialog" aria-modal="true" aria-label="Menu" hidden><div class="bg-drawer-top"><p>' + esc(name) + '</p><button type="button" class="bg-select" data-shut>Close</button></div><nav aria-label="' + (suite ? 'Pages' : 'Sections') + '">' + routes + '</nav>' + (D.accepting ? availability() : '') + kinds + '</aside>');
    /* iPhone Safari only reports a tap on a plain block that has its own click handler */
    all('.bg-veil,.bg-shade,.bg-look .bg-pic').forEach(function (e) { e.onclick = function () {}; });
  }
  var back = null; // what opened the menu or the booking sheet
  function panel(sel, on, from) {
    var d = $(sel); if (!d || d.hidden !== on) return;
    if (on) { clearTimeout(toastTimer); var t = $('.bg-toast'); if (t) { t.classList.remove('bg-in'); t.textContent = ''; } back = from; d.hidden = false; d.offsetWidth; d.classList.add('bg-in'); } else { d.classList.remove('bg-in'); d.hidden = true; }
    $('.bg-veil').hidden = !on; if (sel === '.bg-drawer') { $('[data-menu]').setAttribute('aria-expanded', String(on)); document.body.classList.toggle('bg-menu-open', on); }
    document.documentElement.classList.toggle('bg-locked', on);
    Array.prototype.forEach.call(document.body.children, function (e) { if (e !== d && !e.classList.contains('bg-veil')) e.inert = on; });
    if (on) $('[data-shut]', d).focus();
  }
  function shut(refocus, only) {
    var was = false;
    (only || ['.bg-drawer', '.bg-review', '.bg-cake-sheet', '.bg-compare']).forEach(function (sel) { var d = $(sel); if (d && !d.hidden) { panel(sel, false); was = true; } });
    if (was && refocus && back && back.isConnected) back.focus();
    return was;
  }
  addEventListener('resize', function () { if (innerWidth >= 900) shut(false, ['.bg-drawer', '.bg-review']); });

  document.addEventListener('click', function (e) {
    var x;
    if ((x = e.target.closest('[data-menu]'))) { panel('.bg-drawer', true, x); return; }
    if ((x = e.target.closest('[data-review]'))) { panel('.bg-review', true, x); return; }
    if ((x = e.target.closest('[data-jump]'))) { jump(x.dataset.jump); return; }
    if (e.target.closest('[data-shut],.bg-veil')) { shut(true); return; }
    if (e.target.closest('[data-continue]')) { shut(); open(null); return; }
    if (e.target.closest('.bg-drawer [data-open],.bg-drawer a')) shut();
    if ((x = e.target.closest('[data-jumpcat]'))) {
      shut(); if (suite) show('portfolio', true, true);
      state.cat = ''; filter(x.dataset.jumpcat);
      if (!suite && $('#bg-portfolio')) $('#bg-portfolio').scrollIntoView();
      return;
    }
    if ((x = e.target.closest('[data-pair]'))) { var k = x.dataset.pair; draft[k] = draft[k] === x.dataset.name ? '' : x.dataset.name; paint(); return; }
    if (e.target.closest('[data-attach]')) { state.cake = draft.cake; state.filling = draft.filling; paint(); if (suite) show(current); toast(pairing() ? 'Pairing Added to Your Request' : 'Pairing Removed'); return; }
    if ((x = e.target.closest('[data-ask]'))) { state.faq = x.dataset.ask; paint(); open(x); return; }
    if ((x = e.target.closest('[data-size]'))) { var n = +x.dataset.size; pickSize = pickSize === n ? 0 : n; cakeBody(); $('[data-size="' + n + '"]').focus(); return; }
    if (e.target.closest('[data-swap]')) { var set = similar(viewing); viewing = set[(set.indexOf(viewing) + 1) % set.length]; var g = looks[viewing].guests; pickSize = SIZES.indexOf(g) > -1 ? g : 0; cakeBody(); $('[data-swap]').focus(); return; }
    if (e.target.closest('[data-add]')) { choose(viewing, pickSize); return; }
    if ((x = e.target.closest('[data-choose]'))) { document.body.classList.remove('bg-comparing'); comparing = []; choose(+x.dataset.choose, 0); return; }
    if (e.target.closest('[data-compare-mode]')) { if (!document.body.classList.toggle('bg-comparing')) comparing = []; paint(); return; }
    if ((x = e.target.closest('[data-compare-open]'))) { seeCompare(x); return; }
    if ((x = e.target.closest('[data-cmp]'))) {
      var i = +x.dataset.cmp, at = comparing.indexOf(i);
      if (at > -1) comparing.splice(at, 1); else { if (comparing.length > 1) comparing.shift(); comparing.push(i); }
      paint(); if (at < 0 && comparing.length === 2) seeCompare(x); return;
    }
    if ((x = e.target.closest('[data-fold]'))) { var off = document.body.classList.toggle('bg-folded'); x.textContent = off ? 'Show Panel' : 'Hide Panel'; x.setAttribute('aria-expanded', String(!off)); return; }
    if ((x = e.target.closest('[data-look]'))) { seeCake(+x.dataset.look, x); return; }
    if ((x = e.target.closest('.bg-look .bg-pic')) && D.accepting) { var btn = $('[data-look]', x.parentNode); seeCake(+btn.dataset.look, btn); return; }
    if ((x = e.target.closest('[data-day]'))) { state.date = state.date === x.dataset.day ? '' : x.dataset.day; paint(); if (suite) show(current); return; }
    if ((x = e.target.closest('a[data-go]'))) { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); show(x.dataset.go, true, true); return; }
    if ((x = e.target.closest('button[data-cat]'))) { filter(x.dataset.cat); return; }
    if ((x = e.target.closest('[data-open]'))) { open(x); return; }
    if (e.target.closest('[data-close],.bg-shade')) { close(); return; }
    if ((x = e.target.closest('a[href^="#bg-"]'))) { var id = x.getAttribute('href'), at = $(id); if (at) { e.preventDefault(); if (id === '#bg-top') scrollTo(0, 0); else at.scrollIntoView({ behavior: still ? 'auto' : 'smooth' }); } }
  });
  document.addEventListener('keydown', function (e) { if (e.key !== 'Escape') return; if (!shut(true)) close(); });
  addEventListener('message', function (e) { var f = $('#bg-form'); if (f && e.source === f.contentWindow && e.data && e.data.type === 'dcb-form-height' && e.data.h > 0) f.style.height = e.data.h + 'px'; });
  if (suite) {
    var start = fromUrl();
    document.body.innerHTML = pages(); chrome();
    show(start); paint();
    addEventListener('popstate', function () { var k = fromUrl(); paint(); show(k); scrollTo(0, 0); });
  } else {
    recall();
    document.body.innerHTML = tasting ? tastingRoom() : conservatory(); chrome();
    paint();
    document.title = name + ' · Custom Cakes';
  }
})();
