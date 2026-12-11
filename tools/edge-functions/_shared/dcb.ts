// Dream Cake Builder's own email look (not an artist's branding). Matches the sign-in and password emails:
// logo, sprinkle stripes, a friendly kicker line and a mint "help" footer. Light and dark mode safe.
// Copied into each edge function that uses it (deploys need the file next to index.ts).
const SITE = "https://www.dreamcakebuilder.com";
const esc = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
const SPR = ["#f77fbd", "#ffd458", "#77d8cf", "#b798e6", "#ffad7d", "#6fb6ef"];
const stripe = () => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>${SPR.map((c) => `<td bgcolor="${c}" height="6" style="height:6px;font-size:1px;line-height:6px">&nbsp;</td>`).join("")}</tr></table>`;
const HEAD = `<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light dark"><meta name="supported-color-schemes" content="light dark"><style>
:root{color-scheme:light dark;supported-color-schemes:light dark}
@media (prefers-color-scheme: dark){.d-bg{background:#151416 !important}.d-card{background:#222024 !important;border-color:#3a373d !important}.d-top{background:#2a2730 !important}
.d-tx,.d-tx p,.d-tx td,.d-tx li,.d-tx b,.d-tx h1,.d-tx div,.d-tx span,.d-tx a{color:#f2eff1 !important}.d-tx div[style*="background"],.d-tx td[style*="background"]:not([bgcolor]){background:#2e2b31 !important;border-color:#45414a !important}.d-tx .d-mu,.d-mu{color:#c9c3c8 !important}.d-tx .d-ac,.d-ac{color:#f4a9cb !important}
.d-tx blockquote{background:#2e2b31 !important;border-color:#f4a9cb !important;color:#f2eff1 !important}.d-box{background:#2e2b31 !important;border-color:#45414a !important;color:#e6e1e5 !important}.d-help{background:#1f2b29 !important;border-color:#2f4440 !important}.d-help p,.d-help a{color:#bfe7df !important}.d-ft{color:#a19ba0 !important}.d-logo{background:#fff8e8 !important;border-radius:14px}}
[data-ogsc] .d-tx,[data-ogsc] .d-tx p{color:#f2eff1 !important}[data-ogsc] .d-mu{color:#c9c3c8 !important}[data-ogsc] .d-ac{color:#f4a9cb !important}
[data-ogsb] .d-bg{background:#151416 !important}[data-ogsb] .d-card{background:#222024 !important}
</style></head>`;
export const dcbBtn = (href: string, label: string) => `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:22px 0 4px"><tr><td bgcolor="#b51e72" style="border-radius:14px;border-bottom:4px solid #85144f"><a href="${href}" style="display:inline-block;border:2px solid #b51e72;border-radius:14px;padding:13px 22px;font-size:15.5px;line-height:20px;font-weight:bold;color:#ffffff;text-decoration:none">${esc(label)}</a></td></tr></table>`;
export const dcbBox = (html: string) => `<div class="d-box" style="margin:16px 0 0;padding:14px 16px;background:#f3edfc;border:1px solid #ded1ee;border-radius:14px;color:#66516f;font-size:14px;line-height:1.55">${html}</div>`;
export const dcbRows = (rows: [string, string][]) => `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:14px 0 0;font-size:14.5px;line-height:1.5">${rows.map(([k, v]) => `<tr><td class="d-mu" style="padding:4px 16px 4px 0;color:#8a6a80;vertical-align:top;white-space:nowrap">${esc(k)}</td><td style="padding:4px 0">${v}</td></tr>`).join("")}</table>`;
// o.body is HTML you've already escaped. Keep it short: a sentence or two, then the button.
export function dcbMail(o: { pre?: string; kicker?: string; title: string; body: string; button?: [string, string]; after?: string; help?: boolean; foot?: string }) {
  return `<!doctype html><html lang="en">${HEAD}<body class="d-bg" style="margin:0;padding:22px 10px;background:#f5edfb;font-family:'Trebuchet MS',Arial,sans-serif;color:#472417;-webkit-text-size-adjust:100%">
${o.pre ? `<div style="display:none;font-size:1px;line-height:1px;max-height:0;overflow:hidden;mso-hide:all">${esc(o.pre)}</div>` : ""}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center">
<table role="presentation" width="560" cellpadding="0" cellspacing="0" class="d-card" bgcolor="#ffffff" style="width:100%;max-width:560px;background:#ffffff;border:1px solid #e6c7df;border-radius:24px;overflow:hidden">
<tr><td>${stripe()}</td></tr>
<tr><td align="center" class="d-top" bgcolor="#fff8e8" style="padding:18px 20px 12px;background:#fff8e8"><a href="${SITE}"><img class="d-logo" src="${SITE}/assets/dcb-logo-transparent-609.png" width="230" alt="Dream Cake Builder" style="display:block;width:230px;max-width:80%;height:auto;margin:0 auto;border:0"></a></td></tr>
<tr><td class="d-tx" style="padding:26px 26px 24px;font-size:15.5px;line-height:1.6;color:#69575f">
${o.kicker ? `<p class="d-ac" style="margin:0 0 8px;font-size:12.5px;font-weight:bold;letter-spacing:.5px;color:#a01e65">${esc(o.kicker)}</p>` : ""}
<h1 style="margin:0 0 12px;font-size:26px;line-height:1.2;color:#472417">${esc(o.title)}</h1>
${o.body}
${o.button ? dcbBtn(o.button[1], o.button[0]) : ""}
${o.after || ""}
</td></tr>
${o.help === false ? "" : `<tr><td align="center" class="d-help" bgcolor="#dff8f1" style="padding:16px 20px 18px;background:#dff8f1;border-top:1px solid #bfe4dc"><p style="margin:0 0 4px;color:#296960;font-weight:bold;font-size:13.5px">Questions? We're Happy to Help.</p><a href="mailto:support@dreamcakebuilder.com" style="font-size:13px;color:#235c55">support@dreamcakebuilder.com</a><p style="margin:10px 0 0;font-size:12.5px;color:#296960">Follow Along: <a href="https://www.instagram.com/dreamcakebuilder" style="color:#235c55">Instagram</a> · <a href="https://www.tiktok.com/@dreamcakebuilder" style="color:#235c55">TikTok</a></p></td></tr>`}
<tr><td>${stripe()}</td></tr></table>
<p class="d-ft" style="margin:14px 0 0;font-size:11.5px;line-height:1.5;color:#8a6a80;text-align:center">${o.foot || "Dream Cake Builder · Made for creative cake artists"}</p>
</td></tr></table></body></html>`;
}
