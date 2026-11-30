// Email attachments for customer emails: the artist's own files (from the shop-files bucket)
// and the order's care card, made into a one-page PDF.
import { PDFDocument, StandardFonts, rgb } from "npm:pdf-lib@1.17.1";

export type Card = {
  biz?: string; title?: string; who?: string; lines?: string[];
  contains?: string; remove?: string; care?: string; contact?: string;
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

export async function careCardPdf(card: Card, accent = "#c12c7e") {
  const doc = await PDFDocument.create();
  doc.setTitle("Care Card");
  const page = doc.addPage([432, 612]); // 6 x 8.5 in
  const reg = await doc.embedFont(StandardFonts.Helvetica), bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const hex = /^#[0-9a-f]{6}$/i.test(accent) ? accent : "#c12c7e";
  const acc = rgb(parseInt(hex.slice(1, 3), 16) / 255, parseInt(hex.slice(3, 5), 16) / 255, parseInt(hex.slice(5, 7), 16) / 255);
  const ink = rgb(0.18, 0.1, 0.16), muted = rgb(0.45, 0.35, 0.42);
  const W = 432, M = 36, inner = W - M * 2;
  let y = 612 - M;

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
  const text = (t: string, o: { font?: any; size?: number; color?: any; center?: boolean; gap?: number; indent?: number } = {}) => {
    const font = o.font || reg, size = o.size || 10.5, lh = size * 1.35, ind = o.indent || 0;
    for (const ln of wrap(t, font, size, inner - ind)) {
      if (y < M + lh) return;
      const x = o.center ? (W - font.widthOfTextAtSize(ln, size)) / 2 : M + ind;
      page.drawText(ln, { x, y: y - size, size, font, color: o.color || ink });
      y -= lh;
    }
    y -= o.gap ?? 4;
  };
  const box = (label: string, body: string) => {
    if (!latin(body)) return;
    y -= 4;
    text(label, { font: bold, size: 10.5, color: acc, gap: 2 });
    text(body, { size: 10.5, gap: 8 });
  };

  if (card.biz) text(card.biz, { font: bold, size: 17, color: acc, center: true, gap: 2 });
  text("Care Card", { size: 9.5, color: muted, center: true, gap: 10 });
  text(card.title || "Your cake", { font: bold, size: 14, center: true, gap: 3 });
  if (card.who) text(card.who, { size: 10, color: muted, center: true, gap: 12 });
  for (const l of (card.lines || []).slice(0, 30)) text("- " + l, { size: 10, indent: 4, gap: 1 });
  y -= 6;
  box("Contains", card.contains || "");
  box("Please Remove Before Serving", card.remove || "");
  box("Care", card.care || "");
  if (card.contact) { y -= 6; text(card.contact, { size: 9.5, color: muted, center: true }); }
  // Trim the page to the card, then draw the dashed border around it.
  const bottom = Math.max(0, Math.min(y - 30, 612 - 300));
  page.setMediaBox(0, bottom, W, 612 - bottom);
  page.drawRectangle({ x: 18, y: bottom + 18, width: W - 36, height: 612 - bottom - 36, borderColor: acc, borderWidth: 1.5, borderDashArray: [5, 4] });
  return b64(await doc.save());
}

export function cleanCard(c: any): Card | null {
  if (!c || typeof c !== "object") return null;
  const s = (v: unknown, n: number) => String(v ?? "").slice(0, n);
  return {
    biz: s(c.biz, 80), title: s(c.title, 300), who: s(c.who, 200),
    lines: Array.isArray(c.lines) ? c.lines.slice(0, 30).map((x: unknown) => s(x, 200)) : [],
    contains: s(c.contains, 400), remove: s(c.remove, 400), care: s(c.care, 2500), contact: s(c.contact, 200),
  };
}
