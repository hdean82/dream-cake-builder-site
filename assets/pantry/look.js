/* Warm Pantry look. No prices, no finish picker, no theme switcher, no made-up reviews or questions for a real baker. */
(function () {
  'use strict';
  var D = window.DCB_PANTRY;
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
  var keep = function () { try { sessionStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} };
  function urlFor(v) { var u = new URL(location.href); u.hash = ''; if (v === 'home') u.searchParams.delete('wp'); else u.searchParams.set('wp', v); return u.pathname + u.search; }
  var name = D.name;
  var ST = '/assets/pantry/stock/';
  var sample = function (f, title, line) { return { url: ST + f + '.webp', title: title, line: line, sample: true }; };
  var sampleGal = !D.gallery.length && !D.noGallery;
  var gal = sampleGal ? [sample('figs', 'Brown Butter and Fig', 'Gatherings'), sample('honey', 'Honey Chamomile', 'Birthdays'), sample('pears', 'Spiced Pear Caramel', 'Gatherings'), sample('cupcakes', 'Orange and Toasted Oat', 'Cupcakes'), sample('wheat', 'Wheat Stem Wedding', 'Weddings'), sample('flight', 'Four Slices, Four Fillings', 'Tastings')] : D.gallery;
  var hero = D.hero ? { url: D.hero } : D.noStock ? null : sample('figs', '', '');

  function color(x) {
    var k = [[/chocolate|fudge|mocha|cocoa/i, '#5A3A28'], [/lemon|citrus|passion/i, '#E8C25A'], [/berry|raspberr|strawberr|cherry|jam/i, '#A4404A'], [/fig|plum|currant|blueberr/i, '#6E4256'], [/carrot|spice|pumpkin|ginger|chai/i, '#B97A3E'], [/caramel|honey|brown butter|maple/i, '#C48A45'], [/apple|pear|peach|apricot|orange/i, '#D9984F'], [/pistachio|matcha/i, '#94A26B'], [/vanilla|cream|almond|coconut|oat|buttermilk/i, '#E9D5A8']].filter(function (r) { return r[0].test(x); })[0];
    return k ? k[1] : '#D3B98C';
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

  var pickup = String(D.hours || '').replace(/^pickup\s+/i, '');
  function times() { var t = /(\d{1,2}(?::\d\d)?\s*[AP]M)\s*(?:to|-|–)\s*(\d{1,2}(?::\d\d)?\s*[AP]M)/i.exec(pickup); return t ? t[1] + '–' + t[2] : ''; }

  /* One line of pickup facts above the footer. Days come from the open calendar, times from the baker's own hours. */
  function facts() {
    var t = times(), days = openDays();
    var when = t && days ? days + ' ' + t : pickup || days;
    return [D.place || D.area, when, 'Order at Least ' + lead + ' Days Ahead', D.delivery ? 'Delivery Quoted Separately' : ''].filter(Boolean).map(function (x) { return '<span>' + esc(x) + '</span>'; }).join(' ');
  }

  /* What the customer has picked so far: a cake idea (a pairing or a photo) and the flight's flavors. The chosen day goes as &date=. */
  function slice() {
    var flight = state.flight.length ? 'to talk about these pairings: ' + state.flight.map(function (f) { return f[0] + (f[1] ? ' with ' + f[1] : ''); }).join('; ') : '';
    return [state.idea, flight].filter(Boolean).join('. I’d also like ');
  }
  function formUrl() {
    var u = new URL(D.reqUrl, location.href), s = slice().slice(0, 400);
    u.searchParams.set('embed', '1');
    if (s) u.searchParams.set('slice', s);
    if (state.date) u.searchParams.set('date', state.date);
    return u.href;
  }

  /* The editions (variants.js) draw the page from this data, the picks and the request address. */
  window.WPLayout({ D: D, state: state, keep: keep, esc: esc, iso: iso, day: day, say: say, lead: lead, gal: gal, hero: hero, sample: sample, cake: cake, fill: fill, color: color, crest: crest, facts: facts, times: times, urlFor: urlFor, formUrl: formUrl });
})();
