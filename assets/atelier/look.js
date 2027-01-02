/* Atelier look, PREVIEW ONLY. The drawing and colour code is the Split Atelier page's own. No prices, no frosting or covering question, no sample words. */
(function () {
  'use strict';
  var SVG_NS = 'http://www.w3.org/2000/svg', SCALE = 22, TIER_H = 88, BASE_Y = 316, CENTER_X = 180;
  /* the baker picks the color in settings (plum until they do); the Theme button is for previews only */
  var PICKED = /^#[0-9a-f]{6}$/i.test((window.DCB_ATELIER || {}).color || '') ? window.DCB_ATELIER.color : '#5d3350';
  if (PICKED.toLowerCase() === '#6d4bb5') PICKED = '#5d3350'; /* the old violet was Dream's own purple; Atelier is ivory and plum (owner, Jan 2) */
  var KEYS = { '#5d3350': 'plum', '#6b442a': 'espresso', '#ad4569': 'peony', '#3b6958': 'sage', '#38407d': 'berry' };
  var DEFAULT_THEME_KEY = KEYS[PICKED.toLowerCase()] || 'custom', DEFAULT_THEME_HEX = PICKED;

  var TIERS = {
    1: { count: 1, label: '1 Tier', word: 'One-Tier', diameters: [6], dimsText: '6"', heightIn: 4, servings: '12 Guests', baseLow: 115, baseHigh: 140 },
    2: { count: 2, label: '2 Tiers', word: 'Two-Tier', diameters: [4, 6], dimsText: '4"+6"', heightIn: 8, servings: '18 Guests', baseLow: 195, baseHigh: 235 },
    3: { count: 3, label: '3 Tiers', word: 'Three-Tier', diameters: [4, 6, 8], dimsText: '4"+6"+8"', heightIn: 12, servings: '38 Guests', baseLow: 345, baseHigh: 410 }
  };

  var FINISHES = {
    buttercream: { key: 'buttercream', label: 'Smooth Buttercream', feePerTier: 0, badge: 'Included', caption: 'Hand-smoothed Swiss meringue buttercream with a soft satin edge and fine pearl base border.' },
    rosette: { key: 'rosette', label: 'Textured Rosette', feePerTier: 25, badge: '+$25 / Tier', caption: 'Layered hand-piped buttercream spiral rosettes finished in a delicate blush-ivory studio tint.' },
    fondant: { key: 'fondant', label: 'Fondant', feePerTier: 45, badge: '+$45 / Tier', caption: 'Sharp architectural satin-porcelain fondant wrapped with matching ribbon bands at every tier seam.' },
    drip: { key: 'drip', label: 'Drip', feePerTier: 20, badge: '+$20 / Tier', caption: 'Smooth ivory tiers crowned in glossy studio ganache glaze with staggered drips and sugar pearls.' }
  };

function byId(id) { return document.getElementById(id); }
  function clampByte(n) { return Math.max(0, Math.min(255, Math.round(n))); }

  function hexToRgb(hex) {
    var clean = String(hex || '').replace('#', '').trim();
    if (clean.length === 3) clean = clean[0] + clean[0] + clean[1] + clean[1] + clean[2] + clean[2];
    if (!/^[0-9a-fA-F]{6}$/.test(clean)) return { r: 109, g: 75, b: 181 };
    return { r: parseInt(clean.slice(0, 2), 16), g: parseInt(clean.slice(2, 4), 16), b: parseInt(clean.slice(4, 6), 16) };
  }

  function rgbToHex(r, g, b) {
    var h = function (v) { return clampByte(v).toString(16).padStart(2, '0'); };
    return '#' + h(r) + h(g) + h(b);
  }

  function mixRgb(a, b, ratio) {
    return { r: a.r + (b.r - a.r) * ratio, g: a.g + (b.g - a.g) * ratio, b: a.b + (b.b - a.b) * ratio };
  }

  function relativeLuminance(rgb) {
    var c = [rgb.r, rgb.g, rgb.b].map(function (v) {
      var s = v / 255;
      return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  }

  function deriveThemeTokens(hex) {
    var base = hexToRgb(hex), lum = relativeLuminance(base), black = { r: 15, g: 13, b: 22 }, white = { r: 255, g: 255, b: 255 };
    var deep = mixRgb(base, black, lum > 0.45 ? 0.36 : 0.22), dark = mixRgb(base, black, 0.5), midL = mixRgb(base, white, 0.24), light = mixRgb(base, white, 0.62), hi = mixRgb(base, white, 0.78);
    return {
      accent: rgbToHex(base.r, base.g, base.b),
      deep: rgbToHex(deep.r, deep.g, deep.b),
      dark: rgbToHex(dark.r, dark.g, dark.b),
      midLight: rgbToHex(midL.r, midL.g, midL.b),
      light: rgbToHex(light.r, light.g, light.b),
      glazeHi: rgbToHex(hi.r, hi.g, hi.b),
      soft: 'rgba(' + base.r + ',' + base.g + ',' + base.b + ',0.085)',
      tint: 'rgba(' + base.r + ',' + base.g + ',' + base.b + ',0.038)',
      border: 'rgba(' + base.r + ',' + base.g + ',' + base.b + ',0.34)',
      contrast: lum > 0.56 ? '#1F1F24' : '#FFFFFF'
    };
  }

  function applyTheme(hex, key, persist) {
    var tk = deriveThemeTokens(hex);
    state.themeHex = tk.accent; state.themeKey = key || 'custom'; state.themeTokens = tk;
    var rs = document.documentElement.style;
    rs.setProperty('--sa-accent', tk.accent); rs.setProperty('--sa-accent-deep', tk.deep);
    rs.setProperty('--sa-accent-dark', tk.dark); rs.setProperty('--sa-accent-light', tk.light);
    rs.setProperty('--sa-accent-soft', tk.soft); rs.setProperty('--sa-accent-tint', tk.tint);
    rs.setProperty('--sa-accent-border', tk.border); rs.setProperty('--sa-accent-contrast', tk.contrast);
    if (el.themeColorInput) el.themeColorInput.value = tk.accent;
    if (el.themeHexText) el.themeHexText.textContent = tk.accent.toUpperCase();
    if (el.themePresets) {
      for (var i = 0; i < el.themePresets.length; i++) {
        el.themePresets[i].setAttribute('aria-checked', el.themePresets[i].getAttribute('data-sa-theme-key') === state.themeKey ? 'true' : 'false');
      }
    }
    if (persist !== false) {
      try { window.localStorage.setItem('sa-theme-v1', JSON.stringify({ key: state.themeKey, hex: state.themeHex })); } catch (_e) {}
    }
    if (el.cakeSvg) renderCakeSVG(el.cakeSvg, 'sa-main', true, state.tiers, state.finish);
    if (el.mobileSvg) renderCakeSVG(el.mobileSvg, 'sa-mini', false, state.tiers, state.finish);
    renderGalleryArt();
  }

  function svgEl(tag, attrs, parent) {
    var n = document.createElementNS(SVG_NS, tag);
    if (attrs) Object.keys(attrs).forEach(function (k) { n.setAttribute(k, String(attrs[k])); });
    if (parent) parent.appendChild(n);
    return n;
  }

  function buildDefs(svg, prefix) {
    var tk = state.themeTokens || deriveThemeTokens(DEFAULT_THEME_HEX), defs = svgEl('defs', null, svg);
    var gBc = svgEl('linearGradient', { id: prefix + '-bc', x1: '0%', y1: '0%', x2: '100%', y2: '0%' }, defs);
    svgEl('stop', { offset: '0%', 'stop-color': '#F3ECE2' }, gBc);
    svgEl('stop', { offset: '24%', 'stop-color': '#FFFDF9' }, gBc);
    svgEl('stop', { offset: '62%', 'stop-color': '#F7F1E8' }, gBc);
    svgEl('stop', { offset: '100%', 'stop-color': '#E6DCCE' }, gBc);

    var gRs = svgEl('linearGradient', { id: prefix + '-rs', x1: '0%', y1: '0%', x2: '100%', y2: '0%' }, defs);
    svgEl('stop', { offset: '0%', 'stop-color': '#F2DDE9' }, gRs);
    svgEl('stop', { offset: '28%', 'stop-color': '#FDF6FA' }, gRs);
    svgEl('stop', { offset: '68%', 'stop-color': '#F4E0EC' }, gRs);
    svgEl('stop', { offset: '100%', 'stop-color': '#E2C3D5' }, gRs);

    var gFd = svgEl('linearGradient', { id: prefix + '-fd', x1: '0%', y1: '0%', x2: '100%', y2: '0%' }, defs);
    svgEl('stop', { offset: '0%', 'stop-color': '#ECEAF2' }, gFd);
    svgEl('stop', { offset: '22%', 'stop-color': '#FFFFFF' }, gFd);
    svgEl('stop', { offset: '66%', 'stop-color': '#F8F7FB' }, gFd);
    svgEl('stop', { offset: '100%', 'stop-color': '#E2DFEC' }, gFd);

    var gDr = svgEl('linearGradient', { id: prefix + '-dr', x1: '0%', y1: '0%', x2: '100%', y2: '100%' }, defs);
    svgEl('stop', { offset: '0%', 'stop-color': tk.dark }, gDr);
    svgEl('stop', { offset: '42%', 'stop-color': tk.accent }, gDr);
    svgEl('stop', { offset: '82%', 'stop-color': tk.deep }, gDr);
    svgEl('stop', { offset: '100%', 'stop-color': tk.dark }, gDr);

    var gSt = svgEl('linearGradient', { id: prefix + '-st', x1: '0%', y1: '0%', x2: '100%', y2: '0%' }, defs);
    svgEl('stop', { offset: '0%', 'stop-color': '#E3E0EA' }, gSt);
    svgEl('stop', { offset: '32%', 'stop-color': '#FFFFFF' }, gSt);
    svgEl('stop', { offset: '70%', 'stop-color': '#F1EFF6' }, gSt);
    svgEl('stop', { offset: '100%', 'stop-color': '#D7D2E2' }, gSt);

    var gRb = svgEl('linearGradient', { id: prefix + '-rb', x1: '0%', y1: '0%', x2: '100%', y2: '0%' }, defs);
    svgEl('stop', { offset: '0%', 'stop-color': tk.deep }, gRb);
    svgEl('stop', { offset: '30%', 'stop-color': tk.midLight }, gRb);
    svgEl('stop', { offset: '75%', 'stop-color': tk.accent }, gRb);
    svgEl('stop', { offset: '100%', 'stop-color': tk.dark }, gRb);
    return defs;
  }

  function buildDripPath(x, y, w, tierIndex) {
    var count = Math.max(5, Math.round(w / 18)), step = w / count, pat = [24, 13, 32, 18, 28, 11, 22, 34, 15, 25, 19];
    var d = 'M ' + x + ' ' + (y + 3) + ' Q ' + x + ' ' + y + ' ' + (x + 4) + ' ' + y + ' L ' + (x + w - 4) + ' ' + y + ' Q ' + (x + w) + ' ' + y + ' ' + (x + w) + ' ' + (y + 4) + ' L ' + (x + w) + ' ' + (y + 11);
    for (var i = count - 1; i >= 0; i--) {
      var xL = x + i * step, mid = xL + step / 2, len = pat[(i + tierIndex * 3) % pat.length], r = Math.min(4.8, step * 0.27), vY = y + 9 + ((i + tierIndex) % 2 === 0 ? 3 : 1), dY = y + len;
      d += ' L ' + (mid + r) + ' ' + (vY + 1) + ' L ' + (mid + r) + ' ' + (dY - r) + ' Q ' + (mid + r) + ' ' + dY + ' ' + mid + ' ' + dY + ' Q ' + (mid - r) + ' ' + dY + ' ' + (mid - r) + ' ' + (dY - r) + ' L ' + (mid - r) + ' ' + (vY + 1) + ' Q ' + xL + ' ' + (vY + 2) + ' ' + xL + ' ' + vY;
    }
    return d + ' Z';
  }

  function renderRosettes(parent, defs, clipId, x, y, w, h) {
    var clip = svgEl('clipPath', { id: clipId }, defs);
    svgEl('rect', { x: x, y: y, width: w, height: h, rx: 4 }, clip);
    var g = svgEl('g', { 'clip-path': 'url(#' + clipId + ')' }, parent), spacing = 22, rows = 4, rowStep = h / rows;
    for (var r = 0; r < rows; r++) {
      var cy = y + rowStep * r + rowStep * 0.5, off = r % 2 === 1 ? spacing * 0.5 : 0;
      for (var cx = x + off - 2; cx <= x + w + spacing * 0.5; cx += spacing) {
        var sh = (cx - x) / w;
        svgEl('circle', { cx: cx.toFixed(1), cy: cy.toFixed(1), r: 10.6, fill: sh > 0.72 ? '#EFD8E5' : '#FCF3F8', stroke: sh > 0.72 ? '#CE9BB8' : '#DCADC8', 'stroke-width': '1.2' }, g);
        svgEl('path', { d: 'M ' + (cx - 1.5).toFixed(1) + ' ' + (cy - 1.5).toFixed(1) + ' C ' + (cx + 3.5).toFixed(1) + ' ' + (cy - 4.5).toFixed(1) + ', ' + (cx + 6.5).toFixed(1) + ' ' + (cy + 2.5).toFixed(1) + ', ' + (cx + 1.5).toFixed(1) + ' ' + (cy + 5.2).toFixed(1) + ' C ' + (cx - 5.2).toFixed(1) + ' ' + (cy + 6.5).toFixed(1) + ', ' + (cx - 7.5).toFixed(1) + ' ' + (cy - 1.5).toFixed(1) + ', ' + (cx - 2.5).toFixed(1) + ' ' + (cy - 6.2).toFixed(1), fill: 'none', stroke: '#C58CAD', 'stroke-width': '1.25', 'stroke-linecap': 'round' }, g);
        svgEl('circle', { cx: (cx - 2.2).toFixed(1), cy: (cy - 2.2).toFixed(1), r: '1.6', fill: '#FFFFFF', opacity: '0.8' }, g);
      }
    }
    var tc = Math.max(4, Math.round(w / 14)), ts = w / tc;
    for (var b = 0; b < tc; b++) {
      svgEl('ellipse', { cx: (x + ts * (b + 0.5)).toFixed(1), cy: (y + 2).toFixed(1), rx: (ts * 0.48).toFixed(1), ry: '3.2', fill: '#FCF5F9', stroke: '#D3A2BF', 'stroke-width': '0.9' }, parent);
    }
  }

  function renderButtercreamDetails(parent, x, y, w, h) {
    [0.22, 0.48, 0.72].forEach(function (p, i) {
      svgEl('line', { x1: x + 6, y1: (y + h * p).toFixed(1), x2: x + w - 8, y2: (y + h * p).toFixed(1), stroke: '#FFFFFF', 'stroke-width': i === 1 ? '1.6' : '1.1', opacity: '0.68', 'stroke-linecap': 'round' }, parent);
    });
    var count = Math.max(8, Math.round(w / 8)), step = w / count;
    for (var p = 0; p < count; p++) {
      svgEl('circle', { cx: (x + step * (p + 0.5)).toFixed(1), cy: (y + h - 2.8).toFixed(1), r: '2.7', fill: '#FFFDF8', stroke: '#D8CEBF', 'stroke-width': '0.8' }, parent);
    }
  }

  function renderFondantDetails(parent, prefix, x, y, w, h, isBottomTier) {
    var tk = state.themeTokens || deriveThemeTokens(DEFAULT_THEME_HEX), rh = 9.5;
    svgEl('line', { x1: x + 2, y1: y + 1.5, x2: x + w - 2, y2: y + 1.5, stroke: '#FFFFFF', 'stroke-width': '2' }, parent);
    svgEl('rect', { x: x - 0.8, y: y + h - rh, width: w + 1.6, height: rh, fill: 'url(#' + prefix + '-rb)' }, parent);
    svgEl('line', { x1: x, y1: y + h - rh + 1.6, x2: x + w, y2: y + h - rh + 1.6, stroke: tk.light, 'stroke-width': '0.8', opacity: '0.65' }, parent);
    if (isBottomTier) {
      var kx = x + w / 2, ky = y + h - rh / 2;
      svgEl('path', { d: 'M ' + kx + ' ' + ky + ' C ' + (kx - 13) + ' ' + (ky - 8) + ', ' + (kx - 15) + ' ' + (ky + 6) + ', ' + kx + ' ' + ky, fill: tk.accent, stroke: tk.dark, 'stroke-width': '0.8' }, parent);
      svgEl('path', { d: 'M ' + kx + ' ' + ky + ' C ' + (kx + 13) + ' ' + (ky - 8) + ', ' + (kx + 15) + ' ' + (ky + 6) + ', ' + kx + ' ' + ky, fill: tk.midLight, stroke: tk.dark, 'stroke-width': '0.8' }, parent);
      svgEl('rect', { x: kx - 3.5, y: ky - 3.5, width: 7, height: 7, rx: 2, fill: tk.deep, stroke: tk.light, 'stroke-width': '0.7' }, parent);
    }
  }

  function renderDripDetails(parent, prefix, x, y, w, tierIndex, isTopTier) {
    var tk = state.themeTokens || deriveThemeTokens(DEFAULT_THEME_HEX);
    svgEl('path', { d: buildDripPath(x - 0.6, y - 0.8, w + 1.2, tierIndex), fill: 'url(#' + prefix + '-dr)' }, parent);
    svgEl('line', { x1: x + 8, y1: y + 3.2, x2: x + w * 0.45, y2: y + 3.2, stroke: tk.light, 'stroke-width': '1.8', opacity: '0.72', 'stroke-linecap': 'round' }, parent);
    var count = Math.max(5, Math.round(w / 18)), step = w / count, pat = [24, 13, 32, 18, 28, 11, 22, 34, 15, 25, 19];
    for (var i = 0; i < count; i++) {
      var len = pat[(i + tierIndex * 3) % pat.length];
      if (len < 16) continue;
      var mid = x + (i + 0.5) * step;
      svgEl('line', { x1: (mid - 1.7).toFixed(1), y1: (y + 11).toFixed(1), x2: (mid - 1.7).toFixed(1), y2: (y + len - 5).toFixed(1), stroke: tk.glazeHi, 'stroke-width': '1.3', opacity: '0.62', 'stroke-linecap': 'round' }, parent);
    }
    if (isTopTier) {
      [{ dx: -18, dy: -4, r: 4, f: tk.deep }, { dx: -9, dy: -5.5, r: 5, f: '#FFFFFF' }, { dx: 1, dy: -4.2, r: 4.4, f: tk.accent }, { dx: 10, dy: -5, r: 3.6, f: tk.glazeHi }, { dx: 18, dy: -3.6, r: 3.2, f: tk.dark }].forEach(function (pr) {
        svgEl('circle', { cx: (CENTER_X + pr.dx).toFixed(1), cy: (y + pr.dy).toFixed(1), r: pr.r, fill: pr.f, stroke: 'rgba(31,31,36,0.16)', 'stroke-width': '0.6' }, parent);
      });
    }
  }

  function renderCakeSVG(svg, prefix, showDims, tierCount, finishKey) {
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    var tk = state.themeTokens || deriveThemeTokens(DEFAULT_THEME_HEX), t = TIERS[tierCount || state.tiers], finish = finishKey || state.finish, f = FINISHES[finish];
    if (showDims) {
      svgEl('title', { id: 'sa-svg-title' }, svg).textContent = t.word + ' Celebration Cake Elevation';
      svgEl('desc', { id: 'sa-svg-desc' }, svg).textContent = 'Proportional cake preview showing ' + t.diameters.join(' inch, ') + ' inch tiers stacked ' + t.heightIn + ' inches high.';
    }
    var defs = buildDefs(svg, prefix);
    if (showDims) {
      svgEl('line', { x1: CENTER_X, y1: Math.max(18, BASE_Y - t.count * TIER_H - 18), x2: CENTER_X, y2: BASE_Y + 34, stroke: '#CFC9DD', 'stroke-width': '1', 'stroke-dasharray': '3 5' }, svg);
    }
    svgEl('ellipse', { cx: CENTER_X, cy: 348, rx: 76, ry: 5.5, fill: '#1F1F24', opacity: '0.09' }, svg);
    var standG = svgEl('g', null, svg);
    svgEl('path', { d: 'M 124 345 Q 124 338 142 337 L 218 337 Q 236 338 236 345 Z', fill: 'url(#' + prefix + '-st)', stroke: '#CBC5D8', 'stroke-width': '1' }, standG);
    svgEl('path', { d: 'M 160 322 L 200 322 L 194 337 L 166 337 Z', fill: 'url(#' + prefix + '-st)', stroke: '#CBC5D8', 'stroke-width': '0.9' }, standG);
    svgEl('rect', { x: 72, y: BASE_Y, width: 216, height: 7.5, rx: 3.5, fill: 'url(#' + prefix + '-st)', stroke: '#C6C0D4', 'stroke-width': '1' }, standG);
    var cakeG = svgEl('g', { class: showDims ? 'sa-cake-anim' : '' }, svg);
    var fillRef = finish === 'rosette' ? 'url(#' + prefix + '-rs)' : finish === 'fondant' ? 'url(#' + prefix + '-fd)' : 'url(#' + prefix + '-bc)';
    var borderStroke = finish === 'rosette' ? '#D7AFC6' : finish === 'fondant' ? '#D0CBD9' : '#CBBDA9', cornerRx = finish === 'fondant' ? 2 : 5;
    var bottomToTop = t.diameters.slice().reverse(), tierRects = [];
    for (var i = 0; i < bottomToTop.length; i++) {
      var diaIn = bottomToTop[i], w = diaIn * SCALE, x = CENTER_X - w / 2, y = BASE_Y - (i + 1) * TIER_H;
      tierRects.push({ diaIn: diaIn, x: x, y: y, w: w, h: TIER_H });
      svgEl('rect', { x: x, y: y, width: w, height: TIER_H, rx: cornerRx, fill: fillRef, stroke: borderStroke, 'stroke-width': '1' }, cakeG);
      if (finish === 'buttercream') renderButtercreamDetails(cakeG, x, y, w, TIER_H);
      else if (finish === 'rosette') renderRosettes(cakeG, defs, prefix + '-clip-' + i, x, y, w, TIER_H);
      else if (finish === 'fondant') renderFondantDetails(cakeG, prefix, x, y, w, TIER_H, i === 0);
    }
  }
  
  var D = window.DCB_ATELIER, el = {}, toastTimer = null;
  var state = { tiers: 2, finish: 'buttercream', eventDate: '', allergyOn: false, allergyNote: '', flavors: {}, open: false, themeKey: DEFAULT_THEME_KEY, themeHex: DEFAULT_THEME_HEX, themeTokens: null };
  function renderGalleryArt() {}
  function $(s) { return document.querySelector(s); }
  function all(s) { return Array.prototype.slice.call(document.querySelectorAll(s)); }
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var lead = D.minDays > 0 ? D.minDays : 7;
  var min = new Date(); min.setDate(min.getDate() + lead);
  var minIso = min.getFullYear() + '-' + String(min.getMonth() + 1).padStart(2, '0') + '-' + String(min.getDate()).padStart(2, '0');
  /* flavor groups the baker typed in; never a frosting or covering question */
  var groups = (D.flav || []).filter(function (g) { return g.u !== 'dozen' && !/frost|cover/i.test(g.t); }).slice(0, 4);
  /* servings only from the baker's own size list */
  function serves(n) {
    var sum = 0;
    for (var i = 0; i < TIERS[n].diameters.length; i++) {
      var d = TIERS[n].diameters[i] + '"', m = (D.serv || []).filter(function (s) { return String(s.n).replace(/\s/g, '') === d; })[0];
      if (!m) return '';
      sum += +m.s;
    }
    return 'Serves About ' + sum;
  }
  function picks() { return groups.map(function (g, i) { return state.flavors[i]; }).filter(Boolean); }

  /* dietary tags: only what the baker ticked, and only when their switch is on */
  function tags(x) { var t = (D.diet || {})[x]; return Array.isArray(t) && t.length ? '<span class="sa-marker-wrap">' + t.slice(0, 5).map(function (n) { return '<span class="sa-marker">' + esc(n) + '</span>'; }).join('') + '</span>' : ''; }
  /* The cake picked in the bigger view rides along on the request. */
  function showIdea() {
    var line = $('#sa-idea');
    if (!line) { $('#sa-builder-form').insertAdjacentHTML('beforebegin', '<div class="sa-idea" id="sa-idea" role="status" hidden><p></p><button type="button">Remove This Idea</button></div>'); line = $('#sa-idea'); line.querySelector('button').onclick = function () { state.idea = ''; renderUI(); }; }
    line.hidden = !state.idea; line.querySelector('p').textContent = 'Inspired By: ' + (state.idea || '');
  }
  document.addEventListener('sa-use', function (e) {
    state.idea = e.detail.title || 'a cake in your gallery'; renderUI();
    $('#sa-idea').scrollIntoView({ block: 'center' });
  });
  /* Pass 2: the chosen flavors sit on the preview card, and on phones the preview is a pop-up with its own close button. */
  (function () {
    var card = $('#sa-preview-card'); if (!card) return;
    card.insertAdjacentHTML('beforeend', '<p class="sa-card-flavors" id="sa-card-flavors" aria-live="polite"></p>');
    card.insertAdjacentHTML('afterbegin', '<button type="button" class="sa-pop-close" id="sa-pop-close">Close</button>');
    var st = $('#sa-story-section'), root = $('#sa-root'); if (st && root) root.after(st);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && state.open) { state.open = false; renderUI(); } });
  })();
  function renderUI() {
    showIdea();
    var t = TIERS[state.tiers], build = t.label + ' · ' + t.dimsText, sv = serves(state.tiers), fl = picks();
    all('.sa-tier-opt').forEach(function (b) { b.setAttribute('aria-checked', String(Number(b.getAttribute('data-sa-tier')) === state.tiers)); });
    all('[data-fl]').forEach(function (b) { b.setAttribute('aria-pressed', String(state.flavors[b.getAttribute('data-fl')] === b.getAttribute('data-v'))); });
    $('#sa-live-build').textContent = build;
    $('#sa-live-servings').textContent = sv || 'Ask Us';
    $('#sa-mobile-build').textContent = build;
    $('#sa-mobile-sub').textContent = fl.join(' · ') || 'Your Cake So Far';
    $('#sa-mobile-price').textContent = sv;
    $('#sa-ledger-dims').textContent = t.dimsText;
    $('#sa-ledger-servings').textContent = sv || 'Ask Us';
    var when = state.eventDate, late = when && when < minIso, full = when && (D.full || []).indexOf(when) > -1;
    $('#sa-date-hint').textContent = late ? 'That date is too soon. Please choose one at least ' + lead + ' days out.' : full ? 'That date is fully booked. The next step can add you to the waitlist.' : 'Pick your celebration date.';
    var nice = when && !late ? new Date(when + 'T12:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : '';
    $('#sa-live-date-pill').hidden = !nice; $('#sa-live-date-pill').textContent = 'Date: ' + nice;
    var note = state.allergyOn ? state.allergyNote.trim() : '';
    $('#sa-live-allergy-pill').hidden = !note; $('#sa-live-allergy-pill').textContent = 'Allergy Note Added';
    $('#sa-allergy-toggle').setAttribute('aria-checked', String(state.allergyOn));
    $('#sa-allergy-panel').hidden = !state.allergyOn;
    var cf = $('#sa-card-flavors'); if (cf) cf.textContent = fl.length ? fl.join(' · ') : 'Your flavors show here as you pick them.';
    document.documentElement.classList.toggle('sa-pop', !!state.open);
    $('#sa-root').setAttribute('data-sa-expanded', String(state.open));
    $('#sa-mobile-toggle-btn').textContent = state.open ? 'Hide' : 'Preview';
    renderCakeSVG(el.cakeSvg, 'sa-main', true, state.tiers, state.finish);
    renderCakeSVG(el.mobileSvg, 'sa-mini', false, state.tiers, state.finish);
    var u = new URL(D.reqUrl, location.href);
    u.searchParams.set('c', String(state.themeHex || DEFAULT_THEME_HEX).replace('#', ''));
    u.searchParams.set('slice', (state.idea ? 'something like "' + state.idea + '", as ' : '') + 'a ' + t.word.toLowerCase() + ' cake (' + t.dimsText + (sv ? ', serves about ' + sv.replace(/\D/g, '') : '') + ')' + (fl.length ? ', with ' + fl.join(', ') : ''));
    if (when && !late) u.searchParams.set('date', when);
    /* The serving count goes in its own box on the form too, so it isn't typed again. */
    if (sv && parseInt(sv.replace(/^\D+/, ''), 10)) u.searchParams.set('guests', String(parseInt(sv.replace(/^\D+/, ''), 10)));
    if (note) u.hash = new URLSearchParams({ allergy: note }).toString();
    if ($('#sa-lock-btn')) $('#sa-lock-btn').href = u.href;
    all('#sa-foot-req, .sa-nav-cta[data-req]').forEach(function (a) { a.href = u.href; });
  }

  function fill() {
    var name = D.name, words = String(D.tagline || 'Cakes Made to Order').trim().split(' '), last = words.pop();
    var ini = D.ini || name.split(/\s+/).map(function (w) { return w.charAt(0); }).join('').slice(0, 2).toUpperCase();
    all('.sa-brand-name').forEach(function (e) { e.textContent = name; });
    /* The baker's own logo takes the crest's place in the header; no logo keeps the crest. */
    var crest = $('.sa-brand-crest');
    if (D.logo && crest) crest.outerHTML = '<img class="sa-brand-logo" alt="" src="' + esc(D.logo) + '">';
    all('svg text').forEach(function (e) { if (e.textContent.trim() === 'AC') e.textContent = ini; });
    $('#sa-hero-heading').innerHTML = esc(words.join(' ')) + ' <em>' + esc(last) + '</em>';
    $('.sa-hero-lead').textContent = D.intro || '';
    var badge = $('.sa-hero-badge'); if (D.area) badge.lastElementChild.textContent = D.area; else badge.remove();
    $('.sa-hero-stamp-title').textContent = name;
    $('.sa-hero-stamp-sub').textContent = D.baker ? 'By ' + D.baker : 'Cakes Made to Order';
    /* House signature: a small line under the name in the header. */
    $('.sa-nav-brand .sa-brand-name').insertAdjacentHTML('afterend', '<span class="sa-brand-kicker">' + esc(D.kicker || 'Cake Atelier') + '</span>');
    var pillars = [['Made to Order', 'Each cake is planned for your celebration.'], ['Your Size', 'One, two or three tiers.'], [lead + ' Days’ Notice', 'Ask early for busy weekends.'], D.delivery ? ['Delivery', 'Delivery is quoted separately.'] : ['Pickup', 'Details come with your order.']];
    all('.sa-manifesto-item').forEach(function (m, i) { m.querySelector('.sa-manifesto-title').textContent = pillars[i][0]; m.querySelector('.sa-manifesto-sub').textContent = pillars[i][1]; });
    var dlv = $('#sa-dlv'); if (!D.delivery) dlv.remove();
    $('#sa-lead').textContent = 'Please ask at least ' + lead + ' days ahead.';
    $('#sa-event-date').min = minIso;
    /* Our own calendar in place of the phone's: closed days can't be picked. */
    var dateBox = $('#sa-event-date'), host = document.createElement('div');
    dateBox.type = 'hidden'; dateBox.insertAdjacentElement('afterend', host); $('#sa-date-hint').hidden = true;
    DCBDayCal({ prefix: 'sa', el: host, lead: lead, closed: D.closed, full: D.full, onPick: function (v) { dateBox.value = v; state.eventDate = v; renderUI(); } });
    all('.sa-tier-opt').forEach(function (b) {
      var n = Number(b.getAttribute('data-sa-tier'));
      b.querySelector('.sa-tier-opt-spec').textContent = TIERS[n].dimsText;
      b.querySelector('.sa-tier-opt-serves').textContent = serves(n);
    });
    $('#sa-fl-groups').innerHTML = groups.map(function (g, i) {
      return '<fieldset class="sa-flgroup" style="border:0;padding:0;min-width:0"><legend class="sa-label">' + esc(g.t) + '</legend><div class="sa-tag-row">' + g.items.map(function (x) { return '<button type="button" class="sa-diet-tag" aria-pressed="false" data-fl="' + i + '" data-v="' + esc(x) + '">' + esc(x) + '</button>'; }).join('') + '</div></fieldset>';
    }).join('');
    function gone(id) { var s = $(id); if (s) s.remove(); all('a[href="' + id + '"]').forEach(function (a) { a.remove(); }); }
    if (D.sampleGal) {
      $('#sa-gallery .sa-eyebrow').textContent = 'Sample Photos';
      $('#sa-gallery-heading').innerHTML = 'Cake <em>Inspiration</em>';
      $('#sa-gallery-status').insertAdjacentHTML('afterend', '<p class="sa-cta-note sa-sample-note">These are sample photos to spark ideas, not cakes made by ' + esc(name) + '.</p>');
    }
    var shape = ['sa-gal-wide', 'sa-gal-tall', 'sa-gal-tall', 'sa-gal-wide', 'sa-gal-half', 'sa-gal-half'];
    var gal = (D.gallery || []).filter(function (g) { return g.url; });
    if (D.titles && D.sampleGal) gal = gal.map(function (g, i) { return { url: g.url, title: D.titles[i], cat: g.cat }; });
    if (gal.length) $('#sa-gallery .sa-gal-grid, #sa-gallery-grid').innerHTML = gal.map(function (g, i) {
      return '<article class="sa-gal-card ' + (gal.length >= 6 && i < 6 ? shape[i] : 'sa-gal-half') + '"' + (i >= 6 ? ' hidden' : '') + '><div class="sa-gal-media"><img class="sa-gal-photo" decoding="sync" src="' + esc(g.url) + '" alt="' + esc(g.title || 'Cake') + '"></div>' + (D.sampleGal ? '<p class="sa-capbar">Sample Photo</p>' : '') + (g.title || g.cat ? '<div class="sa-gal-body"><div class="sa-gal-meta">' + (g.title ? '<h3 class="sa-gal-title">' + esc(g.title) + '</h3>' : '') + (g.cat ? '<p class="sa-gal-cat">' + esc(g.cat) + '</p>' : '') + '</div></div>' : '') + '</article>';
    }).join(''); else gone('#sa-gallery');
    /* Six cakes first; See All Cakes shows the rest. */
    if (gal.length > 6) {
      $('#sa-gallery-grid').insertAdjacentHTML('afterend', '<p class="sa-seeall"><button type="button" id="sa-seeall">See All ' + gal.length + ' Cakes</button></p>');
      $('#sa-seeall').addEventListener('click', function () { all('#sa-gallery-grid .sa-gal-card[hidden]').forEach(function (c) { c.hidden = false; }); this.parentNode.remove(); });
    }
    if (groups.length) $('.sa-menu-grid').innerHTML = groups.slice(0, 3).map(function (g, i) {
      return '<div class="sa-menu-col"><div class="sa-menu-col-head"><span class="sa-menu-num">0' + (i + 1) + '</span><h3 class="sa-menu-col-title">' + esc(g.t) + '</h3></div><ul class="sa-menu-list">' + g.items.map(function (x) { return '<li class="sa-menu-item"><button type="button" class="sa-menu-pick" data-fl="' + i + '" data-v="' + esc(x) + '" aria-pressed="false"><div class="sa-menu-row-top"><span class="sa-menu-name">' + esc(x) + '</span>' + tags(x) + '</div></button></li>'; }).join('') + '</ul></div>';
    }).join(''); else gone('#sa-flavors');
    if (!groups.length) $('#sa-fl-section').remove();
    var about = String(D.about || '').split(/\n\s*\n/).filter(Boolean).slice(0, 3);
    if (about.length) {
      $('#sa-story-section .sa-eyebrow').textContent = 'The Studio';
      $('#sa-story-heading').textContent = D.baker ? 'Meet ' + D.baker : 'About ' + name;
      /* Previews show the sample portrait, marked as one; a real baker's own About photo carries no label. */
      var me = D.persona ? D.portrait : D.aboutImg;
      if (me) $('#sa-story-section').insertAdjacentHTML('afterbegin', '<figure class="sa-portrait"><img src="' + esc(me) + '" alt="' + esc(D.baker || name) + '">' + (D.persona ? '<figcaption>Sample Photo</figcaption>' : '') + '</figure>');
      $('.sa-story-body').textContent = about.join('\n\n'); $('.sa-story-body').style.whiteSpace = 'pre-line';
    } else gone('#sa-story-section');
    var revs = (D.reviews || []).slice(0, 3);
    if (revs.length) $('.sa-reviews-grid').innerHTML = revs.map(function (r, i) {
      return '<figure class="sa-review-card' + (i ? '' : ' sa-review-feature') + '">' + (r.body ? '<blockquote class="sa-review-quote">“' + esc(r.body) + '”</blockquote>' : '') + '<figcaption class="sa-review-meta"><strong class="sa-review-name">' + esc(r.name) + '</strong>' + (r.cake ? '<span class="sa-review-event">' + esc(r.cake) + '</span>' : '') + '</figcaption></figure>';
    }).join(''); else gone('#sa-reviews');
    var faq = D.faq || [];
    if (faq.length) $('#sa-faq-list').innerHTML = faq.map(function (f, i) {
      return '<div class="sa-faq-item"><h3 class="sa-faq-h"><button type="button" class="sa-faq-btn" aria-expanded="false" aria-controls="sa-faq-p' + i + '"><span>' + esc(f.q) + '</span><span class="sa-faq-icon" aria-hidden="true"></span></button></h3><div class="sa-faq-panel" id="sa-faq-p' + i + '" hidden><p class="sa-faq-ans" style="white-space:pre-line">' + esc(f.a) + '</p></div></div>';
    }).join(''); else gone('#sa-faq');
    /* The footer is its own composition: seal, name, where and when, one row of links, then the fine print. */
    var links = ['<a class="sa-foot-link" id="sa-foot-req">Send a Request</a>'];
    (D.links || []).forEach(function (l) { links.push('<a class="sa-foot-link" href="' + l[1].replace('#', '#sa-') + '">' + esc(l[0]) + '</a>'); });
    if (D.policies) links.push('<a class="sa-foot-link" href="' + esc(D.policies) + '">Policies</a>');
    (D.social || []).forEach(function (s) { links.push('<a class="sa-foot-link" href="' + esc(s[1]) + '" target="_blank" rel="noopener">' + esc(s[0]) + '</a>'); });
    if (D.email) links.push('<a class="sa-foot-link" href="mailto:' + esc(D.email) + '">' + esc(D.email) + '</a>');
    if (D.phone) links.push('<a class="sa-foot-link" href="tel:' + esc(D.phone.replace(/[^0-9+]/g, '')) + '">' + esc(D.phone) + '</a>');
    var where = [D.place || D.area, D.hours].filter(Boolean).map(esc).join('<br>');
    var seal = D.logo ? '<img class="sa-foot-logo" alt="" src="' + esc(D.logo) + '">' : '<span class="sa-foot-seal" aria-hidden="true">' + esc(ini) + '</span>';
    $('#sa-site-footer .sa-container').innerHTML = '<div class="sa-foot-house">' + seal + '<p class="sa-foot-title">' + esc(name) + '</p>' + (where ? '<p class="sa-foot-where">' + where + '</p>' : '') +
      '<nav class="sa-foot-nav" aria-label="Footer">' + links.join('') + '</nav><a class="sa-back-link" href="#sa-root">Back to Builder ↑</a>' +
      '<p class="sa-foot-fine">© ' + new Date().getFullYear() + ' ' + esc(name) + (D.persona ? '<br>Design preview. ' + esc(name) + ' is a sample bakery.' : '') + '</p>' +
      (D.brand ? '<p class="sa-foot-fine"><a href="https://www.dreamcakebuilder.com" rel="noopener">Sprinkled With Love by Dream Cake Builder</a></p>' : '') + '</div>';
    $('#sa-foot-req').href = D.reqUrl;
    if (D.ann) $('#sa-nav').insertAdjacentHTML('beforebegin', '<p class="sa-annbar">' + esc(D.ann) + '</p>');
    if (!D.accepting) {
      all('.sa-nav-cta, #sa-foot-req, .sa-hero-btn-primary').forEach(function (a) { a.remove(); });
      $('#sa-lock-btn').remove();
      $('#sa-builder-form').insertAdjacentHTML('beforeend', '<p class="sa-cta-note">' + esc(name) + ' is not taking new requests right now.</p>');
      var note = $('#sa-builder-form .sa-cta-note'); if (note && note.textContent.indexOf('next step') > -1) note.remove();
    }
    var frame = $('#sa-hero-media');
    if (D.hero) frame.innerHTML = '<img class="sa-hero-photo" src="' + esc(D.hero) + '" alt="' + (D.sampleHero ? 'Sample cake photo' : 'A cake by ' + esc(name)) + '">' + (D.sampleHero ? '<span class="sa-sample-tag">Sample Photo</span>' : ''); else $('.sa-hero-showcase').remove();
  }

  fill();
  el.cakeSvg = $('#sa-cake-svg'); el.mobileSvg = $('#sa-mobile-svg');
  el.themePresets = all('.sa-theme-preset'); el.themeColorInput = $('#sa-theme-custom'); el.themeHexText = $('#sa-theme-hex');
  applyTheme(DEFAULT_THEME_HEX, DEFAULT_THEME_KEY, false);
  if (!(window.DCB_ATELIER || {}).picker) $('.sa-theme-wrap').hidden = true;
  /* Anything that sticks under the header follows its real height (large text wraps the name). */
  (function () { var nav = $('#sa-nav'); if (!nav || !window.ResizeObserver) return; new ResizeObserver(function () { requestAnimationFrame(function () { if (innerWidth < 900) document.documentElement.style.setProperty('--sa-nav-h', nav.offsetHeight + 'px'); else document.documentElement.style.removeProperty('--sa-nav-h'); }); }).observe(nav); })();
  var pop = $('#sa-theme-popover'), menu = $('#sa-mobile-menu'), trig = $('#sa-theme-trigger'), burger = $('#sa-nav-toggle');
  document.addEventListener('click', function (e) {
    var c = function (s) { return e.target.closest(s); }, x;
    if (c('#sa-theme-trigger')) { pop.hidden = !pop.hidden; menu.hidden = true; } else if (!c('#sa-theme-popover')) pop.hidden = true;
    if (c('#sa-nav-toggle')) { menu.hidden = !menu.hidden; } else if (!c('#sa-mobile-menu') || c('a')) menu.hidden = true;
    if (burger) { var bw = burger.querySelector('.sa-nav-word'); if (bw) bw.textContent = menu.hidden ? 'Menu' : 'Close'; }
    trig.setAttribute('aria-expanded', String(!pop.hidden)); burger.setAttribute('aria-expanded', String(!menu.hidden));
    if ((x = c('.sa-theme-preset'))) applyTheme(x.getAttribute('data-sa-theme-hex'), x.getAttribute('data-sa-theme-key'), false);
    if (c('#sa-theme-reset')) applyTheme(DEFAULT_THEME_HEX, DEFAULT_THEME_KEY, false);
    if ((x = c('.sa-tier-opt'))) { state.tiers = Number(x.getAttribute('data-sa-tier')); renderUI(); }
    if ((x = c('[data-fl]'))) { var g = x.getAttribute('data-fl'), v = x.getAttribute('data-v'); state.flavors[g] = state.flavors[g] === v ? '' : v; renderUI(); }
    if (c('#sa-allergy-toggle')) { state.allergyOn = !state.allergyOn; renderUI(); if (state.allergyOn) $('#sa-allergy-note').focus(); }
    if (c('#sa-mobile-toggle-btn') || c('#sa-mobile-thumb-btn')) { state.open = !state.open; renderUI(); }
    else if (state.open && (c('#sa-pop-close') || e.target.id === 'sa-preview-pane' || e.target.classList.contains('sa-stage-wrap'))) { state.open = false; renderUI(); }
    if ((x = c('.sa-faq-btn'))) { var on = x.getAttribute('aria-expanded') === 'true'; x.setAttribute('aria-expanded', String(!on)); document.getElementById(x.getAttribute('aria-controls')).hidden = on; }
  });
  el.themeColorInput.addEventListener('input', function () { applyTheme(el.themeColorInput.value, 'custom', false); });
  $('#sa-builder-form').addEventListener('submit', function (e) { e.preventDefault(); });
  $('#sa-event-date').addEventListener('input', function (e) { state.eventDate = e.target.value; renderUI(); });
  $('#sa-allergy-note').addEventListener('input', function (e) { state.allergyNote = e.target.value; renderUI(); });
  renderUI();
})();
