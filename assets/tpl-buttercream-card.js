/* Buttercream Card (Lower Tier)
 * Airy single-column editorial layout, sticky mobile "Request a Cake" CTA,
 * expandable flavor accordion, 4-step ordering strip, compact quote form.
 */
(function () {
  'use strict';
  var T = window.DCBSiteTemplates;
  if (!T) return;

  var state = {
    cat: '',
    shown: 6,
    refItem: null,
    data: null,
    urls: {}
  };

  function fmtDateLabel(iso) {
    return T.fmtShortDate(iso) || iso;
  }

  function build(ctx) {
    var esc = ctx.esc;
    var data = ctx.data;
    state.data = data;
    state.cat = '';
    state.shown = 6;
    state.refItem = null;

    var biz = data.business;
    var gal = data.gallery;
    var nextOpen = data.openDates.nextOpen[0] || '';
    var heroPath = biz.heroImg || (gal.items.find(function (x) { return !x.blur; }) || {}).path || '';
    var contactBits = [];
    if (data.contact.email) contactBits.push('<a href="mailto:' + esc(data.contact.email) + '">' + esc(data.contact.email) + '</a>');
    if (data.contact.phone) contactBits.push('<a href="tel:' + esc(data.contact.phone.replace(/[^0-9+]/g, '')) + '">' + esc(data.contact.phone) + '</a>');
    if (data.contact.pickupAddress) contactBits.push('<span>' + esc(data.contact.pickupAddress) + '</span>');

    var heroHtml = (
      '<section class="bc-sec bc-hero" data-bc-hero>' +
      '<div class="bc-col"><div class="bc-card">' +
      (biz.area || biz.tagline ? '<p class="bc-eyebrow">' + esc(biz.area || biz.tagline) + '</p>' : '') +
      '<h1>' + esc(biz.name) + '</h1>' +
      (biz.intro ? '<p class="bc-intro">' + esc(biz.intro) + '</p>' : '') +
      (nextOpen && biz.accepting
        ? '<a class="bc-date-chip" href="#bcQuoteForm"><i aria-hidden="true"></i>Next Open Date: ' + esc(fmtDateLabel(nextOpen)) + '</a>'
        : '') +
      '<div class="bc-hero-actions">' +
      (biz.accepting
        ? '<a class="btn" href="#bcQuoteForm">Request a Cake</a>'
        : '<span class="bc-eyebrow">' + esc(biz.pauseMsg || 'Online requests are paused.') + '</span>') +
      (data.flavors.groups.length ? '<a class="btn ghost" href="#bcFlavors">Explore Flavors</a>' : '') +
      '</div>' +
      (heroPath
        ? '<button type="button" class="bc-hero-img" data-hero="' + esc(heroPath) + '" aria-label="View featured cake">' +
          '<img data-cover="' + esc(heroPath) + '" alt="' + esc(biz.name) + ' featured cake" style="visibility:hidden"></button>'
        : '') +
      '</div></div></section>'
    );

    var stepsHtml = (
      '<section class="bc-sec" data-bc-steps aria-label="How ordering works">' +
      '<div class="bc-col">' +
      '<div class="bc-head"><p class="bc-eyebrow">Simple Process</p><h2>How Ordering Works</h2></div>' +
      '<ol class="bc-steps">' +
      data.steps.slice(0, 4).map(function (st) {
        return '<li class="bc-step"><span class="bc-sn">' + st.step + '</span><b>' + esc(st.title) + '</b><span>' + esc(st.description) + '</span></li>';
      }).join('') +
      '</ol></div></section>'
    );

    var galleryHtml = gal.items.length ? (
      '<section class="bc-sec" id="bcGallery" data-bc-gallery>' +
      '<div class="bc-col">' +
      '<div class="bc-head"><p class="bc-eyebrow">Portfolio</p><h2>Selected Cakes</h2>' +
      '<p class="bc-sub">' + gal.total + ' custom creations across ' + Math.max(1, gal.categories.length) + ' categories. Tap any Reference ID to start a quote.</p></div>' +
      (gal.categories.length > 1
        ? '<div class="bc-cats" role="group" aria-label="Filter gallery">' +
          '<button type="button" class="bc-cat-pill" data-bc-cat="" aria-pressed="true">All <small>(' + gal.total + ')</small></button>' +
          gal.categories.map(function (c) {
            return '<button type="button" class="bc-cat-pill" data-bc-cat="' + esc(c.name) + '" aria-pressed="false">' + esc(c.name) + ' <small>(' + c.count + ')</small></button>';
          }).join('') +
          '</div>'
        : '') +
      '<div class="bc-gal-grid" id="bcGalGrid" aria-live="polite"></div>' +
      '<div class="bc-gal-more"><button type="button" class="btn ghost" id="bcGalMore" hidden>Show More Cakes</button></div>' +
      '</div></section>'
    ) : '';

    var flavorsHtml = data.flavors.groups.length ? (
      '<section class="bc-sec" id="bcFlavors" data-bc-flavors>' +
      '<div class="bc-col">' +
      '<div class="bc-head"><p class="bc-eyebrow">Menu</p><h2>Flavors &amp; Fillings</h2>' +
      '<p class="bc-sub">Open each section to browse flavors and premium per-tier options. Tap &ldquo;Pick&rdquo; to prefill your quote request.</p></div>' +
      '<div class="bc-acc-list">' +
      data.flavors.groups.map(function (g, idx) {
        var groupType = /filling/i.test(g.title) ? 'filling' : (/cake|flavor/i.test(g.title) ? 'flavor' : 'other');
        return (
          '<details class="bc-acc"' + (idx === 0 ? ' open' : '') + '>' +
          '<summary><span>' + esc(g.title) + '</span>' +
          '<span class="bc-acc-meta"><span>' + g.items.length + ' options</span><span class="bc-acc-icon" aria-hidden="true">+</span></span></summary>' +
          '<ul class="bc-flav-items">' +
          g.items.map(function (it) {
            return (
              '<li class="bc-flav-row"><div>' +
              '<div class="bc-flav-name"><span>' + esc(it.name) + '</span>' +
              (it.premiumLabel && data.flavors.showPrices ? '<span class="bc-prem-pill">' + esc(it.premiumLabel) + '</span>' : '') +
              '</div>' +
              (it.description ? '<p class="bc-flav-desc">' + esc(it.description) + '</p>' : '') +
              '</div>' +
              (groupType !== 'other' && biz.accepting
                ? '<button type="button" class="bc-pick-btn" data-bc-pick-type="' + groupType + '" data-bc-pick-val="' + esc(it.name) + '">Pick</button>'
                : '') +
              '</li>'
            );
          }).join('') +
          '</ul></details>'
        );
      }).join('') +
      '</div></div></section>'
    ) : '';

    // Build flavor & filling select options for the compact quote form
    var flavorGroup = data.flavors.groups.find(function (g) { return /cake|flavor/i.test(g.title); }) || data.flavors.groups[0];
    var fillingGroup = data.flavors.groups.find(function (g) { return /filling/i.test(g.title); });
    var optHtml = function (g) {
      if (!g) return '';
      return g.items.map(function (it) {
        var extra = (it.premiumLabel && data.flavors.showPrices) ? ' (' + it.premiumLabel + ')' : '';
        return '<option value="' + esc(it.name) + '">' + esc(it.name + extra) + '</option>';
      }).join('');
    };

    var quoteFormHtml = biz.accepting ? (
      '<section class="bc-sec" id="bcQuoteSection" data-bc-quote>' +
      '<div class="bc-col"><div class="bc-card">' +
      '<div class="bc-head" style="margin-bottom:18px"><p class="bc-eyebrow">Quick Quote</p><h2>Request a Cake</h2>' +
      '<p class="bc-sub">Start your details here and continue to the full order form with everything pre-filled.</p></div>' +
      '<form class="bc-quote-form" id="bcQuoteForm" novalidate>' +
      '<div class="bc-ref-chip" id="bcRefChip" hidden><span id="bcRefLabel"></span><button type="button" id="bcRefClear">Remove</button></div>' +
      '<div class="bc-qf-grid">' +
      '<div class="bc-field"><label for="bcDate">Event Date</label><input id="bcDate" type="date" min="' + esc(data.openDates.minDate) + '"' + (nextOpen ? ' value="' + esc(nextOpen) + '"' : '') + '>' +
      '<p class="bc-qf-status" id="bcDateStatus"></p></div>' +
      '<div class="bc-field"><label for="bcGuests">Estimated Guests</label><input id="bcGuests" type="number" min="1" max="1000" inputmode="numeric" placeholder="e.g. 30"></div>' +
      (flavorGroup ? '<div class="bc-field"><label for="bcFlavor">Cake Flavor</label><select id="bcFlavor"><option value="">Choose a flavor…</option>' + optHtml(flavorGroup) + '</select></div>' : '') +
      (fillingGroup ? '<div class="bc-field"><label for="bcFilling">Filling</label><select id="bcFilling"><option value="">Choose a filling…</option>' + optHtml(fillingGroup) + '</select></div>' : '') +
      '</div>' +
      '<button type="submit" class="btn" style="width:100%">Continue to Full Order Request &rarr;</button>' +
      '</form>' +
      (contactBits.length ? '<div class="bc-contact-row">' + contactBits.join('') + '</div>' : '') +
      '</div></div></section>'
    ) : '';

    var aboutHtml = biz.about ? (
      '<section class="bc-sec" id="bcAbout"><div class="bc-col"><div class="bc-card">' +
      '<div class="bc-head" style="margin-bottom:16px"><p class="bc-eyebrow">About the Baker</p><h2>' + esc(biz.name) + '</h2></div>' +
      '<div class="bc-about-text">' + biz.about.split(/\n{2,}/).map(function (p) { return '<p>' + esc(p).replace(/\n/g, '<br>') + '</p>'; }).join('') + '</div>' +
      '</div></div></section>'
    ) : '';

    var reviewsHtml = data.reviews.items.length ? (
      '<section class="bc-sec" id="bcReviews"><div class="bc-col">' +
      '<div class="bc-head"><p class="bc-eyebrow">Kind Words</p><h2>Customer Reviews</h2>' +
      (data.reviews.averageText ? '<p class="bc-sub">' + esc(data.reviews.averageText) + '</p>' : '') + '</div>' +
      '<div class="bc-rev-list">' +
      data.reviews.items.slice(0, 3).map(function (r) {
        return '<article class="bc-rev"><div class="bc-rev-stars" aria-label="' + r.rating + ' out of 5 stars">' + '★'.repeat(r.rating) + '☆'.repeat(5 - r.rating) + '</div>' +
          '<p>&ldquo;' + esc(r.body) + '&rdquo;</p>' +
          '<small>' + esc(r.name) + (r.cake ? ' · ' + esc(r.cake) : '') + '</small></article>';
      }).join('') +
      '</div></div></section>'
    ) : '';

    var faqHtml = data.faq.length ? (
      '<section class="bc-sec" id="bcFaq"><div class="bc-col">' +
      '<div class="bc-head"><p class="bc-eyebrow">FAQ</p><h2>Good Questions</h2></div>' +
      '<div class="bc-acc-list">' +
      data.faq.slice(0, 6).map(function (f) {
        return '<details class="bc-acc"><summary><span>' + esc(f.question) + '</span><span class="bc-acc-icon" aria-hidden="true">+</span></summary>' +
          '<div style="padding:12px 18px 16px;font-size:15px;color:var(--muted);line-height:1.6">' + esc(f.answer) + '</div></details>';
      }).join('') +
      '</div></div></section>'
    ) : '';

    var stickyHtml = biz.accepting ? (
      '<div class="bc-sticky-cta" id="bcStickyCta" role="region" aria-label="Request a cake">' +
      '<div class="bc-st-copy"><b>' + esc(biz.name) + '</b>' +
      '<small>' + (nextOpen ? 'Next open: ' + esc(fmtDateLabel(nextOpen)) : 'Custom cakes to order') + '</small></div>' +
      '<a class="btn" href="#bcQuoteForm">Request a Cake</a></div>'
    ) : '';

    return {
      hero: heroHtml,
      sections: {
        gallery: galleryHtml,
        flavors: flavorsHtml,
        about: aboutHtml,
        reviews: reviewsHtml,
        faq: faqHtml,
        plan: quoteFormHtml
      },
      order: ['gallery', 'flavors', 'plan', 'about', 'reviews', 'faq'],
      beforeSections: stepsHtml,
      afterMain: stickyHtml,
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

    var grid = document.getElementById('bcGalGrid');
    var moreBtn = document.getElementById('bcGalMore');

    function filteredItems() {
      return data.gallery.items.filter(function (it) {
        return !it.blur && (!state.cat || it.category === state.cat);
      });
    }

    function renderGallery() {
      if (!grid) return;
      var list = filteredItems();
      var slice = list.slice(0, state.shown);
      var paths = slice.map(function (x) { return x.thumb || x.path; });
      sign(paths).then(function () {
        grid.innerHTML = slice.map(function (it) {
          var src = urls[it.thumb] || urls[it.path] || '';
          return (
            '<figure class="bc-gitem">' +
            '<button type="button" class="bc-gbtn" data-hero="' + esc(it.path) + '" data-ht="' + esc(it.title) + '" data-hc="' + esc(it.category) + '" data-hr="' + esc(it.refId) + '" aria-label="View ' + esc(it.title) + '">' +
            (src ? '<img src="' + esc(src) + '" alt="' + esc(it.title) + '" loading="lazy">' : '') +
            '</button>' +
            '<figcaption class="bc-gcap"><div><strong>' + esc(it.title) + '</strong><small>' + esc(it.category) + '</small></div>' +
            '<button type="button" class="bc-ref-btn" data-bc-ref="' + esc(it.refId) + '" title="Use this reference in your quote">' + esc(it.refId) + '</button>' +
            '</figcaption></figure>'
          );
        }).join('');
        if (moreBtn) moreBtn.hidden = slice.length >= list.length;
      });
    }

    renderGallery();

    document.querySelectorAll('[data-bc-cat]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.cat = btn.dataset.bcCat || '';
        state.shown = 6;
        document.querySelectorAll('[data-bc-cat]').forEach(function (b) {
          b.setAttribute('aria-pressed', String(b === btn));
        });
        renderGallery();
      });
    });

    if (moreBtn) {
      moreBtn.addEventListener('click', function () {
        state.shown += 6;
        renderGallery();
      });
    }

    var form = document.getElementById('bcQuoteForm');
    var refChip = document.getElementById('bcRefChip');
    var refLabel = document.getElementById('bcRefLabel');
    var refClear = document.getElementById('bcRefClear');
    var dateInput = document.getElementById('bcDate');
    var dateStatus = document.getElementById('bcDateStatus');
    var guestsInput = document.getElementById('bcGuests');
    var flavorSelect = document.getElementById('bcFlavor');
    var fillingSelect = document.getElementById('bcFilling');

    function updateRefChip() {
      if (!refChip || !refLabel) return;
      if (state.refItem) {
        refChip.hidden = false;
        refLabel.textContent = 'Reference: ' + state.refItem.title + ' (' + state.refItem.refId + ')';
      } else {
        refChip.hidden = true;
        refLabel.textContent = '';
      }
    }

    function updateDateStatus() {
      if (!dateInput || !dateStatus) return;
      var val = dateInput.value;
      dateStatus.className = 'bc-qf-status';
      if (!val) {
        dateStatus.textContent = '';
        return;
      }
      var st = data.openDates.dayState(val);
      if (st === 'open') {
        dateStatus.textContent = '✓ This date is currently open';
        dateStatus.classList.add('is-open');
      } else if (st === 'full') {
        dateStatus.textContent = 'Booked — ask about the waitlist';
        dateStatus.classList.add('is-full');
      } else if (st === 'soon') {
        dateStatus.textContent = 'Inside minimum notice window';
        dateStatus.classList.add('is-full');
      } else {
        dateStatus.textContent = 'Closed on this day';
        dateStatus.classList.add('is-full');
      }
    }

    if (dateInput) {
      dateInput.addEventListener('change', updateDateStatus);
      updateDateStatus();
    }

    if (refClear) {
      refClear.addEventListener('click', function () {
        state.refItem = null;
        updateRefChip();
      });
    }

    document.addEventListener('click', function (e) {
      var refBtn = e.target.closest('[data-bc-ref]');
      if (refBtn) {
        var found = data.gallery.items.find(function (x) { return x.refId === refBtn.dataset.bcRef; });
        if (found) {
          state.refItem = found;
          updateRefChip();
          if (form) form.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        return;
      }
      var pickBtn = e.target.closest('[data-bc-pick-type]');
      if (pickBtn) {
        var tp = pickBtn.dataset.bcPickType;
        var val = pickBtn.dataset.bcPickVal;
        if (tp === 'flavor' && flavorSelect) flavorSelect.value = val;
        if (tp === 'filling' && fillingSelect) fillingSelect.value = val;
        if (form) form.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    });

    if (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var fl = flavorSelect ? flavorSelect.value : '';
        var fi = fillingSelect ? fillingSelect.value : '';
        var slice = [fl ? fl + ' cake' : '', fi ? fi + ' filling' : ''].filter(Boolean).join(' with ');
        var url = data.orderRequest.buildOrderUrl({
          date: dateInput ? dateInput.value : '',
          guests: guestsInput ? guestsInput.value : '',
          slice: slice,
          like: state.refItem ? state.refItem.title : '',
          ref: state.refItem ? state.refItem.refId : '',
          pic: state.refItem ? (state.refItem.path || state.refItem.thumb) : ''
        });
        location.href = url;
      });
    }

    // Sticky mobile CTA hides when quote form or footer enters viewport
    var sticky = document.getElementById('bcStickyCta');
    if (sticky && 'IntersectionObserver' in window) {
      var targets = [document.getElementById('bcQuoteSection'), document.querySelector('footer.foot')].filter(Boolean);
      var visible = new Set();
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) visible.add(entry.target);
          else visible.delete(entry.target);
        });
        sticky.classList.toggle('is-hidden', visible.size > 0);
      }, { threshold: 0.1 });
      targets.forEach(function (el) { io.observe(el); });
    }
  }

  T.registerRenderer('buttercream-card', {
    id: 'buttercream-card',
    tier: 'lower',
    wave: 1,
    build: build,
    run: run
  });
})();
