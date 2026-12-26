/* Warm Pantry look. No prices, no finish picker, no theme switcher, no made-up reviews or questions for a real baker. */
(function () {
  'use strict';
  var D = window.DCB_PANTRY;
  var $ = function (s) { return document.querySelector(s); };
  var all = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var lead = D.minDays > 7 ? D.minDays : 7;
  var iso = function (d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  var day = function (n) { var d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + n); return d; };
  var say = function (v) { return new Date(v + 'T12:00').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }); };
  var groups = (D.flav || []).filter(function (g) { return g.u !== 'dozen' && !/frost|cover|finish/i.test(g.t); });
  var fill = groups.filter(function (g) { return /fill/i.test(g.t); })[0];
  var cake = groups.filter(function (g) { return g !== fill; })[0];
  /* One page address per view (?wp=flight and so on), so Back, Forward and Refresh land where you were. The flight, day and Shelf/List choice travel along. */
  var KEY = 'wp:' + (D.slug || D.name), saved = {};
  try { saved = JSON.parse(sessionStorage.getItem(KEY)) || {}; } catch (e) {}
  var state = { flight: Array.isArray(saved.flight) ? saved.flight.slice(0, 3) : [], date: saved.date || '', idea: typeof saved.idea === 'string' ? saved.idea : '', ideaName: typeof saved.ideaName === 'string' ? saved.ideaName : '', view: saved.view === 'list' ? 'list' : 'shelf' };
  var keep = function () { try { sessionStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} document.dispatchEvent(new Event('wp-state')); };
  var lay;
  var VIEWS = { home: '', flight: 'Tasting Flight', dates: 'Pickup Dates', cakes: 'Cakes', baker: 'The Baker', questions: 'Questions', request: 'Order Form' };
  var has = {}, view = 'home';
  function urlFor(v) { var u = new URL(location.href); u.hash = ''; if (v === 'home') u.searchParams.delete('wp'); else u.searchParams.set('wp', v); return u.pathname + u.search; }
  var link = function (v, label, cls) { return '<a href="' + esc(urlFor(v)) + '" data-wpv="' + v + '"' + (cls ? ' class="' + cls + '"' : '') + '>' + label + '</a>'; };
  var name = D.name, first = String(D.baker || '').split(' ')[0];
  var ST = '/assets/pantry/stock/';
  var sample = function (f, title, line) { return { url: ST + f + '.webp', title: title, line: line, sample: true }; };
  var sampleGal = !D.gallery.length && !D.noGallery;
  var gal = sampleGal ? [sample('figs', 'Brown Butter and Fig', 'Two Tiers'), sample('honey', 'Honey Chamomile', 'One Tier'), sample('pears', 'Spiced Pear Caramel', 'Gathering Cake'), sample('cupcakes', 'Orange and Toasted Oat', 'Cupcakes'), sample('wheat', 'Wheat Stem Wedding', 'Three Tiers'), sample('flight', 'Four Slices, Four Fillings', 'Tasting Board')] : D.gallery;
  var hero = D.hero ? { url: D.hero } : sample('figs', '', '');

  function color(x) {
    var k = [[/chocolate|fudge|mocha|cocoa/i, '#5A3A28'], [/lemon|citrus|passion/i, '#E8C25A'], [/berry|raspberr|strawberr|cherry|jam/i, '#A4404A'], [/fig|plum|currant|blueberr/i, '#6E4256'], [/carrot|spice|pumpkin|ginger|chai/i, '#B97A3E'], [/caramel|honey|brown butter|maple/i, '#C48A45'], [/apple|pear|peach|apricot|orange/i, '#D9984F'], [/pistachio|matcha/i, '#94A26B'], [/vanilla|cream|almond|coconut|oat|buttermilk/i, '#E9D5A8']].filter(function (r) { return r[0].test(x); })[0];
    return k ? k[1] : '#D3B98C';
  }
  var photo = function (g, cls) { return '<span class="wp-pic ' + (cls || '') + '"><span class="wp-frame"><img src="' + esc(g.url) + '" alt="' + esc(g.title || (g.sample ? 'Sample cake photo' : 'A cake by ' + name)) + '"></span>' + (g.sample ? '<span class="wp-tag">Sample Photo</span>' : '') + '</span>'; };

  /* Pairings on the home page. A sample bakery brings its own names, notes and sizes; a real baker gets cake and filling from their own list, with nothing made up. */
  var pairs = (D.pairs && D.pairs.length ? D.pairs : (cake ? cake.items.slice(0, 3).map(function (c, i) { var f = fill && fill.items.length ? fill.items[i % fill.items.length] : ''; return { name: f ? c + ' and ' + f : c, cake: c, fill: f }; }) : [])).slice(0, 3);
  var pick = 0;
  var slab = function (c, f) { return '<span class="wp-slice" style="--c:' + color(c) + ';--f:' + color(f || c) + '"></span>'; };
  function pairCard() {
    var p = pairs[pick];
    return (p.pic ? photo(sample(p.pic, '', ''), 'wp-pair-pic') : '') + '<div class="wp-pair-t"><h3>' + esc(p.name) + '</h3><p class="wp-made">' + esc(p.cake) + ' cake' + (p.fill ? ' with ' + esc(p.fill) : '') + '</p>' + (p.note ? '<p>' + esc(p.note) + '</p>' : '') + (p.fit ? '<p class="wp-fit">' + esc(p.fit) + '</p>' : '') + (D.accepting ? btn('Request This Pairing', 'data-open data-pair', true) : '') + '</div>';
  }
  var pairAsk = function () { var p = pairs[pick]; return 'to talk about the ' + p.name + ' pairing: ' + p.cake + ' cake' + (p.fill ? ' with ' + p.fill : '') + (p.fit ? ' (' + p.fit + ')' : ''); };

  /* The next six days that can be asked for, on the home page. */
  function soon() {
    var out = '', got = 0;
    for (var n = lead; got < 6 && n < lead + 120; n++) {
      var d = day(n), v = iso(d), full = (D.full || []).indexOf(v) > -1;
      if ((D.closed || []).indexOf(v) > -1) continue;
      got++;
      out += '<button type="button" class="wp-day" data-day="' + v + '" aria-pressed="false" aria-label="' + say(v) + (full ? ', booked, waitlist' : '') + '"><span>' + d.toLocaleDateString('en-US', { weekday: 'short' }) + '</span><b>' + d.getDate() + '</b><span>' + (full ? 'Booked' : d.toLocaleDateString('en-US', { month: 'short' })) + '</span></button>';
    }
    return out;
  }
  function openDays() {
    var on = {}, names = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    for (var n = lead; n < lead + 56; n++) { var d = day(n); if ((D.closed || []).indexOf(iso(d)) < 0) on[d.getDay()] = 1; }
    var k = Object.keys(on).map(Number).sort();
    if (!k.length || k.length > 6) return '';
    return k.length > 2 && k[k.length - 1] - k[0] === k.length - 1 ? names[k[0]] + '–' + names[k[k.length - 1]] : k.map(function (i) { return names[i]; }).join(', ');
  }
  function crest() {
    if (D.logo) return '<img class="wp-logo" alt="" src="' + esc(D.logo) + '">';
    var ini = String(D.ini || String(name).split(/\s+/).filter(function (w) { return /^[a-z0-9]/i.test(w); }).map(function (w) { return w[0]; }).join('').slice(0, 3)).toUpperCase();
    return '<svg class="wp-crest" viewBox="0 0 56 56" aria-hidden="true"><circle cx="28" cy="28" r="27" fill="var(--ink)"/><circle cx="28" cy="28" r="23" fill="none" stroke="var(--linen)" stroke-width="1" stroke-dasharray="1.5 3"/><text x="28" y="' + (ini.length > 2 ? 30 : 32) + '" text-anchor="middle" font-family="Newsreader,Georgia,serif" font-size="' + (ini.length > 2 ? 15 : 20) + '" fill="var(--linen)">' + esc(ini) + '</text><path d="M19 39q9 6 18 0M24 41.5l-2-3M28 42v-3.5M32 41.5l2-3" fill="none" stroke="#D99A7F" stroke-width="1.3" stroke-linecap="round"/></svg>';
  }
  function menu(shut) {
    var b = $('.wp-menu-btn'); if (!b) return; var on = !shut && b.getAttribute('aria-expanded') !== 'true';
    b.setAttribute('aria-expanded', String(on)); $('.wp-mast nav').classList.toggle('is-open', on);
  }
  var btn = function (label, attrs, solid) { return '<button type="button" class="wp-btn' + (solid ? ' wp-btn-solid' : '') + '" ' + (attrs || '') + '>' + label + '</button>'; };
  var ask = D.accepting ? btn('Start a Request', 'data-open', true) : '';

  function flightTray() {
    var out = '';
    for (var i = 0; i < 3; i++) {
      var f = state.flight[i];
      out += f
        ? '<li class="wp-well is-full"><span class="wp-num">' + (i + 1) + '</span><span class="wp-well-t"><b>' + esc(f[0]) + '</b>' + (f[1] ? '<span>with ' + esc(f[1]) + '</span>' : '') + '</span><button type="button" class="wp-x" data-drop="' + i + '" aria-label="Remove ' + esc(f[0]) + '">Remove</button></li>'
        : '<li class="wp-well"><span class="wp-num">' + (i + 1) + '</span><span class="wp-well-t"><span>Empty Spot</span></span></li>';
    }
    return out;
  }
  function board() {
    $('#wp-wells').innerHTML = flightTray();
    var send = $('[data-flight]'); if (send) send.disabled = !state.flight.length;
  }
  function chosen() { var c = $('[name=wp-cake]:checked'), f = $('[name=wp-fill]:checked'); return c ? [c.value, f ? f.value : ''] : null; }
  function readout() { var p = chosen(), o = $('.wp-readout'); if (p && o) o.textContent = p[0] + (p[1] ? ' with ' + p[1] : ''); }
  var opts = function (g, key) { return '<fieldset><legend>' + esc(g.t) + '</legend><div class="wp-opts">' + g.items.map(function (x, i) { return '<label><input type="radio" name="wp-' + key + '" value="' + esc(x) + '"' + (i ? '' : ' checked') + '><span>' + esc(x) + '</span></label>'; }).join('') + '</div></fieldset>'; };

  function times() { var t = /(\d{1,2}(?::\d\d)?\s*[AP]M)\s*(?:to|-|–)\s*(\d{1,2}(?::\d\d)?\s*[AP]M)/i.exec(pickup); return t ? t[1] + '–' + t[2] : ''; }

  /* One line of pickup facts above the footer. Days come from the open calendar, times from the baker's own hours. */
  function facts() {
    var t = times(), days = openDays();
    var when = t && days ? days + ' ' + t : pickup || days;
    return [D.place || D.area, when, lead + '-Day Lead Time', D.delivery ? 'Delivery Quoted Separately' : ''].filter(Boolean).map(function (x) { return '<span>' + esc(x) + '</span>'; }).join(' ');
  }

  function strip() {
    var out = '';
    for (var n = lead; n < lead + 21; n++) {
      var d = day(n), v = iso(d), off = (D.closed || []).indexOf(v) > -1, full = (D.full || []).indexOf(v) > -1;
      out += '<button type="button" class="wp-day" data-day="' + v + '" aria-pressed="false"' + (off ? ' disabled' : '') + ' aria-label="' + say(v) + (off ? ', closed' : full ? ', booked, waitlist' : '') + '"><span>' + d.toLocaleDateString('en-US', { weekday: 'short' }) + '</span><b>' + d.getDate() + '</b><span>' + (off ? 'Closed' : full ? 'Booked' : d.toLocaleDateString('en-US', { month: 'short' })) + '</span></button>';
    }
    return out;
  }

  /* What the customer has picked so far: a cake idea (a pairing or a photo) and the flight's flavors. The chosen day goes as &date=. */
  function slice() {
    var flight = state.flight.length ? 'to talk about these pairings: ' + state.flight.map(function (f) { return f[0] + (f[1] ? ' with ' + f[1] : ''); }).join('; ') : '';
    return [state.idea, flight].filter(Boolean).join('. I’d also like ');
  }
  function bring() {
    var box = $('.wp-bring'); if (!box) return;
    var rows = [['Cake Idea', state.ideaName, has.cakes ? 'cakes' : 'home'], ['Flavors', state.flight.map(function (f) { return f[0] + (f[1] ? ' with ' + f[1] : ''); }).join(', '), 'flight'], ['Pickup Day', state.date ? say(state.date) : '', 'dates']];
    box.innerHTML = rows.map(function (r) { return '<div><dt>' + r[0] + '</dt><dd>' + (r[1] ? esc(r[1]) : '<span>Not chosen yet</span>') + '</dd>' + (has[r[2]] ? link(r[2], r[1] ? 'Change' : 'Choose') : '') + '</div>'; }).join('');
  }

  /* The drawer and the Order Form view load the same form at the same address, so what is sent is the same either way.
     Only one of the two ever holds the form at a time, and the server keeps one copy of a repeated request. */
  function formUrl() {
    var u = new URL(D.reqUrl, location.href), s = slice().slice(0, 400);
    u.searchParams.set('embed', '1');
    if (s) u.searchParams.set('slice', s);
    if (state.date) u.searchParams.set('date', state.date);
    return u.href;
  }
  function load(fr, url) { if (fr.getAttribute('src') !== url) fr.src = url; }
  var last;
  function open(from) {
    last = from;
    if (view === 'request') { $('#wp-page-form').scrollIntoView(); return; }
    var dr = $('#wp-drawer');
    load(dr.querySelector('iframe'), formUrl());
    dr.showModal();
  }
  function show(v, move) {
    view = has[v] ? v : 'home';
    var dr = $('#wp-drawer'), page = $('#wp-page-form');
    if (dr.open) dr.close();
    all('[data-view-name]').forEach(function (s) { s.hidden = s.dataset.viewName !== view; });
    all('.wp-mast nav a').forEach(function (a) { if (a.dataset.wpv === view) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    var top = $('.wp-cta'); if (top) top.hidden = view === 'request';
    menu(true);
    if (page) {
      if (view === 'request') { dr.querySelector('iframe').removeAttribute('src'); bring(); load(page, formUrl()); }
      else page.removeAttribute('src');
    }
    document.title = (VIEWS[view] ? VIEWS[view] + ' · ' : '') + name + (VIEWS[view] ? '' : ' · Custom Cakes');
    if (lay) lay.shown(view, move);
    if (move) { scrollTo(0, 0); var h = $('[data-view-name="' + view + '"] :is(h1,h2)'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } }
  }
  function go(v) { if (v !== view) { history.pushState({ wp: v }, '', urlFor(v)); } show(v, true); }

  var pickup = String(D.hours || '').replace(/^pickup\s+/i, '');
  function build() {
    var about = String(D.about || '').split(/\n\s*\n/).filter(Boolean).slice(0, 3);
    var revs = (D.reviews || []).filter(function (r) { return r.body; }).slice(0, 3);
    var faq = D.faq || [];
    has = { home: 1, flight: !!(cake && cake.items.length), dates: 1, cakes: !!gal.length, baker: !!about.length, questions: !!faq.length, request: !!D.accepting };
    var nav = [['home', 'Home'], ['flight', 'Flight'], ['dates', 'Dates'], ['cakes', 'Cakes'], ['baker', 'Baker'], ['questions', 'Questions'], ['request', 'Order Form']].filter(function (x) { return has[x[0]]; });
    var links = [];
    (D.links || []).forEach(function (l) { links.push(l[1] === '#faq' && has.questions ? link('questions', esc(l[0])) : '<a href="' + l[1] + '">' + esc(l[0]) + '</a>'); });
    if (D.policies) links.push('<a href="' + esc(D.policies) + '">Policies</a>');
    (D.social || []).forEach(function (s) { links.push('<a href="' + esc(s[1]) + '" target="_blank" rel="noopener">' + esc(s[0]) + '</a>'); });
    if (D.email) links.push('<a href="mailto:' + esc(D.email) + '">Email Us</a>');
    var where = [D.area || D.place, openDays()].filter(Boolean);

    document.body.innerHTML = '<a class="wp-skip" href="#wp-main">Skip to Content</a>' +
      (D.ann ? '<p class="wp-ann">' + esc(D.ann) + '</p>' : '') +
      '<header class="wp-mast">' + crest() + '<div class="wp-id"><p class="wp-name">' + link('home', esc(name)) + '</p>' + (D.baker ? '<p class="wp-by">Baked by ' + esc(D.baker) + '</p>' : '') + '</div>' +
      '<button type="button" class="wp-menu-btn" aria-expanded="false" aria-controls="wp-menu"><span aria-hidden="true"></span>Menu</button>' +
      (where.length ? '<p class="wp-badge"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1.5a4.6 4.6 0 0 0-4.6 4.6c0 3.4 4.6 8.4 4.6 8.4s4.6-5 4.6-8.4A4.6 4.6 0 0 0 8 1.5zm0 6.3a1.7 1.7 0 1 1 0-3.4 1.7 1.7 0 0 1 0 3.4z" fill="currentColor"/></svg>' + where.map(function (w, i) { var lead1 = where.length > 1 && !i; return '<span' + (lead1 ? ' class="wp-place"' : '') + '>' + esc(w) + (lead1 ? ' ·&nbsp;' : '') + '</span>'; }).join('') + '</p>' : '') +
      (D.accepting ? btn('Request', 'data-open', true).replace('wp-btn ', 'wp-btn wp-cta ') : '') +
      '<nav id="wp-menu" aria-label="Sections">' + nav.map(function (x) { return link(x[0], x[1]); }).join('') + '</nav></header>' +
      '<main id="wp-main">' +
      '<div data-view-name="home"><section class="wp-hero"><h1>' + esc(D.tagline || 'Cakes From a Warm Kitchen') + '</h1><figure>' + (D.kicker ? '<span class="wp-stamp">' + esc(D.kicker.replace(/ Bakery$/i, '')) + '</span>' : '') + photo(hero, 'wp-hero-pic') + '</figure><div class="wp-hero-side">' +
      (D.intro ? '<p class="wp-lead">' + esc(D.intro) + '</p>' : '') +
      (D.accepting ? ask : '<p class="wp-closed">' + esc(name) + ' is not taking new requests right now.</p>') + '</div></section>' +
      (pairs.length ? '<section class="wp-panel wp-deck"><h2>Try a Pairing</h2><p class="wp-sub">Tap a card to see it.</p><div class="wp-picks" role="group" aria-label="Pairings">' + pairs.map(function (p, i) { return '<button type="button" data-pick="' + i + '" aria-pressed="' + (i === pick) + '">' + slab(p.cake, p.fill) + '<span>' + esc(p.name) + '</span></button>'; }).join('') + '</div><article class="wp-pair" aria-live="polite">' + pairCard() + '</article>' + (has.flight ? '<p class="wp-more">' + link('flight', 'Build a Flight of Three') + '</p>' : '') + '</section>' : '') +
      '<section class="wp-sec wp-window"><h2>Check a Pickup Day</h2><div class="wp-card"><div class="wp-soon" role="group" aria-label="Next open days">' + soon() + '</div><p class="wp-chosen" role="status">No day chosen yet.</p>' + (D.accepting ? btn('Request This Window', 'data-open data-needday disabled', true) : '') +
      '<p class="wp-more">' + link('dates', 'See More Dates') + '</p></div></section>' +
      (revs.length ? '<section class="wp-sec wp-counter"><h2>Notes Left on the Counter</h2><div class="wp-stack">' + revs.map(function (r, i) { return '<blockquote' + (i ? ' hidden' : '') + '><p>' + esc(r.body) + '</p><footer>' + esc(r.name) + (r.cake ? '<span>' + esc(r.cake) + '</span>' : '') + '</footer></blockquote>'; }).join('') + '</div>' + (revs.length > 1 ? '<p class="wp-turn">' + btn('Next Note', 'data-next') + '<span role="status">1 of ' + revs.length + '</span></p>' : '') + '</section>' : '') + '</div>' +

      (cake && cake.items.length ? '<section class="wp-panel" id="wp-flight" data-view-name="flight"><h2>Build a Tasting Flight</h2><p class="wp-sub">Gather up to three pairings you are curious about. ' + esc(first || name) + ' will confirm what can be tasted.</p><div class="wp-flight">' +
        '<form id="wp-pick" class="wp-builder"><div class="wp-cols' + (fill && fill.items.length ? '' : ' is-one') + '">' + opts(cake, 'cake') + (fill && fill.items.length ? opts(fill, 'fill') : '') + '</div><div class="wp-pickbar"><output class="wp-readout" aria-live="polite"></output><button type="submit" class="wp-btn wp-btn-solid">Add to Flight</button></div><p class="wp-msg" role="status"></p></form>' +
        '<div class="wp-board"><h3>Your Flight</h3><ol id="wp-wells">' + flightTray() + '</ol>' + (D.accepting ? '<div class="wp-board-foot">' + btn('Send This Flight', 'data-open data-flight disabled', true) + '</div>' : '') + '</div></div></section>' : '') +

      '<section id="wp-days" class="wp-sec" data-view-name="dates"><h2>Pickup Window</h2><p class="wp-sub">The next ' + lead + ' days are too soon to bake. Choose a day from ' + say(iso(day(lead))) + ' on.' + (pickup ? ' Pickup is ' + esc(pickup.replace(/\.$/, '')) + '.' : '') + '</p><div class="wp-strip" role="group" aria-label="Choose a day">' + strip() + '</div><p class="wp-other"><label for="wp-date">Later Date</label><input type="date" id="wp-date" min="' + iso(day(lead)) + '"></p><div class="wp-chip" role="status"><b>No day chosen yet</b><span>Tap a day above.</span></div>' + (D.accepting ? btn('Request This Day', 'data-open data-needday disabled', true) : '') + '</section>' +

      (gal.length ? '<section id="wp-shelf" class="wp-sec" data-view-name="cakes"><div class="wp-head"><h2>' + (sampleGal ? 'Cake Ideas' : 'From the Kitchen') + '</h2><div class="wp-views" role="group" aria-label="View">' + btn('Shelf', 'data-view="shelf" aria-pressed="true"') + btn('List', 'data-view="list" aria-pressed="false"') + '</div></div>' +
        (sampleGal ? '<p class="wp-sub">Sample photos to spark ideas, not cakes made by ' + esc(name.replace(/\.$/, '')) + '.</p>' : '') +
        '<ul class="wp-cards" data-view="shelf">' + gal.map(function (g) { return '<li>' + photo(g) + '<div class="wp-card-t">' + (g.title ? '<h3>' + esc(g.title) + '</h3>' : '') + (g.line ? '<p>' + esc(g.line) + '</p>' : '') + (D.accepting ? btn('Ask<span class="wp-long"> About This</span>', 'data-open data-like="' + esc(g.title || 'this cake') + '" aria-label="Ask about ' + esc(g.title || 'this cake') + '"') : '') + '</div></li>'; }).join('') + '</ul></section>' : '') +

      (about.length ? '<section id="wp-baker" class="wp-panel wp-baker" data-view-name="baker"><div class="wp-spread">' + (D.persona || D.aboutImg ? photo(D.persona ? sample('honey', '', '') : { url: D.aboutImg }, 'wp-baker-pic') : '') + '<div class="wp-spread-t"><h2>From ' + esc(first || name) + '’s Kitchen</h2>' + about.map(function (p, i) { return '<p' + (i ? '' : ' class="wp-first"') + '>' + esc(p) + '</p>'; }).join('') + (D.baker ? '<p class="wp-sign">' + esc(D.baker) + '<span>' + esc(name) + '</span></p>' : '') + (has.flight ? '<p class="wp-more">' + link('flight', 'Build a Tasting Flight') + '</p>' : '') + '</div></div></section>' : '') +


      (faq.length ? '<section id="wp-faq" class="wp-sec wp-faq" data-view-name="questions"><h2>Good Questions</h2>' + faq.map(function (f) { return '<details><summary>' + esc(f.q) + '</summary><p>' + esc(f.a) + '</p></details>'; }).join('') + '</section>' : '') +
      (D.accepting ? '<section class="wp-sec wp-request" data-view-name="request"><h2>Your Request</h2><dl class="wp-bring"></dl><iframe id="wp-page-form" title="Cake request form for ' + esc(name) + '"></iframe></section>' : '') +
      '</main>' +
      '<p class="wp-strip-facts">' + facts() + '</p>' +
      '<footer class="wp-foot">' +
      (links.length ? '<nav aria-label="Footer">' + links.join('') + '</nav>' : '') +
      '<p class="wp-fine">© ' + new Date().getFullYear() + ' ' + esc(name) + (D.persona ? '<br>Design preview. ' + esc(name) + ' is a sample bakery.' : '') + '</p>' +
      (D.brand ? '<p class="wp-fine"><a href="https://www.dreamcakebuilder.com" rel="noopener">Sprinkled With Love by Dream Cake Builder</a></p>' : '') + '</footer>' +
      '<dialog id="wp-drawer" aria-label="Your request"><div class="wp-drawer-head"><h2>Your Request</h2>' + btn('Close', 'data-close') + '</div><iframe title="Cake request form for ' + esc(name) + '"></iframe></dialog>';
  }

  function setDay(v) {
    var bad = v && (v < iso(day(lead)) || (D.closed || []).indexOf(v) > -1);
    state.date = bad ? '' : v;
    all('.wp-day').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.day === state.date)); });
    var full = (D.full || []).indexOf(v) > -1;
    var said = bad ? 'That day is not open. Please choose another.' : !v ? 'No day chosen yet.' : say(v) + (full ? ' is booked. You can ask to join the waitlist.' : ' chosen. ' + name.replace(/\.$/, '') + ' will confirm it.');
    all('.wp-chosen').forEach(function (p) { p.textContent = said; });
    all('[data-needday]').forEach(function (b) { b.disabled = !state.date; });
    var chip = $('.wp-chip'), t = times();
    if (chip) {
      chip.classList.toggle('is-set', !!state.date);
      chip.innerHTML = state.date
        ? '<b>' + esc(say(state.date)) + (t ? ' · <i>' + esc(t) + '</i>' : '') + '</b><span>' + (full ? 'This day is booked. You can ask to join the waitlist.' : esc(name.replace(/\.$/, '')) + ' will confirm it.') + '</span>'
        : '<b>' + (bad ? 'That day is not open' : 'No day chosen yet') + '</b><span>' + (bad ? 'Please choose another.' : 'Tap a day above.') + '</span>';
    }
  }

  build();
  all('.wp-views button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.view === state.view)); });
  if ($('.wp-cards')) $('.wp-cards').dataset.view = state.view;
  if (state.date) setDay(state.date);
  if (history.scrollRestoration) history.scrollRestoration = 'manual';
  /* Layout studies (variants.js) rearrange this page; picks and the form stay the ones above. */
  if (window.WPLayout) lay = window.WPLayout({ D: D, has: has, esc: esc, link: link, urlFor: urlFor,
    pickCake: function (n) { state.idea = 'something like "' + n + '"'; state.ideaName = n; keep(); },
    picks: function () { return { cake: state.ideaName, flavors: state.flight.map(function (f) { return f[0] + (f[1] ? ' with ' + f[1] : ''); }).join(', '), day: state.date ? say(state.date) : '' }; } });
  show(new URL(location.href).searchParams.get('wp') || 'home');
  addEventListener('popstate', function () { show(new URL(location.href).searchParams.get('wp') || 'home', true); });
  addEventListener('message', function (e) { var p = $('#wp-page-form'); if (p && e.source === p.contentWindow && e.data && e.data.type === 'dcb-form-height' && e.data.h > 0) p.style.height = e.data.h + 'px'; });
  document.addEventListener('click', function (e) {
    var x;
    if (e.target.closest('.wp-menu-btn')) { menu(); return; }
    if (!e.target.closest('#wp-menu')) menu(true);
    if ((x = e.target.closest('[data-pick]'))) { pick = +x.dataset.pick; all('[data-pick]').forEach(function (b) { b.setAttribute('aria-pressed', String(b === x)); }); $('.wp-pair').innerHTML = pairCard(); return; }
    if (e.target.closest('[data-next]')) { var notes = all('.wp-stack blockquote'), at = notes.findIndex(function (n) { return !n.hidden; }), to = (at + 1) % notes.length; notes[at].hidden = true; notes[to].hidden = false; $('.wp-turn span').textContent = (to + 1) + ' of ' + notes.length; return; }
    if ((x = e.target.closest('[data-wpv]'))) { if (e.button || e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); go(x.dataset.wpv); return; }
    if ((x = e.target.closest('[data-open]'))) {
      if (x.hasAttribute('data-pair')) { state.idea = pairAsk(); state.ideaName = pairs[pick].name; }
      else if (x.dataset.like) { state.idea = 'something like "' + x.dataset.like + '"'; state.ideaName = x.dataset.like; }
      keep(); open(x);
    }
    if (e.target.closest('[data-close]') || e.target.id === 'wp-drawer') $('#wp-drawer').close();
    if ((x = e.target.closest('[data-drop]'))) { state.flight.splice(+x.dataset.drop, 1); board(); $('.wp-msg').textContent = ''; }
    if ((x = e.target.closest('[data-day]'))) { $('#wp-date').value = ''; setDay(x.dataset.day); }
    if ((x = e.target.closest('[data-view]')) && x.tagName === 'BUTTON') {
      all('.wp-views button').forEach(function (b) { b.setAttribute('aria-pressed', String(b === x)); });
      $('.wp-cards').dataset.view = state.view = x.dataset.view;
    }
    keep();
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && $('.wp-mast nav.is-open')) { menu(true); $('.wp-menu-btn').focus(); } });
  document.addEventListener('submit', function (e) {
    if (e.target.id !== 'wp-pick') return;
    e.preventDefault();
    var pair = chosen(), msg = $('.wp-msg');
    if (state.flight.some(function (p) { return p[0] === pair[0] && p[1] === pair[1]; })) msg.textContent = 'That pairing is already in your flight.';
    else if (state.flight.length > 2) msg.textContent = 'Your flight holds three. Remove one to add another.';
    else { state.flight.push(pair); keep(); board(); msg.textContent = 'Added. ' + state.flight.length + ' of 3 in your flight.'; }
  });
  if ($('#wp-pick')) { readout(); board(); }
  document.addEventListener('change', function (e) { if (/^wp-(cake|fill)$/.test(e.target.name)) { readout(); $('.wp-msg').textContent = ''; } if (e.target.id === 'wp-date') { setDay(e.target.value); keep(); } });
  $('#wp-drawer').addEventListener('close', function () { if (last) last.focus(); });
})();
