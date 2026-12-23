// The violet look for customer emails that are more than plain words: request copy, gift vouchers, Find My Orders, an artist's email list.
// The page around them is shop-send-email/frame.ts, the same one every other customer email uses. Our own emails use dcb.ts, not this.
import { btn, cleanBrand, frame, tone, type Brand } from "../shop-send-email/frame.ts";
export type Look = { accent: string; brand: Brand | null; logo: Record<string, string> | null };
const esc = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
const HEX = /^#[0-9a-fA-F]{6}$/, LOGO = /^data:image\/(png|jpeg);base64,([A-Za-z0-9+/=]+)$/;
// The artist's own color, email branding (Business) and logo, read the same way as sendAuto in shop-notify.
export async function lookOf(admin: any, businessId: string, st: any, accent = ""): Promise<Look> {
  const a = HEX.test(accent) && accent.toLowerCase() !== "#c12c7e" ? accent : HEX.test(st?.doc?.accent || "") ? st.doc.accent : "#c12c7e";
  const lm = st?.emailLogo !== false && typeof st?.doc?.logo === "string" && st.doc.logo.length < 400000 ? st.doc.logo.match(LOGO) : null;
  let brand: Brand | null = null;
  if (st?.emailBrand && typeof st.emailBrand === "object" && st.emailBrand.on !== false && (await admin.rpc("shop_has_business", { p_business: businessId })).data === true) brand = cleanBrand(st.emailBrand);
  return { accent: a, brand, logo: lm ? { filename: lm[1] === "png" ? "logo.png" : "logo.jpg", content: lm[2], content_type: "image/" + lm[1], content_id: "logo" } : null };
}
export const plainLook = (): Look => ({ accent: "#6d4bb5", brand: null, logo: null });
export function kit(k: Look) {
  const b = k.brand, acc = b?.btn || k.accent, on = b?.card || b?.bg || "#ffffff", ink = b?.ink || "#221d29", mu = b?.ink || "#625c6b";
  const n = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)), line = b?.ink ? "#" + n(ink).map((v, i) => Math.round(n(on)[i] + (v - n(on)[i]) * .15).toString(16).padStart(2, "0")).join("") : "#e9e5ee";
  const set = b?.font || b?.gfont || b?.hfont, hf = b?.hfont ? `'${b.hfont}',${b.font === "sans" || b.font === "round" ? "'Trebuchet MS',Helvetica,Arial,sans-serif" : "Georgia,serif"}` : set ? "inherit" : "'Playfair Display',Georgia,serif", c = tone(acc, on);
  return { acc, line, mu, c,
    h: (t: string) => `<h1 style="margin:0 0 14px;font-family:${hf};font-size:26px;line-height:1.25;font-weight:${set ? 600 : 500}">${esc(t)}</h1>`,
    p: (html: string) => `<p style="margin:0 0 14px">${html}</p>`,
    small: (html: string) => `<p class="e-mu" style="margin:0 0 14px;font-size:15px;color:${mu}">${html}</p>`,
    row: (l: string, v: string) => `<div class="e-rule" style="border-top:1px solid ${line};padding:10px 0"><span class="e-mu" style="font-size:15px;color:${mu}">${esc(l)}</span><br>${esc(v)}</div>`,
    button: (href: string, label: string) => `<p style="margin:20px 0">${btn(esc(href), label, acc)}</p>`,
    page: (biz: string, inner: string, foot: string, pre = "", logo = !!k.logo) => frame({ accent: acc, biz, logo, brand: b, inner, foot, pre }) };
}
