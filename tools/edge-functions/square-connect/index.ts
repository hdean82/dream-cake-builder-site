// square-connect: card payments through each cake artist's own Square account (Square OAuth), alongside Stripe.
// Dream Cake Builder takes no cut; Square charges the artist its usual card fee.
//  GET                                  -> whether the Square keys are set (never their values)
//  Artist (signed in): {action:"connect"}            -> Square sign-in link
//                      {action:"oauth", code, state} -> finishes connecting after Square sends them back
//                      {action:"status"} | {action:"set", enabled?, deposits?, tips?} | {action:"disconnect"}
//                      {action:"sweep"}              -> records any finished payments not recorded yet
//  Customer:           {action:"options", token} | {action:"checkout", token, what, tip?} | {action:"confirm", token}
import { createClient } from "npm:@supabase/supabase-js@2.118.0";
import { dcbLead, dcbMail, dcbP } from "../_shared/dcb.ts";

const SITES = new Set(["https://dreamcakebuilder.com", "https://www.dreamcakebuilder.com"]);
const SITE = "https://www.dreamcakebuilder.com";
const REDIRECT = SITE + "/shop";
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const env = (k: string) => (Deno.env.get(k) || "").trim();
const LIVE = env("SQUARE_ENV") === "production";
const BASE = LIVE ? "https://connect.squareup.com" : "https://connect.squareupsandbox.com";
const admin = createClient(env("SUPABASE_URL"), env("SUPABASE_SERVICE_ROLE_KEY"), { auth: { persistSession: false, autoRefreshToken: false } });
const authc = createClient(env("SUPABASE_URL"), env("SUPABASE_ANON_KEY"), { auth: { persistSession: false, autoRefreshToken: false } });
class PayError extends Error { constructor(msg: string, public status = 400) { super(msg); } }
const cents = (s: unknown) => {
  // Reads "$1,234.50", "1.234,50", "50,00" and "50" the same way a person would; the last separator is the decimal point only when 1 or 2 digits follow it.
  let t = String(s ?? "").replace(/[^0-9.,\-]/g, ""); const neg = t.startsWith("-") || t.endsWith("-"); t = t.replace(/-/g, "");
  const i = Math.max(t.lastIndexOf("."), t.lastIndexOf(","));
  if (i >= 0 && t.length - i - 1 <= 2 && t.length - i - 1 >= 1) t = t.slice(0, i).replace(/[.,]/g, "") + "." + t.slice(i + 1); else t = t.replace(/[.,]/g, "");
  const n = Number(t); return Number.isFinite(n) ? (neg ? -1 : 1) * Math.round(n * 100) : 0;
};
const MIN = 100, TIP_MAX = 100000;

async function sq(path: string, token: string, init: { method?: string; body?: unknown } = {}) {
  const r = await fetch(BASE + path, { method: init.method || "GET", headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" }, body: init.body ? JSON.stringify(init.body) : undefined, signal: AbortSignal.timeout(15000) });
  const j: any = await r.json().catch(() => ({}));
  if (!r.ok) throw new PayError(j?.errors?.[0]?.detail || "Square couldn't finish that. Please try again.", r.status === 401 ? 401 : 502);
  return j;
}
async function oauth(body: Record<string, unknown>) {
  const r = await fetch(BASE + "/oauth2/token", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ client_id: env("SQUARE_APP_ID"), client_secret: env("SQUARE_APP_SECRET"), ...body }), signal: AbortSignal.timeout(15000) });
  const j: any = await r.json().catch(() => ({}));
  if (!r.ok || !j.access_token) throw new PayError(j?.errors?.[0]?.detail || j?.message || "Square didn't finish connecting. Please try again.", 502);
  return j;
}
async function row(businessId: string) {
  return (await admin.from("shop_square_accounts").select("*").eq("business_id", businessId).maybeSingle()).data;
}
// A usable access token, refreshed when it's within a week of expiring.
async function tok(a: any) {
  if (a.expires_at && new Date(a.expires_at).getTime() - Date.now() < 7 * 864e5 && a.refresh_token) {
    const j = await oauth({ grant_type: "refresh_token", refresh_token: a.refresh_token });
    await admin.from("shop_square_accounts").update({ access_token: j.access_token, refresh_token: j.refresh_token || a.refresh_token, expires_at: j.expires_at || null, updated_at: new Date().toISOString() }).eq("business_id", a.business_id);
    return j.access_token as string;
  }
  return a.access_token as string;
}
async function artist(req: Request) {
  const h = req.headers.get("authorization") || "";
  if (!h.startsWith("Bearer ")) throw new PayError("Sign in first.", 401);
  const { data: { user }, error } = await authc.auth.getUser(h.slice(7));
  if (error || !user) throw new PayError("Sign in first.", 401);
  const b = await admin.from("shop_businesses").select("id,name,email,owner_id").eq("owner_id", user.id).maybeSingle();
  if (!b.data) throw new PayError("Set up your shop in Orders first.", 409);
  return { user, biz: b.data };
}
// A rental deposit is taken only on an open quote or order: not declined, not past its deadline. Signing is checked by mustBeSigned.
function rentShut(q: any, d: any) {
  if (q.status === "declined") return `This ${d.kind === "quote" ? "quote" : "order"} was declined, so the rental deposit can't be paid. Please message your cake artist.`;
  if (d.kind === "quote" && q.expires_at && new Date(q.expires_at).getTime() < Date.now() && (q.status !== "approved" || !+d.holdOff)) return "This quote has expired, so the rental deposit can't be paid. Please message your cake artist to reopen it.";
  return "";
}
async function linkState(token: string) {
  const l = await admin.from("shop_quote_links").select("token,business_id,order_ref,doc,status,updated_at,expires_at").eq("token", token).maybeSingle();
  const q: any = l.data;
  if (!q || q.status === "revoked") throw new PayError("This link isn't available.", 404);
  const d = q.doc || {};
  if (d.cancelled) throw new PayError("This order was cancelled.", 409);
  // The same deadline rule as shop-pay: an accepted quote past its deadline takes no payment until the artist reopens it.
  if (d.kind === "quote" && q.status === "approved" && !d.holdOff && q.expires_at && new Date(q.expires_at).getTime() < Date.now()) throw new PayError("The deadline to pay for this date has passed. Please message your cake artist to reopen it.", 409);
  const acct = await row(q.business_id);
  const paid = await admin.from("shop_online_payments").select("amount_cents,what").eq("token", token).gt("created_at", q.updated_at);
  // A rental deposit is held money, not money toward the cake: it never lowers the balance.
  const since = (paid.data || []).reduce((n: number, p: any) => n + (p.what === "deposit" || p.what === "balance" ? p.amount_cents : 0), 0);
  const rentPaid = (paid.data || []).reduce((n: number, p: any) => n + (p.what === "rental" ? p.amount_cents : 0), 0);
  const bal = Math.max(0, cents(d.bal) - since), dep = Math.min(bal, Math.max(0, cents(d.dep) - since));
  const isQuote = d.kind === "quote";
  const ok = !!(acct && acct.enabled && acct.location_id && acct.livemode === LIVE);
  return { q, d, acct, since, rent: ok && !rentShut(q, d) ? Math.max(0, cents(d.rentDue) - rentPaid) : 0, dep: ok && (acct.deposits || !isQuote) ? dep : 0, bal: ok ? bal : 0, ok, isQuote };
}
// Online payment opens after the customer signs (owner, Dec 16): quotes are approved by signing, and so is any contract.
// If the check itself fails, no checkout is opened.
async function mustBeSigned(token: string) {
  const r = await admin.rpc("shop_quote_must_sign", { p_token: token });
  if (r.error) throw new PayError("Payments are temporarily unavailable. Please try again.", 503);
  if (r.data !== false) throw new PayError("Please sign to approve first, then you can pay. Refresh this page if you don't see where to sign.", 409);
}
const esc = (v: unknown) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
const usd = (c: number) => "$" + (c / 100).toFixed(2);
async function notifyPaid(businessId: string, token: string, what: string, amount: number, tip: number, ref: string) {
  try {
    const key = env("RESEND_API_KEY"); if (!key) return;
    const b = (await admin.from("shop_businesses").select("name,email,owner_id").eq("id", businessId).maybeSingle()).data; if (!b) return;
    const st: any = (await admin.from("shop_snapshots").select("data").eq("business_id", businessId).maybeSingle()).data?.data?.settings || {};
    if (st.alerts === false) return;
    const ok = (e: unknown) => typeof e === "string" && /^[^@\s<>",;]+@[^@\s<>",;]+\.[^@\s<>",;]+$/.test(e);
    let to = ok(st.email) ? st.email : ok(b.email) ? b.email : "";
    if (!to) { const u = await admin.auth.admin.getUserById(b.owner_id); to = u.data.user?.email || ""; }
    if (!to) return;
    const d: any = (await admin.from("shop_quote_links").select("doc").eq("token", token).maybeSingle()).data?.doc || {};
    const who = String(d.customer || "A customer").slice(0, 80), no = d.no ? ` #${d.no}` : "";
    const subject = `${who} paid ${usd(amount)} (${what === "deposit" ? "deposit" : what === "rental" ? "rental deposit" : what === "tasting" ? "tasting fee" : "payment"})${no ? " on" + no : ""}${tip ? ` + ${usd(tip)} tip` : ""}`;
    const html = dcbMail({ pre: subject, title: "You Got Paid", body: dcbLead(`<b>${esc(who)}</b> paid <b>${usd(amount)}</b> by card${what === "deposit" ? " for their deposit" : ""}${no ? ` on ${esc(no.trim())}` : ""}${tip ? `, plus a <b>${usd(tip)}</b> tip` : ""}.`) +
      dcbP("It goes to your Square account, and it's added to the order the next time you open Orders.", "mut", "margin-bottom:22px"), button: ["Open Orders", SITE + "/shop.html#orders"], help: false, foot: "Turn these emails off in Baker Workspace: Settings, then Alerts to You, then Emails to Me." });
    await fetch("https://api.resend.com/emails", { method: "POST", signal: AbortSignal.timeout(10000), headers: { Authorization: "Bearer " + key, "Content-Type": "application/json", "Idempotency-Key": `paid/${ref}` },
      body: JSON.stringify({ from: "Dream Cake Builder <hello@dreamcakebuilder.com>", to: [to], subject: subject.slice(0, 150), html, text: `${who} paid ${usd(amount)} by card${tip ? ` plus a ${usd(tip)} tip` : ""}. Open Orders: ${SITE}/shop.html#orders` }) });
  } catch (_e) { /* the payment is saved either way */ }
}
// Checks one pending Square checkout and records it once it's paid. Returns the amounts when newly or already paid.
async function settle(p: any) {
  const a = await row(p.business_id); if (!a) return null;
  const t = await tok(a);
  const o = (await sq("/v2/orders/" + encodeURIComponent(p.order_id), t)).order;
  if (!o || o.metadata?.dcb_token !== p.token) return null;
  const pids = (o.tenders || []).map((x: any) => x.payment_id).filter(Boolean);
  let paid = 0, email: string | null = null;
  for (const id of pids) { const py = (await sq("/v2/payments/" + encodeURIComponent(id), t)).payment; if (py?.status === "COMPLETED") { paid += +py.total_money?.amount || 0; email = email || py.buyer_email_address || null; } }
  if (paid < p.amount_cents + p.tip_cents) return null;
  if (p.done) return { amount: p.amount_cents, tip: p.tip_cents };
  const ins = await admin.from("shop_online_payments").insert({ business_id: p.business_id, token: p.token, order_ref: p.order_ref, what: p.what, amount_cents: p.amount_cents, tip_cents: p.tip_cents, currency: "usd", provider: "square", provider_ref: "sq_" + p.order_id, payer_email: email, livemode: LIVE }).select("id").single();
  await admin.from("shop_square_pending").update({ done: true }).eq("order_id", p.order_id);
  if (!ins.error && p.what === "tasting") {
    await admin.from("shop_bookings").update({ paid_cents: p.amount_cents, hold_until: null, status: "confirmed" }).eq("id", p.token).neq("status", "cancelled");
    await notifyPaid(p.business_id, p.token, p.what, p.amount_cents, 0, "sq_" + p.order_id);
  } else if (!ins.error) {
    await fetch(env("SUPABASE_URL") + "/functions/v1/shop-notify", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ kind: "paid", id: ins.data.id }), signal: AbortSignal.timeout(10000) }).catch(() => null);
    await notifyPaid(p.business_id, p.token, p.what, p.amount_cents, p.tip_cents, "sq_" + p.order_id);
    if (p.what !== "rental") await admin.from("shop_quote_links").update({ status: "approved", responded_at: new Date().toISOString() }).eq("token", p.token).eq("status", "sent");
  }
  return { amount: p.amount_cents, tip: p.tip_cents };
}

Deno.serve(async (req) => {
  const origin = req.headers.get("origin") || "";
  const headers: Record<string, string> = { "Content-Type": "application/json", "Cache-Control": "no-store", Vary: "Origin" };
  if (SITES.has(origin)) Object.assign(headers, { "Access-Control-Allow-Origin": origin, "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info", "Access-Control-Allow-Methods": "GET, POST, OPTIONS" });
  const reply = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers });
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers });
  if (req.method === "GET") {
    const id = env("SQUARE_APP_ID"), sec = env("SQUARE_APP_SECRET");
    return reply({ ready: !!(id && sec), mode: LIVE ? "production" : "sandbox", app_id: id ? (id.startsWith("sandbox-") ? "sandbox" : "production") : "missing" });
  }
  if (req.method !== "POST") return reply({ error: "Use POST." }, 405);
  if (!SITES.has(origin)) return reply({ error: "Origin not allowed." }, 403);
  try {
    const raw = await req.text();
    if (raw.length > 4000) throw new PayError("Request too large.", 413);
    let p: any; try { p = JSON.parse(raw); } catch { throw new PayError("Invalid request."); }
    if (!env("SQUARE_APP_ID") || !env("SQUARE_APP_SECRET")) throw new PayError("Square payments are being set up. Please pay another way for now.", 503);

    if (p.action === "options") {
      if (!UUID.test(p.token || "")) throw new PayError("This link isn't available.", 404);
      try {
        const s = await linkState(p.token);
        const balance = s.bal >= MIN ? s.bal : 0;
        return reply({ enabled: s.ok && (s.dep >= MIN || s.bal >= MIN || s.rent >= MIN), rental: s.rent >= MIN ? s.rent : 0, provider: "square", deposit: s.dep >= MIN && s.dep < s.bal ? s.dep : 0, balance, paid: s.since, currency: "usd", tips: !!(s.ok && s.acct?.tips && balance), test: !LIVE });
      } catch (_e) { return reply({ enabled: false }); }
    }
    if (p.action === "book-checkout" || p.action === "book-confirm") {
      if (!UUID.test(p.booking || "")) throw new PayError("This booking isn't available.", 404);
      const b: any = (await admin.from("shop_bookings").select("*").eq("id", p.booking).maybeSingle()).data;
      if (!b || b.status === "cancelled") throw new PayError("This booking isn't available.", 404);
      if (p.action === "book-confirm") {
        if (b.paid_cents > 0) return reply({ ok: true, amount: b.paid_cents });
        const { data } = await admin.from("shop_square_pending").select("*").eq("token", b.id).order("created_at", { ascending: false }).limit(3);
        for (const pend of data || []) { const r = await settle(pend).catch(() => null); if (r) return reply({ ok: true, amount: r.amount }); }
        return reply({ ok: false });
      }
      const due = Math.round(Number(b.fee) * 100) - b.paid_cents;
      if (due < MIN || b.status !== "new") throw new PayError("There's nothing to pay for this booking.", 409);
      if (b.hold_until && new Date(b.hold_until).getTime() < Date.now()) throw new PayError("That time was only held for a little while. Please book it again.", 409);
      const a = await row(b.business_id);
      if (!a || !a.enabled || !a.location_id || a.livemode !== LIVE) throw new PayError("Online payment isn't available for this shop.", 409);
      const shop: any = (await admin.from("shop_businesses").select("slug").eq("id", b.business_id).maybeSingle()).data;
      const j = await sq("/v2/online-checkout/payment-links", await tok(a), { method: "POST", body: {
        idempotency_key: crypto.randomUUID(),
        order: { location_id: a.location_id, reference_id: b.id.slice(0, 36), line_items: [{ name: "Tasting fee", quantity: "1", base_price_money: { amount: due, currency: "USD" } }], metadata: { dcb_token: b.id, dcb_what: "tasting", dcb_tip: "0" } },
        checkout_options: { redirect_url: `${origin}/book.html?shop=${encodeURIComponent(shop?.slug || "")}&b=${b.id}&sq=1`, ask_for_shipping_address: false },
        payment_note: "Tasting fee",
      } });
      const url = j.payment_link?.url || "", oid = j.payment_link?.order_id || "";
      if (!/^https:\/\/([a-z0-9-]+\.)*(square\.link|squareup\.com|squareupsandbox\.com|square\.site)\//.test(url) || !oid) throw new PayError("Square didn't return a checkout link.", 502);
      await admin.from("shop_square_pending").insert({ order_id: oid, business_id: b.business_id, token: b.id, order_ref: "booking:" + b.id, what: "tasting", amount_cents: due, tip_cents: 0 });
      return reply({ url });
    }
    if (p.action === "checkout") {
      if (!UUID.test(p.token || "")) throw new PayError("This link isn't available.", 404);
      const what = p.what === "deposit" ? "deposit" : p.what === "rental" ? "rental" : "balance";
      const s = await linkState(p.token);
      const no = what === "rental" ? rentShut(s.q, s.d) : ""; if (no) throw new PayError(no, 409);
      await mustBeSigned(p.token);
      const amount = what === "deposit" ? s.dep : what === "rental" ? s.rent : s.bal;
      if (!s.ok || amount < MIN) throw new PayError("There's nothing to pay online on this link right now.", 409);
      let tip = 0;
      if (p.tip != null && p.tip !== 0) {
        if (what !== "balance" || !s.acct.tips) throw new PayError("Tips aren't available on this payment.");
        tip = Math.round(Number(p.tip));
        if (!Number.isFinite(tip) || tip < 0 || tip > Math.min(TIP_MAX, amount)) throw new PayError("Please choose a tip between $0 and the balance.");
      }
      const t = await tok(s.acct);
      const label = `${what === "deposit" ? "Deposit" : what === "rental" ? "Refundable rental deposit" : "Payment"} for ${s.isQuote ? "quote" : "invoice"}${s.d.no ? " #" + s.d.no : ""}`;
      const line_items: any[] = [{ name: label, quantity: "1", base_price_money: { amount, currency: "USD" } }];
      if (tip > 0) line_items.push({ name: "Tip", quantity: "1", base_price_money: { amount: tip, currency: "USD" } });
      const j = await sq("/v2/online-checkout/payment-links", t, { method: "POST", body: {
        idempotency_key: crypto.randomUUID(),
        order: { location_id: s.acct.location_id, reference_id: String(s.q.order_ref).slice(0, 40), line_items, metadata: { dcb_token: p.token, dcb_what: what, dcb_tip: String(tip) } },
        checkout_options: { redirect_url: `${origin}/quote.html?t=${p.token}&sq=1`, ask_for_shipping_address: false },
        payment_note: label,
      } });
      const url = j.payment_link?.url || "", oid = j.payment_link?.order_id || "";
      if (!/^https:\/\/([a-z0-9-]+\.)*(square\.link|squareup\.com|squareupsandbox\.com|square\.site)\//.test(url) || !oid) throw new PayError("Square didn't return a checkout link.", 502);
      await admin.from("shop_square_pending").insert({ order_id: oid, business_id: s.q.business_id, token: p.token, order_ref: String(s.q.order_ref).slice(0, 64), what, amount_cents: amount, tip_cents: tip });
      return reply({ url });
    }
    if (p.action === "confirm") {
      if (!UUID.test(p.token || "")) throw new PayError("Invalid request.");
      const { data } = await admin.from("shop_square_pending").select("*").eq("token", p.token).gte("created_at", new Date(Date.now() - 2 * 864e5).toISOString()).order("created_at", { ascending: false }).limit(5);
      for (const pend of data || []) { const r = await settle(pend).catch(() => null); if (r) return reply({ ok: true, what: pend.what, amount: r.amount + r.tip, tip: r.tip }); }
      return reply({ ok: false });
    }

    // Artist actions
    const { biz } = await artist(req);
    let a = await row(biz.id);
    if (a && a.livemode !== LIVE) a = null; // practice-mode account left over after going live
    if (p.action === "connect") {
      const state = crypto.randomUUID().replace(/-/g, "");
      await admin.from("shop_square_states").delete().lt("created_at", new Date(Date.now() - 864e5).toISOString());
      await admin.from("shop_square_states").insert({ state, business_id: biz.id });
      const scope = ["MERCHANT_PROFILE_READ", "PAYMENTS_READ", "PAYMENTS_WRITE", "ORDERS_READ", "ORDERS_WRITE"].join("+");
      return reply({ url: `${BASE}/oauth2/authorize?client_id=${encodeURIComponent(env("SQUARE_APP_ID"))}&scope=${scope}&session=false&state=${state}&redirect_uri=${encodeURIComponent(REDIRECT)}` });
    }
    if (p.action === "oauth") {
      const st = String(p.state || ""), code = String(p.code || "");
      if (!/^[0-9a-f]{32}$/.test(st) || !code || code.length > 500) throw new PayError("That Square link didn't work. Try Connect Square again.");
      const s = (await admin.from("shop_square_states").select("business_id,created_at").eq("state", st).maybeSingle()).data;
      await admin.from("shop_square_states").delete().eq("state", st);
      if (!s || s.business_id !== biz.id || Date.now() - new Date(s.created_at).getTime() > 3600e3) throw new PayError("That Square link expired. Try Connect Square again.");
      const j = await oauth({ grant_type: "authorization_code", code, redirect_uri: REDIRECT });
      const locs = (await sq("/v2/locations", j.access_token)).locations || [];
      const loc = locs.find((l: any) => l.status === "ACTIVE" && (l.capabilities || []).includes("CREDIT_CARD_PROCESSING")) || locs.find((l: any) => l.status === "ACTIVE");
      let name = loc?.business_name || "";
      try { name = (await sq("/v2/merchants/" + encodeURIComponent(j.merchant_id), j.access_token)).merchant?.business_name || name; } catch { /* keep location name */ }
      await admin.from("shop_square_accounts").upsert({ business_id: biz.id, merchant_id: j.merchant_id, location_id: loc?.id || null, business_name: name || null, access_token: j.access_token, refresh_token: j.refresh_token || null, expires_at: j.expires_at || null, livemode: LIVE, updated_at: new Date().toISOString() }, { onConflict: "business_id" });
      return reply({ ok: true, name, location: !!loc });
    }
    if (p.action === "status") {
      if (!a) return reply({ connected: false, live: LIVE });
      return reply({ connected: true, live: LIVE, name: a.business_name || "", location: !!a.location_id, enabled: a.enabled, deposits: a.deposits, tips: a.tips });
    }
    if (p.action === "set") {
      if (!a) throw new PayError("Connect Square first.", 409);
      const upd: Record<string, unknown> = { updated_at: new Date().toISOString() };
      for (const k of ["enabled", "deposits", "tips"]) if (typeof p[k] === "boolean") upd[k] = p[k];
      await admin.from("shop_square_accounts").update(upd).eq("business_id", biz.id);
      return reply({ ok: true });
    }
    if (p.action === "disconnect") {
      if (a) await fetch(BASE + "/oauth2/revoke", { method: "POST", headers: { Authorization: "Client " + env("SQUARE_APP_SECRET"), "Content-Type": "application/json" }, body: JSON.stringify({ client_id: env("SQUARE_APP_ID"), merchant_id: a.merchant_id }), signal: AbortSignal.timeout(10000) }).catch(() => null);
      await admin.from("shop_square_accounts").delete().eq("business_id", biz.id);
      return reply({ ok: true });
    }
    if (p.action === "sweep") {
      const { data } = await admin.from("shop_square_pending").select("*").eq("business_id", biz.id).eq("done", false).gte("created_at", new Date(Date.now() - 7 * 864e5).toISOString()).limit(20);
      let n = 0; for (const pend of data || []) { const r = await settle(pend).catch(() => null); if (r) n++; }
      return reply({ ok: true, recorded: n });
    }
    throw new PayError("Unknown action.");
  } catch (e) {
    const msg = e instanceof PayError ? e.message : "Square payments are temporarily unavailable. Please try again.";
    return reply({ error: msg }, e instanceof PayError ? e.status : 502);
  }
});
