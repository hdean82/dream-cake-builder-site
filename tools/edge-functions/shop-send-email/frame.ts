// Shared by shop-send-email and shop-notify (deployed with each).
const esc = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
// Branded email frame: works in light and dark mode (Apple Mail, iOS adaptive dark mode, Outlook), and in apps that invert colors.
const HEAD = `<head><meta name="color-scheme" content="light dark"><meta name="supported-color-schemes" content="light dark"><style>
:root{color-scheme:light dark;supported-color-schemes:light dark}
a{text-decoration:underline}
@media (prefers-color-scheme: dark){
.e-bg{background:#151416 !important}.e-card{background:#222024 !important;border-color:#3a373d !important}
.e-tx,.e-tx p,.e-tx td{color:#f2eff1 !important}.e-mu{color:#c9c3c8 !important}.e-ac{color:#f4a9cb !important}
.e-ft{color:#a19ba0 !important}.e-lg{background:#fffaf5 !important}.e-rule{border-color:#3a373d !important}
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
      const m = ln.match(/^\s*([^:\n]{2,40}):\s*(https:\/\/\S+)\s*$/);
      if (m) return `<span style="display:block;margin:6px 0">${btn(m[2], m[1].trim().replace(/\b\w/g, (c) => c.toUpperCase()), accent)}</span>`;
      return esc(ln).replace(/(https:\/\/[^\s<]+)/g, `<a class="e-ac" href="$1" style="color:${accent}">$1</a>`);
    });
    return `<p style="margin:0 0 14px">${lines.join("<br>")}</p>`;
  }).join("");
}
export function frame(o: { accent: string; biz: string; logo: boolean; inner: string; foot: string; pre?: string }) {
  const top = o.logo
    ? `<div style="text-align:center;margin:0 0 18px"><span class="e-lg" style="display:inline-block;background:#fffaf5;border-radius:14px;padding:6px 10px"><img src="cid:logo" alt="${esc(o.biz)}" style="max-height:72px;max-width:220px;height:auto;width:auto;display:block;border:0"></span></div>`
    : `<div class="e-ac" style="font-family:Georgia,'Times New Roman',serif;font-size:22px;font-weight:700;color:${o.accent};margin:0 0 16px;text-align:center">${esc(o.biz)}</div>`;
  return `<!doctype html><html lang="en">${HEAD}<body class="e-bg" style="margin:0;padding:0;background:#fff4ed">
${o.pre ? `<div style="display:none;max-height:0;overflow:hidden;opacity:0">${esc(o.pre)}</div>` : ""}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" class="e-bg" style="background:#fff4ed"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="560" cellpadding="0" cellspacing="0" class="e-card" style="max-width:560px;width:100%;background:#fffaf5;border:1px solid #eed3e3;border-radius:18px;overflow:hidden">
<tr><td style="height:6px;line-height:6px;font-size:0;background:${o.accent}">&nbsp;</td></tr>
<tr><td class="e-tx" style="padding:24px 24px 10px;font-family:Inter,Helvetica,Arial,sans-serif;font-size:15.5px;line-height:1.6;color:#4b103d">${top}${o.inner}</td></tr>
</table>
<p class="e-ft" style="font-family:Inter,Helvetica,Arial,sans-serif;text-align:center;font-size:11.5px;line-height:1.5;color:#79536e;margin:14px 0 0">${o.foot}</p>
</td></tr></table></body></html>`;
}
