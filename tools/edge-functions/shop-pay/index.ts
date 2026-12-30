// Card payments that go straight to each cake artist's own Stripe account (Stripe Connect).
// Dream Cake Builder takes no cut; Stripe sets and collects its own processing fee from the artist.
//  Artist (signed in):   {action:"connect"}  -> onboarding link (creates the Stripe account the first time)
//                        {action:"status"}   -> refreshes and returns the account state
//                        {action:"set", enabled?, deposits?, tips?}
//                        {action:"disconnect"} -> unlink Stripe from this shop (to start over)
//  Customer (no account):{action:"options", token}                 -> what can be paid on a quote or invoice link
//                        {action:"checkout", token, what, tip?}    -> Stripe Checkout link on the artist's account
//                        {action:"confirm", token, session}        -> records a finished payment (also done by webhook)
//  Stripe:               POST with stripe-signature header    -> checkout.session.completed from connected accounts
// Tips: only on the final balance, only when the artist turns them on, never preselected. A tip is its own
// line on Stripe Checkout and is stored apart from the order's payments so balances and sales stay accurate.
import Stripe from "npm:stripe@22.6.0";
import { createClient } from "npm:@supabase/supabase-js@2.118.0";
import { dcbLead, dcbMail, dcbP } from "../_shared/dcb.ts";

const SITES = new Set(["https://dreamcakebuilder.com", "https://www.dreamcakebuilder.com"]);
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const env = (k: string) => Deno.env.get(k) || "";
const keyFrom = (name: string, legacy: string) => { try { return JSON.parse(env(name) || "{}").default || env(legacy); } catch { return env(legacy); } };
const admin = createClient(env("SUPABASE_URL"), keyFrom("SUPABASE_SECRET_KEYS", "SUPABASE_SERVICE_ROLE_KEY"), { auth: { persistSession: false, autoRefreshToken: false } });
const authc = createClient(env("SUPABASE_URL"), keyFrom("SUPABASE_PUBLISHABLE_KEYS", "SUPABASE_ANON_KEY"), { auth: { persistSession: false, autoRefreshToken: false } });

class PayError extends Error { constructor(msg: string, public status = 400) { super(msg); } }
function stripeClient() {
  const key = env("STRIPE_CONNECT_KEY") || env("STRIPE_API_KEY");
  if (!/^(sk|rk)_(test|live)_/.test(key)) throw new PayError("Online payments are being set up. Please pay another way for now.", 503);
  const live = /_live_/.test(key);
  if (live && env("DCB_CONNECT_LIVE") !== "true") throw new PayError("Online payments are not switched on yet.", 503);
  return { stripe: new Stripe(key, { apiVersion: "2026-08-26.dahlia", httpClient: Stripe.createFetchHttpClient(), maxNetworkRetries: 2 }), live };
}
const V2 = "2026-11-18.endive";
async function v2(path: string, body: unknown) {
  const key = env("STRIPE_CONNECT_KEY") || env("STRIPE_API_KEY");
  const r = await fetch("https://api.stripe.com" + path, { method: "POST", headers: { Authorization: "Bearer " + key, "Stripe-Version": V2, "Content-Type": "application/json" }, body: JSON.stringify(body), signal: AbortSignal.timeout(15000) });
  const j: any = await r.json().catch(() => ({}));
  if (!r.ok) throw new PayError(j?.error?.message || "Stripe couldn't set up the account. Please try again.", 502);
  return j;
}
const cents = (s: unknown) => {
  // Reads "$1,234.50", "1.234,50", "50,00" and "50" the same way a person would; the last separator is the decimal point only when 1 or 2 digits follow it.
  let t = String(s ?? "").replace(/[^0-9.,\-]/g, ""); const neg = t.startsWith("-") || t.endsWith("-"); t = t.replace(/-/g, "");
  const i = Math.max(t.lastIndexOf("."), t.lastIndexOf(","));
  if (i >= 0 && t.length - i - 1 <= 2 && t.length - i - 1 >= 1) t = t.slice(0, i).replace(/[.,]/g, "") + "." + t.slice(i + 1); else t = t.replace(/[.,]/g, "");
  const n = Number(t); return Number.isFinite(n) ? (neg ? -1 : 1) * Math.round(n * 100) : 0;
};
const TIP_MAX = 100000; // $1,000 safety cap

async function artist(req: Request) {
  const a = req.headers.get("authorization") || "";
  if (!a.startsWith("Bearer ")) throw new PayError("Sign in first.", 401);
  const { data: { user }, error } = await authc.auth.getUser(a.slice(7));
  if (error || !user) throw new PayError("Sign in first.", 401);
  const b = await admin.from("shop_businesses").select("id,name,email").eq("owner_id", user.id).maybeSingle();
  if (!b.data) throw new PayError("Set up your shop in Orders first.", 409);
  return { user, biz: b.data };
}
async function accountRow(businessId: string) {
  return (await admin.from("shop_payment_accounts").select("*").eq("business_id", businessId).maybeSingle()).data;
}
async function refresh(stripe: Stripe, live: boolean, businessId: string, accountId: string) {
  const acct = await stripe.accounts.retrieve(accountId);
  const row = { business_id: businessId, account_id: accountId, livemode: live, charges_enabled: !!acct.charges_enabled, details_submitted: !!acct.details_submitted, updated_at: new Date().toISOString() };
  await admin.from("shop_payment_accounts").upsert(row, { onConflict: "business_id" });
  return { ...row, requirements: (acct.requirements?.currently_due || []).length, disabled_reason: acct.requirements?.disabled_reason || null };
}

// A rental deposit is taken only on an open quote or order: not declined, not past its deadline. Signing is checked by mustBeSigned.
function rentShut(q: any, d: any) {
  if (q.status === "declined") return `This ${d.kind === "quote" ? "quote" : "order"} was declined, so the rental deposit can't be paid. Please message your cake artist.`;
  if (d.kind === "quote" && q.expires_at && new Date(q.expires_at).getTime() < Date.now() && (q.status !== "approved" || !+d.holdOff)) return "This quote has expired, so the rental deposit can't be paid. Please message your cake artist to reopen it.";
  return "";
}
// What is still owed on a link, counting card payments made since the artist last shared it (tips not included).
async function linkState(token: string) {
  const l = await admin.from("shop_quote_links").select("token,business_id,order_ref,doc,status,updated_at,expires_at,messages").eq("token", token).maybeSingle();
  const q: any = l.data;
  if (!q || q.status === "revoked") throw new PayError("This link isn't available.", 404);
  const d = q.doc || {};
  if (d.cancelled) throw new PayError("This order was cancelled.", 409);
  // An accepted quote keeps its deadline: once it passes with nothing paid, the date is released (unless the artist turned that off).
  if (d.kind === "quote" && q.status === "approved" && !d.holdOff && q.expires_at && new Date(q.expires_at).getTime() < Date.now()) throw new PayError("The deadline to pay for this date has passed. Please message your cake artist to reopen it.", 409);
  const acct = await accountRow(q.business_id);
  const paid = await admin.from("shop_online_payments").select("amount_cents,created_at,what").eq("token", token).gt("created_at", q.updated_at);
  // A rental deposit is held money, not money toward the cake: it never lowers the balance.
  const since = (paid.data || []).reduce((n: number, p: any) => n + (p.what === "deposit" || p.what === "balance" ? p.amount_cents : 0), 0);
  const rentPaid = (paid.data || []).reduce((n: number, p: any) => n + (p.what === "rental" ? p.amount_cents : 0), 0);
  const bal = Math.max(0, cents(d.bal) - since), dep = Math.min(bal, Math.max(0, cents(d.dep) - since));
  const isQuote = d.kind === "quote";
  const ok = !!(acct && acct.enabled && acct.charges_enabled);
  const part = ok && (acct.deposits || !isQuote) && !dep ? nextPart(d, since, bal) : null;
  return { q, d, acct, since, rent: ok && !rentShut(q, d) ? Math.max(0, cents(d.rentDue) - rentPaid) : 0, dep: ok && (acct.deposits || !isQuote) ? dep : 0, bal: ok ? bal : 0, part, waiting: addonWait(q, d), ok, isQuote };
}
// Add-ons asked for and not yet answered: the total is about to change, so no checkout opens.
function addonWait(q: any, d: any) {
  if (q.status !== "approved" || d.kind !== "quote") return false;
  const last = (Array.isArray(q.messages) ? q.messages : []).filter((m: any) => m?.act === "approve").pop();
  if (!last || !/^Add-ons requested: /.test(String(last.msg || ""))) return false;
  const done = Date.parse(String(d.addonsOk || ""));
  return !(done >= Date.parse(String(last.at)));
}
// The next unpaid line of a payment schedule the artist made (a midpoint payment, say), when it is less than the balance.
function nextPart(d: any, since: number, bal: number) {
  const sc = Array.isArray(d.sched) ? d.sched : [];
  if (sc.length < 2 || !sc.some((x: any) => x.got != null)) return null;
  let extra = since;
  for (const x of sc) {
    let more = (+x.amt || 0) - (+x.got || 0);
    const used = Math.min(Math.max(0, more), extra);
    extra -= used; more -= used;
    if (more >= 50) return more < bal ? { amt: Math.round(more), label: String(x.label || "Next payment").slice(0, 40) } : null;
  }
  return null;
}
// ---- Paid tastings: the fee is paid right when booking, before the time is confirmed.
async function bookingFor(id: string) {
  if (!UUID.test(id || "")) throw new PayError("This booking isn't available.", 404);
  const b: any = (await admin.from("shop_bookings").select("*").eq("id", id).maybeSingle()).data;
  if (!b || b.status === "cancelled") throw new PayError("This booking isn't available.", 404);
  return b;
}
async function recordBooking(s: any, accountId: string, live: boolean) {
  const m = s.metadata, acct = await accountRow(m.dcb_business);
  if (!acct || acct.account_id !== accountId) return false;
  const b: any = (await admin.from("shop_bookings").select("*").eq("id", m.dcb_book).eq("business_id", m.dcb_business).maybeSingle()).data;
  if (!b) return false;
  const total = +s.amount_total || 0;
  const ins = await admin.from("shop_online_payments").insert({
    business_id: m.dcb_business, token: b.id, order_ref: "booking:" + b.id, what: "tasting",
    amount_cents: total, tip_cents: 0, currency: s.currency || "usd", provider_ref: s.id, payer_email: s.customer_details?.email || b.email, livemode: live,
  }).select("id").single();
  if (ins.error) return false;
  await admin.from("shop_bookings").update({ paid_cents: total, hold_until: null, status: b.status === "cancelled" ? "cancelled" : "confirmed" }).eq("id", b.id);
  await notifyPaid(m.dcb_business, b.id, "tasting", total, 0, `${b.first_name} ${b.last_name}`, String(s.id));
  return true;
}
// Online payment opens after the customer signs (owner, Dec 16): quotes are approved by signing, and so is any contract.
// If the check itself fails, no checkout is opened.
async function mustBeSigned(token: string) {
  const r = await admin.rpc("shop_quote_must_sign", { p_token: token });
  if (r.error) throw new PayError("Payments are temporarily unavailable. Please try again.", 503);
  if (r.data !== false) throw new PayError("Please sign to approve first, then you can pay. Refresh this page if you don't see where to sign.", 409);
}
// Tell the artist the moment a customer pays online (once per payment: only after the payment row was newly saved).
const esc = (v: unknown) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
const usd = (c: number) => "$" + (c / 100).toFixed(2);
async function notifyPaid(businessId: string, token: string, what: string, amount: number, tip: number, payer: string, ref: string) {
  try {
    const key = env("RESEND_API_KEY"); if (!key) return;
    const b = (await admin.from("shop_businesses").select("name,email,owner_id").eq("id", businessId).maybeSingle()).data;
    if (!b) return;
    const st: any = (await admin.from("shop_snapshots").select("data").eq("business_id", businessId).maybeSingle()).data?.data?.settings || {};
    if (st.alerts === false) return;
    const ok = (e: unknown) => typeof e === "string" && /^[^@\s<>",;]+@[^@\s<>",;]+\.[^@\s<>",;]+$/.test(e);
    let to = ok(st.email) ? st.email : ok(b.email) ? b.email : "";
    if (!to) { const u = await admin.auth.admin.getUserById(b.owner_id); to = u.data.user?.email || ""; }
    if (!to) return;
    const d: any = (await admin.from("shop_quote_links").select("doc").eq("token", token).maybeSingle()).data?.doc || {};
    const who = String(d.customer || payer || "A customer").slice(0, 80), no = d.no ? ` #${d.no}` : "";
    const label = what === "deposit" ? "deposit" : what === "rental" ? "rental deposit" : what === "tasting" ? "tasting fee" : "payment";
    const forWhat = what === "deposit" ? " for their deposit" : what === "rental" ? " for a refundable rental deposit" : what === "tasting" ? " for their tasting" : "";
    const subject = `${who} paid ${usd(amount)} (${label})${no ? " on" + no : ""}${tip ? ` + ${usd(tip)} tip` : ""}`;
    const site = "https://www.dreamcakebuilder.com";
    const html = dcbMail({ pre: subject, title: "You Got Paid", body: dcbLead(`<b>${esc(who)}</b> paid <b>${usd(amount)}</b> by card${forWhat}${no ? ` on ${esc(no.trim())}` : ""}${tip ? `, plus a <b>${usd(tip)}</b> tip` : ""}.`) +
      dcbP("It goes to your Stripe account, and it's added to the order the next time you open Orders.", "mut", "margin-bottom:22px"), button: ["Open Orders", site + "/shop.html#orders"], help: false, foot: "Turn these emails off in Baker Workspace: Settings, then Alerts to You, then Emails to Me." });
    const text = `${who} paid ${usd(amount)} by card${forWhat}${no ? " on" + no : ""}${tip ? `, plus a ${usd(tip)} tip` : ""}.\n\nOpen Orders: ${site}/shop.html#orders`;
    await fetch("https://api.resend.com/emails", { method: "POST", signal: AbortSignal.timeout(10000),
      headers: { Authorization: "Bearer " + key, "Content-Type": "application/json", "Idempotency-Key": `paid/${ref}` },
      body: JSON.stringify({ from: "Dream Cake Builder <hello@dreamcakebuilder.com>", to: [to], subject: subject.slice(0, 150), html, text, tags: [{ name: "kind", value: "alert" }] }) });
  } catch (_e) { /* the payment is saved either way */ }
}
async function record(s: any, accountId: string, live: boolean) {
  if (s?.payment_status === "paid" && s.metadata?.dcb_book) return recordBooking(s, accountId, live);
  if (!s || s.payment_status !== "paid" || !s.metadata?.dcb_token) return false;
  const m = s.metadata, acct = await accountRow(m.dcb_business);
  if (!acct || acct.account_id !== accountId) return false;
  const total = +s.amount_total || 0;
  const tip = Math.max(0, Math.min(total, parseInt(m.dcb_tip || "0", 10) || 0));
  const ins = await admin.from("shop_online_payments").insert({
    business_id: m.dcb_business, token: m.dcb_token, order_ref: m.dcb_order, what: m.dcb_what === "deposit" ? "deposit" : m.dcb_what === "rental" ? "rental" : "balance",
    amount_cents: total - tip, tip_cents: tip, currency: s.currency || "usd", provider_ref: s.id, payer_email: s.customer_details?.email || null, livemode: live,
  }).select("id").single();
  if (ins.error) return false;
  // The customer's payment thank-you email (the artist's own template, if they use automatic emails).
  await fetch(env("SUPABASE_URL") + "/functions/v1/shop-notify", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ kind: "paid", id: ins.data.id }), signal: AbortSignal.timeout(10000) }).catch(() => null);
  await notifyPaid(m.dcb_business, m.dcb_token, m.dcb_what === "deposit" ? "deposit" : m.dcb_what === "rental" ? "rental" : "balance", total - tip, tip, String(s.customer_details?.name || ""), String(s.id));
  if (m.dcb_what === "rental") return true; // a deposit on a stand says nothing about the quote
  // Paying a quote's deposit or balance counts as approving it.
  await admin.from("shop_quote_links").update({ status: "approved", responder_name: String(s.customer_details?.name || "").slice(0, 120) || null, responded_at: new Date().toISOString() })
    .eq("token", m.dcb_token).eq("status", "sent");
  return true;
}

Deno.serve(async (req) => {
  const origin = req.headers.get("origin") || "";
  const headers: Record<string, string> = { "Content-Type": "application/json", "Cache-Control": "no-store", Vary: "Origin" };
  if (SITES.has(origin)) Object.assign(headers, { "Access-Control-Allow-Origin": origin, "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info", "Access-Control-Allow-Methods": "POST, OPTIONS" });
  const reply = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers });
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers });
  if (req.method !== "POST") return reply({ error: "Use POST." }, 405);

  // Stripe webhook (connected accounts): no browser origin, signed by Stripe.
  const sig = req.headers.get("stripe-signature");
  if (sig) {
    try {
      const secret = env("STRIPE_CONNECT_WEBHOOK_SECRET");
      if (!secret.startsWith("whsec_")) return reply({ received: true, ignored: "not configured" });
      const { stripe, live } = stripeClient();
      const raw = await req.text();
      const ev: any = await stripe.webhooks.constructEventAsync(raw, sig, secret);
      if (["checkout.session.completed", "checkout.session.async_payment_succeeded"].includes(ev.type) && ev.account) await record(ev.data.object, ev.account, live);
      return reply({ received: true });
    } catch (_e) { return reply({ error: "Bad signature" }, 400); }
  }

  if (!SITES.has(origin)) return reply({ error: "Origin not allowed." }, 403);
  try {
    const raw = await req.text();
    if (raw.length > 2000) throw new PayError("Request too large.", 413);
    let p: any; try { p = JSON.parse(raw); } catch { throw new PayError("Invalid request."); }

    if (p.action === "options") {
      if (!UUID.test(p.token || "")) throw new PayError("This link isn't available.", 404);
      try {
        const s = await linkState(p.token);
        if (s.waiting) return reply({ enabled: false, waiting: true, paid: s.since });
        const balance = s.bal >= 50 ? s.bal : 0;
        return reply({ enabled: s.ok && (s.dep >= 50 || s.bal >= 50 || s.rent >= 50), rental: s.rent >= 50 ? s.rent : 0, deposit: s.dep >= 50 && s.dep < s.bal ? s.dep : 0, balance, paid: s.since, installment: s.part?.amt || 0, label: s.part?.label || "", currency: "usd", tips: !!(s.ok && s.acct?.tips && balance) });
      } catch (_e) { return reply({ enabled: false }); }
    }
    if (p.action === "book-checkout") {
      const b = await bookingFor(p.booking);
      const due = Math.round(Number(b.fee) * 100) - b.paid_cents;
      if (due < 50 || b.status !== "new") throw new PayError("There's nothing to pay for this booking.", 409);
      if (b.hold_until && new Date(b.hold_until).getTime() < Date.now()) throw new PayError("That time was only held for a little while. Please book it again.", 409);
      const acct = await accountRow(b.business_id), { stripe, live } = stripeClient();
      if (!acct || !acct.enabled || !acct.charges_enabled || acct.livemode !== live) throw new PayError("Online payment isn't available for this shop.", 409);
      const shop: any = (await admin.from("shop_businesses").select("name,slug").eq("id", b.business_id).maybeSingle()).data;
      const meta = { dcb_book: b.id, dcb_business: b.business_id }, back = `${origin}/book.html?shop=${encodeURIComponent(shop?.slug || "")}&b=${b.id}`;
      const session = await stripe.checkout.sessions.create({
        mode: "payment", customer_email: b.email,
        line_items: [{ quantity: 1, price_data: { currency: "usd", unit_amount: due, product_data: { name: "Tasting fee", description: String(shop?.name || "Your cake artist").slice(0, 200) } } }],
        success_url: `${back}&paid={CHECKOUT_SESSION_ID}`, cancel_url: `${back}&stopped=1`,
        metadata: meta, payment_intent_data: { metadata: meta, description: "Tasting fee" },
        expires_at: Math.floor(Date.now() / 1000) + 31 * 60,
      }, { stripeAccount: acct.account_id, idempotencyKey: `dcb-book-${b.id}-${due}-${Math.floor(Date.now() / 600000)}` });
      if (!session.url || !/^https:\/\/checkout\.stripe\.com\//.test(session.url)) throw new PayError("Stripe didn't return a checkout link.", 502);
      return reply({ url: session.url });
    }
    if (p.action === "book-confirm") {
      if (!/^cs_(test|live)_[A-Za-z0-9]+$/.test(p.session || "")) throw new PayError("Invalid request.");
      const b = await bookingFor(p.booking), acct = await accountRow(b.business_id);
      if (!acct) return reply({ ok: false });
      const { stripe, live } = stripeClient();
      const s: any = await stripe.checkout.sessions.retrieve(p.session, {}, { stripeAccount: acct.account_id });
      if (s.metadata?.dcb_book !== b.id) return reply({ ok: false });
      await record(s, acct.account_id, live);
      return reply({ ok: s.payment_status === "paid", amount: s.amount_total });
    }
    if (p.action === "checkout") {
      if (!UUID.test(p.token || "")) throw new PayError("This link isn't available.", 404);
      const what = p.what === "deposit" ? "deposit" : p.what === "installment" ? "installment" : p.what === "rental" ? "rental" : "balance";
      const s = await linkState(p.token);
      const no = what === "rental" ? rentShut(s.q, s.d) : ""; if (no) throw new PayError(no, 409);
      await mustBeSigned(p.token);
      if (s.waiting) throw new PayError("Waiting for your updated total before you pay. Your cake artist will send it.", 409);
      const amount = what === "deposit" ? s.dep : what === "installment" ? s.part?.amt || 0 : what === "rental" ? s.rent : s.bal;
      if (!s.ok || amount < 50) throw new PayError("There's nothing to pay online on this link right now.", 409);
      let tip = 0;
      if (p.tip != null && p.tip !== 0) {
        if (what !== "balance" || !s.acct.tips) throw new PayError("Tips aren't available on this payment.");
        tip = Math.round(Number(p.tip));
        if (!Number.isFinite(tip) || tip < 0 || tip > Math.min(TIP_MAX, amount)) throw new PayError("Please choose a tip between $0 and the balance.");
      }
      const { stripe, live } = stripeClient();
      if (s.acct.livemode !== live) throw new PayError("Online payments are being set up. Please pay another way for now.", 503);
      const label = `${what === "deposit" ? "Deposit" : what === "installment" ? s.part!.label : what === "rental" ? "Refundable rental deposit" : "Payment"} for ${s.isQuote ? "quote" : "invoice"}${s.d.no ? " #" + s.d.no : ""}`;
      const meta = { dcb_token: p.token, dcb_business: s.q.business_id, dcb_order: String(s.q.order_ref).slice(0, 64), dcb_what: what, dcb_tip: String(tip) };
      const biz = String(s.d.biz || "Your cake artist").slice(0, 200);
      const line_items: any[] = [{ quantity: 1, price_data: { currency: "usd", unit_amount: amount, product_data: { name: label, description: biz } } }];
      if (tip > 0) line_items.push({ quantity: 1, price_data: { currency: "usd", unit_amount: tip, product_data: { name: "Tip", description: `Thank you from ${biz}`.slice(0, 200) } } });
      const site = origin;
      const bucket = Math.floor(Date.now() / 600000); // same key and same params for 10 min, so a retry reopens the same checkout
      const session = await stripe.checkout.sessions.create({
        mode: "payment",
        line_items,
        success_url: `${site}/quote.html?t=${p.token}&paid={CHECKOUT_SESSION_ID}`,
        cancel_url: `${site}/quote.html?t=${p.token}&stopped=${what}`,
        metadata: meta, payment_intent_data: { metadata: meta, description: label + (tip > 0 ? " + tip" : "") },
        expires_at: (bucket + 1) * 600 + 3600, // 60-70 min out, fixed per window
      }, { stripeAccount: s.acct.account_id, idempotencyKey: `dcb-pay-${p.token}-${what}-${amount}-${tip}-${s.since}-${bucket}` });
      if (!session.url || !/^https:\/\/checkout\.stripe\.com\//.test(session.url)) throw new PayError("Stripe didn't return a checkout link.", 502);
      return reply({ url: session.url });
    }
    if (p.action === "confirm") {
      if (!UUID.test(p.token || "") || !/^cs_(test|live)_[A-Za-z0-9]+$/.test(p.session || "")) throw new PayError("Invalid request.");
      const l = await admin.from("shop_quote_links").select("business_id").eq("token", p.token).maybeSingle();
      const acct = l.data && await accountRow(l.data.business_id);
      if (!acct) return reply({ ok: false });
      const { stripe, live } = stripeClient();
      const s: any = await stripe.checkout.sessions.retrieve(p.session, {}, { stripeAccount: acct.account_id });
      if (s.metadata?.dcb_token !== p.token) return reply({ ok: false });
      await record(s, acct.account_id, live);
      return reply({ ok: s.payment_status === "paid", what: s.metadata?.dcb_what || "", amount: s.amount_total, tip: parseInt(s.metadata?.dcb_tip || "0", 10) || 0 });
    }

    // Artist actions
    const { user, biz } = await artist(req);
    const { stripe, live } = stripeClient();
    let row = await accountRow(biz.id);
    if (row && row.livemode !== live) row = null; // test account left over after going live
    if (p.action === "connect") {
      if (!row) {
        // Accounts v2: the artist gets the full Stripe Dashboard; Stripe collects its card fees from them and covers losses.
        const acct = await v2("/v2/core/accounts", {
          display_name: (biz.name || "Cake artist").slice(0, 100), contact_email: biz.email || user.email || undefined,
          identity: { country: "US" }, dashboard: "full",
          defaults: { responsibilities: { fees_collector: "stripe", losses_collector: "stripe" } },
          configuration: { merchant: { capabilities: { card_payments: { requested: true } }, mcc: "5462" } },
          metadata: { dcb_business: biz.id },
        });
        await admin.from("shop_payment_accounts").upsert({ business_id: biz.id, account_id: acct.id, livemode: live, updated_at: new Date().toISOString() }, { onConflict: "business_id" });
        row = await accountRow(biz.id);
      }
      const link = await v2("/v2/core/account_links", { account: row.account_id, use_case: { type: "account_onboarding", account_onboarding: {
        refresh_url: `${origin}/shop.html?stripe=refresh#preferences`, return_url: `${origin}/shop.html?stripe=return#preferences` } } });
      return reply({ url: link.url });
    }
    if (p.action === "status") {
      if (!row) return reply({ connected: false, live });
      const st = await refresh(stripe, live, biz.id, row.account_id);
      return reply({ connected: true, live, ...st, enabled: row.enabled, deposits: row.deposits, tips: !!row.tips });
    }
    if (p.action === "disconnect") {
      // Unlinks the Stripe account from this shop so the artist can connect again from scratch. The Stripe account itself
      // (and any payments already made) stays in Stripe; Pay buttons disappear from links until they connect again.
      await admin.from("shop_payment_accounts").delete().eq("business_id", biz.id);
      return reply({ ok: true });
    }
    if (p.action === "set") {
      if (!row) throw new PayError("Connect Stripe first.", 409);
      const upd: Record<string, unknown> = { updated_at: new Date().toISOString() };
      if (typeof p.enabled === "boolean") upd.enabled = p.enabled;
      if (typeof p.deposits === "boolean") upd.deposits = p.deposits;
      if (typeof p.tips === "boolean") upd.tips = p.tips;
      await admin.from("shop_payment_accounts").update(upd).eq("business_id", biz.id);
      return reply({ ok: true });
    }
    throw new PayError("Unknown action.");
  } catch (e) {
    const msg = e instanceof PayError ? e.message : (e as any)?.raw?.message || "Payments are temporarily unavailable. Please try again.";
    return reply({ error: msg }, e instanceof PayError ? e.status : 502);
  }
});
