/* The mascot comes alive (owner, Dec 16: bigger, facing forward, interactive).
   Header mark only: she turns to watch the mouse and spins with sprinkles when tapped. Uses a small sheet of turning pictures, no 3D. (The big 3D one on the home page was removed the same day: too big.)
   Pictures come from tools/mascot. Not on pages an artist's customers see. */
(() => {
  if (window.__dcbMascot || document.body.classList.contains('custpage') || document.documentElement.classList.contains('embed') || window.top !== window) return;
  window.__dcbMascot = 1;
  const still = matchMedia('(prefers-reduced-motion: reduce)'), light = !!(navigator.connection && navigator.connection.saveData);
  const st = document.createElement('style');
  st.textContent = `.mz{position:relative;display:inline-block;flex:none;line-height:0;cursor:pointer}.mz canvas{position:absolute;inset:0;width:100%;height:100%;opacity:0;pointer-events:none}.mz.live canvas{opacity:1}.mz.live img{opacity:0}
.mz.hop{animation:mzhop .62s cubic-bezier(.3,.7,.3,1)}@keyframes mzhop{0%{transform:none}16%{transform:scale(1.1,.86)}46%{transform:translateY(-16%) scale(.95,1.07)}76%{transform:scale(1.07,.92)}100%{transform:none}}
.mzs{position:fixed;z-index:9990;width:11px;height:4px;border-radius:3px;pointer-events:none;left:0;top:0}
@media(prefers-reduced-motion:reduce){.mz.hop{animation:none}}`;
  document.head.appendChild(st);

  const COL = ['#ff5fae', '#ffd23f', '#22c7d6', '#8b5cf6', '#2fcf9a', '#ff8ac5'];
  function sprinkles(x, y, n = 16, power = 1, cols = COL, round = false) {
    if (still.matches) return;
    for (let i = 0; i < n; i++) {
      const d = document.createElement('i'); d.className = 'mzs'; d.style.background = cols[i % cols.length]; if (round) d.style.cssText += 'width:10px;height:10px;border-radius:50%;';
      document.body.appendChild(d);
      const a = -Math.PI / 2 + (Math.random() - .5) * 2.6, v = (50 + Math.random() * 90) * power, dx = Math.cos(a) * v, dy = Math.sin(a) * v, r = Math.random() * 720 - 360;
      const t = d.animate([{ transform: `translate(${x}px,${y}px) rotate(0deg)`, opacity: 1 }, { transform: `translate(${x + dx}px,${y + dy}px) rotate(${r / 2}deg)`, opacity: 1, offset: .4, easing: 'ease-in' }, { transform: `translate(${x + dx * 1.35}px,${y + dy + 130 * power}px) rotate(${r}deg)`, opacity: 0 }], { duration: 850 + Math.random() * 450, easing: 'ease-out' });
      t.onfinish = () => d.remove();
    }
  }

  /* ---------- header ---------- */
  const COLS = 9, N = 45, F = 144; let sheet = null, sheetP = null;
  const getSheet = () => sheetP || (sheetP = new Promise((ok, no) => { const i = new Image(); i.onload = () => { if (i.naturalWidth) { sheet = i; ok(i); } else no(); }; i.onerror = no; i.src = '/assets/app/mascot-turn.webp?v=1'; }));
  const heads = [];
  function dress(img) {
    if (!img || img.closest('.mz')) return;
    const w = document.createElement('dcb-mz'); w.className = 'mz'; // not a span: several headers hide their spans
    img.before(w); w.appendChild(img);
    const c = document.createElement('canvas'); c.width = c.height = F; c.setAttribute('aria-hidden', 'true'); w.appendChild(c);
    const h = { w, c, x: c.getContext('2d'), cur: 0, want: 0, shown: -1, spin: 0, raf: 0 }; heads.push(h);
    w.addEventListener('pointerdown', () => play(h));
    const a = w.closest('a.brand');
    // Already home: tapping her plays instead of loading the same page again.
    if (a) a.addEventListener('click', e => { if (/^\/(index(\.html)?)?$/.test(location.pathname) && !e.metaKey && !e.ctrlKey) { e.preventDefault(); scrollTo({ top: 0, behavior: still.matches ? 'auto' : 'smooth' }); } });
  }
  function draw(h) { const f = ((Math.round((h.cur + h.spin) / 8) % N) + N) % N; if (f === h.shown || !sheet) return; h.shown = f; h.x.clearRect(0, 0, F, F); try { h.x.drawImage(sheet, (f % COLS) * F, Math.floor(f / COLS) * F, F, F, 0, 0, F, F); h.w.classList.add('live'); } catch (_e) { /* picture failed to load: keep the still logo */ sheet = null; h.w.classList.remove('live'); } }
  function run(h) { if (h.raf) return; const step = () => { h.cur += (h.want - h.cur) * .16; draw(h); if (Math.abs(h.want - h.cur) > .4 || h.t0) h.raf = requestAnimationFrame(step); else { h.cur = h.want; draw(h); h.raf = 0; } if (h.t0) { const k = Math.min(1, (performance.now() - h.t0) / 900); h.spin = 360 * (1 - Math.pow(1 - k, 3)); if (k === 1) { h.t0 = 0; h.spin = 0; } } }; h.raf = requestAnimationFrame(step); }
  function play(h, quiet) {
    h.w.classList.remove('hop'); void h.w.offsetWidth; h.w.classList.add('hop');
    if (!quiet) { const r = h.w.getBoundingClientRect(); sprinkles(r.left + r.width / 2, r.top + r.height / 2, 14, .7); }
    if (!still.matches) getSheet().then(() => { h.t0 = performance.now(); run(h); }).catch(() => {});
  }
  document.querySelectorAll('.site-head .brand img, [data-mascot] > img, .dcb-sitemenu > summary img, #appbar .abmascot').forEach(dress);
  if (heads.length && !still.matches) {
    if (matchMedia('(hover:hover)').matches) addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      getSheet().then(() => heads.forEach(h => { const r = h.w.getBoundingClientRect(); if (!r.width || r.bottom < 0) return; const q = Math.max(-48, Math.min(48, (e.clientX - r.left - r.width / 2) / 7)); if (Math.abs(q - h.want) > 3) { h.want = q; run(h); } })).catch(() => {});
    }, { passive: true });
    // One hello per visit, so people find out she moves.
    let said = true; try { said = !!sessionStorage.getItem('dcb-mz'); sessionStorage.setItem('dcb-mz', '1'); } catch (e) {}
    if (!said && !light) setTimeout(() => heads.forEach(h => h.w.getBoundingClientRect().width && play(h, true)), 2600);
  }
})();
