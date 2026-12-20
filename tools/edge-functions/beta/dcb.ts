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
// Header and footer pictures come from tools/email/build.py (pink sprinkle band, the 3D mascot, pink frosting drips).
const HDR = `${SITE}/assets/email/header-1120.png?v=1`, FOOT = `${SITE}/assets/email/foot-1120.png?v=1`;
// dcbShell: the whole card around rows you give it (<tr>...</tr>). Used by dcbMail and by the beta function's emails.
export function dcbShell(rows: string, o: { pre?: string; help?: boolean; foot?: string } = {}) {
  return `<!doctype html><html lang="en">${HEAD}<body bgcolor="#f9e4f0" style="margin:0;padding:0;background:#f9e4f0;font-family:${SANS};color:#4b103d;-webkit-text-size-adjust:100%">
${o.pre ? `<div style="display:none;font-size:1px;line-height:1px;max-height:0;overflow:hidden;mso-hide:all">${esc(o.pre)}</div>` : ""}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" bgcolor="#f9e4f0" style="padding:24px 10px;background-color:#f9e4f0;background-image:linear-gradient(160deg,#fde3f0,#ece4fa 55%,#dff8f1)">
<table role="presentation" width="560" cellpadding="0" cellspacing="0" bgcolor="#fffaf9" style="width:100%;max-width:560px;background:#fffaf9;border:1px solid #f0d9e6;border-radius:20px;overflow:hidden">
<tr><td bgcolor="#f9d6e7" style="padding:0;background:#f9d6e7;line-height:0;font-size:0"><a href="${SITE}"><img src="${HDR}" width="560" alt="Dream Cake Builder" style="display:block;width:100%;max-width:560px;height:auto;border:0"></a></td></tr>
${rows}
<tr><td bgcolor="#fffaf9" style="padding:4px 0 0;background:#fffaf9;line-height:0;font-size:0"><img src="${FOOT}" width="560" alt="" style="display:block;width:100%;max-width:560px;height:auto;border:0"></td></tr>
<tr><td bgcolor="#fffaf9" align="center" style="padding:8px 26px 24px;background:#fffaf9;text-align:center"><p style="margin:0 0 4px;font-family:${SERIF};font-size:18px;color:#4b103d">Dream <span style="color:#c12c7e">Cake</span> Builder</p><p style="margin:0 0 12px;font-size:13.5px;color:#79536e">Made with love (and a lot of buttercream) for cake artists.</p><p style="margin:0;font-size:13px;line-height:1.9;color:#79536e">${link(SITE, "Home")} &nbsp;·&nbsp; ${link(SITE + "/studio", "Studio")} &nbsp;·&nbsp; ${link(SITE + "/help", "Help")} &nbsp;·&nbsp; ${link("https://www.instagram.com/dreamcakebuilder", "Instagram")} &nbsp;·&nbsp; ${link("https://www.tiktok.com/@dreamcakebuilder", "TikTok")}${o.help === false ? "" : `<br>${link("mailto:support@dreamcakebuilder.com", "support@dreamcakebuilder.com", "#9a1b5f")} &middot; &copy; ${new Date().getFullYear()}`}<br><span style="font-size:12px">Dream Cake Builder &middot; 2055 E Brooks Rd, Unit #5100, Memphis, TN 38116</span></p>${o.foot ? `<p style="margin:12px 0 0;font-size:11.5px;line-height:1.5;color:#79536e">${o.foot}</p>` : ""}</td></tr></table>
</td></tr></table></body></html>`;
}
// A friendly name for "Hi ___": skips names that are really an email or a username (hdean82). Empty means "Hi there".
export function dcbFirst(name: unknown, email?: string) {
  const n = String(name ?? "").trim(), w = n.split(/\s+/)[0] || "", local = String(email || "").split("@")[0].toLowerCase();
  if (!w || /[@\d_]/.test(w) || (local && w.toLowerCase() === local)) return "";
  return w.charAt(0).toUpperCase() + w.slice(1);
}
// o.body is HTML you've already escaped. Keep it short: a sentence or two, then the button.
export function dcbMail(o: { pre?: string; kicker?: string; title: string; body: string; button?: [string, string]; after?: string; help?: boolean; foot?: string }) {
  return dcbShell(`<tr><td bgcolor="#fffaf9" align="center" style="padding:8px 28px 0;background:#fffaf9;text-align:center"><p style="margin:0 0 8px;font-size:11.5px;letter-spacing:1.4px;text-transform:uppercase;font-weight:600;color:#c12c7e">${esc(o.kicker || "Dream Cake Builder")}</p><h1 style="margin:0;font-family:${SERIF};font-size:30px;line-height:1.16;font-weight:500;color:#4b103d">${esc(o.title)}</h1></td></tr>
<tr><td bgcolor="#fffaf9" style="padding:16px 28px 26px;background:#fffaf9;font-size:15.5px;line-height:1.65;color:#79536e">
${o.body}
${o.button ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center">${dcbBtn(o.button[1], o.button[0])}</td></tr></table>` : ""}
${o.after || ""}
</td></tr>`, o);
}
