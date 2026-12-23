// The quote and invoice PDF on emails (shop-notify and shop-send-email both use this one file, through attach.ts).
// The pages themselves are drawn by doc-draw.ts; this file only turns that drawing into a PDF.
import { LineCapStyle, PDFDocument, rgb } from "npm:pdf-lib@1.17.1";
import fontkit from "npm:@pdf-lib/fontkit@1.1.1";
import { type Doc, drawDoc, type Face, type Pen } from "./doc-draw.ts";
import { BODY, BOLD, DISP } from "./pdf-fonts.ts";

export { PDF_STYLES } from "./doc-draw.ts";
const unb64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
function b64(bytes: Uint8Array) {
  let s = "";
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s);
}
const C = (h: string) => rgb(...[1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16) / 255) as [number, number, number]);

export async function docPdf(doc: Doc, accent = "#6d4bb5", logo: { type: string; b64: string } | null = null) {
  const pdf = await PDFDocument.create(), H = 792;
  pdf.registerFontkit(fontkit);
  pdf.setTitle(`${doc.title || "Invoice"}${doc.no ? " #" + doc.no : ""}`);
  // Letters stand side by side with no kerning or joined letters, so the preview on screen can measure them the same way.
  const o = { features: { liga: false, kern: false, clig: false, dlig: false, calt: false } } as any;
  const F: Record<Face, any> = { reg: await pdf.embedFont(unb64(BODY), o), bold: await pdf.embedFont(unb64(BOLD), o), disp: await pdf.embedFont(unb64(DISP), o) };
  const W: Record<Face, Record<string, number>> = { reg: {}, bold: {}, disp: {} };
  let page: any;
  const pen: Pen = {
    width: (f, t, s) => { let n = 0; for (const c of t) n += W[f][c] ??= F[f].widthOfTextAtSize(c, 1000); return n * s / 1000; },
    page: () => { page = pdf.addPage([612, H]); },
    text: (t, x, y, size, f, c) => page.drawText(t, { x, y: H - y, size, font: F[f], color: C(c) }),
    path: (d, p) => page.drawSvgPath(d, { x: p.x || 0, y: H - (p.y || 0), scale: p.k || 1, ...(p.fill ? { color: C(p.fill) } : {}), ...(p.stroke ? { borderColor: C(p.stroke), borderWidth: p.w || 1, ...(p.cap ? { borderLineCap: LineCapStyle.Round } : {}) } : {}), ...(p.op != null ? { opacity: p.op, borderOpacity: p.op } : {}) }),
    image: (p, x, y, width, height) => page.drawImage(p.ref, { x, y: H - y - height, width, height }),
    load: async (type, s) => { const ref: any = type === "png" ? await pdf.embedPng(unb64(s)) : await pdf.embedJpg(unb64(s)); return { w: ref.width, h: ref.height, ref }; },
  };
  await drawDoc(pen, doc, accent, logo);
  return b64(await pdf.save());
}
