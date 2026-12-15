// Email a cake artist's website sign-up list (people who used the "Get First Dibs" box). The artist writes it in
// Orders > Your Website > Visitors > Email Your List; it goes out in the artist's name with their reply-to address.
//  Artist (signed in): {action:"test", subject, body, button, address}  -> sends one copy to the artist
//                      {action:"send", subject, body, button, address}  -> sends to everyone still subscribed
//  Server only (x-cron-secret, from the shop_site_signup database function): {action:"welcome", id} -> the thank-you email
//                      to a brand-new sign-up, if the artist hasn't switched it off (Your Website > Visitors). Sent once.
//  Anyone:             GET or POST ?u=<token>                          -> unsubscribes that one person (one-click, from the email)
// Rules: every email carries the artist's mailing address and a one-click unsubscribe link (CAN-SPAM). At most one send a day
// and 8 a month per shop, up to 2,000 people. Deployed as "site-news", verify_jwt off (the function checks the user itself).
import { createClient } from "npm:@supabase/supabase-js@2.118.0";

const SITE = "https://www.dreamcakebuilder.com";
const ORIGINS = new Set(["https://dreamcakebuilder.com", "https://www.dreamcakebuilder.com"]);
const env = (k: string) => Deno.env.get(k) || "";
const keyFrom = (name: string, legacy: string) => { try { return JSON.parse(env(name) || "{}").default || env(legacy); } catch { return env(legacy); } };
const admin = createClient(env("SUPABASE_URL"), keyFrom("SUPABASE_SECRET_KEYS", "SUPABASE_SERVICE_ROLE_KEY"), { auth: { persistSession: false, autoRefreshToken: false } });
const esc = (v: unknown) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
const clean = (v: unknown, n: number) => String(v ?? "").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007f]/g, "").trim().slice(0, n);
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const UNSUB = env("SUPABASE_URL") + "/functions/v1/site-news?u=";

function page(title: string, text: string) {
  return new Response(`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${esc(title)}</title></head><body style="margin:0;min-height:100vh;display:grid;place-items:center;font:17px system-ui,sans-serif;color:#33262a;background:#fffaf9;text-align:center;padding:20px"><div><h1 style="font-size:24px">${esc(title)}</h1><p>${esc(text)}</p></div></body></html>`, { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
}

// The artist's email: their name and color, their words (plain text, kept as paragraphs), one button, then the required footer.
function mailHtml(o: { biz: string; accent: string; subject: string; body: string; button?: [string, string]; first: string; unsub: string; address: string; site: string }) {
  const paras = o.body.split(/\n{2,}/).map((p) => `<p style="margin:0 0 14px">${esc(p).replace(/\n/g, "<br>")}</p>`).join("");
  const hi = o.first ? `<p style="margin:0 0 14px">Hi ${esc(o.first)},</p>` : "";
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="only light"></head>
<body style="margin:0;padding:0;background:#f7f1ef;font-family:Helvetica,Arial,sans-serif;color:#33262a">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:24px 10px">
<table role="presentation" width="560" cellpadding="0" cellspacing="0" style="width:100%;max-width:560px;background:#ffffff;border:1px solid #eadfdc;border-radius:14px;overflow:hidden">
<tr><td style="padding:18px 24px;border-top:5px solid ${o.accent};font-family:Georgia,serif;font-size:22px;color:#33262a"><a href="${o.site}" style="color:#33262a;text-decoration:none">${esc(o.biz)}</a></td></tr>
<tr><td style="padding:6px 24px 4px;font-family:Georgia,serif;font-size:26px;line-height:1.2;color:#33262a">${esc(o.subject)}</td></tr>
<tr><td style="padding:14px 24px 22px;font-size:16px;line-height:1.6;color:#4a3b40">${hi}${paras}
${o.button ? `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:8px 0 0"><tr><td style="border-radius:8px;background:${o.accent}"><a href="${o.button[1]}" style="display:inline-block;padding:13px 22px;font-size:15px;font-weight:bold;color:#ffffff;text-decoration:none">${esc(o.button[0])}</a></td></tr></table>` : ""}
</td></tr>
<tr><td style="padding:16px 24px 20px;border-top:1px solid #eadfdc;font-size:12px;line-height:1.6;color:#8a7a80">You're getting this because you signed up on ${esc(o.biz)}'s website. <a href="${o.unsub}" style="color:#8a7a80">Unsubscribe</a>.${o.address ? `<br>${esc(o.address)}` : ""}<br>Sent with <a href="${SITE}" style="color:#8a7a80">Dream Cake Builder</a></td></tr>
</table></td></tr></table></body></html>`;
}

Deno.serve(async (req) => {
  const url = new URL(req.url);
  // One-click unsubscribe (from the email link or the mail app's own Unsubscribe button).
  const tok = url.searchParams.get("u");
  if (tok !== null) {
    if (!UUID.test(tok)) return page("Link Not Found", "This unsubscribe link isn't complete.");
    await admin.from("shop_site_signups").update({ unsubscribed_at: new Date().toISOString() }).eq("token", tok).is("unsubscribed_at", null);
    return req.method === "POST" ? new Response("ok") : page("You're Unsubscribed", "You won't get these emails anymore. Sorry to see you go!");
  }
  const origin = req.headers.get("origin");
  // Welcome email for a brand-new sign-up (our own database calls this right after the sign-up is saved).
  const secret = String(req.headers.get("x-cron-secret") || "");
  if (!origin && secret.length >= 32 && req.method === "POST") {
    try {
      if ((await admin.rpc("shop_check_cron_secret", { p_secret: secret })).data !== true) return new Response("no", { status: 403 });
      const p = await req.json().catch(() => ({}));
      if (p.action !== "welcome" || !UUID.test(String(p.id || ""))) return new Response("bad", { status: 400 });
      const su: any = (await admin.from("shop_site_signups").update({ welcomed_at: new Date().toISOString() }).eq("id", p.id).is("welcomed_at", null).is("unsubscribed_at", null)
        .gt("created_at", new Date(Date.now() - 36e5).toISOString()).select("business_id,email,first_name,token").maybeSingle()).data;
      if (!su) return new Response("skip");
      const b: any = (await admin.from("shop_businesses").select("name,slug,email,public_info").eq("id", su.business_id).maybeSingle()).data;
      const snap: any = (await admin.from("shop_snapshots").select("data->site").eq("business_id", su.business_id).maybeSingle()).data;
      const W = (snap && snap.site) || {}, wel = W.welcome || {};
      if (!b || wel.on === false) return new Response("off");
      const key = env("RESEND_API_KEY");
      if (!key) return new Response("no key", { status: 503 });
      const biz = clean(b.name, 80) || "Your cake artist", look = b.public_info?.form?.look || {};
      const accent = /^#[0-9a-f]{6}$/i.test(look.accent || "") ? look.accent : "#c12c7e";
      const own: any = (await admin.from("shop_site_domains").select("domain,status").eq("business_id", su.business_id).maybeSingle()).data;
      const site = own && own.status === "active" ? `https://${own.domain}` : `${SITE}/s/${b.slug}`;
      const subject = clean(wel.subject, 120) || `Thanks for Joining ${biz}!`;
      const body = clean(wel.msg, 2000) || `Thank you for signing up! You'll be the first to hear about open dates, holiday pre-orders and specials.\n\nWhenever you're ready for a cake, you can request one right from my website.`;
      const unsub = UNSUB + su.token, first = clean(su.first_name, 40), address = clean(W.mailAddr, 200);
      const r = await fetch("https://api.resend.com/emails", { method: "POST", signal: AbortSignal.timeout(20000), headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
        body: JSON.stringify({ from: `${biz.replace(/[<>"]/g, "")} <hello@dreamcakebuilder.com>`, to: [su.email], subject, ...(b.email ? { reply_to: clean(b.email, 200) } : {}),
          html: mailHtml({ biz, accent, subject, body, button: ["Visit My Website", site], first, unsub, address, site }),
          text: `${first ? `Hi ${first},\n\n` : ""}${body}\n\nVisit my website: ${site}\n\n--\nYou're getting this because you signed up on ${biz}'s website. Unsubscribe: ${unsub}${address ? "\n" + address : ""}`,
          headers: { "List-Unsubscribe": `<${unsub}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" }, tags: [{ name: "kind", value: "site-welcome" }] }) });
      return new Response(r.ok ? "sent" : "fail");
    } catch (e) { console.error("site-news welcome", String((e as any)?.message || e)); return new Response("err", { status: 500 }); }
  }
  const headers: Record<string, string> = { "Content-Type": "application/json", "Cache-Control": "no-store", Vary: "Origin", "Access-Control-Allow-Headers": "authorization, apikey, x-client-info, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS" };
  if (origin && ORIGINS.has(origin)) headers["Access-Control-Allow-Origin"] = origin;
  const reply = (status: number, data: unknown) => new Response(JSON.stringify(data), { status, headers });
  if (origin && !ORIGINS.has(origin)) return reply(403, { error: "Origin not allowed" });
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers });
  if (req.method !== "POST") return reply(405, { error: "POST required" });
  const auth = req.headers.get("authorization") || "";
  if (!auth.startsWith("Bearer ")) return reply(401, { error: "Sign in first" });
  try {
    const { data: u, error: ue } = await admin.auth.getUser(auth.slice(7));
    if (ue || !u.user) return reply(401, { error: "Sign in first" });
    const raw = await req.text();
    if (raw.length > 12000) return reply(413, { error: "That email is too long." });
    const p = raw ? JSON.parse(raw) : {};
    const b: any = (await admin.from("shop_businesses").select("id,name,slug,email,public_info").eq("owner_id", u.user.id).maybeSingle()).data;
    if (!b) return reply(403, { error: "Open Orders once while signed in, then try again." });
    const key = env("RESEND_API_KEY");
    if (!key) return reply(503, { error: "Email isn't set up yet." });
    const subject = clean(p.subject, 120), body = clean(p.body, 4000), address = clean(p.address, 200);
    if (subject.length < 3) return reply(400, { error: "Add a subject." });
    if (body.length < 10) return reply(400, { error: "Write a short message." });
    if (address.length < 8) return reply(400, { error: "Add your mailing address. The law requires it in emails like this (a P.O. Box is fine)." });
    const biz = clean(b.name, 80) || "Your cake artist", look = b.public_info?.form?.look || {};
    const accent = /^#[0-9a-f]{6}$/i.test(look.accent || "") ? look.accent : "#c12c7e";
    const own: any = (await admin.from("shop_site_domains").select("domain,status").eq("business_id", b.id).maybeSingle()).data;
    const site = own && own.status === "active" ? `https://${own.domain}` : `${SITE}/s/${b.slug}`;
    const go = (v: string) => (own && own.status === "active" ? `${site}/?v=${v}` : `${SITE}/site.html?shop=${b.slug}&v=${v}`);
    const BTN: Record<string, [string, string]> = { order: ["Request a Cake", go("order")], preorder: ["Pre-Order Now", go("preorder")], gifts: ["Buy a Gift Card", go("gifts")], dates: ["See Open Dates", go("dates")], site: ["Visit My Website", site] };
    const button = BTN[String(p.button || "")];
    const replyTo = clean(b.email || u.user.email, 200);
    const send = async (batch: any[]) => {
      const r = await fetch("https://api.resend.com/emails/batch", { method: "POST", signal: AbortSignal.timeout(30000), headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" }, body: JSON.stringify(batch) });
      return r.ok;
    };
    const one = (to: string, first: string, token: string) => {
      const unsub = token ? UNSUB + token : SITE;
      return { from: `${biz.replace(/[<>"]/g, "")} <hello@dreamcakebuilder.com>`, to: [to], subject, ...(replyTo ? { reply_to: replyTo } : {}),
        html: mailHtml({ biz, accent, subject, body, button, first, unsub, address, site }),
        text: `${first ? `Hi ${first},\n\n` : ""}${body}${button ? `\n\n${button[0]}: ${button[1]}` : ""}\n\n--\nYou're getting this because you signed up on ${biz}'s website. Unsubscribe: ${unsub}\n${address}`,
        headers: token ? { "List-Unsubscribe": `<${unsub}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" } : {},
        tags: [{ name: "kind", value: "site-news" }] };
    };
    if (p.action === "test") {
      const ok = await send([one(clean(u.user.email, 200), "", "")]);
      return ok ? reply(200, { ok: true, to: u.user.email }) : reply(502, { error: "Couldn't send the test. Try again." });
    }
    if (p.action !== "send") return reply(400, { error: "Unknown action." });
    const since = new Date(Date.now() - 864e5).toISOString(), month = new Date(Date.now() - 30 * 864e5).toISOString();
    const [day, mon] = await Promise.all([
      admin.from("shop_site_news").select("id", { count: "exact", head: true }).eq("business_id", b.id).gt("created_at", since),
      admin.from("shop_site_news").select("id", { count: "exact", head: true }).eq("business_id", b.id).gt("created_at", month)]);
    if ((day.count || 0) >= 1) return reply(429, { error: "You can email your list once a day. Try again tomorrow." });
    if ((mon.count || 0) >= 8) return reply(429, { error: "You've sent 8 emails to your list this month. That's the most for now." });
    const list = (await admin.from("shop_site_signups").select("email,first_name,token").eq("business_id", b.id).is("unsubscribed_at", null).limit(2000)).data || [];
    if (!list.length) return reply(400, { error: "Nobody is on your list yet." });
    const row = (await admin.from("shop_site_news").insert({ business_id: b.id, subject, sent_count: 0 }).select("id").single()).data;
    let sent = 0;
    for (let i = 0; i < list.length; i += 100) {
      const chunk = list.slice(i, i + 100);
      if (await send(chunk.map((x: any) => one(x.email, clean(x.first_name, 40), x.token)))) sent += chunk.length;
    }
    if (row) await admin.from("shop_site_news").update({ sent_count: sent }).eq("id", row.id);
    return reply(200, { ok: true, sent, total: list.length });
  } catch (e) {
    console.error("site-news", String((e as any)?.message || e));
    return reply(500, { error: "Couldn't send just now. Please try again." });
  }
});
