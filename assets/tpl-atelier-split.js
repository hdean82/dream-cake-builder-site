/* Atelier Split (Pro Tier)
 * 50/50 split hero inspired by Sprinkle Me Silly, bright white gallery surfaces
 * with #6d4bb5 violet accents, categorized gallery with Reference-ID lightbox
 * ("Order Something Like This"), Plan Your Cake hub (Open Dates, Serving Guide,
 * Gift Cards, Cake Guides), and pre-filled order request flow.
 */
(function () {
  'use strict';
  var T = window.DCBSiteTemplates;
  if (!T) return;

  var state = {
    cat: '',
    q: '',
    shown: 9,
    lbIdx: -1,
    brief: {
      date: '',
      guests: 36,
      flavor: '',
      filling: '',
      refItem: null
    },
    data: null,
    urls: {}
  };

  function pickServingSize(servings, guests) {
    if (!servings || !servings.length) return null;
    var sorted = servings.slice().sort(function (a, b) { return a.servings - b.servings; });
    return sorted.find(function (s) { return s.servings >= guests; }) || sorted[sorted.length - 1];
  }

  function build(ctx) {
    var esc = ctx.esc;
    var data = ctx.data;
    state.data = data;
    state.cat = '';
    state.q = '';
    state.shown = 9;
    state.lbIdx = -1;
    state.brief = {
      date: data.openDates.nextOpen[0] || '',
      guests: 36,
      flavor: '',
      filling: '',
      refItem: null
    };

    var biz = data.business;
    var gal = data.gallery;
    var cleanItems = gal.items.filter(function (x) { return !x.blur; });
    var heroList = [];
    if (biz.heroImg) heroList.push({ path: biz.heroImg, title: biz.name, refId: '' });
    cleanItems.slice(0, 3).forEach(function (x) {
      if (!heroList.some(function (h) { return h.path === x.path; })) heroList.push(x);
    });
    heroList = heroList.slice(0, 3);
    var firstHero = heroList[0] ? heroList[0].path : '';
    var nextOpen = data.openDates.nextOpen[0] || '';

    var heroHtml = (
      '<section class="as-hero" data-as-hero>' +
      '<div class="as-hero-copy">' +
      (biz.area || biz.tagline ? '<p class="as-eyebrow">' + esc(biz.area || biz.tagline) + '</p>' : '') +
      (biz.accepting && nextOpen
        ? '<a class="as-open-pill" href="#asPlanHub"><i aria-hidden="true"></i>Next Open Date: ' + esc(T.fmtShortDate(nextOpen)) + '</a>'
        : '') +
      '<h1>' + esc(biz.name) + '</h1>' +
      (biz.intro ? '<p class="as-intro">' + esc(biz.intro) + '</p>' : '') +
      '<div class="as-hero-btns">' +
      (biz.accepting ? '<a class="btn" href="' + esc(data.orderRequest.orderHref) + '">Request a Cake</a>' : '') +
      (cleanItems.length ? '<a class="btn ghost" href="#asGallery">Explore Gallery</a>' : '') +
      '</div>' +
      '<div class="as-hero-stats">' +
      '<div><b>' + gal.total + '</b><small>Gallery Cakes</small></div>' +
      '<div><b>' + gal.categories.length + '</b><small>Categories</small></div>' +
      (data.reviews.count ? '<div><b>' + data.reviews.count + ' Reviews</b><small>Happy Clients</small></div>' : '') +
      '</div></div>' +
      '<div class="as-hero-media">' +
      (firstHero
        ? '<button type="button" class="as-hero-main-btn" id="asHeroMainBtn" data-hero="' + esc(firstHero) + '" aria-label="View featured cake">' +
          '<img id="asHeroMainImg" data-cover="' + esc(firstHero) + '" alt="' + esc(biz.name) + ' custom cake" style="visibility:hidden"></button>'
        : '') +
      (heroList.length > 1
        ? '<div class="as-hero-thumbs" role="group" aria-label="Featured cakes">' +
          heroList.map(function (h, i) {
            return '<button type="button" class="as-hero-thumb" data-as-hthumb="' + esc(h.path) + '" aria-pressed="' + (i === 0 ? 'true' : 'false') + '" aria-label="Show ' + esc(h.title) + '">' +
              '<img data-cover="' + esc(h.path) + '" alt="" style="visibility:hidden"></button>';
          }).join('') +
          '</div>'
        : '') +
      '</div></section>'
    );

    var galleryHtml = cleanItems.length ? (
      '<section class="as-sec" id="asGallery" data-as-gallery><div class="as-wrap">' +
      '<div class="as-head"><div><p class="as-eyebrow">Signature Portfolio</p><h2>Browse the Gallery</h2>' +
      '<p>Every cake carries a Reference ID so you can request something similar in one tap.</p></div></div>' +
      '<div class="as-gal-tools">' +
      (gal.categories.length > 1
        ? '<div class="as-cats" role="group" aria-label="Categories">' +
          '<button type="button" class="as-cat" data-as-cat="" aria-pressed="true">All <small>(' + gal.total + ')</small></button>' +
          gal.categories.map(function (c) {
            return '<button type="button" class="as-cat" data-as-cat="' + esc(c.name) + '" aria-pressed="false">' + esc(c.name) + ' <small>(' + c.count + ')</small></button>';
          }).join('') +
          '</div>'
        : '<div></div>') +
      '<input type="search" class="as-search" id="asGalSearch" placeholder="Search title, style, or Ref ID…" aria-label="Search gallery">' +
      '</div>' +
      '<div class="as-gal-grid" id="asGalGrid" aria-live="polite"></div>' +
      '<div style="text-align:center;margin-top:24px"><button type="button" class="btn ghost" id="asGalMore" hidden>Show More Cakes</button></div>' +
      '</div></section>'
    ) : '';

    var hub = data.planHub;
    var initSize = pickServingSize(data.servings, state.brief.guests);
    var planHubHtml = (
      '<section class="as-sec tint" id="asPlanHub" data-as-plan-hub><div class="as-wrap">' +
      '<div class="as-head"><div><p class="as-eyebrow">Plan Your Cake</p><h2>Everything You Need to Book</h2>' +
      '<p>Check open dates, estimate servings, send a gift card, or browse our cake care guides.</p></div></div>' +
      '<div class="as-hub-grid">' +
      // 1. Open Dates
      '<article class="as-hub-card" data-hub="open-dates">' +
      '<p class="as-eyebrow" style="margin:0">01 &middot; Availability</p>' +
      '<h3>' + esc(hub.openDates.title) + '</h3>' +
      '<p>' + esc(hub.openDates.subtitle) + '</p>' +
      '<div class="as-chip-row">' +
      data.openDates.nextOpen.slice(0, 3).map(function (d, i) {
        return '<button type="button" class="as-date-chip" data-as-date="' + esc(d) + '" aria-pressed="' + (i === 0 ? 'true' : 'false') + '">' + esc(T.fmtShortDate(d)) + '</button>';
      }).join('') +
      '</div>' +
      '<a class="as-hub-link" href="' + esc(hub.openDates.href) + '">' + esc(hub.openDates.cta) + ' &rarr;</a>' +
      '</article>' +
      // 2. Serving Guide
      '<article class="as-hub-card" data-hub="serving-guide">' +
      '<p class="as-eyebrow" style="margin:0">02 &middot; Sizing</p>' +
      '<h3>' + esc(hub.servingGuide.title) + '</h3>' +
      '<div class="as-slider-row">' +
      '<label for="asGuestRange" style="font:600 14px var(--font)">Guests: <span id="asGuestVal">' + state.brief.guests + '</span></label>' +
      '<input id="asGuestRange" type="range" min="12" max="150" step="2" value="' + state.brief.guests + '">' +
      '<div class="as-serv-out"><b id="asServRec">' + (initSize ? esc(initSize.name) + ' · ~' + initSize.servings + ' servings' : 'Custom sizing') + '</b>' +
      '<span id="asServPrice">' + (initSize && initSize.price ? 'From ' + esc(T.fmtMoney(initSize.price)) : '') + '</span></div>' +
      '</div>' +
      '<a class="as-hub-link" href="' + esc(hub.servingGuide.href) + '">' + esc(hub.servingGuide.cta) + ' &rarr;</a>' +
      '</article>' +
      // 3. Gift Cards
      '<article class="as-hub-card" data-hub="gift-cards">' +
      '<p class="as-eyebrow" style="margin:0">03 &middot; Gifting</p>' +
      '<h3>' + esc(hub.giftCards.title) + '</h3>' +
      '<p>' + esc(hub.giftCards.subtitle) + '</p>' +
      (hub.giftCards.enabled
        ? '<a class="as-hub-link" href="' + esc(hub.giftCards.href) + '">' + esc(hub.giftCards.cta) + ' &rarr;</a>'
        : '<span style="font-size:13.5px;color:var(--muted)">Ask about gift certificates inside your Order Request.</span>') +
      '</article>' +
      // 4. Cake Guides
      '<article class="as-hub-card" data-hub="cake-guides">' +
      '<p class="as-eyebrow" style="margin:0">04 &middot; Care &amp; Cutting</p>' +
      '<h3>' + esc(hub.cakeGuides.title) + '</h3>' +
      '<p>' + esc(hub.cakeGuides.subtitle) + '</p>' +
      '<a class="as-hub-link" href="' + esc(hub.cakeGuides.href) + '">' + esc(hub.cakeGuides.cta) + ' &rarr;</a>' +
      '</article>' +
      '</div></div></section>'
    );

    var flavorsHtml = data.flavors.groups.length ? (
      '<section class="as-sec" id="asFlavors"><div class="as-wrap">' +
      '<div class="as-head"><div><p class="as-eyebrow">The Menu</p><h2>Flavors &amp; Fillings</h2>' +
      '<p>Tap any flavor or filling to add it to your pre-filled Order Request below.</p></div></div>' +
      '<div class="as-flav-grid">' +
      data.flavors.groups.map(function (g) {
        var kind = /filling/i.test(g.title) ? 'filling' : (/cake|flavor/i.test(g.title) ? 'flavor' : 'other');
        return (
          '<div class="as-flav-card"><h3>' + esc(g.title) + '</h3><ul class="as-flav-list">' +
          g.items.map(function (it) {
            return '<li><button type="button" class="as-flav-chip" data-as-fkind="' + kind + '" data-as-fval="' + esc(it.name) + '" aria-pressed="false">' +
              '<span>' + esc(it.name) + '</span>' +
              (it.premiumLabel && data.flavors.showPrices ? '<span class="as-prem-tag">' + esc(it.premiumLabel) + '</span>' : '') +
              '</button></li>';
          }).join('') +
          '</ul></div>'
        );
      }).join('') +
      '</div></div></section>'
    ) : '';

    var briefHtml = biz.accepting ? (
      '<section class="as-sec tint" id="asBriefSection" data-as-brief><div class="as-wrap">' +
      '<div class="as-brief">' +
      '<div><p class="as-eyebrow">Pre-Filled Order Request</p><h2>Your Cake Brief</h2>' +
      '<div class="as-brief-tags" id="asBriefTags"></div></div>' +
      '<a class="btn" id="asBriefGo" href="' + esc(data.orderRequest.orderHref) + '">Start Pre-Filled Order Request &rarr;</a>' +
      '</div></div></section>'
    ) : '';

    var aboutHtml = biz.about ? (
      '<section class="as-sec" id="asAbout"><div class="as-wrap">' +
      '<div class="' + (biz.aboutImg ? 'as-about-grid' : '') + '">' +
      (biz.aboutImg ? '<div class="as-about-img"><img data-cover="' + esc(biz.aboutImg) + '" alt="' + esc(biz.name) + '" style="visibility:hidden"></div>' : '') +
      '<div><p class="as-eyebrow">Meet the Artist</p><h2 style="font-family:var(--hfont);font-size:clamp(30px,4vw,42px);font-weight:500;margin:0 0 14px">' + esc(biz.name) + '</h2>' +
      '<div style="color:var(--muted);line-height:1.7;font-size:16.5px">' + biz.about.split(/\n{2,}/).map(function (p) { return '<p style="margin:0 0 12px">' + esc(p).replace(/\n/g, '<br>') + '</p>'; }).join('') + '</div>' +
      '</div></div></div></section>'
    ) : '';

    var reviewsHtml = data.reviews.items.length ? (
      '<section class="as-sec tint" id="asReviews"><div class="as-wrap">' +
      '<div class="as-head"><div><p class="as-eyebrow">Client Love</p><h2>Kind Words</h2></div></div>' +
      '<div class="as-rev-grid">' +
      data.reviews.items.slice(0, 3).map(function (r) {
        return '<article class="as-rev-card"><div class="stars" aria-label="' + r.rating + ' out of 5 stars">' + '★'.repeat(r.rating) + '☆'.repeat(5 - r.rating) + '</div>' +
          '<p style="margin:0 0 10px">&ldquo;' + esc(r.body) + '&rdquo;</p>' +
          '<small style="color:var(--muted)">' + esc(r.name) + (r.cake ? ' · ' + esc(r.cake) : '') + '</small></article>';
      }).join('') +
      '</div></div></section>'
    ) : '';

    var faqHtml = data.faq.length ? (
      '<section class="as-sec" id="asFaq"><div class="as-wrap" style="max-width:820px">' +
      '<div class="as-head"><div><p class="as-eyebrow">FAQ</p><h2>Good Questions</h2></div></div>' +
      data.faq.slice(0, 6).map(function (f) {
        return '<details class="pol" style="border-bottom:1px solid var(--line)"><summary>' + esc(f.question) + '</summary><div class="ans"><p>' + esc(f.answer) + '</p></div></details>';
      }).join('') +
      '</div></section>'
    ) : '';

    var lightboxHtml = (
      '<div class="as-lb" id="asLightbox" data-as-lightbox role="dialog" aria-modal="true" aria-label="Cake detail">' +
      '<div class="as-lb-card">' +
      '<div class="as-lb-media"><img id="asLbImg" alt=""></div>' +
      '<div class="as-lb-side">' +
      '<div class="as-lb-top"><span class="as-lb-ref" id="asLbRef"></span>' +
      '<button type="button" class="as-lb-close" id="asLbClose" aria-label="Close">&times;</button></div>' +
      '<h3 id="asLbTitle"></h3>' +
      '<p id="asLbCat" style="margin:0;color:var(--muted);font-size:14.5px"></p>' +
      '<a class="btn" id="asLbOrder" href="' + esc(data.orderRequest.orderHref) + '">Order Something Like This</a>' +
      '<button type="button" class="btn ghost" id="asLbBriefAdd">Add to My Cake Brief</button>' +
      '<div class="as-lb-nav"><button type="button" id="asLbPrev">&larr; Prev</button><button type="button" id="asLbNext">Next &rarr;</button></div>' +
      '</div></div></div>'
    );

    return {
      hero: heroHtml,
      sections: {
        gallery: galleryHtml,
        plan: planHubHtml,
        flavors: flavorsHtml,
        about: aboutHtml,
        reviews: reviewsHtml,
        faq: faqHtml
      },
      order: ['gallery', 'plan', 'flavors', 'about', 'reviews', 'faq'],
      afterSections: briefHtml,
      afterMain: lightboxHtml,
      hideCtaBand: true
    };
  }

  function run(rt) {
    var data = state.data;
    if (!data) return;
    var esc = rt.esc;
    var urls = rt.urls || {};
    var sign = rt.sign || function () { return Promise.resolve(); };
    state.urls = urls;

    // Hero thumbnail switcher
    var heroMainImg = document.getElementById('asHeroMainImg');
    var heroMainBtn = document.getElementById('asHeroMainBtn');
    document.querySelectorAll('[data-as-hthumb]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var path = btn.dataset.asHthumb;
        sign([path]).then(function () {
          if (heroMainImg && urls[path]) {
            heroMainImg.src = urls[path];
            heroMainImg.style.visibility = '';
          }
          if (heroMainBtn) heroMainBtn.dataset.hero = path;
          document.querySelectorAll('[data-as-hthumb]').forEach(function (b) {
            b.setAttribute('aria-pressed', String(b === btn));
          });
        });
      });
    });

    // Cake Brief sync
    var briefTags = document.getElementById('asBriefTags');
    var briefGo = document.getElementById('asBriefGo');
    function updateBrief() {
      var b = state.brief;
      if (briefTags) {
        var tags = [];
        if (b.date) tags.push('<span class="as-btag">Date: ' + esc(T.fmtShortDate(b.date)) + ' <button type="button" data-as-clear="date" aria-label="Clear date">&times;</button></span>');
        if (b.guests) tags.push('<span class="as-btag">Guests: ' + esc(String(b.guests)) + '</span>');
        if (b.flavor) tags.push('<span class="as-btag">Flavor: ' + esc(b.flavor) + ' <button type="button" data-as-clear="flavor" aria-label="Clear flavor">&times;</button></span>');
        if (b.filling) tags.push('<span class="as-btag">Filling: ' + esc(b.filling) + ' <button type="button" data-as-clear="filling" aria-label="Clear filling">&times;</button></span>');
        if (b.refItem) tags.push('<span class="as-btag">Ref #' + esc(b.refItem.refId) + ': ' + esc(b.refItem.title) + ' <button type="button" data-as-clear="ref" aria-label="Clear reference">&times;</button></span>');
        briefTags.innerHTML = tags.length ? tags.join('') : '<span style="color:var(--muted);font-size:14.5px">Select a date, guest count, flavor, or gallery cake above to prefill your request.</span>';
      }
      if (briefGo) {
        var slice = [b.flavor ? b.flavor + ' cake' : '', b.filling ? b.filling + ' filling' : ''].filter(Boolean).join(' with ');
        briefGo.href = data.orderRequest.buildOrderUrl({
          date: b.date,
          guests: b.guests,
          slice: slice,
          like: b.refItem ? b.refItem.title : '',
          ref: b.refItem ? b.refItem.refId : '',
          pic: b.refItem ? (b.refItem.path || b.refItem.thumb) : ''
        });
      }
    }
    updateBrief();

    // Open dates quick-pick chips
    document.querySelectorAll('[data-as-date]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.brief.date = btn.dataset.asDate;
        document.querySelectorAll('[data-as-date]').forEach(function (b) {
          b.setAttribute('aria-pressed', String(b === btn));
        });
        updateBrief();
      });
    });

    // Serving slider
    var guestRange = document.getElementById('asGuestRange');
    var guestVal = document.getElementById('asGuestVal');
    var servRec = document.getElementById('asServRec');
    var servPrice = document.getElementById('asServPrice');
    if (guestRange) {
      guestRange.addEventListener('input', function () {
        var g = Number(guestRange.value) || 36;
        state.brief.guests = g;
        if (guestVal) guestVal.textContent = String(g);
        var rec = pickServingSize(data.servings, g);
        if (servRec) servRec.textContent = rec ? rec.name + ' · ~' + rec.servings + ' servings' : 'Custom sizing';
        if (servPrice) servPrice.textContent = rec && rec.price ? 'From ' + T.fmtMoney(rec.price) : '';
        updateBrief();
      });
    }

    // Flavor & filling chips
    document.querySelectorAll('[data-as-fkind]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var kind = btn.dataset.asFkind;
        var val = btn.dataset.asFval;
        if (kind === 'flavor') state.brief.flavor = state.brief.flavor === val ? '' : val;
        if (kind === 'filling') state.brief.filling = state.brief.filling === val ? '' : val;
        document.querySelectorAll('[data-as-fkind="' + kind + '"]').forEach(function (b) {
          var active = kind === 'flavor' ? state.brief.flavor === b.dataset.asFval : state.brief.filling === b.dataset.asFval;
          b.setAttribute('aria-pressed', String(active));
        });
        updateBrief();
      });
    });

    if (briefTags) {
      briefTags.addEventListener('click', function (e) {
        var clr = e.target.closest('[data-as-clear]');
        if (!clr) return;
        var k = clr.dataset.asClear;
        if (k === 'date') state.brief.date = '';
        if (k === 'flavor') state.brief.flavor = '';
        if (k === 'filling') state.brief.filling = '';
        if (k === 'ref') state.brief.refItem = null;
        updateBrief();
      });
    }

    // Gallery filtering, search & lightbox
    var grid = document.getElementById('asGalGrid');
    var moreBtn = document.getElementById('asGalMore');
    var searchInp = document.getElementById('asGalSearch');
    var lb = document.getElementById('asLightbox');
    var lbImg = document.getElementById('asLbImg');
    var lbRef = document.getElementById('asLbRef');
    var lbTitle = document.getElementById('asLbTitle');
    var lbCat = document.getElementById('asLbCat');
    var lbOrder = document.getElementById('asLbOrder');
    var lbBriefAdd = document.getElementById('asLbBriefAdd');

    function filtered() {
      var q = state.q.trim().toLowerCase();
      return data.gallery.items.filter(function (x) {
        if (x.blur) return false;
        if (state.cat && x.category !== state.cat) return false;
        if (q && (x.title + ' ' + x.category + ' ' + x.refId).toLowerCase().indexOf(q) < 0) return false;
        return true;
      });
    }

    function renderGrid() {
      if (!grid) return;
      var list = filtered();
      var slice = list.slice(0, state.shown);
      sign(slice.map(function (x) { return x.thumb || x.path; })).then(function () {
        if (!slice.length) {
          grid.innerHTML = '<p style="grid-column:1/-1;text-align:center;color:var(--muted);padding:24px 0">No cakes match that filter.</p>';
          if (moreBtn) moreBtn.hidden = true;
          return;
        }
        grid.innerHTML = slice.map(function (it, idx) {
          var src = urls[it.thumb] || urls[it.path] || '';
          return (
            '<figure class="as-card">' +
            '<button type="button" class="as-card-img" data-as-idx="' + idx + '" data-ref-id="' + esc(it.refId) + '" aria-label="Open ' + esc(it.title) + ' (' + esc(it.refId) + ')">' +
            (src ? '<img src="' + esc(src) + '" alt="' + esc(it.title) + '" loading="lazy">' : '') +
            '<span class="as-ref-tag">Ref #' + esc(it.refId) + '</span>' +
            '</button>' +
            '<figcaption class="as-card-cap"><div><strong>' + esc(it.title) + '</strong><small>' + esc(it.category) + '</small></div>' +
            '<button type="button" class="as-card-cta" data-as-idx="' + idx + '">View</button>' +
            '</figcaption></figure>'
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
        document.getElementById('asLbClose').focus();
      });
    }

    function closeLb() {
      if (lb) lb.classList.remove('on');
    }

    renderGrid();

    document.querySelectorAll('[data-as-cat]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.cat = btn.dataset.asCat || '';
        state.shown = 9;
        document.querySelectorAll('[data-as-cat]').forEach(function (b) {
          b.setAttribute('aria-pressed', String(b === btn));
        });
        renderGrid();
      });
    });

    if (searchInp) {
      searchInp.addEventListener('input', function () {
        state.q = searchInp.value;
        state.shown = 9;
        renderGrid();
      });
    }

    if (moreBtn) {
      moreBtn.addEventListener('click', function () {
        state.shown += 9;
        renderGrid();
      });
    }

    if (grid) {
      grid.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-as-idx]');
        if (btn) openLb(Number(btn.dataset.asIdx));
      });
    }

    if (lbBriefAdd) {
      lbBriefAdd.addEventListener('click', function () {
        var item = filtered()[state.lbIdx];
        if (!item) return;
        state.brief.refItem = item;
        updateBrief();
        closeLb();
        var sec = document.getElementById('asBriefSection');
        if (sec) sec.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    }

    var closeBtn = document.getElementById('asLbClose');
    var prevBtn = document.getElementById('asLbPrev');
    var nextBtn = document.getElementById('asLbNext');
    if (closeBtn) closeBtn.addEventListener('click', closeLb);
    if (prevBtn) prevBtn.addEventListener('click', function () { openLb(state.lbIdx - 1); });
    if (nextBtn) nextBtn.addEventListener('click', function () { openLb(state.lbIdx + 1); });
    if (lb) lb.addEventListener('click', function (e) { if (e.target === lb) closeLb(); });
    document.addEventListener('keydown', function (e) {
      if (!lb || !lb.classList.contains('on')) return;
      if (e.key === 'Escape') closeLb();
      if (e.key === 'ArrowLeft') openLb(state.lbIdx - 1);
      if (e.key === 'ArrowRight') openLb(state.lbIdx + 1);
    });
  }

  T.registerRenderer('atelier-split', {
    id: 'atelier-split',
    tier: 'pro',
    wave: 1,
    build: build,
    run: run
  });
})();
