/* Bakeshop Grid (Lower Tier)
 * High-contrast white canvas, quick-jump pills, 3-column square gallery grid,
 * live open-date badge, tap-to-request Reference-ID lightbox.
 */
(function () {
  'use strict';
  var T = window.DCBSiteTemplates;
  if (!T) return;

  var state = {
    cat: '',
    shown: 12,
    lbIdx: -1,
    data: null,
    urls: {}
  };

  function build(ctx) {
    var esc = ctx.esc;
    var data = ctx.data;
    state.data = data;
    state.cat = '';
    state.shown = 12;
    state.lbIdx = -1;

    var biz = data.business;
    var gal = data.gallery;
    var nextOpen = data.openDates.nextOpen[0] || '';
    var nextLabel = nextOpen ? (T.fmtShortDate(nextOpen) || nextOpen) : 'View Calendar';

    var heroHtml = (
      '<section class="bg-hero" data-bg-hero><div class="bg-wrap">' +
      '<div class="bg-hero-row"><div class="bg-hero-copy">' +
      (biz.accepting
        ? '<a class="bg-open-badge" data-bg-open-date href="' + esc(data.planHub.openDates.href) + '">' +
          '<i aria-hidden="true"></i>Open Dates &middot; Next: ' + esc(nextLabel) + '</a>'
        : '') +
      '<h1>' + esc(biz.name) + '</h1>' +
      (biz.intro ? '<p>' + esc(biz.intro) + '</p>' : '') +
      '</div><div class="bg-hero-btns">' +
      (biz.accepting ? '<a class="btn" href="' + esc(data.orderRequest.orderHref) + '">Request a Cake</a>' : '') +
      (gal.items.length ? '<a class="btn ghost" href="#bg-gallery">Browse ' + gal.total + ' Cakes</a>' : '') +
      '</div></div></div></section>'
    );

    var jumpHtml = (
      '<nav class="bg-jump" data-bg-jump aria-label="Quick jump">' +
      '<div class="bg-jump-in">' +
      (gal.items.length ? '<a class="bg-pill" href="#bg-gallery">Gallery (' + gal.total + ')</a>' : '') +
      (data.flavors.groups.length ? '<a class="bg-pill" href="#bg-flavors">Flavors</a>' : '') +
      (biz.accepting ? '<a class="bg-pill" href="#bg-dates">Open Dates</a>' : '') +
      (data.reviews.items.length ? '<a class="bg-pill" href="#bg-reviews">Reviews</a>' : '') +
      (data.faq.length ? '<a class="bg-pill" href="#bg-faq">FAQ</a>' : '') +
      (biz.accepting ? '<a class="bg-pill primary" href="' + esc(data.orderRequest.orderHref) + '">Request a Cake</a>' : '') +
      '</div></nav>'
    );

    var galleryHtml = gal.items.length ? (
      '<section class="bg-sec" id="bg-gallery" data-bg-gallery><div class="bg-wrap">' +
      '<div class="bg-sec-head"><div><h2>Cake Gallery</h2>' +
      '<p>Tap any square to view larger and send a pre-filled request with its Reference ID.</p></div></div>' +
      (gal.categories.length > 1
        ? '<div class="bg-cats" role="group" aria-label="Gallery categories">' +
          '<button type="button" class="bg-cat" data-bg-cat="" aria-pressed="true">All <small>(' + gal.total + ')</small></button>' +
          gal.categories.map(function (c) {
            return '<button type="button" class="bg-cat" data-bg-cat="' + esc(c.name) + '" aria-pressed="false">' + esc(c.name) + ' <small>(' + c.count + ')</small></button>';
          }).join('') +
          '</div>'
        : '') +
      '<div class="bg-grid" id="bgGrid" data-bg-grid aria-live="polite"></div>' +
      '<div class="bg-more"><button type="button" class="btn ghost" id="bgMore" hidden>Show More Cakes</button></div>' +
      '</div></section>'
    ) : '';

    var flavorsHtml = data.flavors.groups.length ? (
      '<section class="bg-sec" id="bg-flavors"><div class="bg-wrap">' +
      '<div class="bg-sec-head"><div><h2>Flavors &amp; Fillings</h2>' +
      '<p>Available across custom cake orders. Premium upgrades are priced per tier where noted.</p></div></div>' +
      '<div class="bg-flav-grid">' +
      data.flavors.groups.map(function (g) {
        return (
          '<div class="bg-box"><h3>' + esc(g.title) + '</h3><ul class="bg-flav-list">' +
          g.items.map(function (it) {
            return '<li><span>' + esc(it.name) + '</span>' +
              (it.premiumLabel && data.flavors.showPrices ? '<span class="bg-prem">' + esc(it.premiumLabel) + '</span>' : '') +
              '</li>';
          }).join('') +
          '</ul></div>'
        );
      }).join('') +
      '</div></div></section>'
    ) : '';

    var datesHtml = biz.accepting ? (
      '<section class="bg-sec" id="bg-dates"><div class="bg-wrap">' +
      '<div class="bg-sec-head"><div><h2>Upcoming Open Dates</h2>' +
      '<p>Tap an open date to start your Order Request pre-filled for that day.</p></div>' +
      '<a class="btn ghost" href="' + esc(data.planHub.openDates.href) + '">Full Calendar</a></div>' +
      '<div class="bg-dates-strip">' +
      (data.openDates.nextOpen.length
        ? data.openDates.nextOpen.slice(0, 3).map(function (d) {
            return '<a class="bg-date-btn" href="' + esc(data.orderRequest.buildOrderUrl({ date: d })) + '">&#128197; ' + esc(T.fmtShortDate(d)) + ' &rarr;</a>';
          }).join('')
        : '<a class="bg-date-btn" href="' + esc(data.planHub.openDates.href) + '">Check availability &rarr;</a>') +
      '</div></div></section>'
    ) : '';

    var reviewsHtml = data.reviews.items.length ? (
      '<section class="bg-sec" id="bg-reviews"><div class="bg-wrap">' +
      '<div class="bg-sec-head"><div><h2>Kind Words</h2>' +
      (data.reviews.averageText ? '<p>' + esc(data.reviews.averageText) + '</p>' : '') + '</div></div>' +
      '<div class="bg-rev-grid">' +
      data.reviews.items.slice(0, 3).map(function (r) {
        return '<article class="bg-rev-card"><div class="stars" aria-label="' + r.rating + ' out of 5 stars">' + '★'.repeat(r.rating) + '☆'.repeat(5 - r.rating) + '</div>' +
          '<p>&ldquo;' + esc(r.body) + '&rdquo;</p>' +
          '<small style="color:var(--muted)">' + esc(r.name) + (r.cake ? ' · ' + esc(r.cake) : '') + '</small></article>';
      }).join('') +
      '</div></div></section>'
    ) : '';

    var faqHtml = data.faq.length ? (
      '<section class="bg-sec" id="bg-faq"><div class="bg-wrap">' +
      '<div class="bg-sec-head"><div><h2>Frequently Asked Questions</h2></div></div>' +
      '<div class="bg-faq-list">' +
      data.faq.slice(0, 6).map(function (f) {
        return '<details class="bg-faq-item"><summary>' + esc(f.question) + '</summary><p>' + esc(f.answer) + '</p></details>';
      }).join('') +
      '</div></div></section>'
    ) : '';

    var lightboxHtml = (
      '<div class="bg-lb" id="bgLightbox" data-bg-lightbox role="dialog" aria-modal="true" aria-label="Cake detail">' +
      '<div class="bg-lb-card">' +
      '<div class="bg-lb-media"><img id="bgLbImg" alt=""></div>' +
      '<div class="bg-lb-body">' +
      '<div class="bg-lb-top"><span class="bg-lb-ref" id="bgLbRef"></span>' +
      '<button type="button" class="bg-lb-close" id="bgLbClose" aria-label="Close">&times;</button></div>' +
      '<h3 id="bgLbTitle"></h3>' +
      '<p id="bgLbCat" style="margin:0;color:var(--muted);font-size:14.5px"></p>' +
      '<a class="btn" id="bgLbOrder" href="' + esc(data.orderRequest.orderHref) + '">Request a Cake Like This</a>' +
      '<div class="bg-lb-nav"><button type="button" id="bgLbPrev">&larr; Prev</button><button type="button" id="bgLbNext">Next &rarr;</button></div>' +
      '</div></div></div>'
    );

    return {
      hero: heroHtml,
      beforeSections: jumpHtml,
      sections: {
        gallery: galleryHtml,
        flavors: flavorsHtml,
        plan: datesHtml,
        reviews: reviewsHtml,
        faq: faqHtml,
        about: ''
      },
      order: ['gallery', 'flavors', 'plan', 'reviews', 'faq'],
      afterMain: lightboxHtml,
      hideCtaBand: false
    };
  }

  function run(rt) {
    var data = state.data;
    if (!data) return;
    var esc = rt.esc;
    var urls = rt.urls || {};
    var sign = rt.sign || function () { return Promise.resolve(); };
    state.urls = urls;

    var grid = document.getElementById('bgGrid');
    var moreBtn = document.getElementById('bgMore');
    var lb = document.getElementById('bgLightbox');
    var lbImg = document.getElementById('bgLbImg');
    var lbRef = document.getElementById('bgLbRef');
    var lbTitle = document.getElementById('bgLbTitle');
    var lbCat = document.getElementById('bgLbCat');
    var lbOrder = document.getElementById('bgLbOrder');

    function filtered() {
      return data.gallery.items.filter(function (x) {
        return !x.blur && (!state.cat || x.category === state.cat);
      });
    }

    function renderGrid() {
      if (!grid) return;
      var list = filtered();
      var slice = list.slice(0, state.shown);
      sign(slice.map(function (x) { return x.thumb || x.path; })).then(function () {
        grid.innerHTML = slice.map(function (it, idx) {
          var src = urls[it.thumb] || urls[it.path] || '';
          return (
            '<button type="button" class="bg-tile" data-bg-idx="' + idx + '" data-ref-id="' + esc(it.refId) + '" aria-label="View ' + esc(it.title) + ' (' + esc(it.refId) + ')">' +
            (src ? '<img src="' + esc(src) + '" alt="' + esc(it.title) + '" loading="lazy">' : '') +
            '<span class="bg-tile-ref">Ref #' + esc(it.refId) + '</span>' +
            '<span class="bg-tile-cap">' + esc(it.title) + '</span>' +
            '</button>'
          );
        }).join('');
        if (moreBtn) moreBtn.hidden = slice.length >= list.length;
      });
    }

    function openLb(idx) {
      var list = filtered();
      if (!list.length || !lb) return;
      state.lbIdx = (idx + list.length) % list.length;
      var item = list[state.lbIdx];
      sign([item.path || item.thumb]).then(function () {
        var signed = urls[item.path] || urls[item.thumb] || '';
        lbImg.src = signed;
        lbImg.alt = item.title;
        lbRef.textContent = 'Ref #' + item.refId;
        lbTitle.textContent = item.title;
        lbCat.textContent = item.category + (item.note ? ' · ' + item.note : '');
        lbOrder.href = data.orderRequest.buildLikeUrl(item, signed);
        lbOrder.hidden = !data.orderRequest.enabled;
        lb.classList.add('on');
        document.getElementById('bgLbClose').focus();
      });
    }

    function closeLb() {
      if (lb) lb.classList.remove('on');
    }

    renderGrid();

    document.querySelectorAll('[data-bg-cat]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.cat = btn.dataset.bgCat || '';
        state.shown = 12;
        document.querySelectorAll('[data-bg-cat]').forEach(function (b) {
          b.setAttribute('aria-pressed', String(b === btn));
        });
        renderGrid();
      });
    });

    if (moreBtn) {
      moreBtn.addEventListener('click', function () {
        state.shown += 12;
        renderGrid();
      });
    }

    if (grid) {
      grid.addEventListener('click', function (e) {
        var tile = e.target.closest('[data-bg-idx]');
        if (tile) openLb(Number(tile.dataset.bgIdx));
      });
    }

    var closeBtn = document.getElementById('bgLbClose');
    var prevBtn = document.getElementById('bgLbPrev');
    var nextBtn = document.getElementById('bgLbNext');
    if (closeBtn) closeBtn.addEventListener('click', closeLb);
    if (prevBtn) prevBtn.addEventListener('click', function () { openLb(state.lbIdx - 1); });
    if (nextBtn) nextBtn.addEventListener('click', function () { openLb(state.lbIdx + 1); });
    if (lb) {
      lb.addEventListener('click', function (e) { if (e.target === lb) closeLb(); });
    }
    document.addEventListener('keydown', function (e) {
      if (!lb || !lb.classList.contains('on')) return;
      if (e.key === 'Escape') closeLb();
      if (e.key === 'ArrowLeft') openLb(state.lbIdx - 1);
      if (e.key === 'ArrowRight') openLb(state.lbIdx + 1);
    });
  }

  T.registerRenderer('bakeshop-grid', {
    id: 'bakeshop-grid',
    tier: 'lower',
    wave: 1,
    build: build,
    run: run
  });
})();
