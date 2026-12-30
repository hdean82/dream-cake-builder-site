// push: web push notifications for artists (and their staff) in the Orders app.
//  POST {action:"key"}                         public: the public key the browser needs to subscribe
//  POST {action:"subscribe", subscription, device}   signed in: save this device
//  POST {action:"unsubscribe", endpoint}       signed in: forget this device
//  POST {action:"status", endpoint}            signed in: is this device saved, plus the person's choices
//  POST {action:"prefs", prefs}                signed in: save which notifications they want
//  POST {action:"test"}                        signed in: send a test notification to their devices
//  POST {action:"event", event, id}            database triggers (x-cron-secret): request | message | paid | quote | design | booking (uses the request choice) | text | textwait | textlimit (from shop-text, the message choice)
//  POST {action:"reminders"}                   hourly schedule (x-cron-secret): morning heads-up at 8 AM in each business's time zone
// Keys are made once on first use and kept in public.push_keys (service role only).
import { createClient } from "npm:@supabase/supabase-js@2.118.0";
import * as webpush from "jsr:@negrel/webpush@0.5.0";
import { nudgeDays, yearlyDue } from "../_shared/yearly.ts";

const SITE = "https://www.dreamcakebuilder.com";
const ORIGINS = [SITE, "https://dreamcakebuilder.com"];
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const TYPES = ["request", "message", "paid", "quote", "design", "morning"] as const;
type Kind = typeof TYPES[number];

const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
  auth: { persistSession: false, autoRefreshToken: false },
});
const clean = (v: unknown, n: number) => typeof v === "string" ? v.replace(/[\u0000-\u001F]/g, " ").trim().slice(0, n) : "";
const cors = (o: string | null) => ({
  "Access-Control-Allow-Origin": o && ORIGINS.includes(o) ? o : SITE,
  "Access-Control-Allow-Headers": "content-type, authorization, apikey, x-cron-secret",
  "Access-Control-Allow-Methods": "POST, OPTIONS", "Vary": "Origin",
});
const money = (n: number) => "$" + (Math.round(n * 100) / 100).toFixed(2);
const short = (s: string, n = 90) => { s = s.replace(/\s+/g, " ").trim(); return s.length > n ? s.slice(0, n - 1) + "…" : s; };

// ---------- keys ----------
let app: webpush.ApplicationServer | null = null;
let pub = "";
async function server() {
  if (app) return app;
  const { data } = await admin.from("push_keys").select("keys,public_key").eq("id", 1).maybeSingle();
  let vapid: CryptoKeyPair;
  if (data?.keys) {
    vapid = await webpush.importVapidKeys(data.keys as webpush.ExportedVapidKeys, { extractable: false });
  } else {
    const fresh = await webpush.generateVapidKeys({ extractable: true });
    const exported = await webpush.exportVapidKeys(fresh);
    const key = await webpush.exportApplicationServerKey(fresh);
    // Two requests can race on the very first call; the primary key makes only one win, then everyone reads the winner.
    await admin.from("push_keys").upsert({ id: 1, keys: exported, public_key: key }, { onConflict: "id", ignoreDuplicates: true });
    const again = await admin.from("push_keys").select("keys").eq("id", 1).single();
    vapid = await webpush.importVapidKeys(again.data!.keys as webpush.ExportedVapidKeys, { extractable: false });
  }
  pub = await webpush.exportApplicationServerKey(vapid);
  app = await webpush.ApplicationServer.new({ contactInformation: "mailto:hello@dreamcakebuilder.com", vapidKeys: vapid });
  return app;
}

// ---------- sending ----------
type Msg = { title: string; body: string; url: string; tag: string };
// Tapping a notification about one order opens that order (shop.html reads #order=<id>).
async function orderUrl(token: string | null, fallback: string) {
  if (!token) return fallback;
  const r = await admin.from("shop_quote_links").select("order_ref").eq("token", token).maybeSingle();
  return r.data?.order_ref ? "/shop#order=" + r.data.order_ref : fallback;
}
async function sendTo(userId: string, kind: Kind, m: Msg, dedupe: string) {
  // Their choices: everything is on until they switch it off.
  const pr = await admin.from("push_prefs").select("prefs").eq("user_id", userId).maybeSingle();
  const prefs = (pr.data?.prefs || {}) as Record<string, unknown>;
  if (prefs.all === false || prefs[kind] === false) return 0;
  const subs = await admin.from("push_subscriptions").select("id,endpoint,p256dh,auth,fails").eq("user_id", userId);
  if (!subs.data?.length) return 0;
  // Once per person per thing, even if a trigger fires twice.
  const claim = await admin.from("push_log").insert({ key: `${dedupe}:${userId}`, user_id: userId });
  if (claim.error) return 0;
  const a = await server();
  const payload = JSON.stringify({ ...m, kind });
  let sent = 0;
  for (const s of subs.data) {
    try {
      await a.subscribe({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } })
        .pushTextMessage(payload, { urgency: webpush.Urgency.Normal, ttl: 60 * 60 * 24, topic: m.tag.replace(/[^A-Za-z0-9_-]/g, "").slice(0, 32) || undefined });
      sent++;
      await admin.from("push_subscriptions").update({ last_ok_at: new Date().toISOString(), fails: 0 }).eq("id", s.id);
    } catch (e) {
      const gone = e instanceof webpush.PushMessageError && (e.isGone() || e.response.status === 404);
      if (gone || (s.fails ?? 0) >= 4) await admin.from("push_subscriptions").delete().eq("id", s.id);
      else await admin.from("push_subscriptions").update({ fails: (s.fails ?? 0) + 1 }).eq("id", s.id);
    }
  }
  return sent;
}

// Everyone who should hear about a business: its owner and its active staff logins.
async function people(businessId: string) {
  const b = await admin.from("shop_businesses").select("owner_id,name").eq("id", businessId).maybeSingle();
  if (!b.data) return { ids: [] as string[], name: "" };
  const st = await admin.from("shop_staff").select("user_id").eq("business_id", businessId).eq("active", true);
  const ids = [b.data.owner_id, ...(st.data || []).map((x) => x.user_id)].filter(Boolean) as string[];
  return { ids: [...new Set(ids)], name: b.data.name as string };
}

async function notifyBusiness(businessId: string, kind: Kind, m: Msg, dedupe: string) {
  const { ids } = await people(businessId);
  let n = 0;
  for (const id of ids) n += await sendTo(id, kind, m, dedupe);
  return n;
}

// ---------- events from the database ----------
async function onEvent(ev: string, id: string) {
  if (ev === "request") {
    const r = await admin.from("shop_requests").select("business_id,name,event_date,servings,details,created_at").eq("id", id).maybeSingle();
    const x = r.data;
    if (!x || Date.now() - new Date(x.created_at).getTime() > 15 * 60000) return 0;
    const bits = [x.event_date ? new Date(x.event_date + "T00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" }) : "", x.servings ? `${x.servings} servings` : ""].filter(Boolean).join(" · ");
    return notifyBusiness(x.business_id, "request", { title: "New Cake Request", body: short(`${x.name || "Someone"}${bits ? " · " + bits : ""}`), url: "/shop#requests", tag: "request-" + id }, `ev:request:${id}`);
  }
  if (ev === "booking") {
    const r = await admin.from("shop_bookings").select("business_id,kind,day,at,first_name,created_at").eq("id", id).maybeSingle();
    const x = r.data;
    if (!x || Date.now() - new Date(x.created_at).getTime() > 15 * 60000) return 0;
    const when = new Date(x.day + "T" + String(x.at).slice(0, 5)).toLocaleString("en-US", { weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
    return notifyBusiness(x.business_id, "request", { title: x.kind === "c" ? "New Consultation Booked" : "New Tasting Booked", body: short(`${x.first_name || "Someone"} · ${when}`), url: "/shop#tastings", tag: "booking-" + id }, `ev:booking:${id}`);
  }
  if (ev === "message") {
    const r = await admin.from("shop_request_messages").select("request_id,business_id,sender,body,created_at").eq("id", id).maybeSingle();
    const x = r.data;
    if (!x || x.sender !== "customer" || Date.now() - new Date(x.created_at).getTime() > 15 * 60000) return 0;
    const q = await admin.from("shop_requests").select("name").eq("id", x.request_id).maybeSingle();
    return notifyBusiness(x.business_id, "message", { title: `New Message${q.data?.name ? " From " + short(q.data.name, 40) : ""}`, body: short(x.body || ""), url: "/shop#request=" + x.request_id, tag: "msg-" + x.request_id }, `ev:message:${id}`);
  }
  // Texts to a bakery's own number (shop-text): a customer texted, a delivery question has no answer yet, or the month's limit is reached.
  if (ev === "text") {
    const x = (await admin.from("shop_messages").select("business_id,who,body,images,created_at").eq("id", id).eq("channel", "text").eq("dir", "in").maybeSingle()).data;
    if (!x || Date.now() - new Date(x.created_at).getTime() > 15 * 60000) return 0;
    return notifyBusiness(x.business_id, "message", { title: `Text From ${short(x.who || "a customer", 40)}`, body: short(x.body || "Sent a photo"), url: "/shop#messages", tag: "text-" + id }, `ev:text:${id}`);
  }
  if (ev === "textwait") {
    const x = (await admin.from("shop_texts").select("business_id,kind,who,order_ref").eq("id", id).maybeSingle()).data;
    if (!x) return 0;
    return notifyBusiness(x.business_id, "message", { title: "No Answer Yet", body: short(x.kind === "deliver" ? `${x.who || "Your customer"} hasn't confirmed tomorrow's delivery` : `${x.who || "Your customer"} hasn't checked their delivery details`), url: "/shop#order=" + x.order_ref, tag: "textwait-" + id }, `ev:textwait:${id}`);
  }
  if (ev === "textlimit") return notifyBusiness(id, "message", { title: "Text Limit Reached", body: "Your customer texts are paused until next month. You can raise the limit on the Customer Emails page.", url: "/shop#emails", tag: "textlimit" }, `ev:textlimit:${id}:${new Date().toISOString().slice(0, 7)}`);
  if (ev === "paid") {
    const r = await admin.from("shop_online_payments").select("business_id,what,amount_cents,tip_cents,created_at,livemode,token").eq("id", id).maybeSingle();
    const x = r.data;
    if (!x || Date.now() - new Date(x.created_at).getTime() > 15 * 60000) return 0;
    const tip = (x.tip_cents || 0) > 0 ? ` (plus ${money(x.tip_cents / 100)} tip)` : "";
    return notifyBusiness(x.business_id, "paid", { title: "Payment Received", body: short(`${money(x.amount_cents / 100)} paid online${x.what ? " · " + x.what : ""}${tip}`), url: await orderUrl(x.token, "/shop#money"), tag: "paid-" + id }, `ev:paid:${id}`);
  }
  if (ev === "quote") {
    const r = await admin.from("shop_quote_links").select("business_id,status,responder_name,client_message,responded_at,messages,order_ref").eq("token", id).maybeSingle();
    const x = r.data;
    if (!x || !x.responded_at || Date.now() - new Date(x.responded_at).getTime() > 15 * 60000) return 0;
    const who = x.responder_name || "Your customer";
    // An approved quote can still get a question: say so, instead of "approved" again.
    const last = Array.isArray(x.messages) ? x.messages[x.messages.length - 1] : null;
    if (last?.act === "message" && Math.abs(Date.parse(last.at) - Date.parse(x.responded_at)) < 1000) x.status = "message";
    const title = x.status === "approved" ? "Quote Approved" : x.status === "declined" ? "Quote Declined" : "Message On A Quote";
    const body = x.status === "approved" ? `${who} approved the quote` : x.status === "declined" ? `${who} declined the quote` : `${who}: ${x.client_message || ""}`;
    return notifyBusiness(x.business_id, "quote", { title, body: short(body), url: x.order_ref ? "/shop#order=" + x.order_ref : "/shop#orders", tag: "quote-" + id }, `ev:quote:${id}:${new Date(x.responded_at).getTime()}`);
  }
  if (ev === "design") {
    const r = await admin.from("shop_design_reviews").select("owner_id,name,status,responder_name,message,responded_at").eq("token", id).maybeSingle();
    const x = r.data;
    if (!x || !x.responded_at || Date.now() - new Date(x.responded_at).getTime() > 15 * 60000) return 0;
    const who = x.responder_name || "Your customer";
    const approved = x.status === "approved";
    const bs = await admin.from("shop_businesses").select("id").eq("owner_id", x.owner_id).maybeSingle();
    const m: Msg = { title: approved ? "Design Approved" : "Design Changes Requested", body: short(approved ? `${who} approved “${x.name || "your design"}”` : `${who} asked for changes to “${x.name || "your design"}”${x.message ? ": " + x.message : ""}`), url: "/studio", tag: "design-" + id };
    const dd = `ev:design:${id}:${new Date(x.responded_at).getTime()}`;
    return bs.data ? notifyBusiness(bs.data.id, "design", m, dd) : sendTo(x.owner_id, "design", m, dd);
  }
  return 0;
}

// ---------- morning heads-up ----------
const wc = (n: number) => Math.round(+((+n || 0) * 100).toFixed(6)) / 100; // whole cents: subtotal and tax are each rounded before they are added, the same as the Orders app
function withTax(o: any, taxes: any[]) {
  let ss = 0, tt = 0;
  for (const it of o.items || []) {
    const sub = (+it.price || 0) * (+it.qty || 1);
    const rate = it.taxRate != null ? +it.taxRate || 0 : +(taxes.find((x) => x.id === it.tax)?.rate || 0); // booked orders keep their own rate
    ss += sub; tt += sub * rate / 100;
  }
  const total = wc(wc(ss) + wc(tt) + (o.handoff === "Delivered" ? wc(+o.fee || 0) : 0)), paid = wc((o.payments || []).reduce((a: number, p: any) => a + (+p.amount || 0), 0));
  return { total, paid, bal: Math.round((total - paid) * 100) / 100 };
}
async function reminders() {
  const bs = await admin.from("shop_businesses").select("id,timezone");
  let sent = 0;
  for (const b of bs.data || []) {
    const tz = b.timezone || "America/Chicago";
    let hour = -1, today = "";
    try {
      const f = new Intl.DateTimeFormat("en-CA", { timeZone: tz, hour: "2-digit", hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date());
      const g = (t: string) => f.find((p) => p.type === t)!.value;
      hour = +g("hour"); today = `${g("year")}-${g("month")}-${g("day")}`;
    } catch { continue; }
    if (hour !== 8) continue;
    const add = (d: string, n: number) => { const x = new Date(d + "T12:00:00Z"); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };
    const snap = await admin.from("shop_snapshots").select("data").eq("business_id", b.id).maybeSingle();
    const d = snap.data?.data || {};
    const live = ((d.orders || []) as any[]).filter((o) => o && o.kind === "Order" && !["Cancelled", "Completed"].includes(o.status));
    const t0 = live.filter((o) => o.date === today).length, t1 = live.filter((o) => o.date === add(today, 1)).length;
    const owing = live.filter((o) => o.date && o.date >= today && o.date <= add(today, 7) && withTax(o, d.taxes || []).bal > 0.005).length;
    const bk = (await admin.from("shop_bookings").select("day").eq("business_id", b.id).in("status", ["new", "confirmed"]).in("day", [today, add(today, 1)])).data || [];
    const b0 = bk.filter((x: any) => x.day === today).length, b1 = bk.length - b0, tas = (n: number) => `${n} ${n === 1 ? "tasting" : "tastings"}`;
    const parts = [t0 ? `${t0} ${t0 === 1 ? "order" : "orders"} today` : "", b0 ? `${tas(b0)} today` : "", t1 ? `${t1} ${t1 === 1 ? "order" : "orders"} tomorrow` : "", b1 ? `${tas(b1)} tomorrow` : "", owing ? `${owing} with a balance due this week` : ""].filter(Boolean);
    const yr = yearlyDue(d, today).filter(nudgeDays);
    if (yr.length) parts.push(yr.length === 1 ? `${yr[0].first}'s ${yr[0].occasion.toLowerCase()} is ${yr[0].days >= 20 ? "4 weeks" : "2 weeks"} away` : `${yr.length} yearly occasions coming up`);
    if (!parts.length) continue;
    sent += await notifyBusiness(b.id, "morning", { title: "Good Morning", body: parts.join(" · "), url: "/shop#today", tag: "morning" }, `morning:${b.id}:${today}`);
  }
  return sent;
}

// ---------- requests ----------
Deno.serve(async (req) => {
  const origin = req.headers.get("origin");
  const H = { ...cors(origin), "Content-Type": "application/json" };
  const out = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: H });
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors(origin) });
  if (req.method !== "POST") return out(405, { ok: false });
  const b = await req.json().catch(() => null) as Record<string, any> | null;
  if (!b) return out(400, { ok: false, error: "Something was missing." });
  const action = clean(b.action, 20);

  try {
    // Called by the database and the hourly schedule.
    if (action === "event" || action === "reminders" || action === "debug") {
      const given = req.headers.get("x-cron-secret") || "";
      const chk = given.length >= 32 ? await admin.rpc("shop_check_cron_secret", { p_secret: given }) : { data: false };
      if (chk.data !== true) return out(401, { ok: false });
      if (action === "reminders") return out(200, { ok: true, sent: await reminders() });
      if (action === "debug") {
        // Owner-only check: push a plain test to one person's devices and report what the push service answered.
        const uid = clean(b.user_id, 64);
        if (!UUID.test(uid)) return out(400, { ok: false });
        const all = await admin.from("push_subscriptions").select("id,endpoint,p256dh,auth,device").eq("user_id", uid);
        const a = await server(), res: unknown[] = [];
        for (const s of all.data || []) {
          try {
            await a.subscribe({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } })
              .pushTextMessage(JSON.stringify({ title: "Test From Dream Cake Builder", body: "If you can read this, notifications work.", url: "/shop#today", tag: "debug-" + Date.now(), kind: "test" }), { urgency: webpush.Urgency.High, ttl: 600 });
            res.push({ device: s.device, ok: true });
          } catch (e) {
            const r = (e as any)?.response;
            res.push({ device: s.device, ok: false, status: r?.status, body: r ? (await r.text().catch(() => "")).slice(0, 200) : String((e as Error)?.message || e) });
          }
        }
        return out(200, { ok: true, res });
      }
      const ev = clean(b.event, 12), id = clean(b.id, 64);
      if (!["request", "message", "paid", "quote", "design", "booking", "text", "textwait", "textlimit"].includes(ev) || !UUID.test(id)) return out(400, { ok: false });
      return out(200, { ok: true, sent: await onEvent(ev, id) });
    }

    if (origin && !ORIGINS.includes(origin)) return out(403, { ok: false, error: "Send this from dreamcakebuilder.com." });

    if (action === "key") { await server(); return out(200, { ok: true, key: pub }); }

    const tok = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
    const { data: u } = tok ? await admin.auth.getUser(tok) : { data: null };
    const uid = u?.user?.id;
    if (!uid) return out(401, { ok: false, error: "Please sign in again." });

    if (action === "subscribe") {
      const s = b.subscription || {};
      const endpoint = clean(s.endpoint, 1000), p256dh = clean(s.keys?.p256dh, 200), auth = clean(s.keys?.auth, 100);
      if (!/^https:\/\//.test(endpoint) || !p256dh || !auth) return out(400, { ok: false, error: "That device couldn't be turned on." });
      const { count } = await admin.from("push_subscriptions").select("id", { count: "exact", head: true }).eq("user_id", uid);
      if ((count ?? 0) >= 10) return out(400, { ok: false, error: "You can turn on up to 10 devices. Turn one off first." });
      const r = await admin.from("push_subscriptions").upsert({ user_id: uid, endpoint, p256dh, auth, device: clean(b.device, 80), fails: 0 }, { onConflict: "endpoint" });
      if (r.error) return out(500, { ok: false, error: "Couldn't save this device. Please try again." });
      return out(200, { ok: true });
    }
    if (action === "unsubscribe") {
      await admin.from("push_subscriptions").delete().eq("user_id", uid).eq("endpoint", clean(b.endpoint, 1000));
      return out(200, { ok: true });
    }
    if (action === "status") {
      const ep = clean(b.endpoint, 1000);
      const subs = await admin.from("push_subscriptions").select("endpoint,device,created_at").eq("user_id", uid);
      const pr = await admin.from("push_prefs").select("prefs").eq("user_id", uid).maybeSingle();
      return out(200, { ok: true, here: !!ep && !!subs.data?.some((x) => x.endpoint === ep), devices: (subs.data || []).map((x) => ({ device: x.device, since: x.created_at })), prefs: pr.data?.prefs || {} });
    }
    if (action === "prefs") {
      const p: Record<string, boolean> = {};
      for (const k of TYPES) if (typeof b.prefs?.[k] === "boolean") p[k] = b.prefs[k];
      const r = await admin.from("push_prefs").upsert({ user_id: uid, prefs: p, updated_at: new Date().toISOString() }, { onConflict: "user_id" });
      if (r.error) return out(500, { ok: false, error: "Couldn't save that. Please try again." });
      return out(200, { ok: true });
    }
    if (action === "test") {
      const subs = await admin.from("push_subscriptions").select("id").eq("user_id", uid);
      if (!subs.data?.length) return out(400, { ok: false, error: "Turn on notifications on this device first." });
      const a = await server();
      const all = await admin.from("push_subscriptions").select("id,endpoint,p256dh,auth").eq("user_id", uid);
      let sent = 0;
      for (const s of all.data || []) {
        try {
          await a.subscribe({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } })
            .pushTextMessage(JSON.stringify({ title: "Notifications Are On", body: "You'll hear about new requests, messages and payments here.", url: "/shop#today", tag: "test", kind: "test" }), { ttl: 300 });
          sent++;
        } catch (e) {
          if (e instanceof webpush.PushMessageError && e.isGone()) await admin.from("push_subscriptions").delete().eq("id", s.id);
        }
      }
      return out(sent ? 200 : 502, sent ? { ok: true, sent } : { ok: false, error: "The practice alert didn't go through. Turn notifications off and on again." });
    }
    return out(400, { ok: false });
  } catch (e) {
    console.error("push", String((e as Error)?.message || e));
    return out(500, { ok: false, error: "Something went wrong. Please try again." });
  }
});
