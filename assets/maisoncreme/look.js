/* Maison de la Crème layouts: The Spread (?mv=spread), The Archive (?mv=archive) and Separate Pages (?mv=pages, which is
   ?view=home, gallery, menu, about and request). No prices, no finish picker, no theme switcher, no made-up reviews or questions for a real baker. */
(function () {
  'use strict';
  var D = window.DCB_MAISONCREME;
  /* Preview only (the Test Client with &stock=1): a made-up bakery. A real baker never sees these words. */
  if (D.preview && D.stock) {
    Object.assign(D, {
      name: 'Maison de la Crème', baker: 'Camille Moreau', tagline: 'Buttercream cakes with a Paris heart.',
      intro: 'Soft piping, fresh flowers and ribbon details for weddings, birthdays and Sunday celebrations.',
      about: 'I’m Camille. I learned to pipe at my grandmother’s kitchen table, and I still make every border by hand.\n\nEach cake is baked for one date and one table.',
      ann: 'Now Taking Spring Orders', area: '', hours: 'Pickup Thursday to Saturday, 10:00 AM to 4:00 PM',
      logo: '', phone: '', email: '', social: [], diet: {}, minDays: 0, full: [], brand: true, accepting: true, delivery: true, policies: '',
      flav: [{ t: 'Cake', items: ['Vanilla Bean', 'Lemon', 'Pistachio', 'Chocolate', 'Strawberry'] }, { t: 'Filling', items: ['Vanilla Mascarpone', 'Raspberry Preserve', 'Lemon Curd', 'Salted Caramel', 'Chocolate Ganache'] }],
      reviews: [
        { name: 'Margaux R.', cake: 'Garden Wedding', body: 'It looked like it came out of a shop window in Paris, and it tasted even better.' },
        { name: 'Theo and Jules', cake: '40th Birthday', body: 'Every ribbon and border was perfect. Nobody wanted to make the first cut.' }],
      faq: [{ q: 'How Far Ahead Should I Ask?', a: 'At least 7 days. Weddings are happiest with a few months.' }, { q: 'When Can I Pick Up?', a: 'Thursday to Saturday. Delivery is quoted separately.' }, { q: 'What About Allergies?', a: 'Tell us about every allergy on your request, including for your guests.' }]
    });
    D.closed = []; for (var c = 0; c < 180; c++) { var cd = new Date(); cd.setDate(cd.getDate() + c); if (cd.getDay() < 4) D.closed.push(cd.getFullYear() + '-' + String(cd.getMonth() + 1).padStart(2, '0') + '-' + String(cd.getDate()).padStart(2, '0')); }
    document.title = 'Maison de la Crème · Custom Cakes';
  }
  /* A baker's site shows the layout they saved. ?mv= works on the Test Client preview only. */
  var edition = (D.preview && new URL(location.href).searchParams.get('mv')) || D.edition;
  if (edition !== 'archive' && edition !== 'pages') edition = 'spread';
  var paged = edition === 'pages';

  var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var all = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var lead = D.minDays > 7 ? D.minDays : 7;
  var iso = function (d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  var part = function (v, o) { return new Date(v + 'T12:00').toLocaleDateString('en-US', o); };
  var say = function (v) { return part(v, { weekday: 'short', month: 'short', day: 'numeric' }); };
  var name = D.name || 'Our Bakery';
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var accepting = D.accepting !== false;

  /* ---------- Cakes ---------- */
  var CATS = [['weddings', 'Weddings', /wedding|vow|bridal|engage|anniversar/i], ['birthdays', 'Birthdays', /birthday|bday|\bturns?\b/i], ['celebrations', 'Celebrations', /./]];
  var catOf = function (t) { return CATS.filter(function (c) { return c[2].test(t); })[0] || CATS[2]; };
  var s = function (f, cat, title) { return { url: '/assets/' + f + '.webp', cat: cat, title: title, sample: true }; };
  var SAMPLES = [
    s('sugarbow/stock/ribbon', 'birthdays', 'Pink Ribbon Round'),
    s('atelier/stock/cake-02', 'weddings', 'Garden Rosette Tiers'),
    s('atelier/stock/cake-05', 'weddings', 'Violet Ribbon Tiers'),
    s('sugarbow/stock/cherry-tiers', 'birthdays', 'Cherry Vintage Piping'),
    s('atelier/stock/cake-06', 'celebrations', 'Ivory Ridged Cake'),
    s('botanical/stock/minis', 'celebrations', 'Trio of Little Cakes')
  ];
  var real = (D.gallery || []).map(function (g) { return { url: g.url, cat: catOf((g.tag || '') + ' ' + (g.title || ''))[0], title: g.title || 'A Cake by ' + name, sample: false }; });
  var looks = real.length ? real : D.noGallery ? [] : SAMPLES;
  var hero = D.hero ? { url: D.hero } : looks[0] || SAMPLES[0];

  /* ---------- Choices that survive a refresh ---------- */
  var SIZES = [24, 36, 50, 75];
  var shop = new URL(D.reqUrl, location.href).searchParams.get('shop') || name;
  var KEY = 'mcSelection:' + shop;
  var state = { look: '', cake: '', filling: '', servings: 0, tap: 0, date: '', cat: '', open: false };
  try { var kept = JSON.parse(sessionStorage.getItem(KEY)) || {}; Object.keys(state).forEach(function (k) { if (typeof kept[k] === typeof state[k]) state[k] = kept[k]; }); } catch (e) {}
  var save = function () { try { sessionStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} };
  var days = [];
  for (var i = lead; days.length < 9 && i < lead + 150; i++) { var d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + i); var v = iso(d); if ((D.closed || []).indexOf(v) < 0 && (D.full || []).indexOf(v) < 0) days.push(v); }
  if (days.indexOf(state.date) < 0) state.date = '';
  var servName = function (n) { return n + (n === 75 ? '+' : '') + ' Servings'; };

  /* ---------- Page pieces ---------- */
  var flav = (D.flav || []).filter(function (g) { return g && (g.items || []).length && !/frost|icing|finish|cover|butter ?cream|fondant/i.test(g.t || ''); });
  var kindOf = function (g) { return /fill/i.test(g.t) ? 'filling' : 'cake'; };
  var reviews = (D.reviews || []).filter(function (r) { return r && r.body; }).slice(0, 3);
  var faq = (D.faq || []).filter(function (f) { return f && f.q && f.a; }).slice(0, 6);
  var social = (D.social || []).filter(function (x) { return x && x[1] && /^https?:/i.test(x[1]); });
  var hasAbout = !!(D.about || reviews.length || faq.length), hasMenu = !!(flav.length || accepting);
  var has = { home: true, gallery: !!looks.length, menu: hasMenu, about: hasAbout, request: true };
  var links = [paged && ['home', 'Home'], looks.length && ['gallery', 'Our Cakes'], hasMenu && ['menu', flav.length ? 'Flavors' : 'Servings'], hasAbout && ['about', 'About'], accepting && ['request', 'Request']].filter(Boolean);
  function pageUrl(v) { var u = new URL(location.href); u.searchParams.set('view', v); return u.pathname + u.search; }
  var go = function (id, text, cls) { return '<a class="' + cls + '" href="' + (paged ? esc(pageUrl(id)) : '#mc-' + id) + '" data-mc-go="' + id + '">' + text + '</a>'; };
  var head = function (no, title, note) { return '<div class="mc-head">' + (edition === 'archive' ? '<p class="mc-file">Nº ' + no + '</p>' : '') + '<h2 tabindex="-1">' + title + '</h2>' + (note ? '<p>' + note + '</p>' : '') + '</div>'; };
  var cap = function (l) { return l && l.sample ? '<figcaption class="mc-capbar">Sample Photo</figcaption>' : ''; };
  var photo = function (l, lazy) { return '<figure class="mc-photo"><span class="mc-pic"><img src="' + esc(l.url) + '" alt="' + esc(l.title || 'A cake by ' + name) + '"' + (lazy ? ' loading="lazy"' : '') + '></span>' + cap(l) + '</figure>'; };

  var initials = name.replace(/^(the|maison)\s+/i, '').split(/\s+/).filter(function (w) { return !/^(de|la|le|du|des|of)$/i.test(w); }).map(function (w) { return w.replace(/^[^A-Za-zÀ-ÿ0-9]+/, '').charAt(0); }).filter(Boolean).slice(0, 2).join('').toUpperCase() || 'C';
  var seal = D.logo ? '<img class="mc-seal" src="' + esc(D.logo) + '" alt="">' : '<span class="mc-seal" aria-hidden="true">' + esc(initials) + '</span>';
  var nav = '<nav class="mc-nav" aria-label="Sections">' + links.map(function (l) { return go(l[0], l[1], 'mc-link'); }).join('') + '</nav>';
  var header = '<header class="mc-top"><div class="mc-awning" aria-hidden="true"></div>' + go('home', seal + '<span>' + esc(name) + '</span>', 'mc-brand') + nav + '</header>';
  var ann = D.ann ? '<p class="mc-ann">' + esc(D.ann) + '</p>' : '';
  var actions = '<div class="mc-actions">' + (accepting ? '<button type="button" class="mc-btn mc-solid" data-mc-go="request">Request a Cake</button>' : '') + (looks.length ? '<button type="button" class="mc-btn" data-mc-go="gallery">See Our Cakes</button>' : '') + '</div>';
  var words = '<h1 tabindex="-1">' + esc(D.tagline || 'Cakes made for your table.') + '</h1>' + (D.intro ? '<p>' + esc(D.intro) + '</p>' : '') + (D.area ? '<p class="mc-area">' + esc(D.area) + '</p>' : '') + actions;
  var home = '<section class="mc-hero" id="mc-home">' + ann + '<div class="mc-hero-in">' + photo(hero) + '<div class="mc-plate">' + words + '</div></div></section>';

  var cats = CATS.filter(function (c) { return looks.some(function (l) { return l.cat === c[0]; }); });
  function card(l, i) {
    return '<li class="mc-card" data-cat="' + l.cat + '">' + (edition === 'archive' ? '<span class="mc-tab">Nº ' + String(i + 1).padStart(2, '0') + '</span>' : '') + photo(l, i > 1) + '<h3>' + esc(l.title) + '</h3><p class="mc-cat">' + CATS.filter(function (c) { return c[0] === l.cat; })[0][1] + '</p></li>';
  }
  var gallery = looks.length ? '<section class="mc-sec mc-gallery" id="mc-gallery">' + head('1', 'Our Cakes', 'Tap a photo to see it bigger.') + (cats.length > 1 ? '<div class="mc-filters" role="group" aria-label="Filter cakes"><button type="button" data-mc-cat="">All</button>' + cats.map(function (c) { return '<button type="button" data-mc-cat="' + c[0] + '">' + c[1] + '</button>'; }).join('') + '</div>' : '') + '<ul class="mc-cards">' + looks.map(card).join('') + '</ul>' + (looks[0].sample ? '<p class="mc-note">Sample photos to spark ideas, not cakes made by ' + esc(name) + '.</p>' : '') + '</section>' : '';

  var carte = flav.length ? '<div class="mc-carte">' + flav.map(function (g) {
    var k = kindOf(g);
    return '<div><h3>' + (k === 'filling' ? 'Fillings' : 'Cake Flavors') + '</h3><ul>' + g.items.map(function (f) {
      var tags = D.diet && D.diet[f] && D.diet[f].length ? '<small>' + esc(D.diet[f].join(', ')) + '</small>' : '';
      return '<li>' + (accepting ? '<button type="button" data-mc-flav="' + k + '" data-name="' + esc(f) + '" aria-pressed="false"><span>' + esc(f) + tags + '</span><i aria-hidden="true"></i></button>' : '<span class="mc-flat">' + esc(f) + tags + '</span>') + '</li>';
    }).join('') + '</ul></div>';
  }).join('') + '</div>' : '';
  var servings = accepting ? '<div class="mc-servings" id="mc-servings"><h3>How Many Servings?</h3><div class="mc-sizes" role="group" aria-label="Servings">' + SIZES.map(function (n) { return '<button type="button" data-mc-size="' + n + '" aria-pressed="false">' + n + (n === 75 ? '+' : '') + '</button>'; }).join('') + '</div><p class="mc-size-note" role="status"></p></div>' : '';
  var menu = hasMenu ? '<section class="mc-sec mc-menu" id="mc-menu">' + head('2', flav.length ? 'Flavors and Fillings' : 'Servings', flav.length && accepting ? 'Tap what you love. It goes on your request.' : '') + carte + servings + '</section>' : '';
  var about = hasAbout ? '<section class="mc-sec mc-about" id="mc-about">' + head('3', D.baker ? 'Meet ' + esc(String(D.baker).split(' ')[0]) : 'About Our Bakery') + (D.aboutImg ? photo({ url: D.aboutImg, title: D.baker || name }, true) : '') + String(D.about || '').split(/\n+/).filter(Boolean).map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') +
    reviews.map(function (r) { return '<blockquote><p>' + esc(r.body) + '</p><cite>' + esc(r.name) + (r.cake ? ', ' + esc(r.cake) : '') + '</cite></blockquote>'; }).join('') +
    (faq.length ? '<div class="mc-faq">' + faq.map(function (f) { return '<details><summary>' + esc(f.q) + '</summary><p>' + esc(f.a) + '</p></details>'; }).join('') + '</div>' : '') + '</section>' : '';
  var row = function (label, key, to) { return '<div><dt>' + label + '</dt><dd><button type="button" data-mc-go="' + to + '" data-mc-row="' + key + '"></button></dd></div>'; };
  var hasKind = function (k) { return flav.some(function (g) { return kindOf(g) === k; }); };
  var thuSat = days.length && days.every(function (v) { return [4, 5, 6].indexOf(new Date(v + 'T12:00').getDay()) > -1; });
  var request = accepting
    ? '<section class="mc-sec mc-request" id="mc-request">' + head('4', 'Request Your Cake') + '<div class="mc-ticket">' + (looks.length ? '<div class="mc-chosen"></div>' : '') + '<dl>' + row('Servings', 'servings', 'menu') + (hasKind('cake') ? row('Flavor', 'cake', 'menu') : '') + (hasKind('filling') ? row('Filling', 'filling', 'menu') : '') + '</dl>' +
      '<p class="mc-rules">' + (thuSat ? 'Pickup Thursday to Saturday. ' : '') + 'Please ask at least ' + lead + ' days ahead.' + (D.delivery ? ' Delivery is quoted separately.' : '') + ' Replies go to the email you enter.</p>' +
      (days.length ? '<h3 id="mc-days-t">Pickup Day</h3><div class="mc-days" role="group" aria-labelledby="mc-days-t">' + days.map(function (v) { return '<button type="button" data-mc-day="' + v + '" aria-pressed="false" aria-label="' + say(v) + '"><b>' + part(v, { month: 'short', day: 'numeric' }) + '</b><span>' + part(v, { weekday: 'short' }) + '</span></button>'; }).join('') + '</div>' : '') +
      '<button type="button" class="mc-btn mc-solid mc-continue" data-mc-open>Review and Request</button></div><div class="mc-formbox" hidden></div></section>'
    : '<section class="mc-sec mc-request" id="mc-request"><p class="mc-closed">' + esc(name) + ' is not taking new requests right now.</p></section>';
  var footer = '<footer class="mc-foot"><div class="mc-awning" aria-hidden="true"></div>' + seal + '<p class="mc-foot-name">' + esc(name) + '</p>' + (D.hours ? '<p>' + esc(D.hours) + '</p>' : '') + (D.phone ? '<p><a href="tel:' + esc(String(D.phone).replace(/[^\d+]/g, '')) + '">' + esc(D.phone) + '</a></p>' : '') + (D.email ? '<p><a href="mailto:' + esc(D.email) + '">' + esc(D.email) + '</a></p>' : '') + (social.length ? '<p class="mc-social">' + social.map(function (x) { return '<a href="' + esc(x[1]) + '" rel="noopener">' + esc(x[0]) + '</a>'; }).join('') + '</p>' : '') + (D.policies ? '<p><a href="' + esc(D.policies) + '">Policies</a></p>' : '') + (D.brand === false ? '' : '<p><a href="https://www.dreamcakebuilder.com" rel="noopener">Sprinkled With Love by Dream Cake Builder</a></p>') + '</footer>';

  document.body.classList.add('mc-' + edition);
  var next = function (id, text) { return accepting && has[id] ? '<div class="mc-next"><button type="button" class="mc-btn mc-solid" data-mc-go="' + id + '">' + text + '</button></div>' : ''; };
  var view = function (v, inner) { return inner ? '<div data-mc-view="' + v + '">' + inner + '</div>' : ''; };
  var main = paged
    ? view('home', home) + view('gallery', gallery && gallery + next(hasMenu ? 'menu' : 'request', hasMenu ? 'Next: Choose Flavors' : 'Continue to Your Request')) + view('menu', menu && menu + next('request', 'Continue to Your Request')) + view('about', about) + view('request', request)
    : home + gallery + menu + about + request;
  document.body.innerHTML = header + '<main>' + main + '</main>' + footer;

  /* ---------- Moving around ---------- */
  function viewNow() { var v = new URL(location.href).searchParams.get('view'); return has[v] ? v : 'home'; }
  function showView() {
    var v = viewNow();
    all('[data-mc-view]').forEach(function (e) { e.hidden = e.dataset.mcView !== v; });
    all('.mc-link').forEach(function (a) { if (a.dataset.mcGo === v) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    frame();
  }
  function goTo(id) {
    var to;
    if (paged) {
      var v = has[id] ? id : 'home';
      if (v !== viewNow() || !new URL(location.href).searchParams.get('view')) history.pushState(history.state, '', pageUrl(v));
      showView(); scrollTo(0, 0);
      var h = $('[data-mc-view="' + v + '"] ' + (v === 'home' ? 'h1' : 'h2')); if (h) h.focus({ preventScroll: true });
    } else if ((to = document.getElementById('mc-' + id))) to.scrollIntoView({ behavior: still ? 'auto' : 'smooth' });
  }
  if (paged) addEventListener('popstate', function () { shut(false); showView(); scrollTo(0, 0); });

  /* ---------- Order form ---------- */
  var lookNamed = function () { return looks.filter(function (l) { return l.title === state.look; })[0]; };
  function formUrl() {
    var u = new URL(D.reqUrl, location.href), l = lookNamed(), want = l ? 'something like "' + l.title + '"' : '';
    var taste = state.cake ? state.cake + ' cake' + (state.filling ? ' with ' + state.filling + ' filling' : '') : state.filling ? 'a cake with ' + state.filling + ' filling' : '';
    if (taste) want = !want ? taste : state.cake ? want + ', in ' + taste : want + ', with ' + state.filling + ' filling';
    u.searchParams.set('embed', '1');
    if (want) u.searchParams.set('slice', want.slice(0, 400));
    if (state.servings) { u.searchParams.set('guests', String(state.servings)); if (state.tap) u.searchParams.set('gt', String(state.tap)); }
    if (state.date) u.searchParams.set('date', state.date);
    return u.href;
  }
  function frame() {
    var box = $('.mc-formbox'); if (!box || !state.open || (paged && viewNow() !== 'request')) return;
    var u = formUrl(), f = $('#mc-form');
    box.hidden = false; $('.mc-continue').hidden = true;
    if (f && f.getAttribute('src') === u) return;
    if (f) f.remove();
    f = document.createElement('iframe'); f.id = 'mc-form'; f.title = 'Cake request form for ' + name; f.src = u; box.appendChild(f);
  }
  addEventListener('message', function (e) { var f = $('#mc-form'); if (f && e.source === f.contentWindow && e.data && e.data.type === 'dcb-form-height' && e.data.h > 200 && f.offsetParent) f.style.height = e.data.h + 'px'; });

  function paint() {
    var shown = { servings: state.servings ? servName(state.servings) : '', cake: state.cake, filling: state.filling };
    all('[data-mc-row]').forEach(function (e) { var t = shown[e.dataset.mcRow]; e.textContent = t || 'Choose'; e.classList.toggle('mc-empty', !t); });
    all('[data-mc-flav]').forEach(function (b) { b.setAttribute('aria-pressed', String(state[b.dataset.mcFlav] === b.dataset.name)); });
    all('[data-mc-size]').forEach(function (b) { b.setAttribute('aria-pressed', String(+b.dataset.mcSize === state.servings)); });
    all('[data-mc-day]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.mcDay === state.date)); });
    all('[data-mc-cat]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.mcCat === state.cat)); });
    all('.mc-card').forEach(function (e) { e.hidden = !!state.cat && e.dataset.cat !== state.cat; });
    var note = $('.mc-size-note'); if (note) note.textContent = state.servings ? 'About ' + servName(state.servings) + '. Your quote confirms the tiers.' : 'Choose about how many people you will serve.';
    var box = $('.mc-chosen');
    if (box) { var l = lookNamed(); box.innerHTML = l ? photo(l) + '<div><h3>' + esc(l.title) + '</h3><button type="button" class="mc-text" data-mc-go="gallery">Change Cake</button><button type="button" class="mc-text" data-mc-drop>Remove This Idea</button></div>' : '<button type="button" class="mc-btn" data-mc-go="gallery">Choose a Cake Photo</button>'; }
    save(); frame();
  }

  /* ---------- Bigger cake view ---------- */
  var list = [], at = 0, box = null, back = null, held = [], startX = null;
  function fill() {
    var l = looks[list[at]];
    $('.mc-box-count', box).textContent = (at + 1) + ' of ' + list.length;
    var img = $('.mc-box-img', box); img.src = l.url; img.alt = l.title;
    $('.mc-box-sample', box).hidden = !l.sample;
    $('.mc-box-title', box).textContent = l.title;
    $('.mc-box-cat', box).textContent = CATS.filter(function (c) { return c[0] === l.cat; })[0][1];
    box.setAttribute('aria-label', l.title);
  }
  function turn(by) { at = (at + by + list.length) % list.length; fill(); }
  function open(card) {
    var cards = all('.mc-card');
    list = cards.map(function (c, i) { return c.hidden ? -1 : i; }).filter(function (i) { return i > -1; });
    at = Math.max(0, list.indexOf(cards.indexOf(card))); back = card;
    box = document.createElement('div'); box.className = 'mc-box'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true');
    box.innerHTML = '<div class="mc-box-in"><div class="mc-box-top"><p class="mc-box-count" role="status"></p><button type="button" class="mc-box-close" aria-label="Close">×</button></div>' +
      '<div class="mc-box-stage"><img class="mc-box-img" alt=""></div><p class="mc-box-sample">Sample Photo</p><h2 class="mc-box-title"></h2><p class="mc-box-cat"></p>' +
      (accepting ? '<button type="button" class="mc-box-use">' + (D.inspo ? 'Use as Inspiration' : 'Request a Cake Like This') + '</button>' : '') +
      (list.length > 1 ? '<div class="mc-box-turn"><button type="button" data-mc-turn="-1">← Previous</button><button type="button" data-mc-turn="1">Next →</button></div>' : '') + '</div>';
    held = Array.prototype.filter.call(document.body.children, function (e) { return !e.inert; });
    held.forEach(function (e) { e.inert = true; });
    document.body.appendChild(box); document.documentElement.classList.add('mc-locked');
    fill(); $('.mc-box-close', box).focus({ preventScroll: true });
    var stage = $('.mc-box-stage', box);
    stage.addEventListener('touchstart', function (e) { startX = e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true });
    stage.addEventListener('touchend', function (e) { if (startX === null || list.length < 2) return; var dx = e.changedTouches[0].clientX - startX; startX = null; if (Math.abs(dx) > 48) turn(dx < 0 ? 1 : -1); }, { passive: true });
  }
  function shut(refocus) {
    if (!box) return;
    box.remove(); box = null; document.documentElement.classList.remove('mc-locked');
    held.forEach(function (e) { e.inert = false; }); held = [];
    if (refocus && back && back.isConnected) back.focus({ preventScroll: true });
  }
  all('.mc-card').forEach(function (c) { c.tabIndex = 0; c.setAttribute('role', 'button'); c.setAttribute('aria-haspopup', 'dialog'); c.onclick = function () { open(c); }; });

  document.addEventListener('click', function (e) {
    var x;
    if (box) {
      if (e.target.closest('.mc-box-close') || e.target === box) shut(true);
      else if ((x = e.target.closest('[data-mc-turn]'))) turn(+x.dataset.mcTurn);
      else if (e.target.closest('.mc-box-use')) { state.look = looks[list[at]].title; shut(false); paint(); goTo('request'); }
      return;
    }
    if ((x = e.target.closest('[data-mc-go]'))) {
      if (x.tagName === 'A' && (e.metaKey || e.ctrlKey || e.shiftKey)) return;
      e.preventDefault(); goTo(x.dataset.mcGo);
      /* Servings share the flavors page, so the Servings line lands on the buttons. */
      if (x.dataset.mcRow === 'servings') { var sv = $('#mc-servings'); if (sv) sv.scrollIntoView(); }
      return;
    }
    if ((x = e.target.closest('[data-mc-cat]'))) state.cat = x.dataset.mcCat;
    else if ((x = e.target.closest('[data-mc-flav]'))) { var k = x.dataset.mcFlav; state[k] = state[k] === x.dataset.name ? '' : x.dataset.name; }
    else if ((x = e.target.closest('[data-mc-size]'))) { state.servings = +x.dataset.mcSize === state.servings ? 0 : +x.dataset.mcSize; state.tap = Date.now(); }
    else if ((x = e.target.closest('[data-mc-day]'))) state.date = x.dataset.mcDay === state.date ? '' : x.dataset.mcDay;
    else if (e.target.closest('[data-mc-open]')) state.open = true;
    else if (e.target.closest('[data-mc-drop]')) state.look = '';
    else return;
    paint();
  });
  document.addEventListener('keydown', function (e) {
    if (!box) { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('.mc-card')) { e.preventDefault(); open(e.target); } return; }
    if (e.key === 'Escape') shut(true);
    else if (e.key === 'ArrowLeft' && list.length > 1) turn(-1);
    else if (e.key === 'ArrowRight' && list.length > 1) turn(1);
    else if (e.key === 'Tab') { var f = box.querySelectorAll('button'), first = f[0], last = f[f.length - 1]; if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); } else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); } }
  });
  paint();
  if (paged) showView();
})();
