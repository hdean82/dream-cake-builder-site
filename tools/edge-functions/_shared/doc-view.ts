// The same quote and invoice pages as the emailed PDF, as pictures for the preview and print in Orders. Built into assets/dcb-docview.js (tools/build-docview.mjs).
// DCBDoc.pages(doc, accent, logo) gives back one <svg> per page.
import { cleanDoc, drawDoc, type Face, type Pen } from "./doc-draw.ts";
import { BODY, BOLD, DISP } from "./pdf-fonts.ts";

const FAM: Record<Face, string> = { reg: "DCB Doc", bold: "DCB Doc Bold", disp: "DCB Doc Display" };
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]!)), n = (v: number) => +v.toFixed(2);
let ready: Promise<unknown> | null = null;
const fonts = () => ready ||= Promise.all(([["reg", BODY], ["bold", BOLD], ["disp", DISP]] as [Face, string][]).map(async ([f, b]) => { const x = new FontFace(FAM[f], Uint8Array.from(atob(b), (c) => c.charCodeAt(0))); await x.load(); (document as any).fonts.add(x); }));

async function pages(raw: unknown, accent: string, logo: string) {
  await fonts();
  const g = document.createElement("canvas").getContext("2d")!, W: Record<Face, Record<string, number>> = { reg: {}, bold: {}, disp: {} }, out: string[] = [];
  const add = (s: string) => { out[out.length - 1] += s; };
  const pen: Pen = {
    width: (f, t, s) => { let w = 0; for (const c of t) { if (W[f][c] == null) { g.font = `1000px "${FAM[f]}"`; W[f][c] = g.measureText(c).width; } w += W[f][c]; } return w * s / 1000; },
    page: () => { out.push(""); },
    // textLength holds each line to its PDF width, so small letters never spread into the words beside them (seen in WebKit at phone size)
    text: (t, x, y, s, f, c) => { const w = pen.width(f, t, s); if (w > 0) add(`<text x="${n(x)}" y="${n(y)}" font-size="${n(s)}" font-family="${FAM[f]}" fill="${c}"${[...t].length > 1 ? ` textLength="${n(w)}"` : ""}>${esc(t)}</text>`); },
    path: (d, o) => add(`<path d="${esc(d)}"${o.x || o.y || o.k ? ` transform="translate(${n(o.x || 0)} ${n(o.y || 0)}) scale(${+(o.k || 1).toFixed(4)})"` : ""} fill="${o.fill || "none"}"${o.stroke ? ` stroke="${o.stroke}" stroke-width="${o.w || 1}"${o.cap ? ' stroke-linecap="round"' : ""}` : ""}${o.op != null ? ` opacity="${o.op}"` : ""}/>`),
    image: (p, x, y, w, h) => add(`<image href="${esc(p.ref)}" x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}"/>`),
    load: (type, b64) => new Promise((ok) => { const i = new Image(), ref = `data:image/${type === "png" ? "png" : "jpeg"};base64,${b64}`; i.onload = () => ok(i.naturalWidth ? { w: i.naturalWidth, h: i.naturalHeight, ref } : null); i.onerror = () => ok(null); i.src = ref; }),
  };
  const doc = cleanDoc(raw)!, l = /^data:image\/(png|jpeg);base64,([A-Za-z0-9+/=]+)$/.exec(logo || "");
  await drawDoc(pen, doc, accent, l ? { type: l[1] === "png" ? "png" : "jpg", b64: l[2] } : null);
  return out.map((s, i) => `<svg class="docpg" viewBox="0 0 612 792" role="img" aria-label="${esc(`${doc.title}${doc.no ? " #" + doc.no : ""}, page ${i + 1} of ${out.length}`)}">${s}</svg>`);
}
(globalThis as any).DCBDoc = { pages };
