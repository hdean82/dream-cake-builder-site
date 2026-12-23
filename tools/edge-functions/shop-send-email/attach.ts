// Email attachments for customer emails: the artist's own files (from the shop-files bucket)
// and the order's care card, made into a one-page PDF.
import { PDFDocument, StandardFonts, rgb } from "npm:pdf-lib@1.17.1";
import "../../../assets/dcb-cake-draw.js"; // the cut-open cake, the same drawing as the quote page

export type Card = {
  biz?: string; title?: string; who?: string; lines?: string[];
  contains?: string; remove?: string; care?: string; contact?: string; thanks?: string;
};

const MAX_FILES = 3, MAX_TOTAL = 15 * 1024 * 1024;
const OK_TYPE = /^(application\/pdf|image\/(jpeg|png|webp|gif))$/;

function b64(bytes: Uint8Array) {
  let s = "";
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s);
}
const cleanName = (n: string) => String(n || "file").replace(/[\\/:*?"<>|\r\n]+/g, " ").trim().slice(0, 80) || "file";

// files: [{ path, name }] — only paths in this business's attach/ folder are used.
export async function fileAttachments(admin: any, businessId: string, files: unknown) {
  const out: { filename: string; content: string }[] = [];
  if (!Array.isArray(files)) return out;
  let total = 0;
  for (const f of files.slice(0, MAX_FILES)) {
    const path = String((f as any)?.path || "");
    if (!path.startsWith(businessId + "/attach/") || path.includes("..")) continue;
    const dl = await admin.storage.from("shop-files").download(path);
    if (dl.error || !dl.data) continue;
    if (dl.data.type && !OK_TYPE.test(dl.data.type)) continue;
    const bytes = new Uint8Array(await dl.data.arrayBuffer());
    total += bytes.length;
    if (total > MAX_TOTAL) break;
    out.push({ filename: cleanName((f as any)?.name || path.split("/").pop()!), content: b64(bytes) });
  }
  return out;
}

// pdf-lib's standard fonts only know Latin-1 (WinAnsi); swap or drop anything else.
const latin = (s: unknown) => String(s ?? "")
  .replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[–—]/g, "-")
  .replace(/•/g, "-").replace(/…/g, "...").replace(/[^\x0A\x20-\x7E\xA0-\xFF]/g, "").trim();

export async function careCardPdf(card: Card, accent = "#c12c7e", logo: { type: string; b64: string } | null = null) {
  const doc = await PDFDocument.create();
  doc.setTitle("Care Card");
  const H0 = 900, W = 432, M = 34, inner = W - M * 2;
  const page = doc.addPage([W, H0]);
  const reg = await doc.embedFont(StandardFonts.Helvetica), bold = await doc.embedFont(StandardFonts.HelveticaBold), ital = await doc.embedFont(StandardFonts.HelveticaOblique);
  const hex = /^#[0-9a-f]{6}$/i.test(accent) ? accent : "#c12c7e";
  const ch = (k: number) => parseInt(hex.slice(k, k + 2), 16) / 255;
  const [ar, ag, ab] = [ch(1), ch(3), ch(5)];
  const acc = rgb(ar, ag, ab), tint = (t: number) => rgb(ar + (1 - ar) * t, ag + (1 - ag) * t, ab + (1 - ab) * t);
  const ink = rgb(0.18, 0.1, 0.16), muted = rgb(0.42, 0.33, 0.4), white = rgb(1, 1, 1);
  const SPR = [rgb(1, 0.85, 0.35), rgb(0.55, 0.85, 0.85), rgb(1, 0.75, 0.86), rgb(0.75, 0.68, 0.95), white];
  let y = H0;

  const wrap = (text: string, font: any, size: number, width: number) => {
    const lines: string[] = [];
    for (const para of latin(text).split(/\n/)) {
      let cur = "";
      for (const w of para.split(/\s+/).filter(Boolean)) {
        const t = cur ? cur + " " + w : w;
        if (font.widthOfTextAtSize(t, size) <= width) cur = t;
        else { if (cur) lines.push(cur); cur = w; while (font.widthOfTextAtSize(cur, size) > width && cur.length > 1) { let k = cur.length - 1; while (k > 1 && font.widthOfTextAtSize(cur.slice(0, k), size) > width) k--; lines.push(cur.slice(0, k)); cur = cur.slice(k); } }
      }
      lines.push(cur);
    }
    return lines;
  };
  const rrect = (x: number, yTop: number, w: number, h: number, r: number, o: any) =>
    page.drawSvgPath(`M${r},0 H${w - r} A${r},${r} 0 0 1 ${w},${r} V${h - r} A${r},${r} 0 0 1 ${w - r},${h} H${r} A${r},${r} 0 0 1 0,${h - r} V${r} A${r},${r} 0 0 1 ${r},0 Z`, { x, y: yTop, ...o });
  const lineH = (size: number) => size * 1.38;
  const draw = (t: string, o: { font?: any; size?: number; color?: any; center?: boolean; x?: number; width?: number; gap?: number } = {}) => {
    const font = o.font || reg, size = o.size || 10.5, lh = lineH(size), x0 = o.x ?? M, w = o.width ?? inner;
    for (const ln of wrap(t, font, size, w)) {
      if (y < 60) return;
      const x = o.center ? x0 + (w - font.widthOfTextAtSize(ln, size)) / 2 : x0;
      page.drawText(ln, { x, y: y - size, size, font, color: o.color || ink });
      y -= lh;
    }
    y -= o.gap ?? 4;
  };
  const measure = (t: string, font: any, size: number, w: number) => wrap(t, font, size, w).length * lineH(size);
  const sprinkles = (x0: number, y0: number, w: number, h: number, n: number, seed: number) => {
    let r = seed; const rnd = () => (r = (r * 9301 + 49297) % 233280) / 233280;
    for (let k = 0; k < n; k++) {
      const cx = x0 + rnd() * w, cy = y0 + rnd() * h, a = rnd() * Math.PI, L = 5;
      page.drawLine({ start: { x: cx - Math.cos(a) * L / 2, y: cy - Math.sin(a) * L / 2 }, end: { x: cx + Math.cos(a) * L / 2, y: cy + Math.sin(a) * L / 2 }, thickness: 2.2, color: SPR[k % SPR.length], lineCap: 1 as any, opacity: 0.9 });
    }
  };

  // Header band: business name, sprinkles and the logo.
  const band = 96;
  page.drawRectangle({ x: 0, y: H0 - band, width: W, height: band, color: acc });
  sprinkles(8, H0 - band + 8, 80, band - 16, 13, 7); sprinkles(W - 88, H0 - band + 8, 80, band - 16, 13, 11);
  y = H0 - 26;
  if (card.biz) draw(card.biz, { font: bold, size: 19, color: white, center: true, gap: 1 });
  draw("CAKE CARE CARD", { font: bold, size: 8.5, color: tint(0.65), center: true, gap: 0 });
  y = H0 - band;
  if (logo) {
    try {
      const img = logo.type === "png" ? await doc.embedPng(Uint8Array.from(atob(logo.b64), c => c.charCodeAt(0))) : await doc.embedJpg(Uint8Array.from(atob(logo.b64), c => c.charCodeAt(0)));
      const S = 58, d = img.scaleToFit(S - 10, S - 10);
      rrect(W / 2 - S / 2, y + S / 2, S, S, 14, { color: white, borderColor: tint(0.6), borderWidth: 1 });
      page.drawImage(img, { x: W / 2 - d.width / 2, y: y - S / 2 + (S - d.height) / 2, width: d.width, height: d.height });
      y -= S / 2 + 12;
    } catch { y -= 18; }
  } else y -= 18;

  // The cake and who it's for.
  draw(card.title || "Your cake", { font: bold, size: 15, center: true, gap: 2 });
  if (card.who) draw(card.who, { size: 10, color: muted, center: true, gap: 10 });

  // What's in it, in a soft box.
  const lines = (card.lines || []).slice(0, 30).filter(Boolean);
  if (lines.length) {
    const pad = 12, w = inner - pad * 2, h = lines.reduce((a, l) => a + measure("- " + l, reg, 10, w - 8), 0) + pad * 2 - 3;
    rrect(M, y, inner, h, 10, { color: tint(0.93) });
    y -= pad;
    for (const l of lines) {
      const yy = y;
      page.drawCircle({ x: M + pad + 2.5, y: yy - 6.5, size: 2.2, color: acc });
      draw(l, { size: 10, x: M + pad + 10, width: w - 8, gap: 0 });
    }
    y -= pad - 3 + 10;
  }

  // Sections.
  const section = (label: string, body: string, warn = false) => {
    if (!latin(body)) return;
    if (warn) {
      const pad = 10, h = lineH(10.5) + measure(body, reg, 10.5, inner - pad * 2) + pad * 2 - 2;
      rrect(M, y, inner, h, 10, { color: rgb(1, 0.96, 0.9), borderColor: rgb(0.96, 0.8, 0.55), borderWidth: 1 });
      y -= pad;
      draw("!  " + label, { font: bold, size: 10.5, color: rgb(0.62, 0.32, 0.02), x: M + pad, width: inner - pad * 2, gap: 1 });
      draw(body, { size: 10.5, x: M + pad, width: inner - pad * 2, gap: 0 });
      y -= pad + 6;
      return;
    }
    page.drawRectangle({ x: M, y: y - 11, width: 3, height: 11, color: acc });
    draw(label, { font: bold, size: 10.5, color: acc, x: M + 9, width: inner - 9, gap: 2 });
    draw(body, { size: 10.5, gap: 10 });
  };
  // An order's allergens are what the cake was made WITHOUT, so a bare list never goes out under "Contains".
  const al = String(card.contains || "").trim();
  section("Allergens", !al || /^(does not|no common|made )/i.test(al) ? al : `Does NOT contain: ${al} (made free of these per your request)`);
  section("Please Remove Before Serving", card.remove || "", true);
  section("Care and Storage", card.care || "");

  // Thank-you note and contact.
  y -= 2;
  if (card.thanks) draw(card.thanks, { font: ital, size: 12, color: acc, center: true, gap: 6 });
  if (card.contact) {
    page.drawLine({ start: { x: W / 2 - 40, y: y }, end: { x: W / 2 + 40, y: y }, thickness: 1, color: tint(0.6) });
    y -= 8;
    draw(card.contact, { size: 9.5, color: muted, center: true, gap: 0 });
  }

  // Sprinkle strip at the bottom, then trim the page to the card.
  y -= 14;
  page.drawRectangle({ x: 0, y: y - 30, width: W, height: 30, color: tint(0.9) });
  sprinkles(10, y - 26, W - 20, 22, 22, 3);
  const bottom = Math.max(0, y - 30);
  page.setMediaBox(0, bottom, W, H0 - bottom);
  return b64(await doc.save());
}

export function cleanCard(c: any): Card | null {
  if (!c || typeof c !== "object") return null;
  const s = (v: unknown, n: number) => String(v ?? "").slice(0, n);
  return {
    biz: s(c.biz, 80), title: s(c.title, 300), who: s(c.who, 200),
    lines: Array.isArray(c.lines) ? c.lines.slice(0, 30).map((x: unknown) => s(x, 200)) : [],
    contains: s(c.contains, 400), remove: s(c.remove, 400), care: s(c.care, 2500), contact: s(c.contact, 200), thanks: s(c.thanks, 160),
  };
}

// ---------- Quote / invoice PDF (attached to emails like the quote, invoice, receipt and reminders)
export type DocTier = { h: string; l: string[] };
export type DocItem = { name: string; lines?: string[]; tiers?: DocTier[]; looks?: Record<string, Record<string, string>>; qty?: number; price?: number };
export type Doc = {
  title?: string; no?: string; issued?: string; date?: string; time?: string; customer?: string; email?: string; phone?: string;
  handoff?: string; address?: string; items?: DocItem[]; sub?: number; tax?: number; fee?: number; total?: number; paid?: number;
  balance?: number; deposit?: number; depDue?: boolean; biz?: string; contact?: string; payNote?: string; footer?: string;
  layout?: string; notes?: string; terms?: { t: string; b: string }[]; photos?: string[]; ai?: boolean;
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
    sub: num(d.sub), tax: num(d.tax), fee: num(d.fee), total: num(d.total), paid: num(d.paid), balance: Math.max(0, num(d.balance)), deposit: Math.max(0, num(d.deposit)), depDue: d.depDue === true,
    biz: s(d.biz, 80), contact: s(d.contact, 200), payNote: s(d.payNote, 600), footer: s(d.footer, 600),
    layout: ["band", "clean", "elegant"].includes(d.layout) ? d.layout : "band", notes: s(d.notes, 2000),
    terms: Array.isArray(d.terms) ? d.terms.slice(0, 12).map((x: any) => ({ t: s(x?.t, 80), b: s(x?.b, 4000) })).filter((x: any) => x.b) : [],
    photos: Array.isArray(d.photos) ? d.photos.filter((p: unknown) => typeof p === "string" && /^[A-Za-z0-9+/=]+$/.test(p) && p.length < 160000).slice(0, 4) : [], ai: d.ai === true,
  };
}
const usd = (n: number) => (n < 0 ? "-" : "") + "$" + Math.abs(Math.round(n * 100) / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const mdY = (iso?: string) => iso && /^\d{4}-\d\d-\d\d$/.test(iso) ? new Date(iso + "T12:00").toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" }) : "";

export async function docPdf(doc: Doc, accent = "#c12c7e", logo: { type: string; b64: string } | null = null) {
  const pdf = await PDFDocument.create();
  const W = 612, H = 792, M = 44, inner = W - M * 2;
  pdf.setTitle(`${doc.title || "Invoice"}${doc.no ? " #" + doc.no : ""}`);
  const reg = await pdf.embedFont(StandardFonts.Helvetica), bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const serifB = await pdf.embedFont(StandardFonts.TimesRomanBold), serif = await pdf.embedFont(StandardFonts.TimesRoman);
  const layout = doc.layout || "band";
  const hex = /^#[0-9a-f]{6}$/i.test(accent) ? accent : "#c12c7e";
  const ch = (k: number) => parseInt(hex.slice(k, k + 2), 16) / 255;
  const [ar, ag, ab] = [ch(1), ch(3), ch(5)];
  const acc = rgb(ar, ag, ab), tint = (t: number) => rgb(ar + (1 - ar) * t, ag + (1 - ag) * t, ab + (1 - ab) * t);
  const ink = rgb(0.18, 0.1, 0.16), muted = rgb(0.45, 0.36, 0.42), white = rgb(1, 1, 1), line = rgb(0.92, 0.85, 0.89);
  let page = pdf.addPage([W, H]);
  let y = H;
  const wrap = (text: string, font: any, size: number, width: number) => {
    const out: string[] = [];
    for (const para of latin(text).split(/\n/)) {
      let cur = "";
      for (const w of para.split(/\s+/).filter(Boolean)) {
        const t = cur ? cur + " " + w : w;
        if (font.widthOfTextAtSize(t, size) <= width) cur = t; else { if (cur) out.push(cur); cur = w; }
      }
      out.push(cur);
    }
    return out;
  };
  const text = (t: string, x: number, yy: number, o: { font?: any; size?: number; color?: any; right?: boolean } = {}) => {
    const font = o.font || reg, size = o.size || 10, s = latin(t);
    page.drawText(s, { x: o.right ? x - font.widthOfTextAtSize(s, size) : x, y: yy, size, font, color: o.color || ink });
  };
  const need = (h: number) => { if (y - h < 60) { page = pdf.addPage([W, H]); y = H - M; } };

  // Header: three styles the artist can pick (bold band, clean, elegant).
  let logoImg: any = null;
  if (logo) {
    try {
      const bytes = Uint8Array.from(atob(logo.b64), (c) => c.charCodeAt(0));
      logoImg = logo.type === "png" ? await pdf.embedPng(bytes) : await pdf.embedJpg(bytes);
    } catch { logoImg = null; }
  }
  const title = (doc.title || "Invoice").toUpperCase();
  if (layout === "band") {
    const band = 92;
    page.drawRectangle({ x: 0, y: H - band, width: W, height: band, color: acc });
    let lx = M;
    if (logoImg) {
      const d = logoImg.scaleToFit(64, 64);
      page.drawRectangle({ x: M - 6, y: H - band / 2 - 38, width: 76, height: 76, color: white, opacity: 0.95 });
      page.drawImage(logoImg, { x: M + (64 - d.width) / 2, y: H - band / 2 - d.height / 2, width: d.width, height: d.height });
      lx = M + 84;
    }
    if (doc.biz) text(doc.biz, lx, H - band / 2 - 2, { font: bold, size: 18, color: white });
    if (doc.contact) text(doc.contact, lx, H - band / 2 - 18, { size: 9, color: tint(0.75) });
    text(title, W - M, H - band / 2 + 4, { font: bold, size: 20, color: white, right: true });
    if (doc.no) text("#" + doc.no, W - M, H - band / 2 - 14, { size: 11, color: tint(0.75), right: true });
    y = H - band - 28;
  } else if (layout === "clean") {
    let lx = M, top = H - M;
    if (logoImg) { const d = logoImg.scaleToFit(70, 56); page.drawImage(logoImg, { x: M, y: top - d.height, width: d.width, height: d.height }); lx = M + d.width + 14; }
    if (doc.biz) text(doc.biz, lx, top - 22, { font: bold, size: 18, color: acc });
    if (doc.contact) text(doc.contact, lx, top - 38, { size: 9, color: muted });
    text(title, W - M, top - 20, { font: bold, size: 18, color: ink, right: true });
    if (doc.no) text("#" + doc.no, W - M, top - 36, { size: 11, color: muted, right: true });
    page.drawRectangle({ x: M, y: top - 68, width: inner, height: 2.5, color: acc });
    y = top - 96;
  } else {
    let top = H - 40;
    if (logoImg) { const d = logoImg.scaleToFit(90, 60); page.drawImage(logoImg, { x: W / 2 - d.width / 2, y: top - d.height, width: d.width, height: d.height }); top -= d.height + 10; }
    const center = (t: string, yy: number, o: any) => { const f = o.font || reg, sz = o.size || 10, s2 = latin(t); page.drawText(s2, { x: W / 2 - f.widthOfTextAtSize(s2, sz) / 2, y: yy, size: sz, font: f, color: o.color || ink }); };
    if (doc.biz) { center(doc.biz, top - 20, { font: serifB, size: 22, color: acc }); top -= 26; }
    if (doc.contact) { center(doc.contact, top - 12, { font: serif, size: 10, color: muted }); top -= 16; }
    page.drawLine({ start: { x: M + 60, y: top - 14 }, end: { x: W - M - 60, y: top - 14 }, thickness: 0.8, color: tint(0.5) });
    center(title.split("").join(" ") + (doc.no ? "   #" + doc.no : ""), top - 32, { font: serif, size: 11, color: ink });
    page.drawLine({ start: { x: M + 60, y: top - 42 }, end: { x: W - M - 60, y: top - 42 }, thickness: 0.8, color: tint(0.5) });
    y = top - 72;
  }

  // Who it's for, and the event.
  const colW = inner / 2 - 10;
  const left: [string, string][] = [["For", doc.customer || ""], ["Email", doc.email || ""], ["Phone", doc.phone || ""]];
  const shp = /ship/i.test(doc.handoff || ""), dlv = /deliver/i.test(doc.handoff || ""), pick = /collect|pick/i.test(doc.handoff || "");
  const right: [string, string][] = [[dlv ? "Delivery" : pick ? "Pickup" : "Event Date", [mdY(doc.date), doc.time].filter(Boolean).join(" at ")], [dlv ? "Deliver To" : shp ? "Ship To" : "Pickup At", doc.address || ""]];
  const col = (rows: [string, string][], x: number) => {
    let yy = y;
    for (const [k, v] of rows) {
      if (!v) continue;
      text(k.toUpperCase(), x, yy, { font: bold, size: 7.5, color: muted });
      yy -= 12;
      for (const ln of wrap(v, reg, 10.5, colW)) { text(ln, x, yy, { size: 10.5 }); yy -= 13.5; }
      yy -= 6;
    }
    return yy;
  };
  y = Math.min(col(left, M), col(right, M + inner / 2 + 10)) - 6;

  // The small cake comes as SVG words; each shape is drawn on the page as a path. (x, top) is its top left corner.
  const drawSvg = (svg: string, x: number, top: number, scale: number) => {
    const C = (v?: string) => v && /^#[0-9a-f]{3,6}$/i.test(v) ? (([r, g, b]) => rgb(r, g, b))((v.length === 4 ? [1, 2, 3].map((i) => v[i] + v[i]) : [1, 3, 5].map((i) => v.slice(i, i + 2))).map((h) => parseInt(h, 16) / 255)) : undefined;
    for (const m of svg.matchAll(/<(path|circle|ellipse|rect) ([^>]*?)\/?>/g)) {
      const a: Record<string, string> = Object.fromEntries([...m[2].matchAll(/([a-z-]+)="([^"]*)"/g)].map((q) => [q[1], q[2]])), n = (k: string) => +(a[k] || 0);
      const rx = n("rx") || n("r"), ry = n("ry") || n("r");
      const d = m[1] === "path" ? a.d : m[1] === "rect" ? `M${n("x")} ${n("y")}h${n("width")}v${n("height")}h${-n("width")}Z` : `M${n("cx") - rx} ${n("cy")}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0Z`;
      const fill = C(a.fill), stroke = C(a.stroke);
      if (fill || stroke) page.drawSvgPath(d, { x, y: top, scale, ...(fill ? { color: fill } : {}), ...(stroke ? { borderColor: stroke, borderWidth: +(a["stroke-width"] || 1) } : {}), ...(a.opacity ? { opacity: +a.opacity } : {}) });
    }
  };

  // Items table.
  const cQty = M + inner - 170, cPrice = M + inner - 90, cAmt = M + inner;
  page.drawRectangle({ x: M, y: y - 6, width: inner, height: 22, color: tint(0.9) });
  text("ITEM", M + 8, y + 1, { font: bold, size: 8, color: acc });
  text("QTY", cQty, y + 1, { font: bold, size: 8, color: acc, right: true });
  text("PRICE", cPrice, y + 1, { font: bold, size: 8, color: acc, right: true });
  text("AMOUNT", cAmt - 8, y + 1, { font: bold, size: 8, color: acc, right: true });
  y -= 24;
  const nameW = cQty - M - 40;
  for (const it of doc.items || []) {
    let cake: any = null;
    try { cake = it.tiers && it.tiers.length > 1 ? (globalThis as any).DCBCake.plan(it.name, it.tiers, it.looks) : null; } catch { /* the plain lines below */ }
    const K = 0.68, cx = M + 8 + (cake ? cake.d.vw * K + 8 : 0), cw = M + inner - 8 - cx;
    // beside the cake: a line per tier at its own height, or a plain list
    const say = cake && !cake.fits ? cake.rows.map((r: any) => ({ a: wrap(r.a, bold, 9.5, cw), r: r.r.flatMap((l: string) => wrap(l, reg, 9, cw)) })) : [];
    const sayH = say.reduce((n: number, r: any) => n + (r.a.length + r.r.length) * 12 + 4, 0), cakeH = cake ? Math.max(cake.d.vh * K, sayH) + 6 : 0;
    const nameLines = wrap(it.name, bold, 10.5, nameW), sub = cake ? [] : (it.lines || []).flatMap((l) => wrap(l, reg, 9, nameW));
    const h = nameLines.length * 13.5 + sub.length * 12 + cakeH + 10;
    need(h);
    const top = y;
    for (const ln of nameLines) { text(ln, M + 8, y, { font: bold, size: 10.5 }); y -= 13.5; }
    for (const ln of sub) { text(ln, M + 8, y, { size: 9, color: muted }); y -= 12; }
    if (cake) {
      const t0 = y + 8;
      drawSvg(cake.d.svg, M + 8, t0 - (cakeH - 6 - cake.d.vh * K) / 2, K);
      if (cake.fits) cake.rows.forEach((r: any, i: number) => {
        const mid = t0 - (cake.d.y0 + (i + 0.5) * cake.h + 1) * K, two = r.r.length > 0;
        text(r.a, cx, mid + (two ? 1.5 : -3.2), { font: bold, size: 9.5 });
        if (two) text(r.r.join(", "), cx, mid - 9, { size: 9, color: muted });
      });
      else {
        let ty = t0 - (cakeH - 6 - sayH) / 2 - 9;
        for (const r of say) { for (const l of r.a) { text(l, cx, ty, { font: bold, size: 9.5 }); ty -= 12; } for (const l of r.r) { text(l, cx, ty, { size: 9, color: muted }); ty -= 12; } ty -= 4; }
      }
      y -= cakeH;
    }
    const qty = it.qty || 1, price = it.price || 0;
    text(String(qty), cQty, top, { size: 10.5, right: true });
    text(usd(price), cPrice, top, { size: 10.5, right: true });
    text(usd(price * qty), cAmt - 8, top, { size: 10.5, right: true });
    y -= 4;
    page.drawLine({ start: { x: M, y: y + 2 }, end: { x: M + inner, y: y + 2 }, thickness: 0.7, color: line });
    y -= 10;
  }

  // Totals.
  const rows: [string, string, boolean?][] = [["Subtotal", usd(doc.sub || 0)]];
  if (doc.tax) rows.push(["Tax", usd(doc.tax)]);
  if (doc.fee) rows.push(["Delivery", usd(doc.fee)]);
  rows.push(["Total", usd(doc.total || 0), true]);
  if (doc.paid) rows.push(["Paid", "-" + usd(doc.paid)]);
  if (doc.deposit && (doc.depDue || !doc.paid)) rows.push([doc.depDue ? "Deposit Due Now" : "Deposit to Book", usd(doc.deposit)]);
  const paidUp = (doc.total || 0) > 0 && (doc.balance || 0) <= 0.005;
  rows.push([paidUp ? "Balance" : "Balance Due", paidUp ? "Paid in Full" : usd(doc.balance || 0), true]);
  need(rows.length * 18 + 20);
  y -= 4;
  for (const [k, v, strong] of rows) {
    text(k, cPrice - 10, y, { font: strong ? bold : reg, size: strong ? 11.5 : 10.5, color: strong ? ink : muted, right: true });
    text(v, cAmt - 8, y, { font: strong ? bold : reg, size: strong ? 11.5 : 10.5, color: k.startsWith("Balance") ? acc : ink, right: true });
    y -= strong ? 20 : 17;
  }
  if (paidUp) {
    page.drawRectangle({ x: M, y: y + 30, width: 120, height: 30, borderColor: acc, borderWidth: 2, color: tint(0.94), rotate: undefined });
    text("PAID IN FULL", M + 60 - bold.widthOfTextAtSize("PAID IN FULL", 13) / 2, y + 40, { font: bold, size: 13, color: acc });
  }
  y -= 10;

  // How to pay, and the artist's note.
  const block = (label: string, body: string) => {
    if (!latin(body)) return;
    const ls = wrap(body, reg, 10, inner);
    need(ls.length * 13 + 26);
    text(label.toUpperCase(), M, y, { font: bold, size: 8, color: acc });
    y -= 14;
    for (const ln of ls) { text(ln, M, y, { size: 10 }); y -= 13; }
    y -= 10;
  };
  if (!paidUp) block("How to Pay", doc.payNote || "");
  block("Inquiry Notes", doc.notes || "");
  block("Note", doc.footer || "");

  // Inspiration photos, two across.
  if ((doc.photos || []).length) {
    const imgs: any[] = [];
    for (const p of doc.photos || []) { try { imgs.push(await pdf.embedJpg(Uint8Array.from(atob(p), (c) => c.charCodeAt(0)))); } catch { /* skip */ } }
    if (imgs.length) {
      const cellW = (inner - 12) / 2, cellH = 150;
      need(cellH + 30);
      text(doc.ai ? "CAKE PICTURES" : "INSPIRATION", M, y, { font: bold, size: 8, color: acc });
      y -= 12;
      for (let k = 0; k < imgs.length; k += 2) {
        need(cellH + 10);
        for (let j = 0; j < 2 && k + j < imgs.length; j++) {
          const im = imgs[k + j], d = im.scaleToFit(cellW, cellH), x0 = M + j * (cellW + 12);
          page.drawImage(im, { x: x0 + (cellW - d.width) / 2, y: y - cellH + (cellH - d.height) / 2, width: d.width, height: d.height });
        }
        y -= cellH + 10;
      }
      y -= 6;
    }
  }

  // Terms and policies, small print.
  for (const tm of doc.terms || []) {
    const ls = wrap(tm.b, reg, 8.5, inner);
    need(Math.min(ls.length, 6) * 11 + 24);
    text((tm.t || "Terms").toUpperCase(), M, y, { font: bold, size: 7.5, color: acc });
    y -= 12;
    for (const ln of ls) { need(12); text(ln, M, y, { size: 8.5, color: muted }); y -= 11; }
    y -= 8;
  }

  // Sprinkle strip at the bottom of the last page.
  page.drawRectangle({ x: 0, y: 0, width: W, height: 14, color: tint(0.88) });
  return b64(await pdf.save());
}
