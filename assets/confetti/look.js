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
  var state = { tier: '2 Tiers', picks: groups.map(function () { return []; }), allergy: false, note: '', date: '' };

  function burst(x, y, count) {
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

  /* The cake picked in the bigger view rides along on the request. */
  function showIdea() {
    var line = $('#cp-idea');
    if (!line) { $('#builder h2').parentNode.insertAdjacentHTML('afterend', '<div class="cp-idea" id="cp-idea" role="status" hidden><p></p><button type="button">Remove This Idea</button></div>'); line = $('#cp-idea'); line.querySelector('button').onclick = function () { state.idea = ''; render(); }; }
    line.hidden = !state.idea; line.querySelector('p').textContent = 'Inspired By: ' + (state.idea || '');
  }
  document.addEventListener('cp-use', function (e) {
    state.idea = e.detail.title || 'a cake in your gallery'; render();
    $('#cp-idea').scrollIntoView({ block: 'center' });
  });
  function render() {
    showIdea();
    var sv = serves(state.tier), picks = [].concat.apply([], state.picks), n = picks.length;
    $('#stickySummaryText').textContent = [state.tier + ' (' + dims(state.tier) + ')', sv, n ? (n === 1 ? '1 pick' : n + ' picks') : ''].filter(Boolean).join(' · ');
    $('#ticketTier').textContent = state.tier + ' · ' + dims(state.tier);
    $('#ticketServings').textContent = sv || 'Ask Us';
    $('#ticketFlavors').textContent = n ? picks.join(' · ') : 'Open to decide';
    var go = $('#continueBtn');
    if (!D.accepting) { go.removeAttribute('href'); return; }
    var u = new URL(D.reqUrl, location.href);
    u.searchParams.set('pal', PALETTES[idx][0]);
    u.searchParams.set('slice', (state.idea ? 'something like "' + state.idea + '", as ' : '') + 'a ' + ['', 'one', 'two', 'three'][TIERS[state.tier].length] + '-tier cake (' + dims(state.tier) + (sv ? ', serves about ' + sv.replace(/\D/g, '') : '') + ')' + (n ? ', with ' + picks.join(', ') : ''));
    if (state.date) u.searchParams.set('date', state.date);
    var note = state.allergy ? state.note.trim() : '';
    if (note) u.hash = new URLSearchParams({ allergy: note }).toString();
    go.href = u.href;
  }

  var SW = ['#F7E7C4', '#5A3825', '#FF8FA3', '#FFE066', '#B83344', '#9B5DE5', '#2EC4B6', '#FFD166'];
  function dot(x, i) {
    var k = [[/funfetti|confetti|sprinkle|birthday/i, 'conic-gradient(#FF4D6D,#FFD166,#2EC4B6,#9B5DE5)'], [/cookie|oreo/i, '#6B6670'], [/chocolate|ganache|fudge|mocha/i, '#5A3825'], [/strawberr|raspberr|cherry/i, '#FF8FA3'], [/red velvet/i, '#B83344'], [/lemon|banana|pineapple/i, '#FFE066'], [/vanilla|cream|butter|coconut|almond/i, '#F7E7C4'], [/carrot|pumpkin|spice|caramel|orange|peach/i, '#E89B4C'], [/blueberr|berry/i, '#7B5EA7']].filter(function (r) { return r[0].test(x); })[0];
    return k ? k[1] : SW[i % SW.length];
  }

  function photo(g, cls) { return '<div class="relative aspect-[4/3] ' + cls + '" style="background:var(--cp-tint)"><img class="cp-ph" decoding="sync" src="' + esc(g.url) + '" alt="' + esc(g.title || (g.sample ? 'Sample cake photo' : 'A cake by ' + D.name)) + '">' + '</div>' + (g.sample ? '<p class="cp-capbar">Sample Photo</p>' : ''); }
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
    $('#eventDate').min = minIso;
    if (!D.delivery) { $('#cp-dtitle').textContent = 'Pickup'; $('#cp-dsub').textContent = 'Details come with your order.'; all('.cp-dlv').forEach(function (e) { e.remove(); }); }

    all('#tierGroup .cp-tier-swatch').forEach(function (c) { var sv = serves(c.dataset.tier), p = c.querySelectorAll('p')[1]; if (sv) p.textContent = sv; else p.remove(); });
    var HEAD = ['var(--cp-primary)', 'var(--cp-pop)', 'var(--cp-primary-deep)', 'var(--cp-pop)'], k = 0;
    if (groups.length) $('#cp-groups').innerHTML = groups.map(function (g, i) {
      return '<div class="' + (i < groups.length - 1 ? 'mb-6' : '') + '"><p class="text-xs font-extrabold uppercase tracking-widest mb-3" style="color:' + HEAD[i] + '">' + esc(g.t) + '</p><div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">' + g.items.map(function (x) {
        return '<button type="button" class="cp-flavor-tile" data-g="' + i + '" data-v="' + esc(x) + '" aria-pressed="false"><span class="flex items-center gap-2.5 font-bold text-sm"><span class="cp-flavor-dot" style="background:' + dot(x, k++) + '"></span><span>' + esc(x) + tags(x) + '</span></span><span class="cp-flavor-check" aria-hidden="true">✓</span></button>';
      }).join('') + '</div></div>';
    }).join(''); else $('#cp-groups').innerHTML = '<p class="text-sm font-medium" style="color:var(--cp-muted)">Tell us the flavors you love on the next step.</p>';

    var show = D.showcase || [], gal = D.gallery || [];
    if (show.length) $('#cp-show').innerHTML = show.map(function (g) {
      return '<article class="cp-showcase-card">' + photo(g, '') + (g.title ? '<div class="p-4"><h2 class="cp-font-display font-extrabold text-base">' + esc(g.title) + '</h2>' + ((g.cats || [])[0] ? '<p class="cp-cat">' + esc(g.cats[0]) + '</p>' : '') + '</div>' : '') + '</article>';
    }).join(''); else $('#cp-show').remove();

    if (!gal.length) { gone('#gallery'); $('#cp-see') && $('#cp-see').remove(); }
    else {
      if (D.sampleGal) { $('#cp-gtitle').textContent = 'Party Cake Ideas'; $('#cp-gnote').textContent = ('These are sample photos to spark ideas, not cakes made by ' + name).replace(/\.?$/, '.'); all('a[href="#gallery"]').forEach(function (a) { a.textContent = a.textContent.replace('See Our Cakes', 'See Cake Ideas').replace('Recent ', ''); }); }
      else $('#cp-gnote').remove();
      $('#galleryGrid').innerHTML = gal.map(function (g) {
        return '<article class="cp-gallery-card" data-cat="' + esc((g.cats || []).join('|')) + '">' + photo(g, '') + (g.title ? '<div class="p-5"><h3 class="cp-font-display font-extrabold text-lg">' + esc(g.title) + '</h3>' + ((g.cats || [])[0] ? '<p class="cp-cat">' + esc(g.cats[0]) + '</p>' : '') + '</div>' : '') + '</article>';
      }).join('');
      var cats = []; gal.forEach(function (g) { (g.cats || []).forEach(function (c) { if (cats.indexOf(c) < 0) cats.push(c); }); });
      if (cats.length > 1) $('#cp-tabs').innerHTML = ['All'].concat(cats.slice(0, 3)).map(function (c, i) { return '<button type="button" class="cp-filter-tab' + (i ? '' : ' is-active') + '" data-f="' + esc(i ? c : '') + '" aria-pressed="' + !i + '">' + esc(c) + '</button>'; }).join('');
    }

    var about = String(D.about || '').split(/\n\s*\n/).filter(Boolean).slice(0, 3);
    if (about.length) {
      $('#cp-hi').textContent = 'Meet ' + (D.baker || name);
      $('#cp-story').innerHTML = about.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('');
      if (D.persona) D.aboutImg = '/assets/confetti/stock/cherry.webp';
      if (D.aboutImg) $('#cp-face').outerHTML = '<img id="cp-face" class="w-40 h-40 sm:w-48 sm:h-48 rounded-3xl object-cover" src="' + esc(D.aboutImg) + '" alt="' + esc(D.persona ? 'Sample cake photo' : name) + '">';
    } else { $('#cp-baker').remove(); all('a[href="#about"]').forEach(function (a) { a.remove(); }); }

    var revs = (D.reviews || []).filter(function (r) { return r.body; }).slice(0, 4);
    if (revs.length) $('#cp-revs').innerHTML = revs.map(function (r, i) {
      return '<blockquote class="cp-bubble rounded-3xl p-6 sm:p-7 bg-white border-2" style="border-color:var(' + (i % 2 ? '--cp-pop-soft' : '--cp-tint') + ')"><p class="cp-font-display font-bold text-lg sm:text-xl leading-snug mb-4">“' + esc(r.body) + '”</p><footer class="text-sm font-extrabold" style="color:var(' + (i % 2 ? '--cp-pop' : '--cp-primary') + ')">— ' + esc(r.name) + (r.cake ? ' · ' + esc(r.cake) : '') + '</footer></blockquote>';
    }).join(''); else $('#cp-reviews').remove();

    var faq = D.faq || [];
    if (faq.length) $('#cp-faq').innerHTML = faq.map(function (f, i) {
      return '<div class="cp-faq-item' + (i ? '' : ' is-open') + ' rounded-2xl bg-white border-2 overflow-hidden" style="border-color:var(--cp-hairline)"><button type="button" class="faq-trigger w-full px-5 py-4 text-left flex items-center justify-between gap-4 cp-font-display font-extrabold text-base sm:text-lg cursor-pointer" aria-expanded="' + !i + '"><span>' + esc(f.q) + '</span><span class="cp-faq-icon text-2xl leading-none transition-transform" aria-hidden="true">+</span></button><div class="cp-faq-body px-5 pb-4 text-sm font-medium" style="color:var(--cp-muted);white-space:pre-line">' + esc(f.a) + '</div></div>';
    }).join(''); else gone('#faq');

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
    if (!D.accepting) $('#request-cta p').textContent = name + ' is not taking new requests right now.';
  }

  function palette(i) { idx = i; document.body.setAttribute('data-palette', PALETTES[i][0]); $('#paletteLabel').textContent = PALETTES[i][1]; }

  document.addEventListener('click', function (e) {
    var c = function (s) { return e.target.closest(s); }, x, r;
    if ((x = c('#paletteSwitcher'))) { palette((idx + 1) % 3); r = x.getBoundingClientRect(); burst(r.left + r.width / 2, r.bottom, 12); }
    if (c('#mobileMenuToggle')) { var m = $('#mobileMenu'); m.classList.toggle('hidden'); $('#mobileMenuToggle').setAttribute('aria-expanded', String(!m.classList.contains('hidden'))); }
    if (c('.mobile-link')) { $('#mobileMenu').classList.add('hidden'); $('#mobileMenuToggle').setAttribute('aria-expanded', 'false'); }
    if ((x = c('#tierGroup .cp-tier-swatch'))) {
      all('#tierGroup .cp-tier-swatch').forEach(function (t) { t.classList.toggle('is-selected', t === x); t.setAttribute('aria-checked', String(t === x)); });
      state.tier = x.dataset.tier; r = x.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + 30, 10);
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
    if ((x = c('.cp-filter-tab'))) {
      all('.cp-filter-tab').forEach(function (t) { t.classList.toggle('is-active', t === x); t.setAttribute('aria-pressed', String(t === x)); });
      all('.cp-gallery-card').forEach(function (g) { g.style.display = !x.dataset.f || g.dataset.cat.split('|').indexOf(x.dataset.f) > -1 ? '' : 'none'; });
    }
    if ((x = c('.faq-trigger'))) x.setAttribute('aria-expanded', String(x.closest('.cp-faq-item').classList.toggle('is-open')));
    render();
  });
  document.addEventListener('input', function (e) { if (e.target.id === 'allergyText') { state.note = e.target.value; render(); } });
  document.addEventListener('change', function (e) {
    if (e.target.id !== 'eventDate') return;
    var v = e.target.value, late = !!v && v < minIso, full = !!v && (D.full || []).indexOf(v) > -1, err = $('#dateError');
    err.textContent = late ? 'Please choose a date at least ' + lead + ' days from today.' : 'That date is fully booked. The next step can add you to the waitlist.';
    err.classList.toggle('hidden', !late && !full);
    state.date = late ? '' : v; render();
  });

  fill(); palette(idx); $('#paletteSwitcher').hidden = !D.picker; render();
})();
