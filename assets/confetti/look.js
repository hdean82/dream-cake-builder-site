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
    var st = getComputedStyle(document.body), colors = ['--primary', '--accent', '--pop'].map(function (v) { return st.getPropertyValue(v).trim(); }).concat('#FFFFFF');
    for (var i = 0; i < count; i++) (function (i) {
      var p = document.createElement('span'); p.className = 'confetti-piece';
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
  function tags(x) { var t = (D.diet || {})[x]; return Array.isArray(t) && t.length ? '<span class="cf-tags">' + t.slice(0, 5).map(function (n) { return '<span>' + esc(n) + '</span>'; }).join('') + '</span>' : ''; }

  function render() {
    var sv = serves(state.tier), picks = [].concat.apply([], state.picks), n = picks.length;
    $('#stickySummaryText').textContent = [state.tier + ' (' + dims(state.tier) + ')', sv, n === 1 ? '1 pick' : n + ' picks', D.delivery ? 'Delivery is quoted separately.' : ''].filter(Boolean).join(' · ');
    $('#ticketTier').textContent = state.tier + ' · ' + dims(state.tier);
    $('#ticketServings').textContent = sv || 'Ask Us';
    $('#ticketFlavors').textContent = n ? picks.join(' · ') : 'Open to decide';
    var go = $('#continueBtn');
    if (!D.accepting) { go.removeAttribute('href'); return; }
    var u = new URL(D.reqUrl, location.href);
    u.searchParams.set('pal', PALETTES[idx][0]);
    u.searchParams.set('slice', 'a ' + ['', 'one', 'two', 'three'][TIERS[state.tier].length] + '-tier cake (' + dims(state.tier) + (sv ? ', serves about ' + sv.replace(/\D/g, '') : '') + ')' + (n ? ', with ' + picks.join(', ') : ''));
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

  function photo(g, cls) { return '<div class="relative aspect-[4/3] ' + cls + '" style="background:var(--tint)"><img class="cf-ph" loading="lazy" src="' + esc(g.url) + '" alt="' + esc(g.title || (g.sample ? 'Sample cake photo' : 'A cake by ' + D.name)) + '">' + (g.sample ? '<span class="sample-badge">Sample Photo</span>' : '') + '</div>'; }
  function gone(sel) {
    var e = $(sel); if (e) e.remove();
    all('a[href="' + sel + '"]').forEach(function (a) { a.remove(); });
  }

  function fill() {
    var name = D.name;
    all('[data-cf="name"]').forEach(function (e) { e.textContent = name; });
    $('#cf-ini').textContent = name.split(/\s+/).map(function (w) { return w.charAt(0); }).join('').slice(0, 2).toUpperCase();
    var words = String(D.tagline || 'Cakes That Make the Whole Party Pop!').trim().split(' '), at = D.tagline ? [Math.max(0, words.length - 1), words.length] : [4, 6];
    $('#cf-h1').innerHTML = esc(words.slice(0, at[0]).join(' ')) + ' <span class="hero-highlight">' + esc(words.slice(at[0], at[1]).join(' ')) + '</span> ' + esc(words.slice(at[1]).join(' '));
    if (D.intro) $('#cf-lead').textContent = D.intro;
    if (D.area) $('#cf-eyebrow').textContent = '🎉 ' + D.area;
    $('#cf-notice').textContent = lead + ' Days\u2019 Notice';
    $('#cf-ahead').textContent = 'Please ask at least ' + lead + ' days ahead.';
    $('#dateError').textContent = 'Please choose a date at least ' + lead + ' days from today.';
    $('#eventDate').min = minIso;
    if (!D.delivery) { $('#cf-dtitle').textContent = 'Pickup'; $('#cf-dsub').textContent = 'Details come with your order.'; all('.cf-dlv').forEach(function (e) { e.remove(); }); }

    all('#tierGroup .tier-swatch').forEach(function (c) { var sv = serves(c.dataset.tier), p = c.querySelectorAll('p')[1]; if (sv) p.textContent = sv; else p.remove(); });
    var HEAD = ['var(--primary)', 'var(--pop)', 'var(--primary-deep)', 'var(--pop)'], k = 0;
    if (groups.length) $('#cf-groups').innerHTML = groups.map(function (g, i) {
      return '<div class="' + (i < groups.length - 1 ? 'mb-6' : '') + '"><p class="text-xs font-extrabold uppercase tracking-widest mb-3" style="color:' + HEAD[i] + '">' + esc(g.t) + '</p><div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">' + g.items.map(function (x) {
        return '<button type="button" class="flavor-tile" data-g="' + i + '" data-v="' + esc(x) + '" aria-pressed="false"><span class="flex items-center gap-2.5 font-bold text-sm"><span class="flavor-dot" style="background:' + dot(x, k++) + '"></span><span>' + esc(x) + tags(x) + '</span></span><span class="flavor-check" aria-hidden="true">✓</span></button>';
      }).join('') + '</div></div>';
    }).join(''); else $('#cf-groups').innerHTML = '<p class="text-sm font-medium" style="color:var(--muted)">Tell us the flavors you love on the next step.</p>';

    var show = D.showcase || [], gal = D.gallery || [];
    if (show.length) $('#cf-show').innerHTML = show.map(function (g) {
      return '<article class="showcase-card">' + photo(g, '') + (g.title ? '<div class="p-4"><h2 class="font-display font-extrabold text-base">' + esc(g.title) + '</h2>' + (g.line ? '<p class="text-xs font-semibold mt-0.5" style="color:var(--muted)">' + esc(g.line) + '</p>' : '') + '</div>' : '') + '</article>';
    }).join(''); else $('#cf-show').remove();

    if (!gal.length) { gone('#gallery'); $('#cf-see') && $('#cf-see').remove(); }
    else {
      if (D.sampleGal) { $('#cf-gtitle').textContent = 'Party Cake Ideas'; $('#cf-gnote').textContent = 'These are sample photos to spark ideas, not cakes made by ' + name + '.'; all('a[href="#gallery"]').forEach(function (a) { a.textContent = a.textContent.replace('See Our Cakes', 'See Cake Ideas').replace('Recent ', ''); }); }
      else $('#cf-gnote').remove();
      $('#galleryGrid').innerHTML = gal.map(function (g) {
        return '<article class="gallery-card" data-cat="' + esc((g.cats || []).join('|')) + '">' + photo(g, '') + (g.title ? '<div class="p-5"><h3 class="font-display font-extrabold text-lg">' + esc(g.title) + '</h3>' + (g.line ? '<p class="text-xs font-semibold mt-0.5" style="color:var(--muted)">' + esc(g.line) + '</p>' : '') + '</div>' : '') + '</article>';
      }).join('');
      var cats = []; gal.forEach(function (g) { (g.cats || []).forEach(function (c) { if (cats.indexOf(c) < 0) cats.push(c); }); });
      if (cats.length > 1) $('#cf-tabs').innerHTML = ['All'].concat(cats.slice(0, 3)).map(function (c, i) { return '<button type="button" class="filter-tab' + (i ? '' : ' is-active') + '" data-f="' + esc(i ? c : '') + '" aria-pressed="' + !i + '">' + esc(c) + '</button>'; }).join('');
    }

    var about = String(D.about || '').split(/\n\s*\n/).filter(Boolean).slice(0, 3);
    if (about.length) {
      $('#cf-hi').textContent = 'Meet ' + name;
      $('#cf-story').innerHTML = about.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('');
      if (D.aboutImg) $('#cf-face').outerHTML = '<img id="cf-face" class="w-40 h-40 sm:w-48 sm:h-48 rounded-3xl object-cover" src="' + esc(D.aboutImg) + '" alt="' + esc(name) + '">';
    } else { $('#cf-baker').remove(); all('a[href="#about"]').forEach(function (a) { a.remove(); }); }

    var revs = (D.reviews || []).filter(function (r) { return r.body; }).slice(0, 4);
    if (revs.length) $('#cf-revs').innerHTML = revs.map(function (r, i) {
      return '<blockquote class="rounded-3xl p-6 sm:p-7 bg-white border-2" style="border-color:var(' + (i % 2 ? '--pop-soft' : '--tint') + ')"><p class="font-display font-bold text-lg sm:text-xl leading-snug mb-4">“' + esc(r.body) + '”</p><footer class="text-sm font-extrabold" style="color:var(' + (i % 2 ? '--pop' : '--primary') + ')">— ' + esc(r.name) + (r.cake ? ' · ' + esc(r.cake) : '') + '</footer></blockquote>';
    }).join(''); else $('#cf-reviews').remove();

    var faq = D.faq || [];
    if (faq.length) $('#cf-faq').innerHTML = faq.map(function (f, i) {
      return '<div class="faq-item' + (i ? '' : ' is-open') + ' rounded-2xl bg-white border-2 overflow-hidden" style="border-color:var(--hairline)"><button type="button" class="faq-trigger w-full px-5 py-4 text-left flex items-center justify-between gap-4 font-display font-extrabold text-base sm:text-lg cursor-pointer" aria-expanded="' + !i + '"><span>' + esc(f.q) + '</span><span class="faq-icon text-2xl leading-none transition-transform" aria-hidden="true">+</span></button><div class="faq-body px-5 pb-4 text-sm font-medium" style="color:var(--muted);white-space:pre-line">' + esc(f.a) + '</div></div>';
    }).join(''); else gone('#faq');

    var lk = 'class="hover:opacity-80" ', links = [];
    if (D.email) links.push('<a ' + lk + 'href="mailto:' + esc(D.email) + '">Email Us</a>');
    if (D.phone) links.push('<a ' + lk + 'href="tel:' + esc(D.phone.replace(/[^0-9+]/g, '')) + '">' + esc(D.phone) + '</a>');
    (D.social || []).forEach(function (s) { links.push('<a ' + lk + 'href="' + esc(s[1]) + '" target="_blank" rel="noopener">' + esc(s[0]) + '</a>'); });
    if (D.policies) links.push('<a ' + lk + 'href="' + esc(D.policies) + '">Policies</a>');
    $('#cf-links').innerHTML = links.join('');
    if (!D.brand) $('#cf-brand').remove();
    if (D.ann) $('#main-content').insertAdjacentHTML('beforebegin', '<p class="cf-ann">' + esc(D.ann) + '</p>');
    if (!D.accepting) $('#request-cta p').textContent = name + ' is not taking new requests right now.';
  }

  function palette(i) { idx = i; document.body.setAttribute('data-palette', PALETTES[i][0]); $('#paletteLabel').textContent = PALETTES[i][1]; }

  document.addEventListener('click', function (e) {
    var c = function (s) { return e.target.closest(s); }, x, r;
    if ((x = c('#paletteSwitcher'))) { palette((idx + 1) % 3); r = x.getBoundingClientRect(); burst(r.left + r.width / 2, r.bottom, 12); }
    if (c('#mobileMenuToggle')) { var m = $('#mobileMenu'); m.classList.toggle('hidden'); $('#mobileMenuToggle').setAttribute('aria-expanded', String(!m.classList.contains('hidden'))); }
    if (c('.mobile-link')) { $('#mobileMenu').classList.add('hidden'); $('#mobileMenuToggle').setAttribute('aria-expanded', 'false'); }
    if ((x = c('#tierGroup .tier-swatch'))) {
      all('#tierGroup .tier-swatch').forEach(function (t) { t.classList.toggle('is-selected', t === x); t.setAttribute('aria-checked', String(t === x)); });
      state.tier = x.dataset.tier; r = x.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + 30, 10);
    }
    if ((x = c('.flavor-tile'))) {
      var on = x.classList.toggle('is-selected'), list = state.picks[x.dataset.g];
      x.setAttribute('aria-pressed', String(on));
      if (on) { list.push(x.dataset.v); r = x.getBoundingClientRect(); burst(r.right - 20, r.top + r.height / 2, 7); } else list.splice(list.indexOf(x.dataset.v), 1);
    }
    if (c('#allergyToggle')) {
      state.allergy = !state.allergy; var t = $('#allergyToggle'); t.classList.toggle('is-on', state.allergy); t.setAttribute('aria-checked', String(state.allergy));
      $('#allergyPanel').classList.toggle('hidden', !state.allergy); if (state.allergy) $('#allergyText').focus();
    }
    if ((x = c('.filter-tab'))) {
      all('.filter-tab').forEach(function (t) { t.classList.toggle('is-active', t === x); t.setAttribute('aria-pressed', String(t === x)); });
      all('.gallery-card').forEach(function (g) { g.style.display = !x.dataset.f || g.dataset.cat.split('|').indexOf(x.dataset.f) > -1 ? '' : 'none'; });
    }
    if ((x = c('.faq-trigger'))) x.setAttribute('aria-expanded', String(x.closest('.faq-item').classList.toggle('is-open')));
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
