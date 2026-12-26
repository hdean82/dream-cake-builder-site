/* Dream Cake Builder — Wave 2 Pro Template Stub Registrations
 * Registers clean drop-in stubs for the 7 remaining Pro templates so Wave 2 can
 * ship assets/tpl-<id>.js + assets/tpl-<id>.css and flip status: 'ready' in
 * assets/dcb-site-templates.js without changing site.html or the shared schema.
 */
(function () {
  'use strict';
  var T = window.DCBSiteTemplates;
  if (!T || !Array.isArray(T.WAVE2_STUBS)) return;

  function buildStubNotice(tpl, ctx) {
    var esc = ctx.esc;
    var data = ctx.data;
    var gCount = data.gallery.total || 0;
    var cCount = data.gallery.categories.length || 0;
    var fCount = data.flavors.groups.reduce(function (sum, g) { return sum + g.items.length; }, 0);
    var nextOpen = data.openDates.nextOpen[0] ? T.fmtShortDate(data.openDates.nextOpen[0]) : 'See Calendar';
    var bg = tpl.dark ? '#14111a' : '#ffffff';
    var surface = tpl.dark ? '#1d1826' : '#faf7fc';
    var ink = tpl.dark ? '#f5f1fa' : '#221d29';
    var muted = tpl.dark ? '#c4b8d6' : '#5e556d';
    var border = tpl.dark ? '#382c4d' : '#e5dcf5';
    var accent = tpl.preset && tpl.preset.accent ? tpl.preset.accent : '#6d4bb5';
    var btnInk = tpl.preset && tpl.preset.btnink ? tpl.preset.btnink : '#ffffff';

    return (
      '<section class="sec tpl-stub-banner" data-tpl-stub="' + esc(tpl.id) + '" ' +
      'style="background:' + bg + ';color:' + ink + ';padding:36px 20px;border-bottom:1px solid ' + border + '">' +
      '<div style="max-width:1040px;margin:0 auto;display:flex;flex-wrap:wrap;gap:20px;align-items:center;justify-content:space-between">' +
      '<div style="max-width:640px">' +
      '<p style="margin:0 0 8px;font:600 12px/1.2 var(--font);letter-spacing:.12em;text-transform:uppercase;color:' + accent + '">' +
      'Pro Tier · Wave 2 Template Stub</p>' +
      '<h1 style="margin:0 0 8px;font:600 clamp(28px,4vw,42px)/1.12 var(--hfont);color:' + ink + '">' + esc(tpl.name) + '</h1>' +
      '<p style="margin:0 0 14px;font:400 16px/1.55 var(--font);color:' + muted + '">' + esc(tpl.summary) + '</p>' +
      '<div style="display:flex;flex-wrap:wrap;gap:8px">' +
      '<span style="padding:5px 10px;border-radius:999px;background:' + surface + ';border:1px solid ' + border + ';font:600 12.5px var(--font)">' + gCount + ' Gallery Items (' + cCount + ' Categories)</span>' +
      '<span style="padding:5px 10px;border-radius:999px;background:' + surface + ';border:1px solid ' + border + ';font:600 12.5px var(--font)">' + fCount + ' Flavors &amp; Fillings</span>' +
      '<span style="padding:5px 10px;border-radius:999px;background:' + surface + ';border:1px solid ' + border + ';font:600 12.5px var(--font)">Next Open: ' + esc(nextOpen) + '</span>' +
      '</div></div>' +
      '<div style="display:flex;flex-wrap:wrap;gap:10px">' +
      (data.orderRequest.enabled
        ? '<a href="' + esc(data.orderRequest.orderHref) + '" style="display:inline-flex;align-items:center;padding:12px 20px;border-radius:8px;background:' + accent + ';color:' + btnInk + ';text-decoration:none;font:600 14px var(--font)">Request a Cake</a>'
        : '') +
      '<a href="/site-templates.html" style="display:inline-flex;align-items:center;padding:12px 18px;border-radius:8px;background:transparent;color:' + ink + ';border:1px solid ' + border + ';text-decoration:none;font:600 14px var(--font)">Compare All 10</a>' +
      '</div></div></section>'
    );
  }

  T.WAVE2_STUBS.forEach(function (tpl) {
    T.registerRenderer(tpl.id, {
      id: tpl.id,
      stub: true,
      tier: tpl.tier,
      wave: tpl.wave,
      build: function (ctx) {
        return {
          beforeMain: buildStubNotice(tpl, ctx),
          sections: {},
          hero: null
        };
      },
      run: function () {}
    });
  });
})();
