// Dream Cake Builder's own email look (not an artist's branding). Matches the website: pastel pink-lilac-mint page,
// cream rounded card, logo + tagline header, plum serif title, rose button, light footer with text links.
// LIGHT ONLY on purpose: no dark-mode rules, solid bgcolors everywhere, so Apple Mail keeps it cream and pink.
// Copied into each edge function that uses it (deploys need the file next to index.ts).
const SITE = "https://www.dreamcakebuilder.com";
const esc = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
const SERIF = "Fraunces,Georgia,'Times New Roman',serif";
const SANS = "Inter,'Segoe UI',Helvetica,Arial,sans-serif";
const HEAD = `<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="only light"><meta name="supported-color-schemes" content="light"><style>:root{color-scheme:only light;supported-color-schemes:light}</style></head>`;
export const dcbBtn = (href: string, label: string) => `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:24px 0 4px"><tr><td bgcolor="#c12c7e" style="border-radius:10px;background:#c12c7e"><a href="${href}" style="display:inline-block;padding:13px 24px;font-family:${SANS};font-size:15px;line-height:20px;font-weight:600;color:#ffffff;text-decoration:none">${esc(label)}</a></td></tr></table>`;
export const dcbBox = (html: string) => `<div style="margin:18px 0 0;padding:14px 16px;background:#fff4ed;border:1px solid #f0d9e6;border-radius:10px;color:#79536e;font-size:14px;line-height:1.55">${html}</div>`;
export const dcbRows = (rows: [string, string][]) => `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:14px 0 0;font-size:14.5px;line-height:1.5">${rows.map(([k, v]) => `<tr><td style="padding:4px 16px 4px 0;color:#79536e;vertical-align:top;white-space:nowrap">${esc(k)}</td><td style="padding:4px 0">${v}</td></tr>`).join("")}</table>`;
const link = (h: string, t: string, c = "#4b103d") => `<a href="${h}" style="color:${c};text-decoration:none">${t}</a>`;
// o.body is HTML you've already escaped. Keep it short: a sentence or two, then the button.
export function dcbMail(o: { pre?: string; kicker?: string; title: string; body: string; button?: [string, string]; after?: string; help?: boolean; foot?: string }) {
  return `<!doctype html><html lang="en">${HEAD}<body bgcolor="#f9e4f0" style="margin:0;padding:0;background:#f9e4f0;font-family:${SANS};color:#4b103d;-webkit-text-size-adjust:100%">
${o.pre ? `<div style="display:none;font-size:1px;line-height:1px;max-height:0;overflow:hidden;mso-hide:all">${esc(o.pre)}</div>` : ""}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" bgcolor="#f9e4f0" style="padding:26px 10px;background-color:#f9e4f0;background-image:linear-gradient(160deg,#fde3f0,#ece4fa 55%,#dff8f1)">
<table role="presentation" width="560" cellpadding="0" cellspacing="0" bgcolor="#fffaf9" style="width:100%;max-width:560px;background:#fffaf9;border:1px solid #f0d9e6;border-radius:18px;overflow:hidden">
<tr><td bgcolor="#fffaf9" style="padding:14px 18px;background:#fffaf9;border-bottom:1px solid #f0d9e6"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="left" valign="middle"><a href="${SITE}"><img src="${SITE}/assets/dcb-logo-transparent-609.png" width="170" alt="Dream Cake Builder" style="display:block;width:170px;max-width:100%;height:auto;border:0"></a></td><td align="right" valign="middle" style="font-family:${SERIF};font-size:12.5px;line-height:1.3;font-weight:600;color:#79536e">See It Before<br>You Bake It.</td></tr></table></td></tr>
<tr><td bgcolor="#fffaf9" style="padding:30px 26px 0;background:#fffaf9">${o.kicker ? `<p style="margin:0 0 8px;font-size:12px;letter-spacing:1.2px;text-transform:uppercase;font-weight:600;color:#9a1b5f">${esc(o.kicker)}</p>` : ""}<h1 style="margin:0;font-family:${SERIF};font-size:30px;line-height:1.16;font-weight:500;color:#4b103d">${esc(o.title)}</h1></td></tr>
<tr><td bgcolor="#fffaf9" style="padding:16px 26px 26px;background:#fffaf9;font-size:15.5px;line-height:1.65;color:#79536e">
${o.body}
${o.button ? dcbBtn(o.button[1], o.button[0]) : ""}
${o.after || ""}
</td></tr>
<tr><td bgcolor="#fffaf9" style="padding:20px 26px 22px;background:#fffaf9;border-top:1px solid #f0d9e6"><p style="margin:0 0 8px;font-family:${SERIF};font-size:16px;color:#4b103d">Dream <span style="color:#c12c7e">Cake</span> Builder</p><p style="margin:0 0 10px;font-size:13.5px;color:#79536e">Made for creative cake artists.</p><p style="margin:0;font-size:13px;line-height:1.9;color:#79536e">${link(SITE, "Home")} &nbsp; ${link(SITE + "/studio", "Studio")} &nbsp; ${link(SITE + "/contact", "Contact")} &nbsp; ${link("https://www.instagram.com/dreamcakebuilder", "Instagram")} &nbsp; ${link("https://www.tiktok.com/@dreamcakebuilder", "TikTok")}${o.help === false ? "" : `<br>${link("mailto:support@dreamcakebuilder.com", "support@dreamcakebuilder.com", "#79536e")} &middot; &copy; ${new Date().getFullYear()}`}<br>Dream Cake Builder &middot; 2055 E Brooks Rd, Unit #5100, Memphis, TN 38116</p>${o.foot ? `<p style="margin:12px 0 0;font-size:11.5px;line-height:1.5;color:#79536e">${o.foot}</p>` : ""}</td></tr></table>
</td></tr></table></body></html>`;
}
