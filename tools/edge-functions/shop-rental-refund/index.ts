// shop-rental-refund: sends one rental stand deposit back to the card that paid it (Stripe or Square). Cake payments are never touched.
// Artist only (signed in, their own shop). {order_ref, rental_id, amount_cents} -> {ok, refund_id, amount_cents, provider, at}
// Only charges saved as what='rental' can be used, one refund per rental (database lock). Database: tools/notes/rental-refund.sql
import { createClient } from "npm:@supabase/supabase-js@2.118.0";

const SITES = new Set(["https://dreamcakebuilder.com", "https://www.dreamcakebuilder.com"]);
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const env = (k: string) => (Deno.env.get(k) || "").trim();
const admin = createClient(env("SUPABASE_URL"), env("SUPABASE_SERVICE_ROLE_KEY"), { auth: { persistSession: false, autoRefreshToken: false } });
const authc = createClient(env("SUPABASE_URL"), env("SUPABASE_ANON_KEY"), { auth: { persistSession: false, autoRefreshToken: false } });
class RefundError extends Error { constructor(msg: string, public status = 400) { super(msg); } }

// ---------- Square (artist's own account) ----------
const SQ_LIVE = env("SQUARE_ENV") === "production";
const SQ = SQ_LIVE ? "https://connect.squareup.com" : "https://connect.squareupsandbox.com";
async function sqToken(a: any) {
  if (a.expires_at && new Date(a.expires_at).getTime() - Date.now() < 7 * 864e5 && a.refresh_token) {
    const r = await fetch(SQ + "/oauth2/token", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ client_id: env("SQUARE_APP_ID"), client_secret: env("SQUARE_APP_SECRET"), grant_type: "refresh_token", refresh_token: a.refresh_token }), signal: AbortSignal.timeout(15000) });
    const j: any = await r.json().catch(() => ({}));
    if (r.ok && j.access_token) {
      await admin.from("shop_square_accounts").update({ access_token: j.access_token, refresh_token: j.refresh_token || a.refresh_token, expires_at: j.expires_at || null, updated_at: new Date().toISOString() }).eq("business_id", a.business_id);
      return j.access_token as string;
    }
  }
  return a.access_token as string;
}
async function sq(path: string, token: string, body?: unknown) {
  const r = await fetch(SQ + path, { method: body ? "POST" : "GET", headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined, signal: AbortSignal.timeout(20000) });
  const j: any = await r.json().catch(() => ({}));
  if (!r.ok) throw answer(r.status, j?.errors?.[0]?.detail, "Square");
  return j;
}
// A clear "no" from the card company (safe to try again later) is different from not knowing what happened.
class Refused extends RefundError {}
function answer(status: number, msg: unknown, who: string) {
  const text = String(msg || who + " couldn't make the refund.").slice(0, 200);
  return status >= 400 && status < 500 && status !== 409 && status !== 429 ? new Refused(text, 502) : new RefundError(text, 502);
}
const CHECK = (who: string) => `Check your ${who} dashboard before doing anything else.`;

async function stripeSend(businessId: string, pay: any, amount: number, key: string) {
  const sk = env("STRIPE_CONNECT_KEY") || env("STRIPE_API_KEY");
  if (!/^(sk|rk)_(test|live)_/.test(sk)) throw new Refused("Stripe isn't set up right now.", 503);
  if (/_live_/.test(sk) !== !!pay.livemode) throw new Refused("This payment was made in Stripe practice mode, so it can't be refunded here.", 409);
  const acct = (await admin.from("shop_payment_accounts").select("account_id").eq("business_id", businessId).maybeSingle()).data;
  if (!acct || !/^cs_/.test(pay.provider_ref || "")) throw new Refused("Stripe isn't connected anymore.", 409);
  const H = { Authorization: "Bearer " + sk, "Stripe-Account": acct.account_id };
  const s = await fetch("https://api.stripe.com/v1/checkout/sessions/" + encodeURIComponent(pay.provider_ref), { headers: H, signal: AbortSignal.timeout(15000) });
  const sj: any = await s.json().catch(() => ({}));
  if (!s.ok || !sj.payment_intent) throw answer(s.status, sj?.error?.message, "Stripe");
  const body = new URLSearchParams({ payment_intent: String(sj.payment_intent), amount: String(amount), reason: "requested_by_customer", "metadata[dcb_note]": "Stand deposit returned" });
  const r = await fetch("https://api.stripe.com/v1/refunds", { method: "POST", headers: { ...H, "Content-Type": "application/x-www-form-urlencoded", "Idempotency-Key": key }, body, signal: AbortSignal.timeout(20000) });
  const j: any = await r.json().catch(() => ({}));
  if (!r.ok) throw answer(r.status, j?.error?.message, "Stripe");
  if (j.status === "failed" || j.status === "canceled") throw new Refused("Stripe said the refund failed.", 502);
  return String(j.id || "");
}
async function squareSend(businessId: string, pay: any, amount: number, key: string) {
  const a = (await admin.from("shop_square_accounts").select("*").eq("business_id", businessId).maybeSingle()).data;
  if (!a) throw new Refused("Square isn't connected anymore.", 409);
  if (!!pay.livemode !== SQ_LIVE || a.livemode !== !!pay.livemode) throw new Refused("This payment was made in Square practice mode, so it can't be refunded here.", 409);
  const t = await sqToken(a);
  const o = (await sq("/v2/orders/" + encodeURIComponent(String(pay.provider_ref || "").replace(/^sq_/, "")), t)).order;
  const pid = (o?.tenders || []).map((x: any) => x.payment_id).find(Boolean);
  if (!pid) throw new RefundError("Square couldn't find this payment.", 502);
  const j = await sq("/v2/refunds", t, { idempotency_key: key, payment_id: pid, amount_money: { amount, currency: "USD" }, reason: "Stand deposit returned" });
  if (["REJECTED", "FAILED"].includes(j.refund?.status)) throw new Refused("Square said the refund failed.", 502);
  return String(j.refund?.id || "");
}

Deno.serve(async (req) => {
  const origin = req.headers.get("origin") || "";
  const headers: Record<string, string> = { "Content-Type": "application/json", "Cache-Control": "no-store", Vary: "Origin" };
  if (SITES.has(origin)) Object.assign(headers, { "Access-Control-Allow-Origin": origin, "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info", "Access-Control-Allow-Methods": "POST, OPTIONS" });
  const reply = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers });
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers });
  if (req.method !== "POST") return reply({ error: "Use POST." }, 405);
  if (!SITES.has(origin)) return reply({ error: "Origin not allowed." }, 403);
  try {
    const h = req.headers.get("authorization") || "";
    if (!h.startsWith("Bearer ")) throw new RefundError("Sign in first.", 401);
    const { data: { user }, error } = await authc.auth.getUser(h.slice(7));
    if (error || !user) throw new RefundError("Sign in first.", 401);
    const biz = (await admin.from("shop_businesses").select("id").eq("owner_id", user.id).maybeSingle()).data;
    if (!biz) throw new RefundError("Set up your shop in Orders first.", 409);
    const p: any = await req.json().catch(() => ({}));
    // The amount comes from the saved order, never from the button. The button's amount must only agree with it.
    const snap: any = (await admin.from("shop_snapshots").select("data").eq("business_id", biz.id).maybeSingle()).data?.data;
    const order = (snap?.orders || []).find((x: any) => x.id === p.order_ref);
    const rental = (order?.rentals || []).find((x: any) => x.id === p.rental_id);
    if (!rental || !UUID.test(rental.payId || "")) throw new RefundError("This order is still saving. Wait a few seconds and try again.", 409);
    const amount = Math.round(Math.min(Number(rental.paid) || 0, Number(rental.dep) || 0) * 100);
    if (!(amount > 0) || amount !== Number(p.amount_cents)) throw new RefundError("The deposit amount changed. Close the order, open it again and try once more.", 409);
    // A deposit already recorded by hand is never sent a second time.
    if (rental.refunded && !rental.cardRefund) throw new RefundError("This deposit is already recorded as refunded.", 409);
    const c = await admin.rpc("shop_rental_refund_claim", { p_biz: biz.id, p_order: order.id, p_rental: rental.id, p_payment: rental.payId, p_cents: amount });
    if (c.error || !c.data) throw new RefundError("Nothing was sent. Please try again.", 503);
    const st = c.data.state, row = c.data.row;
    if (st === "done") return reply({ ok: true, already: true, refund_id: row.id, amount_cents: row.amount_cents, provider: row.provider, at: row.done_at });
    if (st === "busy") throw new RefundError("This refund is already being sent. Wait one minute, then open the order again.", 409);
    if (st === "stale") throw new RefundError("An earlier try never got an answer. Check your Stripe or Square dashboard before doing anything else.", 409);
    if (st === "over") throw new RefundError("That card payment has already been refunded. Check your Stripe or Square dashboard.", 409);
    if (st !== "send") throw new RefundError("That card payment wasn't found, so nothing was sent.", 404);
    const pay = (await admin.from("shop_online_payments").select("provider,provider_ref,livemode").eq("id", row.payment_id).maybeSingle()).data;
    const who = row.provider === "square" ? "Square" : "Stripe", key = "dcbst-" + row.id;
    let ref = "";
    try {
      ref = who === "Square" ? await squareSend(biz.id, pay, row.amount_cents, key) : await stripeSend(biz.id, pay, row.amount_cents, key);
    } catch (e) {
      if (e instanceof Refused) {
        await admin.from("shop_rental_refunds").update({ status: "failed", error: e.message, updated_at: new Date().toISOString() }).eq("id", row.id);
        throw new RefundError(`Not refunded. ${e.message} ${CHECK(who)}`, 502);
      }
      // No clear answer: keep the lock, so a second try can only repeat this same refund.
      throw new RefundError(`We couldn't reach ${who} for a clear answer, so this isn't marked refunded. ${CHECK(who)}`, 502);
    }
    const d = await admin.rpc("shop_rental_refund_done", { p_id: row.id, p_ref: ref || null });
    if (d.error) throw new RefundError(`The money was sent, but saving it failed. ${CHECK(who)}`, 500);
    return reply({ ok: true, refund_id: row.id, amount_cents: row.amount_cents, provider: row.provider, at: new Date().toISOString() });
  } catch (e) {
    return reply({ error: e instanceof RefundError ? e.message : "Nothing was marked refunded. Check your Stripe or Square dashboard before trying again." }, e instanceof RefundError ? e.status : 502);
  }
});
