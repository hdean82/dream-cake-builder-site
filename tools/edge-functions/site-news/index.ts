// Email a cake artist's website sign-up list (people who used the "Get First Dibs" box). The artist writes it in
// Orders > Your Website > Visitors > Email Your List; it goes out in the artist's name with their reply-to address.
//  Artist (signed in): {action:"test", subject, body, button, address}  -> sends one copy to the artist
//                      {action:"send", subject, body, button, address}  -> sends to everyone still subscribed
//  Server only (x-cron-secret, from the shop_site_signup database function): {action:"welcome", id} -> the thank-you email
//                      to a brand-new sign-up, if the artist hasn't switched it off (Your Website > Visitors). Sent once.
//  Anyone:             POST ?u=<token>  -> unsubscribes that one person (unsubscribe.html, or the mail app's own button)
//                      GET ?u=<token>   -> opens unsubscribe.html. Opening a link never unsubscribes: mail scanners open every link.
// Rules: every email carries the artist's mailing address and a one-click unsubscribe link (CAN-SPAM). At most one send a day
// and 8 a month per shop, up to 2,000 people. Deployed as "site-news", verify_jwt off (the function checks the user itself).
import { createClient } from "npm:@supabase/supabase-js@2.118.0";
import { kit, type Look, lookOf } from "../_shared/look.ts";

const SITE = "https://www.dreamcakebuilder.com";
const ORIGINS = new Set(["https://dreamcakebuilder.com", "https://www.dreamcakebuilder.com"]);
const env = (k: string) => Deno.env.get(k) || "";
const keyFrom = (name: string, legacy: string) => { try { return JSON.parse(env(name) || "{}").default || env(legacy); } catch { return env(legacy); } };
const admin = createClient(env("SUPABASE_URL"), keyFrom("SUPABASE_SECRET_KEYS", "SUPABASE_SERVICE_ROLE_KEY"), { auth: { persistSession: false, autoRefreshToken: false } });
const esc = (v: unknown) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
const clean = (v: unknown, n: number) => String(v ?? "").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007f]/g, "").trim().slice(0, n);
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const UNSUB = env("SUPABASE_URL") + "/functions/v1/site-news?u=", UNSUB_PAGE = SITE + "/unsubscribe?u=";

// The artist's email: their name and color, their words (plain text, kept as paragraphs), one button, then the required footer.
function mailHtml(o: { biz: string; look: Look; subject: string; body: string; button?: [string, string]; first: string; unsub: string; address: string; site: string }) {
  const k = kit(o.look), a = (href: string, t: string) => `<a class="e-ft" href="${esc(href)}" style="color:inherit">${esc(t)}</a>`, badge = !o.look.brand?.hideBadge;
  const paras = o.body.split(/\n{2,}/).map((p) => k.p(esc(p).replace(/\n/g, "<br>"))).join("");
  // The way out of the list and the mailing address always show, also when an artist hides our name.
  const foot = `You're getting this because you signed up on ${a(o.site, `${o.biz}'s website`)}. ${a(o.unsub, "Unsubscribe")}.${o.address ? `<br>${esc(o.address)}` : ""}${badge ? `<br>Sent with ${a(SITE, "Dream Cake Builder")}` : ""}`;
  const look = { ...o.look, brand: o.look.brand ? { ...o.look.brand, hideBadge: false } : null };
  return kit(look).page(o.biz, k.h(o.subject) + (o.first ? k.p(`Hi ${esc(o.first)},`) : "") + paras + (o.button ? k.button(o.button[1], o.button[0]) : ""), foot, "", false);
}

Deno.serve(async (req) => {
  const url = new URL(req.url);
  // One-click unsubscribe (from the email link or the mail app's own Unsubscribe button).
  const tok = url.searchParams.get("u");
  if (tok !== null) {
    if (req.method === "GET" || req.method === "HEAD") return new Response(null, { status: 302, headers: { Location: UNSUB_PAGE + encodeURIComponent(tok), "Cache-Control": "no-store" } });
    const o = req.headers.get("origin") || "", H: Record<string, string> = { "Cache-Control": "no-store", Vary: "Origin", ...(ORIGINS.has(o) ? { "Access-Control-Allow-Origin": o, "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "content-type" } : {}) };
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: H });
    if (req.method !== "POST" || !UUID.test(tok)) return new Response("bad", { status: 400, headers: H });
    const { error } = await admin.from("shop_site_signups").update({ unsubscribed_at: new Date().toISOString() }).eq("token", tok).is("unsubscribed_at", null);
    return error ? new Response("try again", { status: 503, headers: H }) : new Response("ok", { headers: H });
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
      const snap: any = (await admin.from("shop_snapshots").select("data->site, settings:data->settings").eq("business_id", su.business_id).maybeSingle()).data;
      const W = (snap && snap.site) || {}, wel = W.welcome || {};
      if (!b || wel.on === false) return new Response("off");
      const key = env("RESEND_API_KEY");
      if (!key) return new Response("no key", { status: 503 });
      const biz = clean(b.name, 80) || "Your cake artist", look = b.public_info?.form?.look || {};
      const mine = await lookOf(admin, su.business_id, snap?.settings || {}, look.accent);
      const own: any = (await admin.from("shop_site_domains").select("domain,status").eq("business_id", su.business_id).maybeSingle()).data;
      const site = own && own.status === "active" ? `https://${own.domain}` : `${SITE}/s/${b.slug}`;
      const subject = clean(wel.subject, 120) || `Thanks for Joining ${biz}!`;
      const body = clean(wel.msg, 2000) || `Thank you for signing up! You'll be the first to hear about open dates, holiday pre-orders and specials.\n\nWhenever you're ready for a cake, you can request one right from my website.`;
      const unsub = UNSUB + su.token, first = clean(su.first_name, 40), address = clean(W.mailAddr, 200);
      const r = await fetch("https://api.resend.com/emails", { method: "POST", signal: AbortSignal.timeout(20000), headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
        body: JSON.stringify({ from: `${biz.replace(/[<>"]/g, "")} <hello@dreamcakebuilder.com>`, to: [su.email], subject, ...(b.email ? { reply_to: clean(b.email, 200) } : {}),
          html: mailHtml({ biz, look: mine, subject, body, button: ["Visit My Website", site], first, unsub: UNSUB_PAGE + su.token, address, site }),
          text: `${first ? `Hi ${first},\n\n` : ""}${body}\n\nVisit my website: ${site}\n\n--\nYou're getting this because you signed up on ${biz}'s website. Unsubscribe: ${UNSUB_PAGE + su.token}${address ? "\n" + address : ""}`,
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
    const tr = await admin.rpc("dcb_tier_for", { p_user: u.user.id });
    if (!tr.error && (Number(tr.data) || 0) < 2) return reply(403, { error: "Emailing your list comes with a plan. Pick one on the Pricing page and it works again." });
    const key = env("RESEND_API_KEY");
    if (!key) return reply(503, { error: "Email isn't set up yet." });
    const subject = clean(p.subject, 120), body = clean(p.body, 4000), address = clean(p.address, 200);
    if (subject.length < 3) return reply(400, { error: "Add a subject." });
    if (body.length < 10) return reply(400, { error: "Write a short message." });
    if (address.length < 8) return reply(400, { error: "Add your mailing address. The law requires it in emails like this (a P.O. Box is fine)." });
    const biz = clean(b.name, 80) || "Your cake artist", look = b.public_info?.form?.look || {};
    const set: any = (await admin.from("shop_snapshots").select("settings:data->settings").eq("business_id", b.id).maybeSingle()).data;
    const mine = await lookOf(admin, b.id, set?.settings || {}, look.accent);
    const own: any = (await admin.from("shop_site_domains").select("domain,status").eq("business_id", b.id).maybeSingle()).data;
    const site = own && own.status === "active" ? `https://${own.domain}` : `${SITE}/s/${b.slug}`;
    const go = (v: string) => (own && own.status === "active" ? `${site}/?v=${v}` : `${SITE}/site.html?shop=${b.slug}&v=${v}`);
    const BTN: Record<string, [string, string]> = { order: ["Request a Cake", go("order")], preorder: ["Pre-Order Now", go("preorder")], gifts: ["Buy a Gift Voucher", go("gifts")], dates: ["See Open Dates", go("dates")], site: ["Visit My Website", site] };
    const button = BTN[String(p.button || "")];
    const replyTo = clean(b.email || u.user.email, 200);
    // Returns how many Resend took. One bad address never blocks the other 99, and a failed batch is tried twice (the key stops doubles).
    const send = async (batch: any[], idem: string) => {
      for (let t = 0; t < 2; t++) {
        try {
          const r = await fetch("https://api.resend.com/emails/batch", { method: "POST", signal: AbortSignal.timeout(30000), headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json", "x-batch-validation": "permissive", "Idempotency-Key": idem }, body: JSON.stringify(batch) });
          if (r.ok) { const j: any = await r.json().catch(() => null); return Array.isArray(j?.data) ? j.data.length : batch.length; }
          console.error("site-news batch", r.status);
          if (r.status < 500 && r.status !== 429) return 0;
        } catch (e) { console.error("site-news batch", String((e as any)?.message || e)); }
        await new Promise((ok) => setTimeout(ok, 1500));
      }
      return 0;
    };
    const one = (to: string, first: string, token: string) => {
      const unsub = token ? UNSUB + token : SITE, link = token ? UNSUB_PAGE + token : SITE;
      return { from: `${biz.replace(/[<>"]/g, "")} <hello@dreamcakebuilder.com>`, to: [to], subject, ...(replyTo ? { reply_to: replyTo } : {}),
        html: mailHtml({ biz, look: mine, subject, body, button, first, unsub: link, address, site }),
        text: `${first ? `Hi ${first},\n\n` : ""}${body}${button ? `\n\n${button[0]}: ${button[1]}` : ""}\n\n--\nYou're getting this because you signed up on ${biz}'s website. Unsubscribe: ${link}\n${address}`,
        headers: token ? { "List-Unsubscribe": `<${unsub}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" } : {},
        tags: [{ name: "kind", value: "site-news" }] };
    };
    if (p.action === "test") {
      const ok = await send([one(clean(u.user.email, 200), "", "")], "site-news-test/" + crypto.randomUUID());
      return ok ? reply(200, { ok: true, to: u.user.email }) : reply(502, { error: "Couldn't send the sample. Try again." });
    }
    if (p.action !== "send") return reply(400, { error: "Unknown action." });
    const since = new Date(Date.now() - 864e5).toISOString(), month = new Date(Date.now() - 30 * 864e5).toISOString();
    const [day, mon] = await Promise.all([
      admin.from("shop_site_news").select("id", { count: "exact", head: true }).eq("business_id", b.id).gt("created_at", since),
      admin.from("shop_site_news").select("id", { count: "exact", head: true }).eq("business_id", b.id).gt("created_at", month)]);
    if ((day.count || 0) >= 1) return reply(429, { error: "You can email your list once a day. Try again tomorrow." });
    if ((mon.count || 0) >= 8) return reply(429, { error: "You've sent 8 emails to your list this month. That's the most for now." });
    // The database hands back 1,000 rows at most, so read the list in two pages.
    const list: any[] = [];
    for (let f = 0; f < 2000; f += 1000) {
      const q = await admin.from("shop_site_signups").select("email,first_name,token").eq("business_id", b.id).is("unsubscribed_at", null).order("created_at").order("id").range(f, f + 999);
      if (q.error) throw q.error;
      list.push(...(q.data || []));
      if ((q.data || []).length < 1000) break;
    }
    if (!list.length) return reply(400, { error: "Nobody is on your list yet." });
    const row = (await admin.from("shop_site_news").insert({ business_id: b.id, subject, sent_count: 0 }).select("id").single()).data;
    if (!row) return reply(500, { error: "Couldn't send just now. Please try again." });
    let sent = 0;
    for (let i = 0; i < list.length; i += 100) {
      const chunk = list.slice(i, i + 100);
      sent += await send(chunk.map((x: any) => one(x.email, clean(x.first_name, 40), x.token)), `site-news/${row.id}/${i}`);
    }
    // Nothing went out: don't use up today's send.
    if (!sent) { await admin.from("shop_site_news").delete().eq("id", row.id); return reply(502, { error: "Your email didn't go out, so nobody got it. Please try again in a few minutes." }); }
    await admin.from("shop_site_news").update({ sent_count: sent }).eq("id", row.id);
    return reply(200, { ok: true, sent, total: list.length });
  } catch (e) {
    console.error("site-news", String((e as any)?.message || e));
    return reply(500, { error: "Couldn't send just now. Please try again." });
  }
});
