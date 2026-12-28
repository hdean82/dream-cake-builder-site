// Email attachments for customer emails: the artist's own files (from the shop-files bucket)
// and the order's care card, made into a one-page PDF.
import { PDFDocument, StandardFonts, rgb } from "npm:pdf-lib@1.17.1";

export type Card = { ready?: boolean;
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
  // Header band: business name and the logo.
  const band = 96;
  page.drawRectangle({ x: 0, y: H0 - band, width: W, height: band, color: acc });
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
  section("Allergens", card.ready || !al ? al : /^no common/i.test(al) ? "Contains common baking allergens (such as wheat, eggs, and dairy). Ask the baker for a full ingredient list before serving."
    : /^allergy note:/i.test(al) || /\b(contains?|has|have|with|may|traces?|please|ask|check|if|only|not|but)\b/i.test(al) ? al.replace(/^(made without:\s*)/i, "")
    : `Made Without: ${al.replace(/^(does not contain:|made free of|made without:)\s*/i, "").replace(/\s*\(made free of[^)]*\)/i, "")}\nMade in a shared kitchen, so cross-contact with allergens is possible.`);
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

  // Trim the page to the card.
  const bottom = Math.max(0, y - 24);
  page.setMediaBox(0, bottom, W, H0 - bottom);
  return b64(await doc.save());
}

export function cleanCard(c: any): Card | null {
  if (!c || typeof c !== "object") return null;
  const s = (v: unknown, n: number) => String(v ?? "").slice(0, n);
  return {
    biz: s(c.biz, 80), title: s(c.title, 300), who: s(c.who, 200),
    lines: Array.isArray(c.lines) ? c.lines.slice(0, 30).map((x: unknown) => s(x, 200)) : [],
    contains: s(c.contains, 900), ready: c.ready === true, remove: s(c.remove, 400), care: s(c.care, 2500), contact: s(c.contact, 200), thanks: s(c.thanks, 160),
  };
}

// The quote / invoice PDF (attached to emails like the quote, invoice, receipt and reminders), in six styles, is shared by both email functions.
export { docPdf } from "../_shared/doc-pdf.ts";
export { cleanDoc, type Doc, type DocItem, type DocTier } from "../_shared/doc-draw.ts";
