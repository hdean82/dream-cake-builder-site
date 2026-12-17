// Sketch Mode for the Studio (Dec 17, 2026): draw on the cake with a pen, a finger or a mouse.
// Strokes are kept as small pen paths, never as pictures, so they stay sharp, save with the cake and grow with a tier.
//   design.skl   = [{id,n,on,o}]            layers, bottom first
//   tier.sk      = {s:[stroke],t:[stroke]}  s = side of the tier, t = top of the tier
//   stroke       = {l:layer,b:brush,c:color,w:inches,o:opacity,x,y:first point,p:path,n:repeats,e:1 for the eraser}
// Every page that draws a cake paints the strokes. Only the drawing tools are limited to the people allowed() lets in.
const A64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_', I64 = Object.fromEntries([...A64].map((c, i) => [c, i]));
const UNIT = 8192, MAXB = 220000, PI = Math.PI, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
// Points are {x,y,p}: x and y are fractions of the surface (x keeps counting past 1 when a line goes around the cake), p is pressure 0 to 1.
export function packPath(pts) {
  let X = Math.round(pts[0].x * UNIT), Y = Math.round(pts[0].y * UNIT); const x = X, y = Y; let s = A64[Math.round(clamp(pts[0].p, 0, 1) * 63)];
  const two = v => { v += 2048; return A64[v >> 6] + A64[v & 63]; };
  for (let i = 1; i < pts.length; i++) {
    const tx = Math.round(pts[i].x * UNIT), ty = Math.round(pts[i].y * UNIT), n = Math.max(1, Math.ceil(Math.max(Math.abs(tx - X), Math.abs(ty - Y)) / 2000)), x0 = X, y0 = Y;
    for (let k = 1; k <= n; k++) { const nx = Math.round(x0 + (tx - x0) * k / n), ny = Math.round(y0 + (ty - y0) * k / n); s += two(nx - X) + two(ny - Y) + A64[Math.round(clamp(pts[i].p, 0, 1) * 63)]; X = nx; Y = ny; }
  }
  return { x, y, p: s };
}
export function unpackPath(st) {
  const s = String(st.p || 'A'), out = []; let X = +st.x || 0, Y = +st.y || 0; out.push({ x: X / UNIT, y: Y / UNIT, p: (I64[s[0]] || 0) / 63 });
  for (let i = 1; i + 4 < s.length; i += 5) { X += (I64[s[i]] << 6 | I64[s[i + 1]]) - 2048; Y += (I64[s[i + 2]] << 6 | I64[s[i + 3]]) - 2048; out.push({ x: X / UNIT, y: Y / UNIT, p: (I64[s[i + 4]] || 0) / 63 }); }
  return out;
}
// lo and hi: how thin and thick the pen gets with pressure. k: how the mark is made.
export const BRUSHES = {
  pencil: { n: 'Pencil', k: 'grain', w: .06, lo: .5, hi: 1.15, sp: .22, a: .5 },
  pen: { n: 'Food Pen', k: 'line', w: .07, lo: .3, hi: 1.1 },
  round: { n: 'Round Brush', k: 'line', w: .22, lo: .12, hi: 1.25 },
  dry: { n: 'Dry Brush', k: 'dry', w: .45, lo: .55, hi: 1.1, sp: .05, a: .34 },
  water: { n: 'Watercolor', k: 'soft', w: .6, lo: .6, hi: 1.2, sp: .09, a: .1, cap: .62 },
  air: { n: 'Airbrush', k: 'air', w: 1, lo: .7, hi: 1.15, sp: .08, a: .07 }
};
const rng = s => () => (s = (s * 16807 + 11) % 2147483647) / 2147483647;
const SPR = new Map();
function sprite(kind, col) { // one small picture of the brush tip, kept per color
  const key = kind + col; let c = SPR.get(key); if (c) return c; c = document.createElement('canvas'); const N = c.width = c.height = 64, x = c.getContext('2d'), q = rng(kind.length * 971 + 5), im = x.createImageData(N, N), n = parseInt(col.slice(1), 16);
  const tufts = []; for (let i = 0; i < 26; i++) tufts.push([q() * 2 - 1, .03 + q() * .05, .3 + q() * .7]);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const dx = (i + .5) / N * 2 - 1, dy = (j + .5) / N * 2 - 1, r = Math.hypot(dx, dy), g = q(); let a = 0;
    if (kind === 'grain') a = r > 1 ? 0 : Math.min(1, (1 - r) * 3) * (g > .42 ? .35 + g * .65 : .05);
    else if (kind === 'dry') { if (Math.abs(dx) < .2) for (const t of tufts) if (Math.abs(dy - t[0] * .92) < t[1]) a = Math.max(a, t[2] * (1 - Math.abs(dx) / .2)); }
    else if (kind === 'soft') a = r > 1 ? 0 : Math.min(1, (1 - r) * 4) * (.75 + .25 * r);
    else a = r > 1 ? 0 : Math.exp(-r * r * 3.6) * Math.min(1, (1 - r) * 4);
    const k = (j * N + i) * 4; im.data[k] = n >> 16; im.data[k + 1] = n >> 8 & 255; im.data[k + 2] = n & 255; im.data[k + 3] = a * 255;
  }
  x.putImageData(im, 0, 0); SPR.set(key, c); if (SPR.size > 80) SPR.delete(SPR.keys().next().value); return c;
}
const okColor = c => /^#[0-9a-f]{6}$/i.test(c) ? c : '#4b103d';
// Lays one stroke on a canvas bit by bit. Drawing live and drawing again later run the same code, so the line never changes.
class Stamper {
  constructor(ctx, S, st) {
    this.x = ctx; this.S = S; this.b = BRUSHES[st.b] || BRUSHES.pen; this.w = clamp(+st.w || .1, .01, 6) * S.ppi; this.col = okColor(st.c); this.n = clamp(Math.round(+st.n || 1), 1, 24);
    this.q = rng(1 + Math.abs((+st.x || 0) * 31 + (+st.y || 0) * 17) % 99991); this.last = null; this.carry = 0; this.box = null;
    if (this.b.k !== 'line') this.sp = sprite(this.b.k, this.col);
  }
  grow(x0, y0, x1, y1) { const B = this.box; this.box = B ? [Math.min(B[0], x0), Math.min(B[1], y0), Math.max(B[2], x1), Math.max(B[3], y1)] : [x0, y0, x1, y1]; }
  each(cx, cy, r, fn) { // repeats around the cake, and the seam at the back
    const { W, H, top } = this.S, x = this.x;
    for (let k = 0; k < this.n; k++) {
      if (top) { const a = k / this.n * 2 * PI, c = Math.cos(a), s = Math.sin(a); x.setTransform(c, s, -s, c, W / 2 - c * W / 2 + s * H / 2, H / 2 - s * W / 2 - c * H / 2); fn(); if (this.n === 1) this.grow(cx - r, cy - r, cx + r, cy + r); else this.grow(0, 0, W, H); }
      else { const sh = k / this.n * W, m = Math.floor((cx + sh) / W); for (let j = -1; j <= 1; j++) { const d = sh - (m + j) * W; if (cx + d + r < 0 || cx + d - r > W) continue; x.setTransform(1, 0, 0, 1, d, 0); fn(); this.grow(cx + d - r, cy - r, cx + d + r, cy + r); } }
    }
    x.setTransform(1, 0, 0, 1, 0, 0);
  }
  wid(p) { return Math.max(.8, this.w * (this.b.lo + (this.b.hi - this.b.lo) * p)); }
  add(pt) {
    const x = this.x, P = { x: pt.x * this.S.W, y: pt.y * this.S.H, p: pt.p }, L = this.last, b = this.b;
    if (!L) { this.last = P; this.mid = P; this.dot(P); return; }
    const M = { x: (L.x + P.x) / 2, y: (L.y + P.y) / 2, p: (L.p + P.p) / 2 }; this.curve(this.mid, L, M); this.mid = M; this.last = P;
  }
  end() { if (this.last && this.mid && this.last !== this.mid) this.curve(this.mid, this.last, this.last); }
  dot(P) { const r = this.wid(P.p) / 2; if (this.b.k === 'line') { const x = this.x; this.each(P.x, P.y, r + 1, () => { x.fillStyle = this.col; x.beginPath(); x.arc(P.x, P.y, r, 0, 2 * PI); x.fill(); }); } else if (this.b.k !== 'dry') this.stamp(P.x, P.y, r, 0); }
  stamp(px, py, r, ang) { const x = this.x, b = this.b, al = b.a * (b.k === 'grain' ? .6 + this.q() * .5 : 1), tw = b.k === 'dry' ? ang : this.q() * 2 * PI, j = b.k === 'soft' ? r * .16 : 0, jx = (this.q() - .5) * j, jy = (this.q() - .5) * j; this.each(px, py, r * 1.45 + 1, () => { x.globalAlpha = al; x.translate(px + jx, py + jy); x.rotate(tw); x.drawImage(this.sp, -r, -r, r * 2, r * 2); }); x.globalAlpha = 1; }
  curve(A, C, B) { // a smooth bend from A to B that leans on C
    const len = Math.hypot(C.x - A.x, C.y - A.y) + Math.hypot(B.x - C.x, B.y - C.y); if (len < .01) return;
    const at = t => { const u = 1 - t; return { x: u * u * A.x + 2 * u * t * C.x + t * t * B.x, y: u * u * A.y + 2 * u * t * C.y + t * t * B.y, p: A.p + (B.p - A.p) * t }; };
    if (this.b.k === 'line') {
      const n = clamp(Math.ceil(len / 4), 1, 60), pts = [A]; for (let i = 1; i <= n; i++) pts.push(at(i / n)); const x = this.x, r = this.wid(Math.max(A.p, B.p)) / 2 + len;
      this.each((A.x + B.x) / 2, (A.y + B.y) / 2, r + 1, () => { x.strokeStyle = this.col; x.lineCap = 'round'; for (let i = 1; i < pts.length; i++) { x.lineWidth = this.wid((pts[i].p + pts[i - 1].p) / 2); x.beginPath(); x.moveTo(pts[i - 1].x, pts[i - 1].y); x.lineTo(pts[i].x, pts[i].y); x.stroke(); } }); return;
    }
    let d = this.carry, prev = A; while (d < len) { const p = at(d / len), w = this.wid(p.p), g = at(Math.min(1, d / len + .02)); this.stamp(p.x, p.y, w / 2, Math.atan2(g.y - p.y, g.x - p.x) || 0); d += Math.max(.7, w * this.b.sp); prev = p; } this.carry = d - len;
  }
}
function replay(ctx, S, st) { const s = new Stamper(ctx, S, st); for (const p of unpackPath(st)) s.add(p); s.end(); return s; }
const strokeAlpha = st => clamp(st.o == null ? 1 : +st.o, 0, 1) * (st.e ? 1 : (BRUSHES[st.b]?.cap || 1));
const listOf = (t, k) => Array.isArray(t?.sk?.[k]) ? t.sk[k] : [];
export const hasSketch = t => listOf(t, 's').length + listOf(t, 't').length > 0;
export const DEF_LAYERS = () => [{ id: 'a', n: 'Layer 1', on: true, o: 1 }];
const hash = s => { let h = 5381; for (let i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) >>> 0; return h + ':' + s.length; };

export function makeSketch(env) {
  const { T, cake, cam, ctl, R, warm, lite, shapeK, toast, invalidate } = env, SF = new Map(), PPI = lite ? 96 : 128;
  let on = false, UI = null;
  const mk = (W, H) => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
  const layersOf = D => Array.isArray(D.skl) && D.skl.length ? D.skl : DEF_LAYERS();

  // ---- The thin see-through skin that carries the drawing
  function sideSkin(ts, t, quickly) {
    const { R_at, y0, h, r } = ts, SH = shapeK(t.shape), soft = t.edge === 'soft', b = soft ? Math.min(h * .07, .32) : Math.min(h * .018, .07), lip = soft ? h * .006 : h * .004, L = .02, N = 720, cum = [0];
    const pt = i => { const a = -PI / 2 - 2 * PI * i / N, k = SH(a) * r; return [Math.cos(a) * k, Math.sin(a) * k]; }; let p0 = pt(0); for (let i = 1; i <= N; i++) { const p = pt(i); cum.push(cum[i - 1] + Math.hypot(p[0] - p0[0], p[1] - p0[1])); p0 = p; }
    const per = cum[N], bumpy = t.texture && !['none', 'smooth'].includes(t.texture) || t.fl || t.ge, /* ruffles and folds need a finer skin */ rowsN = quickly ? (bumpy ? 24 : 8) : bumpy ? 90 : 26, rows = []; for (let j = 0; j <= rowsN; j++) rows.push([r + L, .02 + (h - b - .02) * j / rowsN, (h - b) * j / rowsN]); for (let k = 1; k <= 6; k++) { const a = k / 6 * PI * .46; rows.push([r - b + Math.cos(a) * (b + L), h - b + Math.sin(a) * (b + L) + Math.sin(2 * a) * lip, h - b + Math.sin(a) * b]); }
    const M = quickly ? (bumpy ? 220 : 144) : bumpy ? (lite ? 480 : 720) : 256, pos = [], uv = [], idx = []; let seg = 0;
    const cols = []; for (let i = 0; i <= M; i++) { const want = per * i / M; while (seg < N - 1 && cum[seg + 1] < want) seg++; const f = (want - cum[seg]) / Math.max(1e-6, cum[seg + 1] - cum[seg]); cols.push(-PI / 2 - 2 * PI * (seg + f) / N); }
    for (const [lr, y, vy] of rows) for (let i = 0; i <= M; i++) { const a = cols[i], k = R_at(a, y0 + Math.min(y, h)) / r; pos.push(Math.cos(a) * lr * k, y0 + y, Math.sin(a) * lr * k); uv.push(i / M, vy / h); }
    for (let j = 0; j < rows.length - 1; j++) for (let i = 0; i < M; i++) { const a = j * (M + 1) + i, c = a + M + 1; idx.push(a, a + 1, c, a + 1, c + 1, c); }
    return { pos, uv, idx, per, M };
  }
  function topSkin(ts, t) {
    const { R_at, y0, h, r } = ts, SH = shapeK(t.shape), soft = t.edge === 'soft', b = soft ? Math.min(h * .07, .32) : Math.min(h * .018, .07), lip = soft ? h * .006 : h * .004; let mx = 1; for (let i = 0; i < 90; i++) mx = Math.max(mx, SH(i / 90 * 2 * PI));
    const half = r * mx, pf = R_at(0, y0 + h) / (r * SH(0)), rings = [.001, .25, .5, .75, .9, 1].map(f => (r - b) * f), M = 160, pos = [], uv = [], idx = [];
    for (const lr of rings) for (let i = 0; i <= M; i++) { const a = -2 * PI * i / M, k = SH(a) * Math.min(1, pf), x = Math.cos(a) * lr * k, z = Math.sin(a) * lr * k; pos.push(x, y0 + h + .016 + lip * .6, z); uv.push((x / half + 1) / 2, 1 - (z / half + 1) / 2); }
    for (let j = 0; j < rings.length - 1; j++) for (let i = 0; i < M; i++) { const a = j * (M + 1) + i, c = a + M + 1; idx.push(a, c, a + 1, a + 1, c, c + 1); }
    return { pos, uv, idx, half };
  }
  function skinMat(tex) { // edges of see-through color are blended properly, so thin lines never get a dark halo
    const m = warm(new T.MeshPhysicalMaterial({ map: tex, transparent: true, depthWrite: false, roughness: .52, clearcoat: .12, clearcoatRoughness: .4, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), .95), was = m.onBeforeCompile;
    m.onBeforeCompile = (sh, g) => { was(sh, g); sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', '{vec4 k=texture2D(map,vMapUv);vec3 c=clamp(k.rgb/max(k.a,.0001),0.,1.);c=mix(pow(c*.9478672986+vec3(.0521327014),vec3(2.4)),c*.0773993808,vec3(lessThanEqual(c,vec3(.04045))));diffuseColor*=vec4(c,k.a);}'); };
    m.customProgramCacheKey = () => 'dcbSketch'; return m;
  }
  function surf(key, W, H, ppi, top) {
    let S = SF.get(key); if (S && S.W === W && S.H === H) return S; if (S) S.tex.dispose();
    const comp = mk(W, H), tex = new T.CanvasTexture(comp); tex.colorSpace = T.NoColorSpace; tex.premultiplyAlpha = true; tex.anisotropy = 8; if (!top) tex.wrapS = T.RepeatWrapping;
    S = { key, ti: +key.slice(0, -1), k: key.slice(-1), W, H, ppi, top, comp, tex, mat: S ? S.mat : null, sig: '', act: null, under: null, over: null }; if (S.mat) { S.mat.map = tex; } else S.mat = skinMat(tex); SF.set(key, S); return S;
  }
  // Called at the end of every cake build. Puts the skins on the cake; while drawing, every tier gets one.
  function attach(D, shapes) {
    const keep = new Set(); if (D.cakeType === 'number') return;
    (D.tiers || []).forEach((t, i) => { const ts = shapes[i]; if (!ts) return; for (const k of ['s', 't']) {
      if (!on && !listOf(t, k).length) continue; const key = i + k; keep.add(key);
      const G = k === 's' ? sideSkin(ts, t) : topSkin(ts, t), wi = k === 's' ? G.per : G.half * 2, hi = k === 's' ? ts.h : wi, ppi = Math.min(PPI, 4096 / wi), S = surf(key, Math.max(8, Math.round(wi * ppi)), Math.max(8, Math.round(hi * ppi)), ppi, k === 't');
      const geo = Z => { const z = new T.BufferGeometry(); z.setAttribute('position', new T.Float32BufferAttribute(Z.pos, 3)); z.setAttribute('uv', new T.Float32BufferAttribute(Z.uv, 2)); z.setIndex(Z.idx); return z; }, g = geo(G); g.computeVertexNormals();
      S.pick?.geometry.dispose(); S.pick = null; if (on) { S.pick = new T.Mesh(k === 's' ? geo(sideSkin(ts, t, true)) : g.clone(), S.mat); S.pick.matrixAutoUpdate = false; S.pick.userData = { sketch: key }; } /* a simpler copy that only finds where the pen is, so drawing keeps up */
      if (k === 's') { const n = g.attributes.normal; const e = G.M; for (let j = 0; j < n.count; j += e + 1) { const x = n.getX(j) + n.getX(j + e), y = n.getY(j) + n.getY(j + e), z = n.getZ(j) + n.getZ(j + e), l = Math.hypot(x, y, z) || 1; n.setXYZ(j, x / l, y / l, z / l); n.setXYZ(j + e, x / l, y / l, z / l); } }
      const m = new T.Mesh(g, S.mat); m.receiveShadow = true; m.renderOrder = 2; m.userData = { tier: i, sketch: key }; S.mesh = m; cake.add(m); const L = t.lean; if (L) env.lean(m, t, ts);
      const sig = hash(JSON.stringify([listOf(t, k), layersOf(D)])); if (sig !== S.sig) { S.sig = sig; paint(D, S); } else if (S.W) S.tex.needsUpdate = true;
    } });
    for (const [k, S] of SF) if (!keep.has(k)) { S.tex.dispose(); S.mat.dispose(); SF.delete(k); }
  }
  const strokesOf = (D, S) => listOf(D.tiers[S.ti], S.k);
  let TMP = null, SCR = null; const pad = (c, S) => { c = c || mk(S.W, S.H); if (c.width !== S.W || c.height !== S.H) { c.width = S.W; c.height = S.H; } else c.getContext('2d').clearRect(0, 0, S.W, S.H); return c; };
  function layTmp(ctx, st, B) { ctx.globalCompositeOperation = st.e ? 'destination-out' : 'source-over'; ctx.globalAlpha = strokeAlpha(st); ctx.drawImage(TMP, B[0], B[1], B[2], B[3], B[0], B[1], B[2], B[3]); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; }
  const clip = (b, S) => { const x = clamp(Math.floor(b[0]) - 2, 0, S.W - 1), y = clamp(Math.floor(b[1]) - 2, 0, S.H - 1); return [x, y, clamp(Math.ceil(b[2]) + 2, x + 1, S.W) - x, clamp(Math.ceil(b[3]) + 2, y + 1, S.H) - y]; };
  function layerPic(S, list) { // all strokes of one layer on one clear canvas
    const c = mk(S.W, S.H), x = c.getContext('2d'); if (!list.length) return c; TMP = pad(TMP, S); const tx = TMP.getContext('2d');
    for (const st of list) { const s = replay(tx, S, st); if (!s.box) continue; const B = clip(s.box, S); layTmp(x, st, B); tx.clearRect(...B); } return c;
  }
  function paint(D, S) { // every layer, bottom to top
    const x = S.comp.getContext('2d'); x.clearRect(0, 0, S.W, S.H); const all = strokesOf(D, S);
    for (const L of layersOf(D)) { const mine = all.filter(s => s.l === L.id); if (!L.on || !mine.length) continue; x.globalAlpha = clamp(L.o ?? 1, 0, 1); x.drawImage(layerPic(S, mine), 0, 0); x.globalAlpha = 1; }
    S.tex.needsUpdate = true;
  }

  // ======================================================================= Sketch Mode itself
  let D = null, base = null, lay = 'a', undoS = [], redoS = [], saveT = 0, full = false, bytes = 0;
  const pref = (() => { let p = {}; try { p = JSON.parse(localStorage.getItem('dcs-sketch') || '{}') || {}; } catch (e) { } return { b: 'pen', c: '#c12c7e', sz: {}, op: {}, ez: .3, eo: 1, smooth: 45, rep: 1, finger: 'auto', right: false, rec: [], ...p }; })();
  const savePref = () => { try { localStorage.setItem('dcs-sketch', JSON.stringify(pref)); } catch (e) { } };
  let erase = false, penSeen = false;
  const size = () => erase ? pref.ez : pref.sz[pref.b] ?? BRUSHES[pref.b].w, opac = () => erase ? pref.eo : pref.op[pref.b] ?? 1;
  const state = () => ({ l: layersOf(D).map(x => ({ ...x })), t: D.tiers.map(t => ({ s: listOf(t, 's'), t: listOf(t, 't') })), lay });
  const put = (X, st) => { X.skl = st.l.map(x => ({ ...x })); X.tiers.forEach((t, i) => { const a = st.t[i]; if (a && (a.s.length || a.t.length)) t.sk = { ...(a.s.length ? { s: a.s } : {}), ...(a.t.length ? { t: a.t } : {}) }; else delete t.sk; }); if (!X.tiers.some(hasSketch)) delete X.skl; };
  const weigh = () => { bytes = D.tiers.reduce((n, t) => n + ['s', 't'].reduce((m, k) => m + listOf(t, k).reduce((q, s) => q + s.p.length + 95, 0), 0), 0); full = bytes > MAXB; };
  function touch() { weigh(); clearTimeout(saveT); saveT = setTimeout(() => { if (on) env.autosave(); }, 900); invalidate(400); }
  function remember() { undoS.push(state()); if (undoS.length > 150) undoS.shift(); redoS.length = 0; }
  function drop(S) { S.act = S.under = S.over = null; }
  function ready(S) { // while drawing: the layer in hand, what sits below it and what sits above it
    if (S.act && S.lay === lay) return; const all = strokesOf(D, S), Ls = layersOf(D), at = Ls.findIndex(l => l.id === lay); S.lay = lay; S.act = layerPic(S, all.filter(s => s.l === lay));
    const mix = part => { const has = part.filter(l => l.on && all.some(s => s.l === l.id)); if (!has.length) return null; const c = mk(S.W, S.H), x = c.getContext('2d'); for (const l of has) { x.globalAlpha = l.o ?? 1; x.drawImage(layerPic(S, all.filter(s => s.l === l.id)), 0, 0); } return c; };
    S.under = mix(Ls.slice(0, at)); S.over = mix(Ls.slice(at + 1));
  }
  function show(S, B, st) { // put the parts together inside box B; st is the stroke being drawn right now
    const L = layersOf(D).find(l => l.id === lay), x = S.comp.getContext('2d'), d = c => x.drawImage(c, B[0], B[1], B[2], B[3], B[0], B[1], B[2], B[3]); x.clearRect(...B); if (S.under) d(S.under);
    if (L.on) { let c = S.act; if (st) { SCR = SCR && SCR.width === S.W && SCR.height === S.H ? SCR : pad(SCR, S); const sx = SCR.getContext('2d'); sx.clearRect(...B); sx.drawImage(S.act, B[0], B[1], B[2], B[3], B[0], B[1], B[2], B[3]); layTmp(sx, st, B); c = SCR; } x.globalAlpha = L.o ?? 1; d(c); x.globalAlpha = 1; }
    if (S.over) d(S.over); S.tex.needsUpdate = true;
  }
  const sigNow = S => { S.sig = hash(JSON.stringify([strokesOf(D, S), layersOf(D)])); };
  function swap(to, pics) { const was = state(); put(D, to); if (!D.skl) D.skl = to.l.map(x => ({ ...x })); const lv = JSON.stringify(was.l) !== JSON.stringify(to.l); lay = to.l.some(l => l.id === to.lay) ? to.lay : to.l[to.l.length - 1].id;
    for (const S of SF.values()) { const a = was.t[S.ti]?.[S.k], b = to.t[S.ti]?.[S.k]; if (!lv && a === b) continue; if (!lv && S.act && S.lay === lay && quick(S, a, b, pics)) continue; drop(S); paint(D, S); } touch(); refresh(); }
  // Undoing or redoing the last marks on the layer in hand only touches those marks, so a busy sketch stays quick.
  function quick(S, a, b, pics) { const n = Math.min(a.length, b.length); if (a[n - 1] !== b[n - 1] || (n && a[0] !== b[0])) return false; const x = S.act.getContext('2d');
    if (b.length < a.length) { const gone = a.slice(n), mine = (pics || []).filter(g => g.S === S && g.was && gone.includes(g.st)); if (mine.length !== gone.length || gone.some(g => g.l !== lay)) return false; mine.reverse().forEach(g => { x.clearRect(...g.B); x.drawImage(g.was, g.B[0], g.B[1]); show(S, g.B); }); return true; }
    const more = b.slice(n); if (more.some(g => g.l !== lay)) return false; TMP = pad(TMP, S); const tx = TMP.getContext('2d'); for (const st of more) { const r = replay(tx, S, st); if (!r.box) continue; const B = clip(r.box, S); layTmp(x, st, B); tx.clearRect(...B); show(S, B); } return true; }
  function undo() { if (cur) return; if (!undoS.length) return hint('Nothing to undo'); const s = state(), u = undoS.pop(); s.pics = u.pics; swap(u, u.pics); redoS.push(s); refresh(); hint('Undo'); }
  function redo() { if (cur) return; if (!redoS.length) return hint('Nothing to redo'); const s = state(), u = redoS.pop(); s.pics = u.pics; swap(u); undoS.push(s); refresh(); hint('Redo'); }

  // ---- Where the pen touches the cake
  const ray = new T.Raycaster(), v2 = new T.Vector2();
  function hit(cx, cy) { const b = R.domElement.getBoundingClientRect(); v2.set((cx - b.left) / b.width * 2 - 1, -(cy - b.top) / b.height * 2 + 1); ray.setFromCamera(v2, cam); const L = []; for (const S of SF.values()) if (S.pick && S.mesh) { S.pick.matrixWorld.copy(S.mesh.matrixWorld); L.push(S.pick); } const h = ray.intersectObjects(L, false)[0]; return h && { S: SF.get(h.object.userData.sketch), x: h.uv.x, y: 1 - h.uv.y }; }

  // ---- One stroke, from pen down to pen up
  let cur = null, raf = 0;
  function begin(e, er) { const L = layersOf(D).find(l => l.id === lay); if (!L.on) { hint('This layer is hidden. Show it in Layers to draw.'); return false; } if (full) { toast('This sketch is full. Erase or clear a layer to make room, or start a new cake.', 5000); return false; }
    cur = { id: e.pointerId, type: e.pointerType, er: erase || er, before: state(), segs: [], seg: null, q: [], sx: e.clientX, sy: e.clientY, at: performance.now(), hold: performance.now(), hx: e.clientX, hy: e.clientY, pr: .5, fx: e.clientX, fy: e.clientY }; take(e); tick(); return true; }
  function take(e) { let ev = []; try { ev = e.getCoalescedEvents ? e.getCoalescedEvents() : []; } catch (x) { } if (!ev.length) ev = [e]; for (const v of ev) cur.q.push([v.clientX, v.clientY, e.pointerType === 'pen' ? v.pressure || 0 : -1, v.timeStamp]); if (Math.hypot(e.clientX - cur.hx, e.clientY - cur.hy) > 4) { cur.hx = e.clientX; cur.hy = e.clientY; cur.hold = performance.now(); if (cur.snapped) snapMove(e); } }
  function open(h) { const S = h.S; ready(S); TMP = pad(TMP, S); const st = { l: lay, b: cur.er ? 'round' : pref.b, c: cur.er ? '#000000' : pref.c, w: +size().toFixed(3), o: +opac().toFixed(2), x: Math.round(h.x * UNIT), y: Math.round(h.y * UNIT), p: '' }; if (pref.rep > 1) st.n = pref.rep; if (cur.er) st.e = 1; cur.seg = { S, st, pts: [], pen: new Stamper(TMP.getContext('2d'), S, st) }; }
  function shut() { const g = cur && cur.seg; if (!g) return; cur.seg = null; if (!g.pts.length) return; g.pen.end(); const B = clip(g.pen.box, g.S), P = packPath(g.pts); Object.assign(g.st, P); g.B = B; g.was = mk(B[2], B[3]); g.was.getContext('2d').drawImage(g.S.act, B[0], B[1], B[2], B[3], 0, 0, B[2], B[3]); layTmp(g.S.act.getContext('2d'), g.st, B); TMP.getContext('2d').clearRect(...B); show(g.S, B);
    const t = D.tiers[g.S.ti], sk = t.sk || {}; t.sk = { ...sk, [g.S.k]: [...listOf(t, g.S.k), g.st] }; if (!D.skl) D.skl = DEF_LAYERS(); cur.segs.push(g); }
  function feed([cx, cy, pr, ts]) {
    const c = cur; if (c.snapped) return; const k = 1 - pref.smooth / 100 * .82; c.fx += (cx - c.fx) * k; c.fy += (cy - c.fy) * k;
    if (pr < 0) { const dt = Math.max(1, ts - (c.lt || ts - 16)), v = Math.hypot(cx - (c.lx ?? cx), cy - (c.ly ?? cy)) / dt; const want = clamp(.72 - v * .16, .34, .72); c.pr += (want - c.pr) * .18; c.lt = ts; c.lx = cx; c.ly = cy; } else c.pr = c.any ? c.pr + (Math.pow(pr, .75) - c.pr) * .5 : Math.pow(pr, .75); c.any = 1;
    point(c.fx, c.fy, c.pr);
  }
  function point(cx, cy, p) { const h = hit(cx, cy), g = cur.seg; if (!h) { shut(); return; } if (g && g.S !== h.S) shut(); if (!cur.seg) open(h); const G = cur.seg, L = G.pts[G.pts.length - 1]; let x = h.x; if (L && !G.S.top) x += Math.round(L.x - x);
    if (L) { const d = Math.hypot((x - L.x) * G.S.W, (h.y - L.y) * G.S.H) / G.S.ppi; if (d < Math.max(.018, G.st.w * .06)) return; if (G.S.top ? false : Math.abs(x - L.x) > .3) { shut(); return; } } const P = { x: Math.round(x * UNIT) / UNIT, y: Math.round(h.y * UNIT) / UNIT, p: Math.round(clamp(p, 0, 1) * 63) / 63 }; G.pts.push(P); G.pen.add(P); }
  function flush() { if (!cur) return; const c = cur, q = c.q; c.q = []; for (const a of q) { feed(a); if (cur !== c) return; } const g = c.seg; if (g && g.pen.box) { show(g.S, clip(g.pen.box, g.S), g.st); } invalidate(200); }
  function tick() { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => { if (!cur) return; flush(); if (cur && !cur.snapped && cur.seg && !cur.er && performance.now() - cur.hold > 620 && cur.seg.pts.length > 5) snapStart(); if (cur) tick(); }); }
  function finish() { if (!cur) return; flush(); if (cur.seg && !cur.snapped && cur.q.length === 0 && cur.lastXY) { for (let i = 0; i < 3; i++) point(cur.fx += (cur.lastXY[0] - cur.fx) * .6, cur.fy += (cur.lastXY[1] - cur.fy) * .6, cur.pr); } shut(); const c = cur; cur = null; cancelAnimationFrame(raf); if (!c.segs.length) return; c.before.pics = c.segs; undoS.push(c.before); if (undoS.length > 30) undoS[undoS.length - 31].pics = null; if (undoS.length > 150) undoS.shift(); redoS.length = 0; c.segs.forEach(g => sigNow(g.S)); if (!c.er) { pref.rec = [pref.c, ...pref.rec.filter(x => x !== pref.c)].slice(0, 8); savePref(); } touch(); refresh(); }
  function cancel() { if (!cur) return; const c = cur; cur = null; cancelAnimationFrame(raf); if (c.seg) { TMP.getContext('2d').clearRect(0, 0, TMP.width, TMP.height); show(c.seg.S, [0, 0, c.seg.S.W, c.seg.S.H]); } if (c.segs.length) { const now = state(); put(D, c.before); if (!D.skl) D.skl = now.l; c.segs.forEach(g => { drop(g.S); paint(D, g.S); }); } invalidate(200); }
  // Hold still at the end of a line and it turns into a clean line, or a clean oval when the ends meet.
  function redrawSeg(pts) { const g = cur.seg, S = g.S; TMP.getContext('2d').clearRect(0, 0, S.W, S.H); g.st.x = Math.round(pts[0].x * UNIT); g.st.y = Math.round(pts[0].y * UNIT); g.pen = new Stamper(TMP.getContext('2d'), S, g.st); g.pts = pts; pts.forEach(p => g.pen.add(p)); show(S, [0, 0, S.W, S.H], g.st); invalidate(200); }
  const lineTo = (a, b) => { const n = 24, o = []; for (let i = 0; i <= n; i++) o.push({ x: a.x + (b.x - a.x) * i / n, y: a.y + (b.y - a.y) * i / n, p: .55 }); return o; };
  function snapStart() { const g = cur.seg, S = g.S, P = g.pts, a = P[0], b = P[P.length - 1]; let len = 0, x0 = 9, x1 = -9, y0 = 9, y1 = -9; P.forEach((p, i) => { if (i) len += Math.hypot((p.x - P[i - 1].x) * S.W, (p.y - P[i - 1].y) * S.H); x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y); }); if (len < .4 * S.ppi) return; const gap = Math.hypot((a.x - b.x) * S.W, (a.y - b.y) * S.H);
    if (gap < len * .18) { const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2; let rx = (x1 - x0) / 2, ry = (y1 - y0) / 2; const px = rx * S.W, py = ry * S.H; if (Math.abs(px - py) < Math.max(px, py) * .14) { const m = (px + py) / 2; rx = m / S.W; ry = m / S.H; } const o = []; for (let i = 0; i <= 56; i++) { const t = i / 56 * 2 * PI - PI / 2; o.push({ x: cx + Math.cos(t) * rx, y: cy + Math.sin(t) * ry, p: .55 }); } cur.snapped = 'oval'; redrawSeg(o); hint('Clean oval'); }
    else { cur.snapped = 'line'; cur.a = a; redrawSeg(lineTo(a, b)); hint('Straight line'); } cur.q = []; }
  function snapMove(e) { if (cur.snapped !== 'line' || !cur.seg) return; const h = hit(e.clientX, e.clientY); if (!h || h.S !== cur.seg.S) return; let x = h.x, y = h.y; if (!h.S.top) x += Math.round(cur.seg.pts[cur.seg.pts.length - 1].x - x); if (!h.S.top && Math.abs(y - cur.a.y) * h.S.H < .09 * h.S.ppi) y = cur.a.y; redrawSeg(lineTo(cur.a, { x, y })); }

  // ---- Hands: one finger or pen draws, two fingers move the cake, tap two to undo, tap three to redo
  const P = new Map(); let nav = null, tap = null, space = false;
  const fingerDraws = () => pref.finger === 'on' || (pref.finger === 'auto' && !penSeen);
  function turn(dx, dy) { env.stopGlide(); cake.rotation.y += dx * .0085; if (dy) { const off = cam.position.clone().sub(ctl.target), sp = new T.Spherical().setFromVector3(off); sp.phi = clamp(sp.phi - dy * .006, ctl.minPolarAngle, ctl.maxPolarAngle); cam.position.copy(ctl.target).add(new T.Vector3().setFromSpherical(sp)); } cake.updateMatrixWorld(); invalidate(300); }
  function zoom(f, cx, cy) { env.stopGlide(); const off = cam.position.clone().sub(ctl.target), d = off.length(), nd = clamp(d / f, ctl.minDistance, ctl.maxDistance), b = R.domElement.getBoundingClientRect(); if (cx != null && f > 1) { const k = 1 - nd / d, hh = Math.tan(cam.fov * PI / 360) * d, ax = new T.Vector3().setFromMatrixColumn(cam.matrix, 0), ay = new T.Vector3().setFromMatrixColumn(cam.matrix, 1), mv = ax.multiplyScalar(((cx - b.left) / b.width * 2 - 1) * hh * cam.aspect * k).add(ay.multiplyScalar(-((cy - b.top) / b.height * 2 - 1) * hh * k)); ctl.target.add(mv); cam.position.add(mv); } cam.position.copy(ctl.target).addScaledVector(off.normalize(), nd); cam.updateMatrixWorld(); invalidate(300); }
  function slide(dx, dy) { const d = cam.position.distanceTo(ctl.target), k = 2 * Math.tan(cam.fov * PI / 360) * d / R.domElement.clientHeight, mv = new T.Vector3().setFromMatrixColumn(cam.matrix, 0).multiplyScalar(-dx * k).add(new T.Vector3().setFromMatrixColumn(cam.matrix, 1).multiplyScalar(dy * k)); ctl.target.add(mv); cam.position.add(mv); }
  const touches = () => [...P.values()].filter(p => p.t === 'touch');
  const two = () => { const a = touches(); if (a.length < 2) return null; return { x: (a[0].x + a[1].x) / 2, y: (a[0].y + a[1].y) / 2, d: Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y) }; };
  function onDown(e) { if (!on) return; e.stopImmediatePropagation(); e.preventDefault(); closePop(); try { R.domElement.setPointerCapture(e.pointerId); } catch (x) { } const t = e.pointerType;
    if (t === 'pen') { if (!penSeen) { penSeen = true; if (pref.finger === 'auto') hint('Pen found. Your finger now turns the cake.'); refresh(); } P.clear(); nav = null; tap = null; if (cur) cancel(); P.set(e.pointerId, { x: e.clientX, y: e.clientY, t }); begin(e, !!(e.buttons & 32)); return; }
    if (cur && cur.type === 'pen') return; /* a resting palm never draws */ P.set(e.pointerId, { x: e.clientX, y: e.clientY, t, x0: e.clientX, y0: e.clientY });
    if (t === 'mouse') { if (e.button === 0 && !space && hit(e.clientX, e.clientY)) begin(e); else nav = { m: e.button === 1 || e.shiftKey ? 'pan' : 'turn', id: e.pointerId }; return; }
    const n = touches().length; if (n === 1) { tap = { n: 1, at: performance.now(), far: 0 }; if (fingerDraws() && hit(e.clientX, e.clientY)) begin(e); else nav = { m: 'turn', id: e.pointerId }; }
    else { if (tap) tap.n = Math.max(tap.n, n); if (cur) { if (performance.now() - cur.at < 400 || cur.q.length + (cur.seg?.pts.length || 0) < 12) cancel(); else finish(); } nav = { m: 'two', last: two() }; } }
  function onMove(e) { if (!on) return; e.stopImmediatePropagation(); const p = P.get(e.pointerId); if (!p) { if (e.pointerType !== 'touch') ring(e); return; } if (e.pointerType !== 'touch') ring(e); const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY; if (tap && p.x0 != null) tap.far = Math.max(tap.far, Math.hypot(p.x - p.x0, p.y - p.y0));
    if (cur && cur.id === e.pointerId) { cur.lastXY = [e.clientX, e.clientY]; take(e); return; } if (!nav) return;
    if (nav.m === 'two') { const q = two(), l = nav.last; if (!q || !l) { nav.last = q; return; } if (tap && tap.far < 10) return; const f = l.d > 8 ? q.d / l.d : 1; turn(q.x - l.x, 0); slide(0, q.y - l.y); if (Math.abs(f - 1) > .001) zoom(f, q.x, q.y); nav.last = q; }
    else if (nav.id === e.pointerId) { if (nav.m === 'pan') { slide(dx, dy); invalidate(300); } else turn(dx, dy); } }
  function onUp(e) { if (!on) return; e.stopImmediatePropagation(); const had = P.delete(e.pointerId); if (cur && cur.id === e.pointerId) { if (e.type === 'pointercancel') cancel(); else finish(); } else if (nav && (nav.id === e.pointerId || nav.m === 'two')) nav = touches().length >= 2 ? { m: 'two', last: two() } : null;
    if (had && tap && e.pointerType === 'touch' && !touches().length) { const k = tap; tap = null; nav = null; if (k.n > 1 && e.type !== 'pointercancel' && performance.now() - k.at < 380 && k.far < 14) (k.n === 2 ? undo : k.n === 3 ? redo : () => { })(); } }
  const eat = e => { if (on) { e.stopImmediatePropagation(); e.preventDefault(); } };
  const wheel = e => { if (!on) return; e.stopImmediatePropagation(); e.preventDefault(); zoom(Math.exp(-clamp(e.deltaY, -120, 120) * .0022), e.clientX, e.clientY); };
  const el = R.domElement; el.addEventListener('pointerdown', onDown, true); el.addEventListener('pointermove', onMove, true); el.addEventListener('pointerup', onUp, true); el.addEventListener('pointercancel', onUp, true); el.addEventListener('dblclick', eat, true); el.addEventListener('wheel', wheel, { capture: true, passive: false }); el.addEventListener('pointerleave', () => { if (UI) UI.ring.hidden = true; });
  addEventListener('keydown', e => { if (!on) return; const tg = e.target; if (tg && /^(INPUT|TEXTAREA|SELECT)$/.test(tg.tagName) && tg.type !== 'range') { if (e.key === 'Escape') tg.blur(); e.stopImmediatePropagation(); return; } const k = e.key.toLowerCase(), c = e.ctrlKey || e.metaKey; let did = true;
    if (c && k === 'z') e.shiftKey ? redo() : undo(); else if (c && k === 'y') redo(); else if (c) did = false; else if (k === 'e') { erase = !erase; refresh(); } else if (k === 'b') { erase = false; refresh(); } else if (k === '[' || k === ']') { setSize(size() * (k === ']' ? 1.15 : 1 / 1.15)); } else if (k === ' ' && !(tg && tg.tagName === 'BUTTON')) space = true; else if (k === 'escape') { if (UI.pop) closePop(); else leave(); } else did = k === 'arrowleft' || k === 'arrowright' ? (tg && tg.closest && tg.closest('#sk') ? false : (turn(k === 'arrowleft' ? -14 : 14, 0), true)) : false; e.stopImmediatePropagation(); if (did) e.preventDefault(); }, true);
  addEventListener('keyup', e => { if (e.key === ' ') space = false; });

  // ---- The screen: a slim bar on top, two sliders on the side
  const IC = { brush: '<path d="M20 4c-5 2-9 6-11 10l2 2c4-2 8-6 10-11zM9 14c-3 0-4 2-4 4 0 1-1 2-2 2 3 1 8 1 8-4"/>', erase: '<path d="m4 15 9-10 7 6-8 9H8zM9 9.500l7 6M8 20h12"/>', layers: '<path d="m12 4 9 5-9 5-9-5zM3 14l9 5 9-5"/>', undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>', redo: '<path d="m15 14 5-5-5-5"/><path d="M20 9H10a6 6 0 0 0 0 12h3"/>', more: '<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>', done: '<path d="m5 12 5 5 9-10"/>', left: '<path d="M4 12a8 8 0 1 0 2.500-5.800M4 4v4h4"/>', right: '<path d="M20 12a8 8 0 1 1-2.500-5.800M20 4v4h-4"/>', front: '<path d="M4 20h16M6 20v-8h12v8M9 12V7h6v5"/>', top: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/>', eye: '<path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6S2 12 2 12z"/><circle cx="12" cy="12" r="2.500"/>', off: '<path d="M4 4l16 16M9 6.500A10 10 0 0 1 12 6c6 0 10 6 10 6a16 16 0 0 1-3 3.500M6 8a16 16 0 0 0-4 4s4 6 10 6a10 10 0 0 0 4-1"/>', up: '<path d="m6 15 6-6 6 6"/>', down: '<path d="m6 9 6 6 6-6"/>', del: '<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>', drop: '<path d="m13 6 5 5M15 4l5 5-3 2-4-4zM14 9l-8 8-2 3 3-2 8-8"/>' };
  const ic = k => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + IC[k] + '</svg>';
  const CSS = `html.sk,html.sk body{overflow:hidden;overscroll-behavior:none}html.sk #view{position:fixed!important;inset:0!important;width:auto!important;height:auto!important;min-height:0!important;z-index:9990;border-radius:0!important;margin:0!important}html.sk #view canvas{cursor:crosshair}html.sk #view>*:not(canvas){display:none!important}html.sk #toast{z-index:9999}html.sk main{z-index:9990!important;transform:none!important}html.sk body>*:not(.app):not(#sk):not(#toast):not(script):not(style){display:none!important}html.sk header,html.sk aside,html.sk main>*:not(#view){visibility:hidden!important}
#sk{position:fixed;inset:0;z-index:9995;pointer-events:none;font:12.5px/1.35 Inter,system-ui,sans-serif;color:var(--ink,#4b103d);-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}#sk *{box-sizing:border-box}#sk .p{pointer-events:auto;background:rgba(255,250,245,.95);border:1px solid var(--line,#eed3e3);border-radius:10px}
#sk .bar{position:absolute;top:calc(8px + env(safe-area-inset-top));left:8px;right:8px;display:flex;justify-content:space-between;gap:6px}#sk .grp{display:flex;gap:1px;padding:3px}
#sk button{font:inherit;color:inherit;border:0;background:none;cursor:pointer;border-radius:7px;touch-action:manipulation}#sk .t{min-width:44px;height:44px;padding:4px 5px 2px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;font-size:10.5px;line-height:1}#sk svg{width:19px;height:19px;display:block}#sk .t:hover{background:#fdeef6}#sk .t.on{background:var(--rose-soft,#fde3f0);color:var(--rose-ink,#9a1b5f)}#sk .t:disabled{opacity:.32;cursor:default}#sk .t.go{background:var(--rose,#c12c7e);color:#fff}#sk button:focus-visible,#sk input:focus-visible,#sk .sl:focus-visible{outline:2px solid var(--rose,#c12c7e);outline-offset:1px}#sk .sw{width:20px;height:20px;border-radius:6px;border:1px solid rgba(75,16,61,.28)}
#sk .side{position:absolute;left:8px;top:50%;transform:translateY(-46%);width:46px;padding:8px 0;display:flex;flex-direction:column;gap:9px;align-items:center}#sk.r .side{left:auto;right:8px}#sk .side small{font-size:10px;line-height:1}#sk .sl{position:relative;width:44px;height:min(25vh,190px);min-height:92px;touch-action:none;cursor:ns-resize;outline:0;border-radius:8px}#sk .sl i{position:absolute;left:18px;top:8px;bottom:8px;width:8px;border-radius:4px;background:#f3d9e6}#sk .sl b{position:absolute;left:9px;width:26px;height:14px;margin-top:-7px;border-radius:5px;background:#fff;border:1.500px solid var(--rose,#c12c7e)}
#sk .bub{position:absolute;left:62px;top:50%;width:104px;height:104px;transform:translateY(-50%);display:flex;align-items:center;justify-content:center;border-radius:12px;overflow:hidden}#sk.r .bub{left:auto;right:62px}#sk .bub span{position:absolute;bottom:5px;left:0;right:0;text-align:center;font-size:11px}#sk .bub em{display:block;border-radius:50%;flex:none;margin-bottom:12px}
#sk .views{position:absolute;bottom:calc(8px + env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);display:flex;gap:1px;padding:3px}#sk .hint{position:absolute;top:calc(68px + env(safe-area-inset-top));left:50%;transform:translateX(-50%);padding:6px 11px;max-width:calc(100vw - 24px);opacity:0;transition:opacity .16s;pointer-events:none!important;text-align:center}#sk .hint.on{opacity:1}
#sk .pop{position:absolute;top:calc(64px + env(safe-area-inset-top));right:8px;width:min(286px,calc(100vw - 16px));max-height:calc(100dvh - 140px);overflow:auto;padding:10px;box-shadow:0 8px 24px #4b103d1f}#sk .pop.l{right:auto;left:8px}#sk .pop h3{margin:0 0 7px;font:600 15px Fraunces,Georgia,serif}#sk .pop h4{margin:10px 0 5px;font-size:11.5px;font-weight:600;color:var(--muted,#79536e)}
#sk .br{display:flex;align-items:center;gap:10px;width:100%;padding:4px 8px;text-align:left;min-height:44px}#sk .br canvas{width:128px;height:36px;flex:none}#sk .br.on{background:var(--rose-soft,#fde3f0)}#sk .lr{border:1px solid transparent;border-radius:8px;padding:2px}#sk .lr.on{background:var(--rose-soft,#fde3f0);border-color:#f2bcd6}#sk .lrow{display:flex;align-items:center}#sk .lrow .nm{flex:1;min-width:0;text-align:left;padding:0 8px;min-height:40px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#sk .ib{width:40px;height:40px;display:grid;place-items:center}#sk .ib svg{width:17px;height:17px}#sk .ib:disabled{opacity:.3}#sk .ltools{display:flex;align-items:center;gap:2px;padding:0 6px 2px 8px}#sk input[type=range]{flex:1;min-width:0;accent-color:var(--rose,#c12c7e);height:30px;width:100%}
#sk .wide{width:100%;min-height:40px;border:1px solid var(--line,#eed3e3);background:#fff;margin-top:6px}#sk .sv{position:relative;height:150px;border-radius:8px;touch-action:none;cursor:crosshair;background:linear-gradient(to top,#000,transparent),linear-gradient(to right,#fff,transparent),var(--h)}#sk .sv i,#sk .hu i{position:absolute;width:18px;height:18px;margin:-9px;border-radius:50%;border:2.500px solid #fff;box-shadow:0 0 0 1px #4b103d88;pointer-events:none}#sk .hu{position:relative;height:22px;margin:10px 0 8px;border-radius:7px;touch-action:none;cursor:ew-resize;background:linear-gradient(to right,red,#ff0,lime,cyan,blue,#f0f,red)}#sk .hu i{top:11px}
#sk .cs{display:grid;grid-template-columns:repeat(8,1fr);gap:5px}#sk .cs button{height:29px;border-radius:7px;border:1px solid rgba(75,16,61,.2)}#sk .hexr{display:flex;gap:6px;align-items:center}#sk .hexr input{flex:1;min-width:0;height:38px;border:1px solid var(--line,#eed3e3);border-radius:8px;padding:0 9px;font:16px Inter,system-ui,sans-serif;color:inherit;background:#fff;-webkit-user-select:text;user-select:text}#sk .hexr button{height:38px;padding:0 10px;border:1px solid var(--line,#eed3e3);background:#fff;display:flex;gap:5px;align-items:center}
#sk .os{display:flex;flex-wrap:wrap;gap:4px}#sk .os button{min-width:38px;min-height:38px;padding:0 9px;border:1px solid var(--line,#eed3e3);background:#fff}#sk .os button.on{background:var(--rose-soft,#fde3f0);border-color:#e9a1c6;color:var(--rose-ink,#9a1b5f)}#sk .tips{margin:10px 0 0;padding:8px 0 0;border-top:1px solid var(--line,#eed3e3);color:var(--muted,#79536e)}#sk .tips b{color:var(--ink,#4b103d);font-weight:600}#sk .tips p{margin:0 0 4px}#sk .ring{position:fixed;border-radius:50%;border:1px solid #fff;box-shadow:0 0 0 1px #4b103daa;pointer-events:none;transform:translate(-50%,-50%)}#sk [hidden]{display:none!important}
@media(max-width:480px){#sk .t{min-width:38px;padding:4px 2px 2px;font-size:10px}#sk .bar{left:5px;right:5px;gap:4px}#sk .grp{padding:2px}#sk .sl{height:21vh}}@media(max-height:480px){#sk .sl{height:17vh;min-height:62px}#sk .side{gap:4px;padding:5px 0;transform:translateY(-36%)}#sk .views{left:auto;right:8px;transform:none}}`;
  const btn = (a, label, cls = '') => '<button type="button" class="t ' + cls + '" data-a="' + a + '">' + ic(a === 'color' ? 'brush' : a) + '<span>' + label + '</span></button>';
  function buildUI() {
    const st = document.createElement('style'); st.id = 'skCss'; st.textContent = CSS; document.head.appendChild(st); const r = document.createElement('div'); r.id = 'sk'; r.setAttribute('role', 'application'); r.setAttribute('aria-label', 'Sketch Mode');
    r.innerHTML = '<div class="bar"><div class="grp p">' + btn('done', 'Done', 'go') + btn('undo', 'Undo') + btn('redo', 'Redo') + btn('more', 'Options') + '</div><div class="grp p">' + btn('brush', 'Brush') + btn('erase', 'Eraser') + btn('layers', 'Layers') + '<button type="button" class="t" data-a="color"><span class="sw"></span><span>Color</span></button></div></div>'
      + '<div class="side p"><small>Size</small><div class="sl" data-s="size" tabindex="0" role="slider" aria-label="Brush size" aria-orientation="vertical" aria-valuemin="0" aria-valuemax="100"><i></i><b></b></div><div class="sl" data-s="op" tabindex="0" role="slider" aria-label="Opacity" aria-orientation="vertical" aria-valuemin="0" aria-valuemax="100"><i></i><b></b></div><small>Opacity</small></div><div class="bub p" hidden><em></em><span></span></div>'
      + '<div class="views p">' + btn('left', 'Turn') + btn('front', 'Front') + btn('top', 'Top') + btn('right', 'Turn') + '</div><div class="hint p" role="status"></div><div class="ring" hidden></div>';
    document.body.appendChild(r); UI = { r, pop: null, hint: r.querySelector('.hint'), ring: r.querySelector('.ring'), bub: r.querySelector('.bub') }; const q = r.querySelector('[data-a=left]'), w = r.querySelector('[data-a=right]'); q.setAttribute('aria-label', 'Turn left'); w.setAttribute('aria-label', 'Turn right');
    r.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a;
      if (a === 'done') leave(); else if (a === 'undo') undo(); else if (a === 'redo') redo(); else if (a === 'left' || a === 'right') turn(a === 'left' ? -46 : 46, 0); else if (a === 'front' || a === 'top') frame(a); else if (a === 'erase') { closePop(); erase = !erase; refresh(); } else if (a === 'brush' && erase) { erase = false; refresh(); openPop('brush'); } else if (UI.pop === a) closePop(); else openPop(a); });
    r.querySelectorAll('.sl').forEach(s => { let held = false; const go = e => { const b = s.getBoundingClientRect(), f = clamp(1 - (e.clientY - b.top - 8) / (b.height - 16), 0, 1); s.dataset.s === 'size' ? setSize(szOf(f), 1) : setOp(f, 1); }; s.addEventListener('pointerdown', e => { e.preventDefault(); held = true; s.setPointerCapture(e.pointerId); go(e); }); s.addEventListener('pointermove', e => { if (held) go(e); }); const up = () => { held = false; UI.bub.hidden = true; savePref(); }; s.addEventListener('pointerup', up); s.addEventListener('pointercancel', up);
      s.addEventListener('keydown', e => { const d = { ArrowUp: .05, ArrowRight: .05, ArrowDown: -.05, ArrowLeft: -.05 }[e.key]; if (!d) return; e.preventDefault(); e.stopPropagation(); s.dataset.s === 'size' ? setSize(szOf(clamp(fOf(size()) + d, 0, 1))) : setOp(opac() + d); }); });
    r.addEventListener('contextmenu', e => e.preventDefault());
  }
  const szOf = f => .02 * Math.pow(150, f), fOf = v => clamp(Math.log(v / .02) / Math.log(150), 0, 1); // 0.02" to 3"
  function setSize(v, b) { v = clamp(v, .02, 3); if (erase) pref.ez = v; else pref.sz[pref.b] = v; slid(); if (b) bubble(); else savePref(); }
  function setOp(v, b) { v = clamp(v, .03, 1); if (erase) pref.eo = v; else pref.op[pref.b] = v; slid(); if (b) bubble(1); else savePref(); }
  const pxIn = () => R.domElement.clientHeight / (2 * Math.tan(cam.fov * PI / 360) * Math.max(1, cam.position.distanceTo(ctl.target) - 3));
  function bubble(o) { const B = UI.bub, d = clamp(size() * pxIn(), 2, 160); B.hidden = false; const m = B.querySelector('em'); m.style.cssText = 'width:' + d + 'px;height:' + d + 'px;background:' + (erase ? '#fff;border:1px solid #79536e' : pref.c) + ';opacity:' + opac(); B.querySelector('span').textContent = o ? Math.round(opac() * 100) + '%' : size().toFixed(2) + '"'; }
  function slid() { for (const s of UI.r.querySelectorAll('.sl')) { const z = s.dataset.s === 'size', f = z ? fOf(size()) : opac(); s.querySelector('b').style.top = 'calc(8px + ' + (1 - f) + ' * (100% - 16px))'; s.setAttribute('aria-valuenow', Math.round(f * 100)); s.setAttribute('aria-valuetext', z ? size().toFixed(2) + ' inches' : Math.round(f * 100) + '%'); } }
  let hintT = 0; function hint(t) { if (!UI) return; UI.hint.textContent = t; UI.hint.classList.add('on'); clearTimeout(hintT); hintT = setTimeout(() => UI.hint.classList.remove('on'), t.length > 30 ? 3200 : 900); }
  function ring(e) { const z = UI.ring, d = size() * pxIn(); if (d < 7) { z.hidden = true; return; } z.hidden = false; z.style.cssText = 'left:' + e.clientX + 'px;top:' + e.clientY + 'px;width:' + d + 'px;height:' + d + 'px'; }
  function refresh() { if (!UI) return; const g = a => UI.r.querySelector('.bar [data-a=' + a + ']'); g('undo').disabled = !undoS.length; g('redo').disabled = !redoS.length; g('brush').classList.toggle('on', !erase); g('brush').setAttribute('aria-pressed', !erase); g('erase').classList.toggle('on', erase); g('erase').setAttribute('aria-pressed', erase); UI.r.querySelector('.sw').style.background = pref.c; UI.r.classList.toggle('r', !!pref.right); slid(); if (UI.pop === 'layers') openPop('layers'); }
  function closePop() { if (!UI || !UI.pop) return; UI.r.querySelector('.pop')?.remove(); UI.pop = null; for (const a of ['layers', 'color', 'more']) UI.r.querySelector('.bar [data-a=' + a + ']').classList.remove('on'); }
  function openPop(a) { const old = UI.pop === a ? UI.r.querySelector('.pop').scrollTop : 0; closePop(); UI.pop = a; const p = document.createElement('div'); p.className = 'pop p' + (a === 'more' ? ' l' : ''); UI.r.appendChild(p); if (a !== 'brush') UI.r.querySelector('.bar [data-a=' + a + ']').classList.add('on'); ({ brush: popBrush, layers: popLayers, color: popColor, more: popMore })[a](p); p.scrollTop = old; }
  function popBrush(p) { p.innerHTML = '<h3>Brushes</h3>'; for (const [k, b] of Object.entries(BRUSHES)) { const x = document.createElement('button'); x.type = 'button'; x.className = 'br' + (k === pref.b ? ' on' : ''); x.innerHTML = '<canvas width="256" height="72"></canvas><span>' + b.n + '</span>'; const c = x.querySelector('canvas'), pts = []; for (let i = 0; i <= 40; i++) { const t = i / 40; pts.push({ x: .07 + t * .86, y: .5 - Math.sin(t * 2 * PI) * .23, p: Math.sin(t * PI) }); } const t = mk(256, 72), st = { b: k, c: '#4b103d', w: { pencil: 9, pen: 9, round: 20, dry: 30, water: 30, air: 38 }[k], x: 1, y: 1 }, s = new Stamper(t.getContext('2d'), { W: 256, H: 72, ppi: 1, top: false }, st); s.w = st.w; pts.forEach(q => s.add(q)); s.end(); const g = c.getContext('2d'); g.globalAlpha = b.cap || 1; g.drawImage(t, 0, 0); x.onclick = () => { pref.b = k; erase = false; savePref(); refresh(); closePop(); }; p.appendChild(x); } }
  function changeLayers(fn, all) { remember(); const st = state(); fn(st); if (!all) { put(D, st); if (!D.skl) D.skl = st.l; lay = st.lay; for (const S of SF.values()) { drop(S); paint(D, S); } touch(); refresh(); } }
  function popLayers(p) { const Ls = layersOf(D); p.innerHTML = '<h3>Layers</h3>'; [...Ls].reverse().forEach(L => { const i = Ls.indexOf(L), n = D.tiers.reduce((m, t) => m + ['s', 't'].reduce((q, k) => q + listOf(t, k).filter(s => s.l === L.id).length, 0), 0), w = document.createElement('div'); w.className = 'lr' + (L.id === lay ? ' on' : '');
      w.innerHTML = '<div class="lrow"><button type="button" class="nm"></button><button type="button" class="ib" data-l="eye">' + ic(L.on ? 'eye' : 'off') + '</button></div>' + (L.id === lay ? '<div class="ltools"><input type="range" min="5" max="100" aria-label="Layer opacity"><button type="button" class="ib" data-l="up" aria-label="Move layer up">' + ic('up') + '</button><button type="button" class="ib" data-l="down" aria-label="Move layer down">' + ic('down') + '</button><button type="button" class="ib" data-l="del" aria-label="Delete layer">' + ic('del') + '</button></div>' : '');
      const nm = w.querySelector('.nm'); nm.textContent = L.n + (n ? '' : ' (Empty)'); nm.setAttribute('aria-pressed', L.id === lay); nm.onclick = () => { if (lay === L.id) return; lay = L.id; openPop('layers'); }; const at = s => w.querySelector('[data-l=' + s + ']'); at('eye').setAttribute('aria-label', L.on ? 'Hide layer' : 'Show layer'); at('eye').onclick = () => changeLayers(s => { s.l[i].on = !s.l[i].on; });
      if (L.id === lay) { const r = w.querySelector('input'); r.value = Math.round((L.o ?? 1) * 100); r.onchange = () => changeLayers(s => { s.l[i].o = r.value / 100; }); at('up').disabled = i === Ls.length - 1; at('down').disabled = !i; const mv = d => () => changeLayers(s => { const [x] = s.l.splice(i, 1); s.l.splice(i + d, 0, x); }); at('up').onclick = mv(1); at('down').onclick = mv(-1);
        at('del').onclick = () => { changeLayers(s => { s.t.forEach(t => { t.s = t.s.filter(x => x.l !== L.id); t.t = t.t.filter(x => x.l !== L.id); }); s.l.splice(i, 1); if (!s.l.length) s.l = DEF_LAYERS(); s.lay = s.l[Math.max(0, i - 1)].id; }); hint('Layer deleted. Undo brings it back.'); }; } p.appendChild(w); });
    if (Ls.length < 6) { const b = document.createElement('button'); b.type = 'button'; b.className = 'wide'; b.textContent = 'Add Layer'; b.onclick = () => changeLayers(s => { const id = Math.random().toString(36).slice(2, 6); let k = 1; while (s.l.some(l => l.n === 'Layer ' + k)) k++; s.l.splice(s.l.findIndex(l => l.id === lay) + 1, 0, { id, n: 'Layer ' + k, on: true, o: 1 }); s.lay = id; }); p.appendChild(b); } }
  const toHsv = c => { const n = parseInt(c.slice(1), 16), r = (n >> 16) / 255, g = (n >> 8 & 255) / 255, b = (n & 255) / 255, m = Math.max(r, g, b), d = m - Math.min(r, g, b); let h = 0; if (d) h = m === r ? ((g - b) / d + 6) % 6 : m === g ? (b - r) / d + 2 : (r - g) / d + 4; return [h / 6, m ? d / m : 0, m]; };
  const toHex = (h, s, v) => '#' + [5, 3, 1].map(n => { const k = (n + h * 6) % 6; return Math.round((v - v * s * Math.max(0, Math.min(k, 4 - k, 1))) * 255).toString(16).padStart(2, '0'); }).join('');
  function popColor(p) { let [h, s, v] = toHsv(pref.c); const cakeC = [...new Set(D.tiers.flatMap(t => [t.color, t.topColor, t.bottomColor, t.pipe, t.dripColor, t.ombreColor]).filter(c => /^#[0-9a-f]{6}$/i.test(c || '')).map(c => c.toLowerCase()))].slice(0, 8), PAL = ['#ffffff', '#fbf1e4', '#f7c9d6', '#e98aa9', '#c12c7e', '#b3122d', '#f28a3a', '#f2c230', '#cfe3c8', '#7fa878', '#2f6f5e', '#9fc0d6', '#3f6fb0', '#cbbfe0', '#7a4a8c', '#d4ae5a', '#b8742e', '#6b3f24', '#3b2216', '#1d1b1f', '#8a8f98', '#f6a6a1', '#8ed1c6', '#4b103d'];
    p.innerHTML = '<h3>Color</h3><div class="sv" aria-hidden="true"><i></i></div><div class="hu" aria-hidden="true"><i></i></div><div class="hexr"><span class="sw"></span><input aria-label="Color code" maxlength="7" spellcheck="false" autocomplete="off"><button type="button" class="pk">' + ic('drop') + 'Pick</button></div><div class="sets"></div>'; const sv = p.querySelector('.sv'), hu = p.querySelector('.hu'), hx = p.querySelector('input');
    const sync = () => { sv.style.setProperty('--h', toHex(h, 1, 1)); Object.assign(sv.firstChild.style, { left: s * 100 + '%', top: (1 - v) * 100 + '%' }); hu.firstChild.style.left = h * 100 + '%'; if (document.activeElement !== hx) hx.value = pref.c; p.querySelector('.sw').style.background = pref.c; UI.r.querySelector('.bar .sw').style.background = pref.c; }, set = () => { pref.c = toHex(h, s, v); if (erase) { erase = false; refresh(); } sync(); };
    const drag = (b, fn) => { let d = false; const g = e => { const r = b.getBoundingClientRect(); fn(clamp((e.clientX - r.left) / r.width, 0, 1), clamp((e.clientY - r.top) / r.height, 0, 1)); set(); }; b.onpointerdown = e => { e.preventDefault(); d = true; b.setPointerCapture(e.pointerId); g(e); }; b.onpointermove = e => { if (d) g(e); }; b.onpointerup = b.onpointercancel = () => { d = false; savePref(); }; }; drag(sv, (x, y) => { s = x; v = 1 - y; }); drag(hu, x => { h = Math.min(x, .9999); });
    const use = c => { pref.c = c.toLowerCase(); [h, s, v] = toHsv(pref.c); erase = false; savePref(); refresh(); sync(); }; hx.oninput = () => { const c = '#' + hx.value.replace(/[^0-9a-f]/gi, ''); if (c.length === 7) use(c); }; p.querySelector('.pk').onclick = () => { closePop(); picking = true; hint('Tap your sketch or the cake to pick up its color.'); };
    const box = p.querySelector('.sets'), row = (t, L) => { if (!L.length) return; const d = document.createElement('div'); d.innerHTML = '<h4>' + t + '</h4><div class="cs"></div>'; L.forEach(c => { const b = document.createElement('button'); b.type = 'button'; b.style.background = c; b.title = c; b.setAttribute('aria-label', 'Color ' + c); b.onclick = () => use(c); d.lastChild.appendChild(b); }); box.appendChild(d); }; row('On This Cake', cakeC); row('Recent', pref.rec); row('Frosting Shades', PAL); sync(); }
  function popMore(p) { p.innerHTML = '<h3>Options</h3><h4>Line Smoothing</h4><input type="range" min="0" max="95" aria-label="Line smoothing"><h4>Repeat Around the Cake</h4><div class="os" data-o="rep"></div><h4>Finger</h4><div class="os" data-o="finger"></div><h4>Sliders</h4><div class="os" data-o="right"></div><button type="button" class="wide">Clear This Layer</button><div class="tips"><p><b>Two fingers:</b> turn, slide and zoom</p><p><b>Tap two fingers:</b> undo</p><p><b>Tap three fingers:</b> redo</p><p><b>Hold at the end of a line:</b> makes it straight, or a clean oval</p><p><b>Mouse:</b> right-drag turns the cake, the wheel zooms</p></div>';
    const r = p.querySelector('input'); r.value = pref.smooth; r.oninput = () => { pref.smooth = +r.value; savePref(); }; const opts = (k, L) => { const b = p.querySelector('[data-o=' + k + ']'); L.forEach(([v, n]) => { const x = document.createElement('button'); x.type = 'button'; x.textContent = n; x.classList.toggle('on', pref[k] === v); x.setAttribute('aria-pressed', pref[k] === v); x.onclick = () => { pref[k] = v; savePref(); refresh(); openPop('more'); }; b.appendChild(x); }); }; opts('rep', [[1, 'Off'], [2, '2'], [4, '4'], [6, '6'], [8, '8'], [12, '12']]); opts('finger', [['auto', 'Auto'], ['on', 'Draws'], ['off', 'Turns Cake']]); opts('right', [[false, 'Left'], [true, 'Right']]);
    p.querySelector('.wide').onclick = () => { closePop(); changeLayers(s => { s.t.forEach(t => { t.s = t.s.filter(x => x.l !== lay); t.t = t.t.filter(x => x.l !== lay); }); }); hint('Layer cleared. Undo brings it back.'); }; }
  let picking = false; el.addEventListener('pointerdown', e => { if (!on || !picking) return; e.stopImmediatePropagation(); e.preventDefault(); picking = false; env.render(); const b = el.getBoundingClientRect(), c = mk(1, 1), x = c.getContext('2d'), h = hit(e.clientX, e.clientY); let d = null; if (h) { x.drawImage(h.S.comp, Math.floor(h.x * h.S.W), Math.floor(h.y * h.S.H), 1, 1, 0, 0, 1, 1); d = x.getImageData(0, 0, 1, 1).data; if (d[3] < 200) d = null; } if (!d) { x.clearRect(0, 0, 1, 1); x.drawImage(el, (e.clientX - b.left) / b.width * el.width, (e.clientY - b.top) / b.height * el.height, 1, 1, 0, 0, 1, 1); d = x.getImageData(0, 0, 1, 1).data; } pref.c = '#' + [d[0], d[1], d[2]].map(n => n.toString(16).padStart(2, '0')).join(''); erase = false; savePref(); refresh(); hint('Color picked'); }, true);
  // Runs before onDown, which was added first, so it must be moved ahead of it.
  el.removeEventListener('pointerdown', onDown, true); el.addEventListener('pointerdown', onDown, true);

  // Front and Top fill the space between the bars with the cake, on any screen.
  function frame(k) { const b = R.domElement.getBoundingClientRect(), box = new T.Box3(), w0 = cake.rotation.y; cake.rotation.y = 0; cake.updateMatrixWorld(true); for (const S of SF.values()) if (S.mesh) box.union(new T.Box3().setFromObject(S.mesh)); cake.rotation.y = w0; cake.updateMatrixWorld(true); if (box.isEmpty()) return env.goView(k);
    const c = box.getCenter(new T.Vector3()), z = box.getSize(new T.Vector3()), tan = Math.tan(cam.fov * PI / 360), tall = k === 'top' ? z.z : z.y, r = Math.max(z.x, z.z) / 2, d = Math.max(tall / 2 / tan / clamp((b.height - 150) / b.height, .4, .9), r / tan / cam.aspect / clamp((b.width - 130) / b.width, .5, .9)) + (k === 'top' ? z.y / 2 : r), el2 = k === 'top' ? 1.4 : .16;
    env.goView(k); env.aim(c, new T.Vector3(c.x, c.y + Math.sin(el2) * d, c.z + Math.cos(el2) * d)); }
  function enter() { if (on) return; D = env.design(); if (D.cakeType === 'number') { toast('Sketch works on tiered cakes. Number cakes are not ready for it yet.'); return; } env.before(); on = true; base = state(); const Ls = layersOf(D); lay = Ls[Ls.length - 1].id; undoS = []; redoS = []; erase = false; weigh(); if (!UI) buildUI(); UI.r.hidden = false; document.documentElement.classList.add('sk'); env.rebuild(); env.resize(); frame('front'); refresh(); let seen = 0; try { seen = localStorage.getItem('dcs-sketch-tip'); localStorage.setItem('dcs-sketch-tip', 1); } catch (e) { } if (!seen) hint('Draw right on the cake. Drag beside it to turn it.'); }
  function leave() { if (!on) return; if (cur) finish(); clearTimeout(saveT); closePop(); const now = state(), changed = JSON.stringify(now) !== JSON.stringify({ ...base, lay: now.lay }); on = false; P.clear(); nav = tap = null; picking = false; document.documentElement.classList.remove('sk'); UI.r.hidden = true; for (const S of SF.values()) { drop(S); S.pick?.geometry.dispose(); S.pick = null; } TMP = SCR = null; const X = D; D = null; put(X, base); if (changed) env.commit(d => put(d, now)); else env.rebuild(); env.after(); if (changed) toast('Sketch added to your cake. Undo takes it off.'); }
  return { attach, enter, leave, get on() { return on; }, has: hasSketch };
}
