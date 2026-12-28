// Sends an email from a cake artist's Orders page through Resend.
// The artist must be signed in and have artist access. Mail goes out from
// "<Business name> <hello@dreamcakebuilder.com>" (or from the artist's own verified domain on the Business plan)
// with replies going to the artist.
// If the artist added a logo, it is embedded at the top of the email (inline image, cid:logo).
import { createClient } from "npm:@supabase/supabase-js@2.118.0";
import { bodyHtml, cleanBrand, frame, type Brand } from "./frame.ts";
import { careCardPdf, cleanCard, cleanDoc, docPdf, fileAttachments } from "./attach.ts";
import { exportLayout } from "../_shared/invoice-guard.ts";

const ORIGINS = new Set([
  "https://dreamcakebuilder.com",
  "https://www.dreamcakebuilder.com",
]);
const okOrigin = (o: string | null) =>
  !!o && (ORIGINS.has(o) || /^https:\/\/[a-z0-9-]+(\.[a-z0-9-]+)?\.pages\.dev$/.test(o));
const EMAIL = /^[^@\s<>",;]+@[^@\s<>",;]+\.[^@\s<>",;]+$/;
const DAILY_LIMIT = 150;
// Abuse guards (keeps our sending reputation clean so one bad account can't get us blocked by Yahoo, AOL, Gmail).
const HOURLY_LIMIT = 40;
const NEW_DAYS = 7;          // accounts younger than this are "new"
const NEW_DAILY_LIMIT = 15;  // total emails per day for a new account
const NEW_RECIPIENTS = 8;    // distinct recipients per day for a new account
const HOUR_FAILS = 5;        // this many failed sends in an hour pauses sending
const NEW_LINK_OK = /^(?:[a-z0-9-]+\.)*(?:dreamcakebuilder\.com|pages\.dev)$/i; // links a new account may include
function badLink(text: string): string | null {
  for (const m of text.matchAll(/https?:\/\/[^\s<>"')]+/gi)) {
    let host = "";
    try { host = new URL(m[0]).hostname; } catch { return m[0]; }
    if (!NEW_LINK_OK.test(host)) return host;
  }
  return null;
}
const LOGO = /^data:image\/(png|jpeg);base64,([A-Za-z0-9+/=]+)$/;

function html(text: string, biz: string, accent: string, logo: boolean, brand: Brand | null, pro = false) {
  const acc = brand?.btn || accent;
  return frame({ accent: acc, biz, logo, brand, inner: bodyHtml(text, acc, brand?.card || brand?.bg || "#ffffff"), foot: pro ? "" : "Sent with 🎂 Dream Cake Builder", pre: text.replace(/\s+/g, " ").slice(0, 110) });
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
    if (raw.length > 1400000) return respond(400, { error: "That email is too long" });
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
  // Up to 5 extra people from the order (partner, paying parent, planner).
  const cc = [...new Set<string>((Array.isArray(p?.cc) ? p.cc : []).map((x: unknown) => String(x || "").trim().toLowerCase()).filter((e: string) => EMAIL.test(e) && e.length <= 254 && e !== to))].slice(0, 5);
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
    const access = await user.rpc("dcb_has_orders_access");
    if (access.error || access.data !== true) return respond(403, { error: "Sending email comes with the Orders plan" });
    const biz = await admin.from("shop_businesses").select("id,name,email,bcc_me,created_at").eq("owner_id", uid).maybeSingle();
    if (biz.error) throw biz.error;
    if (!biz.data) return respond(409, { error: "Open Orders once while signed in, then try again" });
    const b = biz.data;

    // Guard 1: the sign-in email must be verified.
    if (!auth.data.user!.email_confirmed_at) return respond(403, { error: "Confirm your email address first, then try sending again" });
    const isNew = Date.now() - new Date(b.created_at).getTime() < NEW_DAYS * 86400000;

    const since = new Date(Date.now() - 86400000).toISOString();
    const log24 = await admin.from("shop_email_log").select("to_email,status").eq("business_id", b.id).gte("created_at", since).limit(2000);
    if (log24.error) throw log24.error;
    const rows = log24.data || [];
    if (rows.length >= DAILY_LIMIT) return respond(429, { error: "Daily email limit reached. Try again tomorrow" });
    // Guard 2: hourly limit, and a pause if sends keep failing (bounces or blocks).
    const hourAgo = new Date(Date.now() - 3600000).toISOString();
    const lastHour = await admin.from("shop_email_log").select("status").eq("business_id", b.id).gte("created_at", hourAgo).limit(500);
    const hr = lastHour.data || [];
    if (hr.length >= HOURLY_LIMIT) return respond(429, { error: "You've sent a lot of emails this hour. Please wait a bit and try again" });
    if (hr.filter((r: any) => r.status === "failed").length >= HOUR_FAILS) return respond(429, { error: "Sending is paused for a little while because several emails didn't go through. Contact support@dreamcakebuilder.com if this continues" });
    // Guard 3: new accounts get a small daily cap, few new recipients, and only Dream Cake Builder links.
    if (isNew) {
      if (rows.length >= NEW_DAILY_LIMIT) return respond(429, { error: "New accounts can send " + NEW_DAILY_LIMIT + " emails a day for the first week. Try again tomorrow" });
      const seen = new Set(rows.map((r: any) => String(r.to_email || "").toLowerCase()));
      if ([to, ...cc].filter((e) => !seen.has(e)).length + seen.size > NEW_RECIPIENTS) return respond(429, { error: "New accounts can email up to " + NEW_RECIPIENTS + " different customers a day for the first week" });
      const bad = badLink(text);
      if (bad) return respond(400, { error: "For your first week, emails can only link to Dream Cake Builder pages (remove the link to " + bad.slice(0, 60) + ")" });
    }

    const name = (b.name || "Your cake artist").replace(/[<>"\\,;:\r\n]/g, "").trim().slice(0, 60) || "Your cake artist";
    const replyTo = (b.email && EMAIL.test(b.email)) ? b.email : auth.data.user!.email;
    // Business plan: the artist's email branding (colors, fonts, header) and their own sending domain.
    const isBiz = (await admin.rpc("shop_has_business", { p_business: b.id })).data === true;
    const brand = p?.brand && isBiz ? cleanBrand(p.brand) : null;
    const dom = isBiz ? (await admin.from("shop_mail_domains").select("domain,from_local,status").eq("business_id", b.id).maybeSingle()).data : null;
    const fromAddr = dom && dom.status === "verified" ? `${dom.from_local}@${dom.domain}` : "hello@dreamcakebuilder.com";
    const mail: Record<string, unknown> = {
      from: `${name} <${fromAddr}>`,
      to: [to], subject, text, html: html(text, name, accent, !!lm, brand, isBiz),
      tags: [{ name: "kind", value: "shop" }],
    };
    if (cc.length) mail.cc = cc;
    if (lm) mail.attachments = [{ filename: lm[1] === "png" ? "logo.png" : "logo.jpg", content: lm[2], content_type: "image/" + lm[1], content_id: "logo" }];
    // The artist's attachments (their own files), the order's care card and the quote or invoice, as PDFs.
    const extra: any[] = await fileAttachments(admin, b.id, p?.files);
    const logoImg = lm ? { type: lm[1] === "png" ? "png" : "jpg", b64: lm[2] } : null;
    const careCard = cleanCard(p?.card);
    if (careCard) extra.push({ filename: "Care Card.pdf", content: await careCardPdf(careCard, brand?.btn || accent, logoImg), content_type: "application/pdf" });
    const dd = cleanDoc(p?.doc);
    if (dd) dd.layout = await exportLayout(admin, uid, p.doc.layout); // the plan decides the style, not the request
    if (dd) extra.push({ filename: `${dd.title}${dd.no ? " #" + dd.no : ""}.pdf`, content: await docPdf(dd, accent !== "#c12c7e" ? accent : brand?.btn || accent, logoImg), content_type: "application/pdf" });
    if (extra.length) mail.attachments = [...((mail.attachments as any[]) || []), ...extra];
    if (replyTo) mail.reply_to = replyTo;
    if ((p?.copy === true || b.bcc_me) && replyTo && replyTo.toLowerCase() !== to) mail.bcc = [replyTo];

    const log = await admin.from("shop_email_log").insert({ business_id: b.id, template_key: template, to_email: to, subject, status: "queued", dedupe_key: dedupe || null }).select("id").single();
    if (log.error) throw log.error;

    const post = (m: Record<string, unknown>) => fetch("https://api.resend.com/emails", {
      method: "POST", signal: AbortSignal.timeout(25000),
      headers: { Authorization: "Bearer " + key, "Content-Type": "application/json", "Idempotency-Key": "shop/" + log.data.id + (m.from === mail.from ? "" : "/dcb") },
      body: JSON.stringify(m),
    });
    let r = await post(mail);
    let out = await r.json().catch(() => ({}));
    // If the artist's own domain stopped working, send from Dream Cake Builder instead of not at all.
    if (!r.ok && fromAddr !== "hello@dreamcakebuilder.com" && [403, 422].includes(r.status)) {
      const m2 = { ...mail, from: `${name} <hello@dreamcakebuilder.com>` };
      r = await post(m2);
      out = await r.json().catch(() => ({}));
    }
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
