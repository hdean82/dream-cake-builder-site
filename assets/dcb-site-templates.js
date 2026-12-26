/* Dream Cake Builder — Shared Artist Website Template Schema, Registry & Tier Gating
 * Single source of truth for all 10 templates (2 Lower Tier + 8 Pro Tier).
 * UMD-style: attaches window.DCBSiteTemplates in the browser and exports via module.exports in Node.
 * Every template consumes the canonical SiteData object returned by normalizeSiteData(raw)
 * so switching templates never loses gallery items, category counts, reference IDs,
 * flavors/fillings (with per-tier upcharges), open dates, reviews, FAQ, contact info,
 * or Order Request bindings.
 */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.DCBSiteTemplates = api;
    root.DCBTpl = root.DCBTpl || {};
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof window !== 'undefined' ? window : this), function () {
  'use strict';

  var DEFAULT_ID = 'buttercream-card';
  var ALIASES = {
    boutique: 'buttercream-card',
    buttercream: 'buttercream-card',
    bakeshop: 'bakeshop-grid',
    atelier: 'atelier-split'
  };

  var TEMPLATES = [
    // --- Lower Tier (2) ---
    {
      id: 'buttercream-card',
      name: 'Buttercream Card',
      tier: 'lower',
      minRank: 1,
      wave: 1,
      status: 'ready',
      dark: false,
      summary: 'Airy single-column editorial card with expandable flavor accordion, 4-step ordering strip, compact quote form, and sticky mobile CTA.',
      features: [
        'Single-column editorial layout',
        'Sticky mobile "Request a Cake" CTA',
        'Expandable flavor accordion',
        '4-step ordering strip',
        'Compact pre-filled quote form'
      ],
      preset: {
        bg: '#fffdfb',
        surface: '#ffffff',
        band: '#faf7fc',
        band2: '#f2ecf9',
        accent: '#6d4bb5',
        ink: '#221d29',
        hfont: 'Playfair Display',
        font: 'Source Sans 3',
        r: '12px',
        btn: 'solid'
      },
      assets: {
        css: '/assets/tpl-buttercream-card.css',
        js: '/assets/tpl-buttercream-card.js'
      }
    },
    {
      id: 'bakeshop-grid',
      name: 'Bakeshop Grid',
      tier: 'lower',
      minRank: 1,
      wave: 1,
      status: 'ready',
      dark: false,
      summary: 'High-contrast white canvas with sticky quick-jump pills, 3-column square gallery grid, live open-date badge, and tap-to-request lightbox.',
      features: [
        'High-contrast white canvas',
        'Quick-jump section pills',
        '3-column square gallery grid',
        'Live open-date badge',
        'Tap-to-request Reference-ID lightbox'
      ],
      preset: {
        bg: '#ffffff',
        surface: '#ffffff',
        band: '#f8f6fc',
        band2: '#efeaf8',
        accent: '#6d4bb5',
        ink: '#17131e',
        hfont: 'Plus Jakarta Sans',
        font: 'Source Sans 3',
        r: '6px',
        btn: 'solid'
      },
      assets: {
        css: '/assets/tpl-bakeshop-grid.css',
        js: '/assets/tpl-bakeshop-grid.js'
      }
    },

    // --- Pro Tier (8) ---
    {
      id: 'atelier-split',
      name: 'Atelier Split',
      tier: 'pro',
      minRank: 3,
      wave: 1,
      status: 'ready',
      dark: false,
      summary: '50/50 split hero inspired by Sprinkle Me Silly, bright white gallery surfaces with #6d4bb5 violet accents, Reference-ID lightbox, Plan Your Cake hub, and pre-filled order request flow.',
      features: [
        '50/50 split hero',
        'Bright white gallery surfaces with #6d4bb5 accents',
        'Categorized gallery + Reference-ID lightbox',
        'Plan Your Cake hub (Open Dates, Serving Guide, Gift Cards, Cake Guides)',
        'Pre-filled order request flow'
      ],
      preset: {
        bg: '#ffffff',
        surface: '#ffffff',
        band: '#f7f4fc',
        band2: '#ece5fa',
        accent: '#6d4bb5',
        ink: '#1e1828',
        hfont: 'Cormorant Garamond',
        font: 'Source Sans 3',
        r: '8px',
        btn: 'solid'
      },
      assets: {
        css: '/assets/tpl-atelier-split.css',
        js: '/assets/tpl-atelier-split.js'
      }
    },
    {
      id: 'lookbook-full-bleed',
      name: 'Lookbook Full-Bleed',
      tier: 'pro',
      minRank: 3,
      wave: 2,
      status: 'stub',
      dark: false,
      summary: 'Edge-to-edge editorial photography lookbook with numbered plates, quiet white captions, and direct Reference-ID ordering.',
      features: [
        'Full-bleed photographic chapters',
        'Numbered lookbook plates',
        'Quiet editorial flavor ledger',
        'Reference-ID quick request drawer'
      ],
      preset: {
        bg: '#ffffff',
        surface: '#ffffff',
        band: '#f8f6fb',
        band2: '#eee9f7',
        accent: '#6d4bb5',
        ink: '#1c1724',
        hfont: 'Cormorant Garamond',
        font: 'Source Sans 3',
        r: '2px',
        btn: 'outline'
      },
      assets: {
        css: '/assets/tpl-lookbook-full-bleed.css',
        js: '/assets/tpl-lookbook-full-bleed.js'
      }
    },
    {
      id: 'sprinkle-pop',
      name: 'Sprinkle Pop',
      tier: 'pro',
      minRank: 3,
      wave: 2,
      status: 'stub',
      dark: false,
      summary: 'Bright celebratory studio layout with joyful pill filters, interactive flavor combo builder, and upbeat white showcase cards.',
      features: [
        'Playful celebration hero',
        'Color-coded category pills',
        'Interactive flavor combo picker',
        'Pre-filled party quote bar'
      ],
      preset: {
        bg: '#ffffff',
        surface: '#ffffff',
        band: '#faf5ff',
        band2: '#f0e6fb',
        accent: '#6d4bb5',
        ink: '#241830',
        hfont: 'Fraunces',
        font: 'Source Sans 3',
        r: '18px',
        btn: 'solid'
      },
      assets: {
        css: '/assets/tpl-sprinkle-pop.css',
        js: '/assets/tpl-sprinkle-pop.js'
      }
    },
    {
      id: 'midnight-velvet',
      name: 'Midnight Velvet',
      tier: 'pro',
      minRank: 3,
      wave: 2,
      status: 'stub',
      dark: true,
      summary: 'Intentionally dark luxury evening showcase with deep velvet charcoal surfaces, luminous lilac accents, and dramatic gallery framing.',
      features: [
        'Deep dark velvet canvas',
        'Luminous lilac & champagne accents',
        'High-drama portrait gallery',
        'Dark-adaptive order request handoff'
      ],
      preset: {
        bg: '#14111a',
        surface: '#1d1826',
        band: '#191422',
        band2: '#261e34',
        accent: '#b794f4',
        ink: '#f5f1fa',
        hfont: 'Playfair Display',
        font: 'Source Sans 3',
        r: '6px',
        btn: 'solid',
        btnink: '#14111a',
        foot: '#0e0b13'
      },
      assets: {
        css: '/assets/tpl-midnight-velvet.css',
        js: '/assets/tpl-midnight-velvet.js'
      }
    },
    {
      id: 'market-stand',
      name: 'Market Stand',
      tier: 'pro',
      minRank: 3,
      wave: 2,
      status: 'stub',
      dark: false,
      summary: 'Crisp white neighborhood bakeshop storefront highlighting pickup windows, seasonal pre-orders, open dates, and quick menu browsing.',
      features: [
        'Pickup schedule & open-date strip',
        'Featured menu & pre-order shelf',
        'Square gallery grid with counts',
        'One-tap quote request'
      ],
      preset: {
        bg: '#ffffff',
        surface: '#ffffff',
        band: '#f7f5fb',
        band2: '#ece7f6',
        accent: '#6d4bb5',
        ink: '#1f1a28',
        hfont: 'Lora',
        font: 'Source Sans 3',
        r: '10px',
        btn: 'solid'
      },
      assets: {
        css: '/assets/tpl-market-stand.css',
        js: '/assets/tpl-market-stand.js'
      }
    },
    {
      id: 'storybook-scrapbook',
      name: 'Storybook Scrapbook',
      tier: 'pro',
      minRank: 3,
      wave: 2,
      status: 'stub',
      dark: false,
      summary: 'Warm cream-white keepsake layout with soft polaroid frames, baker story chapters, customer love notes, and keepsake reference tags.',
      features: [
        'Keepsake framed gallery prints',
        'Baker story & process chapters',
        'Customer love-note wall',
        'Tactile flavor menu card'
      ],
      preset: {
        bg: '#fffdf9',
        surface: '#ffffff',
        band: '#f9f6fc',
        band2: '#efe8f8',
        accent: '#6d4bb5',
        ink: '#261f2d',
        hfont: 'Playfair Display',
        font: 'Source Sans 3',
        r: '14px',
        btn: 'outline'
      },
      assets: {
        css: '/assets/tpl-storybook-scrapbook.css',
        js: '/assets/tpl-storybook-scrapbook.js'
      }
    },
    {
      id: 'minimal-studio',
      name: 'Minimal Studio',
      tier: 'pro',
      minRank: 3,
      wave: 2,
      status: 'stub',
      dark: false,
      summary: 'Architectural pure-white studio portfolio with strict hairline rules, generous negative space, and crisp typographic hierarchy.',
      features: [
        'Stark #fff architectural grid',
        'Hairline index navigation',
        'Clean Reference-ID specification sheet',
        'Distraction-free order flow'
      ],
      preset: {
        bg: '#ffffff',
        surface: '#ffffff',
        band: '#fafafa',
        band2: '#f1eef7',
        accent: '#6d4bb5',
        ink: '#16131c',
        hfont: 'Plus Jakarta Sans',
        font: 'Source Sans 3',
        r: '2px',
        btn: 'outline'
      },
      assets: {
        css: '/assets/tpl-minimal-studio.css',
        js: '/assets/tpl-minimal-studio.js'
      }
    },
    {
      id: 'showcase-hub',
      name: 'Showcase Hub',
      tier: 'pro',
      minRank: 3,
      wave: 2,
      status: 'stub',
      dark: false,
      summary: 'Modular white storefront dashboard uniting gallery categories, Plan Your Cake tools, flavors, reviews, FAQ, and quick request actions.',
      features: [
        'Modular bento showcase hero',
        'Integrated Plan Your Cake tiles',
        'Tabbed gallery & flavor browser',
        'Persistent Cake Brief summary'
      ],
      preset: {
        bg: '#ffffff',
        surface: '#ffffff',
        band: '#f6f3fc',
        band2: '#ebe4f8',
        accent: '#6d4bb5',
        ink: '#1c1626',
        hfont: 'Plus Jakarta Sans',
        font: 'Source Sans 3',
        r: '12px',
        btn: 'solid'
      },
      assets: {
        css: '/assets/tpl-showcase-hub.css',
        js: '/assets/tpl-showcase-hub.js'
      }
    }
  ];

  var BY_ID = Object.create(null);
  TEMPLATES.forEach(function (t) { BY_ID[t.id] = t; });

  var DEFAULT_SERVINGS = [
    { name: '6"', servings: 12, price: 0 },
    { name: '8"', servings: 24, price: 0 },
    { name: '4"+6"', servings: 18, price: 0 },
    { name: '6"+8"', servings: 36, price: 0 },
    { name: '10"', servings: 38, price: 0 },
    { name: '4"+6"+8"', servings: 42, price: 0 },
    { name: '6"+8"+10"', servings: 74, price: 0 },
    { name: 'Half Sheet', servings: 72, price: 0 }
  ];

  var DEFAULT_STEPS = [
    { n: 'Tell Us Your Idea', r: 'Share your event date, guest count, flavors, and any inspiration photo or reference ID.' },
    { n: 'Get Your Quote', r: 'We check availability and reply with your personal price and design notes.' },
    { n: 'Book Your Date', r: 'Approve your quote and pay your deposit to reserve your spot on the calendar.' },
    { n: 'Pick Up & Celebrate', r: 'Collect your freshly baked custom cake and enjoy every slice.' }
  ];

  function normalizeTemplateId(id) {
    var key = String(id || '').trim().toLowerCase();
    if (BY_ID[key]) return key;
    if (ALIASES[key]) return ALIASES[key];
    return DEFAULT_ID;
  }

  function getTemplate(id) {
    return BY_ID[normalizeTemplateId(id)] || BY_ID[DEFAULT_ID];
  }

  function isProPlan(planInfo) {
    if (planInfo === true) return true;
    if (planInfo == null || planInfo === false || planInfo === '') return false;
    if (typeof planInfo === 'number') return planInfo >= 3;
    if (typeof planInfo === 'string') {
      var s = planInfo.trim().toLowerCase();
      return s === 'pro' || s === 'business' || s === 'bakery' || s === 'owner' || s === 'beta';
    }
    if (typeof planInfo === 'object') {
      if (planInfo.pro === true || planInfo.business === true) return true;
      if (typeof planInfo.tier === 'number' && planInfo.tier >= 3) return true;
      if (typeof planInfo.rank === 'number' && planInfo.rank >= 3) return true;
      var plan = String(planInfo.plan || '').trim().toLowerCase();
      if (plan === 'pro' || plan === 'business' || plan === 'bakery') return true;
      var grant = String(planInfo.grant || '').trim().toLowerCase();
      if (grant === 'owner' || grant === 'beta' || grant === 'free') return true;
    }
    return false;
  }

  function canUseTemplate(id, planInfo) {
    var tpl = getTemplate(id);
    if (tpl.tier === 'lower') return true;
    return isProPlan(planInfo);
  }

  function resolveTemplate(requestedId, planInfo, opts) {
    opts = opts || {};
    var requested = normalizeTemplateId(requestedId);
    var reqTpl = getTemplate(requested);
    var allowed = canUseTemplate(requested, planInfo);
    var gated = !allowed;
    var allowPreview = !!opts.allowPreview;
    var effectiveId = (gated && !allowPreview) ? DEFAULT_ID : requested;
    var template = getTemplate(effectiveId);
    return {
      template: template,
      requested: requested,
      requestedTemplate: reqTpl,
      effectiveId: effectiveId,
      gated: gated,
      isStub: template.status !== 'ready',
      allowPreview: allowPreview
    };
  }

  function sanitizeRef(val) {
    var s = String(val || '').trim().replace(/[^A-Za-z0-9_-]/g, '');
    if (s.length < 2) return '';
    return s.slice(0, 24).toUpperCase();
  }

  function fnv1a(str) {
    var h = 2166136261 >>> 0;
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return h >>> 0;
  }

  function makeRefId(item, index) {
    if (item && typeof item === 'object') {
      var explicit = sanitizeRef(item.refId || item.ref);
      if (explicit) return explicit;
      if (typeof item.id === 'number' && isFinite(item.id) && item.id > 0) {
        return 'DCB-' + String(Math.trunc(item.id)).padStart(3, '0');
      }
      var seed = String(item.path || item.thumb || item.title || ('idx:' + (index || 0)));
      return 'DCB-' + String((fnv1a(seed) % 9000) + 1000);
    }
    return 'DCB-' + String((fnv1a(String(item || index || 0)) % 9000) + 1000);
  }

  function fmtMoney(v) {
    var n = Number(v);
    if (!isFinite(n)) return '$0';
    return '$' + n.toFixed(2).replace(/\.00$/, '');
  }

  function fmtPremium(delta, unit) {
    var n = Number(delta) || 0;
    if (n <= 0) return '';
    var suffix = unit === 'tier' ? ' / tier' : unit === 'dozen' ? ' / dozen' : '';
    return '+' + fmtMoney(n) + suffix;
  }

  function fmtShortDate(iso) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(iso || ''))) return '';
    var d = new Date(iso + 'T12:00:00');
    if (isNaN(d.getTime())) return '';
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }

  function appendParams(base, params) {
    var clean = Object.entries(params || {}).filter(function (pair) {
      return pair[1] !== undefined && pair[1] !== null && String(pair[1]).trim() !== '';
    });
    if (!clean.length) return base;
    var sep = base.indexOf('?') >= 0 ? '&' : '?';
    return base + sep + clean.map(function (pair) {
      return encodeURIComponent(pair[0]) + '=' + encodeURIComponent(String(pair[1]).trim());
    }).join('&');
  }

  function normalizeSiteData(raw) {
    raw = raw || {};
    var S = raw.S || {};
    var C = raw.C || S.site || {};
    var form = raw.form || {};
    var WD = typeof raw.WD === 'function' ? raw.WD : function (t) { return t; };
    var money = typeof raw.money === 'function' ? raw.money : fmtMoney;
    var showPrices = raw.FP === true || C.prices === true;

    var slug = String(raw.slug || S.slug || '').trim().toLowerCase();
    var name = String(raw.name || S.business || WD('Custom Cakes')).trim();
    var area = String(raw.AREA != null ? raw.AREA : (C.area || '')).trim();
    var today = String(raw.todayS || '').slice(0, 10) || new Date().toISOString().slice(0, 10);
    var minDate = String(raw.minD || today).slice(0, 10);
    var dayState = typeof raw.dayState === 'function' ? raw.dayState : function (ds) { return ds < minDate ? 'soon' : 'open'; };

    // Gallery normalization (items + category counts + deterministic Reference IDs)
    var G = raw.G || null;
    var hasLibrary = !!(raw.lib && G);
    var rawItems = Array.isArray(raw.gl) ? raw.gl : (hasLibrary && Array.isArray(G.items) ? G.items : (Array.isArray(raw.items) ? raw.items : []));
    var normItems = rawItems.map(function (item, idx) {
      var path = String(item.path || item.thumb || '').trim();
      var thumb = String(item.thumb || item.path || '').trim();
      var category = String(item.cat || item.category || item.event || '').trim();
      return {
        id: item.id != null ? item.id : null,
        refId: makeRefId(item, idx),
        path: path,
        thumb: thumb,
        title: String(item.title || WD('Custom Cake')).trim(),
        category: category,
        note: String(item.note || '').trim(),
        blur: !!item.blur,
        star: !!item.star
      };
    }).filter(function (x) { return x.path || x.thumb; });

    var catMap = Object.create(null);
    var categories = [];
    if (hasLibrary && Array.isArray(raw.cats) && raw.cats.length) {
      raw.cats.forEach(function (c) {
        var cname = String(c.name || '').trim();
        var count = Number(c.n != null ? c.n : c.count) || 0;
        if (!cname || count <= 0) return;
        var entry = { name: cname, count: count, cover: String(c.cover || '').trim() };
        catMap[cname] = entry;
        categories.push(entry);
      });
    } else {
      normItems.forEach(function (item) {
        if (!item.category) return;
        if (!catMap[item.category]) {
          catMap[item.category] = { name: item.category, count: 0, cover: item.thumb || item.path };
          categories.push(catMap[item.category]);
        }
        catMap[item.category].count++;
      });
    }
    var totalGallery = hasLibrary && Number(G.total) > 0 ? Number(G.total) : normItems.length;

    // Flavors & fillings (preserving premium per-tier upcharges & descriptions)
    var fd = raw.FD || (C.fdesc && typeof C.fdesc === 'object' ? C.fdesc : {});
    var rawFlav = Array.isArray(raw.flav) ? raw.flav : (Array.isArray(C.flavors) ? C.flavors : []);
    var flavorGroups = rawFlav.filter(function (g) {
      return g && g.t && Array.isArray(g.items) && g.items.length;
    }).map(function (g) {
      var unit = String(g.u || g.unit || '').trim();
      var pMap = (g.p && typeof g.p === 'object') ? g.p : {};
      var items = g.items.map(function (item) {
        var fname = typeof item === 'string' ? item : String(item.name || item.n || '');
        var delta = typeof item === 'object' && item.premiumDelta != null ? Number(item.premiumDelta) : (Number(pMap[fname]) || 0);
        return {
          name: fname,
          description: String((typeof item === 'object' && item.description) || fd[fname] || '').trim(),
          premiumDelta: delta > 0 ? delta : 0,
          premiumLabel: delta > 0 ? fmtPremium(delta, unit) : '',
          unit: unit
        };
      }).filter(function (x) { return x.name; });
      return {
        title: String(g.t).trim(),
        unit: unit,
        items: items
      };
    });

    var pricelist = showPrices && Array.isArray(C.pricelist)
      ? C.pricelist.filter(function (g) { return g && g.t && Array.isArray(g.rows) && g.rows.length; }).map(function (g) {
          return {
            title: String(g.t).trim(),
            unit: String(g.u || '').trim(),
            rows: g.rows.map(function (r) {
              return { name: String(r.n || '').trim(), price: Number(r.p) || 0, formatted: money(Number(r.p) || 0) };
            })
          };
        })
      : [];

    // Servings
    var rawServ = Array.isArray(raw.serv) ? raw.serv : (Array.isArray(C.serv) ? C.serv : []);
    var servings = rawServ.filter(function (s) { return s && s.n && Number(s.s) > 0; }).map(function (s) {
      return {
        name: String(s.n).trim(),
        servings: Number(s.s) || 0,
        price: showPrices ? (Number(s.p) || 0) : 0
      };
    });
    if (!servings.length && !raw.MK) {
      servings = DEFAULT_SERVINGS.slice();
    }

    // Open dates
    var nextOpen = Array.isArray(raw.nextOpen) ? raw.nextOpen.slice(0, 6) : [];
    if (!nextOpen.length) {
      var cursor = new Date(minDate + 'T12:00:00');
      for (var i = 0; i < 120 && nextOpen.length < 3; i++) {
        var ds = cursor.getFullYear() + '-' + String(cursor.getMonth() + 1).padStart(2, '0') + '-' + String(cursor.getDate()).padStart(2, '0');
        if (ds >= today && dayState(ds) === 'open') nextOpen.push(ds);
        cursor.setDate(cursor.getDate() + 1);
      }
    }

    // Reviews
    var rawRevs = Array.isArray(raw.revs) ? raw.revs : [];
    var reviews = rawRevs.map(function (r) {
      return {
        name: String(r.name || 'Happy Customer').trim(),
        rating: Math.min(5, Math.max(0, Math.round(Number(r.rating) || 0))),
        body: String(r.body || '').trim(),
        cake: String(r.cake || '').trim(),
        at: String(r.at || '').trim()
      };
    });

    // FAQ
    var rawFaq = Array.isArray(raw.faq) ? raw.faq : (Array.isArray(C.faq) ? C.faq : []);
    var faq = rawFaq.filter(function (f) { return f && f.q && f.a; }).map(function (f) {
      return {
        group: String(f.g || f.group || '').trim(),
        question: String(f.q || f.question).trim(),
        answer: String(f.a || f.answer).trim()
      };
    });

    // 4-step ordering strip
    var blocks = Array.isArray(raw.BL) ? raw.BL : (Array.isArray(C.blocks) ? C.blocks : []);
    var stepBlock = blocks.find(function (b) { return b && b.k === 'steps' && Array.isArray(b.items) && b.items.length; });
    var steps = stepBlock
      ? stepBlock.items.slice(0, 4).map(function (it, idx) {
          return {
            step: idx + 1,
            title: String(it.n || it.title || '').trim(),
            description: String(it.r || it.description || '').trim()
          };
        })
      : DEFAULT_STEPS.map(function (it, idx) {
          return { step: idx + 1, title: it.n, description: it.r };
        });

    // Order request bindings
    var showForm = !!raw.showForm;
    var reqUrl = String(raw.reqUrl || ('/request.html?shop=' + encodeURIComponent(slug)));
    var hrefFn = typeof raw.href === 'function' ? raw.href : function (q) {
      return appendParams('/site.html', Object.assign({ shop: slug }, q || {}));
    };
    var orderHref = String(raw.orderHref || (showForm ? hrefFn({ v: 'order' }) : reqUrl));
    var buildOrderUrl = function (prefill) {
      prefill = prefill || {};
      var payload = {};
      if (prefill.date && /^\d{4}-\d{2}-\d{2}$/.test(String(prefill.date))) payload.date = String(prefill.date);
      if (prefill.guests && /^\d{1,4}$/.test(String(prefill.guests)) && Number(prefill.guests) > 0) payload.guests = String(Math.trunc(Number(prefill.guests)));
      if (prefill.occasion && /^(birthday|wedding|because)$/.test(String(prefill.occasion))) payload.occasion = String(prefill.occasion);
      if (prefill.slice && String(prefill.slice).trim()) payload.slice = String(prefill.slice).trim().slice(0, 240);
      if (prefill.like && String(prefill.like).trim()) payload.like = String(prefill.like).trim().slice(0, 80);
      var ref = sanitizeRef(prefill.ref || prefill.refId);
      if (ref) payload.ref = ref;
      if (showForm) {
        if (prefill.pic && String(prefill.pic).trim()) payload.pic = String(prefill.pic).trim();
        return hrefFn(Object.assign({ v: 'order' }, payload));
      }
      if (prefill.img && /^https:\/\//.test(String(prefill.img))) payload.img = String(prefill.img);
      return appendParams(reqUrl, payload);
    };
    var buildLikeUrl = function (item, signedUrl) {
      if (!item) return orderHref;
      var ref = sanitizeRef(item.refId || item.ref || makeRefId(item, 0));
      var pic = item.path || item.thumb || '';
      return buildOrderUrl({
        like: item.title || WD('this cake'),
        ref: ref,
        pic: pic,
        img: signedUrl || ''
      });
    };

    var views = raw.VIEWS || {};
    var planHub = {
      openDates: {
        key: 'dates',
        enabled: views.dates !== undefined ? !!views.dates : S.accepting !== false,
        title: 'Open Dates',
        subtitle: nextOpen.length
          ? 'Next open: ' + nextOpen.slice(0, 3).map(function (d) { return d === today ? 'Today' : fmtShortDate(d); }).join(', ')
          : 'Check which dates are open on our calendar.',
        cta: 'See Calendar',
        href: hrefFn({ v: 'dates' })
      },
      servingGuide: {
        key: 'servings',
        enabled: views.servings !== undefined ? !!views.servings : servings.length > 0,
        title: 'Serving Guide',
        subtitle: 'Slide your guest count to find the right tier size and starting estimate.',
        cta: 'Full Size Guide',
        href: hrefFn({ v: 'servings' })
      },
      giftCards: {
        key: 'gifts',
        enabled: !!views.gifts,
        title: 'Gift Cards',
        subtitle: 'Send a custom cake gift voucher by email for birthdays, showers, or thank-yous.',
        cta: 'Buy a Gift Card',
        href: hrefFn({ v: 'gifts' })
      },
      cakeGuides: {
        key: 'guides',
        enabled: views.guides !== undefined ? !!views.guides : !raw.MK,
        title: 'Cake Guides',
        subtitle: 'How to cut round & sheet cakes, transport safely, store leftovers, and remove supports.',
        cta: 'Open Cake Guides',
        href: hrefFn({ v: 'guides' })
      }
    };

    return {
      schemaVersion: 1,
      business: {
        slug: slug,
        name: name,
        tagline: String(C.tagline || '').trim(),
        area: area,
        intro: String(C.intro || '').trim(),
        about: String(raw.about != null ? raw.about : (C.about || '')).trim(),
        logoImg: String(raw.LOGO || C.logoImg || '').trim(),
        heroImg: String(raw.heroImg || C.heroImg || '').trim(),
        aboutImg: String(raw.aboutImg || C.aboutImg || '').trim(),
        accepting: S.accepting !== false,
        pauseMsg: String(form.pauseMsg || '').trim(),
        make: String(C.make || '').trim()
      },
      gallery: {
        total: totalGallery,
        hasLibrary: hasLibrary,
        categories: categories,
        items: normItems
      },
      flavors: {
        showPrices: showPrices,
        groups: flavorGroups,
        pricelist: pricelist
      },
      servings: servings,
      openDates: {
        minDate: minDate,
        today: today,
        nextOpen: nextOpen,
        dayState: dayState
      },
      reviews: {
        averageText: String(raw.revAvgTx || '').trim(),
        count: reviews.length,
        items: reviews,
        screenshots: Array.isArray(raw.shots) ? raw.shots.slice() : []
      },
      faq: faq,
      contact: {
        email: String(raw.email || form.email || '').trim(),
        phone: String(raw.phone || form.phone || '').trim(),
        pickupAddress: String(raw.pickAt || form.pickup || '').trim(),
        area: area,
        social: Array.isArray(raw.SOC) ? raw.SOC.slice() : [],
        socialUrls: (C.social && typeof C.social === 'object') ? Object.assign({}, C.social) : {},
        policies: Array.isArray(raw.pols) ? raw.pols.slice() : [],
        paymentLines: Array.isArray(raw.payLines) ? raw.payLines.slice() : [],
        showContact: !!raw.showContact
      },
      steps: steps,
      planHub: planHub,
      orderRequest: {
        enabled: S.accepting !== false,
        showForm: showForm,
        orderHref: orderHref,
        reqUrl: reqUrl,
        buildOrderUrl: buildOrderUrl,
        buildLikeUrl: buildLikeUrl
      }
    };
  }

  function registerRenderer(id, def) {
    var root = typeof globalThis !== 'undefined' ? globalThis : (typeof window !== 'undefined' ? window : null);
    if (!root) return def;
    root.DCBTpl = root.DCBTpl || {};
    root.DCBTpl[normalizeTemplateId(id)] = def;
    return def;
  }

  function getRenderer(id) {
    var root = typeof globalThis !== 'undefined' ? globalThis : (typeof window !== 'undefined' ? window : null);
    if (!root || !root.DCBTpl) return null;
    return root.DCBTpl[normalizeTemplateId(id)] || null;
  }

  return {
    DEFAULT_ID: DEFAULT_ID,
    ALIASES: ALIASES,
    TEMPLATES: TEMPLATES,
    LOWER_TEMPLATES: TEMPLATES.filter(function (t) { return t.tier === 'lower'; }),
    PRO_TEMPLATES: TEMPLATES.filter(function (t) { return t.tier === 'pro'; }),
    WAVE2_STUBS: TEMPLATES.filter(function (t) { return t.status === 'stub'; }),
    normalizeTemplateId: normalizeTemplateId,
    getTemplate: getTemplate,
    isProPlan: isProPlan,
    canUseTemplate: canUseTemplate,
    resolveTemplate: resolveTemplate,
    sanitizeRef: sanitizeRef,
    makeRefId: makeRefId,
    fmtMoney: fmtMoney,
    fmtPremium: fmtPremium,
    fmtShortDate: fmtShortDate,
    normalizeSiteData: normalizeSiteData,
    registerRenderer: registerRenderer,
    getRenderer: getRenderer
  };
});
