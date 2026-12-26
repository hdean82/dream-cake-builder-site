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
  var state = { flight: [], date: '', view: 'shelf' };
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
  var photo = function (g, cls) { return '<span class="wp-pic ' + (cls || '') + '"><img src="' + esc(g.url) + '" alt="' + esc(g.title || (g.sample ? 'Sample cake photo' : 'A cake by ' + name)) + '">' + (g.sample ? '<span class="wp-tag">Sample Photo</span>' : '') + '</span>'; };
  var btn = function (label, attrs, solid) { return '<button type="button" class="wp-btn' + (solid ? ' wp-btn-solid' : '') + '" ' + (attrs || '') + '>' + label + '</button>'; };
  var ask = D.accepting ? btn('Start a Request', 'data-open', true) : '';

  function flightTray() {
    var out = '';
    for (var i = 0; i < 3; i++) {
      var f = state.flight[i];
      out += f
        ? '<li class="wp-well is-full"><span class="wp-slice" style="--c:' + color(f[0]) + ';--f:' + color(f[1] || f[0]) + '"></span><span class="wp-well-t"><b>' + esc(f[0]) + '</b>' + (f[1] ? '<span>with ' + esc(f[1]) + '</span>' : '') + '</span><button type="button" class="wp-x" data-drop="' + i + '" aria-label="Remove ' + esc(f[0]) + '">Remove</button></li>'
        : '<li class="wp-well"><span class="wp-slice is-empty"></span><span class="wp-well-t"><span>Open Spot ' + (i + 1) + '</span></span></li>';
    }
    return out;
  }
  var opts = function (g, key) { return '<fieldset><legend>' + esc(g.t) + '</legend><div class="wp-opts">' + g.items.map(function (x, i) { return '<label><input type="radio" name="wp-' + key + '" value="' + esc(x) + '"' + (i ? '' : ' checked') + '><span>' + esc(x) + '</span></label>'; }).join('') + '</div></fieldset>'; };

  function strip() {
    var out = '';
    for (var n = lead; n < lead + 21; n++) {
      var d = day(n), v = iso(d), off = (D.closed || []).indexOf(v) > -1, full = (D.full || []).indexOf(v) > -1;
      out += '<button type="button" class="wp-day" data-day="' + v + '" aria-pressed="false"' + (off ? ' disabled' : '') + ' aria-label="' + say(v) + (off ? ', closed' : full ? ', booked, waitlist' : '') + '"><span>' + d.toLocaleDateString('en-US', { weekday: 'short' }) + '</span><b>' + d.getDate() + '</b><span>' + (off ? 'Closed' : full ? 'Booked' : d.toLocaleDateString('en-US', { month: 'short' })) + '</span></button>';
    }
    return out;
  }

  function slice(extra) {
    if (extra) return extra;
    if (!state.flight.length) return '';
    return 'to talk about these pairings: ' + state.flight.map(function (f) { return f[0] + (f[1] ? ' with ' + f[1] : ''); }).join('; ');
  }

  var last;
  function open(extra, from) {
    var u = new URL(D.reqUrl, location.href), s = slice(extra).slice(0, 240);
    u.searchParams.set('embed', '1');
    if (s) u.searchParams.set('slice', s);
    if (state.date) u.searchParams.set('date', state.date);
    last = from;
    var dr = $('#wp-drawer');
    var fr = dr.querySelector('iframe');
    if (fr.getAttribute('src') !== u.href) fr.src = u.href;
    dr.showModal();
  }

  function build() {
    var about = String(D.about || '').split(/\n\s*\n/).filter(Boolean).slice(0, 3);
    var revs = (D.reviews || []).filter(function (r) { return r.body; }).slice(0, 3);
    var faq = D.faq || [];
    var nav = [['#wp-flight', 'Flight', cake], ['#wp-days', 'Dates', 1], ['#wp-shelf', 'Cakes', gal.length], ['#wp-baker', 'Baker', about.length], ['#wp-faq', 'Questions', faq.length]].filter(function (x) { return x[2] && (!x[2].items || x[2].items.length); });
    var links = [];
    (D.links || []).forEach(function (l) { links.push('<a href="' + l[1] + '">' + esc(l[0]) + '</a>'); });
    if (D.policies) links.push('<a href="' + esc(D.policies) + '">Policies</a>');
    (D.social || []).forEach(function (s) { links.push('<a href="' + esc(s[1]) + '" target="_blank" rel="noopener">' + esc(s[0]) + '</a>'); });
    if (D.email) links.push('<a href="mailto:' + esc(D.email) + '">Email Us</a>');
    var mark = D.logo ? '<img class="wp-logo" alt="" src="' + esc(D.logo) + '">' : '';
    var row = function (k, v) { return v ? '<div><dt>' + k + '</dt><dd>' + v + '</dd></div>' : ''; };

    document.body.innerHTML = '<a class="wp-skip" href="#wp-main">Skip to Content</a>' +
      (D.ann ? '<p class="wp-ann">' + esc(D.ann) + '</p>' : '') +
      '<header class="wp-mast">' + mark + '<div class="wp-id"><p class="wp-name">' + esc(name) + '</p>' + (D.baker ? '<p class="wp-by">Baked by ' + esc(D.baker) + '</p>' : '') + '</div>' + (D.accepting ? btn('Request', 'data-open') : '') +
      '<nav aria-label="Sections">' + nav.map(function (x) { return '<a href="' + x[0] + '">' + x[1] + '</a>'; }).join('') + '</nav></header>' +
      '<main id="wp-main">' +
      '<section class="wp-hero"><h1>' + esc(D.tagline || 'Cakes From a Warm Kitchen') + '</h1><figure>' + photo(hero, 'wp-hero-pic') + '</figure><div class="wp-hero-side">' +
      (D.intro ? '<p class="wp-lead">' + esc(D.intro) + '</p>' : '') +
      '<dl class="wp-facts">' + row('Notice', 'At Least ' + lead + ' Days') + row('Pickup', esc(D.place || D.area || 'Details With Your Order')) + row('Delivery', D.delivery ? 'Quoted Separately' : '') + '</dl>' +
      (D.accepting ? ask : '<p class="wp-closed">' + esc(name) + ' is not taking new requests right now.</p>') + '</div></section>' +

      (cake && cake.items.length ? '<section class="wp-panel" id="wp-flight"><h2>Build a Tasting Flight</h2><p class="wp-sub">Gather up to three pairings you are curious about. ' + esc(first || name) + ' will confirm what can be tasted.</p><div class="wp-flight"><form id="wp-pick">' + opts(cake, 'cake') + (fill && fill.items.length ? opts(fill, 'fill') : '') + '<button type="submit" class="wp-btn">Add to the Board</button><p class="wp-msg" role="status"></p></form><div class="wp-board"><ol id="wp-wells">' + flightTray() + '</ol>' + (D.accepting ? btn('Send This Flight', 'data-open data-flight', true) : '') + '</div></div></section>' : '') +

      '<section id="wp-days" class="wp-sec"><h2>Pickup Window</h2><p class="wp-sub">The next ' + lead + ' days are too soon to bake. Choose a day from ' + say(iso(day(lead))) + ' on.</p><div class="wp-strip" role="group" aria-label="Choose a day">' + strip() + '</div><p class="wp-other"><label for="wp-date">Later Date</label><input type="date" id="wp-date" min="' + iso(day(lead)) + '"></p><p class="wp-chosen" role="status">No day chosen yet.</p>' + (D.accepting ? btn('Request This Day', 'data-open data-needday disabled') : '') + '</section>' +

      (gal.length ? '<section id="wp-shelf" class="wp-sec"><div class="wp-head"><h2>' + (sampleGal ? 'Cake Ideas' : 'From the Kitchen') + '</h2><div class="wp-views" role="group" aria-label="View">' + btn('Shelf', 'data-view="shelf" aria-pressed="true"') + btn('List', 'data-view="list" aria-pressed="false"') + '</div></div>' +
        (sampleGal ? '<p class="wp-sub">Sample photos to spark ideas, not cakes made by ' + esc(name.replace(/\.$/, '')) + '.</p>' : '') +
        '<ul class="wp-cards" data-view="shelf">' + gal.map(function (g) { return '<li>' + photo(g) + '<div class="wp-card-t">' + (g.title ? '<h3>' + esc(g.title) + '</h3>' : '') + (g.line ? '<p>' + esc(g.line) + '</p>' : '') + (D.accepting ? btn('Ask About This', 'data-open data-like="' + esc(g.title || 'this cake') + '"') : '') + '</div></li>'; }).join('') + '</ul></section>' : '') +

      (about.length ? '<section id="wp-baker" class="wp-panel wp-baker"><h2>From ' + esc(first || name) + '’s Kitchen</h2>' + (D.persona || D.aboutImg ? photo(D.persona ? sample('honey', '', '') : { url: D.aboutImg }, 'wp-baker-pic') : '') + '<div>' + about.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') + '</div></section>' : '') +

      (revs.length ? '<section class="wp-sec"><h2>Notes Left on the Counter</h2><div class="wp-notes">' + revs.map(function (r) { return '<blockquote><p>' + esc(r.body) + '</p><footer>' + esc(r.name) + (r.cake ? '<span>' + esc(r.cake) + '</span>' : '') + '</footer></blockquote>'; }).join('') + '</div></section>' : '') +

      (faq.length ? '<section id="wp-faq" class="wp-sec wp-faq"><h2>Good Questions</h2>' + faq.map(function (f) { return '<details><summary>' + esc(f.q) + '</summary><p>' + esc(f.a) + '</p></details>'; }).join('') + '</section>' : '') +
      '</main>' +
      '<footer class="wp-foot"><p class="wp-foot-name">' + esc(name) + '</p><dl class="wp-facts">' + row('Where', esc(D.place || D.area || '')) + row('When', esc(D.hours || '')) + row('Orders', 'At Least ' + lead + ' Days Ahead') + row('Delivery', D.delivery ? 'Quoted Separately' : '') + '</dl>' +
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
    $('.wp-chosen').textContent = bad ? 'That day is not open. Please choose another.' : !v ? 'No day chosen yet.' : say(v) + (full ? ' is booked. You can ask to join the waitlist.' : ' chosen. ' + name.replace(/\.$/, '') + ' will confirm it.');
    var go = $('[data-needday]'); if (go) go.disabled = !state.date;
  }

  build();
  document.addEventListener('click', function (e) {
    var x;
    if ((x = e.target.closest('[data-open]'))) open(x.dataset.like ? 'something like "' + x.dataset.like + '"' : '', x);
    if (e.target.closest('[data-close]') || e.target.id === 'wp-drawer') $('#wp-drawer').close();
    if ((x = e.target.closest('[data-drop]'))) { state.flight.splice(+x.dataset.drop, 1); $('#wp-wells').innerHTML = flightTray(); $('.wp-msg').textContent = ''; }
    if ((x = e.target.closest('[data-day]'))) { $('#wp-date').value = ''; setDay(x.dataset.day); }
    if ((x = e.target.closest('[data-view]')) && x.tagName === 'BUTTON') {
      all('.wp-views button').forEach(function (b) { b.setAttribute('aria-pressed', String(b === x)); });
      $('.wp-cards').dataset.view = x.dataset.view;
    }
  });
  document.addEventListener('submit', function (e) {
    if (e.target.id !== 'wp-pick') return;
    e.preventDefault();
    var c = e.target.querySelector('[name=wp-cake]:checked'), f = e.target.querySelector('[name=wp-fill]:checked'), pair = [c.value, f ? f.value : ''], msg = $('.wp-msg');
    if (state.flight.some(function (p) { return p[0] === pair[0] && p[1] === pair[1]; })) msg.textContent = 'That pairing is already on the board.';
    else if (state.flight.length > 2) msg.textContent = 'The board holds three. Remove one to add another.';
    else { state.flight.push(pair); $('#wp-wells').innerHTML = flightTray(); msg.textContent = 'Added. ' + state.flight.length + ' of 3 on the board.'; }
  });
  document.addEventListener('change', function (e) { if (e.target.id === 'wp-date') setDay(e.target.value); });
  $('#wp-drawer').addEventListener('close', function () { if (last) last.focus(); });
})();
