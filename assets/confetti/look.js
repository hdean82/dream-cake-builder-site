/* Confetti Pop look (Template 2), PREVIEW ONLY until the owner approves it. The behaviour is her approved page's own.
   No prices, no frosting or covering question, no made-up reviews. */
(function () {
  'use strict';
  var D = window.DCB_CONFETTI;
  var $ = function (s) { return document.querySelector(s); };
  var all = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var PALETTES = [['cherry', 'Cherry Coral'], ['berry', 'Berry Pop'], ['citrus', 'Citrus Zest']];
  var idx = Math.max(0, PALETTES.map(function (p) { return p[0]; }).indexOf(D.palette));
  var lead = D.minDays > 0 ? D.minDays : 7;
  var min = new Date(); min.setHours(0, 0, 0, 0); min.setDate(min.getDate() + lead);
  var minIso = min.getFullYear() + '-' + String(min.getMonth() + 1).padStart(2, '0') + '-' + String(min.getDate()).padStart(2, '0');
  var TIERS = { '1 Tier': [6], '2 Tiers': [4, 6], '3 Tiers': [4, 6, 8] };
  var groups = (D.flav || []).filter(function (g) { return g.u !== 'dozen' && !/frost|cover/i.test(g.t); }).slice(0, 4);
  var state = { tier: '', picks: groups.map(function () { return []; }), allergy: false, note: '', date: '' }, cal = null, ready = false;
  /* The picks stay through the full gallery, the back button and a reload. */
  var KEEP = 'cp-pick:' + String(D.reqUrl || '').replace(/^.*[?&]shop=([^&]*).*$/, '$1');

  function burst(x, y, count) {
    return; /* Dec 28: no flying confetti on taps, it was too much for wedding requests */
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var st = getComputedStyle(document.body), colors = ['--cp-primary', '--cp-accent', '--cp-pop'].map(function (v) { return st.getPropertyValue(v).trim(); }).concat('#FFFFFF');
    for (var i = 0; i < count; i++) (function (i) {
      var p = document.createElement('span'); p.className = 'cp-confetti-piece';
      p.style.left = x + 'px'; p.style.top = y + 'px'; p.style.backgroundColor = colors[i % 4];
      document.body.appendChild(p);
      var a = Math.random() * Math.PI * 2, v = 60 + Math.random() * 140, dx = Math.cos(a) * v, dy = Math.sin(a) * v - 60;
      p.animate([{ transform: 'translate(0,0) rotate(0deg) scale(1)', opacity: 1 }, { transform: 'translate(' + dx + 'px,' + (dy + 90) + 'px) rotate(' + (Math.random() - 0.5) * 540 + 'deg) scale(.7)', opacity: 0 }],
        { duration: 700 + Math.random() * 450, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'forwards' }).onfinish = function () { p.remove(); };
    })(i);
  }

  var isFill = function (g) { return /fill/i.test(g.t); };
  function dims(t) { return TIERS[t].map(function (n) { return n + '"'; }).join('+'); }
  /* servings only from the baker's own size list */
  function serves(t) {
    var sum = 0;
    for (var i = 0; i < TIERS[t].length; i++) {
      var d = TIERS[t][i] + '"', m = (D.serv || []).filter(function (s) { return String(s.n).replace(/\s/g, '') === d; })[0];
      if (!m) return '';
      sum += +m.s;
    }
    return sum ? 'Serves ~' + sum : '';
  }
  function tags(x) { var t = (D.diet || {})[x]; return Array.isArray(t) && t.length ? '<span class="cp-tags">' + t.slice(0, 5).map(function (n) { return '<span>' + esc(n) + '</span>'; }).join('') + '</span>' : ''; }

  /* Everything in the builder is optional: the link carries only what was actually picked. */
  function formUrl(like, img) {
    var u = new URL(D.reqUrl, location.href), sv = state.tier ? serves(state.tier) : '', picks = [].concat.apply([], state.picks);
    u.searchParams.set('pal', PALETTES[idx][0]);
    if (state.tier || picks.length) u.searchParams.set('slice', 'a ' + (state.tier ? ['', 'one', 'two', 'three'][TIERS[state.tier].length] + '-tier cake (' + dims(state.tier) + (sv ? ', serves about ' + sv.replace(/\D/g, '') : '') + ')' : 'cake') + (picks.length ? ', with ' + picks.join(', ') : ''));
    if (state.date) u.searchParams.set('date', state.date);
    /* The serving count goes in its own box on the form too, so it isn't typed again. */
    if (sv && parseInt(sv.replace(/^\D+/, ''), 10)) u.searchParams.set('guests', String(parseInt(sv.replace(/^\D+/, ''), 10)));
    if (like) u.searchParams.set('like', Array.from(like).slice(0, 80).join(''));
    if (img && /^https:/.test(img)) u.searchParams.set('img', img);
    var note = state.allergy ? state.note.trim() : '';
    if (note) u.hash = new URLSearchParams({ allergy: note }).toString();
    return u.href;
  }
  /* "Request a Cake Like This" in the bigger view goes straight to the order form with that photo. */
  document.addEventListener('cp-use', function (e) {
    var img = e.detail.card.querySelector('img');
    location.assign(formUrl(e.detail.title || 'this cake', img && img.src));
  });
  function render() {
    var sv = state.tier ? serves(state.tier) : '', picks = [].concat.apply([], state.picks), n = picks.length;
    var size = state.tier ? state.tier + ' (' + dims(state.tier) + ')' : '';
    $('#stickySummaryText').textContent = [size, sv, n ? (n === 1 ? '1 pick' : n + ' picks') : ''].filter(Boolean).join(' · ') || 'Nothing picked yet, and that is fine';
    $('#ticketTier').textContent = state.tier ? state.tier + ' · ' + dims(state.tier) : 'Open to Decide';
    $('#ticketServings').textContent = sv || 'Ask Us';
    $('#ticketFlavors').textContent = n ? picks.join(' · ') : 'Open to Decide';
    all('.cp-drop').forEach(function (d) { var c = d.querySelectorAll('.cp-flavor-tile.is-selected').length; d.querySelector('.cp-drop-count').textContent = c ? c + ' picked' : 'None yet'; });
    if (ready) try { sessionStorage.setItem(KEEP, JSON.stringify({ tier: state.tier, picks: state.picks, date: state.date })); } catch (e) {}
    var href = D.accepting ? formUrl() : '';
    all('.cp-go').forEach(function (a) { if (href) a.href = href; else a.removeAttribute('href'); });
  }

  var SW = ['#F7E7C4', '#5A3825', '#FF8FA3', '#FFE066', '#B83344', '#9B5DE5', '#2EC4B6', '#FFD166'];
  function dot(x, i) {
    var k = [[/funfetti|confetti|sprinkle|birthday/i, 'conic-gradient(#FF4D6D,#FFD166,#2EC4B6,#9B5DE5)'], [/cookie|oreo/i, '#6B6670'], [/chocolate|ganache|fudge|mocha/i, '#5A3825'], [/strawberr|raspberr|cherry/i, '#FF8FA3'], [/red velvet/i, '#B83344'], [/lemon|banana|pineapple/i, '#FFE066'], [/vanilla|cream|butter|coconut|almond/i, '#F7E7C4'], [/carrot|pumpkin|spice|caramel|orange|peach/i, '#E89B4C'], [/blueberr|berry/i, '#7B5EA7']].filter(function (r) { return r[0].test(x); })[0];
    return k ? k[1] : SW[i % SW.length];
  }

  function card(g) { return '<article class="cp-gallery-card" data-cat="' + esc((g.cats || []).join('|')) + '">' + photo(g, '') + (g.title ? '<div class="p-5"><h3 class="cp-font-display font-extrabold text-lg">' + esc(g.title) + '</h3>' + ((g.cats || [])[0] ? '<p class="cp-cat">' + esc(g.cats[0]) + '</p>' : '') + '</div>' : '') + '</article>'; }
  function photo(g, cls) { return '<div class="relative aspect-[4/3] ' + cls + '" style="background:var(--cp-tint)"><img class="cp-ph' + (g.blur ? ' cp-veil' : '') + '" decoding="sync" src="' + esc(g.url) + '" alt="' + esc(g.title || (g.sample ? 'Sample cake photo' : 'A cake by ' + D.name)) + '">' + '</div>' + (g.sample ? '<p class="cp-capbar">Sample Photo</p>' : ''); }
  function gone(sel) {
    var e = $(sel); if (e) e.remove();
    all('a[href="' + sel + '"]').forEach(function (a) { a.remove(); });
  }

  function fill() {
    var name = D.name;
    all('[data-cp="name"]').forEach(function (e) { e.textContent = name; });
    var mark = D.ini || name.split(/\s+/).map(function (w) { return w.charAt(0); }).join('').slice(0, 2).toUpperCase();
    $('#cp-ini').textContent = mark;
    /* House signature: a ribbon word under the name in the header. */
    var hn = $('header [data-cp="name"]'), sub = hn.nextElementSibling; if (sub) { sub.textContent = D.kicker || 'Celebration Cakes'; sub.classList.remove('hidden'); sub.classList.add('cp-kicker'); }
    /* The baker's own logo takes the initials' place; no logo keeps the initials. */
    if (D.logo) { var ini = $('#cp-ini'); ini.style.background = 'transparent'; ini.style.width = 'auto'; ini.style.flexShrink = '0'; ini.innerHTML = '<img alt="" style="height:100%;width:auto;max-width:72px;object-fit:contain" src="' + esc(D.logo) + '">'; }
    var words = String(D.tagline || 'Cakes That Make the Whole Party Pop!').trim().split(' '), at = D.tagline ? [Math.max(0, words.length - 1), words.length] : [4, 6];
    $('#cp-h1').innerHTML = esc(words.slice(0, at[0]).join(' ')) + ' <span class="cp-hero-highlight">' + esc(words.slice(at[0], at[1]).join(' ')) + '</span> ' + esc(words.slice(at[1]).join(' '));
    if (D.intro) $('#cp-lead').textContent = D.intro;
    if (D.area) $('#cp-eyebrow').textContent = '🎉 ' + D.area;
    $('#cp-notice').textContent = lead + ' Days\u2019 Notice';
    $('#cp-ahead').textContent = 'Please ask at least ' + lead + ' days ahead.';
    $('#dateError').textContent = 'Please choose a date at least ' + lead + ' days from today.';
    /* Our own calendar in place of the phone's: closed days can't be picked, and a date never gets wiped. */
    var dateBox = $('#eventDate'), host = document.createElement('div');
    dateBox.type = 'hidden'; dateBox.insertAdjacentElement('afterend', host); $('#dateError').hidden = true;
    cal = DCBDayCal({ prefix: 'cp', el: host, lead: lead, closed: D.closed, full: D.full, onPick: function (v) { state.date = v; dateBox.value = v; render(); } });
    if (!D.delivery) { $('#cp-dtitle').textContent = 'Pickup'; $('#cp-dsub').textContent = 'Details come with your order.'; all('.cp-dlv').forEach(function (e) { e.remove(); }); }

    all('#tierGroup .cp-tier-swatch').forEach(function (c) { var sv = serves(c.dataset.tier), p = c.querySelectorAll('p')[1]; if (sv) p.textContent = sv; else p.remove(); });
    var k = 0;
    var tiles = function (g, i) {
      return '<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">' + g.items.map(function (x) {
        return '<button type="button" class="cp-flavor-tile" data-g="' + i + '" data-v="' + esc(x) + '" aria-pressed="false"><span class="flex items-center gap-2.5 font-bold text-sm"><span class="cp-flavor-dot" style="background:' + dot(x, k++) + '"></span><span>' + esc(x) + tags(x) + '</span></span><span class="cp-flavor-check" aria-hidden="true">✓</span></button>';
      }).join('') + '</div>';
    };
    var drops = [['Cake Flavors', function (g) { return !isFill(g); }], ['Fillings', isFill]].map(function (d) {
      var mine = groups.map(function (g, i) { return [g, i]; }).filter(function (p) { return d[1](p[0]); });
      return mine.length ? '<details class="cp-drop"><summary><span>' + d[0] + '</span><span class="cp-drop-count">None yet</span></summary><div class="cp-drop-body">' + mine.map(function (p) {
        return (mine.length > 1 ? '<p class="cp-drop-sub">' + esc(p[0].t) + '</p>' : '') + tiles(p[0], p[1]);
      }).join('') + '</div></details>' : '';
    }).join('');
    $('#cp-groups').innerHTML = drops || '<p class="text-sm font-medium" style="color:var(--cp-muted)">Tell us the flavors you love on the next step.</p>';

    var show = D.showcase || [], gal = D.gallery || [];
    if (show.length) $('#cp-show').innerHTML = show.map(function (g) {
      return '<article class="cp-showcase-card">' + photo(g, '') + (g.title ? '<div class="p-4"><h2 class="cp-font-display font-extrabold text-base">' + esc(g.title) + '</h2>' + ((g.cats || [])[0] ? '<p class="cp-cat">' + esc(g.cats[0]) + '</p>' : '') + '</div>' : '') + '</article>';
    }).join(''); else $('#cp-show').remove();

    if (!gal.length) { gone('#gallery'); gone('#all-cakes'); $('#cp-see') && $('#cp-see').remove(); }
    else {
      if (D.sampleGal) { $('#cp-gtitle').textContent = 'Party Cake Ideas'; $('#cp-gnote').textContent = ('These are sample photos to spark ideas, not cakes made by ' + name).replace(/\.?$/, '.'); all('a[href="#gallery"]').forEach(function (a) { a.textContent = a.textContent.replace('See Our Cakes', 'See Cake Ideas').replace('Recent ', ''); }); $('#cp-allnote').textContent = $('#cp-gnote').textContent; $('#cp-allnote').hidden = false; }
      else $('#cp-gnote').remove();
      $('#galleryGrid').innerHTML = gal.map(card).join('');
      var cats = []; gal.forEach(function (g) { (g.cats || []).forEach(function (c) { if (cats.indexOf(c) < 0) cats.push(c); }); });
      if (cats.length > 1) $('#cp-tabs').innerHTML = picker(cats);
    }

    var about = String(D.about || '').split(/\n\s*\n/).filter(Boolean).slice(0, 3);
    if (about.length) {
      $('#cp-hi').textContent = 'Meet ' + (D.baker || name);
      $('#cp-story').innerHTML = about.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('');
      if (D.persona) D.aboutImg = '/assets/confetti/stock/baker.webp';
      if (D.aboutImg) $('#cp-face').outerHTML = '<img id="cp-face" class="w-40 h-40 sm:w-48 sm:h-48 rounded-3xl object-cover" src="' + esc(D.aboutImg) + '" alt="' + esc(D.persona ? 'Sample baker photo' : name) + '">';
      if (D.persona) $('#cp-face').outerHTML = '<div class="cp-facebox">' + $('#cp-face').outerHTML + '<p class="cp-capbar">Sample Photo</p></div>';
    } else { $('#cp-baker').remove(); all('a[href="#about"]').forEach(function (a) { a.remove(); }); }

    var revs = (D.reviews || []).filter(function (r) { return r.body; }).slice(0, 4);
    if (revs.length) $('#cp-revs').innerHTML = revs.map(function (r, i) {
      return '<blockquote class="cp-bubble rounded-3xl p-6 sm:p-7 bg-white border-2" style="border-color:var(' + (i % 2 ? '--cp-pop-soft' : '--cp-tint') + ')"><p class="cp-font-display font-bold text-lg sm:text-xl leading-snug mb-4">“' + esc(r.body) + '”</p><footer class="text-sm font-extrabold" style="color:var(' + (i % 2 ? '--cp-pop' : '--cp-primary') + ')">— ' + esc(r.name) + (r.cake ? ' · ' + esc(r.cake) : '') + '</footer></blockquote>';
    }).join(''); else $('#cp-reviews').remove();

    var faq = D.faq || [];
    if (faq.length) $('#cp-faq').innerHTML = faq.map(function (f, i) {
      return '<div' + (i > 5 ? ' hidden' : '') + ' class="cp-faq-item' + (i ? '' : ' is-open') + ' rounded-2xl bg-white border-2 overflow-hidden" style="border-color:var(--cp-hairline)"><button type="button" class="faq-trigger w-full px-5 py-4 text-left flex items-center justify-between gap-4 cp-font-display font-extrabold text-base sm:text-lg cursor-pointer" aria-expanded="' + !i + '"><span>' + esc(f.q) + '</span><span class="cp-faq-icon text-2xl leading-none transition-transform" aria-hidden="true">+</span></button><div class="cp-faq-body px-5 pb-4 text-sm font-medium" style="color:var(--cp-muted);white-space:pre-line">' + esc(f.a) + '</div></div>';
    }).join(''); else gone('#faq');
    if (faq.length > 6) $('#cp-faq').insertAdjacentHTML('afterend', '<button type="button" class="cp-wide cp-gap" id="cp-faqmore" aria-expanded="false">Show All Questions</button>');

    /* The footer is its own composition: scalloped edge, sticker mark, where and when, a row of pills, fine print. */
    var links = [];
    (D.links || []).forEach(function (l) { links.push('<a href="' + l[1] + '">' + esc(l[0]) + '</a>'); });
    if (D.policies) links.push('<a href="' + esc(D.policies) + '">Policies</a>');
    (D.social || []).forEach(function (s) { links.push('<a href="' + esc(s[1]) + '" target="_blank" rel="noopener">' + esc(s[0]) + '</a>'); });
    if (D.email) links.push('<a href="mailto:' + esc(D.email) + '">Email Us</a>');
    if (D.phone) links.push('<a href="tel:' + esc(D.phone.replace(/[^0-9+]/g, '')) + '">' + esc(D.phone) + '</a>');
    var where = [D.place || D.area, D.hours].filter(Boolean).map(esc).join('<br>');
    var sticker = D.logo ? '<img class="cp-foot-logo" alt="" src="' + esc(D.logo) + '">' : '<span class="cp-foot-sticker" aria-hidden="true">' + esc(mark) + '</span>';
    $('footer.py-12').innerHTML = '<div class="cp-foot-house">' + sticker + '<p class="cp-font-display cp-foot-title">' + esc(name) + '</p>' + (where ? '<p class="cp-foot-where">' + where + '</p>' : '') +
      (links.length ? '<nav class="cp-foot-nav" aria-label="Footer">' + links.join('') + '</nav>' : '') +
      '<div class="cp-tag-btn-wrap"><a href="#builder" class="cp-btn-ribbon cp-btn-ribbon-sm">Back to Builder ↑</a></div>' +
      '<p class="cp-foot-fine">© ' + new Date().getFullYear() + ' ' + esc(name) + (D.persona ? '<br>Design preview. ' + esc(name) + ' is a sample bakery.' : '') + '</p>' +
      (D.brand ? '<p class="cp-foot-fine"><a href="https://www.dreamcakebuilder.com" rel="noopener">Sprinkled With Love by Dream Cake Builder</a></p>' : '') + '</div>';
    if (D.ann) $('#main-content').insertAdjacentHTML('beforebegin', '<p class="cp-ann">' + esc(D.ann) + '</p>');
    if (!D.accepting) { all('.cp-go').forEach(function (a) { if (a.id !== 'continueBtn') a.remove(); }); }
    if (!D.accepting) $('#request-cta p').textContent = name + ' is not taking new requests right now.';
  }

  /* Full gallery: every photo and category from the baker's gallery, a page at a time, in the baker's own category order. */
  var full = { cat: '', n: 0, seq: 0, started: false }, backY = 0, backHash = null, viewing = false;
  var slug = new URL(D.reqUrl, location.href).searchParams.get('shop');
  function post(path, body) {
    return fetch(D.sb + path, { method: 'POST', headers: D.headers, body: JSON.stringify(body) }).then(function (r) { if (!r.ok) throw 0; return r.json(); });
  }
  /* One centered category menu, never a wrapping row of buttons. */
  function picker(names) {
    return '<select class="cp-pick" aria-label="Choose a category">' + [''].concat(names).map(function (c) { return '<option value="' + esc(c) + '">' + esc(c || 'All Cakes') + '</option>'; }).join('') + '</select>';
  }
  function sortCats(names) {
    var order = D.gcats || [], at = function (c) { var i = order.indexOf(c); return i < 0 ? order.length : i; };
    return names.slice().sort(function (a, b) { return at(a) - at(b); });
  }
  function tabs(names) {
    names = sortCats(names.filter(Boolean));
    $('#cp-alltabs').innerHTML = names.length ? picker(names) : '';
  }
  /* Sample photos, and the older portfolio list, are already all here. */
  function local(cat) {
    var list = D.allGallery || D.gallery || [];
    if (!full.started) { full.started = true; var names = []; list.forEach(function (g) { (g.cats || []).forEach(function (c) { if (names.indexOf(c) < 0) names.push(c); }); }); tabs(names); }
    $('#cp-allgrid').innerHTML = list.filter(function (g) { return !cat || (g.cats || []).indexOf(cat) > -1; }).map(card).join('');
    $('#cp-allmsg').textContent = ''; $('#cp-more').hidden = true;
  }
  function loadAll(cat, fresh) {
    var seq = ++full.seq, more = $('#cp-more');
    full.cat = cat;
    if (D.sampleGal || !slug) return local(cat);
    if (fresh) { full.n = 0; $('#cp-allgrid').innerHTML = ''; more.hidden = true; }
    $('#cp-allmsg').textContent = 'Loading cakes…'; more.disabled = true;
    post('/rest/v1/rpc/shop_gallery_page', { p_slug: slug, p_cat: cat, p_q: '', p_offset: full.n, p_limit: 24 }).then(function (d) {
      var items = (d && d.items) || [];
      if (seq !== full.seq) return;
      if (!cat && !full.n && !(d && d.total)) return local(cat);
      return post('/storage/v1/object/sign/shop-files', { expiresIn: 86400, paths: items.map(function (x) { return x.thumb || x.path; }) }).then(function (signed) {
        var urls = {};
        if (seq !== full.seq) return;
        signed.forEach(function (x) { if (x.signedURL && x.path) urls[x.path] = D.sb + '/storage/v1' + x.signedURL; });
        if (!full.started) { full.started = true; tabs((d.cats || []).filter(function (c) { return c.n > 0; }).map(function (c) { return c.name; })); }
        $('#cp-allgrid').insertAdjacentHTML('beforeend', items.filter(function (x) { return urls[x.thumb || x.path]; }).map(function (x) { return card({ title: x.title, blur: x.blur, url: urls[x.thumb || x.path], cats: [x.cat].filter(Boolean) }); }).join(''));
        full.n += items.length; more.disabled = false; more.textContent = 'Show More Cakes';
        more.hidden = !items.length || full.n >= d.found;
        $('#cp-allmsg').textContent = full.n ? '' : 'No cakes here yet.';
      });
    }).catch(function () {
      if (seq !== full.seq) return;
      $('#cp-allmsg').textContent = 'The photos did not load.'; more.hidden = false; more.disabled = false; more.textContent = 'Try Again';
    });
  }
  /* The view follows the address, so the phone's back button closes it and a reload keeps it. */
  function view(e) {
    var open = location.hash === '#all-cakes' && !!(D.gallery || []).length;
    if (open === viewing) return;
    viewing = open;
    if (open) { backY = scrollY; backHash = e && e.oldURL ? new URL(e.oldURL).hash : null; }
    $('#main-content').hidden = open; $('footer.py-12').hidden = open; $('#cp-all').hidden = !open;
    if (open) {
      if (!full.started) loadAll('', true);
      scrollTo({ top: 0, behavior: 'instant' }); $('#cp-alltitle').focus({ preventScroll: true });
    } else {
      var to = location.hash.length > 1 && document.getElementById(location.hash.slice(1));
      if (to && location.hash !== backHash) to.scrollIntoView({ behavior: 'instant' }); else scrollTo({ top: backY, behavior: 'instant' });
    }
  }
  addEventListener('hashchange', view);

  function palette(i) { idx = i; document.body.setAttribute('data-palette', PALETTES[i][0]); $('#paletteLabel').textContent = PALETTES[i][1]; }

  document.addEventListener('click', function (e) {
    var c = function (s) { return e.target.closest(s); }, x, r;
    if ((x = c('#paletteSwitcher'))) { palette((idx + 1) % 3); r = x.getBoundingClientRect(); burst(r.left + r.width / 2, r.bottom, 12); }
    if (c('#mobileMenuToggle')) { var m = $('#mobileMenu'); m.classList.toggle('hidden'); $('#mobileMenuToggle').setAttribute('aria-expanded', String(!m.classList.contains('hidden'))); }
    if (c('.mobile-link')) { $('#mobileMenu').classList.add('hidden'); $('#mobileMenuToggle').setAttribute('aria-expanded', 'false'); }
    var mw = $('#mobileMenuToggle span:last-child'); if (mw) mw.textContent = $('#mobileMenu').classList.contains('hidden') ? 'Menu' : 'Close';
    if ((x = c('#tierGroup .cp-tier-swatch'))) {
      var was = x.classList.contains('is-selected');
      all('#tierGroup .cp-tier-swatch').forEach(function (t) { var on = !was && t === x; t.classList.toggle('is-selected', on); t.setAttribute('aria-checked', String(on)); });
      state.tier = was ? '' : x.dataset.tier; if (!was) { r = x.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + 30, 10); }
    }
    if ((x = c('.cp-flavor-tile'))) {
      var on = x.classList.toggle('is-selected'), list = state.picks[x.dataset.g];
      x.setAttribute('aria-pressed', String(on));
      if (on) { list.push(x.dataset.v); r = x.getBoundingClientRect(); burst(r.right - 20, r.top + r.height / 2, 7); } else list.splice(list.indexOf(x.dataset.v), 1);
    }
    if (c('#allergyToggle')) {
      state.allergy = !state.allergy; var t = $('#allergyToggle'); t.classList.toggle('is-on', state.allergy); t.setAttribute('aria-checked', String(state.allergy));
      $('#allergyPanel').classList.toggle('hidden', !state.allergy); if (state.allergy) $('#allergyText').focus();
    }
    /* Back steps back through history, so the phone's own back button does not reopen the gallery. */
    if (c('.cp-back') && backHash !== null) { e.preventDefault(); history.back(); }
    if (c('#cp-more')) loadAll(full.cat, false);
    if ((x = c('#cp-faqmore'))) {
      var open = x.getAttribute('aria-expanded') !== 'true'; x.setAttribute('aria-expanded', String(open)); x.textContent = open ? 'Show Fewer Questions' : 'Show All Questions';
      all('#cp-faq .cp-faq-item').forEach(function (q, i) { q.hidden = !open && i > 5; });
      if (!open) $('#faq').scrollIntoView();
    }
    if ((x = c('.faq-trigger'))) x.setAttribute('aria-expanded', String(x.closest('.cp-faq-item').classList.toggle('is-open')));
    render();
  });
  document.addEventListener('input', function (e) { if (e.target.id === 'allergyText') { state.note = e.target.value; render(); } });
  document.addEventListener('change', function (e) {
    var pick = e.target.closest && e.target.closest('.cp-pick');
    if (pick) {
      if (pick.parentNode.id === 'cp-alltabs') loadAll(pick.value, true);
      else all('#galleryGrid .cp-gallery-card').forEach(function (g) { g.style.display = !pick.value || g.dataset.cat.split('|').indexOf(pick.value) > -1 ? '' : 'none'; });
      return;
    }
    if (e.target.id !== 'eventDate') return;
    var v = e.target.value, late = !!v && v < minIso, full = !!v && (D.full || []).indexOf(v) > -1, err = $('#dateError');
    err.textContent = late ? 'Please choose a date at least ' + lead + ' days from today.' : 'That date is fully booked. The next step can add you to the waitlist.';
    err.classList.toggle('hidden', !late && !full);
    state.date = late ? '' : v; render();
  });

  fill(); palette(idx); $('#paletteSwitcher').hidden = true; render(); view();
  try {
    var was = JSON.parse(sessionStorage.getItem(KEEP) || 'null');
    if (was) {
      all('#tierGroup .cp-tier-swatch').forEach(function (t) { if (t.dataset.tier === was.tier) t.click(); });
      all('.cp-flavor-tile').forEach(function (t) { if ((was.picks[t.dataset.g] || []).indexOf(t.dataset.v) > -1) t.click(); });
      if (cal && was.date) { cal.set(was.date); if (cal.ok(was.date)) { state.date = was.date; $('#eventDate').value = was.date; } }
    }
  } catch (e) {}
  ready = true; render();
  /* The real heights of the top bar's name row and of "Your Cake So Far", so neither covers the other or a heading (Pass 6G). */
  (function () {
    var row = $('header>div'), bar = $('#stickySummaryText').closest('.sticky'), root = document.documentElement;
    var size = function () { root.style.setProperty('--cp-hd', Math.ceil(row.offsetHeight) + 'px'); root.style.setProperty('--cp-bar', Math.ceil(bar.offsetHeight) + 'px'); };
    size(); addEventListener('resize', size);
    if (window.ResizeObserver) { var ro = new ResizeObserver(size); ro.observe(row); ro.observe(bar); }
  })();
})();
