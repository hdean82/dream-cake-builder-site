// Dream Cake Builder's own email look (not an artist's branding). Matches the sign-in and password emails:
// logo, sprinkle stripes, a friendly kicker line and a mint "help" footer. Light and dark mode safe.
// Copied into each edge function that uses it (deploys need the file next to index.ts).
const SITE = "https://www.dreamcakebuilder.com";
const esc = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
const SERIF = "Fraunces,Georgia,'Times New Roman',serif";
const SANS = "Inter,'Segoe UI',Helvetica,Arial,sans-serif";
const SPR = ["#f77fbd", "#ffd458", "#77d8cf", "#b798e6", "#ffad7d", "#6fb6ef"];
const stripe = () => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>${SPR.map((c) => `<td bgcolor="${c}" height="6" style="height:6px;font-size:1px;line-height:6px">&nbsp;</td>`).join("")}</tr></table>`;
const HEAD = `<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light dark"><meta name="supported-color-schemes" content="light dark"><style>
:root{color-scheme:light dark;supported-color-schemes:light dark}
@media (prefers-color-scheme: dark){.d-bg{background:#1a1116 !important}.d-card{background:#261a21 !important;border-color:#43303b !important}.d-top{background:#2e2028 !important;border-color:#43303b !important}
.d-tx,.d-tx p,.d-tx td,.d-tx li,.d-tx b,.d-tx h1,.d-tx div,.d-tx span,.d-tx a{color:#f2eff1 !important}.d-tx div[style*="background"],.d-tx td[style*="background"]:not([bgcolor]){background:#2e2b31 !important;border-color:#45414a !important}.d-tx .d-mu,.d-mu{color:#c9c3c8 !important}.d-tx .d-ac,.d-ac{color:#f4a9cb !important}
.d-tx blockquote{background:#2e2b31 !important;border-color:#f4a9cb !important;color:#f2eff1 !important}.d-box{background:#2e2b31 !important;border-color:#45414a !important;border-left-color:#f4a9cb !important;color:#e6e1e5 !important}.d-help{background:#1f2b29 !important;border-color:#2f4440 !important}.d-help p,.d-help a{color:#bfe7df !important}.d-ft{color:#a19ba0 !important}.d-logo{background:#fff8e8 !important;border-radius:14px}}
[data-ogsc] .d-tx,[data-ogsc] .d-tx p{color:#f2eff1 !important}[data-ogsc] .d-mu{color:#c9c3c8 !important}[data-ogsc] .d-ac{color:#f4a9cb !important}
[data-ogsb] .d-bg{background:#151416 !important}[data-ogsb] .d-card{background:#222024 !important}
</style></head>`;
export const dcbBtn = (href: string, label: string) => `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:22px 0 4px"><tr><td bgcolor="#c12c7e" style="border-radius:10px;border-bottom:3px solid #9a1b5f"><a href="${href}" style="display:inline-block;border:1px solid #c12c7e;border-radius:10px;padding:12px 22px;font-family:${SANS};font-size:15px;line-height:20px;font-weight:600;color:#ffffff;text-decoration:none">${esc(label)}</a></td></tr></table>`;
export const dcbBox = (html: string) => `<div class="d-box" style="margin:16px 0 0;padding:14px 16px;background:#fff4ed;border:1px solid #eed3e3;border-left:4px solid #c12c7e;border-radius:10px;color:#79536e;font-size:14px;line-height:1.55">${html}</div>`;
export const dcbRows = (rows: [string, string][]) => `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:14px 0 0;font-size:14.5px;line-height:1.5">${rows.map(([k, v]) => `<tr><td class="d-mu" style="padding:4px 16px 4px 0;color:#79536e;vertical-align:top;white-space:nowrap">${esc(k)}</td><td style="padding:4px 0">${v}</td></tr>`).join("")}</table>`;
// o.body is HTML you've already escaped. Keep it short: a sentence or two, then the button.
export function dcbMail(o: { pre?: string; kicker?: string; title: string; body: string; button?: [string, string]; after?: string; help?: boolean; foot?: string }) {
  return `<!doctype html><html lang="en">${HEAD}<body class="d-bg" style="margin:0;padding:22px 10px;background:#fff4ed;font-family:${SANS};color:#4b103d;-webkit-text-size-adjust:100%">
${o.pre ? `<div style="display:none;font-size:1px;line-height:1px;max-height:0;overflow:hidden;mso-hide:all">${esc(o.pre)}</div>` : ""}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center">
<table role="presentation" width="560" cellpadding="0" cellspacing="0" class="d-card" bgcolor="#fffaf5" style="width:100%;max-width:560px;background:#fffaf5;border:1px solid #eed3e3;border-radius:16px;overflow:hidden">
<tr><td>${stripe()}</td></tr>
<tr><td align="center" class="d-top" bgcolor="#fff4ed" style="padding:20px 20px 14px;background:#fff4ed;border-bottom:1px solid #eed3e3"><a href="${SITE}"><img class="d-logo" src="${SITE}/assets/dcb-logo-transparent-609.png" width="230" alt="Dream Cake Builder" style="display:block;width:230px;max-width:80%;height:auto;margin:0 auto;border:0"></a></td></tr>
<tr><td class="d-tx" style="padding:28px 26px 26px;font-size:15.5px;line-height:1.65;color:#79536e">
${o.kicker ? `<p class="d-ac" style="margin:0 0 8px;font-size:12px;font-weight:600;letter-spacing:1.2px;text-transform:uppercase;color:#9a1b5f">${esc(o.kicker)}</p>` : ""}
<h1 style="margin:0 0 12px;font-family:${SERIF};font-size:27px;line-height:1.2;font-weight:600;color:#4b103d">${esc(o.title)}</h1>
${o.body}
${o.button ? dcbBtn(o.button[1], o.button[0]) : ""}
${o.after || ""}
</td></tr>
${o.help === false ? "" : `<tr><td align="center" class="d-help" bgcolor="#dff8f1" style="padding:16px 20px 18px;background:#dff8f1;border-top:1px solid #bfe4dc"><p style="margin:0 0 4px;color:#296960;font-weight:bold;font-size:13.5px">Questions? We're Happy to Help.</p><a href="mailto:support@dreamcakebuilder.com" style="font-size:13px;color:#235c55">support@dreamcakebuilder.com</a><p style="margin:10px 0 0;font-size:12.5px;color:#296960">Follow Along: <a href="https://www.instagram.com/dreamcakebuilder" style="color:#235c55">Instagram</a> · <a href="https://www.tiktok.com/@dreamcakebuilder" style="color:#235c55">TikTok</a></p></td></tr>`}
<tr><td>${stripe()}</td></tr></table>
<p class="d-ft" style="margin:14px 0 0;font-size:11.5px;line-height:1.5;color:#79536e;text-align:center">${o.foot || "Dream Cake Builder · Made for creative cake artists"}</p>
</td></tr></table></body></html>`;
}
