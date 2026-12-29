// The quote and invoice pages, drawn once and used twice: doc-pdf.ts turns them into the PDF on emails, and doc-view.ts turns them into the preview
// and print in Orders (built into assets/dcb-docview.js by tools/build-docview.mjs; run it after any change here).
// Six styles the artist picks in Branding, each in the artist's own color:
// drip (Icing Drip), trim (Little Scallop), biz (Business), side (Frosted Side), cake (Big Cake), box (Cake Box), lux (Luxury Editorial).
// Rules for every style (owner, Dec 23): white paper behind the cake; the amount due now is the biggest number on the page (a deposit when one is due)
// with How to Pay beside it on page one; the allergy alert is a red box on page one. doc.ink (Save Ink) turns solid color into outlines.
// y goes down from the top of the page, in points (a Letter page is 612 by 792).
import "../../../assets/dcb-qr.js"; // codes to scan for Venmo and Cash App
import "../../../assets/dcb-cake-draw.js"; // the cut-open cake, the same drawing as the quote page

export const PDF_STYLES = ["drip", "side", "cake", "box", "trim", "biz", "lux"];
export type Face = "reg" | "bold" | "disp";
export type Pic = { w: number; h: number; ref: any };
// What draws: PDF or screen. Colors are #rrggbb. path() draws an SVG path moved to (x, y) and made k times bigger.
export type Pen = {
  width(f: Face, t: string, s: number): number;
  page(): void;
  text(t: string, x: number, y: number, s: number, f: Face, c: string): void;
  path(d: string, o: { x?: number; y?: number; k?: number; fill?: string; stroke?: string; w?: number; op?: number; cap?: boolean }): void;
  image(p: Pic, x: number, y: number, w: number, h: number): void;
  load(type: string, b64: string): Promise<Pic | null>;
};

// ---------- What a quote or invoice says, cleaned the same way for emails and the screen
export type DocTier = { h: string; l: string[] };
export type DocItem = { name: string; lines?: string[]; tiers?: DocTier[]; looks?: Record<string, Record<string, string>>; qty?: number; price?: number };
export type Doc = {
  billTo?: string; po?: string;
  title?: string; no?: string; issued?: string; date?: string; time?: string; customer?: string; email?: string; phone?: string;
  handoff?: string; address?: string; items?: DocItem[]; sub?: number; tax?: number; fee?: number; total?: number; paid?: number;
  balance?: number; deposit?: number; depDue?: boolean; approved?: boolean; depPaid?: boolean; biz?: string; contact?: string; payNote?: string; venmo?: string; cashapp?: string; footer?: string;
  layout?: string; notes?: string; terms?: { t: string; b: string }[]; photos?: string[]; ai?: boolean; alAsk?: boolean; ink?: boolean; valid?: string;
};
const num = (v: unknown) => (Number.isFinite(+(v as number)) ? +(v as number) : 0);
// The artist's own looks for the cut-open cake: { c: { name: code }, f: { name: code } }. The drawing only knows its own color names, so a strange code is just skipped.
function looksIn(x: any): { looks?: Record<string, Record<string, string>> } {
  const out: Record<string, Record<string, string>> = {};
  for (const p of ["c", "f"]) if (x && typeof x[p] === "object" && x[p]) out[p] = Object.fromEntries(Object.entries(x[p]).slice(0, 12).filter(([, v]) => typeof v === "string").map(([k, v]) => [k.slice(0, 120), String(v).slice(0, 40)]));
  return Object.keys(out).length ? { looks: out } : {};
}
export function cleanDoc(d: any): Doc | null {
  if (!d || typeof d !== "object") return null;
  const s = (v: unknown, n: number) => String(v ?? "").slice(0, n);
  return {
    title: s(d.title, 30) || "Invoice", no: s(d.no, 20), issued: s(d.issued, 10), date: s(d.date, 10), time: s(d.time, 20),
    customer: s(d.customer, 120), email: s(d.email, 200), phone: s(d.phone, 40), handoff: s(d.handoff, 20), address: s(d.address, 300),
    items: Array.isArray(d.items) ? d.items.slice(0, 40).map((it: any) => ({ name: s(it?.name, 160) || "Item", lines: Array.isArray(it?.lines) ? it.lines.slice(0, 12).map((x: unknown) => s(x, 240)) : [], tiers: Array.isArray(it?.tiers) ? it.tiers.slice(0, 9).map((b: any) => ({ h: s(b?.h, 40), l: Array.isArray(b?.l) ? b.l.slice(0, 12).map((x: unknown) => s(x, 240)) : [] })) : [], ...looksIn(it?.looks), qty: num(it?.qty) || 1, price: num(it?.price) })) : [],
    sub: num(d.sub), tax: num(d.tax), fee: num(d.fee), total: num(d.total), paid: num(d.paid), balance: Math.max(0, num(d.balance)), deposit: Math.max(0, num(d.deposit)), depDue: d.depDue === true, approved: d.approved === true, depPaid: d.depPaid === true,
    biz: s(d.biz, 80), contact: s(d.contact, 200), payNote: s(d.payNote, 600), venmo: /^[A-Za-z0-9_-]{5,30}$/.test(d.venmo) ? d.venmo : "", cashapp: /^[A-Za-z0-9_-]{1,20}$/.test(d.cashapp) ? d.cashapp : "", footer: s(d.footer, 600),
    layout: PDF_STYLES.includes(d.layout) ? d.layout : "drip", notes: s(d.notes, 2000), billTo: s(d.billTo, 300), po: s(d.po, 60),
    terms: Array.isArray(d.terms) ? d.terms.slice(0, 12).map((x: any) => ({ t: s(x?.t, 80), b: s(x?.b, 20000) })).filter((x: any) => x.b) : [],
    photos: Array.isArray(d.photos) ? d.photos.filter((p: unknown) => typeof p === "string" && /^[A-Za-z0-9+/=]+$/.test(p) && p.length < 160000).slice(0, 4) : [], ai: d.ai === true, alAsk: d.alAsk === true, ink: d.ink === true, valid: s(d.valid, 10),
  };
}

// The fonts hold Latin letters only; swap or drop anything else. \xA0 keeps two words on one line.
const latin = (s: unknown) => String(s ?? "")
  .replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[–—]/g, "-")
  .replace(/•/g, "-").replace(/…/g, "...").replace(/\t/g, " ").replace(/[^\x0A\x20-\x7E\xA0-\xFF]/g, "").trim();
const glue = (s: string) => s.replace(/\b([A-Z]{2}) (\d{5})\b/g, "$1\xA0$2").replace(/ (fillings?)(?=$|\n|,)/gi, "\xA0$1");
const usd = (n: number) => (n < 0 ? "-" : "") + "$" + Math.abs(Math.round(n * 100) / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const day = (iso: string | undefined, o: Intl.DateTimeFormatOptions) => iso && /^\d{4}-\d\d-\d\d$/.test(iso) ? new Date(iso + "T12:00").toLocaleDateString("en-US", o) : "";
type C3 = [number, number, number];
const hex3 = (h: string): C3 => [1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16) / 255) as C3;
const lum = (c: C3) => { const f = (v: number) => v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; return .2126 * f(c[0]) + .7152 * f(c[1]) + .0722 * f(c[2]); };
const onWhite = (c: C3) => 1.05 / (lum(c) + .05);
const mix = (c: C3, t: number): C3 => c.map((v) => v + (1 - v) * t) as C3;
const K = (c: C3) => "#" + c.map((v) => Math.round(Math.min(1, Math.max(0, v)) * 255).toString(16).padStart(2, "0")).join("");
const n2 = (v: number) => +v.toFixed(2);
const box4 = (x: number, y: number, w: number, h: number) => `M${n2(x)} ${n2(y)}h${n2(w)}v${n2(h)}h${n2(-w)}Z`;
const round4 = (x: number, y: number, w: number, h: number, r: number) => `M${n2(x + r)} ${n2(y)}h${n2(w - 2 * r)}q${r} 0 ${r} ${r}v${n2(h - 2 * r)}q0 ${r} ${-r} ${r}h${n2(2 * r - w)}q${-r} 0 ${-r} ${-r}v${n2(2 * r - h)}q0 ${-r} ${r} ${-r}Z`;
const dot = (x: number, y: number, r: number) => `M${n2(x - r)} ${n2(y)}a${n2(r)} ${n2(r)} 0 1 0 ${n2(2 * r)} 0a${n2(r)} ${n2(r)} 0 1 0 ${n2(-2 * r)} 0Z`;

export async function drawDoc(pen: Pen, doc: Doc, accent = "#6d4bb5", logo: { type: string; b64: string } | null = null) {
  const W = 612, H = 792, st = PDF_STYLES.includes(doc.layout || "") ? doc.layout! : "drip", ink = doc.ink === true;

  // Colors. #c12c7e means the artist never picked one, and shows violet. Words on the color are white, or dark when the color is pale;
  // words in the color on white are darkened until they read easily.
  const a3 = hex3(/^#[0-9a-f]{6}$/i.test(accent) && accent.toLowerCase() !== "#c12c7e" ? accent : "#6d4bb5"), INK = "#221d29", muted = "#5b5564", white = "#ffffff", RED = "#b3261e";
  let t3 = a3; while (onWhite(t3) < 5.6) t3 = t3.map((v) => v * .94) as C3;
  const light = onWhite(a3) < 4.5, acc = K(a3), accT = K(t3), on = ink ? accT : light ? INK : white, on2 = ink ? INK : on, line = K(mix(a3, .62));
  // A solid shape in the artist's color, or only its outline with Save Ink.
  const solid = (d: string, o: { w?: number } = {}) => pen.path(d, ink ? { stroke: accT, w: o.w || .9 } : { fill: acc });

  let M = ({ side: 250, box: 54 } as Record<string, number>)[st] ?? 42, R = ({ side: 582, box: 558 } as Record<string, number>)[st] ?? 570;
  const BOT = st === "box" ? H - 50 : st === "biz" ? H - 30 : H - 40;
  let y = 0, pages = 0;

  // ---- small helpers
  const width = (t: string, f: Face, s: number) => pen.width(f, latin(t).replace(/\xA0/g, " "), s);
  const fit = (t: string, f: Face, s: number, w: number, min = 9) => Math.max(min, Math.min(s, s * w * .998 / Math.max(1, width(t, f, s))));
  const wrap = (t: string, f: Face, s: number, w: number) => {
    const out: string[] = [];
    for (const para of glue(latin(t)).split(/\n/)) {
      let cur = "";
      for (let word of para.split(/ +/).filter(Boolean)) {
        const next = cur ? cur + " " + word : word;
        if (width(next, f, s) <= w) { cur = next; continue; }
        if (cur) out.push(cur);
        while (word.length > 1 && width(word, f, s) > w) { // one very long word: an email address breaks before its @, a name at its hyphen
          const sp = word.indexOf("\xA0"); let n = word.length - 1; while (n > 1 && width(word.slice(0, n), f, s) > w) n--;
          const at = word.lastIndexOf("@", n), cut = sp > 0 && sp <= n ? sp : at > 2 ? at : word.lastIndexOf("-", n - 1) + 1; if (cut > 2) n = cut;
          out.push(word.slice(0, n)); word = word.slice(n).replace(/^\xA0/, "");
        }
        cur = word;
      }
      out.push(cur);
    }
    return out;
  };
  // The bakery's name: one line if it stays big enough, or two lines, made smaller until every word fits.
  const nameIn = (t: string, f: Face, s: number, min: number, w: number) => { let z = fit(t, f, s, w, min); while (z > 8 && wrap(t, f, z, w).length > 2) z -= .5; return { s: z, l: wrap(t, f, z, w) }; };
  type T = { f?: Face; s?: number; c?: string; right?: boolean; mid?: boolean };
  const text = (t: string, x: number, yy: number, o: T = {}) => {
    const f = o.f || "reg", s = o.s || 11.5, v = latin(t).replace(/\xA0/g, " "); if (!v) return;
    const w = o.right || o.mid ? pen.width(f, v, s) : 0;
    pen.text(v, o.right ? x - w : o.mid ? x - w / 2 : x, yy, s, f, o.c || INK);
  };
  const lines = (t: string, x: number, yy: number, w: number, o: T = {}, gap = 1.28) => { const s = o.s || 11.5; for (const l of wrap(t, o.f || "reg", s, w)) { text(l, x, yy, o); yy += s * gap; } return yy; };
  const rule = (yy: number, x0 = M, x1 = R, c = line, w = .9) => pen.path(`M${n2(x0)} ${n2(yy)}H${n2(x1)}`, { stroke: c, w });
  const newPage = () => { pen.page(); pages++; if (pages > 1 && st === "side") { M = 62; R = 570; } paper(pages === 1); y = st === "box" ? 74 : 58; };
  const need = (h: number) => { if (y + h > BOT) newPage(); };

  // ---- the paper of each style; first = the page with the names on it
  const paper = (first: boolean) => {
    if (st === "drip") {
      if (!first) { solid(box4(0, 0, W, 14)); return; }
      const B = 86, D = [[0, 30, 18], [46, 26, 52], [88, 39, 25], [147, 22, 40], [188, 34, 13], [242, 28, 64], [288, 42, 20], [350, 24, 48], [392, 36, 16], [447, 27, 33], [492, 32, 70], [543, 22, 23], [584, 28, 43]].reverse();
      let p = `M0 0H${W}`;
      D.forEach(([x, w, l], i) => {
        const nx = D[i + 1];
        p += `V${B + l}C${x + w} ${n2(B + l + w * .65)} ${x} ${n2(B + l + w * .65)} ${x} ${B + l}`;
        if (nx) { const g = nx[0] + nx[1], m = x - g; p += `V${n2(B + m * .55)}C${x} ${n2(B - m * .18)} ${g} ${n2(B - m * .18)} ${g} ${n2(B + m * .55)}`; }
      });
      solid(p + "V0Z", { w: 1.6 });
      if (!ink) for (const [x, w, l] of D) if (l > 32) pen.path(`M${n2(x + w * .3)} ${B + 9}V${B + l - 5}`, { stroke: white, w: 3.6, op: light ? .6 : .38, cap: true });
    } else if (st === "side") {
      // Page one has the panel; later pages only a slim frosted edge, to save ink.
      const x = first ? 196 : 18;
      if (ink) { pen.path(`M${x + 8} ${-8}` + "a12.75 12.75 0 0 1 0 25.5".repeat(32), { stroke: accT, w: 1.5 }); return; }
      let p = `M0 0H${x}`; for (let k = -5; k < H; k += 25.5) p += `L${x} ${n2(k)}c20 -4.5 30 6 28.5 15c-1.5 10 -15 13 -28.5 10.5`;
      solid(p + `V${H}H0Z`, { w: 1.5 });
      if (!ink) for (let k = -5; k < H; k += 25.5) pen.path(`M${x + 7} ${n2(k + 7)}c7.5 -2.2 13.5 .8 15 5.2`, { stroke: white, w: 1.8, op: light ? .7 : .45, cap: true });
    } else if (st === "box") {
      // A bakery box: slim candy stripes round the edge, and a white scalloped card.
      const e = 21, sw = W / 73; if (!ink) for (let x = 0; x < W; x += sw * 2) pen.path(box4(n2(x), 0, n2(sw), H), { fill: acc });
      const n = 32, m = 42, s = (W - 2 * e) / n, v = (H - 2 * e) / m, r = n2(s / 2), q = n2(v / 2), S = n2(s), V = n2(v);
      pen.path(`M${e} ${e}` + `a${r} ${r} 0 0 1 ${S} 0`.repeat(n) + `a${q} ${q} 0 0 1 0 ${V}`.repeat(m) + `a${r} ${r} 0 0 1 ${-S} 0`.repeat(n) + `a${q} ${q} 0 0 1 0 ${-V}`.repeat(m) + "Z", { fill: white, stroke: ink ? accT : acc, w: 1.2 });
    } else if (st === "trim") {
      const n = 34, s = W / n, h = first ? 24 : 12, r = n2(s / 2);
      solid(`M0 0H${W}V${h}` + `a${r} ${r} 0 0 1 ${-s} 0`.repeat(n) + "Z");
      if (first && !ink) for (let i = 0; i < n; i++) pen.path(dot((i + .5) * s, h + 1, 1.7), { fill: white, op: light ? .9 : .75 });
    } else if (st === "biz") solid(box4(0, 0, W, 9));
    else if (st === "lux") { if (!ink) pen.path(box4(0, 0, W, H), { fill: "#fbf8f2" }); rule(26, M, R, accT, .6); }
    else if (!first) solid(box4(0, 0, W, 10)); // Big Cake: its first page has the table the cake stands on
  };

  // ---- the facts, said the same way in every style
  const title = doc.title || "Invoice", no = doc.no ? "#" + doc.no : "", contact = String(doc.contact || "").replace(/ · /g, ", ");
  const shp = /ship/i.test(doc.handoff || ""), dlv = /deliver/i.test(doc.handoff || ""), pick = /collect|pick/i.test(doc.handoff || "");
  const when = dlv ? "Delivery" : shp ? "Ships" : pick ? "Pickup" : "Event Date", where = dlv ? "Deliver To" : shp ? "Ship To" : "Pickup At";
  const date = day(doc.date, { weekday: "short", month: "short", day: "numeric", year: "numeric" }), date1 = day(doc.date, { month: "short", day: "numeric", year: "numeric" }), time = doc.time || "", addr = doc.address || "";
  const bal = doc.balance || 0, dep = doc.deposit || 0, paidUp = (doc.total || 0) > 0 && bal <= .005;
  // What is due now. A deposit that is due is the big number; the full total stays right under it.
  const asks = !paidUp && dep > .004 && dep < bal - .004 && (!!doc.depDue || !doc.paid);
  // The words match totDraw in quote.html: until the customer says yes, the percent and an estimate; after that, what is left after the deposit.
  const est = !doc.depDue && !doc.approved, pc = Math.round(dep / (doc.total || 1) * 100), pct = est && !doc.paid && pc > 0 && pc < 100 && Math.abs(dep - (doc.total || 0) * pc / 100) < .01 ? ` (${pc}%)` : "";
  const due = paidUp ? { l: "Balance", v: "Paid in Full", n: "" } : asks ? { l: "Deposit Due Today", v: usd(dep), n: `of ${usd(doc.total || 0)} total` } : { l: "Balance Due", v: usd(bal), n: "" };
  // After a yes: a badge over How to Pay, the next step, and a heading that says what the money is for. Paid in Full already says it all.
  const badge = paidUp ? "" : doc.depPaid ? "Deposit Paid" : doc.approved ? "Approved" : "", next = !badge ? "" : doc.depPaid ? "Thank you! We got your deposit." : asks ? "Last step: pay your deposit to book your date." : "";
  const howTo = doc.depPaid ? "How to Pay the Balance" : badge && asks ? "How to Pay Your Deposit" : "How to Pay";
  const sums: [string, string, boolean?][] = [["Subtotal", usd(doc.sub || 0)]];
  if (doc.tax) sums.push(["Tax", usd(doc.tax)]);
  if (doc.fee) sums.push(["Delivery", usd(doc.fee)]);
  sums.push(["Total", usd(doc.total || 0), true]);
  if (doc.paid) sums.push(["Paid", "-" + usd(doc.paid)]);
  if (asks) sums.push(["Deposit Due Today" + pct, usd(dep), true], [est ? "Estimated Remaining Balance" : "Remaining Balance (After Deposit)", usd(bal - dep)]);
  else if (doc.paid) sums.push([due.l, due.v, true]);

  // The allergy line comes inside the notes; it gets its own box on page one.
  let notes = latin(doc.notes), allergy = "", sure = !doc.alAsk;
  notes = notes.replace(/^ALLERGY (& INTOLERANCE ALERT|NOTE): *(.+)$/m, (_, k, a) => { allergy = a; if (k === "NOTE" || /\b(contains?|has|have|with|may|traces?|please|ask|check|allerg\w*|if|only|not|but)\b/i.test(a)) sure = false; return ""; }).trim();
  // The box is the only place allergies are said: a note line like "Allergies: Peanuts, Egg" goes when it only repeats the box. A line that says anything more stays.
  if (allergy) {
    const words = (t: string) => t.toLowerCase().split(/[^a-z]+/).filter((w) => w && w !== "and").map((w) => w.replace(/s$/, "")), told = new Set(words(allergy));
    notes = notes.split("\n").filter((l) => { const m = /^\W*(?:food )?allerg(?:y|ies|ens?)(?: alert)?\s*:\s*(.+)$/i.exec(l); return !m || /[^a-z\s,.&;\/-]/i.test(m[1]) || !words(m[1]).every((w) => told.has(w)); }).join("\n").replace(/\n{3,}/g, "\n\n").trim();
  }
  let warned = false; // one box on a paper, never two
  const allergyBox = (x0 = M, x1 = R) => {
    if (!allergy || warned) return; warned = true;
    const w = x1 - x0 - 50, s = 13.5, ls = wrap(allergy, "bold", s, w), h = 46 + ls.length * 17;
    pen.path(round4(x0, y, x1 - x0, h, 7), { fill: white, stroke: RED, w: ink ? 1 : 1.8 });
    const cx = x0 + 22, cy = y + h / 2;
    pen.path(`M${n2(cx)} ${n2(cy - 11)}L${n2(cx + 12)} ${n2(cy + 9)}H${n2(cx - 12)}Z`, { fill: RED, stroke: RED, w: 2 });
    pen.path(`M${n2(cx)} ${n2(cy - 4)}V${n2(cy + 2)}`, { stroke: white, w: 2.2, cap: true }); pen.path(dot(cx, cy + 6, 1.3), { fill: white });
    text(sure ? "Allergy Note: Made Without" : "Allergy Note:", x0 + 42, y + 18, { f: "bold", s: 12.5, c: RED });
    ls.forEach((l, i) => text(l, x0 + 42, y + 35 + i * 17, { f: "bold", s }));
    text("Shared kitchen: cross-contact is possible.", x0 + 42, y + 35 + ls.length * 17, { s: 10.5 });
    y += h + 20;
  };
  // How to Pay in a space w wide and at most max tall. What can't fit even in small letters goes on further down, so nothing is ever lost.
  let payLeft = "";
  const payOf = (w: number, max = 150, s0 = 12.5, f: Face = "bold") => {
    const t = paidUp ? "" : latin(doc.payNote).replace(/\n\s*\n/g, "\n");
    // Codes to scan, side by side under the words. Their room comes out of the words' room first.
    const ways = paidUp ? [] : [doc.venmo ? ["Venmo", "https://venmo.com/u/" + doc.venmo, "@" + doc.venmo] : null, doc.cashapp ? ["Cash App", "https://cash.app/$" + doc.cashapp, "$" + doc.cashapp] : null].filter(Boolean) as string[][];
    const cell = ways.length ? Math.min(104, w / ways.length) : 0, qs = Math.min(60, cell - 8), long = ways.some((z) => width(z[2], "reg", 8) > cell - 4), qh = ways.length ? qs + (long ? 42 : 30) : 0; max -= qh; // a long name goes on two lines
    const codes = (x: number, top: number, c: string) => ways.forEach(([n, u, at], i) => {
      const M = (globalThis as any).DCBQR.matrix(u), k = qs / (M.length + 4), cx = x + i * cell; let d = "";
      M.forEach((r: boolean[], yy: number) => r.forEach((on, xx) => { if (on) d += `M${xx + 2} ${yy + 2}h1v1h-1z`; }));
      pen.path(round4(cx, top, qs, qs, 3), { fill: white }); pen.path(d, { x: cx, y: top, k, fill: INK });
      text(n, cx, top + qs + 11, { f: "bold", s: 9.5, c }); const half = Math.ceil(at.length / 2);
      (width(at, "reg", 8) > cell - 4 ? [at.slice(0, half), at.slice(half)] : [at]).forEach((part, j) => text(part, cx, top + qs + 22 + j * 12, { s: fit(part, "reg", 9.5, cell - 4, 6), c }));
    });
    if (!t && !badge && !ways.length) return { h: 0, draw: (_x: number, _y: number, _c?: string, _l?: string) => {} };
    const say = wrap(next, "reg", 12, w), top0 = badge ? 28 + say.length * 15.5 + (t ? 6 : 0) : 0; max = Math.max(48, max - top0);
    const mark = (x: number, top: number, c: string, label: string) => {
      if (!badge) return; const bw = width(badge, "bold", 12.5) + 34;
      pen.path(round4(x, top, bw, 21, 4), { ...(ink || label !== accT ? {} : { fill: K(mix(a3, .88)) }), stroke: label, w: 1 });
      pen.path(`M${n2(x + 9)} ${n2(top + 11)}l3.6 3.8l7 -8.4`, { stroke: label, w: 2, cap: true }); text(badge, x + 25, top + 15, { f: "bold", s: 12.5, c: label });
      say.forEach((l, i) => text(l, x, top + 37 + i * 15.5, { s: 12, c }));
    };
    if (!t) return { h: top0 + (ways.length ? 17 + qh : 0), draw: (x: number, top: number, c = INK, label = accT) => { mark(x, top, c, label); if (ways.length) { text(howTo, x, top + top0 + 11, { f: "bold", s: 12.5, c: label }); codes(x, top + top0 + 17, c); } } };
    let s = s0, ls = wrap(t, f, s, w); while (s > 10 && ls.length * s * 1.28 > max) { s -= .5; ls = wrap(t, f, s, w); }
    const g = s * 1.28, m = Math.max(1, Math.floor(max / g)); if (ls.length > m) { payLeft = ls.slice(m).join("\n"); ls = ls.slice(0, m); }
    return { h: top0 + 17 + ls.length * g + (qh ? qh + 6 : 0), draw: (x: number, top: number, c = INK, label = accT) => { mark(x, top, c, label); top += top0; text(howTo, x, top + 11, { f: "bold", s: 12.5, c: label }); ls.forEach((l, i) => text(l, x, top + 17 + s + i * g, { f, s, c })); if (qh) codes(x, top + 22 + ls.length * g, c); } };
  };

  const pic = logo ? await pen.load(logo.type, logo.b64).catch(() => null) : null;
  // Draws the logo in a w by h space whose top left is (x, top), on a white plate when the paper is colored. Gives back the space it used.
  const putLogo = (x: number, top: number, w: number, h: number, plate = false) => {
    if (!pic) return { w: 0, h: 0 };
    const k = Math.min(w / pic.w, h / pic.h), lw = pic.w * k, lh = pic.h * k;
    if (plate && !ink) pen.path(round4(x - 5, top - 5, lw + 10, lh + 10, 6), { fill: white });
    pen.image(pic, x, top, lw, lh);
    return { w: lw, h: lh };
  };

  // Who it is for on the left, when and where on the right.
  const who = (x0: number, x1: number, f: Face, s: number) => {
    const half = (x1 - x0) / 2, w = half - 14, rx = x0 + half + 6, y0 = y;
    text("For", x0, y, { c: muted });
    let l = lines(doc.customer || "", x0, y + s + 2, w, { f, s }, 1.15) + 1;
    for (const t of [doc.email, doc.phone]) if (t) l = lines(t, x0, l, w, { s: fit(t, "reg", 11.5, w, 10.5) });
    let r = y0;
    if (date || time) { text(when, rx, r, { c: muted }); r = lines([date, f === "bold" ? time : ""].filter(Boolean).join(" at ") || time, rx, r + s + 2, w, { f, s }, 1.15) + 1; if (date && time && f !== "bold") r = lines(time, rx, r, w); }
    if (addr) { if (r > y0) r += 5; text(where, rx, r, { c: muted }); r = lines(addr, rx, r + 15, w); }
    y = Math.max(l, r);
  };

  // The small cake comes as SVG words; each shape is drawn on the page as a path. (x, top) is its top left corner.
  const drawSvg = (svg: string, x: number, top: number, k: number) => {
    const C = (v?: string) => v && /^#[0-9a-f]{3,6}$/i.test(v) ? (v.length === 4 ? "#" + [1, 2, 3].map((i) => v[i] + v[i]).join("") : v) : undefined;
    for (const m of svg.matchAll(/<(path|circle|ellipse|rect) ([^>]*?)\/?>/g)) {
      const a: Record<string, string> = Object.fromEntries([...m[2].matchAll(/([a-z-]+)="([^"]*)"/g)].map((q) => [q[1], q[2]])), n = (q: string) => +(a[q] || 0);
      const rx = n("rx") || n("r"), ry = n("ry") || n("r");
      const d = m[1] === "path" ? a.d : m[1] === "rect" ? `M${n("x")} ${n("y")}h${n("width")}v${n("height")}h${-n("width")}Z` : `M${n("cx") - rx} ${n("cy")}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0Z`;
      const fill = C(a.fill), stroke = C(a.stroke);
      if (fill || stroke) pen.path(d, { x, y: top, k, fill, stroke, w: +(a["stroke-width"] || 1), ...(a.opacity ? { op: +a.opacity } : {}) });
    }
  };
  const planOf = (it: DocItem): any => { try { return it.tiers && it.tiers.length ? (globalThis as any).DCBCake.plan(it.name, it.tiers, it.looks, true) || null : null; } catch { return null; } };
  // A cut-open cake with its words beside it: each tier at its own height, or a plain list when there is more to say. max = the tallest it may be. sit = the cake stands at the bottom.
  const cakeBox = (c: any, w: number, scale: number, s: number, max = 230, sit = false) => {
    const k = Math.min(scale, max / c.d.vh, w * .5 / c.d.vw), side = c.fits && c.h * k >= 25, sz = side ? Math.max(11, Math.min(s, c.h * k * .44)) : Math.min(12, s), g = 13;
    const wide = c.d.vw * k, tw = w - wide - 12, s2 = side ? Math.max(10.5, sz - 1) : 11;
    const say = side ? [] : c.rows.map((r: any) => ({ a: wrap(r.a, "bold", sz, tw), r: r.r.flatMap((l: string) => wrap(l, "reg", s2, tw)) }));
    const sayH = say.reduce((n: number, r: any) => n + (r.a.length + r.r.length) * g + 5, 0), h = Math.max(c.d.vh * k, sayH);
    return { h, wide, draw: (x: number, top: number) => {
      const cx = x + wide + 12, ct = sit ? top + h - c.d.vh * k : top + (h - c.d.vh * k) / 2;
      drawSvg(c.d.svg, x, ct, k);
      if (side) c.rows.forEach((r: any, i: number) => {
        const mid = ct + (c.d.y0 + (i + .5) * c.h + 1) * k, sub = r.r.join(", ");
        text(r.a, cx, mid + (sub ? -2 : sz * .33), { f: "bold", s: fit(r.a, "bold", sz, tw) });
        if (sub) text(sub, cx, mid + s2 * .95, { s: fit(sub, "reg", s2, tw), c: muted });
      });
      else { let ty = top + (h - sayH) / 2 + 10; for (const r of say) { for (const l of r.a) { text(l, cx, ty, { f: "bold", s: sz }); ty += g; } for (const l of r.r) { text(l, cx, ty, { s: s2, c: muted }); ty += g; } ty += 5; } }
    } };
  };

  const items = doc.items || [], plans = items.map(planOf), table = st === "biz";
  let hero = -1; // Big Cake draws this one at the top, so the list below only names it

  // One item in the column x0 to x1. Gives its height first, so nothing splits across pages.
  const itemAt = (i: number, x0: number, x1: number, scale: number, max = table ? 190 : 230) => {
    const it = items[i], qx = x1 - 150, px = x1 - 76, qty = it.qty || 1, price = it.price || 0, amt = usd(price * qty);
    const nw = table ? qx - x0 - 40 : x1 - x0 - width(amt, "bold", 13) - 14, name = wrap(it.name, "bold", 13, nw), cake = plans[i];
    const all = cake ? [] : (it.lines || []), sub = [...(table && all.length > 1 ? wrap(all.join(". "), "reg", 11.5, nw) : all.flatMap((l) => wrap(l, "reg", 11.5, nw))), ...(!table && qty !== 1 ? [`${qty} at ${usd(price)} each`] : [])];
    const box = cake && i !== hero ? cakeBox(cake, x1 - x0, scale, 12.5, max) : null, h = name.length * 15.5 + sub.length * 14 + (box ? box.h + 10 : 0) + (table ? 13 : 12);
    return { h, draw: () => {
      const top = y;
      for (const l of name) { text(l, x0, y, { f: "bold", s: 13 }); y += 15.5; }
      for (const l of sub) { text(l, x0, y, { s: 11.5, c: muted }); y += 14; }
      if (table) { text(String(qty), qx, top, { right: true }); text(usd(price), px, top, { right: true }); }
      text(amt, x1, top, { f: "bold", s: table ? 11.5 : 13, right: true });
      if (box) { box.draw(x0, y - 5); y += box.h + 10; }
      if (table) { rule(y - 4, M, R); y += 13; } else y += 12;
    } };
  };
  const sumsAt = (x0: number, x1: number, yy: number, g = 18) => { for (const [k, v, strong] of sums) { text(k, x0, yy, { f: strong ? "bold" : "reg", c: strong ? INK : muted }); text(v, x1, yy, { f: strong ? "bold" : "reg", right: true }); yy += g; } return yy; };
  // Items down the page. two = the sums stand beside them at the top; otherwise the sums come after.
  const body = (scale: number, two: boolean) => {
    const sw = Math.max(180, ...sums.map(([k, v, b]) => width(k, b ? "bold" : "reg", 12) + width(v, b ? "bold" : "reg", 12) + 16)), first = pages, pad = table ? 8 : 0; let end = y;
    if (two) end = sumsAt(R - sw, R, y);
    for (let i = 0; i < items.length; i++) {
      const at = (max?: number) => itemAt(i, M + pad, two && pages === first ? R - sw - 30 : R - pad, scale, max); let it = at();
      if (y + it.h > BOT + 8 && plans[i] && i !== hero && BOT - y > 170) it = at(BOT - y - 34); // a tall cake gets a little smaller rather than leave a hole on this page
      if (y + it.h > BOT + 8 && y > 80) { newPage(); it = at(); }
      it.draw();
    }
    if (two) { if (pages === first) y = Math.max(y, end); }
    else { const g = table ? 15 : 18; need((sums.length - 1) * g + (table ? 7 : 20)); if (!table) { rule(y - 4); y += 15; } else y += 3; y = sumsAt(R - sw - pad, R - pad, y, g); }
    y += 14;
  };

  // Who is billed and the purchase order number, when a studio asked for them.
  const billAt = () => {
    const b = latin(doc.billTo), po = latin(doc.po); if (!b && !po) return;
    const half = inner() / 2, top = y + 4; let l = top, r = top;
    if (b) { text("Billing Address", M, l, { c: muted }); l = lines(b, M, l + 15, half - 14); }
    if (po) { const x = b ? M + half + 6 : M; text("Purchase Order", x, r, { c: muted }); r = lines(po, x, r + 15, half - 14); }
    y = Math.max(l, r) + 4;
  };

  // ---- page one
  newPage();
  if (st === "lux") {
    // Editorial: the studio's logo (or name) centred, fine double lines, serif headings, nothing decorative.
    const mid = W / 2; y = 46;
    if (pic) { const k = Math.min(190 / pic.w, 74 / pic.h); pen.image(pic, mid - pic.w * k / 2, y, pic.w * k, pic.h * k); y += pic.h * k + 12; }
    y += 16; const { s: nS, l: two } = nameIn(doc.biz || "", "disp", pic ? 22 : 34, 15, inner()); for (const l of two) { text(l, mid, y, { f: "disp", s: nS, c: INK, mid: true }); y += nS * 1.12; }
    if (contact) y = lines(contact, mid, y - 2, inner(), { s: fit(contact, "reg", 10.5, inner(), 9), c: muted, mid: true });
    y += 4; rule(y, M, R, accT, .5); rule(y + 3, M, R, accT, .5); y += 30;
    text(title, M, y, { f: "disp", s: fit(title, "disp", 24, 260), c: accT }); text(no, R, y, { f: "disp", s: 15, c: muted, right: true }); y += 26;
    who(M, R, "disp", 15); billAt(); y += 6; rule(y, M, R, line, .6);
    const pay = payOf(inner() - 250), h = Math.max(due.n ? 88 : 72, pay.h + 24);
    text(due.l, M, y + 24, { s: 11.5, c: muted }); text(due.v, M, y + 58, { f: "disp", s: fit(due.v, "disp", 34, 210), c: INK }); if (due.n) text(due.n, M, y + 76, { s: 11.5, c: muted });
    if (pay.h) pay.draw(M + 250, y + (h - pay.h) / 2 + 1);
    y += h; rule(y, M, R, line, .6); y += 24; allergyBox(); y += 6; body(1.15, false);
  } else if (st === "drip") {
    const tS = fit(title, "disp", 20, 170), tw = Math.max(width(title, "disp", tS), width(no, "reg", 11.5));
    const g = putLogo(M + 5, 19, 74, 46, true), lx = M + (g.w ? g.w + 22 : 0), nw = R - lx - tw - 24, { s: nS, l: two } = nameIn(doc.biz || "", "disp", 27, 17, nw);
    const cS = fit(contact, "reg", 11.5, nw, 9);
    // sprinkles, kept away from the words; none with Save Ink
    const words = lx + Math.max(...two.map((l) => width(l, "disp", nS)), width(contact, "reg", cS)) + 12;
    if (!ink) for (const [x, d, r, c] of [[430, 12, 20, "#ffd45c"], [358, 50, -35, "#ffb9d6"], [390, 19, 60, "#9fe0dc"], [417, 68, 10, "#ffffff"], [301, 66, -60, "#9fe0dc"], [442, 36, -20, "#ffb9d6"], [252, 12, 45, "#ffffff"], [225, 79, -15, "#ffd45c"], [22, 79, 30, "#ffb9d6"], [594, 82, -40, "#ffd45c"], [480, 78, 55, "#9fe0dc"], [525, 12, -10, "#ffd45c"], [157, 10, -30, "#9fe0dc"], [591, 38, 70, "#ffffff"], [18, 20, 70, "#ffd45c"], [330, 29, 15, "#ffd45c"], [90, 81, -20, "#ffffff"]] as [number, number, number, string][]) {
      if (d > 13 && d < 76 && x > 34 && (x < words || x > R - tw - 14) && x < R + 8) continue;
      const c3 = hex3(c); if (Math.hypot(...c3.map((v, i) => v - a3[i])) < .33) continue;
      const q = r * Math.PI / 180, dx = 4.4 * Math.cos(q), dy = 4.4 * Math.sin(q); pen.path(`M${n2(x - dx)} ${n2(d + dy)}L${n2(x + dx)} ${n2(d - dy)}`, { stroke: c, w: 3.8, cap: true });
    }
    let ny = two.length > 1 ? 29 : 46; for (const l of two) { text(l, lx, ny, { f: "disp", s: nS, c: on }); ny += nS * 1.08; }
    text(contact, lx, two.length > 1 ? 70 : 65, { s: cS, c: on2 }); text(title, R, 46, { f: "disp", s: tS, c: on, right: true }); text(no, R, 65, { c: on2, right: true });
    y = 190; who(M, R, "disp", 18); y += 4;
    // one wide card: the amount on the color, How to Pay beside it
    const cw = 212, pay = payOf(inner() - cw - 34), h = Math.max(due.n ? 86 : 72, pay.h + 24), x1 = pay.h ? R : M + cw;
    if (pay.h) pen.path(round4(M, y, x1 - M, h, 10), { fill: white, stroke: ink ? accT : acc, w: 1.4 });
    solid(round4(M, y, cw, h, 10)); const ty = y + h / 2 - (due.n ? 24 : 16);
    text(due.l, M + 16, ty + 5, { f: "bold", s: 13, c: on2 }); text(due.v, M + 16, ty + 38, { f: "disp", s: fit(due.v, "disp", 33, cw - 32), c: on }); if (due.n) text(due.n, M + 16, ty + 55, { s: 12, c: on2 });
    pay.draw(M + cw + 17, y + (h - pay.h) / 2 + 1); y += h + 16;
    allergyBox(); y += 8; body(1.2, true);
  } else if (st === "side") {
    const pw = 160, px = 26; let py = 36;
    const g = putLogo(px + 5, py + 4, 110, 56, true); if (g.h) py += g.h + 20;
    let nS = 29; const biz = doc.biz || ""; while (nS > 16 && (wrap(biz, "disp", nS, pw).length > (nS > 21 ? 3 : 4) || biz.split(/\s+/).some((w) => width(w, "disp", nS) > pw))) nS--;
    py = lines(biz, px, py + nS, pw, { f: "disp", s: nS, c: on }, 1.12) + 18;
    text(due.l, px, py, { f: "bold", s: 13, c: on2 }); const dS = fit(due.v, "disp", 38, pw); py += dS + 2; text(due.v, px, py, { f: "disp", s: dS, c: on }); py += 17; if (due.n) { text(due.n, px, py, { s: 12, c: on2 }); py += 15; }
    const ct = String(doc.contact || "").split(" · ").filter(Boolean).flatMap((c) => wrap(c, "reg", 11, pw)), end = 752 - ct.length * 14, pay = payOf(pw, Math.min(300, end - py - 30));
    py += 8; if (pay.h) { pay.draw(px, py, on2, on); py += pay.h + 12; }
    const say = (l: string, v: string, f: Face, s: number) => { if (!v) return; text(l, px, py, { c: on2 }); py = lines(v, px, py + s + 3, pw, { f, s, c: on2 }, 1.18); };
    const dH = 62 + (addr ? 22 + wrap(addr, "bold", 12, pw).length * 14.2 : 0), inPanel = py + 24 + dH < end;
    if (inPanel) { py += 22; const big = [date1, day(doc.date, { weekday: "long" })]; if (big[0]) { say(when, big[0], "disp", 21); py = lines([big[1], time].filter(Boolean).join(", "), px, py - 2, pw, { c: on2 }); } else say(when, time, "bold", 13); py += 8; say(where, addr, "bold", 12); }
    ct.forEach((l, i) => text(l, px, 752 - (ct.length - 1 - i) * 14, { s: 11, c: on2 }));
    const tS = fit(title, "disp", 22, 120); text(title, R, 57, { f: "disp", s: tS, c: accT, right: true }); text(no, R, 74, { c: muted, right: true });
    const w = R - M - Math.max(width(title, "disp", tS), width(no, "reg", 11.5), 60) - 16; text("For", M, 38, { c: muted }); y = lines(doc.customer || "", M, 63, w, { f: "disp", s: 21 }, 1.12);
    for (const t of [doc.email, doc.phone]) if (t) y = lines(t, M, y - 1, w, { s: fit(t, "reg", 11.5, w, 10.5) }) + 1;
    if (!inPanel) { y += 8; if (date || time) { text(when, M, y, { c: muted }); y = lines([date, time].filter(Boolean).join(" at "), M, y + 15, R - M, { f: "bold", s: 13 }); } if (addr) { y += 4; text(where, M, y, { c: muted }); y = lines(addr, M, y + 15, R - M); } }
    y += 10; allergyBox(); y += 10; body(1.6, false);
  } else if (st === "cake") {
    hero = plans.findIndex(Boolean);
    const g = putLogo(M, 28, 70, 38), lx = M + (g.w ? g.w + 12 : 0), room = R - lx - 130; text(doc.biz || "", lx, 46, { f: "bold", s: fit(doc.biz || "", "bold", 15, room) }); text(contact, lx, 62, { s: fit(contact, "reg", 11.5, room) });
    text(title, R, 46, { f: "bold", s: fit(title, "bold", 15, 120), right: true }); text(no, R, 62, { right: true });
    const nS = fit(doc.customer || "", "disp", 42, inner(), 24); y = 84 + nS; text(doc.customer || "", M, y, { f: "disp", s: nS, c: accT }); y += 18;
    // the money on the right; the details and the cake on the left, standing on the colored table
    const cw = 206, cx = R - cw, lw = cx - M - 22, top = y, pay = payOf(cw - 8, 150); let ry = top;
    const ch = due.n ? 90 : 75; solid(round4(cx, ry, cw, ch, 10)); text(due.l, cx + 16, ry + 23, { f: "bold", s: 13.5, c: on2 }); text(due.v, cx + 16, ry + 59, { f: "disp", s: fit(due.v, "disp", 36, cw - 30), c: on }); if (due.n) text(due.n, cx + 16, ry + 77, { s: 12, c: on2 });
    ry += ch + 13; if (pay.h) { pay.draw(cx + 4, ry); ry += pay.h + 8; }
    y += 13; if (date || time) y = lines(`${when}${date ? (shp || pick || dlv ? " on " : " ") + date : ""}${time ? " at " + time : ""}`, M, y, lw, { f: "bold", s: 13 }, 1.25);
    if (addr) y = lines(where === "Pickup At" ? "Pickup at " + addr : addr, M, y + 1, lw, { s: 12 }, 1.3); for (const t of [doc.email, doc.phone]) if (t) y = lines(t, M, y + 1, lw, { s: fit(t, "reg", 11.5, lw, 10.5), c: muted });
    const cake = hero >= 0 ? cakeBox(plans[hero], lw - 6, 2.05, 15, 215, true) : null, fl = Math.max(ry + 4, y + (cake ? cake.h + 8 : 2)); // the table top
    if (cake) cake.draw(M + 6, fl - cake.h + 4); solid(box4(0, fl, W, 9)); y = fl + 27;
    allergyBox(); y += 10; body(1.1, true);
  } else if (st === "box") {
    const cx = R - 66, cy = 122, r = 66, n = 26, seal = `M` + Array.from({ length: n }, (_, i) => { const p = (j: number) => `${n2(cx + (r + 3) * Math.cos(j / n * 2 * Math.PI))} ${n2(cy + (r + 3) * Math.sin(j / n * 2 * Math.PI))}`; return (i ? "" : p(0)) + `A8.6 8.6 0 0 1 ${p(i + 1)}`; }).join("") + "Z";
    solid(seal); pen.path(dot(cx, cy, 60), { stroke: ink ? accT : on, w: .9 });
    const dy = due.n ? -6 : 0; text(due.l, cx, cy - 19 + dy, { f: "bold", s: fit(due.l, "bold", 12.5, 90), c: on2, mid: true }); text(due.v, cx, cy + 12 + dy, { f: "disp", s: fit(due.v, "disp", 31, 110), c: on, mid: true }); if (due.n) text(due.n, cx, cy + 24, { s: fit(due.n, "reg", 11.5, 100), c: on2, mid: true });
    let py = 56; const g = putLogo(M, py - 4, 120, 44), nw = R - M - 160; if (g.h) py += g.h + 2;
    const { s: nS, l: two } = nameIn(doc.biz || "", "disp", 30, 20, nw); py += nS * .8; for (const l of two) { text(l, M, py, { f: "disp", s: nS, c: accT }); py += nS * 1.1; }
    py += 13 - nS * .85 + 4; const tn = [title, no].filter(Boolean).join(" "); text(tn, M, py, { f: "bold" }); const tx = M + width(tn, "bold", 11.5) + 12; text(contact, tx, py, { s: fit(contact, "reg", 11.5, M + nw - tx, 8.5), c: muted }); py += 15;
    const pay = payOf(nw, 130); if (pay.h) { pay.draw(M, py); py += pay.h; }
    y = Math.max(py + 24, 214); who(M, R, "bold", 13.5); y += 6; allergyBox(); y += 10; body(1.15, true);
  } else {
    const tS = table ? fit(title, "bold", 26, 190) : fit(title, "disp", 21, 170), f: Face = table ? "bold" : "disp", tw = Math.max(width(title, f, tS), width(no, "reg", 11.5)), g = putLogo(M, table ? 28 : 42, 92, 46), lx = M + (g.w ? g.w + 14 : 0), nw = R - lx - tw - 24;
    const { s: nS, l: two } = nameIn(doc.biz || "", f, table ? 20 : 29, table ? 13.5 : 18, nw), t0 = table ? 50 : 68;
    y = two.length > 1 ? t0 - 8 : t0; for (const l of two) { text(l, lx, y, { f, s: nS, c: table ? INK : accT }); y += nS * 1.1; } y += 17 - nS * 1.1; if (two.length > 1) y += 1;
    text(contact, lx, y, { s: fit(contact, "reg", 11.5, nw) }); text(title, R, t0, { f, s: tS, c: table ? accT : INK, right: true }); text(no, R, t0 + 17, { c: muted, right: true });
    y = Math.max(y, t0 + 17, g.h ? (table ? 30 : 44) + g.h : 0) + 12;
    if (table) {
      // a dark strip: the facts, then what is due now in big letters; How to Pay right under it
      const h = due.n ? 66 : 54, dw = 190, cells = ([["Number", no], [when, date1], ["Total", usd(doc.total || 0)]] as [string, string][]).filter((c) => c[1]), cw = (inner() - dw - 10) / Math.max(1, cells.length);
      solid(box4(M, y, inner(), h)); const mid = y + h / 2;
      cells.forEach(([k, v], i) => { text(k, M + 14 + i * cw, mid - 6, { s: 11.5, c: on2 }); text(v, M + 14 + i * cw, mid + 11, { f: "bold", s: fit(v, "bold", 14, cw - 10), c: on2 }); });
      text(due.l, R - 14, y + 17, { f: "bold", s: 12, c: on2, right: true }); text(due.v, R - 14, y + 45, { f: "bold", s: fit(due.v, "bold", 29, dw - 22), c: on, right: true }); if (due.n) text(due.n, R - 14, y + 60, { s: 11.5, c: on2, right: true });
      y += h + 17; const y0 = y, pay = payOf(dw - 12, 190), gap = 16, c3 = pay.h ? R - dw + 12 : R + gap, w = (c3 - M - 2 * gap) / 2, x2 = M + w + gap; let a = y0, b = y0;
      text("For", M, a, { c: muted }); a = lines(doc.customer || "", M, a + 15, w, { f: "bold", s: 12.5 }, 1.15) + 1; for (const t of [doc.email, doc.phone]) if (t) a = lines(t, M, a, w, { s: fit(t, "reg", 11.5, w, 10.5) });
      if (date || time) { text(when, x2, b, { c: muted }); b = lines([date, time].filter(Boolean).join(" at "), x2, b + 15, w, { f: "bold", s: 12.5 }, 1.15) + 3; } if (addr) { text(where, x2, b, { c: muted }); b = lines(addr, x2, b + 14, w); }
      pay.draw(c3, y0 - 11); y = Math.max(a, b, y0 + pay.h) + 2; if (allergy) { y -= 4; allergyBox(); y -= 10; } else y += 6;
      pen.path(box4(M, y, inner(), 22), ink ? { stroke: accT, w: 1 } : { fill: K(mix(a3, light ? .6 : .85)) });
      for (const [k, x, r] of [["Item", M + 8, false], ["Qty", R - 158, true], ["Price", R - 84, true], ["Amount", R - 8, true]] as [string, number, boolean][]) text(k, x, y + 15, { f: "bold", s: 11.5, right: r });
      y += 40; body(1, false);
    } else {
      rule(y); y += 21; who(M, R, "disp", 17); y += 2; rule(y);
      const lw = 226, pay = payOf(inner() - lw - 20), h = Math.max(due.n ? 90 : 74, pay.h + 24);
      text(due.l, M, y + (due.n ? 23 : 22), { f: "bold", s: 13, c: INK }); text(due.v, M, y + 60, { f: "disp", s: fit(due.v, "disp", 38, lw - 20), c: accT }); if (due.n) text(due.n, M, y + 78, { s: 12, c: muted });
      if (pay.h) { pen.path(`M${M + lw} ${n2(y + 12)}V${n2(y + h - 12)}`, { stroke: line, w: .9 }); pay.draw(M + lw + 20, y + (h - pay.h) / 2 + 1); }
      y += h; rule(y); y += 14; allergyBox(); y += 10; body(1.2, true);
    }
  }
  function inner() { return R - M; }

  // ---- notes, photos and terms, the same in every style
  const block = (label: string, t: string, o: T = {}) => {
    if (!latin(t)) return;
    const s = o.s || 12, n = wrap(t, "reg", s, inner()).length; need(16 + Math.min(n, 3) * s * 1.3);
    text(label, M, y, { f: "bold", s: 13, c: accT }); y += 16;
    for (const l of wrap(t, "reg", s, inner())) { need(s); text(l, M, y, { s, c: o.c }); y += l ? s * 1.3 : s * .7; }
    y += 11;
  };
  if (st !== "lux" && (latin(doc.billTo) || latin(doc.po))) { need(60); billAt(); y += 12; }
  block("More Ways to Pay", payLeft);
  block("Inquiry Notes", notes);
  const good = paidUp || badge ? "" : day(doc.valid, { month: "long", day: "numeric", year: "numeric" });
  if (good) { need(20); text(`This ${title.toLowerCase()} is good until ${good}.`, M, y, { f: "bold", s: 12 }); y += 24; }
  const thanks = latin(doc.footer);
  if (thanks && thanks.length <= 110 && !table) { const ls = wrap(thanks, "disp", 16, inner()); need(ls.length * 20 + 6); y += 3; for (const l of ls) { text(l, M, y, { f: "disp", s: 16, c: accT }); y += 20; } y += 8; } else block("Note", thanks);

  const imgs: Pic[] = [];
  for (const p of doc.photos || []) { const q = await pen.load("jpeg", p).catch(() => null); if (q) imgs.push(q); }
  if (imgs.length) {
    const cw = (inner() - 12) / 2, ch = 150;
    need(ch + 30); text(doc.ai ? "Cake Pictures" : "Inspiration", M, y, { f: "bold", s: 13, c: accT }); y += 12;
    for (let k = 0; k < imgs.length; k += 2) {
      need(ch + 10);
      for (let j = 0; j < 2 && k + j < imgs.length; j++) { const p = imgs[k + j], q = Math.min(cw / p.w, ch / p.h); pen.image(p, M + j * (cw + 12), y, p.w * q, p.h * q); }
      y += ch + 10;
    }
    y += 10;
  }
  for (const t of doc.terms || []) block(t.t || "Terms", t.b, { s: 11, c: muted });
  return pages;
}
