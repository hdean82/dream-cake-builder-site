// Gift vouchers sold online. The money goes straight to the cake artist's own Stripe account (same Connect setup as shop-pay).
//  Customer (no account): {action:"info", slug}                       -> can this shop sell vouchers, and its name
//                         {action:"checkout", slug, amount, buyer_name, buyer_email, rf, rl, remail, message}
//                                                                      -> Stripe Checkout link on the artist's account
//                         {action:"confirm", slug, session}           -> records a finished purchase (idempotent)
//  Artist (signed in):    {action:"state"} {action:"set", vouchers}   -> turn voucher sales on or off
//                         {action:"sync"}                             -> records any paid purchases that were missed
// A paid purchase becomes a row in shop_voucher_sales with a code (GV-XXXX-XXXX). The artist's Orders app imports new rows into
// its Gift Vouchers list. Emails: the gift goes to the recipient (if given), a receipt to the buyer, and a note to the artist.
import Stripe from "npm:stripe@22.6.0";
import { createClient } from "npm:@supabase/supabase-js@2.118.0";
import { dcbLead, dcbMail, dcbP } from "../_shared/dcb.ts";

const SITES = new Set(["https://dreamcakebuilder.com", "https://www.dreamcakebuilder.com"]);
const env = (k: string) => Deno.env.get(k) || "";
const keyFrom = (name: string, legacy: string) => { try { return JSON.parse(env(name) || "{}").default || env(legacy); } catch { return env(legacy); } };
const admin = createClient(env("SUPABASE_URL"), keyFrom("SUPABASE_SECRET_KEYS", "SUPABASE_SERVICE_ROLE_KEY"), { auth: { persistSession: false, autoRefreshToken: false } });
const authc = createClient(env("SUPABASE_URL"), keyFrom("SUPABASE_PUBLISHABLE_KEYS", "SUPABASE_ANON_KEY"), { auth: { persistSession: false, autoRefreshToken: false } });

class VErr extends Error { constructor(msg: string, public status = 400) { super(msg); } }
const MIN = 10, MAX = 500; // dollars
const SLUG = /^[a-z0-9-]{2,60}$/;
const EMAIL = /^[^@\s<>",;]+@[^@\s<>",;]+\.[^@\s<>",;]+$/;
const clean = (v: unknown, n: number) => String(v ?? "").replace(/[\u0000-\u001f<>]/g, " ").trim().slice(0, n);
const esc = (v: unknown) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
const usd = (c: number) => "$" + (c / 100).toFixed(2);

function stripeClient() {
  const key = env("STRIPE_CONNECT_KEY") || env("STRIPE_API_KEY");
  if (!/^(sk|rk)_(test|live)_/.test(key)) throw new VErr("Gift vouchers are being set up. Please try again later.", 503);
  const live = /_live_/.test(key);
  if (live && env("DCB_CONNECT_LIVE") !== "true") throw new VErr("Online payments are not switched on yet.", 503);
  return { stripe: new Stripe(key, { apiVersion: "2026-08-26.dahlia", httpClient: Stripe.createFetchHttpClient(), maxNetworkRetries: 2 }), live };
}
async function shopBySlug(slug: string) {
  if (!SLUG.test(slug || "")) throw new VErr("This shop isn't available.", 404);
  const b = (await admin.from("shop_businesses").select("id,name,email,owner_id,public_info").eq("slug", slug).maybeSingle()).data;
  if (!b) throw new VErr("This shop isn't available.", 404);
  return b;
}
async function acctRow(businessId: string) {
  return (await admin.from("shop_payment_accounts").select("*").eq("business_id", businessId).maybeSingle()).data;
}
function canSell(acct: any, live: boolean) {
  return !!(acct && acct.vouchers && acct.charges_enabled && acct.livemode === live);
}
async function artist(req: Request) {
  const a = req.headers.get("authorization") || "";
  if (!a.startsWith("Bearer ")) throw new VErr("Sign in first.", 401);
  const { data: { user }, error } = await authc.auth.getUser(a.slice(7));
  if (error || !user) throw new VErr("Sign in first.", 401);
  const b = await admin.from("shop_businesses").select("id,name,email").eq("owner_id", user.id).maybeSingle();
  if (!b.data) throw new VErr("Set up your shop in Orders first.", 409);
  return { user, biz: b.data };
}

const A = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
function newCode() {
  const b = new Uint8Array(8); crypto.getRandomValues(b);
  const t = [...b].map((x) => A[x % A.length]).join("");
  return "GV-" + t.slice(0, 4) + "-" + t.slice(4);
}

async function sendMail(to: string, subject: string, html: string, text: string, replyTo: string, from: string, key: string) {
  const key2 = env("RESEND_API_KEY"); if (!key2) return false;
  const r = await fetch("https://api.resend.com/emails", { method: "POST", signal: AbortSignal.timeout(10000),
    headers: { Authorization: "Bearer " + key2, "Content-Type": "application/json", "Idempotency-Key": key },
    body: JSON.stringify({ from, to: [to], subject: subject.slice(0, 150), html, text, reply_to: replyTo || undefined, tags: [{ name: "kind", value: "voucher" }] }) }).catch(() => null);
  return !!(r && r.ok);
}
const wrap = (accent: string, inner: string, foot: string) => `<!doctype html><html><body style="margin:0;background:#fff4ed;padding:24px 12px;font-family:Inter,Arial,sans-serif;color:#4b103d"><div style="max-width:560px;margin:0 auto;background:#fffaf5;border:1px solid #eed3e3;border-radius:16px;padding:22px;font-size:15px;line-height:1.55">${inner}</div><p style="text-align:center;font-size:11px;color:#79536e;margin:14px 0 0">${foot}</p></body></html>`;

// Records a paid voucher purchase once (provider_ref is unique) and sends the emails the first time only.
async function record(s: any, biz: any, live: boolean) {
  if (!s || s.payment_status !== "paid" || s.metadata?.dcb_voucher !== "1" || s.metadata?.dcb_business !== biz.id) return null;
  const m = s.metadata;
  const exists = (await admin.from("shop_voucher_sales").select("id,code,amount_cents").eq("provider_ref", s.id).maybeSingle()).data;
  if (exists) return { ...exists, isNew: false };
  let row: any = null;
  for (let i = 0; i < 6 && !row; i++) {
    const ins = await admin.from("shop_voucher_sales").insert({
      business_id: biz.id, code: newCode(), amount_cents: +s.amount_total || 0, currency: s.currency || "usd",
      buyer_name: clean(m.dcb_bname, 120) || clean(s.customer_details?.name, 120) || null, buyer_email: clean(s.customer_details?.email || m.dcb_bemail, 200) || null,
      recipient_first: clean(m.dcb_rf, 60) || null, recipient_last: clean(m.dcb_rl, 60) || null, recipient_email: EMAIL.test(m.dcb_remail || "") ? m.dcb_remail : null,
      message: clean(m.dcb_msg, 300) || null, provider_ref: s.id, livemode: live,
    }).select("id,code,amount_cents,buyer_name,buyer_email,recipient_first,recipient_last,recipient_email,message").single();
    if (!ins.error) row = ins.data;
    else if (ins.error.code === "23505") { // code clash retries; a provider_ref clash means a parallel call already saved it
      const again = (await admin.from("shop_voucher_sales").select("id,code,amount_cents").eq("provider_ref", s.id).maybeSingle()).data;
      if (again) return { ...again, isNew: false };
    } else throw new VErr("We couldn't save the voucher. Please contact the shop with your receipt.", 500);
  }
  if (!row) throw new VErr("We couldn't save the voucher. Please contact the shop with your receipt.", 500);
  // Emails (best effort; the voucher is saved either way).
  try {
    const st: any = (await admin.from("shop_snapshots").select("data").eq("business_id", biz.id).maybeSingle()).data?.data?.settings || {};
    const bizName = clean(biz.name || st.biz || "Your cake artist", 80);
    const accent = /^#[0-9a-f]{6}$/i.test(biz.public_info?.form?.look?.accent || "") ? biz.public_info.form.look.accent : "#c12c7e";
    const from = `${bizName.replace(/["<>@,;]/g, "")} <hello@dreamcakebuilder.com>`;
    const replyTo = EMAIL.test(st.email || "") ? st.email : EMAIL.test(biz.email || "") ? biz.email : "";
    const amt = usd(row.amount_cents), foot = `Sent for ${esc(bizName)} with 🎂 Dream Cake Builder`;
    const who = [row.recipient_first, row.recipient_last].filter(Boolean).join(" ");
    const codeBox = `<div style="margin:14px 0;padding:14px;border:2px dashed ${accent};border-radius:12px;text-align:center"><div style="font-size:12px;color:#79536e">Your voucher code</div><div style="font-family:Georgia,serif;font-size:26px;font-weight:700;letter-spacing:2px;color:${accent}">${esc(row.code)}</div><div style="font-size:18px;margin-top:4px"><b>${amt}</b> to spend with ${esc(bizName)}</div></div>`;
    const how = `<p style="margin:0;color:#79536e;font-size:14px">To use it, mention this code when you place your order with ${esc(bizName)}. The amount is taken off your order.</p>`;
    let emailed = false;
    if (row.recipient_email) {
      const html = wrap(accent, `<div style="font-family:Georgia,serif;font-size:20px;font-weight:600;color:${accent};margin-bottom:10px">🎁 A gift for you</div><p style="margin:0 0 6px">${who ? "Hi " + esc(row.recipient_first || who) + ", " : ""}${row.buyer_name ? `<b>${esc(row.buyer_name)}</b> sent you` : "You've been sent"} a gift voucher to <b>${esc(bizName)}</b>!</p>${row.message ? `<p style="margin:10px 0;padding:10px 12px;background:#fff;border-left:3px solid ${accent};border-radius:6px">${esc(row.message)}</p>` : ""}${codeBox}${how}`, foot);
      const text = `${row.buyer_name ? row.buyer_name + " sent you" : "You've been sent"} a gift voucher for ${amt} to ${bizName}!${row.message ? "\n\n" + row.message : ""}\n\nYour voucher code: ${row.code}\n\nTo use it, mention this code when you place your order with ${bizName}.`;
      emailed = await sendMail(row.recipient_email, `${bizName}: A Gift Voucher For You`, html, text, replyTo, from, `voucher-gift/${s.id}`);
    }
    if (row.buyer_email) {
      const html = wrap(accent, `<div style="font-family:Georgia,serif;font-size:20px;font-weight:600;color:${accent};margin-bottom:10px">Thank you!</div><p style="margin:0 0 6px">Your gift voucher for <b>${esc(bizName)}</b> is paid.${row.recipient_email ? ` We emailed it to <b>${esc(row.recipient_email)}</b>.` : " Here's the code to share with the lucky person."}</p>${codeBox}${how}`, foot);
      const text = `Thank you! Your gift voucher for ${bizName} (${amt}) is paid.${row.recipient_email ? " We emailed it to " + row.recipient_email + "." : ""}\n\nVoucher code: ${row.code}`;
      await sendMail(row.buyer_email, `${bizName}: Your Gift Voucher Receipt`, html, text, replyTo, from, `voucher-receipt/${s.id}`);
    }
    const to = EMAIL.test(st.email || "") ? st.email : EMAIL.test(biz.email || "") ? biz.email : "";
    if (to && st.alerts !== false) {
      const html = dcbMail({ pre: `${row.buyer_name || "A customer"} bought a ${amt} gift voucher.`, title: "A Gift Voucher Was Bought", body: dcbLead(`<b>${esc(row.buyer_name || "A customer")}</b> bought a <b>${amt}</b> voucher (${esc(row.code)})${who ? ` for <b>${esc(who)}</b>` : ""}.`) +
        dcbP("It's paid to your Stripe account and will show in Orders under Money &gt; Gift Vouchers the next time you open it.", "mut"), help: false, foot: "Turn these emails off in Orders, under Business Settings, Notifications." });
      await sendMail(to, `${row.buyer_name || "A customer"} bought a ${amt} gift voucher`, html, `${row.buyer_name || "A customer"} bought a ${amt} gift voucher (${row.code}).`, "", "Dream Cake Builder <hello@dreamcakebuilder.com>", `voucher-alert/${s.id}`);
    }
    if (emailed) await admin.from("shop_voucher_sales").update({ emailed_at: new Date().toISOString() }).eq("id", row.id);
  } catch (_e) { /* saved either way */ }
  return { id: row.id, code: row.code, amount_cents: row.amount_cents, isNew: true };
}

Deno.serve(async (req) => {
  const origin = req.headers.get("origin") || "";
  const headers: Record<string, string> = { "Content-Type": "application/json", "Cache-Control": "no-store", Vary: "Origin" };
  if (SITES.has(origin)) Object.assign(headers, { "Access-Control-Allow-Origin": origin, "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info", "Access-Control-Allow-Methods": "POST, OPTIONS" });
  const reply = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers });
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers });
  if (req.method !== "POST") return reply({ error: "Use POST." }, 405);
  if (!SITES.has(origin)) return reply({ error: "Origin not allowed." }, 403);
  try {
    const raw = await req.text();
    if (raw.length > 4000) throw new VErr("Request too large.", 413);
    let p: any; try { p = JSON.parse(raw); } catch { throw new VErr("Invalid request."); }

    if (p.action === "info") {
      try {
        const b = await shopBySlug(p.slug);
        const { live } = stripeClient();
        const ok = canSell(await acctRow(b.id), live);
        const accent = /^#[0-9a-f]{6}$/i.test(b.public_info?.form?.look?.accent || "") ? b.public_info.form.look.accent : "#c12c7e";
        return reply({ enabled: ok, name: ok ? b.name : "", min: MIN, max: MAX, accent });
      } catch (_e) { return reply({ enabled: false }); }
    }
    if (p.action === "checkout") {
      const b = await shopBySlug(p.slug);
      const { stripe, live } = stripeClient();
      const acct = await acctRow(b.id);
      if (!canSell(acct, live)) throw new VErr("This shop isn't selling gift vouchers online right now.", 409);
      const amount = Math.round(Number(p.amount));
      if (!Number.isFinite(amount) || amount < MIN || amount > MAX) throw new VErr(`Please choose an amount from $${MIN} to $${MAX}.`);
      const bemail = clean(p.buyer_email, 200), remail = clean(p.remail, 200);
      if (!EMAIL.test(bemail)) throw new VErr("Please enter your email so we can send your receipt.");
      if (remail && !EMAIL.test(remail)) throw new VErr("Please check the recipient's email address.");
      const meta = { dcb_voucher: "1", dcb_business: b.id, dcb_bname: clean(p.buyer_name, 120), dcb_bemail: bemail, dcb_rf: clean(p.rf, 60), dcb_rl: clean(p.rl, 60), dcb_remail: remail, dcb_msg: clean(p.message, 300) };
      const bizName = clean(b.name, 100) || "Your cake artist";
      const session = await stripe.checkout.sessions.create({
        mode: "payment", customer_email: bemail,
        line_items: [{ quantity: 1, price_data: { currency: "usd", unit_amount: amount * 100, product_data: { name: `Gift Voucher for ${bizName}`, description: "Good toward any order." } } }],
        success_url: `${origin}/voucher?s=${b.public_info?.slug || p.slug}&done={CHECKOUT_SESSION_ID}`,
        cancel_url: `${origin}/voucher?s=${p.slug}`,
        metadata: meta, payment_intent_data: { metadata: meta, description: `Gift voucher for ${bizName}` },
        expires_at: Math.floor(Date.now() / 1000) + 3600,
      }, { stripeAccount: acct.account_id });
      if (!session.url || !/^https:\/\/checkout\.stripe\.com\//.test(session.url)) throw new VErr("Stripe didn't return a checkout link.", 502);
      return reply({ url: session.url });
    }
    if (p.action === "confirm") {
      if (!/^cs_(test|live)_[A-Za-z0-9]+$/.test(p.session || "")) throw new VErr("Invalid request.");
      const b = await shopBySlug(p.slug);
      const acct = await acctRow(b.id);
      if (!acct) return reply({ ok: false });
      const { stripe, live } = stripeClient();
      const s: any = await stripe.checkout.sessions.retrieve(p.session, {}, { stripeAccount: acct.account_id });
      const r = await record(s, b, live);
      return reply({ ok: !!r, amount: s.amount_total, email: s.metadata?.dcb_remail || s.metadata?.dcb_bemail || "" });
    }

    // Artist actions
    const { biz } = await artist(req);
    const { stripe, live } = stripeClient();
    const acct = await acctRow(biz.id);
    if (p.action === "state") {
      return reply({ connected: !!acct, ready: !!(acct && acct.charges_enabled && acct.livemode === live), vouchers: !!(acct && acct.vouchers), live });
    }
    if (p.action === "set") {
      if (!acct) throw new VErr("Connect Stripe first (Preferences > Online Payments).", 409);
      if (typeof p.vouchers === "boolean") await admin.from("shop_payment_accounts").update({ vouchers: p.vouchers, updated_at: new Date().toISOString() }).eq("business_id", biz.id);
      return reply({ ok: true });
    }
    if (p.action === "sync") {
      if (!acct || acct.livemode !== live) return reply({ ok: true, added: 0 });
      const b = (await admin.from("shop_businesses").select("id,name,email,public_info").eq("id", biz.id).maybeSingle()).data;
      const list: any = await stripe.checkout.sessions.list({ limit: 40 }, { stripeAccount: acct.account_id });
      let added = 0;
      for (const s of list.data || []) { if (s.metadata?.dcb_voucher === "1") { const r = await record(s, b, live); if (r?.isNew) added++; } }
      return reply({ ok: true, added });
    }
    throw new VErr("Unknown action.");
  } catch (e) {
    const msg = e instanceof VErr ? e.message : (e as any)?.raw?.message || "Gift vouchers are temporarily unavailable. Please try again.";
    return reply({ error: msg }, e instanceof VErr ? e.status : 502);
  }
});
