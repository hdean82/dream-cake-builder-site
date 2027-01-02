/* Sugarbow Bakery layouts: Boutique Home (home), Menu Card (menu) and Patisserie Pages (pages).
   No prices, no phone, no finish picker, no theme switcher, no made-up reviews or questions for a real baker. */
(function () {
  'use strict';
  var D = window.DCB_SUGARBOW;
  /* A baker's site shows the layout they saved. ?sv= works on the Test Client preview only. */
  var here = new URL(location.href);
  var layout = (D.preview && here.searchParams.get('sv')) || D.edition;
  if (layout !== 'menu' && layout !== 'pages') layout = 'home';
  var suite = layout === 'pages';
  var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var all = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var slug = function (t) { return String(t).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); };
  var iso = function (d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  var day = function (n) { var d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + n); return d; };
  var part = function (v, o) { return new Date(v + 'T12:00').toLocaleDateString('en-US', o); };
  var say = function (v) { return part(v, { weekday: 'short', month: 'short', day: 'numeric' }); };
  var name = D.name, shortName = String(name).replace(/\.$/, ''), first = String(D.baker || '').split(' ')[0];
  var lead = D.minDays > 7 ? D.minDays : 7;
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Cakes ---------- */
  var CATS = [['birthdays', 'Birthdays', /birthday|anniversar|milestone|graduat|retire/i], ['weddings', 'Weddings', /wedding|bridal|engage|vow/i], ['showers', 'Showers', /shower|baby|brunch|tea/i], ['treats', 'Little Treats', /cupcake|cake ?pop|cookie|treat|mini|slice|tasting/i]];
  var ST = '/assets/sugarbow/stock/';
  var s = function (f, cat, title, serv, guests) { return { url: ST + f + '.webp', cat: cat, title: title, serv: serv, guests: guests, sample: true }; };
  /* Soft patisserie and wedding pictures only (no bright sprinkles). */
  var BG = '/assets/botanical/stock/';
  var SAMPLES = [
    s('cherry', 'birthdays', 'Cherry Bow Cake', 'About 24 Servings', 24),
    s('rosettes', 'weddings', 'Blush Rosette Tiers', 'About 75 Servings', 75),
    Object.assign(s('cupcakes', 'treats', 'Pressed Flower Cupcakes', 'By the Dozen', 0), { url: BG + 'cupcakes.webp' }),
    s('ribbon', 'showers', 'Blush Ribbon Cake', 'About 24 Servings', 24),
    s('cherry-tiers', 'birthdays', 'Cherry Vintage Tiers', 'About 36 Servings', 36),
    s('ivory', 'weddings', 'Ivory Garden Tiers', 'About 50 Servings', 50),
    s('pansy', 'showers', 'Pressed Pansy Cake', 'About 24 Servings', 24),
    Object.assign(s('pansy', 'treats', 'Little Garden Cakes', 'Small Cakes', 0), { url: BG + 'minis.webp' })
  ];
  var real = (D.gallery || []).map(function (g) {
    var hit = CATS.filter(function (c) { return c[2].test((g.tag || '') + ' ' + (g.title || '')); })[0];
    var tag = String(g.tag || '').trim();
    return { url: g.url, tag: tag.length <= 30 && !/^(other|misc.*|uncategori[sz]ed)$/i.test(tag) ? tag : '', cat: hit ? hit[0] : 'more', title: g.title || 'A Cake by ' + shortName, serv: '', guests: 0 };
  });
  var looks = real.length ? real : D.noGallery ? [] : SAMPLES;
  var sampled = looks.length && looks[0].sample;
  var cats = CATS.concat([['more', 'More Cakes']]).filter(function (c) { return looks.some(function (l) { return l.cat === c[0]; }); });
  var hero = D.hero ? { url: D.hero } : looks[0];

  /* ---------- Servings ----------
     Cake sizes must read the same here as on the order form: same chart, same rule and the baker's own size list.
     SVC and fits() copy SVC and szPlans in request.html; change them together. */
  var SVC={r:{p:{4:6,5:8,6:12,7:14,8:20,9:24,10:28,11:34,12:40,13:48,14:63,16:77,18:100},w:{4:8,5:10,6:12,7:16,8:24,9:32,10:38,11:42,12:56,13:64,14:78,16:100,18:127}},s:{p:{4:6,5:9,6:12,7:16,8:20,9:24,10:30,11:36,12:48,13:56,14:63,16:80,18:108},w:{4:8,5:12,6:18,7:24,8:32,9:40,10:50,11:60,12:72,13:84,14:98,16:128,18:162}}};
  var SIZES = [24, 36, 50, 75], sizeForm = null;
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
  var servings = function (n) { return 'About ' + n + (n === 75 ? '+' : '') + ' Servings'; };
  function tierNote(n) {
    if (!n) return 'Choose about how many servings you need.';
    var p = sizeForm && sizeForm.servHelp !== false ? fits(n, 'p') : '', w = p ? fits(n, 'w') : '';
    return servings(n) + '. ' + (p ? 'Most events: ' + p + '. ' + (w ? 'Wedding: ' + w + '. ' : '') : '') + 'Your quote confirms the tiers.';
  }

  /* ---------- Picks (they survive a refresh and a page switch) ---------- */
  var shop = new URL(D.reqUrl, location.href).searchParams.get('shop') || slug(name);
  var storeKey = 'sbState:' + shop;
  var PARAMS = ['cake', 'date', 'flavor', 'filling', 'serves', 'mood', 'vibe'];
  var state = { look: -1, date: '', cake: '', filling: '', servings: 0, cat: '', mood: '', vibe: '' };
  var isFull = function (v) { return (D.full || []).indexOf(v) > -1; };
  function openDays(n) {
    var out = [];
    for (var i = lead; out.length < n && i < lead + 150; i++) { var v = iso(day(i)); if ((D.closed || []).indexOf(v) < 0) out.push(v); }
    return out;
  }
  var days = openDays(8);
  var hours = String(D.hours || '').replace(/^pickup\s+/i, '');
  var pickupWindow = (function () {
    var names = [], order = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    openDays(14).forEach(function (v) { var n = part(v, { weekday: 'short' }); if (names.indexOf(n) < 0) names.push(n); });
    names.sort(function (a, b) { return order.indexOf(a) - order.indexOf(b); });
    var t = /(\d{1,2}(?::\d\d)?\s*[AP]M)\s*(?:to|-|–)\s*(\d{1,2}(?::\d\d)?\s*[AP]M)/i.exec(hours);
    return [names.length && names.length < 7 ? names.join(', ') : '', t ? t[1] + ' to ' + t[2] : ''].filter(Boolean).join(' · ');
  })();
  var flavorGroups = (D.flav || []).filter(function (x) { return x.u !== 'dozen' && x.items && x.items.length && !/frost|cover|finish/i.test(x.t); });
  var kindOf = function (g) { return /fill/i.test(g.t) ? 'filling' : 'cake'; };
  function picksToUrl(u) {
    var l = looks[state.look], v = [l ? slug(l.title) : '', state.date, state.cake, state.filling, state.servings || '', state.mood, state.vibe];
    PARAMS.forEach(function (k, i) { if (v[i]) u.searchParams.set(k, v[i]); else u.searchParams.delete(k); });
    return u;
  }
  function remember() {
    var u = picksToUrl(new URL(location.href)), v = PARAMS.map(function (k) { return u.searchParams.get(k) || ''; });
    try { sessionStorage.setItem(storeKey, JSON.stringify(v)); } catch (e) {}
    history.replaceState(history.state, '', u.href);
  }
  function recall() {
    var p = new URL(location.href).searchParams, v = PARAMS.map(function (k) { return p.get(k) || ''; });
    if (!v.join('')) { try { var m = JSON.parse(sessionStorage.getItem(storeKey)); if (Array.isArray(m)) v = m; } catch (e) {} }
    var known = function (x, kind) { return flavorGroups.some(function (g) { return kindOf(g) === kind && g.items.indexOf(x) > -1; }) ? x : ''; };
    state.look = -1; looks.forEach(function (l, i) { if (v[0] && state.look < 0 && slug(l.title) === v[0]) state.look = i; });
    state.date = days.indexOf(v[1]) > -1 ? v[1] : '';
    state.cake = known(v[2], 'cake'); state.filling = known(v[3], 'filling');
    state.servings = SIZES.indexOf(+v[4]) > -1 ? +v[4] : 0;
    state.mood = /^(ribbon|cherry)-(single|multi)$/.test(v[5] || '') ? v[5] : '';
    state.vibe = /^(wedding|birthday|shower)$/.test(v[6] || '') ? v[6] : '';
  }

  /* ---------- Shared parts ---------- */
  var bow = '<svg class="sb-bow" viewBox="0 0 48 36" aria-hidden="true"><path d="M22 16C14 4 4 2 4 12s10 12 18 4zm4 0c8-12 18-14 18-4s-10 12-18 4z" fill="#F7D6E0" stroke="#E63B7A" stroke-width="2.4" stroke-linejoin="round"/><path d="M22 19l-6 14m10-14l6 14" stroke="#E63B7A" stroke-width="2.4" stroke-linecap="round" fill="none"/><circle cx="24" cy="16" r="4.5" fill="#E63B7A"/></svg>';
  var brand = '<a class="sb-brand" href="#sb-top">' + (D.logo ? '<img class="sb-logo" alt="" src="' + esc(D.logo) + '">' : bow) + '<span class="sb-brand-words"><b class="sb-brand-name">' + esc(name) + '</b>' + (D.baker ? '<i class="sb-brand-by">Baked by ' + esc(D.baker) + '</i>' : '') + '</span></a>';
  var photo = function (l, cls, lazy, cap) {
    return '<figure class="sb-photo ' + (cls || '') + '"><img class="sb-img" src="' + esc(l.url) + '" alt="' + esc(l.title || 'A cake by ' + shortName) + '"' + (lazy ? ' loading="lazy"' : '') + '>' + (cap && l.sample ? '<figcaption class="sb-sample">Sample Photo</figcaption>' : '') + '</figure>';
  };
  var catName = function (l) { return l.tag || (CATS.concat([['more', 'More Cakes']]).filter(function (c) { return c[0] === l.cat; })[0] || [])[1] || ''; };
  /* A lookbook card: photo, title, kind. The whole card opens the bigger view. */
  var card = function (l) {
    var i = looks.indexOf(l);
    return '<li class="sb-card" data-cat="' + l.cat + '"><button type="button" class="sb-open" data-open="' + i + '" aria-haspopup="dialog"><span class="sb-shot"><img class="sb-img" src="' + esc(l.url) + '" alt="' + esc(l.title) + '"' + (i > 3 ? ' loading="lazy"' : '') + '></span><span class="sb-card-title">' + esc(l.title) + '</span><span class="sb-card-cat">' + esc(catName(l)) + '</span></button></li>';
  };
  var sampleNote = sampled ? '<p class="sb-capbar">Sample Photos: ideas, not cakes made by ' + esc(shortName) + '.</p>' : '';
  var grid = function (list, cls) { return '<ul class="sb-grid ' + (cls || '') + '">' + list.map(card).join('') + '</ul>'; };

  /* ---------- Bow and Tier preview: two quick taps, one note and one picture ---------- */
  var NOTES = { 'ribbon-single': 'A satin bow around one tier. Sweet and simple.', 'cherry-single': 'A bow with glossy cherries on top of one tier.', 'ribbon-multi': 'A ribbon on each tier, for a bigger table.', 'cherry-multi': 'Cherries and ribbon across two or more tiers.' };
  /* Sample pictures: the second word says what differs from the idea, so nothing is passed off. */
  var MOODS = { 'ribbon-single': ['ribbon', ''], 'cherry-single': ['cherry', ''], 'ribbon-multi': ['berry', 'Yours comes without the berries'], 'cherry-multi': ['cherry-tiers', ''] };
  var moodPhoto = function (k) {
    if (sampled) return { url: ST + MOODS[k][0] + '.webp', sample: true, title: NOTES[k], differs: MOODS[k][1] };
    var want = [k.indexOf('cherry') === 0 ? /cherr/i : /ribbon|bow/i, /multi/.test(k) ? /tier|wedding/i : null];
    var hit = looks.filter(function (l) { return want[0].test(l.title) && (!want[1] || want[1].test(l.title + ' ' + l.cat)); })[0] || looks.filter(function (l) { return want[0].test(l.title); })[0];
    return hit || hero;
  };
  var moodRow = function (part_, list) { return '<div class="sb-toggle" role="group" aria-label="' + (part_ ? 'Tiers' : 'Detail') + '">' + list.map(function (o) { return '<button type="button" class="sb-mood" data-mood="' + part_ + '" data-val="' + o[0] + '" aria-pressed="false">' + o[1] + '</button>'; }).join('') + '</div>'; };
  var preview = function () {
    if (!D.accepting || !moodPhoto('ribbon-single')) return '';
    return sec('sb-mood', 'Bow and Tier Preview', '<div class="sb-moodcard"><figure class="sb-photo sb-moodshot"><img class="sb-img" data-mood-img alt="" loading="lazy"><figcaption class="sb-sample" data-mood-cap></figcaption></figure><div class="sb-moodwords">' +
      moodRow(0, [['ribbon', 'Classic Ribbon'], ['cherry', 'Cherry Detail']]) + moodRow(1, [['single', 'Single Tier'], ['multi', 'Multi-Tier']]) + '<p class="sb-moodnote" role="status" data-mood-note></p><button type="button" class="sb-cmp" data-unmood hidden>Remove This Idea</button></div></div>');
  };
  var sec = function (id, title, html, cls) { return '<section id="' + id + '" class="sb-sec ' + (cls || '') + '">' + (title ? '<h2 class="sb-h2">' + title + '</h2>' : '') + html + '</section>'; };
  var SWATCH = [[/choc|ganache|cocoa|mocha/i, '#6B4132'], [/lemon|banana|funfetti|confetti/i, '#F6DA6B'], [/straw|raspb|cherry|berry|red velvet|pink/i, '#E66A8A'], [/caramel|butterscotch|coffee|spice|maple/i, '#C98A45'], [/pistach|matcha|mint|lime/i, '#B9CF93'], [/blue|lavender|ube/i, '#A993C9'], [/orange|carrot|peach|apricot|mango/i, '#F0A150'], [/cream|vanilla|coconut|almond|white/i, '#F6E7C6']];
  var swatch = function (t) { var hit = SWATCH.filter(function (x) { return x[0].test(t); })[0]; return hit ? hit[1] : '#F7D6E0'; };
  var VIBES = { wedding: [[/vanilla|almond|white/i, /raspb|straw/i], [/lemon/i, /lemon/i], [/almond|vanilla/i, /cream/i]], birthday: [[/funfetti|confetti|vanilla/i, /vanilla|butter|cream/i], [/choc/i, /ganache|choc|caramel/i]], shower: [[/straw/i, /cream|vanilla/i], [/lemon/i, /raspb|berry|straw/i], [/vanilla/i, /lemon|raspb/i]] };
  var listOf = function (kind) { return flavorGroups.filter(function (g) { return kindOf(g) === kind; }).reduce(function (a, g) { return a.concat(g.items); }, []); };
  var pairsFor = function (v) {
    var out = [], seen_ = {};
    (VIBES[v] || []).forEach(function (p) {
      var c = listOf('cake').filter(function (x) { return p[0].test(x); })[0], f = listOf('filling').filter(function (x) { return p[1].test(x); })[0];
      if (c && f && !seen_[c + f] && out.length < 2) { seen_[c + f] = 1; out.push([c, f]); }
    });
    return out;
  };
  var vibes = function () {
    var have = ['wedding', 'birthday', 'shower'].filter(function (v) { return pairsFor(v).length; });
    if (!have.length || !D.accepting) return '';
    return '<div class="sb-vibes" role="group" aria-label="Pairs by Occasion">' + have.map(function (v) { return '<button type="button" class="sb-vibe" data-vibe="' + v + '" aria-pressed="false">' + v.charAt(0).toUpperCase() + v.slice(1) + '</button>'; }).join('') + '</div><div class="sb-pairs" data-pairs></div>';
  };
  var flavors = function () {
    return note('flavors') + vibes() + flavorGroups.map(function (g) {
      var k = kindOf(g);
      return '<div class="sb-flavgroup"><h3 class="sb-h3">' + (k === 'filling' ? 'Fillings' : 'Cake Flavors') + '</h3><div class="sb-swatches">' + g.items.map(function (f) {
        return '<button type="button" class="sb-swatch" data-pair="' + k + '" data-name="' + esc(f) + '" aria-pressed="false"' + (D.accepting ? '' : ' disabled') + '><span class="sb-dot" style="background:' + swatch(f) + '"></span><span class="sb-swatch-name">' + esc(f) + '</span></button>';
      }).join('') + '</div></div>';
    }).join('');
  };
  var sizeRow = function () { return D.accepting ? '<div class="sb-sizes" role="group" aria-label="Servings">' + SIZES.map(function (n) { return '<button type="button" class="sb-size" data-size="' + n + '" aria-pressed="false">' + n + (n === 75 ? '+' : '') + '</button>'; }).join('') + '</div><p class="sb-tier" role="status" data-tier></p>' : ''; };
  /* The baker's optional lines (Your Website > Notes for Customers). Blank ones draw nothing. */
  var note = function (k) { return window.DCBNote ? window.DCBNote(D, 'sb', k) : ''; };
  var rush = function () { var s = window.DCBSoon && window.DCBSoon(lead); return s && s.ask ? '<p class="sb-note sb-note-rush">' + s.html + '</p>' : ''; };
  var dayRow = function () {
    if (!D.accepting) return '<p class="sb-closed">' + esc(shortName) + ' is not taking new requests right now.</p>';
    if (!days.length) return '';
    return '<p class="sb-window">' + esc([pickupWindow, 'Order at Least ' + lead + ' Days Ahead'].filter(Boolean).join(' · ')) + '</p><div class="sb-days">' + days.map(function (v) {
      return '<button type="button" class="sb-day" data-day="' + v + '" aria-pressed="false"><b class="sb-day-date">' + part(v, { month: 'short', day: 'numeric' }) + '</b><span class="sb-day-note">' + part(v, { weekday: 'short' }) + ' · ' + (isFull(v) ? 'Waitlist' : 'Open') + '</span></button>';
    }).join('') + '</div>' + rush() + note('area') + note('delivery');
  };
  var about = String(D.about || '').split(/\n\s*\n/).filter(Boolean).slice(0, 3);
  var story = function () {
    if (!about.length) return '';
    var img = D.aboutImg ? { url: D.aboutImg, title: D.baker || name } : D.persona ? { url: ST + 'margot.webp', title: 'Margot Ellis, sample baker', sample: true } : null;
    return sec('sb-story', first ? 'Meet ' + esc(first) : 'About Us', '<div class="sb-story-row">' + (img ? photo(img, 'sb-story-photo', true, true) : '') + '<div class="sb-story-words">' + about.map(function (p) { return '<p class="sb-p">' + esc(p) + '</p>'; }).join('') + (D.baker ? '<p class="sb-sign">' + esc(D.baker) + '</p>' : '') + '</div></div>');
  };
  var quotes = function () {
    var r = (D.reviews || []).filter(function (x) { return x.body; }).slice(0, 3);
    return r.length ? sec('sb-quotes', 'Sweet Words', '<div class="sb-quotes">' + r.map(function (x) { return '<blockquote class="sb-quote"><p class="sb-p">' + esc(x.body) + '</p><footer class="sb-by">' + esc(x.name) + (x.cake ? ' · ' + esc(x.cake) : '') + '</footer></blockquote>'; }).join('') + '</div>', 'sb-band') : '';
  };
  var faq = function () {
    var f = D.faq || [];
    return f.length ? sec('sb-questions', 'Questions', f.map(function (x) { return '<details class="sb-faq"><summary class="sb-faq-q">' + esc(x.q) + '</summary><p class="sb-p">' + esc(x.a) + '</p></details>'; }).join('')) : '';
  };
  var footer = function () {
    var l = [];
    if (D.policies) l.push('<a class="sb-foot-link" href="' + esc(D.policies) + '">Policies</a>');
    (D.social || []).forEach(function (x) { l.push('<a class="sb-foot-link" href="' + esc(x[1]) + '" target="_blank" rel="noopener">' + esc(x[0]) + '</a>'); });
    if (D.email) l.push('<a class="sb-foot-link" href="mailto:' + esc(D.email) + '">Email Us</a>');
    var facts = [D.place || D.area, hours ? 'Pickup ' + hours : '', D.delivery ? 'Delivery Quoted Separately' : ''].filter(Boolean);
    return '<footer class="sb-foot"><p class="sb-foot-name">' + esc(name) + '</p>' + (facts.length ? '<p class="sb-foot-facts">' + facts.map(function (f) { return '<span class="sb-foot-fact">' + esc(f) + '</span>'; }).join('') + '</p>' : '') + (l.length ? '<p class="sb-foot-links">' + l.join('') + '</p>' : '') +
      '' + (flavorGroups.length ? '' : note('flavors')) + (D.accepting && days.length ? '' : note('area') + note('delivery')) + note('reply') + '<p class="sb-fine">© ' + new Date().getFullYear() + ' ' + esc(name) + '</p>' + (D.persona ? '<p class="sb-fine">Design preview. ' + esc(name) + ' is a sample bakery.</p>' : '') + (D.brand ? '<p class="sb-fine"><a class="sb-foot-link" href="https://www.dreamcakebuilder.com" rel="noopener">Sprinkled With Love by Dream Cake Builder</a></p>' : '') + '</footer>';
  };
  var ann = D.ann ? '<p class="sb-ann">' + esc(D.ann) + '</p>' : '';
  var ribbon = '<div class="sb-ribbon" aria-hidden="true"></div>';
  var words = function (btn) { return '<div class="sb-hero-words">' + (D.kicker ? '<p class="sb-kicker">' + esc(D.kicker) + '</p>' : '') + '<h1 class="sb-h1" tabindex="-1">' + esc(D.tagline) + '</h1>' + (D.intro ? '<p class="sb-p">' + esc(D.intro) + '</p>' : '') + note('start') + btn + '</div>'; };
  var replyNote = '<p class="sb-reply">' + (D.delivery ? 'Delivery is quoted separately. ' : '') + esc(first || shortName) + ' replies to the email you put on your request.</p>' + (window.DCBNote ? window.DCBNote(D, 'sb', 'reply') : '');
  var summary = '<div class="sb-summary" data-summary-card></div>';
  var formBox = '<div class="sb-formwrap" data-form><a class="sb-btn sb-wide" data-form-go href="' + esc(D.reqUrl) + '">Continue to Your Request</a></div>';

  var heroBlock = function (cta) { var at = looks.indexOf(hero), shot = hero ? photo(hero, 'sb-frame', false, true) : ''; return words(cta) + (at > -1 ? '<button type="button" class="sb-open sb-heroopen" data-open="' + at + '" aria-haspopup="dialog" aria-label="View ' + esc(hero.title) + '">' + shot + '</button>' : shot); };
  var startBtn = D.accepting ? '<button type="button" class="sb-btn" data-book>Start Your Request</button>' : '';

  /* ---------- A: Boutique Home ---------- */
  function home() {
    return ann + ribbon + '<header id="sb-top" class="sb-head">' + brand + '</header><main class="sb-main">' +
      '<section class="sb-hero">' + heroBlock(startBtn + (looks.length ? '<button type="button" class="sb-textlink" data-scroll="sb-cakes">See the Cakes</button>' : '')) + '</section>' +
      (looks.length ? sec('sb-featured', 'Featured Treats', grid(looks.slice(0, 4), 'sb-featuredgrid') + sampleNote) : '') + quotes() + preview() +
      (looks.length > 4 ? sec('sb-cakes', 'From the Cake Case', grid(looks.slice(4)) + sampleNote) : '<span id="sb-cakes"></span>') +
      story() + faq() +
      sec('sb-book', 'Your Booking Sheet', summary + (flavorGroups.length ? flavors() : '') + (D.accepting ? '<h3 class="sb-h3">Servings</h3>' + sizeRow() : '') + '<h3 class="sb-h3">Pickup Day</h3>' + dayRow() + (D.accepting ? replyNote + formBox : ''), 'sb-sheet') +
      '</main>' + footer();
  }
  /* ---------- B: Menu Card ---------- */
  function menu() {
    var step = function (t, html) { return '<section class="sb-course"><h2 class="sb-h2">' + t + '</h2>' + html + '</section>'; };
    return ann + '<header id="sb-top" class="sb-head">' + brand + '</header><main class="sb-main"><div class="sb-menucard">' + words('') +
      (looks.length ? '<section id="sb-cakes" class="sb-course"><h2 class="sb-h2">The Cakes</h2>' + grid(looks) + sampleNote + '</section>' : '') +
      preview() +
      (flavorGroups.length ? step('Flavors', flavors()) : '') +
      (D.accepting ? step('How Many to Serve', sizeRow()) : '') + step('Pickup Day', dayRow()) +
      (D.accepting ? '<section id="sb-book" class="sb-course"><h2 class="sb-h2">Your Request</h2>' + summary + replyNote + formBox + '</section>' : '') +
      '</div>' + quotes() + story() + faq() + '</main>' + footer();
  }
  /* ---------- C: Patisserie Pages ---------- */
  var VIEWS = [['home', 'Home'], ['cakes', 'Cakes'], ['flavors', 'Flavors'], ['story', 'Story'], ['request', 'Request']].filter(function (v) { return v[0] === 'cakes' ? looks.length : v[0] !== 'request' || D.accepting; });
  var has = function (k) { return VIEWS.some(function (v) { return v[0] === k; }); };
  function viewUrl(k) {
    var u = picksToUrl(new URL(location.href));
    if (k === 'home') u.searchParams.delete('view'); else u.searchParams.set('view', k);
    u.hash = '';
    return u.pathname + u.search;
  }
  var go = function (k, label, cls) { return has(k) ? '<a class="' + cls + '" href="' + esc(viewUrl(k)) + '" data-go="' + k + '">' + label + '</a>' : ''; };
  var view = function (k, html) { return '<section class="sb-view" data-view="' + k + '" hidden>' + html + '</section>'; };
  var pageHead = function (t, lede) { return '<div class="sb-pagehead"><h1 class="sb-h1" tabindex="-1">' + t + '</h1>' + (lede ? '<p class="sb-p">' + lede + '</p>' : '') + '</div>'; };
  function pages() {
    var filters = '<div class="sb-filters" role="group" aria-label="Kinds of Cake">' + [['', 'All']].concat(cats).map(function (c) { return '<button type="button" class="sb-filter" data-filter="' + c[0] + '" aria-pressed="' + !c[0] + '">' + c[1] + '</button>'; }).join('') + '</div>';
    return ann + ribbon + '<header id="sb-top" class="sb-head sb-head-pages">' + brand + '<nav class="sb-nav" aria-label="Pages">' + VIEWS.map(function (v) { return go(v[0], v[1], 'sb-tab'); }).join('') + '</nav></header><main class="sb-main">' +
      view('home', '<div class="sb-hero">' + heroBlock(go('request', 'Start Your Request', 'sb-btn') + go('cakes', 'See the Cakes', 'sb-textlink')) + '</div>' + (looks.length ? sec('sb-featured', 'Featured Treats', grid(looks.slice(0, 4), 'sb-featuredgrid') + sampleNote) : '') + preview()) +
      (has('cakes') ? view('cakes', pageHead('Our Cakes', 'Tap a photo to see it bigger.') + filters + grid(looks) + sampleNote) : '') +
      view('flavors', pageHead('Flavors', flavorGroups.length ? 'Tap a cake flavor and a filling.' : 'Ask about flavors in your request.') + flavors() + (D.accepting ? '<h2 class="sb-h2">How Many to Serve</h2>' + sizeRow() + go('request', 'Continue to Request', 'sb-btn sb-wide') : '')) +
      view('story', (about.length ? story() : pageHead('Our Story')) + quotes() + faq()) +
      (has('request') ? view('request', pageHead('Your Request') + summary + '<div class="sb-changes">' + go('cakes', 'Change Cake', 'sb-pick') + go('flavors', 'Change Flavors', 'sb-pick') + '</div><h2 class="sb-h2">Pickup Window</h2>' + dayRow() + replyNote + formBox) : '') +
      '</main>' + footer();
  }

  /* ---------- The request ---------- */
  var seen = false;
  function formUrl() {
    var u = new URL(D.reqUrl, location.href), l = looks[state.look], want = '';
    u.searchParams.set('embed', '1');
    if (l) { want = 'something like "' + l.title + '"'; }
    if (state.cake || state.filling) want += (want ? ', with ' : 'a cake with ') + [state.cake && state.cake + ' cake', state.filling && state.filling + ' filling'].filter(Boolean).join(' and ');
    if (state.mood) want += (want ? '. ' : '') + 'Idea: ' + moodWords(state.mood);
    var n = state.servings || (l && l.guests);
    if (n) u.searchParams.set('guests', String(n));
    if (want) u.searchParams.set('slice', want.slice(0, 400));
    if (state.date) u.searchParams.set('date', state.date);
    return u.href;
  }
  var current = 'home', sheetInView = false;
  var moodWords = function (k) { var p = k.split('-'); return (p[0] === 'cherry' ? 'cherry detail' : 'classic ribbon') + ', ' + (p[1] === 'multi' ? 'multi-tier' : 'single tier'); };
  var cap1 = function (t) { return t.charAt(0).toUpperCase() + t.slice(1); };
  var FIT = { birthdays: 'Birthdays and anniversaries', weddings: 'Weddings and engagements', showers: 'Showers and brunch', treats: 'Party tables and favors', more: 'Ask about your event' };
  function frame() {
    var box = $('[data-form]'); if (!box || !D.accepting || !(suite ? current === 'request' : seen)) return;
    var u = formUrl(), f = $('#sb-form');
    if (f && f.getAttribute('src') === u) return;
    var tall = f ? f.style.height : '';
    if (f) f.remove();
    f = document.createElement('iframe'); f.id = 'sb-form'; f.className = 'sb-form'; f.title = 'Cake request form for ' + name; if (tall) f.style.height = tall; f.src = u; box.appendChild(f);
    /* The Continue button waits under the sheet until the form, with its own Next button, is on the page. */
    var on = box.querySelector('[data-form-go]'); if (on) { on.href = u.replace(/([?&])embed=1&?/, '$1').replace(/[?&]$/, ''); f.addEventListener('load', function () { on.remove(); }, { once: true }); }
  }
  function paint() {
    var l = looks[state.look], n = state.servings || (l && l.guests) || 0;
    all('[data-day]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.day === state.date)); });
    var mk = state.mood || 'ribbon-single';
    all('[data-mood]').forEach(function (b) { b.setAttribute('aria-pressed', String(state.mood.split('-')[+b.dataset.mood] === b.dataset.val)); });
    var shot = $('[data-mood-img]');
    if (shot) {
      var m = moodPhoto(mk);
      if (shot.getAttribute('src') !== m.url) shot.setAttribute('src', m.url);
      shot.alt = m.title || 'A cake by ' + shortName;
      $('[data-mood-cap]').textContent = m.sample ? 'Sample Photo' + (m.differs ? ' · ' + m.differs : '') : 'From the Gallery, for Ideas';
      $('[data-unmood]').hidden = !state.mood;
      $('[data-mood-note]').textContent = state.mood ? NOTES[mk] + ' Added to your request. Your quote confirms the design.' : 'Tap a detail and a size to add your idea.';
    }
    all('[data-vibe]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.vibe === state.vibe)); });
    var pairs = pairsFor(state.vibe);
    all('[data-pairs]').forEach(function (e) {
      e.innerHTML = pairs.map(function (p) { var on = state.cake === p[0] && state.filling === p[1]; return '<button type="button" class="sb-combo" data-cake="' + esc(p[0]) + '" data-fill="' + esc(p[1]) + '" aria-pressed="' + on + '">' + esc(p[0] + ' + ' + p[1]) + '</button>'; }).join('');
    });
    all('[data-pair]').forEach(function (b) { b.classList.toggle('sb-match', pairs.some(function (p) { return p[b.dataset.pair === 'cake' ? 0 : 1] === b.dataset.name; })); });
    all('[data-pair]').forEach(function (b) { b.setAttribute('aria-pressed', String(state[b.dataset.pair] === b.dataset.name)); });
    all('[data-size]').forEach(function (b) { b.setAttribute('aria-pressed', String(+b.dataset.size === n)); });
    all('[data-tier]').forEach(function (p) { p.textContent = l && l.serv === 'By the Dozen' && !state.servings ? l.title + ' come by the dozen.' : tierNote(n); });
    var pair = [state.cake, state.filling].filter(Boolean).join(' + ');
    var rows = [['Cake', l ? l.title : 'Not chosen yet'], ['Servings', n ? servings(n) : 'Not chosen yet'], ['Tiers', n && sizeForm && sizeForm.servHelp !== false ? fits(n, 'p') : ''], ['Pairing', pair || 'Not chosen yet'], ['Idea', state.mood ? cap1(moodWords(state.mood)) : ''], ['Pickup Day', state.date ? say(state.date) + (isFull(state.date) ? ' (Waitlist)' : '') : 'Not chosen yet']];
    all('[data-summary-card]').forEach(function (e) {
      e.innerHTML = (l ? photo(l, 'sb-summary-photo') : '') + '<dl class="sb-rows">' + rows.filter(function (r) { return r[1]; }).map(function (r) { return '<div class="sb-row"><dt class="sb-dt">' + r[0] + '</dt><dd class="sb-dd">' + esc(r[1]) + '</dd></div>'; }).join('') + '</dl>';
    });
    dock(l, pair);
    remember();
    frame();
  }
  /* One slim chip with what has been picked; it jumps straight to the request. */
  function dock(l, pair) {
    var chip = $('.sb-chip'), box = $('.sb-dock'); if (!box) return;
    var what = l ? l.title : pair || (state.mood ? cap1(moodWords(state.mood)) : '') || (state.servings ? 'Your Cake' : '');
    var n = state.servings || (l && l.guests), hide = suite && current === 'request' || sheetInView;
    if (chip) { chip.hidden = !what || hide; $('.sb-chip-text').textContent = what + (n ? ' · ' + n + (n === 75 ? '+' : '') + ' servings' : ''); }
    box.hidden = !chip || chip.hidden;
    document.body.classList.toggle('sb-docked', !box.hidden);
  }
  /* ---------- The bigger view: one cake at a time, with Previous and Next ---------- */
  var boxFrom = null, at = 0, list = [];
  function fill() {
    var l = looks[list[at]], img = $('.sb-big');
    img.src = l.url; img.alt = l.title;
    $('.sb-boxtitle').textContent = l.title;
    $('.sb-boxcat').textContent = catName(l);
    $('.sb-boxsample').hidden = !l.sample;
    $('.sb-count').textContent = (at + 1) + ' of ' + list.length;
    $('.sb-turn').hidden = list.length < 2;
  }
  function turn(by) { at = (at + by + list.length) % list.length; fill(); }
  function openBox(i, from) {
    var only = suite && current === 'cakes' ? state.cat : '';
    list = looks.map(function (l, k) { return k; }).filter(function (k) { return !only || looks[k].cat === only; });
    at = Math.max(0, list.indexOf(i)); boxFrom = from;
    fill(); $('.sb-box').hidden = false; document.body.classList.add('sb-locked'); $('.sb-close').focus();
  }
  /* A tap beside the photo closes it: the page around the column on computers, the empty space around the picture on phones. */
  function outside(e) {
    var t = e.target; if (t.classList.contains('sb-box') || t.classList.contains('sb-stage')) return true;
    /* the empty page around the words and buttons closes it too, but not a near miss on a button */
    if (t.classList.contains('sb-boxin') || t.classList.contains('sb-boxhead')) return !all('.sb-box button').some(function (b) { var q = b.getBoundingClientRect(); return q.width && e.clientX > q.left - 14 && e.clientX < q.right + 14 && e.clientY > q.top - 14 && e.clientY < q.bottom + 14; });
    if (!t.classList.contains('sb-big') || !t.naturalWidth) return false;
    var r = t.getBoundingClientRect(), k = Math.min(r.width / t.naturalWidth, r.height / t.naturalHeight);
    return Math.abs(e.clientX - r.left - r.width / 2) > t.naturalWidth * k / 2 + 12 || Math.abs(e.clientY - r.top - r.height / 2) > t.naturalHeight * k / 2 + 12;
  }
  function closeBox() {
    var d = $('.sb-box'); if (!d || d.hidden) return;
    d.hidden = true; document.body.classList.remove('sb-locked');
    if (boxFrom) boxFrom.focus({ preventScroll: true });
  }
  function show(k, push, focus) {
    if (!has(k)) k = 'home';
    current = k;
    if (push) history.pushState({ sb: k }, '', viewUrl(k));
    all('.sb-view').forEach(function (v) { v.hidden = v.dataset.view !== k; });
    all('[data-go]').forEach(function (a) { a.setAttribute('href', viewUrl(a.dataset.go)); if (a.classList.contains('sb-tab')) { if (a.dataset.go === k) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); } });
    closeBox();
    dock();
    document.title = k === 'home' ? name + ' · Custom Cakes' : VIEWS.filter(function (v) { return v[0] === k; })[0][1] + ' · ' + name;
    frame();
    if (focus) { scrollTo(0, 0); var h = $('.sb-view[data-view="' + k + '"] .sb-h1'); if (h) h.focus({ preventScroll: true }); }
  }
  var fromUrl = function () { return new URL(location.href).searchParams.get('view') || 'home'; };
  function scrollId(id) { var at = document.getElementById(id); if (at) at.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' }); }
  /* From the bigger view straight to the request: jump there, and hold the spot while pictures above finish loading. */
  function land() {
    seen = true; frame();
    var at_ = document.getElementById('sb-book'); if (!at_) return;
    var go_ = function () { at_.scrollIntoView({ block: 'start' }); }, stop = function () { clearInterval(t); removeEventListener('touchstart', stop); removeEventListener('wheel', stop); }, n = 0;
    var t = setInterval(function () { if (Math.abs(at_.getBoundingClientRect().top - 12) > 4) go_(); if (++n > 15) stop(); }, 100);
    addEventListener('touchstart', stop, { passive: true }); addEventListener('wheel', stop, { passive: true });
    go_();
  }
  function book() { if (suite) { show('request', true, true); return; } seen = true; frame(); scrollId('sb-book'); }

  document.addEventListener('click', function (e) {
    var x;
    if ((x = e.target.closest('a[data-go]'))) { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); show(x.dataset.go, true, true); return; }
    if ((x = e.target.closest('[data-open]'))) { openBox(+x.dataset.open, x); return; }
    if ((x = e.target.closest('[data-turn]'))) { turn(+x.dataset.turn); return; }
    if (e.target.closest('[data-use]')) { state.look = list[at]; boxFrom = null; closeBox(); paint(); if (suite) book(); else land(); return; }
    if (e.target.closest('.sb-close') || outside(e)) { closeBox(); return; }
    if ((x = e.target.closest('[data-mood]'))) { var mm = (state.mood || 'ribbon-single').split('-'); mm[+x.dataset.mood] = x.dataset.val; state.mood = mm.join('-'); paint(); return; }
    if (e.target.closest('[data-unmood]')) { state.mood = ''; paint(); return; }
    if ((x = e.target.closest('[data-vibe]'))) { state.vibe = state.vibe === x.dataset.vibe ? '' : x.dataset.vibe; paint(); return; }
    if ((x = e.target.closest('[data-combo], .sb-combo'))) { var same = x.getAttribute('aria-pressed') === 'true'; state.cake = same ? '' : x.dataset.cake; state.filling = same ? '' : x.dataset.fill; paint(); return; }
    if ((x = e.target.closest('[data-pair]'))) { var k = x.dataset.pair; state[k] = state[k] === x.dataset.name ? '' : x.dataset.name; paint(); return; }
    if ((x = e.target.closest('[data-size]'))) { var n = +x.dataset.size; state.servings = state.servings === n ? 0 : n; paint(); return; }
    if ((x = e.target.closest('[data-day]'))) { state.date = state.date === x.dataset.day ? '' : x.dataset.day; paint(); return; }
    if ((x = e.target.closest('[data-filter]'))) {
      state.cat = x.dataset.filter;
      all('[data-filter]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.filter === state.cat)); });
      all('.sb-view[data-view="cakes"] .sb-card').forEach(function (li) { li.hidden = !!state.cat && li.dataset.cat !== state.cat; });
      return;
    }
    if (e.target.closest('[data-book]')) { book(); return; }
    if ((x = e.target.closest('[data-scroll]'))) { scrollId(x.dataset.scroll); return; }
    if (e.target.closest('a[href="#sb-top"]')) { e.preventDefault(); if (suite) show('home', true); scrollTo(0, 0); }
  });
  addEventListener('keydown', function (e) {
    var d = $('.sb-box'); if (!d || d.hidden) return;
    if (e.key === 'Escape') { closeBox(); return; }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { turn(e.key === 'ArrowLeft' ? -1 : 1); return; }
    if (e.key === 'Tab') { var f = all('button', d).filter(function (b) { return b.offsetWidth; }), a = f[0], z = f[f.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } }
  });
  addEventListener('message', function (e) { var f = $('#sb-form'); if (f && e.source === f.contentWindow && e.data && e.data.type === 'dcb-form-height' && e.data.h > 0) f.style.height = e.data.h + 'px'; });

  recall();
  document.body.className = 'sb-body sb-' + layout;
  document.body.innerHTML = (suite ? pages() : layout === 'menu' ? menu() : home()) +
    '<div class="sb-dock" hidden>' + (D.accepting ? '<button type="button" class="sb-chip" data-book hidden><span class="sb-chip-text"></span><b class="sb-chip-go">Review →</b></button>' : '') + '</div>' +
    '<div class="sb-box" role="dialog" aria-modal="true" aria-label="Cake Photo" hidden><div class="sb-boxin"><div class="sb-boxhead"><p class="sb-count" role="status"></p><button type="button" class="sb-close"><span aria-hidden="true">×</span> Close</button></div>' +
    '<div class="sb-stage"><img class="sb-big" alt=""></div><p class="sb-boxsample">Sample Photo</p><h2 class="sb-boxtitle"></h2><p class="sb-boxcat"></p>' +
    (D.accepting ? '<button type="button" class="sb-btn sb-use" data-use>' + (D.inspo ? 'Use as Inspiration' : 'Request a Cake Like This') + '</button>' : '') +
    '<div class="sb-turn"><button type="button" class="sb-pick" data-turn="-1">← Previous</button><button type="button" class="sb-pick" data-turn="1">Next →</button></div></div></div>';
  /* iPhone Safari only reports a tap on a plain area that has its own click handler, so the bigger view listens for itself (Pass 7A). */
  $('.sb-box').addEventListener('click', function (e) { if (outside(e)) { e.stopPropagation(); closeBox(); } });
  /* Phone menu: the word Menu, and Close while it is open. */
  (function () {
    var head = $('#sb-top'); if (!head) return;
    var links = suite ? VIEWS.map(function (v) { return go(v[0], v[1], 'sb-menulink'); }).join('') :
      [['sb-top', 'Home'], ['sb-cakes', 'Cakes'], ['sb-story', 'About'], ['sb-questions', 'Questions'], ['sb-book', D.accepting ? 'Request a Cake' : 'Pickup Days']]
        .filter(function (x) { var el = document.getElementById(x[0]); return el && (el.tagName !== 'SPAN' || looks.length); })
        .map(function (x) { return '<button type="button" class="sb-menulink" data-scroll="' + x[0] + '">' + x[1] + '</button>'; }).join('');
    head.insertAdjacentHTML('beforeend', '<button type="button" class="sb-menubtn" aria-expanded="false" aria-controls="sb-menu">Menu</button><nav class="sb-menu-panel" id="sb-menu" aria-label="Menu" hidden>' + links + '</nav>');
    var btn = head.querySelector('.sb-menubtn'), panel = head.querySelector('.sb-menu-panel');
    function set(open) { panel.hidden = !open; btn.textContent = open ? 'Close' : 'Menu'; btn.setAttribute('aria-expanded', String(open)); }
    btn.addEventListener('click', function () { set(panel.hidden); });
    document.addEventListener('click', function (e) { if (!panel.hidden && e.target !== btn && (e.target.closest('.sb-menulink') || !e.target.closest('.sb-menu-panel'))) set(false); });
    addEventListener('keydown', function (e) { if (e.key === 'Escape' && !panel.hidden) { set(false); btn.focus(); } });
  })();
  document.title = name + ' · Custom Cakes';
  if (suite) { show(fromUrl()); addEventListener('popstate', function () { recall(); paint(); show(fromUrl()); scrollTo(0, 0); }); }
  paint();
  /* The form loads as the customer gets near it, and the bottom bar steps aside while it is on screen. */
  var sheet = $('#sb-book');
  if (!suite && sheet && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (es, o) { if (es[es.length - 1].isIntersecting) { seen = true; frame(); o.disconnect(); } }, { rootMargin: '500px 0px' }).observe(sheet);
    /* and it loads by itself once the page has settled, so no scroll or tap is needed first */
    var early = function () { setTimeout(function () { if (!seen) { seen = true; frame(); } }, 1200); };
    if (document.readyState === 'complete') early(); else addEventListener('load', early, { once: true });
    new IntersectionObserver(function (es) { sheetInView = es[es.length - 1].isIntersecting; dock(); }, { rootMargin: '0px 0px -20% 0px' }).observe(sheet);
  } else if (!suite) { seen = true; frame(); }

  /* The baker's own size list, for the tier words. */
  (function () {
    var got = function (form) { sizeForm = form; paint(); };
    if (!D.sb) { got({}); return; }
    fetch(D.sb + '/rest/v1/rpc/shop_form_info2', { method: 'POST', headers: Object.assign({ 'Content-Type': 'application/json' }, D.headers), body: JSON.stringify({ p_slug: shop, p_form: '' }) })
      .then(function (r) { return r.ok ? r.json() : null; }).then(function (j) { if (j) got(j.form || {}); }).catch(function () {});
  })();
})();
