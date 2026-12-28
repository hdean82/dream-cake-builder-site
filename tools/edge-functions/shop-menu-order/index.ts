// Instant checkout for Menu Items on an artist's website. The card payment goes straight to the artist's own Stripe account
// (the same connection shop-pay uses for quotes and invoices). Dream Cake Builder takes no cut.
//  Customer: {action:"info", slug}                                   -> whether checkout is on, tax, deposit rule, dates
//            {action:"start", slug, lines:[{menu,size,qty}] (or menu, size, qty), date, handoff?, address?, slot?, first, last, email, phone, notes, pay}  -> Stripe Checkout link
//            {action:"confirm", id, session?}                         -> records a finished payment (checked with Stripe)
//            {action:"back", id}                              -> customer left checkout: close it and free the spot
//  Cron:     {action:"sweep"}                                         -> confirms payments whose customer never came back
// A paid order becomes an order request in Orders (with the payment waiting to be applied), never an order by itself.
import Stripe from "npm:stripe@22.6.0";
import { createClient } from "npm:@supabase/supabase-js@2.118.0";

const SITES = new Set(["https://dreamcakebuilder.com", "https://www.dreamcakebuilder.com"]);
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const env = (k: string) => Deno.env.get(k) || "";
const keyFrom = (name: string, legacy: string) => { try { return JSON.parse(env(name) || "{}").default || env(legacy); } catch { return env(legacy); } };
const admin = createClient(env("SUPABASE_URL"), keyFrom("SUPABASE_SECRET_KEYS", "SUPABASE_SERVICE_ROLE_KEY"), { auth: { persistSession: false, autoRefreshToken: false } });

class PayError extends Error { constructor(msg: string, public status = 400) { super(msg); } }
function stripeClient() {
  const key = env("STRIPE_CONNECT_KEY") || env("STRIPE_API_KEY");
  if (!/^(sk|rk)_(test|live)_/.test(key)) throw new PayError("Online payments are being set up. Please use the order form for now.", 503);
  const live = /_live_/.test(key);
  if (live && env("DCB_CONNECT_LIVE") !== "true") throw new PayError("Online payments are not switched on yet.", 503);
  return { stripe: new Stripe(key, { apiVersion: "2026-08-26.dahlia", httpClient: Stripe.createFetchHttpClient(), maxNetworkRetries: 2 }), live };
}
const iso = (d: Date) => d.toISOString().slice(0, 10);
function todayIn(tz: string) { try { return new Intl.DateTimeFormat("en-CA", { timeZone: tz || "America/Chicago" }).format(new Date()); } catch { return iso(new Date()); } }
const addDays = (day: string, n: number) => { const d = new Date(day + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return iso(d); };
const clean = (v: unknown, max: number) => String(v ?? "").replace(/[\u0000-\u001f\u007f]+/g, " ").trim().slice(0, max);
const usd = (c: number) => "$" + (c / 100).toFixed(2);

// Everything checkout needs to know about a shop, read fresh each time (prices and rules are never taken from the browser).
async function shopState(slugIn: unknown) {
  const slug = String(slugIn || "").toLowerCase();
  if (!/^[a-z0-9-]{2,60}$/.test(slug)) throw new PayError("This shop isn't available.", 404);
  const b: any = (await admin.from("shop_businesses").select("id,name,slug,accepting_requests,public_info,timezone").eq("slug", slug).maybeSingle()).data;
  if (!b) throw new PayError("This shop isn't available.", 404);
  const info = b.public_info || {}, site = info.site || {}, form = info.form || {};
  const plan = await admin.rpc("shop_has_business", { p_business: b.id });
  const acct: any = (await admin.from("shop_payment_accounts").select("*").eq("business_id", b.id).maybeSingle()).data;
  let live = false, keyOk = true;
  try { live = stripeClient().live; } catch { keyOk = false; }
  const base = site.on === true && plan.data === true && !!b.accepting_requests && keyOk && !!acct && !!acct.enabled && !!acct.charges_enabled && acct.livemode === live;
  const on = base && site.checkout === true;
  // Holiday pre-order (Orders > Your Website > Pre-Orders & Gift Cards): its own pickup dates and items, paid in full, open until its order-by date.
  const pr: any = site.pre && typeof site.pre === "object" ? site.pre : null;
  const snap: any = (await admin.from("shop_snapshots").select("settings:data->settings,taxes:data->taxes").eq("business_id", b.id).maybeSingle()).data || {};
  const st = snap.settings || {}, taxes = Array.isArray(snap.taxes) ? snap.taxes : [];
  const tx = taxes.find((t: any) => t && t.id === st.defaultTax);
  const rate = Math.max(0, Math.min(25, Number(tx?.rate) || 0));
  const dp = st.payFull ? 100 : Math.max(0, Math.min(100, Number(st.depositPct) || 0));
  const today = todayIn(b.timezone);
  const preOn = !!(base && pr && pr.on === true && pr.k && /^\d{4}-\d{2}-\d{2}$/.test(pr.by || "") && today <= pr.by && Array.isArray(pr.dates) && pr.dates.some((d: string) => d >= today) && Array.isArray(pr.items) && pr.items.length);
  // Basket choices (S.settings.co) and the pickup days and hours from the Order Form.
  const co = st.co && typeof st.co === "object" ? st.co : {};
  const sl = form.slots && Array.isArray(form.slots.days) && form.slots.days.length === 7 ? form.slots.days : null;
  const rules = { pickup: co.pickup !== false || co.delivery !== true, delivery: co.delivery === true, fee: Math.round(Math.max(0, Math.min(500, Number(co.fee) || 0)) * 100), max: Math.max(0, Math.min(50, Math.trunc(Number(co.max) || 0))), days: sl };
  return { b, on, acct, live, rules, pre: preOn ? pr : null, today, menu: Array.isArray(form.menu) ? form.menu : [],
    tax: { name: rate ? clean(tx?.name, 40) : "", rate }, depositPct: dp > 0 ? dp : 100, fullUnder: Math.max(0, Number(st.fullUnder) || 0),
    minDate: addDays(today, Math.max(0, Math.min(365, parseInt(form.minDays, 10) || 0))), maxDate: addDays(today, 400),
    fullDates: (Array.isArray(info.full_dates) ? info.full_dates : []).filter((d: unknown) => typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d)) as string[] };
}

// Days that fill up while the artist's app is closed (Orders only sends its list of full days when it's open). See shop_full_now.
async function fullNow(bid: string, email = "") {
  const r = await admin.rpc("shop_full_now", { p_business: bid, p_email: email });
  return Array.isArray(r.data) ? r.data as string[] : [];
}
// Pre-orders taken so far: paid ones, plus checkouts started in the last hour (so the last spots are not oversold).
async function preSold(bid: string, k: string) {
  const hour = new Date(Date.now() - 3600e3).toISOString();
  const [a, c] = await Promise.all([
    admin.from("shop_menu_orders").select("id", { count: "exact", head: true }).eq("business_id", bid).eq("pre_key", k).eq("status", "paid"),
    admin.from("shop_menu_orders").select("id", { count: "exact", head: true }).eq("business_id", bid).eq("pre_key", k).eq("status", "pending").gt("created_at", hour)]);
  return (a.count || 0) + (c.count || 0);
}

// Half-hour pickup windows for one day. Times come from the Order Form; with a limit set and no hours there, 10 AM to 6 PM.
const toMin = (v: unknown) => { const m = /^(\d{1,2}):(\d{2})/.exec(String(v || "")); return m ? +m[1] * 60 + +m[2] : -1; };
const hhmm = (n: number) => String(Math.floor(n / 60)).padStart(2, "0") + ":" + String(n % 60).padStart(2, "0");
function windows(rules: any, date: string): string[] | null {
  let day: any = null;
  if (rules.days) day = rules.days[new Date(date + "T12:00:00Z").getUTCDay()];
  else if (rules.max) day = { from: "10:00", to: "18:00" };
  else return null;
  if (!day) return [];
  const out: string[] = [];
  for (let m = toMin(day.from); m >= 0 && m + 30 <= toMin(day.to) && out.length < 48; m += 30) out.push(hhmm(m));
  return out;
}
// Pickups already in each window: booked orders plus online orders paid, or started in the last hour, and not yet opened in Orders.
async function slotCounts(bid: string, date: string) {
  const hour = new Date(Date.now() - 3600e3).toISOString();
  const [snap, mo] = await Promise.all([
    admin.from("shop_snapshots").select("orders:data->orders").eq("business_id", bid).maybeSingle(),
    admin.from("shop_menu_orders").select("slot,status,created_at,order_ref").eq("business_id", bid).eq("event_date", date).eq("handoff", "pickup").neq("slot", "").in("status", ["paid", "pending"]).limit(500)]);
  const booked = (Array.isArray((snap.data as any)?.orders) ? (snap.data as any).orders : []).filter((o: any) => o && o.kind === "Order" && o.status !== "Cancelled" && o.date === date && (o.handoff || "Collected") === "Collected" && toMin(o.time) >= 0);
  const refs = new Set(booked.map((o: any) => o.id));
  const times = booked.map((o: any) => toMin(o.time));
  for (const m of mo.data || []) if (!refs.has(m.order_ref) && (m.status === "paid" || m.created_at > hour)) times.push(toMin(m.slot));
  const n: Record<string, number> = {};
  for (const t of times) { const k = hhmm(t - (t % 30)); n[k] = (n[k] || 0) + 1; }
  return n;
}
const openWindows = async (bid: string, rules: any, date: string) => {
  const w = windows(rules, date);
  if (!w) return null;
  const n = rules.max ? await slotCounts(bid, date) : {};
  return w.map((t) => ({ t, open: !rules.max || (n[t] || 0) < rules.max }));
};

// Checks one pending order with Stripe and, when it is paid, records it once and tells the artist and the customer.
async function settle(id: string, session?: string) {
  const m: any = (await admin.from("shop_menu_orders").select("*").eq("id", id).maybeSingle()).data;
  if (!m) return null;
  const sum = () => ({ ok: m.status === "paid", item: m.item_name + (m.size_name ? " · " + m.size_name : ""), qty: m.qty, date: m.event_date, paid: m.due_cents, balance: m.total_cents - m.due_cents, first: m.first_name,
    lines: Array.isArray(m.items) ? m.items.map((x: any) => ({ qty: x.qty, item: x.item_name + (x.size_name ? " · " + x.size_name : "") })) : null, handoff: m.handoff, slot: m.slot, fee: m.fee_cents });
  if (m.status === "paid") return sum();
  if (!m.session_id || (session && session !== m.session_id)) return sum();
  const acct: any = (await admin.from("shop_payment_accounts").select("account_id").eq("business_id", m.business_id).maybeSingle()).data;
  if (!acct) return sum();
  const { stripe, live } = stripeClient();
  const s: any = await stripe.checkout.sessions.retrieve(m.session_id, {}, { stripeAccount: acct.account_id });
  if (s.metadata?.dcb_menu_order !== m.id || s.payment_status !== "paid") return sum();
  const r = await admin.rpc("shop_menu_order_paid", { p_id: m.id, p_session: m.session_id, p_amount: +s.amount_total || 0, p_payer_email: s.customer_details?.email || m.email, p_live: live });
  if (r.data) m.status = "paid";
  if (r.data?.new && r.data.request_id) {
    const post = (fn: string, body: unknown) => fetch(env("SUPABASE_URL") + "/functions/v1/" + fn, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), signal: AbortSignal.timeout(10000) }).catch(() => null);
    await Promise.all([post("shop-notify", { kind: "request", id: r.data.request_id }), post("shop-request-copy", { id: r.data.request_id })]);
  }
  return sum();
}

Deno.serve(async (req) => {
  const origin = req.headers.get("origin") || "";
  const headers: Record<string, string> = { "Content-Type": "application/json", "Cache-Control": "no-store", Vary: "Origin" };
  if (SITES.has(origin)) Object.assign(headers, { "Access-Control-Allow-Origin": origin, "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info", "Access-Control-Allow-Methods": "POST, OPTIONS" });
  const reply = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers });
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers });
  if (req.method !== "POST") return reply({ error: "Use POST." }, 405);
  try {
    const raw = await req.text();
    if (raw.length > 6000) throw new PayError("Request too large.", 413);
    let p: any; try { p = JSON.parse(raw); } catch { throw new PayError("Invalid request."); }

    // These two only ever repeat what Stripe itself says, so they need no browser origin.
    if (p.action === "sweep") {
      // Sim R2 S-06: only our own timer may run the sweep.
      const given = String(req.headers.get("x-cron-secret") || "");
      if (given.length < 32 || (await admin.rpc("shop_check_cron_secret", { p_secret: given })).data !== true) throw new PayError("Not allowed.", 403);
      const rows = (await admin.from("shop_menu_orders").select("id").eq("status", "pending").not("session_id", "is", null)
        .gt("created_at", new Date(Date.now() - 3 * 3600e3).toISOString()).lt("created_at", new Date(Date.now() - 120e3).toISOString()).order("created_at").limit(15)).data || [];
      let paid = 0;
      for (const r of rows) { try { const s = await settle(r.id); if (s?.ok) paid++; } catch (_e) { /* try again next time */ } }
      return reply({ checked: rows.length, paid });
    }
    // The customer pressed back on the Stripe page. Stripe closes the checkout first, so a freed spot can never also be paid for.
    if (p.action === "back") {
      if (!UUID.test(p.id || "")) throw new PayError("Invalid request.");
      const m: any = (await admin.from("shop_menu_orders").select("id,status,session_id,business_id").eq("id", p.id).maybeSingle()).data;
      if (!m || m.status !== "pending" || !m.session_id) return reply({ ok: false });
      const a: any = (await admin.from("shop_payment_accounts").select("account_id").eq("business_id", m.business_id).maybeSingle()).data;
      if (!a) return reply({ ok: false });
      const s: any = await stripeClient().stripe.checkout.sessions.expire(m.session_id, {}, { stripeAccount: a.account_id }).catch(() => null);
      if (s?.status !== "expired") return reply({ ok: false });
      await admin.from("shop_menu_orders").update({ status: "cancelled" }).eq("id", m.id).eq("status", "pending");
      return reply({ ok: true });
    }
    if (p.action === "confirm") {
      if (!UUID.test(p.id || "") || (p.session != null && !/^cs_(test|live)_[A-Za-z0-9]+$/.test(p.session))) throw new PayError("Invalid request.");
      const s = await settle(p.id, p.session || undefined);
      if (!s) throw new PayError("We couldn't find that order.", 404);
      return reply(s);
    }

    if (!SITES.has(origin)) return reply({ error: "Origin not allowed." }, 403);
    if (p.action === "info") {
      const s = await shopState(p.slug);
      const rules = { pickup: s.rules.pickup, delivery: s.rules.delivery, fee: s.rules.fee, days: s.rules.days ? s.rules.days.map((d: any) => !!d) : null, slots: !!(s.rules.days || s.rules.max) };
      if (p.date && /^\d{4}-\d{2}-\d{2}$/.test(String(p.date))) return reply({ slots: await openWindows(s.b.id, s.rules, String(p.date)) });
      if (p.pre) {
        if (!s.pre) return reply({ enabled: false, pre: null });
        const sold = await preSold(s.b.id, s.pre.k), cap = Math.max(0, Number(s.pre.cap) || 0);
        return reply({ enabled: true, rules, business: s.b.name, depositPct: 100, fullUnder: 0, tax: s.tax, pre: { t: s.pre.t, note: s.pre.note || "", by: s.pre.by, dates: (s.pre.dates as string[]).filter((d) => d >= s.today).sort(), items: s.pre.items, menu: Array.isArray(s.pre.menu) ? s.pre.menu : [], left: cap ? Math.max(0, cap - sold) : null } });
      }
      const full = [...new Set([...s.fullDates, ...(s.on ? await fullNow(s.b.id) : [])])].sort();
      return reply({ enabled: s.on, rules, business: s.b.name, depositPct: s.depositPct, fullUnder: s.fullUnder, tax: s.tax, minDate: s.minDate, maxDate: s.maxDate, fullDates: full.filter((d) => d >= s.minDate).slice(0, 400) });
    }
    if (p.action === "start") {
      const s = await shopState(p.slug);
      const isPre = !!p.pre;
      if (isPre ? !s.pre : !s.on) throw new PayError(isPre ? "This pre-order is closed." : "Online checkout isn't available for this shop right now. Please use the order form.", 409);
      const menu: any[] = isPre && Array.isArray(s.pre.menu) && s.pre.menu.length ? s.pre.menu : s.menu;
      const asked: any[] = Array.isArray(p.lines) ? p.lines : [{ menu: p.menu, size: p.size, qty: p.qty }];
      if (!asked.length || asked.length > 12) throw new PayError("Your basket can hold up to 12 different items.");
      const lines = asked.map((a: any) => {
        if (isPre && !(s.pre.items as string[]).includes(String(a?.menu || ""))) throw new PayError("That item isn't part of this pre-order.", 409);
        const item: any = menu.find((m: any) => m && String(m.id) === String(a?.menu || ""));
        if (!item || !item.name) throw new PayError("That menu item isn't available anymore.", 409);
        const sizes = (Array.isArray(item.sizes) ? item.sizes : []).filter((z: any) => z && (z.n || +z.p));
        const z: any = sizes[Math.trunc(Number(a.size)) || 0];
        const unit = Math.round((Number(z?.p) || 0) * 100);
        if (!z || unit < 50) throw new PayError("That size can't be ordered online. Please use the order form.", 409);
        const qty = Math.trunc(Number(a.qty));
        if (!(qty >= 1 && qty <= 24)) throw new PayError("Choose a quantity from 1 to 24.");
        return { menu_id: String(item.id).slice(0, 80), item_name: clean(item.name, 80), size_name: clean(z.n, 40), unit_cents: unit, qty };
      });
      const handoff = p.handoff === "delivery" ? "delivery" : "pickup";
      if (handoff === "delivery" ? !s.rules.delivery : !s.rules.pickup) throw new PayError(`This shop doesn't offer ${handoff} for online orders.`, 409);
      const address = handoff === "delivery" ? clean(p.address, 200) : "";
      if (handoff === "delivery" && address.length < 8) throw new PayError("Add the full delivery address.");
      const date = String(p.date || "");
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date + "T12:00:00Z"))) throw new PayError("Pick your pickup date.");
      if (isPre) {
        if (!(s.pre.dates as string[]).includes(date) || date < s.today) throw new PayError("Pick one of the pre-order pickup dates.");
        const cap = Math.max(0, Number(s.pre.cap) || 0);
        if (cap && (await preSold(s.b.id, s.pre.k)) >= cap) throw new PayError("Sorry, this pre-order just sold out.", 409);
      } else {
        if (date < s.minDate) throw new PayError(`Please pick a date on or after ${s.minDate}.`);
        if (date > s.maxDate) throw new PayError("That date is too far ahead to order online.");
        if (s.fullDates.includes(date)) throw new PayError("That date is fully booked. Please pick another date.");
      }
      let slot = "";
      if (handoff === "pickup") {
        const open = await openWindows(s.b.id, s.rules, date);
        if (open) {
          if (!open.length) throw new PayError("Pickup isn't offered that day. Please pick another date.", 409);
          if (!open.some((w) => w.open)) throw new PayError("Every pickup time that day is taken. Please pick another date.", 409);
          slot = String(p.slot || "");
          const hit = open.find((w) => w.t === slot);
          if (!hit) throw new PayError("Pick a pickup time.");
          if (!hit.open) throw new PayError("That pickup time just filled up. Please pick another time.", 409);
        }
      } else if (s.rules.days && !s.rules.days[new Date(date + "T12:00:00Z").getUTCDay()]) throw new PayError("Orders aren't offered that day. Please pick another date.", 409);
      const first = clean(p.first, 60), last = clean(p.last, 60), email = clean(p.email, 160).toLowerCase(), phone = clean(p.phone, 40), notes = clean(p.notes, 600);
      if (!first || !last) throw new PayError("Add your first and last name.");
      if (!/^[^@\s<>",;]+@[^@\s<>",;]+\.[^@\s<>",;]+$/.test(email)) throw new PayError("Add a valid email address.");
      if (phone.replace(/\D/g, "").length < 7) throw new PayError("Add a phone number we can reach you at.");
      if (!isPre && (await fullNow(s.b.id, email)).includes(date)) throw new PayError("That date just filled up. Please pick another date.", 409);
      // Tax is rounded line by line, the same way Orders adds it up, so the books match to the cent.
      const sub = lines.reduce((a, l) => a + l.unit_cents * l.qty, 0), tax = lines.reduce((a, l) => a + Math.round(l.unit_cents * l.qty * s.tax.rate / 100), 0), fee = handoff === "delivery" ? s.rules.fee : 0, total = sub + tax + fee;
      const mustFull = isPre || s.depositPct >= 100 || (s.fullUnder > 0 && total < Math.round(s.fullUnder * 100));
      const due = p.pay === "deposit" && !mustFull ? Math.round(total * s.depositPct / 100) : total;
      if (due < 50 || total > 2500000) throw new PayError("This order can't be paid online. Please use the order form.", 409);
      const hour = new Date(Date.now() - 3600e3).toISOString();
      const [busy, mine] = await Promise.all([
        admin.from("shop_menu_orders").select("id", { count: "exact", head: true }).eq("business_id", s.b.id).gt("created_at", hour),
        admin.from("shop_menu_orders").select("id", { count: "exact", head: true }).eq("business_id", s.b.id).eq("email", email).gt("created_at", hour)]);
      if ((busy.count || 0) >= 40 || (mine.count || 0) >= 5) throw new PayError("Too many tries. Please wait a little and try again.", 429);
      const one = lines.length === 1 ? lines[0] : null, top = lines[0];
      const label = one ? one.item_name + (one.size_name ? " · " + one.size_name : "") : `${top.item_name} + ${lines.length - 1} more`;
      const ins = await admin.from("shop_menu_orders").insert({
        business_id: s.b.id, order_ref: "mo-" + crypto.randomUUID(), menu_id: top.menu_id, item_name: one ? one.item_name : clean(label, 80), size_name: one ? one.size_name : "",
        unit_cents: one ? one.unit_cents : sub, qty: one ? one.qty : 1, items: lines, handoff, address, slot, fee_cents: fee, event_date: date, first_name: first, last_name: last, email, phone,
        sub_cents: sub, tax_cents: tax, tax_name: s.tax.name, tax_rate: s.tax.rate, total_cents: total, pay: due === total ? "full" : "deposit", due_cents: due, livemode: s.live,
        pre_key: isPre ? String(s.pre.k).slice(0, 20) : null, notes: (isPre ? `PRE-ORDER: ${clean(s.pre.t, 80)}. ` : "") + notes,
      }).select("id").single();
      if (ins.error || !ins.data) throw new PayError("We couldn't start your order. Please try again.", 502);
      const id = ins.data.id as string, biz = clean(s.b.name || "Your cake artist", 120);
      const { stripe } = stripeClient();
      const name = `${due === total ? "Payment in full" : "Deposit"} for ${one ? `${one.qty} x ${label}` : lines.map((l) => `${l.qty} x ${l.item_name}`).join(", ")}`.slice(0, 240);
      const meta = { dcb_menu_order: id, dcb_business: s.b.id };
      const session = await stripe.checkout.sessions.create({
        mode: "payment", customer_email: email,
        line_items: [{ quantity: 1, price_data: { currency: "usd", unit_amount: due, product_data: { name, description: `${biz} · ${handoff === "delivery" ? "Delivery" : "Pickup"} ${date}${due < total ? ` · Balance ${usd(total - due)} due later` : ""}`.slice(0, 240) } } }],
        success_url: `${origin}/order.html?shop=${s.b.slug}&done=${id}&paid={CHECKOUT_SESSION_ID}`,
        cancel_url: `${origin}/order.html?shop=${s.b.slug}&menu=${encodeURIComponent(top.menu_id)}${isPre ? "&pre=1" : ""}&back=${id}`,
        metadata: meta, payment_intent_data: { metadata: meta, description: name },
        expires_at: Math.floor(Date.now() / 1000) + 3600,
      }, { stripeAccount: s.acct.account_id, idempotencyKey: `dcb-menu-${id}` });
      if (!session.url || !/^https:\/\/checkout\.stripe\.com\//.test(session.url)) throw new PayError("Stripe didn't return a checkout link.", 502);
      await admin.from("shop_menu_orders").update({ session_id: session.id }).eq("id", id);
      return reply({ url: session.url });
    }
    throw new PayError("Unknown action.");
  } catch (e) {
    const msg = e instanceof PayError ? e.message : "Checkout is temporarily unavailable. Please try again.";
    return reply({ error: msg }, e instanceof PayError ? e.status : 502);
  }
});
