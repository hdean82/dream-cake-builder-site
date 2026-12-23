// Shared by shop-send-email and shop-notify (deployed with each), and copied into shop.html for the live preview.
const esc = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
// Business plan email branding (checked on the server before it's used).
export type Brand = { bg?: string; card?: string; ink?: string; btn?: string; font?: string; header?: string; phone?: string; website?: string; instagram?: string; facebook?: string; hideBadge?: boolean; gfont?: string; hfont?: string };
const HEX = /^#[0-9a-fA-F]{6}$/;
const FONTS: Record<string, string> = { serif: "Georgia,'Times New Roman',serif", sans: "Inter,Helvetica,Arial,sans-serif", round: "'Trebuchet MS','Avenir Next',Verdana,sans-serif" };
export function cleanBrand(b: any): Brand | null {
  if (!b || typeof b !== "object") return null;
  const s = (v: unknown, n: number) => typeof v === "string" ? v.replace(/[<>"\r\n]/g, "").trim().slice(0, n) : "";
  const c = (v: unknown) => typeof v === "string" && HEX.test(v) ? v : "";
  const gf = (v: unknown) => typeof v === "string" && /^[A-Za-z0-9 ]{2,40}$/.test(v.trim()) ? v.trim() : "";
  return { bg: c(b.bg), card: c(b.card), ink: c(b.ink), btn: c(b.btn), font: FONTS[b.font] ? b.font : "", header: b.header === "left" || b.header === "center" ? b.header : "",
    phone: s(b.phone, 30), website: s(b.website, 80).replace(/^https?:\/\//i, ""), instagram: s(b.instagram, 40).replace(/^@/, "").replace(/[^A-Za-z0-9._]/g, ""),
    facebook: s(b.facebook, 60).replace(/^https?:\/\/(www\.)?facebook\.com\//i, "").replace(/[^A-Za-z0-9.\-_]/g, ""), hideBadge: !!b.hideBadge, gfont: gf(b.gfont), hfont: gf(b.hfont) };
}
// #c12c7e is the old default nobody picked, so it shows as our violet (a picked pink is saved as #c22c7e). Keep the same as accSet in quote.html.
// b: the button, o: the words on it, t: links and other colored words, dark enough to read on the page.
const rgb = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const hex = (v: number[]) => "#" + v.map((x) => Math.round(x).toString(16).padStart(2, "0")).join("");
const lum = (c: string) => rgb(c).map((v) => v / 255).map((v) => v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4).reduce((a, v, i) => a + v * [.2126, .7152, .0722][i], 0);
const onC = (a: string, b: string) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
export function tone(accent: string, on = "#ffffff") {
  const a = HEX.test(accent || "") && accent.toLowerCase() !== "#c12c7e" ? accent : "#6d4bb5";
  let t = a;
  const up = lum(on) < .18;
  for (let i = 0; i < 60 && onC(t, on) < 4.6; i++) t = hex(rgb(t).map((v) => up ? v + (255 - v) * .08 : Math.floor(v * .94)));
  const w = onC(a, "#ffffff") >= 4.5, k = onC(a, "#221d29") >= 4.5;
  let b = a;
  if (!w && !k) while (onC(b, "#ffffff") < 4.6) b = hex(rgb(b).map((v) => Math.floor(v * .94)));
  return { b, o: w || !k ? "#ffffff" : "#221d29", t };
}
const HEAD = `<head><meta name="color-scheme" content="light only"><meta name="supported-color-schemes" content="light"><style>
:root{color-scheme:light only;supported-color-schemes:light}
a{text-decoration:underline}
[data-ogsc] .e-tx,[data-ogsc] .e-tx p{color:#f2eff1 !important}[data-ogsc] .e-mu{color:#c9c3c8 !important}[data-ogsc] .e-ac{color:#c9b6f2 !important}[data-ogsc] .e-nm{color:#f2eff1 !important}[data-ogsc] .e-ft{color:#a19ba0 !important}
[data-ogsb] .e-bg{background:#151416 !important}[data-ogsb] .e-card{background:#222024 !important}
</style></head>`;
export const btn = (href: string, label: string, accent: string) => { const c = tone(accent); return `<a class="e-btn" href="${href}" style="display:inline-block;background:${c.b};color:${c.o};text-decoration:none;padding:14px 24px;border-radius:6px;font-weight:600;font-size:17px;line-height:1.25;mso-padding-alt:0">${esc(label)}</a>`; };
// "View and approve your quote here" -> "View and Approve Your Quote Here": small words stay small, except first and last.
const SMALL = /^(a|an|the|and|but|or|at|by|in|of|on|to|for|from|with)$/i;
const title = (t: string) => t.trim().split(/\s+/).map((w, i, A) => i && i < A.length - 1 && SMALL.test(w) ? w.toLowerCase() : w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
// Plain text -> paragraphs. A line like "Pay online: https://…" becomes a button; other links stay links.
export function bodyHtml(text: string, accent: string, on = "#ffffff") {
  const link = tone(accent, on).t;
  return text.split(/\n{2,}/).map((para) => {
    const lines = para.split("\n").map((ln) => {
      if (/^\s*[\u2500\u2014_-]{3,}\s*$/.test(ln)) return `<span class="e-rule" style="display:block;border-top:1px solid #e9e5ee;margin:4px 0 10px;height:0;font-size:0;line-height:0"></span>`;
      const m = ln.match(/^\s*([^:\n]{2,40}):\s*(https:\/\/\S+)\s*$/);
      if (m) return `<span style="display:block;margin:6px 0">${btn(m[2], title(m[1]), accent)}</span>`;
      return esc(ln).replace(/(https:\/\/[^\s<]+)/g, `<a class="e-ac" href="$1" style="color:${link}">$1</a>`);
    });
    return `<p style="margin:0 0 14px">${lines.join("<br>").replace(/(class="e-rule"[^>]*><\/span>)<br>/g, "$1")}</p>`;
  }).join("");
}
function signature(biz: string, b: Brand, accent: string) {
  const bits: string[] = [];
  if (b.phone) bits.push(esc(b.phone));
  if (b.website) bits.push(`<a class="e-ac" href="https://${esc(b.website)}" style="color:${accent}">${esc(b.website)}</a>`);
  const soc: string[] = [];
  if (b.instagram) soc.push(`<a class="e-ac" href="https://instagram.com/${esc(b.instagram)}" style="color:${accent}">Instagram</a>`);
  if (b.facebook) soc.push(`<a class="e-ac" href="https://facebook.com/${esc(b.facebook)}" style="color:${accent}">Facebook</a>`);
  if (!bits.length && !soc.length) return "";
  return `<div class="e-rule" style="border-top:1px solid #e9e5ee;margin:6px 0 4px;padding:12px 0 4px;font-size:15px;line-height:1.6"><b>${esc(biz)}</b>${bits.length ? "<br>" + bits.join(" · ") : ""}${soc.length ? "<br>" + soc.join(" · ") : ""}</div>`;
}
export function frame(o: { accent: string; biz: string; logo: boolean; inner: string; foot: string; pre?: string; brand?: Brand | null }) {
  const b: Brand = { ...(o.brand || {}) };
  // Nothing picked: the same fonts as our quote page.
  if (!b.font) { b.gfont ||= "Source Sans 3"; b.hfont ||= "Playfair Display"; }
  // Google Fonts show in Apple Mail and iPhone Mail; Gmail and Outlook use the safe font after it.
  const fams = [...new Set([b.gfont, b.hfont].filter(Boolean))] as string[];
  const link = fams.length ? `<link href="https://fonts.googleapis.com/css2?${fams.map((f) => "family=" + f.replace(/ /g, "+") + (f === "Source Sans 3" ? ":wght@400;600" : f === "Playfair Display" ? ":wght@500" : "")).join("&")}&display=swap" rel="stylesheet">` : "";
  const bg = b.bg || "#ffffff", card = b.card || bg, ink = b.ink || "#221d29", font = (b.gfont ? `'${b.gfont}',` : "") + (FONTS[b.font || ""] || FONTS.sans), left = b.header !== "center";
  // A message box only shows when the artist picked a box color that is different from the background.
  const box = card.toLowerCase() !== bg.toLowerCase(), c = tone(o.accent, card), line = !b.ink || !HEX.test(ink) ? "#e9e5ee" : hex(rgb(ink).map((v, i) => rgb(card)[i] + (v - rgb(card)[i]) * .15));
  const nameFont = b.hfont ? `'${b.hfont}',` + (b.font === "sans" || b.font === "round" ? FONTS[b.font] : FONTS.serif) : b.font === "sans" || b.font === "round" ? font : FONTS.serif;
  const name = `<span class="${box ? "e-ac" : "e-nm"}" style="font-family:${nameFont};font-size:${o.logo ? 24 : 30}px;line-height:1.2;font-weight:${b.hfont && b.hfont !== "Playfair Display" ? 600 : 500};color:${box ? c.t : ink}">${esc(o.biz)}</span>`;
  const rule = box ? "margin:0 0 18px" : `margin:0 0 22px;padding:0 0 18px;border-bottom:1px solid ${line}`;
  const top = o.logo
    ? (left ? `<div class="e-rule" style="${rule}"><table role="presentation" cellpadding="0" cellspacing="0"><tr><td class="e-lg" style="border-radius:8px"><img src="cid:logo" alt="${esc(o.biz)}" style="max-height:52px;max-width:140px;height:auto;width:auto;display:block;border:0"></td><td style="padding-left:14px">${name}</td></tr></table></div>`
      : `<div class="e-rule" style="${rule};text-align:center"><span class="e-lg" style="display:inline-block;border-radius:8px"><img src="cid:logo" alt="${esc(o.biz)}" style="max-height:72px;max-width:220px;height:auto;width:auto;display:block;border:0"></span></div>`)
    : `<div class="e-rule" style="${rule};text-align:${left ? "left" : "center"}">${name}</div>`;
  const sig = o.brand ? signature(o.biz, b, c.t) : "";
  const foot = o.brand && b.hideBadge ? "" : o.foot;
  return `<!doctype html><html lang="en">${HEAD.replace("<style>", link + "<style>")}<body class="e-bg" style="margin:0;padding:0;background:${bg}">
${o.pre ? `<div style="display:none;max-height:0;overflow:hidden;opacity:0">${esc(o.pre)}</div>` : ""}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" class="e-bg" style="background:${bg}"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="560" cellpadding="0" cellspacing="0" class="e-card" style="max-width:560px;width:100%;background:${card}${box ? `;border:1px solid ${line};border-radius:8px;overflow:hidden` : ""}">
${box ? `<tr><td style="height:6px;line-height:6px;font-size:0;background:${c.b}">&nbsp;</td></tr>\n` : ""}<tr><td class="e-tx" style="padding:${box ? "24px 24px 10px" : "8px 12px 10px"};font-family:${font};font-size:17px;line-height:1.6;color:${ink}">${top}${o.inner}${sig}</td></tr>
</table>
${foot ? `<table role="presentation" width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%"><tr><td style="padding:${box ? "14px 24px 0" : "10px 12px 0"}"><p class="e-ft e-rule" style="margin:0;font-family:${font};font-size:15px;line-height:1.5;text-align:${left ? "left" : "center"};color:${b.ink && b.bg ? tone(hex(rgb(ink).map((v, i) => v + (rgb(bg)[i] - v) * .25)), bg).t : "#625c6b"}${box ? "" : `;border-top:1px solid ${line};padding-top:16px`}">${foot}</p></td></tr></table>` : ""}
</td></tr></table></body></html>`;
}
