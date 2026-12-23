// The quote and invoice PDF on emails (shop-notify and shop-send-email both use this one file, through attach.ts).
// Six styles the artist picks in Settings, each in the artist's own color:
// drip (Icing Drip), side (Frosted Side), cake (Big Cake), box (Cake Box), trim (Little Scallop), biz (Business).
import { LineCapStyle, PDFDocument, rgb } from "npm:pdf-lib@1.17.1";
import fontkit from "npm:@pdf-lib/fontkit@1.1.1";
import "../../../assets/dcb-cake-draw.js"; // the cut-open cake, the same drawing as the quote page
import { BODY, BOLD, DISP } from "./pdf-fonts.ts";
import type { Doc, DocItem } from "./attach.ts";

export const PDF_STYLES = ["drip", "side", "cake", "box", "trim", "biz"];
const unb64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
function b64(bytes: Uint8Array) {
  let s = "";
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s);
}
// The fonts hold Latin letters only; swap or drop anything else.
const latin = (s: unknown) => String(s ?? "")
  .replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[–—]/g, "-")
  .replace(/•/g, "-").replace(/…/g, "...").replace(/[^\x0A\x20-\x7E\xA0-\xFF]/g, "").trim();
const usd = (n: number) => (n < 0 ? "-" : "") + "$" + Math.abs(Math.round(n * 100) / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const day = (iso: string | undefined, o: Intl.DateTimeFormatOptions) => iso && /^\d{4}-\d\d-\d\d$/.test(iso) ? new Date(iso + "T12:00").toLocaleDateString("en-US", o) : "";
type C3 = [number, number, number];
const hex3 = (h: string): C3 => [1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16) / 255) as C3;
const lum = (c: C3) => { const f = (v: number) => v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; return .2126 * f(c[0]) + .7152 * f(c[1]) + .0722 * f(c[2]); };
const onWhite = (c: C3) => 1.05 / (lum(c) + .05);
const mix = (c: C3, t: number): C3 => c.map((v) => v + (1 - v) * t) as C3;
const K = (c: C3) => rgb(c[0], c[1], c[2]);

export async function docPdf(doc: Doc, accent = "#6d4bb5", logo: { type: string; b64: string } | null = null) {
  const pdf = await PDFDocument.create();
  pdf.registerFontkit(fontkit);
  const W = 612, H = 792, st = PDF_STYLES.includes(doc.layout || "") ? doc.layout! : "drip";
  pdf.setTitle(`${doc.title || "Invoice"}${doc.no ? " #" + doc.no : ""}`);
  const reg = await pdf.embedFont(unb64(BODY)), bold = await pdf.embedFont(unb64(BOLD)), disp = await pdf.embedFont(unb64(DISP));

  // Colors. #c12c7e means the artist never picked one, and shows violet. Words on the color are white, or dark when the color is pale;
  // words in the color on white are darkened until they read easily.
  const a3 = hex3(/^#[0-9a-f]{6}$/i.test(accent) && accent.toLowerCase() !== "#c12c7e" ? accent : "#6d4bb5"), ink3 = hex3("#221d29");
  let t3 = a3; while (onWhite(t3) < 5.6) t3 = t3.map((v) => v * .94) as C3;
  const acc = K(a3), accT = K(t3), ink = K(ink3), muted = K(hex3("#5b5564")), white = rgb(1, 1, 1), line = K(mix(a3, .72));
  const light = onWhite(a3) < 4.5, on = light ? ink : white;

  const M = ({ side: 262, box: 66 } as Record<string, number>)[st] ?? 42, R = ({ side: 574, box: 546 } as Record<string, number>)[st] ?? 570, inner = R - M;
  const BOT = st === "box" ? 64 : 42, TOP = st === "box" ? H - 84 : H - 58;
  let page: any, y = 0, sideLeft = false; // sideLeft: How to Pay was too long for the side panel

  // ---- small helpers
  const width = (t: string, f: any, s: number) => f.widthOfTextAtSize(latin(t), s);
  const fit = (t: string, f: any, s: number, w: number, min = 9) => Math.max(min, Math.min(s, s * w / Math.max(1, width(t, f, s))));
  const wrap = (t: string, f: any, s: number, w: number) => {
    const out: string[] = [];
    for (const para of latin(t).split(/\n/)) {
      let cur = "";
      for (let word of para.split(/\s+/).filter(Boolean)) {
        const next = cur ? cur + " " + word : word;
        if (f.widthOfTextAtSize(next, s) <= w) { cur = next; continue; }
        if (cur) out.push(cur);
        while (word.length > 1 && f.widthOfTextAtSize(word, s) > w) { // one very long word, like an email address
          let n = word.length - 1; while (n > 1 && f.widthOfTextAtSize(word.slice(0, n), s) > w) n--;
          const cut = word.lastIndexOf("-", n - 1) + 1; if (cut > 2) n = cut;
          out.push(word.slice(0, n)); word = word.slice(n);
        }
        cur = word;
      }
      out.push(cur);
    }
    return out;
  };
  // The bakery's name: one line if it stays big enough, or two lines, made smaller until every word fits.
  const nameIn = (t: string, f: any, s: number, min: number, w: number) => { let z = fit(t, f, s, w, min); while (z > 8 && wrap(t, f, z, w).length > 2) z -= .5; return { s: z, l: wrap(t, f, z, w) }; };
  type T = { f?: any; s?: number; c?: any; right?: boolean; mid?: boolean };
  const text = (t: string, x: number, yy: number, o: T = {}) => {
    const f = o.f || reg, s = o.s || 11.5, v = latin(t), w = f.widthOfTextAtSize(v, s);
    page.drawText(v, { x: o.right ? x - w : o.mid ? x - w / 2 : x, y: yy, size: s, font: f, color: o.c || ink });
  };
  const lines = (t: string, x: number, yy: number, w: number, o: T = {}, gap = 1.28) => { const s = o.s || 11.5; for (const l of wrap(t, o.f || reg, s, w)) { text(l, x, yy, o); yy -= s * gap; } return yy; };
  const path = (d: string, o: any) => page.drawSvgPath(d, { x: 0, y: H, ...o }); // y goes down from the top of the page
  const round = (x: number, top: number, w: number, h: number, r: number, color: any) => path(`M${x + r} ${H - top}h${w - 2 * r}q${r} 0 ${r} ${r}v${h - 2 * r}q0 ${r} ${-r} ${r}h${2 * r - w}q${-r} 0 ${-r} ${-r}v${2 * r - h}q0 ${-r} ${r} ${-r}Z`, { color });
  const rule = (yy: number, x0 = M, x1 = R, c: any = line, t = .9) => page.drawLine({ start: { x: x0, y: yy }, end: { x: x1, y: yy }, thickness: t, color: c });
  const newPage = () => { page = pdf.addPage([W, H]); y = TOP; paper(pdf.getPageCount() === 1); };
  const need = (h: number) => { if (y - h < BOT) newPage(); };

  // ---- the paper of each style; first = the page with the names on it
  const paper = (first: boolean) => {
    if (st === "drip") {
      if (!first) { page.drawRectangle({ x: 0, y: H - 18, width: W, height: 18, color: acc }); return; }
      const B = 98, D = [[0, 30, 23], [46, 26, 69], [88, 39, 33], [147, 22, 52], [188, 34, 17], [242, 28, 84], [288, 42, 27], [350, 24, 63], [392, 36, 21], [447, 27, 43], [492, 32, 92], [543, 22, 30], [584, 28, 56]].reverse();
      let p = `M0 0H${W}`;
      D.forEach(([x, w, l], i) => {
        const nx = D[i + 1];
        p += `V${B + l}C${x + w} ${B + l + w * .65} ${x} ${B + l + w * .65} ${x} ${B + l}`;
        if (nx) { const g = nx[0] + nx[1], m = x - g; p += `V${B + m * .55}C${x} ${B - m * .18} ${g} ${B - m * .18} ${g} ${B + m * .55}`; }
      });
      path(p + "V0Z", { color: acc });
      for (const [x, w, l] of D) if (l > 42) page.drawLine({ start: { x: x + w * .3, y: H - B - 9 }, end: { x: x + w * .3, y: H - B - l + 5 }, thickness: 3.6, color: white, opacity: light ? .6 : .38, lineCap: LineCapStyle.Round });
    } else if (st === "side") {
      const pc = first ? acc : K(mix(a3, light ? .5 : .78)); // later pages are paler, to save ink
      page.drawRectangle({ x: 0, y: 0, width: 198, height: H, color: pc });
      for (let k = -5; k < H + 8; k += 25.5) {
        path(`M196 ${k}c20 -4.5 30 6 28.5 15c-1.5 10 -15 13 -28.5 10.5z`, { color: pc });
        path(`M203 ${k + 7}c7.5 -2.2 13.5 .8 15 5.2`, { borderColor: white, borderWidth: 1.8, borderOpacity: light ? .7 : .45, borderLineCap: LineCapStyle.Round });
      }
    } else if (st === "box") {
      page.drawRectangle({ x: 0, y: 0, width: W, height: H, color: K(mix(a3, .84)) });
      for (let x = 0; x < W; x += 25.5) page.drawRectangle({ x, y: 0, width: 12.75, height: H, color: K(mix(a3, .6)) });
      const x0 = 38, y0 = 38, n = 26, m = 35, s = (W - 76) / n, v = (H - 76) / m, r = s / 2, q = v / 2;
      path(`M${x0} ${y0}` + `a${r} ${r} 0 0 1 ${s} 0`.repeat(n) + `a${q} ${q} 0 0 1 0 ${v}`.repeat(m) + `a${r} ${r} 0 0 1 ${-s} 0`.repeat(n) + `a${q} ${q} 0 0 1 0 ${-v}`.repeat(m) + "Z", { color: white });
    } else if (st === "trim") {
      const n = 34, s = W / n, h = first ? 24 : 12;
      path(`M0 0H${W}V${h}` + `a${s / 2} ${s / 2} 0 0 1 ${-s} 0`.repeat(n) + "Z", { color: acc });
      for (let i = 0; first && i < n; i++) page.drawCircle({ x: (i + .5) * s, y: H - h - 1, size: 1.7, color: white, opacity: light ? .9 : .75 });
    } else if (st === "biz") page.drawRectangle({ x: 0, y: H - 9, width: W, height: 9, color: acc });
    else if (!first) page.drawRectangle({ x: 0, y: H - 10, width: W, height: 10, color: acc }); // cake: its top is drawn with the cake below
  };

  // ---- the facts, said the same way in every style
  const title = doc.title || "Invoice", no = doc.no ? "#" + doc.no : "", contact = String(doc.contact || "").replace(/ · /g, ", ");
  const shp = /ship/i.test(doc.handoff || ""), dlv = /deliver/i.test(doc.handoff || ""), pick = /collect|pick/i.test(doc.handoff || "");
  const when = dlv ? "Delivery" : shp ? "Ships" : pick ? "Pickup" : "Event Date", where = dlv ? "Deliver To" : shp ? "Ship To" : "Pickup At";
  const date = day(doc.date, { weekday: "short", month: "short", day: "numeric", year: "numeric" }), time = doc.time || "", addr = doc.address || "";
  const paidUp = (doc.total || 0) > 0 && (doc.balance || 0) <= .005, balL = paidUp ? "Balance" : "Balance Due", balV = paidUp ? "Paid in Full" : usd(doc.balance || 0);
  const sums: [string, string, boolean?][] = [["Subtotal", usd(doc.sub || 0)]];
  if (doc.tax) sums.push(["Tax", usd(doc.tax)]);
  if (doc.fee) sums.push(["Delivery", usd(doc.fee)]);
  sums.push(["Total", usd(doc.total || 0), true]);
  if (doc.paid) sums.push(["Paid", "-" + usd(doc.paid)]);
  if (doc.deposit && (doc.depDue || !doc.paid)) sums.push([doc.depDue ? "Deposit Due Now" : "Deposit to Book", usd(doc.deposit), true]);

  let logoImg: any = null;
  if (logo) { try { logoImg = logo.type === "png" ? await pdf.embedPng(unb64(logo.b64)) : await pdf.embedJpg(unb64(logo.b64)); } catch { logoImg = null; } }
  // Draws the logo in a w by h space whose top left is (x, top), on a white plate when the paper is colored. Gives back the space it used.
  const putLogo = (x: number, top: number, w: number, h: number, plate = false) => {
    if (!logoImg) return { w: 0, h: 0 };
    const d = logoImg.scaleToFit(w, h);
    if (plate) round(x - 5, top + 5, d.width + 10, d.height + 10, 6, white);
    page.drawImage(logoImg, { x, y: top - d.height, width: d.width, height: d.height });
    return { w: d.width, h: d.height };
  };

  // Who it is for on the left, when and where on the right.
  const who = (x0: number, x1: number, f: any, s: number) => {
    const half = (x1 - x0) / 2, w = half - 14, rx = x0 + half + 6, y0 = y;
    text("For", x0, y, { c: muted });
    let l = lines(doc.customer || "", x0, y - s - 1, w, { f, s }, 1.15) - 1;
    for (const t of [doc.email, doc.phone]) if (t) l = lines(t, x0, l, w, { s: fit(t, reg, 11.5, w) });
    let r = y0;
    if (date || time) { text(when, rx, r, { c: muted }); r = lines([date, f === bold ? time : ""].filter(Boolean).join(" at ") || time, rx, r - s - 1, w, { f, s }, 1.15) - 1; if (date && time && f !== bold) r = lines(time, rx, r, w); }
    if (addr) { if (r < y0) r -= 5; text(where, rx, r, { c: muted }); r = lines(addr, rx, r - 15, w); }
    y = Math.min(l, r);
  };

  // The small cake comes as SVG words; each shape is drawn on the page as a path. (x, top) is its top left corner.
  const drawSvg = (svg: string, x: number, top: number, scale: number) => {
    const C = (v?: string) => v && /^#[0-9a-f]{3,6}$/i.test(v) ? K(hex3(v.length === 4 ? "#" + [1, 2, 3].map((i) => v[i] + v[i]).join("") : v)) : undefined;
    for (const m of svg.matchAll(/<(path|circle|ellipse|rect) ([^>]*?)\/?>/g)) {
      const a: Record<string, string> = Object.fromEntries([...m[2].matchAll(/([a-z-]+)="([^"]*)"/g)].map((q) => [q[1], q[2]])), n = (k: string) => +(a[k] || 0);
      const rx = n("rx") || n("r"), ry = n("ry") || n("r");
      const d = m[1] === "path" ? a.d : m[1] === "rect" ? `M${n("x")} ${n("y")}h${n("width")}v${n("height")}h${-n("width")}Z` : `M${n("cx") - rx} ${n("cy")}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0Z`;
      const fill = C(a.fill), stroke = C(a.stroke);
      if (fill || stroke) page.drawSvgPath(d, { x, y: top, scale, ...(fill ? { color: fill } : {}), ...(stroke ? { borderColor: stroke, borderWidth: +(a["stroke-width"] || 1) } : {}), ...(a.opacity ? { opacity: +a.opacity } : {}) });
    }
  };
  const planOf = (it: DocItem): any => { try { return it.tiers && it.tiers.length > 1 ? (globalThis as any).DCBCake.plan(it.name, it.tiers, it.looks) || null : null; } catch { return null; } };
  // A cut-open cake with its words beside it: each tier at its own height, or a plain list when there is more to say. max = the tallest it may be.
  const cakeBox = (c: any, w: number, scale: number, s: number, max = 270) => {
    const k = Math.min(scale, max / c.d.vh, w * .5 / c.d.vw), side = c.fits && c.h * k >= 20, sz = side ? Math.max(9.5, Math.min(s, c.h * k * .44)) : 10, tw = w - c.d.vw * k - 10;
    const say = side ? [] : c.rows.map((r: any) => ({ a: wrap(r.a, bold, sz, tw), r: r.r.flatMap((l: string) => wrap(l, reg, sz, tw)) }));
    const sayH = say.reduce((n: number, r: any) => n + (r.a.length + r.r.length) * 12.5 + 4, 0), h = Math.max(c.d.vh * k, sayH);
    return { h, draw: (x: number, top: number) => {
      const cx = x + c.d.vw * k + 10;
      drawSvg(c.d.svg, x, top - (h - c.d.vh * k) / 2, k);
      if (side) c.rows.forEach((r: any, i: number) => {
        const mid = top - (h - c.d.vh * k) / 2 - (c.d.y0 + (i + .5) * c.h + 1) * k, sub = r.r.join(", "), s2 = sz - 1;
        text(r.a, cx, mid + (sub ? 2 : -sz * .33), { f: bold, s: fit(r.a, bold, sz, tw) });
        if (sub) text(sub, cx, mid - s2 * .95, { s: fit(sub, reg, s2, tw, 8), c: muted });
      });
      else { let ty = top - (h - sayH) / 2 - 9; for (const r of say) { for (const l of r.a) { text(l, cx, ty, { f: bold, s: sz }); ty -= 12.5; } for (const l of r.r) { text(l, cx, ty, { s: sz, c: muted }); ty -= 12.5; } ty -= 4; } }
    } };
  };

  const plans = (doc.items || []).map(planOf);
  let hero = -1; // Big Cake draws this one at the top, so the list below only names it

  // The items, one under another, in the column x0 to x1. Gives each one's height first, so nothing splits across pages.
  const itemsOf = (x0: number, x1: number, scale: number) => (doc.items || []).map((it, i) => {
    const table = st === "biz", qx = x1 - 158, px = x1 - 80, qty = it.qty || 1, price = it.price || 0, amt = usd(price * qty);
    const nw = table ? qx - x0 - 44 : x1 - x0 - width(amt, bold, 13) - 14, name = wrap(it.name, bold, 13, nw), cake = plans[i];
    const sub = [...(cake ? [] : (it.lines || []).flatMap((l) => wrap(l, reg, 11, nw))), ...(!table && qty !== 1 ? [`${qty} at ${usd(price)} each`] : [])];
    const box = cake && i !== hero ? cakeBox(cake, x1 - x0, scale, 12.5) : null, h = name.length * 15.5 + sub.length * 14 + (box ? box.h + 14 : 0) + 13;
    return { h, draw: () => {
      const top = y;
      for (const l of name) { text(l, x0, y, { f: bold, s: 13 }); y -= 15.5; }
      for (const l of sub) { text(l, x0, y, { s: 11, c: muted }); y -= 14; }
      if (table) { text(String(qty), qx, top, { right: true }); text(usd(price), px, top, { right: true }); }
      text(amt, table ? x1 - 8 : x1, top, { f: bold, s: table ? 11.5 : 13, right: true });
      if (box) { box.draw(x0, y + 4); y -= box.h + 14; }
      y -= 13;
      if (table) { rule(y + 8, M, R); y -= 9; }
    } };
  });
  // The sums; the balance is said by each style in its own way.
  const sumsAt = (x0: number, x1: number, yy: number) => { for (const [k, v, strong] of sums) { text(k, x0, yy, { f: strong ? bold : reg, c: strong ? ink : muted }); text(v, x1, yy, { f: strong ? bold : reg, right: true }); yy -= 18; } return yy; };
  const balanceAt = (x0: number, x1: number, yy: number) => {
    if (st === "drip") { round(x0, yy + 6, x1 - x0, 60, 10, acc); text(balL, x0 + 14, yy - 13, { c: on }); text(balV, x0 + 14, yy - 40, { f: disp, s: fit(balV, disp, 26, x1 - x0 - 28), c: on }); return yy - 70; }
    const s = fit(balV, disp, 24, x1 - x0 - width(balL, bold, 12) - 10); text(balL, x0, yy - 12, { f: bold, s: 12 }); text(balV, x1, yy - 12, { f: disp, s, c: accT, right: true }); return yy - 30;
  };
  // Items beside the sums when they all fit on this page; otherwise items first, sums after.
  const body = (scale: number, own: boolean, two: boolean) => {
    const sw = 186, sumH = sums.length * 18 + (own ? 74 : 6), left = itemsOf(M, R - sw - 34, scale), lh = left.reduce((n, i) => n + i.h, 0);
    if (two && y - Math.max(lh, sumH) >= BOT) {
      const y0 = y; for (const i of left) i.draw();
      let s = sumsAt(R - sw, R, y0); if (own) s = balanceAt(R - sw, R, s - 6);
      y = Math.min(y, s);
    } else {
      for (const i of itemsOf(st === "biz" ? M + 8 : M, R, scale)) { need(i.h); i.draw(); }
      need(sumH + 8); if (st !== "biz") { rule(y + 4); y -= 14; } y = sumsAt(R - (st === "biz" ? sw + 8 : sw), R - (st === "biz" ? 8 : 0), y); if (own) y = balanceAt(R - sw, R, y - 6);
    }
    y -= 16;
  };

  // ---- page one
  newPage();
  if (st === "drip") {
    const tS = fit(title, disp, 20, 170), tw = Math.max(width(title, disp, tS), width(no, reg, 11.5));
    const g = putLogo(M + 5, H - 21, 74, 50, true), lx = M + (g.w ? g.w + 22 : 0), nw = R - lx - tw - 24, biz = doc.biz || "", { s: nS, l: two } = nameIn(biz, disp, 27, 18, nw);
    const cS = fit(contact, reg, 11.5, nw, 9);
    // sprinkles, kept away from the words
    const words = lx + Math.max(...two.map((l) => width(l, disp, nS)), width(contact, reg, cS)) + 12;
    for (const [x, d, r, c] of [[430, 14, 20, "#ffd45c"], [358, 54, -35, "#ffb9d6"], [390, 21, 60, "#9fe0dc"], [417, 75, 10, "#ffffff"], [301, 72, -60, "#9fe0dc"], [442, 38, -20, "#ffb9d6"], [252, 16, 45, "#ffffff"], [225, 88, -15, "#ffd45c"], [22, 88, 30, "#ffb9d6"], [592, 91, -40, "#ffd45c"], [480, 86, 55, "#9fe0dc"], [525, 14, -10, "#ffd45c"], [157, 13, -30, "#9fe0dc"], [590, 42, 70, "#ffffff"], [18, 20, 70, "#ffd45c"], [330, 32, 15, "#ffd45c"], [90, 90, -20, "#ffffff"]] as [number, number, number, string][]) {
      if (d > 17 && d < 84 && x > 34 && (x < words || x > R - tw - 14) && x < R + 8) continue;
      const c3 = hex3(c); if (Math.hypot(...c3.map((v, i) => v - a3[i])) < .33) continue;
      const q = r * Math.PI / 180, dx = 4.4 * Math.cos(q), dy = 4.4 * Math.sin(q); page.drawLine({ start: { x: x - dx, y: H - d - dy }, end: { x: x + dx, y: H - d + dy }, thickness: 3.8, color: K(c3), lineCap: LineCapStyle.Round });
    }
    let ny = H - (two.length > 1 ? 38 : 55); for (const l of two) { text(l, lx, ny, { f: disp, s: nS, c: on }); ny -= nS * 1.1; }
    text(contact, lx, H - 73, { s: cS, c: on }); text(title, R, H - 55, { f: disp, s: tS, c: on, right: true }); text(no, R, H - 73, { c: on, right: true });
    y = H - 222; who(M, R, disp, 18); y -= 24; body(1.2, true, true);
  } else if (st === "side") {
    const pw = 158, px = 27; let py = H - 40;
    const g = putLogo(px + 5, py - 4, 110, 62, true); if (g.h) py -= g.h + 22;
    let nS = 32; const biz = doc.biz || ""; while (nS > 17 && (wrap(biz, disp, nS, pw).length > 4 || biz.split(/\s+/).some((w) => width(w, disp, nS) > pw))) nS--;
    py = lines(biz, px, py - nS, pw, { f: disp, s: nS, c: on }, 1.12) - 14;
    const say = (l: string, v: string, f: any, s: number) => { if (!v) return; text(l, px, py, { c: on }); py = lines(v, px, py - s - 2, pw, { f, s, c: on }, 1.18); };
    if (doc.date) { const big = day(doc.date, { month: "short", day: "numeric", year: "numeric" }); say(when, big, disp, fit(big, disp, 30, pw)); py = lines([day(doc.date, { weekday: "long" }), time].filter(Boolean).join(", "), px, py + 4, pw, { c: on }); } else say(when, time, bold, 13);
    py -= 9; say(where, addr, bold, 12); py -= 24;
    say(balL, balV, disp, fit(balV, disp, 31, pw)); py -= 12;
    const ct = String(doc.contact || "").split(" · ").filter(Boolean).flatMap((c) => wrap(c, reg, 10.5, pw)), pay = paidUp ? "" : latin(doc.payNote);
    if (pay && wrap(pay, bold, 11, pw).length * 13 + 30 < py - (52 + ct.length * 14)) say("How to Pay", pay, bold, 11); else if (pay) sideLeft = true;
    ct.forEach((l, i) => text(l, px, 40 + (ct.length - 1 - i) * 14, { s: 10.5, c: on }));
    const tS = fit(title, disp, 22, 120); text(title, R, H - 57, { f: disp, s: tS, c: accT, right: true }); text(no, R, H - 74, { c: muted, right: true });
    const w = inner - Math.max(width(title, disp, tS), 60) - 16; text("For", M, H - 40, { c: muted }); y = lines(doc.customer || "", M, H - 62, w, { f: disp, s: 21 }, 1.12);
    for (const t of [doc.email, doc.phone]) if (t) y = lines(t, M, y + 2, w, { s: fit(t, reg, 11.5, w) });
    y -= 28; body(1.65, false, false);
  } else if (st === "cake") {
    hero = plans.findIndex(Boolean);
    const box = hero >= 0 ? cakeBox(plans[hero], 400, 2.12, 16.5, 232) : null, rowsH = wrap(addr, reg, 13, inner - 60).length * 17;
    const nS = fit(doc.customer || "", disp, 44, inner, 24), who2 = [doc.email, doc.phone].filter(Boolean).join(", ");
    const top = 98 + nS + 12 + 17 + rowsH + (who2 ? 17 : 0), h = top + (box ? box.h + 14 : 8);
    page.drawRectangle({ x: 0, y: H - h, width: W, height: h, color: K(mix(a3, light ? .68 : .87)) }); page.drawRectangle({ x: 0, y: H - h - 10, width: W, height: 10, color: acc });
    const g = putLogo(M, H - 30, 70, 38), lx = M + (g.w ? g.w + 12 : 0), room = R - lx - 130; text(doc.biz || "", lx, H - 48, { f: bold, s: fit(doc.biz || "", bold, 14.5, room) }); text(contact, lx, H - 64, { s: fit(contact, reg, 11.5, room) });
    text(title, R, H - 48, { f: bold, s: fit(title, bold, 14.5, 120), right: true }); text(no, R, H - 64, { right: true });
    y = H - 88 - nS; text(doc.customer || "", M, y, { f: disp, s: nS, c: accT }); y -= 23;
    if (date || time) { text(`${when}${date ? (shp || pick || dlv ? " on " : " ") + date : ""}${time ? " at " + time : ""}`, M, y, { s: 13 }); y -= 17; }
    if (addr) y = lines(where === "Pickup At" ? "Pickup at " + addr : addr, M, y, inner - 60, { s: 13 }, 1.3); if (who2) text(who2, M, y, { s: fit(who2, reg, 11.5, inner), c: muted });
    if (box) box.draw(M + 46, H - h + 5 + box.h);
    y = H - h - 42; body(1.1, true, true);
  } else if (st === "box") {
    const cx = 493, cy = H - 128, r = 60, n = 26; // the seal
    for (let i = 0; i < n; i++) page.drawCircle({ x: cx + r * Math.cos(i / n * 2 * Math.PI), y: cy + r * Math.sin(i / n * 2 * Math.PI), size: r * Math.PI / n * 1.05, color: acc });
    page.drawCircle({ x: cx, y: cy, size: r, color: acc });
    for (let i = 0; i < 64; i++) page.drawCircle({ x: cx + 55 * Math.cos(i / 32 * Math.PI), y: cy + 55 * Math.sin(i / 32 * Math.PI), size: .75, color: on });
    text(balL, cx, cy + 15, { c: on, mid: true }); text(balV, cx, cy - 13, { f: disp, s: fit(balV, disp, 26, 96), c: on, mid: true });
    let py = H - 70; const g = putLogo(M, py, 120, 48); if (g.h) py -= g.h + 4;
    const nw = 338; let nS = fit(doc.biz || "", disp, 31, nw, 22); py = lines(doc.biz || "", M, py - nS, nw, { f: disp, s: nS, c: accT }, 1.1);
    text(contact, M, py + 4, { s: fit(contact, reg, 11.5, nw) }); text([title, no].filter(Boolean).join(" "), M, py - 12, { f: bold });
    y = Math.min(py - 52, H - 218); who(M, R, bold, 13.5); y -= 24; body(1.15, false, true);
  } else {
    const table = st === "biz", tS = table ? fit(title, bold, 27, 190) : fit(title, disp, 21, 170), tw = width(title, table ? bold : disp, tS), g = putLogo(M, H - 44, 92, 52), lx = M + (g.w ? g.w + 14 : 0), nw = R - lx - tw - 24;
    const f = table ? bold : disp, { s: nS, l: two } = nameIn(doc.biz || "", f, table ? 20 : 29, table ? 14 : 18, nw);
    y = H - (two.length > 1 ? 60 : 72); for (const l of two) { text(l, lx, y, { f, s: nS, c: table ? ink : accT }); y -= nS * 1.1; }
    text(contact, lx, H - 90, { s: fit(contact, reg, 11.5, nw) }); text(title, R, H - 72, { f, s: tS, c: table ? accT : ink, right: true }); text(no, R, H - 90, { c: muted, right: true });
    if (table) {
      const cells: [string, string][] = [["Number", no], [when, day(doc.date, { month: "short", day: "numeric", year: "numeric" })], ["Total", usd(doc.total || 0)], [balL, balV]].filter((c) => c[1]) as [string, string][], cw = inner / cells.length;
      page.drawRectangle({ x: M, y: H - 162, width: inner, height: 48, color: acc });
      cells.forEach(([k, v], i) => { text(k, M + 14 + i * cw, H - 132, { s: 11, c: on }); text(v, M + 14 + i * cw, H - 150, { f: bold, s: fit(v, bold, 15, cw - 20), c: on }); });
      y = H - 188; who(M, R, bold, 13); y -= 22;
      page.drawRectangle({ x: M, y: y - 8, width: inner, height: 24, color: K(mix(a3, light ? .6 : .85)) });
      for (const [k, x, r] of [["Item", M + 8, false], ["Qty", R - 158, true], ["Price", R - 80, true], ["Amount", R - 8, true]] as [string, number, boolean][]) text(k, x, y, { f: bold, s: 11, right: r });
      y -= 28; body(1, false, false);
    } else { rule(H - 106); y = H - 130; who(M, R, disp, 17); y -= 14; rule(y + 4); y -= 22; body(1.2, true, true); }
  }

  // ---- how to pay, notes, photos and terms, the same in every style
  const block = (label: string, t: string, o: T = {}) => {
    if (!latin(t)) return;
    const s = o.s || 11.5, ls = wrap(t, reg, s, inner); need(16 + Math.min(ls.length, 3) * s * 1.3);
    text(label, M, y, { f: bold, s: 12.5, c: accT }); y -= 16;
    for (const l of ls) { need(s); text(l, M, y, { s, c: o.c }); y -= s * 1.3; }
    y -= 11;
  };
  if (!paidUp && (st !== "side" || sideLeft)) block("How to Pay", doc.payNote || "");
  block("Inquiry Notes", doc.notes || "");
  const thanks = latin(doc.footer);
  if (thanks && thanks.length <= 110 && st !== "biz") { const ls = wrap(thanks, disp, 16, inner); need(ls.length * 20 + 6); y -= 3; for (const l of ls) { text(l, M, y, { f: disp, s: 16, c: accT }); y -= 20; } y -= 8; } else block("Note", thanks);

  const imgs: any[] = [];
  for (const p of doc.photos || []) { try { imgs.push(await pdf.embedJpg(unb64(p))); } catch { /* skip */ } }
  if (imgs.length) {
    const cw = (inner - 12) / 2, ch = 150;
    need(ch + 30); text(doc.ai ? "Cake Pictures" : "Inspiration", M, y, { f: bold, s: 12.5, c: accT }); y -= 12;
    for (let k = 0; k < imgs.length; k += 2) {
      need(ch + 10);
      for (let j = 0; j < 2 && k + j < imgs.length; j++) { const d = imgs[k + j].scaleToFit(cw, ch); page.drawImage(imgs[k + j], { x: M + j * (cw + 12), y: y - d.height, width: d.width, height: d.height }); }
      y -= ch + 10;
    }
    y -= 10;
  }
  for (const t of doc.terms || []) block(t.t || "Terms", t.b, { s: 10.5, c: muted });
  return b64(await pdf.save());
}
