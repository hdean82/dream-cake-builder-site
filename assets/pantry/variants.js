/* Warm Pantry layout studies (wp-v1 Ledger, wp-v2 Counter and Rail, wp-v3 Card Deck). Preview only, by &wv=ledger|rail|deck.
   Each one rearranges the same page look.js builds, so baker settings, picks and the request form stay shared. */
window.WPLayout = function (A) {
  'use strict';
  var kind = new URL(location.href).searchParams.get('wv');
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var all = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var v = { ledger: 1, rail: 2, deck: 3 }[kind];
  if (!v) return null;
  document.body.classList.add('wp-v', 'wp-v' + v);
  var has = A.has, esc = A.esc, link = A.link, main = $('#wp-main');
  var view = function (n) { return $('[data-view-name="' + n + '"]'); };
  var STEPS = [['cakes', 'Cake', 'Choose a Cake'], ['flight', 'Flavors', 'Choose Flavors'], ['dates', 'Day', 'Choose a Pickup Day'], ['request', 'Send', 'Send Your Request']].filter(function (s) { return has[s[0]]; });
  var EXTRA = [['baker', 'The Baker'], ['questions', 'Questions']].filter(function (s) { return has[s[0]]; });

  /* Buttons that opened the drawer now move along the page flow. Picking a cake only picks it. */
  all('[data-like]').forEach(function (b) { b.removeAttribute('data-open'); b.dataset.wpPick = b.dataset.like; b.removeAttribute('data-like'); b.setAttribute('aria-label', 'Choose ' + b.dataset.wpPick); b.textContent = 'Choose'; });
  all('[data-flight],[data-needday]', main).forEach(function (b) { b.removeAttribute('data-open'); b.dataset.wpv = 'request'; });
  var send = $('[data-flight]'); if (send) send.textContent = 'Use These Flavors';
  var dayBtn = $('[data-view-name=dates] [data-needday]'); if (dayBtn) dayBtn.textContent = 'Use This Day';
  ['.wp-menu-btn', '.wp-badge', '.wp-cta'].forEach(function (s) { var e = $(s); if (e) e.remove(); });
  var menu = $('#wp-menu');

  var home = view('home'), hero = $('.wp-hero', home);
  var rows = function () {
    var p = A.picks();
    return STEPS.map(function (s) { var t = s[0] === 'cakes' ? p.cake : s[0] === 'flight' ? p.flavors : s[0] === 'dates' ? p.day : ''; return { view: s[0], short: s[1], label: s[2], value: t }; });
  };
  var paint = function () {};

  if (v === 1) {
    /* Ledger: a written index on the home page, one route per step, a Next line at the foot of each. */
    menu.innerHTML = [['home', 'Index']].concat(STEPS.map(function (s) { return [s[0], s[1]]; }), EXTRA).map(function (x) { return link(x[0], x[1]); }).join('');
    all('.wp-soon,.wp-window,.wp-deck,.wp-counter', home).forEach(function (e) { e.remove(); });
    home.insertAdjacentHTML('beforeend', '<section class="wp-sec wp-book"><h2>Your Order, Line by Line</h2><ol class="wp-ledger"></ol></section>');
    STEPS.forEach(function (s, i) {
      var n = STEPS[i + 1], at = view(s[0]);
      if (n && at) at.insertAdjacentHTML('beforeend', '<p class="wp-next">' + link(n[0], 'Next: ' + n[2]) + '</p>');
    });
    var cards = $('.wp-cards'); if (cards) { cards.dataset.view = 'list'; all('.wp-views button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.view === 'list')); }); }
    paint = function () {
      $('.wp-ledger').innerHTML = rows().map(function (r, i) { return '<li><a href="' + esc(A.urlFor(r.view)) + '" data-wpv="' + r.view + '"><i>' + (i + 1) + '</i><b>' + r.label + '</b><span>' + (r.value ? esc(r.value) : r.view === 'request' ? 'When you are ready' : 'Not chosen yet') + '</span></a></li>'; }).join('');
    };
  }

  if (v === 2) {
    /* Counter and rail: one scrolling counter, with the order ticket riding along. */
    menu.innerHTML = [['cakes', 'Cakes'], ['flight', 'Flavors'], ['dates', 'Day']].filter(function (x) { return has[x[0]]; }).concat(EXTRA).map(function (x) { return link(x[0], x[1]); }).join('');
    all('.wp-window,.wp-deck', home).forEach(function (e) { e.remove(); });
    ['cakes', 'flight', 'dates', 'baker', 'questions'].forEach(function (n) { var s = view(n); if (s) main.insertBefore(s, view('request')); });
    main.insertAdjacentHTML('afterend', '<aside class="wp-rail" aria-label="Your request so far"><h2>Your Ticket</h2><dl></dl>' + (has.request ? link('request', 'Review and Send', 'wp-btn wp-btn-solid') : '') + '<p class="wp-count" role="status"></p></aside>');
    paint = function () {
      var r = rows().filter(function (x) { return x.view !== 'request'; });
      $('.wp-rail dl').innerHTML = r.map(function (x) { return '<div><dt>' + x.short + '</dt><dd>' + (x.value ? esc(x.value) : link(x.view, 'Choose')) + '</dd></div>'; }).join('');
      var n = r.filter(function (x) { return x.value; }).length;
      $('.wp-count').textContent = n + ' of ' + r.length + ' chosen';
    };
  }

  if (v === 3) {
    /* Card deck: one recipe card at a time, index tabs on top, Back and Next on each card. */
    menu.innerHTML = STEPS.map(function (s) { return link(s[0], s[1]); }).join('');
    all('.wp-window,.wp-deck,.wp-counter', home).forEach(function (e) { e.remove(); });
    if (hero && STEPS.length) $('.wp-hero-side', hero).innerHTML = (A.D.intro ? '<p class="wp-lead">' + esc(A.D.intro) + '</p>' : '') + link(STEPS[0][0], 'Start the First Card', 'wp-btn wp-btn-solid');
    STEPS.forEach(function (s, i) {
      var at = view(s[0]), b = STEPS[i - 1], n = STEPS[i + 1]; if (!at) return;
      at.insertAdjacentHTML('beforeend', '<p class="wp-turns">' + link(b ? b[0] : 'home', 'Back', 'wp-btn') + (n ? link(n[0], 'Next Card', 'wp-btn wp-btn-solid') : '') + '</p>');
    });
    main.insertAdjacentHTML('afterend', '<nav class="wp-box" aria-label="Also in the box">' + [['home', 'Cover Card']].concat(EXTRA).map(function (x) { return link(x[0], x[1]); }).join('') + '</nav>');
  }

  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-wp-pick]'); if (!b) return;
    A.pickCake(b.dataset.wpPick);
  });
  var mark = function () {
    var p = A.picks().cake;
    all('[data-wp-pick]').forEach(function (b) { var on = b.dataset.wpPick === p; b.setAttribute('aria-pressed', String(on)); b.textContent = on ? 'Chosen' : 'Choose'; });
    paint();
  };
  document.addEventListener('wp-state', mark);
  mark();

  return {
    shown: function (now, move) {
      if (v !== 2) return;
      all('[data-view-name]').forEach(function (s) { s.hidden = now === 'request' ? s.dataset.viewName !== 'request' : s.dataset.viewName === 'request'; });
      var rail = $('.wp-rail'); if (rail) rail.hidden = now === 'request';
      if (move && now !== 'home' && now !== 'request' && view(now)) view(now).scrollIntoView();
    }
  };
};
