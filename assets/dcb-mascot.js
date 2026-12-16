/* The mascot comes alive (owner, Dec 16: bigger, facing forward, interactive).
   1. Header: she turns to watch the mouse and spins with sprinkles when tapped. Uses a small sheet of turning pictures, no 3D.
   2. Home page (#dcMascot): the real 3D model. Drag to spin her, tap different parts for a different reaction.
   Pictures and model come from tools/mascot. Not on pages an artist's customers see. */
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
  const getSheet = () => sheetP || (sheetP = new Promise((ok, no) => { const i = new Image(); i.onload = () => { sheet = i; ok(i); }; i.onerror = no; i.src = '/assets/app/mascot-turn.webp?v=1'; }));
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
  function draw(h) { const f = ((Math.round((h.cur + h.spin) / 8) % N) + N) % N; if (f === h.shown || !sheet) return; h.shown = f; h.x.clearRect(0, 0, F, F); h.x.drawImage(sheet, (f % COLS) * F, Math.floor(f / COLS) * F, F, F, 0, 0, F, F); h.w.classList.add('live'); }
  function run(h) { if (h.raf) return; const step = () => { h.cur += (h.want - h.cur) * .16; draw(h); if (Math.abs(h.want - h.cur) > .4 || h.t0) h.raf = requestAnimationFrame(step); else { h.cur = h.want; draw(h); h.raf = 0; } if (h.t0) { const k = Math.min(1, (performance.now() - h.t0) / 900); h.spin = 360 * (1 - Math.pow(1 - k, 3)); if (k === 1) { h.t0 = 0; h.spin = 0; } } }; h.raf = requestAnimationFrame(step); }
  function play(h, quiet) {
    h.w.classList.remove('hop'); void h.w.offsetWidth; h.w.classList.add('hop');
    if (!quiet) { const r = h.w.getBoundingClientRect(); sprinkles(r.left + r.width / 2, r.top + r.height / 2, 14, .7); }
    if (!still.matches) getSheet().then(() => { h.t0 = performance.now(); run(h); }).catch(() => {});
  }
  document.querySelectorAll('.site-head .brand img, .dcb-sitemenu > summary img, #appbar .abmascot').forEach(dress);
  if (heads.length && !still.matches) {
    if (matchMedia('(hover:hover)').matches) addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      getSheet().then(() => heads.forEach(h => { const r = h.w.getBoundingClientRect(); if (!r.width || r.bottom < 0) return; const q = Math.max(-48, Math.min(48, (e.clientX - r.left - r.width / 2) / 7)); if (Math.abs(q - h.want) > 3) { h.want = q; run(h); } })).catch(() => {});
    }, { passive: true });
    // One hello per visit, so people find out she moves.
    let said = true; try { said = !!sessionStorage.getItem('dcb-mz'); sessionStorage.setItem('dcb-mz', '1'); } catch (e) {}
    if (!said && !light) setTimeout(() => heads.forEach(h => h.w.getBoundingClientRect().width && play(h, true)), 2600);
  }

  /* ---------- home page: the real 3D one ---------- */
  const box = document.getElementById('dcMascot'); if (!box) return;
  const say = box.querySelector('.bm-say'), hint = box.querySelector('.bm-hint'), pic = box.querySelector('img');
  const LINES = {
    bag: ['Careful. It’s loaded.', 'Never point a piping bag at a friend.', 'Pressure? I was born under pressure.'],
    spat: ['I lick the spatula. It’s called quality control.', 'This spatula has seen things.', 'Scrape the bowl. Respect yourself.'],
    star: ['Make a wish. I vote more buttercream.', 'Star baker. It’s on my head.', 'Ow. That’s my good star.'],
    face: ['Easy! I dent like fresh fondant.', 'Was that a wink? Always.', 'Mwah. Now you have frosting on you.'],
    body: ['That tickles my filling.', 'Two tiers. Zero tears. Today, anyway.', 'Level and proud of it.'],
    stand: ['Careful with the stand. It’s doing all the work.', 'Heels? In this kitchen? Yes.'],
    back: ['Excuse me. That’s my crumb coat.', 'Nobody ever decorates the back.'],
    spin: ['Whoa. Now I’m whipped.', 'Again! Again!', 'That’s how you ice a cake.']
  };
  const seen = {}; let sayT = 0;
  function speak(k) { const L = LINES[k], i = seen[k] = ((seen[k] ?? -1) + 1) % L.length; say.textContent = L[i]; say.classList.add('on'); if (hint) hint.classList.add('off'); clearTimeout(sayT); sayT = setTimeout(() => say.classList.remove('on'), 3200); }
  const center = () => { const r = box.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height * .45, r]; };
  // Works before the 3D loads, and instead of it where a browser can't do 3D.
  let tap = () => { const [x, y] = center(); speak('face'); sprinkles(x, y, 22, 1.3); if (!still.matches) pic.animate([{ transform: 'none' }, { transform: 'scale(1.07,.9)' }, { transform: 'translateY(-9%) scale(.96,1.06)' }, { transform: 'none' }], { duration: 560, easing: 'ease-out' }); };
  let drag = null;
  box.addEventListener('click', e => { if (!box.dataset.live) tap(e); });
  box.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tap(null); } });

  async function live() {
    const T = await import('/assets/three/three-dcs-r163.min.js');
    const R = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
    R.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); R.setClearColor(0, 0);
    const S = new T.Scene(), cam = new T.PerspectiveCamera(18, 1, .1, 50);
    S.add(new T.HemisphereLight(0xffffff, 0xffd9ea, 2.1)); const k = new T.DirectionalLight(0xfff4ee, 2.1); k.position.set(-2, 3, 4); S.add(k); const f = new T.DirectionalLight(0xffe6f2, .7); f.position.set(3, 1, 3); S.add(f); const b = new T.DirectionalLight(0xe9f7ff, .8); b.position.set(0, 2, -4); S.add(b);
    const g = await new T.GLTFLoader().loadAsync('/assets/mascot/mascot-1.glb');
    const m = g.scene, bb = new T.Box3().setFromObject(m), c = bb.getCenter(new T.Vector3()), H = bb.max.y - bb.min.y;
    m.position.set(-c.x, -bb.min.y, -c.z); const body = new T.Group(); body.add(m); S.add(body);
    const FRONT = 3 * Math.PI / 180, cy = H * .56;
    let yaw = 0, vel = 0, tilt = 0, hop = 0, trick = 0, hx = 0, hy = 0, held = 0, seenOn = false, raf = 0, last = 0, spun = 0;
    const cv = R.domElement; cv.setAttribute('aria-hidden', 'true'); box.appendChild(cv);
    const size = () => { const r = box.getBoundingClientRect(), w = Math.round(r.width); if (w) { R.setSize(w, w, false); } }; size(); new ResizeObserver(size).observe(box);
    const pose = now => {
      const sway = still.matches ? 0 : Math.sin(now / 1500) * .05, breathe = still.matches ? 0 : Math.sin(now / 700) * .008;
      let y = 0, sx = 1, sy = 1 + breathe;
      if (hop) { const t = (now - hop) / 620; if (t >= 1) hop = 0; else if (t < .2) { const q = Math.sin(t / .2 * Math.PI); sy -= .13 * q; sx += .07 * q; } else if (t < .8) { const q = (t - .2) / .6; y = 4 * q * (1 - q) * H * .17; sy += .05; sx -= .02; } else { const q = Math.sin((t - .8) / .2 * Math.PI); sy -= .1 * q; sx += .055 * q; } }
      let extra = 0; if (trick) { const t = (now - trick) / 950; if (t >= 1) trick = 0; else extra = Math.PI * 2 * (1 - Math.pow(1 - t, 3)); }
      body.position.y = y; body.scale.set(sx, sy, sx); body.rotation.set(tilt, FRONT + yaw + extra + sway, 0);
      cam.position.set(0, cy + .28, 7.9); cam.lookAt(0, cy + .06, 0);
    };
    const tick = now => {
      raf = 0; if (!seenOn) return;
      const busy = drag || hop || trick || Math.abs(vel) > .002 || now < held; // about 30 pictures a second when she is only breathing
      if (busy || now - last > 32) {
        const dt = Math.min(3, (now - last) / 16.7 || 1); last = now;
        if (!drag) {
          yaw += vel * dt; vel *= Math.pow(.95, dt); spun += Math.abs(vel * dt);
          if (now > held && Math.abs(vel) < .02) { const home = Math.round(yaw / (Math.PI * 2)) * Math.PI * 2; yaw += (home + hx - yaw) * (1 - Math.pow(.93, dt)); tilt += (hy - tilt) * (1 - Math.pow(.9, dt)); }
          if (spun > 14) { spun = 0; speak('spin'); }
        }
        pose(now); R.render(S, cam);
      }
      raf = requestAnimationFrame(tick);
    };
    const go = () => { if (!raf && seenOn) raf = requestAnimationFrame(tick); };
    new IntersectionObserver(es => { seenOn = es[0].isIntersecting; go(); }, { rootMargin: '60px' }).observe(box);
    addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || still.matches) return; const r = box.getBoundingClientRect(); hx = Math.max(-.62, Math.min(.62, (e.clientX - r.left - r.width / 2) / innerWidth * 1.5)); hy = Math.max(-.1, Math.min(.16, (e.clientY - r.top - r.height / 2) / innerHeight * .25)); }, { passive: true });
    const ray = new T.Raycaster(), P = new T.Vector2();
    const part = e => { const r = cv.getBoundingClientRect(); P.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); pose(performance.now()); body.updateMatrixWorld(true); cam.updateMatrixWorld(); ray.setFromCamera(P, cam); const h = ray.intersectObject(body, true)[0]; if (!h) return ''; const q = body.worldToLocal(h.point.clone()), y = q.y / H; return y > .84 ? 'star' : q.x < -.5 && y > .28 ? 'bag' : q.x > .5 && y > .28 ? 'spat' : y < .27 ? 'stand' : q.z < -.1 ? 'back' : y > .46 && y < .68 ? 'face' : 'body'; };
    tap = e => {
      const p = e ? part(e) : ['face', 'bag', 'star', 'spat'][Math.floor(Math.random() * 4)]; if (!p) return;
      const [x, y, r] = center(), ex = e ? e.clientX : x, ey = e ? e.clientY : y; speak(p); last = last || performance.now();
      if (still.matches) return;
      hop = performance.now(); if (p !== 'face' && p !== 'stand') trick = hop;
      if (p === 'bag') sprinkles(r.left + r.width * .27, r.top + r.height * .55, 20, 1.2, ['#ff8ac5', '#ffc4e0', '#fff'], true); else if (p === 'star') sprinkles(ex, ey, 26, 1.4, ['#ffd23f', '#ffe68a', '#ffb703']); else sprinkles(ex, ey, 22, 1.3);
      go();
    };
    box.addEventListener('pointerdown', e => { if (e.button) return; drag = { x: e.clientX, px: e.clientX, t: performance.now(), moved: 0 }; vel = 0; spun = 0; try { box.setPointerCapture(e.pointerId); } catch (x) {} box.classList.add('grab'); });
    box.addEventListener('pointermove', e => { if (!drag) return; const dx = e.clientX - drag.px; drag.px = e.clientX; drag.moved += Math.abs(dx); if (drag.moved > 5) { yaw += dx * .0125; vel = vel * .6 + dx * .0125 * .4; } });
    const up = e => { if (!drag) return; const d = drag; drag = null; box.classList.remove('grab'); held = performance.now() + 1400; if (e.type === 'pointerup' && d.moved <= 5) { vel = 0; held = 0; tap(e); } else if (hint && d.moved > 5) hint.classList.add('off'); };
    box.addEventListener('pointerup', up); box.addEventListener('pointercancel', up);
    seenOn = true; pose(performance.now()); R.render(S, cam); box.dataset.live = '1';
    cv.addEventListener('webglcontextlost', () => { delete box.dataset.live; });
    go(); if (!still.matches) setTimeout(() => { hop = performance.now(); go(); }, 350);
  }
  if (light) return;
  const start = () => { const io = new IntersectionObserver(es => { if (es.some(x => x.isIntersecting)) { io.disconnect(); live().catch(() => {}); } }, { rootMargin: '200px' }); io.observe(box); };
  const idle = () => ('requestIdleCallback' in window ? requestIdleCallback(start, { timeout: 2500 }) : setTimeout(start, 600));
  if (document.readyState === 'complete') idle(); else addEventListener('load', idle);
})();
