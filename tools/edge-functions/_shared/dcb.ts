// Dream Cake Builder's own email look: The First Day (owner picked it Dec 23, 2026). White page, violet, thin lines, titles left,
// the cake mascot by the name. Demos and the reasons behind it: tools/email/demos, tools/notes/email-demos.md.
// Every function imports THIS file (../_shared/dcb.ts); there are no copies any more. Only for our own emails: what an artist's
// customers get keeps the artist's look (shop-send-email/frame.ts) and must never use this.
// Light and dark: the classes below switch the colors in dark mode, so give any new color one of them.
// Reading text 17px or more, small text 15px or more. Codes and numbers in the plain font (Georgia's numbers bob up and down).
const SITE = "https://www.dreamcakebuilder.com"; // always www: email apps drop pictures that redirect
const IMG = `${SITE}/assets/email/look/`; // live emails already in inboxes load these two pictures: never delete or rename them
const esc = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
export const SERIF = "'Playfair Display',Georgia,'Times New Roman',serif", SANS = "'Source Sans 3',Arial,Helvetica,sans-serif";
export const INK = "#221d29", MUT = "#5d5766", LINE = "#ddd7e5", VIO = "#6d4bb5", SOFT = "#f2effa";
const CSS = `@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@500&family=Source+Sans+3:wght@400;600&display=swap');
:root{color-scheme:light dark;supported-color-schemes:light dark}body{margin:0;padding:0;font-variant-numeric:lining-nums}img{border:0;display:block}.bd a{color:${VIO}}
@media(max-width:620px){.out{padding:22px 20px 30px!important}.stack{display:block!important;width:auto!important;padding-left:0!important;padding-right:0!important;box-sizing:border-box}.gap{padding-top:26px!important}.scr{width:300px!important;height:auto!important}.h1{font-size:36px!important}.h1s{font-size:31px!important}}
@media(prefers-color-scheme:dark){.bg{background:#17131f!important}.ink{color:#f5f1fb!important}.mut{color:#c3bbd0!important}.ln{border-color:#423a51!important}.vi,.bd p a,.bd li a{color:#c6b2f4!important}.qt{border-color:#c6b2f4!important}.warn{color:#ff9d93!important}.btn{background:#7a57c6!important}}`;
const T = (attr = "", style = "") => `<table role="presentation" cellpadding="0" cellspacing="0" border="0" ${attr} style="border-collapse:collapse;${style}">`;
export const dcbGap = (n: number) => `<div style="height:${n}px;line-height:${n}px;font-size:1px">&nbsp;</div>`;
// A paragraph. c: "ink" to read, "mut" for the quieter lines.
export const dcbP = (html: string, c: "ink" | "mut" = "ink", style = "") => `<p class="${c}" style="margin:0 0 14px;font-family:${SANS};font-size:17px;line-height:1.55;color:${c === "ink" ? INK : MUT};${style}">${html}</p>`;
export const dcbLead = (html: string) => dcbP(html, "ink", "font-size:19px;margin-bottom:22px;max-width:540px");
export const dcbH2 = (html: string, style = "") => `<h2 class="ink" style="margin:0;padding:0 0 14px;font-family:${SERIF};font-weight:500;font-size:27px;line-height:1.15;color:${INK};${style}">${html}</h2>`;
export const dcbBtn = (href: string, label: string) => T() + `<tr><td class="btn" bgcolor="${VIO}" align="center" style="background:${VIO};border-radius:6px"><a href="${esc(href)}" style="display:block;padding:15px 26px;font-family:${SANS};font-size:18px;line-height:22px;font-weight:600;color:#ffffff;text-decoration:none">${esc(label)}</a></td></tr></table>`;
// The quiet closing note under a thin line.
export const dcbBox = (html: string) => `<div class="ln mut" style="border-top:1px solid ${LINE};margin-top:32px;padding-top:20px;font-family:${SANS};font-size:17px;line-height:1.55;color:${MUT}">${html}</div>`;
// Someone else's words (a customer's message, a note): a violet line down the left. html already escaped.
export const dcbQuote = (html: string) => `<div class="qt ink" style="margin:4px 0 22px;padding:2px 0 2px 18px;border-left:3px solid ${VIO};font-family:${SANS};font-size:18px;line-height:1.55;color:${INK};white-space:pre-wrap">${html}</div>`;
// Facts in two columns between thin lines. Values are HTML you've already escaped.
export const dcbRows = (rows: [string, string][]) => dcbGap(8) + T('width="100%"') + rows.map(([k, v]) => `<tr><td class="ln mut" width="130" valign="top" style="border-top:1px solid ${LINE};padding:12px 14px 12px 0;font-family:${SANS};font-size:17px;line-height:1.5;color:${MUT}">${esc(k)}</td><td class="ln ink" valign="top" style="border-top:1px solid ${LINE};padding:12px 0;font-family:${SANS};font-size:17px;line-height:1.5;font-weight:600;color:${INK};word-break:break-word">${v}</td></tr>`).join("") + "</table>";
// A list with a thin line above each item, and an optional amount on the right. All HTML already escaped.
export const dcbLines = (items: { main: string; sub?: string; right?: string }[]) => T('width="100%"', "margin-bottom:26px") + items.map((x) => `<tr><td class="ln ink" valign="top" style="border-top:1px solid ${LINE};padding:12px 0;font-family:${SANS};font-size:17px;line-height:1.5;color:${INK}">${x.main}${x.sub ? `<br><span class="mut" style="color:${MUT}">${x.sub}</span>` : ""}</td>${x.right ? `<td class="ln ink" align="right" valign="top" style="border-top:1px solid ${LINE};padding:12px 0 12px 16px;font-family:${SANS};font-size:17px;line-height:1.5;font-weight:600;color:${INK};white-space:nowrap">${x.right}</td>` : ""}</tr>`).join("") + "</table>";
export const dcbWarn = (html: string) => `<p class="warn" style="margin:0 0 18px;font-family:${SANS};font-size:18px;line-height:1.5;color:#b3261e">${html}</p>`;
// Numbered steps with a big violet number, as in the welcome email.
export const dcbSteps = (steps: [string, string][]) => T('width="100%"') + steps.map(([a, b], i) => `<tr><td width="46" valign="top" class="vi" style="font-family:${SERIF};font-size:34px;line-height:1;color:${VIO};padding:0 0 24px">${i + 1}</td><td valign="top" style="padding:3px 0 24px">${dcbP(`<b style="font-weight:600">${esc(a)}</b><br><span class="mut" style="color:${MUT}">${esc(b)}</span>`, "ink", "margin:0")}</td></tr>`).join("") + "</table>";
// The Orders screen (made-up orders) beside some words; it drops under them on phones.
export const dcbBeside = (html: string, w = 242) => T('width="100%"') + `<tr><td class="stack" valign="top">${html}</td><td class="stack gap" width="${w}" valign="top" style="padding-left:34px"><img class="scr" src="${IMG}screen.png" width="${w}" alt="The Today page in Orders, with sample orders" style="width:${w}px;height:auto"></td></tr></table>`;
export const dcbTitle = (title: string) => {
  const n = title.length, z = n <= 34 ? 46 : n <= 60 ? 36 : 31;
  return `<h1 class="ink ${n <= 34 ? "h1" : "h1s"}" style="margin:0;padding:0 0 14px;font-family:${SERIF};font-weight:500;font-size:${z}px;line-height:1.12;letter-spacing:-.01em;color:${INK}">${esc(title)}</h1>`;
};
// dcbShell: the whole email around the inside you give it. foot is one quiet line in the footer (HTML); help false leaves out our support address.
export function dcbShell(inner: string, o: { pre?: string; help?: boolean; foot?: string; title?: string; studio?: boolean } = {}) {
  const a = (u: string, x: string) => `<a href="${u}" class="mut" style="color:${MUT};text-decoration:underline">${x}</a>`;
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light dark"><meta name="supported-color-schemes" content="light dark"><title>${esc(o.title || "Dream Cake Builder")}</title><style>${CSS}</style></head>
<body class="bg" bgcolor="#ffffff" style="margin:0;padding:0;background:#ffffff;-webkit-text-size-adjust:100%">
${o.pre ? `<div style="display:none;font-size:1px;line-height:1px;max-height:0;overflow:hidden;mso-hide:all">${esc(o.pre)}</div>` : ""}
${T('width="100%" class="bg" bgcolor="#ffffff"', "background:#ffffff")}<tr><td class="out" align="left" style="padding:34px 40px 44px">
<!--[if mso]><table role="presentation" width="640"><tr><td><![endif]--><div style="max-width:640px">
${T('width="100%"')}<tr><td class="ln" style="border-bottom:1px solid ${LINE};padding-bottom:18px">${T()}<tr><td width="62" valign="middle"><a href="${SITE}"><img src="${IMG}mascot.png" width="50" height="50" alt="" style="width:50px;height:50px"></a></td><td valign="middle"><a href="${SITE}" class="ink" style="font-family:${SERIF};font-size:24px;line-height:1.1;font-weight:500;color:${INK};text-decoration:none">Dream Cake Builder</a></td></tr></table></td></tr></table>
${dcbGap(30)}<div class="bd ink" style="font-family:${SANS};font-size:17px;line-height:1.55;color:${INK}">${inner}</div>
<div class="ln mut" style="border-top:1px solid ${LINE};padding-top:18px;margin-top:32px;font-family:${SANS};font-size:15px;line-height:1.65;color:${MUT}">${o.studio ? `<b class="ink" style="color:${INK};font-weight:600">Cake Design Studio, Coming Soon.</b><br>` : ""}${o.foot ? o.foot + "<br>" : ""}${a(SITE, "Home")} &nbsp; ${a(SITE + "/help", "Help")} &nbsp; ${a("https://www.instagram.com/dreamcakebuilder", "Instagram")} &nbsp; ${a("https://www.tiktok.com/@dreamcakebuilder", "TikTok")}${o.help === false ? "" : ` &nbsp; ${a("mailto:support@dreamcakebuilder.com", "support@dreamcakebuilder.com")}`}<br>Dream Cake Builder, 2055 E Brooks Rd, Unit #5100, Memphis, TN 38116</div>
</div><!--[if mso]></td></tr></table><![endif]-->
</td></tr></table></body></html>`;
}
// A friendly name for "Hi ___": skips names that are really an email or a username (hdean82). Empty means "Hi there".
export function dcbFirst(name: unknown, email?: string) {
  const n = String(name ?? "").trim(), w = n.split(/\s+/)[0] || "", local = String(email || "").split("@")[0].toLowerCase();
  if (!w || /[@\d_]/.test(w) || (local && w.toLowerCase() === local)) return "";
  return w.charAt(0).toUpperCase() + w.slice(1);
}
// The everyday email: title, words, button, then an optional part under it. body and after are HTML you've already escaped. Keep it short.
export function dcbMail(o: { pre?: string; title: string; body: string; button?: [string, string]; after?: string; help?: boolean; foot?: string }) {
  return dcbShell(`${dcbTitle(o.title)}${o.body}${o.button ? dcbGap(6) + dcbBtn(o.button[1], o.button[0]) : ""}${o.after || ""}`, o);
}
