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
  return { bg: c(b.bg), card: c(b.card), ink: c(b.ink), btn: c(b.btn), font: FONTS[b.font] ? b.font : "", header: b.header === "left" ? "left" : "center",
    phone: s(b.phone, 30), website: s(b.website, 80).replace(/^https?:\/\//i, ""), instagram: s(b.instagram, 40).replace(/^@/, "").replace(/[^A-Za-z0-9._]/g, ""),
    facebook: s(b.facebook, 60).replace(/^https?:\/\/(www\.)?facebook\.com\//i, "").replace(/[^A-Za-z0-9.\-_]/g, ""), hideBadge: !!b.hideBadge, gfont: gf(b.gfont), hfont: gf(b.hfont) };
}
const HEAD = `<head><meta name="color-scheme" content="light dark"><meta name="supported-color-schemes" content="light dark"><style>
:root{color-scheme:light dark;supported-color-schemes:light dark}
a{text-decoration:underline}
@media (prefers-color-scheme: dark){
.e-bg{background:#151416 !important}.e-card{background:#222024 !important;border-color:#3a373d !important}
.e-tx,.e-tx p,.e-tx td{color:#f2eff1 !important}.e-mu{color:#c9c3c8 !important}.e-ac{color:#f4a9cb !important}
.e-ft{color:#a19ba0 !important}.e-lg{background:#fffaf5 !important;padding:4px 8px !important}.e-rule{border-color:#3a373d !important}
.e-tx p,.e-tx div,.e-tx span,.e-tx td,.e-tx li,.e-tx b,.e-tx strong,.e-tx h1,.e-tx h2,.e-tx a{color:#f2eff1 !important}.e-tx .e-mu{color:#c9c3c8 !important}.e-tx .e-ac{color:#f4a9cb !important}.e-tx a.e-btn{color:#ffffff !important}
.e-tx div[style*="background"],.e-tx td[style*="background"],.e-tx p[style*="background"],.e-tx blockquote{background:#2e2b31 !important;border-color:#45414a !important}}
[data-ogsc] .e-tx,[data-ogsc] .e-tx p{color:#f2eff1 !important}[data-ogsc] .e-mu{color:#c9c3c8 !important}[data-ogsc] .e-ac{color:#f4a9cb !important}[data-ogsc] .e-ft{color:#a19ba0 !important}
[data-ogsb] .e-bg{background:#151416 !important}[data-ogsb] .e-card{background:#222024 !important}
</style></head>`;
export const btn = (href: string, label: string, accent: string) => `<a class="e-btn" href="${href}" style="display:inline-block;background:${accent};color:#ffffff;text-decoration:none;padding:12px 20px;border-radius:12px;font-weight:600;font-size:15px;mso-padding-alt:0">${esc(label)}</a>`;
// Plain text -> paragraphs. A line like "Pay online: https://…" becomes a button; other links stay links.
export function bodyHtml(text: string, accent: string) {
  return text.split(/\n{2,}/).map((para) => {
    const lines = para.split("\n").map((ln) => {
      if (/^\s*[\u2500\u2014_-]{3,}\s*$/.test(ln)) return `<span class="e-rule" style="display:block;border-top:1px solid #eed3e3;margin:4px 0 10px;height:0;font-size:0;line-height:0"></span>`;
      const m = ln.match(/^\s*([^:\n]{2,40}):\s*(https:\/\/\S+)\s*$/);
      if (m) return `<span style="display:block;margin:6px 0">${btn(m[2], m[1].trim().replace(/\b\w/g, (c) => c.toUpperCase()), accent)}</span>`;
      return esc(ln).replace(/(https:\/\/[^\s<]+)/g, `<a class="e-ac" href="$1" style="color:${accent}">$1</a>`);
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
  return `<div class="e-rule" style="border-top:1px solid #eed3e3;margin:6px 0 4px;padding:12px 0 4px;font-size:13.5px;line-height:1.6"><b>${esc(biz)}</b>${bits.length ? "<br>" + bits.join(" · ") : ""}${soc.length ? "<br>" + soc.join(" · ") : ""}</div>`;
}
export function frame(o: { accent: string; biz: string; logo: boolean; inner: string; foot: string; pre?: string; brand?: Brand | null }) {
  const b: Brand = o.brand || {};
  // Google Fonts show in Apple Mail and iPhone Mail; Gmail and Outlook use the safe font after it.
  const fams = [...new Set([b.gfont, b.hfont].filter(Boolean))] as string[];
  const link = fams.length ? `<link href="https://fonts.googleapis.com/css2?${fams.map((f) => "family=" + f.replace(/ /g, "+")).join("&")}&display=swap" rel="stylesheet">` : "";
  const bg = b.bg || "#fff4ed", card = b.card || "#fffaf5", ink = b.ink || "#4b103d", font = (b.gfont ? `'${b.gfont}',` : "") + (FONTS[b.font || ""] || FONTS.sans), left = b.header === "left";
  const name = `<span class="e-ac" style="font-family:${b.hfont ? `'${b.hfont}',` + (b.font === "sans" || b.font === "round" ? FONTS[b.font] : FONTS.serif) : b.font === "sans" || b.font === "round" ? font : FONTS.serif};font-size:22px;font-weight:700;color:${o.accent}">${esc(o.biz)}</span>`;
  const top = o.logo
    ? (left ? `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 0 18px"><tr><td class="e-lg" style="border-radius:12px"><img src="cid:logo" alt="${esc(o.biz)}" style="max-height:52px;max-width:140px;height:auto;width:auto;display:block;border:0"></td><td style="padding-left:12px">${name}</td></tr></table>`
      : `<div style="text-align:center;margin:0 0 18px"><span class="e-lg" style="display:inline-block;border-radius:14px"><img src="cid:logo" alt="${esc(o.biz)}" style="max-height:72px;max-width:220px;height:auto;width:auto;display:block;border:0"></span></div>`)
    : `<div style="margin:0 0 16px;text-align:${left ? "left" : "center"}">${name}</div>`;
  const sig = o.brand ? signature(o.biz, b, o.accent) : "";
  const foot = o.brand && b.hideBadge ? "" : o.foot;
  return `<!doctype html><html lang="en">${HEAD.replace("<style>", link + "<style>")}<body class="e-bg" style="margin:0;padding:0;background:${bg}">
${o.pre ? `<div style="display:none;max-height:0;overflow:hidden;opacity:0">${esc(o.pre)}</div>` : ""}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" class="e-bg" style="background:${bg}"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="560" cellpadding="0" cellspacing="0" class="e-card" style="max-width:560px;width:100%;background:${card};border:1px solid #eed3e3;border-radius:18px;overflow:hidden">
<tr><td style="height:6px;line-height:6px;font-size:0;background:${o.accent}">&nbsp;</td></tr>
<tr><td class="e-tx" style="padding:24px 24px 10px;font-family:${font};font-size:15.5px;line-height:1.6;color:${ink}">${top}${o.inner}${sig}</td></tr>
</table>
${foot ? `<p class="e-ft" style="font-family:Inter,Helvetica,Arial,sans-serif;text-align:center;font-size:11.5px;line-height:1.5;color:#79536e;margin:14px 0 0">${foot}</p>` : ""}
</td></tr></table></body></html>`;
}
