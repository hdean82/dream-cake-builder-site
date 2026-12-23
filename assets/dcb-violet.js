/* Piper and her friends on the public pages in the new look (loaded by dcb-look.js). They stand on a line that is already on the page.
   Each pipes her own frosting once when she comes into view, then hops on it. Slow connection, data saver or reduced motion: they simply stand there. */
(function () {
  var S = { piperslim: [219, 390, 'Piper, our AI helper'], dot: [192, 388, ''], rosie: [248, 411, ''], penny: [320, 374, ''] };
  function pic(k) { var i = new Image(S[k][0], S[k][1]); i.src = '/assets/friends/3d/' + k + '_rest.webp?v=3'; i.alt = S[k][2]; i.dataset.k = k; return i; }
  function stand(sel, ks, how) { var at = document.querySelector(sel); if (!at) return; var s = document.createElement('span'); s.className = 'pals'; ks.forEach(function (k) { s.appendChild(pic(k)); }); at[how || 'append'](s); }
  var p = document.documentElement.dataset.p;
  if (p === 'pricing') { stand('.phero', ['penny']); stand('.aipacks', ['piperslim'], 'prepend'); }
  if (p === 'cake-pricing-calculator') stand('.calc .res', ['penny'], 'prepend');
  if (p === 'beta') stand('.bform', ['dot', 'rosie'], 'prepend');
  if (p === 'site-templates') { stand('.tphead h1', ['rosie'], 'after'); addEventListener('load', function () { dispatchEvent(new Event('resize')); }); }
  // The older, wider Piper pictures on these pages become the new one.
  document.querySelectorAll('main img[src*="3d/piper_still"],main img[src*="3d/piper_face"]').forEach(function (o) { var n = pic('piperslim'); n.className = 'pal'; if (!o.alt) n.alt = ''; o.replaceWith(n); });
  var A = [].slice.call(document.querySelectorAll('img[data-k]')), c = navigator.connection;
  if (!A.length || !('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches || (c && (c.saveData || /2g/.test(c.effectiveType || '')))) return;
  var got = {};
  function get(k, t) { var u = '/assets/friends/3d/' + k + '_' + t + '.webp?v=3'; return (got[u] = got[u] || fetch(u).then(function (r) { if (!r.ok) throw 0; return r.blob(); })).then(function (b) { return URL.createObjectURL(b); }); }
  function show(i, u) { var q = new Image(); q.src = u; return q.decode().then(function () { i.src = u; }); }
  function play(i, wait) { var k = i.dataset.k; get(k, 'pipe').then(function (u) { setTimeout(function () { show(i, u).then(function () { setTimeout(function () { get(k, 'idle').then(function (v) { return show(i, v); }).catch(function () {}); }, 4400); }).catch(function () {}); }, wait); }).catch(function () {}); }
  var o = new IntersectionObserver(function (es) { es.filter(function (e) { return e.isIntersecting; }).forEach(function (e, j) { o.unobserve(e.target); play(e.target, j * 350); }); }, { threshold: .6 });
  A.forEach(function (i) { o.observe(i); });
})();
