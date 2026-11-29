// Sends an email from a cake artist's Orders page through Resend.
// The artist must be signed in and have artist access. Mail goes out from
// "<Business name> <hello@dreamcakebuilder.com>" with replies going to the artist.
// If the artist added a logo, it is embedded at the top of the email (inline image, cid:logo).
import { createClient } from "npm:@supabase/supabase-js@2.118.0";

const ORIGINS = new Set([
  "https://dreamcakebuilder.com",
  "https://www.dreamcakebuilder.com",
]);
const okOrigin = (o: string | null) =>
  !!o && (ORIGINS.has(o) || /^https:\/\/[a-z0-9-]+(\.[a-z0-9-]+)?\.pages\.dev$/.test(o));
const EMAIL = /^[^@\s<>",;]+@[^@\s<>",;]+\.[^@\s<>",;]+$/;
const DAILY_LIMIT = 150;
const LOGO = /^data:image\/(png|jpeg);base64,([A-Za-z0-9+/=]+)$/;

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));

// Keeps the email in its light pink colors when the customer's phone or mail app is in dark mode
// (Apple Mail, iOS Mail and Outlook honor this; apps that still force dark mode keep text readable).
const HEAD = `<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light only"><meta name="supported-color-schemes" content="light only"><style>:root{color-scheme:light only;supported-color-schemes:light only}</style></head>`;

function html(text: string, biz: string, accent: string, logo: boolean) {
  const body = esc(text)
    .replace(/(https:\/\/[^\s<]+)/g, '<a href="$1" style="color:' + accent + '">$1</a>')
    .split(/\n{2,}/).map((p) => `<p style="margin:0 0 14px">${p.replace(/\n/g, "<br>")}</p>`).join("");
  const head = logo
    ? `<div style="text-align:center;margin:0 0 16px"><img src="cid:logo" alt="${esc(biz)}" style="max-height:72px;max-width:220px;height:auto;width:auto;display:inline-block;border:0"></div>`
    : `<div style="font-family:Georgia,serif;font-size:20px;font-weight:600;color:${accent};margin-bottom:14px">${esc(biz)}</div>`;
  return `<!doctype html><html lang="en" style="color-scheme:light only">${HEAD}<body bgcolor="#fff4ed" style="margin:0;background:#fff4ed;padding:24px 12px;font-family:Inter,Arial,sans-serif;color:#4b103d;color-scheme:light only">
<div style="max-width:560px;margin:0 auto;background:#fffaf5;border:1px solid #eed3e3;border-radius:16px;padding:24px 22px;font-size:15px;line-height:1.55;color:#4b103d">
${head}${body}</div>
<p style="text-align:center;font-size:11px;color:#79536e;margin:14px 0 0">Sent with Dream Cake Builder</p></body></html>`;
}

Deno.serve(async (req) => {
  const origin = req.headers.get("Origin");
  const headers: Record<string, string> = { "Content-Type": "application/json", "Cache-Control": "no-store", Vary: "Origin" };
  if (okOrigin(origin)) {
    headers["Access-Control-Allow-Origin"] = origin!;
    headers["Access-Control-Allow-Headers"] = "authorization, apikey, content-type, x-client-info";
    headers["Access-Control-Allow-Methods"] = "GET, POST, OPTIONS";
  }
  const respond = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers });
  if (origin && !okOrigin(origin)) return respond(403, { error: "forbidden" });
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers });
  const key = Deno.env.get("RESEND_API_KEY");
  if (req.method === "GET") return respond(200, { enabled: !!key });
  if (req.method !== "POST") return respond(405, { error: "method" });

  const bearer = req.headers.get("Authorization") || "";
  if (!/^Bearer [\w.-]+$/.test(bearer)) return respond(401, { error: "Sign in first" });

  let p: any;
  try {
    const raw = await req.text();
    if (raw.length > 420000) return respond(400, { error: "That email is too long" });
    p = JSON.parse(raw);
  } catch { return respond(400, { error: "Bad request" }); }

  const to = String(p?.to || "").trim().toLowerCase();
  const subject = String(p?.subject || "").replace(/[\r\n]+/g, " ").trim().slice(0, 200);
  const text = String(p?.text || "").slice(0, 20000);
  const template = String(p?.template || "custom").slice(0, 40);
  const dedupe = String(p?.dedupe || "").slice(0, 120);
  const accent = /^#[0-9a-fA-F]{6}$/.test(p?.accent) ? p.accent : "#c12c7e";
  const lm = typeof p?.logo === "string" && p.logo.length < 400000 ? p.logo.match(LOGO) : null;
  if (!EMAIL.test(to) || to.length > 254) return respond(400, { error: "Check the customer's email address" });
  if (!subject || !text.trim()) return respond(400, { error: "Add a subject and a message" });
  if (!key) return respond(503, { error: "Email sending isn't switched on yet" });

  const url = Deno.env.get("SUPABASE_URL")!;
  const user = createClient(url, Deno.env.get("SUPABASE_ANON_KEY")!, {
    global: { headers: { Authorization: bearer } }, auth: { persistSession: false, autoRefreshToken: false },
  });
  const admin = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false, autoRefreshToken: false } });

  try {
    const auth = await user.auth.getUser(bearer.slice(7));
    const uid = auth.data.user?.id;
    if (auth.error || !uid) return respond(401, { error: "Sign in first" });
    const access = await user.rpc("dcb_has_artist_access");
    if (access.error || access.data !== true) return respond(403, { error: "Sending email needs an artist plan" });
    const biz = await admin.from("shop_businesses").select("id,name,email,bcc_me").eq("owner_id", uid).maybeSingle();
    if (biz.error) throw biz.error;
    if (!biz.data) return respond(409, { error: "Open Orders once while signed in, then try again" });
    const b = biz.data;

    const since = new Date(Date.now() - 86400000).toISOString();
    const count = await admin.from("shop_email_log").select("id", { count: "exact", head: true }).eq("business_id", b.id).gte("created_at", since);
    if ((count.count || 0) >= DAILY_LIMIT) return respond(429, { error: "Daily email limit reached. Try again tomorrow" });

    const name = (b.name || "Your cake artist").replace(/[<>"\\,;:\r\n]/g, "").trim().slice(0, 60) || "Your cake artist";
    const replyTo = (b.email && EMAIL.test(b.email)) ? b.email : auth.data.user!.email;
    const mail: Record<string, unknown> = {
      from: `${name} <hello@dreamcakebuilder.com>`,
      to: [to], subject, text, html: html(text, name, accent, !!lm),
      tags: [{ name: "kind", value: "shop" }],
    };
    if (lm) mail.attachments = [{ filename: lm[1] === "png" ? "logo.png" : "logo.jpg", content: lm[2], content_type: "image/" + lm[1], content_id: "logo" }];
    if (replyTo) mail.reply_to = replyTo;
    if ((p?.copy === true || b.bcc_me) && replyTo && replyTo.toLowerCase() !== to) mail.bcc = [replyTo];

    const log = await admin.from("shop_email_log").insert({ business_id: b.id, template_key: template, to_email: to, subject, status: "queued", dedupe_key: dedupe || null }).select("id").single();
    if (log.error) throw log.error;

    const r = await fetch("https://api.resend.com/emails", {
      method: "POST", signal: AbortSignal.timeout(10000),
      headers: { Authorization: "Bearer " + key, "Content-Type": "application/json", "Idempotency-Key": "shop/" + log.data.id },
      body: JSON.stringify(mail),
    });
    const out = await r.json().catch(() => ({}));
    if (!r.ok) {
      await admin.from("shop_email_log").update({ status: "failed", error: String(out?.message || r.status).slice(0, 300) }).eq("id", log.data.id);
      return respond(502, { error: "The email didn't go through. Please try again" });
    }
    await admin.from("shop_email_log").update({ status: "sent", resend_id: out?.id || null }).eq("id", log.data.id);
    return respond(200, { status: "sent", id: log.data.id });
  } catch (_e) {
    return respond(500, { error: "Something went wrong. Please try again" });
  }
});
