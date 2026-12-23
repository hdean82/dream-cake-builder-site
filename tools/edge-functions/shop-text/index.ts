// Texts from a bakery's own number (Texting First, Dec 23). OFF for everyone until public.shop_text_lines says 'on'; while its test switch is true nothing leaves.
//  POST {action:"send", kind, order, o}   the artist (signed in): quote | way | delivered, for one order
//  POST {action:"reply", phone, body, customer, who}   the artist answers in Messages
//  POST {action:"practice", phone, body}   practice mode only: the artist answers as the customer
//  POST {action:"sweep"}                  every 10 minutes (x-cron-secret): reminders, waiting quote texts, "no answer yet" alerts
//  POST /in and /status                   Twilio only, checked by its signature: customers' texts, STOP, YES, photos; delivery results
// Every text passes one gate in the database (shop_text_claim): line on, they said yes, under the month's limit, never twice.
// Keys, set by the owner in Supabase, never in code: TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN. Words and rules: assets/dcb-texts.js. Dates: plan.ts. Tests: tools/sim/texts.
import { createClient } from "npm:@supabase/supabase-js@2.118.0";
import { addDays, baseVars, CLOSE, dueToday, localNow, MORNING, OPEN, person, T } from "./plan.ts";

const SITE = "https://www.dreamcakebuilder.com", HERE = "https://gcorvodfcxhumesttwvj.supabase.co/functions/v1/shop-text";
const okOrigin = (o: string | null) => !!o && (o === SITE || o === "https://dreamcakebuilder.com");
const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false, autoRefreshToken: false } });
const str = (v: unknown, n: number) => typeof v === "string" ? T.clean(v, n).trim() : "";

// ---------- Twilio ----------
async function twilio(from: string, to: string, body: string) {
  const sid = Deno.env.get("TWILIO_ACCOUNT_SID") || "", key = Deno.env.get("TWILIO_AUTH_TOKEN") || "";
  if (!sid || !key) return { ok: false, error: "Texting isn't connected yet", again: false, code: 0 };
  try {
    const r = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, { method: "POST", signal: AbortSignal.timeout(15000),
      headers: { Authorization: "Basic " + btoa(`${sid}:${key}`), "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ From: from, To: to, Body: body, StatusCallback: HERE + "/status" }) });
    const j = await r.json().catch(() => ({}));
    return r.ok ? { ok: true, sid: String(j.sid || "") } : { ok: false, error: String(j.message || "Twilio said no").slice(0, 300), again: r.status === 429 || r.status === 503, code: +j.code || 0 };
  } catch { return { ok: false, error: "No answer from Twilio. It may or may not have gone.", again: false, code: 0 }; } // never sent twice: an unclear answer is not tried again
}
async function signed(req: Request, path: string, form: URLSearchParams) {
  const key = Deno.env.get("TWILIO_AUTH_TOKEN") || "", got = req.headers.get("x-twilio-signature") || ""; if (!key || !got) return false;
  const text = HERE + path + [...new Set([...form.keys()])].sort().map((k) => form.getAll(k).map((v) => k + v).join("")).join("");
  const k = await crypto.subtle.importKey("raw", new TextEncoder().encode(key), { name: "HMAC", hash: "SHA-1" }, false, ["sign"]);
  const want = btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.sign("HMAC", k, new TextEncoder().encode(text)))));
  if (want.length !== got.length) return false; let d = 0; for (let i = 0; i < want.length; i++) d |= want.charCodeAt(i) ^ got.charCodeAt(i); return d === 0;
}

// ---------- One text ----------
type Row = { id: string; from: string; test: boolean; phone: string };
async function deliver(b: string, row: Row, body: string, more: { kind: string; order?: string; customer?: string; who?: string }) {
  let status = "test", sid = "", error = "";
  if (!row.test && !/^\+1\d{3}55501\d\d$/.test(row.phone)) { // made-up 555-01xx numbers are never texted
    const r = await twilio(row.from, row.phone, body) as any;
    if (r.ok) { status = "sent"; sid = r.sid; }
    else if (r.again) { const q = await admin.from("shop_texts").select("tries").eq("id", row.id).maybeSingle(), n = (q.data?.tries || 0) + 1;
      await admin.from("shop_texts").update(n < 3 ? { status: "waiting", tries: n, error: r.error, send_after: new Date(Date.now() + 6e5).toISOString() } : { status: "failed", tries: n, error: r.error }).eq("id", row.id); return { ok: false, why: n < 3 ? "later" : "failed" }; }
    else { status = "failed"; error = r.error; if (r.code === 21610) await admin.from("shop_text_consents").update({ state: "stop", stopped_at: new Date().toISOString(), updated_at: new Date().toISOString() }).eq("business_id", b).eq("phone", row.phone); }
  }
  const now = new Date().toISOString();
  await admin.from("shop_texts").update({ status, sid: sid || null, error: error || null, sent_at: status === "failed" ? null : now }).eq("id", row.id);
  if (status === "failed") return { ok: false, why: "failed" };
  // A copy in Messages, with the customer's conversation.
  await admin.from("shop_messages").insert({ business_id: b, customer_id: more.customer || null, order_ref: more.order || null, who: (more.who || "").slice(0, 160), channel: "text", dir: "out", body, at: now, ext_id: (more.kind === "reply" ? "r:" : "auto:") + row.id });
  return { ok: true, id: row.id, test: status === "test" };
}
const shortOf = async (b: string, path: string) => {
  const c = (await admin.rpc("shop_text_link_make", { p_business: b, p_path: path })).data; if (!c) return "";
  const dom = (await admin.from("shop_site_domains").select("domain").eq("business_id", b).eq("status", "active").order("created_at").limit(1).maybeSingle()).data?.domain;
  return `${dom && /^[a-z0-9.-]{4,253}$/.test(dom) ? dom : "www.dreamcakebuilder.com"}/q/${c}`;
};
async function linkFor(b: string, order: string, which?: string) {
  if (which === "quote") { const q = (await admin.from("shop_quote_links").select("token,status").eq("business_id", b).eq("order_ref", order).neq("status", "revoked").order("created_at", { ascending: false }).limit(1).maybeSingle()).data; return q ? shortOf(b, `/quote?t=${q.token}`) : ""; }
  if (which === "confirm") { let t = (await admin.from("shop_confirms").select("token").eq("business_id", b).eq("order_ref", order).maybeSingle()).data?.token; t ||= (await admin.from("shop_confirms").insert({ business_id: b, order_ref: order }).select("token").maybeSingle()).data?.token; return t ? shortOf(b, `/confirm?t=${t}`) : ""; }
  return "";
}
// The first text for an order says how to stop.
async function withStop(b: string, order: string, body: string) {
  const q = await admin.from("shop_texts").select("id", { count: "exact", head: true }).eq("business_id", b).eq("order_ref", order).in("status", ["sent", "delivered", "test"]);
  return (q.count || 0) > 0 ? body : `${body}\n${T.STOPLINE}`;
}
async function sendKind(b: string, d: any, o: any, kind: string, dedupe: string, v: any, link: string | undefined, after?: string) {
  const p = person(o, d); if (!p.phone) return { ok: false, why: "phone" };
  // Ask the gate's cheap questions first, so no link is made for someone who never said yes.
  const c = (await admin.from("shop_text_consents").select("state").eq("business_id", b).eq("phone", p.phone).maybeSingle()).data; if (c?.state !== "yes") return { ok: false, why: c?.state === "stop" ? "stop" : "consent" };
  if ((await admin.from("shop_texts").select("id").eq("business_id", b).eq("dedupe", dedupe).maybeSingle()).data) return { ok: false, why: "done" };
  const url = link ? await linkFor(b, String(o.id), link) : ""; if ((T.NEEDS[kind] || []).includes("link") && !url) return { ok: false, why: "link" };
  const body = await withStop(b, String(o.id), T.fill(kind, { ...v, link: url }, d.settings?.txt));
  const r = (await admin.rpc("shop_text_claim", { p_business: b, p_phone: p.phone, p_kind: kind, p_dedupe: dedupe, p_body: body, p_order: String(o.id), p_customer: p.id || null, p_who: p.who, p_limit: T.limit(d.settings?.txt), p_after: after || null })).data as any;
  if (!r?.id) { if (r?.why === "limit") await alert("textlimit", b); return { ok: false, why: r?.why || "error" }; }
  if (r.waiting) return { ok: true, waiting: true, id: r.id };
  return deliver(b, r, body, { kind, order: String(o.id), customer: p.id, who: p.who });
}
const alert = async (event: "text" | "textwait" | "textlimit", id: string) => { await admin.rpc("shop_text_alert", { p_event: event, p_id: id }); };
const book = async (b: string) => (await admin.from("shop_snapshots").select("data").eq("business_id", b).maybeSingle()).data?.data as any;

// ---------- Every 10 minutes ----------
async function sweep() {
  const L = (await admin.from("shop_text_lines").select("business_id").eq("status", "on")).data || []; let sent = 0, asked = 0;
  for (const l of L) {
    const b = l.business_id as string, z = (await admin.from("shop_businesses").select("timezone").eq("id", b).maybeSingle()).data, now = localNow(z?.timezone || "America/Chicago");
    if (now.hour < OPEN || now.hour >= CLOSE) continue;
    const d = await book(b); if (!d) continue; const orders: any[] = Array.isArray(d.orders) ? d.orders : [];
    // Quote texts held overnight, and texts Twilio asked us to try again.
    const W = (await admin.from("shop_texts").select("*").eq("business_id", b).eq("status", "waiting").lte("send_after", new Date().toISOString()).order("created_at").limit(40)).data || [];
    for (const w of W) {
      const o = orders.find((x) => String(x?.id) === w.order_ref), old = Date.now() - Date.parse(w.created_at) > 26 * 36e5;
      const st = (await admin.from("shop_text_consents").select("state").eq("business_id", b).eq("phone", w.phone).maybeSingle()).data?.state, gone = w.kind !== "reply" && (!o || o.status === "Cancelled" || (w.kind === "quote" && (o.kind !== "Quote" || o.approval?.status)));
      const take = (s: string) => admin.from("shop_texts").update({ status: s }).eq("id", w.id).eq("status", "waiting").select("id");
      if (old || gone || st !== "yes" && !(w.kind === "reply" && st === "wrote")) { await take("skipped"); continue; }
      const line = (await admin.from("shop_text_lines").select("number,test,status").eq("business_id", b).maybeSingle()).data; if (line?.status !== "on") break;
      if (!(await take("sending")).data?.length) continue;
      sent += +(await deliver(b, { id: w.id, from: line.number, test: line.test, phone: w.phone }, w.body, { kind: w.kind, order: w.order_ref, customer: w.customer_id, who: w.who })).ok;
    }
    if (now.hour >= MORNING) for (const x of dueToday(d, now.day)) {
      if (x.kind === "details") { // already checked these same details, or asked by hand in the last week: leave them in peace
        const c = (await admin.from("shop_confirms").select("status,shown,asked_at").eq("business_id", b).eq("order_ref", String(x.order.id)).maybeSingle()).data as any;
        if (c?.status === "confirmed" && c.shown?.date === x.order.date && String(c.shown?.time || "") === String(x.order.time || "") && String(c.shown?.place || "") === String(x.order.address || "").trim()) continue;
      }
      const r = await sendKind(b, d, x.order, x.kind, x.dedupe, x.v, x.link) as any; sent += +!!r.ok;
      if (r.ok && x.kind === "details") await admin.from("shop_confirms").update({ asked_at: new Date().toISOString() }).eq("business_id", b).eq("order_ref", String(x.order.id));
    }
    // No answer yet: tell the artist once, never the customer again.
    const Q = (await admin.from("shop_texts").select("id,kind,order_ref,sent_at,dedupe").eq("business_id", b).in("kind", ["details", "deliver"]).in("status", ["sent", "delivered", "test"]).is("answer", null).is("alerted_at", null).gt("sent_at", new Date(Date.now() - 6 * 864e5).toISOString())).data || [];
    for (const q of Q) {
      const o = orders.find((x) => String(x?.id) === q.order_ref); if (!o || o.status === "Cancelled" || o.status === "Completed" || !q.dedupe.endsWith(":" + o.date)) continue;
      if (q.kind === "deliver" ? !(now.hour >= 17 && o.date === addDays(now.day, 1)) : Date.now() - Date.parse(q.sent_at) < 48 * 36e5) continue;
      if (q.kind === "details") { const c = (await admin.from("shop_confirms").select("answered_at").eq("business_id", b).eq("order_ref", q.order_ref).maybeSingle()).data; if (c?.answered_at && c.answered_at > q.sent_at) { await admin.from("shop_texts").update({ answer: "yes", answered_at: c.answered_at }).eq("id", q.id); continue; } }
      if ((await admin.from("shop_texts").update({ alerted_at: new Date().toISOString() }).eq("id", q.id).is("alerted_at", null).select("id")).data?.length) { asked++; await alert("textwait", q.id); }
    }
  }
  return { sent, asked };
}

// ---------- A customer texted ----------
async function incoming(f: URLSearchParams) {
  const from = T.phone(f.get("From")), to = T.phone(f.get("To")), sid = str(f.get("MessageSid"), 64); if (!from || !to || !sid) return;
  const line = (await admin.from("shop_text_lines").select("business_id").eq("number", to).maybeSingle()).data; if (!line) return;
  const b = line.business_id as string, now = new Date().toISOString(), text = T.clean(f.get("Body") || "", 4000).trim(), stop = T.isStop(text) || f.get("OptOutType") === "STOP";
  const have = (await admin.from("shop_text_consents").select("state").eq("business_id", b).eq("phone", from).maybeSingle()).data?.state, start = T.isStart(text) || have === "stop" && /^yes$/i.test(text) || f.get("OptOutType") === "START";
  if (stop) { await admin.from("shop_text_consents").upsert({ business_id: b, phone: from, state: "stop", stopped_at: now, updated_at: now }, { onConflict: "business_id,phone" }); await admin.from("shop_texts").update({ status: "skipped" }).eq("business_id", b).eq("phone", from).eq("status", "waiting"); }
  else if (start) await admin.from("shop_text_consents").upsert({ business_id: b, phone: from, state: "yes", words: "They texted START", said_at: now, updated_at: now }, { onConflict: "business_id,phone" });
  else if (!have) await admin.from("shop_text_consents").insert({ business_id: b, phone: from, state: "wrote", said_at: now });
  // Whose phone it is: the last order we texted them about, else a saved customer with that number.
  const last = (await admin.from("shop_texts").select("id,kind,order_ref,customer_id,who,sent_at,answer").eq("business_id", b).eq("phone", from).in("status", ["sent", "delivered", "test"]).order("sent_at", { ascending: false }).limit(12)).data || [];
  let who = last[0]?.who || "", customer = last[0]?.customer_id || "";
  if (!who) { const d = await book(b), c = (d?.customers || []).find((x: any) => T.phone(x?.phone) === from || T.phone(x?.phone2) === from), o = c ? null : (d?.orders || []).find((x: any) => T.phone(x?.phone) === from); who = c ? [c.first, c.last].filter(Boolean).join(" ") || c.name : o?.customer || ""; customer = c?.id || ""; }
  if (!who) { const r = (await admin.from("shop_text_consents").select("request_id").eq("business_id", b).eq("phone", from).maybeSingle()).data?.request_id; if (r) who = (await admin.from("shop_requests").select("name").eq("id", r).maybeSingle()).data?.name || ""; }
  who ||= `(${from.slice(2, 5)}) ${from.slice(5, 8)}-${from.slice(8)}`;
  const ask = stop || start ? null : last.find((x) => x.kind === "deliver" && x.answer !== "yes" && Date.parse(x.sent_at) > Date.now() - 40 * 36e5);
  // Photos: kept in the shop's own files, pictures only.
  const imgs: string[] = [], n = Math.min(4, +(f.get("NumMedia") || 0)), sidA = Deno.env.get("TWILIO_ACCOUNT_SID") || "", key = Deno.env.get("TWILIO_AUTH_TOKEN") || "";
  for (let i = 0; i < n; i++) { try {
    const u = new URL(f.get("MediaUrl" + i) || ""), ty = (f.get("MediaContentType" + i) || "").toLowerCase(), ext = ({ "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" } as any)[ty]; if (u.protocol !== "https:" || u.hostname !== "api.twilio.com" || !ext) continue;
    const r = await fetch(u, { headers: { Authorization: "Basic " + btoa(`${sidA}:${key}`) }, signal: AbortSignal.timeout(12000) }), a = r.ok ? new Uint8Array(await r.arrayBuffer()) : null; if (!a || a.length > 8e6) continue;
    const path = `${b}/messages/${crypto.randomUUID()}.${ext}`; if (!(await admin.storage.from("shop-files").upload(path, a, { contentType: ty })).error) imgs.push(path);
  } catch { /* the words still arrive */ } }
  const body = text || (imgs.length ? "" : n ? "(Sent something that couldn't be opened here. Ask them to email it.)" : "(Empty text)");
  const m = await admin.from("shop_messages").insert({ business_id: b, customer_id: customer || null, order_ref: ask?.order_ref || null, who: who.slice(0, 160), channel: "text", dir: "in", body: stop ? `${body}\n(They stopped texts. Use email or a call.)` : body, images: imgs, at: now, ext_id: sid }).select("id").maybeSingle();
  if (m.error || !m.data) return; // Twilio sent it twice: already here
  if (ask) await admin.from("shop_texts").update({ answer: T.isYes(text) ? "yes" : "other", answered_at: now }).eq("id", ask.id);
  if (!(ask && T.isYes(text))) await alert("text", m.data.id); // a plain YES waits quietly on the order
}

Deno.serve(async (req) => {
  const url = new URL(req.url), origin = req.headers.get("origin"), H: Record<string, string> = { "Content-Type": "application/json", Vary: "Origin", ...(okOrigin(origin) ? { "Access-Control-Allow-Origin": origin!, "Access-Control-Allow-Headers": "authorization, content-type, apikey", "Access-Control-Allow-Methods": "POST, OPTIONS" } : {}) };
  const out = (s: number, x: unknown) => new Response(JSON.stringify(x), { status: s, headers: H });
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: H });
  if (req.method !== "POST") return out(405, { ok: false });
  const path = /\/(in|status)\/?$/.exec(url.pathname)?.[1];
  try {
    if (path) {
      const raw = await req.text(); if (raw.length > 60000) return out(413, { ok: false }); const f = new URLSearchParams(raw);
      if (!(await signed(req, "/" + path, f))) return out(403, { ok: false });
      if (path === "in") { await incoming(f); return new Response("<Response/>", { headers: { "Content-Type": "text/xml" } }); }
      const s = f.get("MessageStatus") || "", id = str(f.get("MessageSid"), 64);
      if (s === "delivered") await admin.from("shop_texts").update({ status: "delivered" }).eq("sid", id).eq("status", "sent");
      if (s === "undelivered" || s === "failed") await admin.from("shop_texts").update({ status: "failed", error: `Not delivered (${str(f.get("ErrorCode"), 12) || "no reason given"})` }).eq("sid", id);
      return new Response(null, { status: 204 });
    }
    const p = await req.json().catch(() => null) as any; if (!p) return out(400, { ok: false, error: "Something was missing." });
    if (p.action === "sweep") {
      const g = req.headers.get("x-cron-secret") || "", c = g.length >= 32 ? await admin.rpc("shop_check_cron_secret", { p_secret: g }) : { data: false }; if (c.data !== true) return out(401, { ok: false });
      return out(200, { ok: true, ...(await sweep()) });
    }
    if (!okOrigin(origin)) return out(403, { ok: false, error: "Send this from dreamcakebuilder.com." });
    const tok = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, ""), uid = tok ? (await admin.auth.getUser(tok)).data?.user?.id : null; if (!uid) return out(401, { ok: false, error: "Please sign in again." });
    const mine = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: "Bearer " + tok } }, auth: { persistSession: false } });
    const [mfa, acc, biz] = await Promise.all([mine.rpc("mfa_ok"), mine.rpc("dcb_has_orders_access"), admin.from("shop_businesses").select("id,timezone").eq("owner_id", uid).maybeSingle()]);
    if (mfa.data !== true || acc.data !== true || !biz.data) return out(403, { ok: false, error: "Please sign in again." });
    const b = biz.data.id as string, now = localNow(biz.data.timezone || "America/Chicago");
    const SAY: Record<string, string> = { off: "Texting isn't on yet", phone: "Their phone number doesn't look right", stop: "They stopped texts. Use email or a call.", consent: "They haven't said yes to texts", limit: "You reached this month's text limit", failed: "The text didn't go through", hours: "Texts go out from 9 AM to 8 PM", link: "Share the quote first, then try again", later: "Texting is busy. It will try again in 10 minutes." };
    const answer = (r: any) => out(200, r.ok ? r : { ...r, error: SAY[r.why] || "" });
    // Practice mode only: the artist plays the customer, so YES, STOP and questions can be tried without a real phone.
    if (p.action === "practice") {
      const l = (await admin.from("shop_text_lines").select("number,status,test").eq("business_id", b).maybeSingle()).data, ph = T.phone(p.phone), body = str(p.body, 1000);
      if (!l || l.status !== "on" || l.test !== true || !l.number) return out(403, { ok: false, error: "This only works in practice mode" });
      if (!ph || !body) return out(400, { ok: false, error: "Write a message first" });
      await incoming(new URLSearchParams({ From: ph, To: l.number, Body: body, MessageSid: "PR" + crypto.randomUUID() })); return out(200, { ok: true });
    }
    if (p.action === "reply") {
      const body = str(p.body, 1000), id = str(p.id, 64), ph = T.phone(p.phone); if (!body || !ph || id.length < 8) return out(400, { ok: false, error: "Write a message first" });
      const d = await book(b), r = (await admin.rpc("shop_text_claim", { p_business: b, p_phone: ph, p_kind: "reply", p_dedupe: "reply:" + id, p_body: body, p_order: null, p_customer: str(p.customer, 64) || null, p_who: str(p.who, 160), p_limit: T.limit(d?.settings?.txt) })).data as any;
      if (!r?.id) return answer({ ok: false, why: r?.why || "error" });
      return answer(await deliver(b, r, body, { kind: "reply", customer: str(p.customer, 64), who: str(p.who, 160) }));
    }
    if (p.action === "send" && ["quote", "way", "delivered"].includes(p.kind)) {
      const d = await book(b) || {}, id = str(p.order, 64), set = d.settings?.txt; if (!id) return out(400, { ok: false });
      // The page may be a second ahead of the saved copy: it sends the few details the words need, and the saved order fills in the rest.
      const o = { ...((d.orders || []).find((x: any) => String(x?.id) === id) || {}), ...Object.fromEntries(["customer", "customerId", "phone", "date", "time", "address"].filter((k) => typeof p.o?.[k] === "string").map((k) => [k, str(p.o[k], 200)])), id };
      if (!T.on(set, p.kind)) return answer({ ok: false, why: "switch" });
      const open = now.hour >= OPEN && now.hour < CLOSE; if (!open && p.kind !== "quote") return answer({ ok: false, why: "hours" }); // "on my way" sent hours later would be wrong
      const vars = baseVars(o, d); if (p.kind === "way" && (o.date !== now.day || String(o.time || "") <= now.clock)) vars.time = ""; // running late: never promise a time that has passed
      let after: string | undefined; if (!open) after = new Date().toISOString(); // the sweep sends it when the day opens
      return answer(await sendKind(b, d, o, p.kind, `${p.kind}:${id}:${p.kind === "quote" ? now.day : o.date || now.day}`, vars, p.kind === "quote" ? "quote" : undefined, after));
    }
    return out(400, { ok: false });
  } catch (e) { console.error("shop-text", String((e as Error)?.message || e)); return out(500, { ok: false, error: "Something went wrong. Please try again." }); }
});
