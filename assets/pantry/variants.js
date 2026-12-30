/* Warm Pantry editions: deck (C, the flagship and default), ledger (A, "Cake Steps"), and scroll (B, held: Test Client preview only).
   Each draws its own page from the shared data, picks and request address that look.js hands over. */
window.WPLayout = function (A) {
  'use strict';
  var D = A.D;
  /* A baker's site shows the edition they saved. ?wv= works on the Test Client preview only, so the held Editorial Scroll can't be reached anywhere else. */
  var q = D.preview ? new URL(location.href).searchParams.get('wv') : '';
  var ed = { ledger: 'a', scroll: 'b', rail: 'b', deck: 'c' }[q || D.edition] || 'c';
  var S = A.state, esc = A.esc, iso = A.iso, day = A.day, say = A.say, lead = A.lead;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var all = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var shortName = String(D.name).replace(/\.$/, ''), first = String(D.baker || '').split(' ')[0];
  var cakes = A.gal, flavors = A.cake ? A.cake.items : [], fills = A.fill ? A.fill.items : [];
  var about = String(D.about || '').split(/\n\s*\n/).filter(Boolean).slice(0, 3), faq = D.faq || [];
  var reviews = (D.reviews || []).filter(function (r) { return r.body; }).slice(0, 3);
  var review = (D.reviews || []).filter(function (r) { return r.body; })[0];
  var STEPS = [['cakes', 'Cake', 'Choose a Cake'], ['flight', 'Flavors', 'Choose Flavors'], ['dates', 'Pickup Day', 'Choose a Pickup Day']].filter(function (s) { return s[0] === 'cakes' ? cakes.length : s[0] === 'flight' ? flavors.length : true; });
  var MENU = [['home', 'Home']].concat(STEPS.map(function (s) { return [s[0], s[2]]; }), D.accepting ? [['request', 'Send Your Request']] : [], about.length ? [['baker', 'The Baker']] : [], faq.length ? [['questions', 'Questions']] : []);
  var draft = { c: flavors[0] || '', f: fills[0] || '' }, month = null, view = 'home', msg = '';

  function openDays(n) {
    var out = [];
    for (var i = lead; out.length < n && i < lead + 150; i++) { var v = iso(day(i)); if ((D.closed || []).indexOf(v) < 0) out.push(v); }
    return out;
  }
  var isFull = function (v) { return (D.full || []).indexOf(v) > -1; };
  var part = function (v, o) { return new Date(v + 'T12:00').toLocaleDateString('en-US', o); };
  var img = function (g, cls) { if (!g) return ''; return '<span class="ed-pic ' + (cls || '') + '"><img src="' + esc(g.url) + '" alt="' + esc(g.title || 'A cake by ' + shortName) + '">' + (g.sample ? '<em>Sample Photo</em>' : '') + '</span>'; };
  var go = function (v, label, cls) { return '<a href="' + esc(A.urlFor(v)) + '" data-go="' + v + '" class="' + (cls || '') + '">' + label + '</a>'; };
  var picked = function () { return { cakes: S.ideaName, flight: S.flight.map(function (f) { return f[0] + (f[1] ? ' with ' + f[1] : ''); }).join(', '), dates: S.date ? say(S.date) : '' }; };
  var count = function () { var p = picked(); return STEPS.filter(function (s) { return p[s[0]]; }).length; };
  var sampleNote = cakes[0] && cakes[0].sample ? '<p class="ed-note">Sample photos to spark ideas, not cakes made by ' + esc(shortName) + '.</p>' : '';

  /* Parts every edition uses, each dressed by its own class. */
  function header() {
    return '<header class="ed-head">' + A.crest() + '<div class="ed-id"><p>' + go('home', esc(D.name)) + '</p>' + (D.baker ? '<span>Baked by ' + esc(D.baker) + '</span>' : '') + '</div>' +
      '<button type="button" class="ed-menu" aria-expanded="false" aria-controls="ed-nav"><span>Menu</span><i aria-hidden="true"></i></button>' +
      '<nav id="ed-nav" aria-label="Sections">' + MENU.map(function (m) { return go(m[0], m[1]); }).join('') + '</nav></header>';
  }
  function footer() {
    var l = [];
    if (D.policies) l.push('<a href="' + esc(D.policies) + '">Policies</a>');
    (D.social || []).forEach(function (s) { l.push('<a href="' + esc(s[1]) + '" target="_blank" rel="noopener">' + esc(s[0]) + '</a>'); });
    if (D.email) l.push('<a href="mailto:' + esc(D.email) + '">Email Us</a>');
    return '<p class="wp-strip-facts ed-facts">' + A.facts() + '</p><footer class="ed-foot">' + (l.length ? '<div>' + l.join('') + '</div>' : '') +
      '<p>© ' + new Date().getFullYear() + ' ' + esc(D.name) + (D.persona ? '<br>Design preview. ' + esc(D.name) + ' is a sample bakery.' : '') + '</p>' +
      (D.brand ? '<p><a href="https://www.dreamcakebuilder.com" rel="noopener">Sprinkled With Love by Dream Cake Builder</a></p>' : '') + '</footer>';
  }
  /* Six cakes first; See All Cakes shows the rest. */
  var allCakes = false;
  var seeAll = function () { return cakes.length > 6 ? '<p class="ed-seeall"><button type="button" data-seeall>See All ' + cakes.length + ' Cakes</button></p>' : ''; };
  /* A plain size guide. Tiers are written top tier first. */
  var sizeGuide = '<section class="ed-sizes" aria-labelledby="ed-sizes-h"><h2 id="ed-sizes-h">Size and Serving Guide</h2><dl>' + [['10 to 15 guests', 'One 6" or 8" cake'], ['About 20 guests', 'One 8" cake'], ['About 30 guests', 'Two tiers, 6"+8"'], ['About 60 guests', 'Three tiers, 6"+8"+10"']].map(function (r) { return '<div><dt>' + r[0] + '</dt><dd>' + r[1] + '</dd></div>'; }).join('') + '</dl><p>These are party-size slices. Not sure? Just tell us how many guests, and your quote confirms the size.</p></section>';
  var cakeTiles = function () {
    return cakes.map(function (g, i) { var on = S.ideaName === g.title; return '<li' + (i >= 6 && !allCakes ? ' hidden' : '') + '><button type="button" data-cake="' + esc(g.title || 'this cake') + '" aria-pressed="' + on + '">' + img({ url: g.url, title: g.title }) + (g.sample ? '<i class="wp-capbar">Sample Photo</i>' : '') + '<b>' + esc(g.title) + '</b><span class="ed-kind">' + esc(g.line || '') + '</span></button></li>'; }).join('');
  };
  var chosenList = function () {
    if (!S.flight.length) return '<p class="ed-empty">Nothing added yet. You can add up to three.</p>';
    return '<ol class="ed-mine">' + S.flight.map(function (f, i) { return '<li><i>' + (i + 1) + '</i><span><b>' + esc(f[0]) + '</b>' + (f[1] ? ' with ' + esc(f[1]) : '') + '</span><button type="button" data-drop="' + i + '" aria-label="Remove ' + esc(f[0]) + '">Remove</button></li>'; }).join('') + '</ol>';
  };
  var addBtn = '<button type="button" class="ed-btn ed-add" data-add>Add to My Picks</button>';
  var flavorStatus = function () { return '<p class="ed-msg" role="status">' + esc(msg) + '</p>'; };
  var radios = function (key, items, legend) { return '<fieldset><legend>' + legend + '</legend><div class="ed-chips">' + items.map(function (x) { return '<label><input type="radio" name="ed-' + key + '" value="' + esc(x) + '"' + (draft[key] === x ? ' checked' : '') + '><span>' + esc(x) + '</span></label>'; }).join('') + '</div></fieldset>'; };
  var select = function (key, items, label) { return '<label class="ed-select"><span>' + label + '</span><select name="ed-' + key + '">' + items.map(function (x) { return '<option' + (draft[key] === x ? ' selected' : '') + '>' + esc(x) + '</option>'; }).join('') + '</select></label>'; };
  var dayNote = function () { return '<p class="ed-daynote" role="status">' + (S.date ? '<b>' + esc(say(S.date)) + (A.times() ? ' · ' + esc(A.times()) : '') + '</b>' + (isFull(S.date) ? 'This day is booked. You can ask to join the waitlist.' : esc(shortName) + ' will confirm it.') : 'The first open day is ' + esc(say(openDays(1)[0])) + '.') + '</p>'; };

  /* A: a list of open days. B: a swipe row of day tickets. C: a month calendar. */
  var DATES = {
    a: function () { return '<div class="ed-daylist">' + openDays(9).map(function (v) { return '<button type="button" data-day="' + v + '" aria-pressed="' + (S.date === v) + '"><b>' + part(v, { weekday: 'long' }) + '</b><span>' + part(v, { month: 'short', day: 'numeric' }) + (isFull(v) ? ' · Waitlist' : '') + '</span></button>'; }).join('') + '</div>'; },
    b: function () { return '<div class="ed-row">' + openDays(12).map(function (v) { return '<button type="button" data-day="' + v + '" aria-pressed="' + (S.date === v) + '"><span>' + part(v, { weekday: 'short' }) + '</span><b>' + day0(v) + '</b><span>' + (isFull(v) ? 'Full' : part(v, { month: 'short' })) + '</span></button>'; }).join('') + '</div>'; },
    c: function () {
      var m = month || new Date((S.date || openDays(1)[0]) + 'T12:00'); month = new Date(m.getFullYear(), m.getMonth(), 1, 12);
      var y = month.getFullYear(), mm = month.getMonth(), out = '', min = iso(day(lead)), now = day(0);
      for (var b = 0; b < month.getDay(); b++) out += '<span></span>';
      for (var d = 1; d <= new Date(y, mm + 1, 0).getDate(); d++) {
        var v = iso(new Date(y, mm, d, 12)), shut = (D.closed || []).indexOf(v) > -1, soon = !shut && v < min && v >= iso(now), off = !soon && (shut || v < min);
        out += '<button type="button" data-day="' + v + '" aria-label="' + say(v) + (off ? ', not open' : soon ? ', too soon to order' : isFull(v) ? ', waitlist' : '') + '" aria-pressed="' + (S.date === v) + '"' + (soon ? ' class="is-soon"' : '') + (off ? ' disabled' : '') + '>' + d + '</button>';
      }
      return '<div class="ed-cal"><div class="ed-cal-head"><button type="button" data-month="-1" aria-label="Earlier month"' + (y * 12 + mm <= now.getFullYear() * 12 + now.getMonth() ? ' disabled' : '') + '>‹</button><b>' + month.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) + '</b><button type="button" data-month="1" aria-label="Later month">›</button></div><div class="ed-grid">' + ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(function (w) { return '<i>' + w + '</i>'; }).join('') + out + '</div></div>';
    }
  };
  function day0(v) { return +v.slice(8); }

  var requestBody = function () { return '<dl class="ed-bring"></dl><button type="button" class="ed-noidea" data-noidea hidden>Remove This Idea</button><div data-form></div>'; };
  var bring = function () {
    var box = $('.ed-bring'); if (!box) return;
    var p = picked(), labels = { cakes: 'Cake Idea', flight: 'Flavors', dates: 'Pickup Day' };
    var chosen = STEPS.filter(function (s) { return p[s[0]]; });
    box.hidden = !chosen.length;
    box.innerHTML = chosen.map(function (s) { return '<div><dt>' + labels[s[0]] + '</dt><dd>' + esc(p[s[0]]) + '</dd>' + go(s[0], 'Change') + '</div>'; }).join('');
  };
  var bakerBody = function () { return (D.persona || D.aboutImg ? img(D.persona ? { url: D.portrait, sample: true, title: D.baker } : { url: D.aboutImg }, 'ed-bakerpic') : '') + about.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') + (D.baker ? '<p class="ed-sign">' + esc(D.baker) + '</p>' : ''); };
  var faqBody = function () { return faq.map(function (f) { return '<details><summary>' + esc(f.q) + '</summary><p>' + esc(f.a) + '</p></details>'; }).join(''); };
  var closedNote = D.accepting ? '' : '<p class="ed-empty">' + esc(shortName) + ' is not taking new requests right now.</p>';

  /* Customer reviews sit on the first page of Card Deck and Cake Steps, each in its own dress. None yet, nothing shows. */
  var reviewsBlock = function (cls) {
    return reviews.length ? '<section data-v="home" class="ed-reviews ' + cls + '" aria-labelledby="ed-reviews-h"><h2 id="ed-reviews-h">Customer Reviews</h2>' + reviews.map(function (r) { return '<blockquote><p>' + esc(r.body) + '</p><footer>' + esc(r.name) + (r.cake ? ', ' + esc(r.cake) : '') + '</footer></blockquote>'; }).join('') + '</section>' : '';
  };

  /* ---------- A: Ledger ---------- */
  function ledgerCards() {
    var p = picked();
    return STEPS.map(function (s, i) {
      var on = !!p[s[0]], face = '', note = '';
      if (s[0] === 'cakes') { var g = cakes.filter(function (c) { return c.title === S.ideaName; })[0] || cakes[0]; face = '<span class="eda-face"><img src="' + esc(g.url) + '" alt=""></span>'; if (g.sample) note = '<em>Sample Photo</em>'; }
      else if (s[0] === 'flight') face = '<span class="eda-face eda-jars">' + [0, 1, 2].map(function (n) { var f = S.flight[n]; return '<i style="background:' + (f ? A.color(f[0]) : 'transparent') + '"></i>'; }).join('') + '</span>';
      else face = '<span class="eda-face eda-date"><b>' + (S.date ? day0(S.date) : '?') + '</b><small>' + (S.date ? part(S.date, { month: 'short' }) : 'Day') + '</small></span>';
      return go(s[0], face + '<span class="eda-words"><small>Step ' + (i + 1) + note + '</small><b>' + s[1] + '</b><span>' + (on ? esc(p[s[0]]) : 'Not chosen yet') + '</span></span>', 'eda-card' + (on ? ' is-done' : ''));
    }).join('') + (D.accepting ? go('request', '<b>Send Your Request</b><span>' + count() + ' of ' + STEPS.length + ' steps ready</span>', 'eda-send') : closedNote);
  }
  /* A live page with no real cake photos yet: the welcome shows the baker's mark and how ordering goes, not an empty frame. */
  function welcome() {
    var steps = STEPS.map(function (s) { return s[2]; }).concat(D.accepting ? ['Send Your Request'] : []);
    return '<div class="ed-welcome">' + A.crest() + (D.intro ? '<p>' + esc(D.intro) + '</p>' : '') +
      (D.accepting ? '<h3>How to Order</h3><ol>' + steps.map(function (t, i) { return '<li><i>' + (i + 1) + '</i>' + t + '</li>'; }).join('') + '</ol>' : '') + '</div>';
  }
  /* A tap on a day inside the notice time says why. Lists only show open days, so there the line appears for bakers who take rush questions. */
  var tooSoon = false;
  var soonLine = function () { var s = window.DCBSoon && window.DCBSoon(lead); return s && (tooSoon || (s.ask && ed !== 'c')) ? '<p class="wp-note wp-note-rush" role="alert">' + s.html + '</p>' : ''; };
  function pageA() {
    var bar = function (i) { return '<p class="eda-progress"><span>Step ' + (i + 1) + ' of ' + STEPS.length + '</span>' + STEPS.map(function (s, n) { return '<i class="' + (n <= i ? 'on' : '') + '"></i>'; }).join('') + '</p>'; };
    var next = function (i) { var n = STEPS[i + 1]; return n ? go(n[0], 'Next: ' + n[2], 'ed-btn ed-main') : D.accepting ? go('request', 'Review and Send', 'ed-btn ed-main') : ''; };
    var body = {
      cakes: function () { return sampleNote + '<ul class="eda-cakes">' + cakeTiles() + '</ul>' + seeAll(); },
      flight: function () { return '<div class="eda-box">' + radios('c', flavors, 'Cake') + (fills.length ? radios('f', fills, 'Filling') : '') + addBtn + flavorStatus() + '</div><div class="eda-box"><h3>My Flavor Picks</h3><div data-mine></div></div>'; },
      dates: function () { return '<div data-dates></div><div data-daynote></div>'; }
    };
    return '<div data-v="home"><section class="eda-top">' + img(A.hero, 'eda-hero') + '<h1>' + esc(D.tagline) + '</h1>' + (!A.hero ? welcome() : D.intro ? '<p>' + esc(D.intro) + '</p>' : '') + '</section><section class="eda-cards" data-ledger></section></div>' + reviewsBlock('eda-reviews') +
      STEPS.map(function (s, i) { return '<section data-v="' + s[0] + '" class="eda-page">' + bar(i) + '<h2>' + s[2] + '</h2>' + body[s[0]]() + next(i) + '</section>'; }).join('') +
      (D.accepting ? '<section data-v="request" class="eda-page"><h2>Your Request</h2>' + requestBody() + '</section>' : '') +
      (about.length ? '<section data-v="baker" class="eda-page"><h2>The Baker</h2><div class="eda-box">' + bakerBody() + '</div></section>' : '') +
      (faq.length ? '<section data-v="questions" class="eda-page ed-faq"><h2>Questions</h2>' + faqBody() + '</section>' : '');
  }

  /* ---------- B: Editorial Scroll ---------- */
  function pageB() {
    return '<div data-v="home">' +
      '<section class="edb-hero">' + img(A.hero) + '<div><h1>' + esc(D.tagline) + '</h1>' + (D.intro ? '<p>' + esc(D.intro) + '</p>' : '') + '</div></section>' +
      (cakes.length ? '<section id="ed-cakes" class="edb-sec"><div class="edb-head"><h2>The Cakes</h2><div class="edb-toggle" role="group" aria-label="View"><button type="button" data-shape="shelf">Side by Side</button><button type="button" data-shape="list">Top to Bottom</button></div></div>' + sampleNote + '<ul class="edb-cakes"></ul><div class="edb-pager" hidden><button type="button" data-page="-1" aria-label="Earlier cakes">‹</button><p aria-live="polite"></p><button type="button" data-page="1" aria-label="More cakes">›</button></div>' + seeAll() + '</section>' : '') +
      (flavors.length ? '<section id="ed-flight" class="edb-sec edb-dark"><h2>Taste Before You Choose</h2><p>Pick the cake and filling you’d love.</p><div class="edb-pick">' + select('c', flavors, 'Cake') + (fills.length ? select('f', fills, 'Filling') : '') + addBtn + '</div>' + flavorStatus() + '<div data-mine></div></section>' : '') +
      '<section id="ed-dates" class="edb-sec"><h2>Pickup Days</h2><div data-dates></div><div data-daynote></div></section>' +
      (about.length ? '<section id="ed-baker" class="edb-sec edb-baker"><h2>From ' + esc(first || D.name) + '’s Kitchen</h2>' + bakerBody() + '</section>' : '') +
      (review ? '<blockquote class="edb-quote"><p>' + esc(review.body) + '</p><footer>' + esc(review.name) + (review.cake ? ', ' + esc(review.cake) : '') + '</footer></blockquote>' : '') +
      (faq.length ? '<section id="ed-questions" class="edb-sec ed-faq"><h2>Questions</h2>' + faqBody() + '</section>' : '') +
      '<section class="edb-sec edb-end">' + (D.accepting ? '<h2>Ready When You Are</h2><p data-ready></p>' + go('request', 'Review and Send', 'ed-btn ed-main') : closedNote) + '</section></div>' +
      (D.accepting ? '<section data-v="request" class="edb-sec"><h2>Your Request</h2>' + requestBody() + '</section>' : '');
  }

  /* ---------- C: Card Deck ---------- */
  function pageC() {
    var order = ['home'].concat(STEPS.map(function (s) { return s[0]; }), D.accepting ? ['request'] : []);
    var card = function (id, tab, title, body, foot) { var n = order.indexOf(id); return '<section data-v="' + id + '" class="edc-card"><p class="edc-tab"><b>' + tab + '</b>' + (n > -1 ? '<span>Card ' + (n + 1) + ' of ' + order.length + '</span>' : '') + '</p><h2>' + title + '</h2><div class="edc-body">' + body + '</div>' + (foot ? '<p class="edc-foot">' + foot + '</p>' : '') + '</section>'; };
    var turns = function (id) {
      var n = order.indexOf(id), next = order[n + 1], names = { cakes: 'the Cakes', flight: 'Flavors', dates: 'Pickup Day', request: 'Send' };
      return (n > 0 ? go(order[n - 1], 'Back', 'edc-back') : '') + (next ? go(next, next === 'request' ? 'Review and Send' : 'Next: ' + names[next], 'ed-btn ed-main') : '');
    };
    var body = {
      cakes: function () { return sampleNote + '<ul class="edc-cakes">' + cakeTiles() + '</ul>' + seeAll(); },
      flight: function () { return radios('c', flavors, 'Cake') + (fills.length ? radios('f', fills, 'Filling') : '') + addBtn + flavorStatus() + '<div data-mine></div>'; },
      dates: function () { return '<div data-dates></div><div data-daynote></div>'; }
    };
    return card('home', esc(D.kicker || 'Welcome'), esc(D.tagline), (A.hero ? img(A.hero) + (D.intro ? '<p>' + esc(D.intro) + '</p>' : '') : welcome()) + closedNote, order[1] ? go(order[1], D.accepting ? 'Start My Order' : 'Look Through the Cards', 'ed-btn ed-main') : '') + reviewsBlock('edc-reviews') +
      STEPS.map(function (s) { return card(s[0], s[1], s[2], body[s[0]](), turns(s[0])); }).join('') +
      (D.accepting ? card('request', 'Send', 'Your Request', requestBody(), '') : '') +
      (about.length ? card('baker', 'The Baker', 'From ' + esc(first || D.name) + '’s Kitchen', bakerBody(), go('home', 'Back to the First Card', 'edc-back')) : '') +
      (faq.length ? card('questions', 'Questions', 'Good to Know', '<div class="ed-faq">' + faqBody() + '</div>', go('home', 'Back to the First Card', 'edc-back')) : '');
  }

  document.body.className = 'wp-body ed ed-' + ed;
  document.body.innerHTML = (D.ann ? '<p class="ed-ann">' + esc(D.ann) + '</p>' : '') + header() + (A.hero && ed !== 'b' ? '<div class="ed-stage"><aside class="ed-side">' + img(A.hero) + '</aside><main>' + { a: pageA, c: pageC }[ed]() + '</main></div>' : '<main>' + { a: pageA, b: pageB, c: pageC }[ed]() + '</main>') + sizeGuide + footer();

  function paint() {
    all('[data-mine]').forEach(function (e) { e.innerHTML = chosenList(); });
    all('[data-dates]').forEach(function (e) { e.innerHTML = DATES[ed](); });
    all('[data-daynote]').forEach(function (e) { e.innerHTML = soonLine() + dayNote(); });
    all('[data-ledger]').forEach(function (e) { e.innerHTML = ledgerCards(); });
    all('[data-cake]').forEach(function (b) { var on = b.dataset.cake === S.ideaName; b.setAttribute('aria-pressed', String(on)); });
    all('[data-noidea]').forEach(function (b) { b.hidden = !S.ideaName; b.textContent = 'Remove ' + (S.ideaName || 'This Idea'); });
    var list = $('.edb-cakes');
    if (list) { list.dataset.shape = S.view; list.innerHTML = cakeTiles(); all('[data-shape]', $('.edb-toggle')).forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.shape === S.view)); }); shelfCount(); }
    all('[data-ready]').forEach(function (e) { var p = picked(), got = STEPS.filter(function (s) { return p[s[0]]; }).map(function (s) { return p[s[0]]; }); e.textContent = got.length ? got.join(' · ') : 'Choose a cake, flavors or a day above, or just tell us about it.'; });
    bring();
  }
  /* The shelf turns a full page at a time: only whole cakes show, with arrows and a count under them. */
  function shelfCount() {
    var list = $('.edb-cakes'), nav = $('.edb-pager'); if (!list || !nav || !list.clientWidth) return;
    var items = all('li', list), shelf = list.dataset.shape === 'shelf';
    var per = items.length ? Math.max(1, Math.round((list.clientWidth + 12) / (items[0].offsetWidth + 12))) : 1;
    nav.hidden = !shelf || items.length <= per;
    if (nav.hidden) return;
    var max = list.scrollWidth - list.clientWidth, at = list.scrollLeft >= max - 2 ? items.length - per : Math.round(list.scrollLeft / (items[0].offsetWidth + 12));
    $('p', nav).textContent = (at + 1) + (per > 1 ? ' to ' + Math.min(items.length, at + per) : '') + ' of ' + items.length;
    $('[data-page="-1"]', nav).disabled = at <= 0;
    $('[data-page="1"]', nav).disabled = at + per >= items.length;
  }
  function menu(open) { var b = $('.ed-menu'); b.setAttribute('aria-expanded', String(open)); b.firstChild.textContent = open ? 'Close' : 'Menu'; $('#ed-nav').classList.toggle('is-open', open); }
  /* In the Editorial Scroll everything but the request is one page, so those menu items scroll to their part. */
  function show(v, move) {
    var page = ed === 'b' && v !== 'request' ? 'home' : v;
    if (!$('[data-v="' + page + '"]')) page = v = 'home';
    view = v;
    all('[data-v]').forEach(function (s) { s.hidden = s.dataset.v !== page; });
    all('#ed-nav a').forEach(function (a) { if (a.dataset.go === v) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    /* A fresh frame each visit, built before it is added, so the form never adds its own Back button steps. */
    var box = $('[data-form]'), frame = $('#wp-page-form');
    if (box) {
      var u = v === 'request' ? (bring(), A.formUrl()) : '';
      /* Another choice made above: the open form takes just that change. Leaving the page view only hides it. */
      if (frame && u && (frame.dataset.u || frame.getAttribute('src')) !== u) {
        var took = false;
        try { took = !!(frame.contentWindow.dcbPicks && frame.contentWindow.dcbPicks(u)); } catch (e) {}
        if (took) frame.dataset.u = u; else frame.remove();
      }
      if (u && !$('#wp-page-form')) { var f = document.createElement('iframe'); f.id = 'wp-page-form'; f.title = 'Cake request form for ' + D.name; f.src = u; box.appendChild(f); }
    }
    shelfCount();
    document.title = D.name + (v === 'home' ? ' · Custom Cakes' : '');
    menu(false);
    if (!move) return;
    var at = ed === 'b' && $('#ed-' + v);
    if (at) at.scrollIntoView(); else scrollTo(0, 0);
  }
  function to(v) { if (v !== view) history.pushState({ wp: v }, '', A.urlFor(v)); show(v, true); }

  document.addEventListener('wp-use', function (e) {
    var n = e.detail.title || 'a cake in your gallery';
    S.ideaName = n; S.idea = 'something like "' + n + '"'; A.keep(); paint(); to('request');
  });
  paint();
  var shelfRow = $('.edb-cakes');
  if (shelfRow) { shelfRow.addEventListener('scroll', shelfCount, { passive: true }); addEventListener('resize', shelfCount); if (window.ResizeObserver) new ResizeObserver(shelfCount).observe(shelfRow); }
  if (history.scrollRestoration) history.scrollRestoration = 'manual';
  var here = function () { return new URL(location.href).searchParams.get('wp') || 'home'; };
  show(here(), here() !== 'home');
  addEventListener('popstate', function () { show(here(), true); });
  addEventListener('message', function (e) { var p = $('#wp-page-form'); if (p && e.source === p.contentWindow && e.data && e.data.type === 'dcb-form-height' && e.data.h > 0) p.style.height = e.data.h + 'px'; });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && $('#ed-nav.is-open')) { menu(false); $('.ed-menu').focus(); } });
  document.addEventListener('change', function (e) { var m = /^ed-([cf])$/.exec(e.target.name || ''); if (m) { draft[m[1]] = e.target.value; msg = ''; all('.ed-msg').forEach(function (p) { p.textContent = ''; }); } });
  /* iPhone Safari only reports a tap on a plain area when a block around it has its own click handler */
  [].forEach.call(document.body.children, function (b) { if (!b.onclick) b.onclick = function () {}; });
  document.addEventListener('click', function (e) {
    var x;
    if ((x = e.target.closest('[data-page]'))) { var row = $('.edb-cakes'); row.scrollBy({ left: +x.dataset.page * (row.clientWidth + 12), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); return; }
    if (e.target.closest('.ed-menu')) { menu($('.ed-menu').getAttribute('aria-expanded') !== 'true'); return; }
    if (!e.target.closest('#ed-nav')) menu(false);
    if ((x = e.target.closest('[data-go]'))) { if (e.button || e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); to(x.dataset.go); return; }
    if (e.target.closest('[data-seeall]')) { allCakes = true; all('.eda-cakes, .edc-cakes').forEach(function (l) { l.innerHTML = cakeTiles(); }); all('.ed-seeall').forEach(function (p) { p.remove(); }); paint(); return; }
    if (e.target.closest('[data-noidea]')) { S.ideaName = ''; S.idea = ''; if (view === 'request') { A.keep(); paint(); show(view); return; } }
    else if ((x = e.target.closest('[data-day]'))) { tooSoon = x.dataset.day < iso(day(lead)); if (!tooSoon) S.date = x.dataset.day; }
    else if ((x = e.target.closest('[data-month]'))) month = new Date(month.getFullYear(), month.getMonth() + +x.dataset.month, 1, 12);
    else if ((x = e.target.closest('[data-shape]')) && x.tagName === 'BUTTON') S.view = x.dataset.shape;
    else if ((x = e.target.closest('[data-drop]'))) { S.flight.splice(+x.dataset.drop, 1); msg = ''; }
    else if (e.target.closest('[data-add]')) {
      if (S.flight.some(function (p) { return p[0] === draft.c && p[1] === draft.f; })) msg = 'That pairing is already in your picks.';
      else if (S.flight.length > 2) msg = 'You can pick up to three. Remove one to add another.';
      else { S.flight.push([draft.c, draft.f]); msg = 'Added. ' + S.flight.length + ' of 3.'; }
      all('.ed-msg').forEach(function (p) { p.textContent = msg; });
    } else return;
    A.keep(); paint();
  });
};
