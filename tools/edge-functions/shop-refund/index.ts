// shop-refund: sends money back to a customer's card for a payment they made online (Stripe or Square).
// Artist only (signed in, their own shop). {payment_id, amount_cents, reason?} -> {ok, refunded, id}
// Refunds can't go over what was paid (minus earlier refunds). Cash and other payments are recorded in Orders only.
import { createClient } from "npm:@supabase/supabase-js@2.118.0";

const SITES = new Set(["https://dreamcakebuilder.com", "https://www.dreamcakebuilder.com"]);
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const env = (k: string) => (Deno.env.get(k) || "").trim();
const admin = createClient(env("SUPABASE_URL"), env("SUPABASE_SERVICE_ROLE_KEY"), { auth: { persistSession: false, autoRefreshToken: false } });
const authc = createClient(env("SUPABASE_URL"), env("SUPABASE_ANON_KEY"), { auth: { persistSession: false, autoRefreshToken: false } });
class RefundError extends Error { constructor(msg: string, public status = 400) { super(msg); } }

// ---------- Stripe (connected account) ----------
async function stripeRefund(acctId: string, live: boolean, sessionId: string, amount: number, key: string, reason: string) {
  const sk = env("STRIPE_CONNECT_KEY") || env("STRIPE_API_KEY");
  if (!/^(sk|rk)_(test|live)_/.test(sk)) throw new RefundError("Stripe isn't set up right now.", 503);
  if (/_live_/.test(sk) !== live) throw new RefundError("This payment was made in Stripe test mode, so refund it from your Stripe dashboard.", 409);
  const H = { Authorization: "Bearer " + sk, "Stripe-Account": acctId };
  const s = await fetch("https://api.stripe.com/v1/checkout/sessions/" + encodeURIComponent(sessionId), { headers: H, signal: AbortSignal.timeout(15000) });
  const sj: any = await s.json().catch(() => ({}));
  if (!s.ok || !sj.payment_intent) throw new RefundError(sj?.error?.message || "Stripe couldn't find this payment.", 502);
  const body = new URLSearchParams({ payment_intent: String(sj.payment_intent), amount: String(amount), reason: "requested_by_customer", "metadata[dcb_note]": reason.slice(0, 200) });
  const r = await fetch("https://api.stripe.com/v1/refunds", { method: "POST", headers: { ...H, "Content-Type": "application/x-www-form-urlencoded", "Idempotency-Key": key }, body, signal: AbortSignal.timeout(20000) });
  const rj: any = await r.json().catch(() => ({}));
  if (!r.ok) throw new RefundError(rj?.error?.message || "Stripe couldn't make the refund. Please try again.", 502);
  return String(rj.id || "");
}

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
  if (!r.ok) throw new RefundError(j?.errors?.[0]?.detail || "Square couldn't make the refund. Please try again.", 502);
  return j;
}
async function squareRefund(businessId: string, livePay: boolean, orderId: string, amount: number, key: string, reason: string) {
  const a = (await admin.from("shop_square_accounts").select("*").eq("business_id", businessId).maybeSingle()).data;
  if (!a) throw new RefundError("Square isn't connected anymore, so refund this from your Square dashboard.", 409);
  if (livePay !== SQ_LIVE || a.livemode !== livePay) throw new RefundError("This payment was made in Square practice mode, so it can't be refunded here.", 409);
  const t = await sqToken(a);
  const o = (await sq("/v2/orders/" + encodeURIComponent(orderId), t)).order;
  const pid = (o?.tenders || []).map((x: any) => x.payment_id).find(Boolean);
  if (!pid) throw new RefundError("Square couldn't find this payment.", 502);
  const j = await sq("/v2/refunds", t, { idempotency_key: key.slice(0, 45), payment_id: pid, amount_money: { amount, currency: "USD" }, reason: reason.slice(0, 190) || "Refund" });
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
    if (!UUID.test(p.payment_id || "")) throw new RefundError("That payment wasn't found.", 404);
    const amount = Math.round(Number(p.amount_cents));
    const reason = typeof p.reason === "string" ? p.reason.replace(/[\u0000-\u001F]/g, " ").trim().slice(0, 200) : "";
    if (!Number.isFinite(amount) || amount < 1) throw new RefundError("Enter the refund amount.");
    const pay = (await admin.from("shop_online_payments").select("id,business_id,amount_cents,tip_cents,provider,provider_ref,livemode").eq("id", p.payment_id).maybeSingle()).data;
    if (!pay || pay.business_id !== biz.id) throw new RefundError("That payment wasn't found.", 404);
    const done = (await admin.from("shop_refunds").select("amount_cents").eq("payment_id", pay.id)).data || [];
    const left = pay.amount_cents + (pay.tip_cents || 0) - done.reduce((n: number, r: any) => n + r.amount_cents, 0);
    if (amount > left) throw new RefundError(left > 0 ? `You can refund up to $${(left / 100).toFixed(2)} on this payment.` : "This payment has already been refunded in full.");
    const key = `dcb-refund-${pay.id}-${done.length}-${amount}`;
    let ref = "";
    if ((pay.provider || "stripe") === "square") ref = await squareRefund(biz.id, !!pay.livemode, String(pay.provider_ref || "").replace(/^sq_/, ""), amount, key, reason);
    else {
      const acct = (await admin.from("shop_payment_accounts").select("account_id").eq("business_id", biz.id).maybeSingle()).data;
      if (!acct || !/^cs_/.test(pay.provider_ref || "")) throw new RefundError("Stripe isn't connected anymore, so refund this from your Stripe dashboard.", 409);
      ref = await stripeRefund(acct.account_id, !!pay.livemode, pay.provider_ref, amount, key, reason);
    }
    const ins = await admin.from("shop_refunds").insert({ business_id: biz.id, payment_id: pay.id, amount_cents: amount, provider: pay.provider || "stripe", provider_ref: ref || null, reason: reason || null }).select("id").single();
    return reply({ ok: true, refunded: amount, id: ins.data?.id || null, left: left - amount });
  } catch (e) {
    return reply({ error: e instanceof RefundError ? e.message : "Refunds are unavailable right now. Please try again." }, e instanceof RefundError ? e.status : 502);
  }
});
