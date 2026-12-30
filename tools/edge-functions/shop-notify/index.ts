// Emails a cake artist when something happens that they should know about:
//  - POST {kind:"quote", token}   a customer approved, declined or messaged on a quote link
//  - POST {kind:"request", id}    a new cake request came in from the order form
//  - POST {kind:"reply", id}      a customer replied in a request conversation
//  - POST {kind:"paid", id}       a customer paid online (from shop-pay): their payment thank-you email
//  - POST {kind:"review", slug}   a customer left a review (newest unannounced one, within 15 minutes)
//  - POST {kind:"ccomment", id}   someone commented on an artist's community post (emails the post's author)
//  - POST {kind:"community"}      new community reports or first posts waiting for approval (to the site team)
//  - POST {kind:"confirm-view", token} and {kind:"confirm-answer", token, ...}  the Confirm Your Details page (confirm.html)
//  - POST {kind:"sign-code", token}  emails the customer a 6-digit code before they sign a contract (quote.html)
//  - POST {kind:"digest"}         daily run (scheduled): payment heads-up, Monday's week ahead,
//                                 and automatic customer emails the artist switched on
// Quote and request alerts can be triggered by anyone, but each answer/request is only
// emailed once and only while it is fresh, so the endpoint can't be used to spam.
// Automatic customer emails respect each customer's Send/Skip choices and carry the artist's logo.
import { createClient } from "npm:@supabase/supabase-js@2.118.0";
import { btn, bodyHtml, cleanBrand, frame, type Brand } from "./frame.ts";
import { careCardPdf, cleanCard, cleanDoc, docPdf, fileAttachments } from "./attach.ts";
import { exportLayoutForShop } from "../_shared/invoice-guard.ts";
import { dcbH2, dcbLead, dcbLines, dcbMail, dcbP, dcbQuote, dcbRows, dcbWarn, dcbGap, VIO } from "../_shared/dcb.ts";
import { nudgeDays, prettyDate, yearlyDue } from "../_shared/yearly.ts";

const SITE = "https://www.dreamcakebuilder.com";
const okOrigin = (o: string | null) =>
  !!o && (o === SITE || o === "https://www.dreamcakebuilder.com" || /^https:\/\/[a-z0-9-]+(\.[a-z0-9-]+)?\.pages\.dev$/.test(o));
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const EMAIL = /^[^@\s<>",;]+@[^@\s<>",;]+\.[^@\s<>",;]+$/;
const LOGO = /^data:image\/(png|jpeg);base64,([A-Za-z0-9+/=]+)$/;
const plain = (v: unknown) => String(v || "").replace(/<br\s*\/?>/gi, "\n").replace(/<\/(div|p|li)>/gi, "\n").replace(/<li>/gi, "• ").replace(/<[^>]+>/g, "")
  .replace(/&nbsp;/g, " ").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&").replace(/\n{3,}/g, "\n\n").trim();
const esc = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));


const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
  auth: { persistSession: false, autoRefreshToken: false },
});

// Alerts to artists use Dream Cake Builder's own email look.
const ALERT_FOOT = "Turn these emails off in Baker Workspace: Settings, then Alerts to You, then Emails to Me.";
function shell(title: string, inner: string, button?: [string, string], foot = ALERT_FOOT) {
  return dcbMail({ pre: title, title, body: (inner.startsWith("<h2") ? dcbGap(12) : "") + inner, button, help: false,
    foot });
}

async function recipient(businessId: string) {
  const b = await admin.from("shop_businesses").select("id,name,email,owner_id").eq("id", businessId).maybeSingle();
  if (!b.data) return null;
  const snap = await admin.from("shop_snapshots").select("data").eq("business_id", businessId).maybeSingle();
  const st = (snap.data?.data?.settings || {}) as Record<string, unknown>;
  let to = typeof st.email === "string" && EMAIL.test(st.email) ? st.email : (b.data.email && EMAIL.test(b.data.email) ? b.data.email : "");
  if (!to) {
    const u = await admin.auth.admin.getUserById(b.data.owner_id);
    to = u.data.user?.email || "";
  }
  return { biz: b.data, settings: st, data: snap.data?.data || {}, to };
}

async function send(to: string, subject: string, html: string, text: string, key: string, replyTo = "") {
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST", signal: AbortSignal.timeout(10000),
    headers: { Authorization: "Bearer " + Deno.env.get("RESEND_API_KEY"), "Content-Type": "application/json", "Idempotency-Key": key },
    body: JSON.stringify({ from: "Dream Cake Builder <hello@dreamcakebuilder.com>", to: [to], subject, html, text, tags: [{ name: "kind", value: "alert" }], ...(EMAIL.test(replyTo) ? { reply_to: replyTo } : {}) }),
  });
  return r.ok;
}

const money = (n: number) => "$" + (Math.round(n * 100) / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); // $1,362.50, the same as Orders
const cents = (n: number) => Math.round(+((+n || 0) * 100).toFixed(6)) / 100; // whole cents, the same as the Orders app
function withTax(o: any, taxes: any[]) {
  let ss = 0, tt = 0; // subtotal and tax are each whole cents before they are added (totals in shop.html), so an email never differs by a cent
  for (const it of o.items || []) {
    const sub = (+it.price || 0) * (+it.qty || 1);
    const rate = it.taxRate != null ? +it.taxRate || 0 : +(taxes.find((x) => x.id === it.tax)?.rate || 0); // booked orders keep their own rate
    ss += sub; tt += sub * rate / 100;
  }
  const paid = (o.payments || []).reduce((a: number, p: any) => a + (+p.amount || 0), 0);
  const sub = cents(ss), tax = cents(tt), fee = o.handoff === "Delivered" ? cents(+o.fee || 0) : 0, total = cents(sub + tax + fee);
  return { sub, tax, fee, total, paid: cents(paid), bal: cents(total - paid) };
}

const customSched = (o: any) => o && o.plan === "c" && Array.isArray(o.sched) && o.sched.length > 0;
// The deposit, the same as totals in shop.html (keep the two the same): the first line of the order's own payment schedule, else the amount typed on the order, else the shop's usual percent.
function depOf(o: any, st: any, total: number) {
  const top = Math.max(0, total), f = customSched(o) ? o.sched[0] : null, name = f ? f.label || f.type : "";
  if (o.payFull) return total;
  if (f && f.kind !== "rest" && (!name || /fee|deposit|full/i.test(name))) return Math.min(top, cents(f.kind === "pct" ? total * (+f.value || 0) / 100 : +f.value || 0));
  const pct = st.payFull ? 100 : !st.autoDep ? 0 : (+st.fullUnder > 0 && total < +st.fullUnder) ? 100 : (+st.depositPct || 0);
  return Math.min(top, Math.max(0, cents(o.deposit != null && o.deposit !== "" ? +o.deposit : total * pct / 100)));
}
// Dec 20: money paid fills the schedule from the top; payments are never tied to a line (old for/pre fields are ignored).
// Orders the app has not tidied yet (no schedV) are still filled top to bottom, as before.
function schedRows(o: any, total: number, paid = 0) {
  let fixed = 0, rn = 0, room = total;
  const L = o.sched as any[];
  const amts = L.map((x) => { if (x.kind === "rest") return null; const a = x.kind === "pct" ? Math.round(total * (+x.value || 0)) / 100 : (+x.value || 0); fixed += a; return a; });
  const restN = amts.filter((a) => a == null).length, rest = Math.max(0, cents(total - fixed)), each = Math.floor(rest / Math.max(1, restN) * 100 + 1e-6) / 100;
  // Same rules as schedCustom in shop.html: never more than the total, and the last "rest" row takes the spare cent.
  let cash = Math.max(0, paid);
  return L.map((x, i) => {
    let amt = amts[i] == null ? (++rn === restN ? cents(rest - each * (restN - 1)) : each) : cents(amts[i] as number);
    amt = cents(Math.min(amt, Math.max(0, room))); room = cents(room - amt);
    const got = cents(Math.max(0, Math.min(amt, cash))); cash = cents(cash - got);
    return { id: String(x.id || i), label: String(x.label || x.type || (L.length === 1 ? "Payment" : i === 0 ? "Deposit" : i === L.length - 1 ? "Final Payment" : "Payment " + (i + 1))), got, amt, due: String(x.due || ""), remind: x.remind !== false, left: cents(amt - got) };
  });
}

// ---------- Automatic emails to customers (only when the artist switches them on)
const longDate = (iso: string) => iso ? new Date(iso + "T12:00").toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" }) : "your event date";
function fmtDate(iso: string) { return iso ? new Date(iso + "T12:00").toLocaleDateString("en-US", { month: "numeric", day: "numeric", year: "numeric" }) : "your event date"; }
const prettyDay = (iso: string) => new Date(iso + "T12:00").toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
function t12(t: string) { if (!t) return "the agreed time"; const [h, m] = t.split(":").map(Number); return `${(h % 12) || 12}:${String(m || 0).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`; }
// Tiers are stored bottom first (same names as tierName in shop.html). Tier 1 is the top tier (owner, Dec 22).
function tierName(i: number, n: number) { return n === 1 ? "Cake" : i === n - 1 ? "Top Tier" : i === 0 ? "Bottom Tier" : n === 3 ? "Middle Tier" : `Tier ${n - i}`; }
// A quote never runs past the event itself (same rule as qEnd in shop.html).
function quoteEnd(o: any, issued: string) { const e = addDaysIso(issued, +o.expiryDays || 0); return o.date && o.date >= issued && o.date < e ? o.date : e; }
function addDaysIso(iso: string, n: number) { const d = new Date(iso + "T12:00"); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); }
// "Mary Ann" stays whole when the customer's profile has the first name on its own.
function firstName(o: any, d: any) {
  const full = String(o.customer || "").trim(), c = (Array.isArray(d.customers) ? d.customers : []).find((x: any) => x && o.customerId && x.id === o.customerId);
  const f = String(c?.first || "").trim();
  return f && full.toLowerCase().startsWith(f.toLowerCase()) ? f : full.split(/\s+/)[0];
}
// Pickup address privacy, the same rule as pickupShown in shop.html: private unless the baker turned it off, and shown only when paid in full.
const PK_HID = "Address shared once your invoice is paid in full", PK_LATER = "The address is shared once your invoice is paid in full";
// The filled-in contract comes from the customer's link, which may be older than the last payment: hide the address, or put it in once it is paid.
function pkWords(text: string, o: any, st: any, shown: string) {
  const own = [o.handoff === "Collected" && o.pickupAlt ? String(o.pickupAddr || "").trim() : "", String(st.address || "").trim()].filter((a) => a.length > 5);
  if (shown === PK_HID) return own.reduce((s, a) => s.split(a).join(PK_LATER), text);
  return shown ? text.split(PK_LATER).join(shown) : text;
}
function vars(o: any, d: any, link: string) {
  const st = d.settings || {}, t = withTax(o, d.taxes || []);
  const dep = depOf(o, st, t.total);
  const issued = o.issued || new Date().toISOString().slice(0, 10);
  const paidUp = t.total > 0 && t.bal <= 0.005;
  const addr = (o.handoff === "Collected" && o.pickupAlt && String(o.pickupAddr || "").trim()) || st.address || "";
  const pickup = !addr ? "" : (st.pickupPaidOnly === false || paidUp ? String(addr) : PK_HID);
  return {
    CUSTOMER_FIRST_NAME: firstName(o, d) || "there", CUSTOMER_NAME: o.customer || "",
    ORDER_NUMBER: String(o.no || ""), EVENT_DATE: longDate(o.date), PICKUP_TIME: t12(o.time), ORDER_TOTAL: money(t.total),
    DEPOSIT_DUE: money(Math.max(0, dep - t.paid)), BALANCE_DUE: money(Math.max(0, t.bal)), AMOUNT_PAID: money(t.paid),
    QUOTE_EXPIRY: +o.expiryDays > 0 ? longDate(quoteEnd(o, issued)) : "we hear from you", QUOTE_LINK: link, CANCEL_NOTE: o.cancel?.clientNote || "",
    CONFIRM_LINK: "", BUSINESS_NAME: st.biz || "", BUSINESS_PHONE: st.phone || "", BUSINESS_EMAIL: st.email || "", PICKUP_ADDRESS: pickup, DELIVERY_ADDRESS: String(o.address || "").trim(),
    REVIEW_LINK: d._slug && d._reviews !== false ? `${SITE}/review.html?shop=${encodeURIComponent(d._slug)}${o.customer ? "&name=" + encodeURIComponent(String(o.customer).slice(0, 60)) + (/\s/.test(firstName(o, d)) ? "&first=" + encodeURIComponent(firstName(o, d)) : "") : ""}` : "",
  } as Record<string, string>;
}
// When nothing is owed on an order: the balance line says Paid in Full and any "pay online" line is left out.
const paidLine = (l: string) => /^\s*[^:{}.]*:\s*\{\{BALANCE_DUE\}\}\s*\.?\s*$/.test(l) ? "Paid in Full ✓" : l.replace(/[A-Za-z][A-Za-z ]*balance[^:{}.]*:\s*\{\{BALANCE_DUE\}\}\.?/i, "Paid in Full ✓");
function fillTpl(str: string, v: Record<string, string>) {
  const paid = v.BALANCE_DUE === "$0.00" && !!v.ORDER_TOTAL && v.ORDER_TOTAL !== "$0.00";
  return String(str || "").split("\n").filter((line) => !(/\{\{QUOTE_LINK\}\}/.test(line) && !v.QUOTE_LINK) && !(/\{\{REVIEW_LINK\}\}/.test(line) && !v.REVIEW_LINK) && !(/\{\{CONFIRM_LINK\}\}/.test(line) && !v.CONFIRM_LINK)
      && !(/\{\{PICKUP_ADDRESS\}\}/.test(line) && !v.PICKUP_ADDRESS) && !(/\{\{DELIVERY_ADDRESS\}\}/.test(line) && !v.DELIVERY_ADDRESS)
      && !(paid && /\{\{QUOTE_LINK\}\}/.test(line) && /pay/i.test(line))
      && !(!paid && /^\s*balance due[^:]*:\s*\{\{BALANCE_DUE\}\}\s*$/i.test(line) && v.BALANCE_DUE === "$0.00"))
    .map((line) => paid ? paidLine(line) : line)
    .join("\n").replace(/\{\{([A-Z_]+)\}\}/g, (_m, k) => (k in v ? v[k] : "")).replace(/\n{3,}/g, "\n\n").trim();
}
// "due before the event" becomes the real due date, and a payment plan asks for the next payment, not the whole balance. Keep matching payWords in shop.html.
type PayNext = { amt: number; due: string; bal: number; event: string; today: string };
function payWords(str: string, p: PayNext | null) {
  if (!p || !p.due) return str;
  const part = p.amt < p.bal - 0.005, when = p.due < p.today ? "was due on " + longDate(p.due) : p.due === p.today ? "is due today" : p.event && p.due >= p.event ? "is due before {{EVENT_DATE}}" : "is due by " + longDate(p.due);
  return String(str || "").replace(/Your remaining balance of \{\{BALANCE_DUE\}\} is due before \{\{EVENT_DATE\}\}/g, part ? `Your next payment of ${money(p.amt)} ${when}. Your full balance is {{BALANCE_DUE}}` : "Your remaining balance of {{BALANCE_DUE}} " + when)
    .replace(/is due before \{\{EVENT_DATE\}\}/g, when);
}
// Wording that has to match where the order is. Keep matching mailFit in shop.html.
type Fit = { noDep?: boolean; past?: boolean; expired?: boolean; shipped?: boolean; delivered?: boolean; order?: boolean; quote?: boolean; noPay?: boolean };
function mailFit(str: string, m: Fit) {
  return String(str || "").split("\n").map((l): string | null => {
    if (m.noDep) { if (/reserved once the deposit is received/i.test(l)) return null; l = l.replace(/^(\s*)deposit due[^:]*:\s*\{\{DEPOSIT_DUE\}\}/i, "$1Balance due: {{BALANCE_DUE}}"); }
    if (m.past && /see you (soon|on)\b/i.test(l)) return null;
    if (m.expired && /held until \{\{QUOTE_EXPIRY\}\}/i.test(l)) return null;
    if (m.shipped) { if (/^\s*see you soon/i.test(l)) return null; l = l.replace(/pickup address: \{\{PICKUP_ADDRESS\}\}/i, "Shipping to: {{DELIVERY_ADDRESS}}").replace(/balance due at pickup/i, "Balance due before it ships").replace(/ at \{\{PICKUP_TIME\}\}/, ""); }
    if (m.shipped) l = l.replace(/(\b(?:delivery|shipping|ship)\s*(?:or|and|\/|&)\s*)?\b(p)ick[- ]?up time\b/gi, (a, j, p) => j ? a : p === "P" ? "Ship time" : "ship time");
    if (m.delivered) l = l.replace(/(\bdelivery\s*(?:or|and|\/|&)\s*)?\b(p)ick[- ]?up time\b/gi, (a, j, p) => j ? a : p === "P" ? "Delivery time" : "delivery time");
    if (m.order) l = l.replace(/along with your quote/i, "along with your invoice");
    if (m.quote) l = l.replace(/\border #\{\{ORDER_NUMBER\}\}/g, "quote #{{ORDER_NUMBER}}");
    if (m.noPay) l = l.replace(/you can pay online here:/i, "See your invoice and how to pay here:").replace(/pay online:/i, "Your invoice and how to pay:");
    return l;
  }).filter((l) => l !== null).join("\n");
}
// Does this shop take payments online (Stripe, Square, PayPal or its own payment link)? Unknown counts as yes, so nothing is reworded by mistake.
async function paysOnline(businessId: string, st: any) {
  if (st.doc?.payLink || st.venmo || st.cashtag || (st.paypalOn && st.paypalMe)) return true;
  const [a, b] = await Promise.all([
    admin.from("shop_payment_accounts").select("enabled,charges_enabled").eq("business_id", businessId),
    admin.from("shop_square_accounts").select("enabled").eq("business_id", businessId),
  ]);
  if (a.error || b.error) return true;
  return (a.data || []).some((x: any) => x.enabled && x.charges_enabled) || (b.data || []).some((x: any) => x.enabled);
}
// An accepted-quote invoice email the artist never edited goes out with the calmer words (Dec 28), even before she reopens Orders.
const OLD_ACCEPTED = ["Invoice #{{ORDER_NUMBER}}: let's make it official!", "Hi {{CUSTOMER_FIRST_NAME}},\n\nYay, your quote is accepted! Your invoice is below.\n\nDeposit due: {{DEPOSIT_DUE}}\nOrder total: {{ORDER_TOTAL}}\n\n{{BUSINESS_NAME}}"];
const NEW_ACCEPTED = ["Invoice #{{ORDER_NUMBER}}: thank you, your quote is accepted", "Hi {{CUSTOMER_FIRST_NAME}},\n\nThank you — your quote has been accepted. Your invoice is ready below whenever you'd like to confirm your date.\n\nDeposit due: {{DEPOSIT_DUE}}\nOrder total: {{ORDER_TOTAL}}\n\n{{BUSINESS_NAME}}"];
const calmAccepted = (t: any) => t.id !== "autoinv" ? t : { ...t, subject: t.subject === OLD_ACCEPTED[0] ? NEW_ACCEPTED[0] : t.subject, body: t.body === OLD_ACCEPTED[1] ? NEW_ACCEPTED[1] : t.body };
// The order's side of mailFit, from the same numbers the email shows.
function fitOf(o: any, tplId: string, v: Record<string, string>): Fit {
  if (!o) return {};
  const day = new Date().toLocaleDateString("en-CA", { timeZone: "America/Chicago" }), isO = o.kind === "Order" || tplId === "autoinv";
  return { noDep: isO && (v.DEPOSIT_DUE === "$0.00" || o.status === "Completed" || (!!o.date && o.date <= day)), past: o.status === "Completed" || (!!o.date && o.date < day), shipped: o.handoff === "Shipped", delivered: o.handoff === "Delivered", order: isO, quote: !isO };
}
function customerHtml(text: string, biz: string, accent: string, logo: boolean, brand: Brand | null, pro = false) {
  const acc = brand?.btn || accent;
  return frame({ accent: acc, biz, logo, brand, inner: bodyHtml(text, acc, brand?.card || brand?.bg || "#ffffff"), foot: pro ? "" : "Sent with 🎂 Dream Cake Builder", pre: text.replace(/\s+/g, " ").slice(0, 110) });
}
// Emails that carry the order as a PDF (quote or invoice) unless the artist turned it off on the template.
const PDF_TPL = ["quote", "invoice", "autoinv", "receipt", "paythanks", "payrem", "remind", "remindDel"];
// The artist's own policies, in the same order as Settings (POLICIES in shop.html).
const POLICIES: [string, string][] = [["payPolicy", "Payment Policy"], ["cancelPolicy", "Cancellation Policy"], ["changePolicy", "Design Changes Policy"], ["respPolicy", "Client Responsibility Policy"], ["pickupPolicy", "Pickup & Delivery Policy"], ["allergyPolicy", "Allergy Policy"]];
// The cake's name, the same as itemTitle in shop.html: 8" Round Cake, 3-Tier Round Cake.
const SIZE_RX=/^\s*\d+(\.\d+)?\s*([x×]\s*\d+(\.\d+)?\s*)?(["”″]|in\b|inch)|^\s*(quarter|half|full)\s+sheet\b/i,SHAPE_RX=/^(round|square|heart|hexagon|sheet|rectangle|oval|petal|number|letter)\b/i;
const tierSizeOf = (tr: any) => String(Object.values(tr?.opts || {}).find((v) => SIZE_RX.test(String(v || ""))) || "");
const shapeOf = (it: any) => String(Object.values(it.tiers?.[0]?.opts || {}).find((v) => SHAPE_RX.test(String(v || ""))) || "");
function cakeTitle(it: any) {
  const noun0 = String(it.typeName || it.name || "Cake");
  if (!it.tiers?.length) return it.dozen ? `${noun0} (Per Dozen)` : noun0;
  const sizes = it.tiers.map(tierSizeOf), n = it.tiers.length; let shape = shapeOf(it);
  if (shape && /sheet/i.test(shape) && /sheet/i.test(sizes[0] || "")) shape = "";
  const noun = noun0.replace(/s$/, ""), sh = shape && it.tiers.every((tr: any) => Object.values(tr.opts || {}).includes(shape)) ? shape : "";
  const rest = (w: string) => w && new RegExp("\\b" + w + "\\b", "i").test(noun) ? noun.replace(new RegExp("\\s*" + w + "\\s*", "i"), " ").trim() : noun;
  if (n > 1) return `${n}-Tier ${sh ? sh + " " : ""}${rest(sh)}`.replace(/\s+/g, " ").trim();
  return (sizes.every(Boolean) ? `${sizes[0]} ${shape ? shape + " " : ""}${rest(shape)}` : `${shape ? shape + " " : ""}${rest(shape)}`).replace(/\s+/g, " ").trim();
}
// A flavor or filling that isn't on the artist's list is saved as a note; it reads as a normal line.
// How one choice reads: "Frosting: Vanilla Buttercream", but just "Fondant" (fondant isn't frosting). The same rule as optSays in shop.html; "Coverings" is the list's old name.
const optSays = (g: string, v: unknown, lab: string, by = ": ") => /^(coverings?|frostings? ?(&|and) ?fondant)$/i.test(String(g || "").trim()) ? (/fondant/i.test(String(v)) ? String(v) : "Frosting" + by + v) : lab + by + v;
const noteLines = (x: unknown) => String(x || "").split(/\. (?=(?:Flavor|Filling|Shape|Studio size): )/).filter(Boolean).map((l) => /^(Flavor|Filling|Shape|Studio size): /.test(l) ? l : `Note: ${l}`);
// The payment schedule and rentals, the same lines as docExtras in shop.html (keep the two the same).
const TC_SMALL = new Set("a an the and but for nor or so yet at by in of on to up".split(" "));
function tcase(s: string) { const w = String(s).split(" "); let last = w.length - 1; while (last > 0 && !/[A-Za-z]/.test(w[last])) last--; return w.map((x, i) => { const m = x.match(/^([^A-Za-z]*)([a-z])(.*)$/); if (!m) return x; const bare = x.replace(/[^A-Za-z]/g, "").toLowerCase(); if (i && i < last && TC_SMALL.has(bare) && !/[:]$/.test(w[i - 1])) return x; return m[1] + m[2].toUpperCase() + m[3].replace(/-([a-z])/g, (_: string, c: string) => "-" + c.toUpperCase()); }).join(" "); }
function docExtras(o: any, st: any, t: any, dep: number, isQ: boolean) {
  const out: { t: string; b: string }[] = [], day = (d: string) => new Date(d + "T12:00").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  if (o.status === "Cancelled") return out;
  if (t.total > 0 && !(t.bal <= 0.004 && !isQ)) {
    if (customSched(o)) {
      const full = t.bal <= 0.004, R = schedRows(o, t.total, t.paid).map((x) => full ? { ...x, got: x.amt, left: 0 } : x);
      // Paid a little more than a line asked for: that line shows what was really paid and the next one what is left.
      if (!full) { const j = R.findIndex((x) => !(x.left < 0.005)); if (j > 0 && R[j].got > 0.004) { const g = R[j].got; R[j - 1].amt = cents(R[j - 1].amt + g); R[j].amt = cents(R[j].amt - g); R[j].got = 0; } }
      out.push({ t: "Payment Schedule", b: R.map((x, i) => `${tcase(x.label)}: ${money(x.amt)}, ${x.left < 0.005 && x.amt > 0 ? "paid" : i === 0 && isQ ? "to book your date" : x.due ? "by " + day(x.due) : "before the event"}`).join("\n") });
    } else if (dep > 0.004 && dep < t.total - 0.005 && o.date && t.bal > 0.004) {
      const from = o.issued || new Date().toLocaleDateString("en-CA", { timeZone: "America/Chicago" }), fd = st.finalDays != null && st.finalDays !== "" ? +st.finalDays : 7, by = addDaysIso(o.date, -fd);
      out.push({ t: "Balance Due By", b: day(by < from ? from : by) });
    }
  }
  const L: any[] = Array.isArray(o.rentals) ? o.rentals : [], rd = (d: string) => new Date(d + "T12:00").toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
  if (L.length) out.push({ t: "Rental Items to Return", b: L.map((r) => [r.t, r.back ? "returned" : r.due ? "by " + rd(r.due) : "", !r.back && +r.dep > 0 ? money(+r.dep) + " refundable deposit" + (r.paid ? " (paid)" : "") : ""].filter(Boolean).join(", ")).join("\n") +
    (L.some((r) => !r.back && +r.dep > 0) ? "\nThe rental deposit is separate from the total and is refundable. You get it back when the rental is returned." : "") });
  return out;
}
function orderDoc(o: any, d: any, tplId: string, v: Record<string, string>) {
  const st = d.settings || {}, dc = st.doc || {}, taxes = d.taxes || [], t = withTax(o, taxes);
    const sub = t.sub, tax = t.tax;
  const isQ = tplId === "quote" || tplId === "nudge" || (o.kind === "Quote" && !["invoice", "autoinv", "receipt", "paythanks"].includes(tplId));
  const dep = depOf(o, st, t.total);
  // An invoice before the event asks for what is left of the deposit, the same as the email around it.
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "America/Chicago" }), left = cents(dep - t.paid);
  const depNow = left > 0.004 && left < t.bal - 0.004 && o.status !== "Completed" && !(o.date && o.date <= today) ? left : 0;
  const opts = (x: any) => Object.values(x || {}).filter(Boolean).join(" \u00b7 ");
  // Priced options (filling etc.) become their own rows under the cake; the cake row shows the base price. Mirrors docRows in shop.html.
  const types: any[] = [...(Array.isArray(d.types) ? d.types : []), ...(Array.isArray(d.typesGone) ? d.typesGone : [])];
  const extrasOf = (it: any) => {
    const out: { name: string; price: number }[] = [];
    const ty = types.find((x: any) => x.id === it.typeId);
    if (!ty || it.discount || st.docExtras === "inside") return out;
    const groups: any[] = ty.groups || [], sg = groups.find((g: any) => !g.hidden && /size/i.test(g.name));
    const add = (op: any, tag: string) => Object.entries(op || {}).forEach(([g, val]) => {
      if (!val || (sg && sg.name === g)) return;
      const gr = groups.find((x: any) => x.name === g), p = gr && gr.prices ? +gr.prices[val as string] : 0;
      if (p > 0) out.push({ name: optSays(g, val, g.replace(/(?<!s)s$/i, ""), " - ") + (tag ? ` (${tag})` : ""), price: p });
    });
    if (it.tiers) it.tiers.forEach((tr: any, i: number) => add(tr.opts, it.tiers.length > 1 ? ((sg && tr.opts?.[sg.name]) || tierName(i, it.tiers.length)) : ""));
    else add(it.opts, "");
    return out;
  };
  // Tiers read like the quote page: one tier keeps a single line; more tiers get a heading (4" Tier) and labelled lines, top tier first.
  const tierLines = (it: any, one = false): string[] => {
    const ts: any[] = it.tiers || [];
    const sh = shapeOf(it), same = !!sh && ts.every((tr: any) => Object.values(tr.opts || {}).includes(sh));
    if (ts.length < 2 && !one) return ts.flatMap((tr: any) => [Object.values(tr.opts || {}).filter((x) => x && x !== tierSizeOf(tr) && x !== sh).join(" \u00b7 "), ...noteLines(tr.notes)]).filter(Boolean);
    const ty = types.find((x: any) => x.id === it.typeId) || {};
    const sg = (ty.groups || []).find((g: any) => !g.hidden && /size/i.test(g.name));
    const out: string[] = [];
    ts.map((tr: any, i: number) => ({ tr, i })).reverse().forEach(({ tr, i }) => {
      const sz = sg ? tr.opts?.[sg.name] : "";
      out.push(sz ? `${sz} Tier` : tierName(i, ts.length));
      Object.entries(tr.opts || {}).forEach(([g, v]) => { if (!v || v === sz || (same && v === sh)) return; out.push(optSays(g, v, String(g).replace(/([a-z])s$/, "$1"))); });
      out.push(...noteLines(tr.notes));
    });
    return out;
  };
  // the same lines grouped by tier, for the small cut-open cake in the PDF (same rule as cakeSplit in shop.html)
  const tierBlocks = (L: string[]) => { const bl: { h: string; l: string[] }[] = []; for (const l of L) { if (/^(?:.{1,14} Tier|Tier \d+)$/.test(l)) bl.push({ h: l, l: [] }); else if (bl.length) bl[bl.length - 1].l.push(l); } return bl; };
  // the artist's own look for a flavor or filling (Pick the Look), read by the same rule as Orders
  const lookOf = (it: any) => { try { const l = it.discount ? null : (globalThis as any).DCBCake.looks(types.find((x: any) => x.id === it.typeId), o, it); return l ? { looks: l } : {}; } catch { return {}; } };
  // a cake with one tier gets its cut-open drawing too; cupcakes, cake pops and the like do not (tierable in shop.html)
  const cakeOnly = (it: any) => { const n = String(it.typeName || it.name || ""); return /cake/i.test(n) && !/cup ?cake|cake ?pop|cake ?jar|mini|cheese ?cake|pan ?cake|cake ?ball|cake ?slice/i.test(n); };
  const items = (o.items || []).flatMap((it: any) => {
    const qty = +it.qty || 1, pr = +it.price || 0, ex = extrasOf(it), exSum = ex.reduce((a, e) => a + e.price, 0);
    const main = {
      name: it.discount ? (it.discount.label || "Discount") : cakeTitle(it),
      lines: it.discount ? [] : it.tiers ? tierLines(it) : [opts(it.opts), it.notes && `"${it.notes}"`].filter(Boolean),
      tiers: it.discount || !it.tiers ? [] : tierBlocks(tierLines(it, it.tiers.length === 1 && cakeOnly(it) && !!tierSizeOf(it.tiers[0]))), ...lookOf(it), qty, price: pr,
    };
    if (!ex.length || pr - exSum < -0.004) return [main];
    return [{ ...main, price: Math.round((pr - exSum) * 100) / 100 }, ...ex.map((e) => ({ name: e.name, lines: [] as string[], qty, price: e.price }))];
  });
  // pictures the artist marked as AI (picKey in shop.html must stay the same)
  const picKey = (x: string) => { if (!x.startsWith("data:")) return x; let h = 2166136261; for (let i = 0; i < x.length; i++) h = Math.imul(h ^ x.charCodeAt(i), 16777619); return "h" + (h >>> 0).toString(36) + "-" + x.length.toString(36); };
  const ai = (o.images || []).filter((x: unknown) => Array.isArray(o.aiPics) && o.aiPics.includes(picKey(String(x || ""))));
  return {
    title: isQ ? (dc.quoteTitle || "Quote") : (dc.invoiceTitle || "Invoice"), no: String(o.no || ""), issued: o.issued || new Date().toISOString().slice(0, 10),
    date: o.date || "", time: o.time ? t12(o.time) : "", customer: o.customer || "", email: o.email || "", phone: o.phone || "", handoff: o.handoff || "",
    address: o.handoff === "Delivered" || o.handoff === "Shipped" ? String(o.address || "") : (v.PICKUP_ADDRESS || ""), items, sub, tax, fee: t.fee,
    total: t.total, paid: t.paid, balance: Math.max(0, t.bal), deposit: isQ ? (o.payFull ? 0 : dep) : depNow, depDue: !isQ && depNow > 0, approved: tplId === "autoinv" || o.approval?.status === "approved", depPaid: t.paid > 0.004 && dep > 0.004 && left <= 0.004 && t.bal > 0.004, // autoinv goes out right after a yes, before the saved order says so
    biz: st.biz || "", contact: [st.phone, st.email].filter(Boolean).join(" \u00b7 "),
    payNote: plain(dc.payNote || ""), venmo: String(st.venmo || ""), cashapp: String(st.cashtag || ""), footer: plain(st.footer || ""), layout: dc.pdfLayout || "drip", billTo: String(o.billTo || ""), po: String(o.po || ""), ink: dc.pdfInk === true, valid: isQ && +o.expiryDays > 0 ? quoteEnd(o, o.issued || new Date().toISOString().slice(0, 10)) : "",
    notes: [Array.isArray(o.allergens) && o.allergens.length ? (allergySure(o) ? "ALLERGY & INTOLERANCE ALERT: " : "ALLERGY NOTE: ") + o.allergens.join(", ") : "", cfText(o, st), o.notes && !(o.notesOffInv && !isQ) ? String(o.notes) : "", ai.length ? "AI Design created using customer inspiration and theme." : "", (o.images || []).length > ai.length && !o.studio ? "INSPIRED BY, NOT COPIED: Your cake is handmade, so it will be styled after your photos but won't be an exact twin. Colors, piping and tiny details can differ a little." : ""].filter(Boolean).join("\n\n"),
    extras: docExtras(o, st, t, dep, isQ), terms: [...POLICIES.filter(([k]) => st[k] && (k === "cancelPolicy" ? st.showCancel !== false : (st.showPol || {})[k] !== false)).map(([k, l]) => ({ t: l, b: plain(st[k]) })), ...(dc.showTerms && st.terms ? [{ t: "Terms & Conditions", b: plain(st.terms) }] : [])],
    photos: (o.images || []).map((x: unknown) => String(x)).filter((x: string) => /^data:image\/jpeg;base64,/.test(x) && x.length < 200000).slice(0, 4).map((x: string) => x.split(",")[1]), ai: ai.length > 0,
  };
}
// Only allergies the baker confirmed say "Made Without" (the same rule as alSure in shop.html).
function allergySure(o: any) {
  const L: string[] = o.allergens || [];
  return !(o.alAsk || []).some((a: string) => L.includes(a)) && !L.some((a) => /\b(contains?|has|have|with|may|traces?|please|ask|check|allerg\w*|if|only|not|but)\b/i.test(a)) && !(o.alAsk === undefined && String(o.prodNotes || "").includes("allergy alert came from the customer"));
}
// The artist's custom fields marked "On Quote & Invoice", as "Label: answer" lines.
function cfText(o: any, st: any) {
  const L = Array.isArray(st.customFields) ? st.customFields : [];
  return L.filter((f: any) => f && f.onDoc && f.label).map((f: any) => {
    let v = (o.custom || {})[f.id];
    if (v === undefined || v === null || v === "") return "";
    if (f.type === "yesno") v = v === true || v === "yes" ? "Yes" : v === false || v === "no" ? "No" : "";
    else if (f.type === "date" && /^\d{4}-\d\d-\d\d$/.test(v)) v = fmtDate(v);
    return v ? `${f.label}: ${v}` : "";
  }).filter(Boolean).join("\n");
}
// The customer's own Send/Skip choice for an automatic email (set on their profile in Orders).
function skipped(d: any, o: any, tplId: string) {
  const c = (Array.isArray(d.customers) ? d.customers : []).find((x: any) => x && o && x.id === o.customerId);
  return !!(c && c.emailSkip && c.emailSkip[tplId]);
}
// The customer's private portal link (all their quotes, invoices and payments), added to automatic emails.
// Made on first use. If the artist turned a customer's link off, it stays off. Artists can switch this off in Settings.
async function portalLine(businessId: string, st: any, order: any, customers: any[] = [], to = "") {
  try {
    // Every customer email carries their customer link (owner, Dec 12): use the linked customer, or match by email
    let cid = String(order?.customerId || "");
    if (!cid) {
      const em = String(order?.email || to || "").trim().toLowerCase();
      const c = em ? (customers || []).find((x: any) => String(x?.email || "").trim().toLowerCase() === em) : null;
      cid = c ? String(c.id || "") : "";
    }
    const cust = (customers || []).find((x: any) => String(x?.id) === cid);
    if (!cid || cid.length > 64 || cust?.portalOff) return "";
    let row = (await admin.from("shop_portal_links").select("token,revoked").eq("business_id", businessId).eq("customer_id", cid).maybeSingle()).data;
    if (!row) {
      await admin.from("shop_portal_links").upsert({ business_id: businessId, customer_id: cid }, { onConflict: "business_id,customer_id", ignoreDuplicates: true });
      row = (await admin.from("shop_portal_links").select("token,revoked").eq("business_id", businessId).eq("customer_id", cid).maybeSingle()).data;
    }
    if (!row || row.revoked) return "";
    await admin.from("shop_portal_links").update({ renewed_at: new Date().toISOString() }).eq("token", row.token); // Sim R2 S-09: a link we send is good for another 180 days
    return `\n\nSee all your quotes, invoices and payments anytime: ${SITE}/portal.html?t=${row.token}`;
  } catch (_e) { return ""; }
}
// Extra people the artist added to an order (partner, paying parent, planner). They are copied on quotes, contracts, payment reminders and the check-in.
const CC_TPL = ["quote", "nudge", "invoice", "autoinv", "payrem", "holdrem", "confirm"];
const ccList = (order: any, to: string): string[] => [...new Set<string>((Array.isArray(order?.cc) ? order.cc : []).map((c: any) => String(c?.email || "").trim().toLowerCase()).filter((e: string) => EMAIL.test(e) && e.length <= 254 && e !== to.toLowerCase()))].slice(0, 5);
async function autoSend(businessId: string, d: any, ref: string, tplId: string, to: string, v: Record<string, string>, replyTo: string, card: unknown = null, order: any = null, pay: PayNext | null = null) {
  const st = d.settings || {};
  if (!st.autoSend || !EMAIL.test(to || "")) return false;
  const saved = (d.tpls || []).find((t: any) => t.id === tplId);
  if (!saved || saved.on === false) return false;
  const tpl = calmAccepted(saved);
  const claim = await admin.from("shop_auto_sent").insert({ business_id: businessId, order_ref: ref, template: tplId, to_email: to.toLowerCase() });
  if (claim.error) return false; // already sent once
  const name = String(st.biz || "Your cake artist").replace(/[<>"\\,;:\r\n]/g, "").trim().slice(0, 60) || "Your cake artist";
  const fit = fitOf(order, tplId, v);
  if (/pay online/i.test(tpl.body || "")) fit.noPay = !(await paysOnline(businessId, st));
  const subject = fillTpl(mailFit(tpl.subject, fit), v).replace(/[\r\n]+/g, " ").slice(0, 200);
  const body = fillTpl(payWords(mailFit(tpl.body, fit), pay), v);
  // The invoice sent after a yes always carries its own link, so the deposit can be paid from the email.
  const link = tplId === "autoinv" && v.QUOTE_LINK && !body.includes(v.QUOTE_LINK) ? `\n\nView your invoice here: ${v.QUOTE_LINK}` : "";
  // A copied email never carries the customer page link: that page shows all of this customer's orders.
  const cc = CC_TPL.includes(tplId) ? ccList(order, to) : [];
  const text = body + link + (cc.length ? "" : await portalLine(businessId, st, order, d.customers || [], to)) + (st.emailFooter ? "\n\n──────────\n" + plain(st.emailFooter) : "");
  const accent = /^#[0-9a-fA-F]{6}$/.test(st.doc?.accent || "") ? st.doc.accent : "#c12c7e";
  const lm = st.emailLogo !== false && typeof st.doc?.logo === "string" && st.doc.logo.length < 400000 ? st.doc.logo.match(LOGO) : null;
  const isBiz = (await admin.rpc("shop_has_business", { p_business: businessId })).data === true;
  const brand = st.emailBrand && typeof st.emailBrand === "object" && st.emailBrand.on !== false && isBiz ? cleanBrand(st.emailBrand) : null;
  const dom = isBiz ? (await admin.from("shop_mail_domains").select("domain,from_local,status").eq("business_id", businessId).maybeSingle()).data : null;
  const fromAddr = dom && dom.status === "verified" ? `${dom.from_local}@${dom.domain}` : "hello@dreamcakebuilder.com";
  const mail: Record<string, unknown> = { from: `${name} <${fromAddr}>`, to: [to], subject, text, html: customerHtml(text, name, accent, !!lm, brand, isBiz), tags: [{ name: "kind", value: "auto" }] };
  if (cc.length) mail.cc = cc;
  if (lm) mail.attachments = [{ filename: lm[1] === "png" ? "logo.png" : "logo.jpg", content: lm[2], content_type: "image/" + lm[1], content_id: "logo" }];
  // The artist's own files on this template, and the order's care card if the template asks for it.
  try {
    const extra: any[] = await fileAttachments(admin, businessId, tpl.files);
    const care = tpl.careCard ? cleanCard(card) : null;
    if (care) extra.push({ filename: "Care Card.pdf", content: await careCardPdf(care, brand?.btn || accent, lm ? { type: lm[1] === "png" ? "png" : "jpg", b64: lm[2] } : null), content_type: "application/pdf" });
    // The order itself as a quote or invoice PDF.
    if (order && (tpl.pdf ?? PDF_TPL.includes(tplId))) {
      const raw: any = orderDoc(order, d, tplId, v);
      // An attached contract replaces the short terms. The customer's link holds the filled-in copy.
      if (order.contract?.h && !["Completed", "Cancelled"].includes(order.status)) {
        const link = (await admin.from("shop_quote_links").select("doc").eq("business_id", businessId).eq("order_ref", String(order.id)).neq("status", "revoked").order("created_at", { ascending: false }).limit(1).maybeSingle()).data as any;
        const c = link?.doc?.contract;
        raw.terms = [{ t: "Full Terms & Conditions: " + String(c?.n || order.contract.n || "Contract"), b: c?.h ? pkWords(plain(c.h), order, st, v.PICKUP_ADDRESS) : "Your baker will send you the full contract to read and sign." }, ...raw.terms.filter((x: any) => x.t !== "Terms & Conditions")];
      }
      raw.terms = [...raw.extras, ...raw.terms]; // the schedule and rentals first, the same order as the preview
      const doc = cleanDoc(raw);
      if (doc) doc.layout = await exportLayoutForShop(admin, businessId, st.doc?.pdfLayout); // the plan decides the style
      if (doc) extra.push({ filename: `${doc.title}${doc.no ? " #" + doc.no : ""}.pdf`, content: await docPdf(doc, accent !== "#c12c7e" ? accent : brand?.btn || accent, lm ? { type: lm[1] === "png" ? "png" : "jpg", b64: lm[2] } : null), content_type: "application/pdf" });
    }
    if (extra.length) mail.attachments = [...((mail.attachments as any[]) || []), ...extra];
  } catch (_e) { /* send without attachments rather than not at all */ }
  if (EMAIL.test(replyTo || "")) { mail.reply_to = replyTo; if (st.copyMe) mail.bcc = [replyTo]; }
  const post = (m: Record<string, unknown>, k: string) => fetch("https://api.resend.com/emails", {
    method: "POST", signal: AbortSignal.timeout(25000),
    headers: { Authorization: "Bearer " + Deno.env.get("RESEND_API_KEY"), "Content-Type": "application/json", "Idempotency-Key": k },
    body: JSON.stringify(m),
  });
  let r = await post(mail, `auto/${businessId}/${ref}/${tplId}`);
  // If the artist's own domain stopped working, send from Dream Cake Builder instead.
  if (!r.ok && fromAddr !== "hello@dreamcakebuilder.com" && [403, 422].includes(r.status)) r = await post({ ...mail, from: `${name} <hello@dreamcakebuilder.com>` }, `auto/${businessId}/${ref}/${tplId}/dcb`);
  if (!r.ok) { await admin.from("shop_auto_sent").delete().match({ business_id: businessId, order_ref: ref, template: tplId }); return false; }
  await admin.from("shop_email_log").insert({ business_id: businessId, template_key: "auto:" + tplId, to_email: to.toLowerCase(), subject, status: "sent" });
  return true;
}
async function linksFor(businessId: string) {
  const r = await admin.from("shop_quote_links").select("order_ref,token,status,created_at").eq("business_id", businessId).neq("status", "revoked");
  const m: Record<string, string> = {};
  for (const x of r.data || []) m[x.order_ref] = `${SITE}/quote.html?t=${x.token}`;
  Object.defineProperty(m, "_status", { value: Object.fromEntries((r.data || []).map((x: any) => [x.order_ref, { status: x.status, sent: String(x.created_at || "").slice(0, 10) }])), enumerable: false });
  return m;
}
async function sentLately(businessId: string, ref: string, tpl: string) {
  const r = await admin.from("shop_auto_sent").select("sent_at").eq("business_id", businessId).eq("order_ref", ref).eq("template", tpl).gt("sent_at", new Date(Date.now() - 14 * 864e5).toISOString()).limit(1);
  return !!(r.data && r.data.length);
}
// An order with no email of its own uses its customer's saved email (Dec 17: a confirm-details email had no address).
function mailFromCustomers(d: any) {
  const cs: any[] = Array.isArray(d?.customers) ? d.customers : [];
  for (const o of (Array.isArray(d?.orders) ? d.orders : [])) {
    if (!o || String(o.email || "").trim()) continue;
    const c = o.customerId && cs.find((x: any) => x && x.id === o.customerId);
    if (c && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(c.email || "").trim())) o.email = String(c.email).trim();
  }
}
async function autoForBusiness(businessId: string, d: any, day: string, replyTo: string) {
  const st = d.settings || {};
  if (!st.autoSend) return 0;
  const orders: any[] = Array.isArray(d.orders) ? d.orders : [];
  mailFromCustomers(d);
  const links = await linksFor(businessId);
  if (!d._slug) { const sb = await admin.from("shop_businesses").select("slug,owner_id").eq("id", businessId).maybeSingle(); d._slug = sb.data?.slug || ""; const t = sb.data ? await admin.rpc("dcb_tier_for", { p_user: sb.data.owner_id }) : null; d._reviews = (+(t?.data) || 0) >= 3; }
  const remindOn = addDaysIso(day, +st.remindDays || 3), payOn = addDaysIso(day, 3), yest = addDaysIso(day, -1);
  let n = 0;
  for (const o of orders) {
    if (!o?.id || !o.email || (o.status === "Cancelled" && !o.cancel?.at) || o.imported) continue; // an automatic cancel (no payment by the deadline) still gets its "expired" email
    const v = vars(o, d, links[o.id] || "");
    // Reminders are remembered for this event date, so a moved order is reminded again. A reminder sent in the last 2 weeks under the old, date-less key still counts.
    const DATED = ["remind", "remindDel", "payrem", "followup", "confirm"];
    const go = async (tpl: string, pay: PayNext | null = null) => {
      if (skipped(d, o, tpl)) return false;
      if (!DATED.includes(tpl)) return autoSend(businessId, d, o.id, tpl, o.email, v, replyTo, o.card, o);
      return await sentLately(businessId, o.id, tpl) ? false : autoSend(businessId, d, `${o.id}@${o.date}`, tpl, o.email, v, replyTo, o.card, o, pay);
    };
    if (o.status === "Cancelled" && !o.cancel?.auto) {
      // Win-back: a week after a cancellation, invite them to rebook (only when the artist switched this email on).
      if (!["Event cancelled or postponed", "Illness or emergency", "Cake was damaged", "I can't take this date", "Never picked up"].includes(String(o.cancel.reason || "")) && addDaysIso(String(o.cancel.at).slice(0, 10), 7) === day && (!o.date || o.date > day)) n += +(await go("winback"));
      continue;
    }
    if (o.kind === "Order" && o.date) {
      const t = withTax(o, d.taxes || []);
      if (o.date === remindOn && o.status !== "Completed") {
        // Delivery orders get the delivery reminder (if the artist has it); everyone else gets the pickup one.
        const del = o.handoff === "Delivered" && (d.tpls || []).some((x: any) => x.id === "remindDel");
        n += +(await go(del ? "remindDel" : "remind"));
      }
      // Confirm Your Details: a week before (Settings), and only while there is still time before the reminder goes out.
      // Weddings can be asked earlier (2 or 3 weeks out) when the artist sets it.
      const isWed = /wedding/i.test(String([...(d.events || []), ...(d.eventsGone || [])].find((e: any) => e && e.id === o.eventId)?.name || ""));
      const cfBy = addDaysIso(day, Math.max((+st.remindDays || 3) + 1, Math.min(30, (isWed && +st.wedConfirmDays) || +st.confirmDays || 7)));
      if (o.date <= cfBy && o.date > remindOn && o.status !== "Completed" && o.handoff !== "Shipped" && !skipped(d, o, "confirm") && (d.tpls || []).some((x: any) => x.id === "confirm" && x.on !== false) && !(await sentLately(businessId, o.id, "confirm"))) {
        const had = (await admin.from("shop_confirms").select("token,status,shown,asked_at").eq("business_id", businessId).eq("order_ref", String(o.id)).maybeSingle()).data as any;
        // Already asked by hand in the last two weeks, or already confirmed with the same details: leave them in peace.
        const fresh = had && (Date.parse(had.asked_at || "") > Date.now() - 14 * 864e5 || (had.status === "confirmed" && cfKey(had.shown) === cfKey(cfShown(o, d))));
        if (!fresh) {
          const tk = had?.token || (await admin.from("shop_confirms").insert({ business_id: businessId, order_ref: String(o.id) }).select("token").maybeSingle()).data?.token;
          if (tk) { v.CONFIRM_LINK = `${SITE}/confirm.html?t=${tk}`; if (await go("confirm")) { n++; await admin.from("shop_confirms").update({ asked_at: new Date().toISOString() }).eq("token", tk); } v.CONFIRM_LINK = ""; }
        }
      }
      // Final payment is due "Final Payment Due" days before the event (Settings); remind 3 days before that.
      const fdSet = st.finalDays != null && st.finalDays !== "", fd = fdSet ? +st.finalDays : 7, finalDue = addDaysIso(o.date, -fd);
      if (!customSched(o) && finalDue <= payOn && finalDue >= day && t.bal > 0.005) n += +(await go("payrem", { amt: t.bal, due: finalDue, bal: t.bal, event: o.date, today: day }));
      if (o.date === yest) n += +(await go("followup"));
    }
    // Custom payment schedule: one reminder per unpaid scheduled payment, 3 days before its due date.
    if (o.kind === "Order" && customSched(o) && !skipped(d, o, "payrem")) {
      const t = withTax(o, d.taxes || []);
      // Never ask for more than the order still owes, even when a payment was not matched to a line.
      let room = Math.max(0, t.bal), owed = 0;
      for (const r of schedRows(o, t.total, t.paid)) {
        const left = Math.min(r.left, room); room = cents(room - left); owed = cents(owed + left); const done = left < 0.005;
        if (!done && r.remind && r.due && r.due <= payOn && r.due >= day && !(await sentLately(businessId, `${o.id}~${r.id}`, "payrem"))) n += +(await autoSend(businessId, d, `${o.id}~${r.id}@${r.due}`, "payrem", o.email, v, replyTo, o.card, o, { amt: owed, due: r.due, bal: t.bal, event: o.date || "", today: day }));
      }
    }
    const ls = (links as any)._status?.[o.id];
    if (o.kind === "Quote" && o.issued && ls && ls.status === "sent" && ls.sent && !(o.approval && o.approval.status) &&
        addDaysIso(ls.sent, 3) <= day && addDaysIso(ls.sent, 6) >= day && (!o.date || o.date > day) &&
        !(+o.expiryDays > 0 && addDaysIso(o.issued, +o.expiryDays) < day)) n += +(await go("nudge"));
    // A yes does not stop the clock: an accepted quote with nothing paid keeps the same deadline. Remind them on the last two days, then tell them it ended.
    if (o.kind === "Quote" && o.issued && +o.expiryDays > 0 && ((o.approval && o.approval.status === "approved") || ls?.status === "approved") && withTax(o, d.taxes || []).paid < 0.005 && (!o.date || o.date > day)) {
      const end = quoteEnd(o, o.issued);
      if (end >= day && addDaysIso(end, -(st.holdRemind != null && st.holdRemind !== "" && +st.holdRemind >= 0 ? Math.min(2, +st.holdRemind) : 1)) <= day) n += +(await go("holdrem"));
      if (end === yest) n += +(await go("expired"));
    }
    // Only a quote the customer was sent and has not answered can "expire". The link knows about an answer before the saved order does.
    if (o.kind === "Quote" && o.issued && +o.expiryDays > 0 && ls && ls.status === "sent" && !(o.approval && o.approval.status)) {
      if (quoteEnd(o, o.issued) === yest && (!o.date || o.date > day)) n += +(await go("expired"));
    }
  }
  return n;
}

// ---------- Code before signing a contract ----------
// The code goes to the email on the order, or to another signer's own email when they ask (a parent or partner). The database keeps the limits, and the signed record says which.
async function signCode(token: string, email = "") {
  const r = (await admin.rpc("shop_sign_code_new", { p_token: token, p_email: email || null })).data as any;
  if (!r) return { error: "The code couldn't be sent. Please try again." };
  if (r.error) return { error: r.error };
  if (r.skip) return { skip: true };
  const who = await recipient(r.business_id), st: any = who?.settings || {}, name = String(st.biz || who?.biz.name || "Your cake artist").replace(/[<>"\\,;:\r\n]/g, "").trim().slice(0, 60) || "Your cake artist";
  const accent = /^#[0-9a-fA-F]{6}$/.test(st.doc?.accent || "") ? st.doc.accent : "#c12c7e", first = String(r.first || r.name || "").trim().split(/\s+/)[0] || "there";
  const text = `Hi ${first},\n\nHere is your code to sign your contract with ${name}${r.no ? ` for order #${r.no}` : ""}:\n\n${r.code}\n\nType it on the page where you were signing. It works for 15 minutes.\n\nIf you weren't signing anything, you can ignore this email. Please don't share the code with anyone.`;
  const pro = (await admin.rpc("shop_has_business", { p_business: r.business_id })).data === true;
  const html = customerHtml(text, name, accent, false, null, pro).replace(new RegExp(`>${r.code}<`), `><span style="display:inline-block;font-size:30px;font-weight:700;letter-spacing:8px;padding:6px 0">${r.code}</span><span class="e-mu" style="display:block;font-size:12px;line-height:1.4;color:#6b6470;margin-bottom:4px">${name.replace(/&/g, "&amp;")} sends this code from hello@dreamcakebuilder.com.</span><`);
  const res = await fetch("https://api.resend.com/emails", { method: "POST", signal: AbortSignal.timeout(12000), headers: { Authorization: "Bearer " + Deno.env.get("RESEND_API_KEY"), "Content-Type": "application/json" },
    body: JSON.stringify({ from: `${name} <hello@dreamcakebuilder.com>`, to: [r.email], subject: `${r.code} is your code to sign`, html, text, ...(EMAIL.test(who?.to || "") ? { reply_to: who!.to } : {}), tags: [{ name: "kind", value: "sign-code" }] }) }).catch(() => null);
  // A typo in the address is the customer's and artist's to fix. If our email service itself is down, signing still works and the signed copy says the email wasn't checked.
  if (!res || res.status >= 500 || res.status === 429) { await admin.rpc("shop_sign_code_waive", { p_token: token }); return { skip: true }; }
  if (!res.ok) return { error: `The code couldn't be sent to that email. Please check it, or ask ${name}.` };
  return { sent: true };
}

// ---------- Confirm Your Details ----------
// What the customer is asked to check, straight from the saved order. The app compares the same four things (cfNow in shop.html), so a later change shows as out of date.
// What the customer ordered, item by item, with sizes (top tier first), flavors, fillings and notes (Dec 17: "Cakes, Cake Pops" was too vague).
const CF_SIZE = /^\s*\d+(\.\d+)?\s*([x×]\s*\d+(\.\d+)?\s*)?(["”″]|in\b|inch)|^\s*(quarter|half|full)\s+sheet\b/i, CF_SHAPE = /^(round|square|heart|hexagon|sheet|rectangle|oval|petal|number|letter)\b/i;
function cfItems(o: any, types: any[] = []) {
  const rank = (g: string) => /flavou?r/i.test(g) ? 0 : /filling/i.test(g) ? 1 : /frost|icing|butter|^cover/i.test(g) ? 2 : 3;
  const vals = (x: any) => Object.values((x && x.opts) || {}).map((v: any) => String(v || "").trim()).filter(Boolean);
  // Flavor, then filling, then frosting, each with its name ("Flavor: Lemon"), since saved options come back in any order.
  const tags = (x: any, skip: string[] = []) => Object.entries((x && x.opts) || {}).map(([g, v]: any) => [String(g), String(v || "").trim()]).filter(([g, v]) => v && !skip.includes(v) && !/^(sizes?|shapes?)$/i.test(g))
    .sort((p, q) => rank(p[0]) - rank(q[0])).map(([g, v]) => optSays(g, v, g.replace(/^cake\s+/i, "").replace(/s$/i, "")));
  const note = (x: any) => { const n = String((x && x.notes) || "").trim(); return n && !/^untitled cake( · \d+ servings)?$/i.test(n) ? n : ""; };
  return (o.items || []).filter((i: any) => i && !i.discount && !i.rush && !(+i.price < 0) && !/^(discount|rush)\b/i.test(String(i.title || i.typeName || ""))).slice(0, 8).map((i: any) => {
    const name = String(i.title || i.typeName || "Cake").trim(), qty = +i.qty || 1;
    if (Array.isArray(i.tiers) && i.tiers.length) {
      const T = i.tiers, sizes = T.map((tr: any) => vals(tr).find((v) => CF_SIZE.test(v)) || ""), shape = vals(T[0]).find((v) => CF_SHAPE.test(v)) || "";
      const noun = name.replace(/s$/, ""), top = sizes.slice().reverse();
      const t = (T.length > 1 ? `${T.length}-Tier ${shape} ${noun}${top.every(Boolean) ? ` (${top.join("+")})` : ""}` : `${top[0] || ""} ${shape} ${noun}`).replace(/\s+/g, " ").trim();
      const lines = T.map((tr: any, k: number) => ({ k, b: [...tags(tr, [sizes[k], shape]), note(tr)].filter(Boolean).join(" · ") })).reverse();
      const same = lines.every((x: any) => x.b === lines[0].b);
      const d = T.length === 1 || same ? lines[0].b : lines.filter((x: any) => x.b).map((x: any) => `${sizes[x.k] ? sizes[x.k] + " Tier" : tierName(x.k, T.length)} — ${x.b}`).join("; ");
      // The same tiers for the cut-open cake on the page (assets/dcb-cake-draw.js), top tier first, with the artist's own looks; n is the note that goes under it.
      let cut = {};
      if (T.length > 1) try {
        const looks = (globalThis as any).DCBCake.looks(types.find((x: any) => x.id === i.typeId), o, i);
        cut = { tiers: T.map((tr: any, k: number) => ({ h: sizes[k] ? `${sizes[k]} Tier` : tierName(k, T.length), l: [...Object.entries(tr?.opts || {}).map(([g, v]: any) => [String(g), String(v || "").trim()]).filter(([g, v]) => v && v !== sizes[k] && v !== shape && !/^(sizes?|shapes?)$/i.test(g)).map(([g, v]) => optSays(g, v, g.replace(/([a-z])s$/, "$1"))), ...(note(tr) ? noteLines(note(tr)) : [])] })).reverse(), n: note(i), ...(looks ? { looks } : {}) };
      } catch { /* the page shows the words */ }
      return { t: (qty > 1 ? qty + " × " : "") + t, d: [d, note(i)].filter(Boolean).join(" · "), ...cut };
    }
    return { t: (qty > 1 ? qty + " " : "") + name, d: [...tags(i), note(i)].filter(Boolean).join(" · ") };
  });
}
function cfShown(o: any, d: any) {
  const st = d.settings || {}, h = o.handoff || "Collected";
  const place = h === "Collected" ? ((o.pickupAlt && String(o.pickupAddr || "").trim()) || String(st.address || "").trim()) : String(o.address || "").trim();
  return { date: String(o.date || ""), time: String(o.time || ""), handoff: h, place };
}
const cfKey = (x: any) => x ? [x.date, x.time, x.handoff, x.place].map((y) => String(y || "")).join("|") : "";
// A short fingerprint for the page, so a pickup address the artist keeps private until it is paid never reaches the browser.
const cfRev = async (x: any) => Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(cfKey(x))))).slice(0, 8).map((b) => b.toString(16).padStart(2, "0")).join("");
async function cfLoad(token: string) {
  const row = (await admin.from("shop_confirms").select("*").eq("token", token).maybeSingle()).data as any;
  if (!row) return null;
  const who = await recipient(row.business_id);
  const o = (who?.data?.orders || []).find((x: any) => String(x.id) === row.order_ref);
  if (!who || !o) return null;
  return { row, who, o, d: who.data, shown: cfShown(o, who.data) };
}
const VENDORS = ["planner", "venue", "florist"];
function cleanVendors(v: any) {
  const line = (x: unknown, n: number) => String(x ?? "").replace(/[\u0000-\u001f\u007f<>]+/g, " ").trim().slice(0, n), out: Record<string, { first: string; last: string; phone: string; email: string }> = {};
  for (const k of VENDORS) { const x = v?.[k], o = { first: line(x?.first, 40), last: line(x?.last, 40), phone: line(x?.phone, 30), email: line(x?.email, 120) }; if (o.first || o.last || o.phone || o.email) out[k] = o; }
  return out;
}
async function confirmView(token: string) {
  const c = await cfLoad(token); if (!c) return null;
  const { row, o, d, shown } = c, st = d.settings || {}, today = new Date().toLocaleDateString("en-CA", { timeZone: "America/Chicago" });
  if (!row.viewed_at) await admin.from("shop_confirms").update({ viewed_at: new Date().toISOString() }).eq("token", token);
  const same = cfKey(row.shown) === cfKey(shown), v = vars(o, d, "");
  return {
    pro: (await admin.rpc("shop_has_business", { p_business: row.business_id })).data === true,
    biz: st.biz || "Your cake artist", phone: st.phone || "", accent: /^#[0-9a-fA-F]{6}$/.test(st.doc?.accent || "") ? st.doc.accent : "#c12c7e",
    first: v.CUSTOMER_FIRST_NAME, customer: String(o.customer || ""), no: String(o.no || ""), paid: (o.payments || []).some((p: any) => +p.amount > 0), shown: { ...shown, place: shown.handoff === "Collected" ? v.PICKUP_ADDRESS : shown.place }, rev: await cfRev(shown),
    when: longDate(o.date), time: o.time ? t12(o.time) : "", items: cfItems(o, d.types || []),
    // What the customer already told us (order form answers, arrival instructions, gate code), so the page starts filled in (Dec 17).
    inst: o.handoff === "Delivered" ? [String(o.dlvNote || "").trim(), String(o.dlvCode || "").trim() ? `Gate or door code: ${String(o.dlvCode).trim()}` : ""].filter(Boolean).join("\n").slice(0, 400) : "",
    status: o.status === "Cancelled" ? "cancelled" : !o.date || o.date < today ? "past" : !same ? "sent" : row.status,
    // Nothing the artist typed for herself is shown: only what this customer answered here before.
    contact: row.contact_name ? { name: row.contact_name, phone: row.contact_phone, notes: row.notes } : o.dlvWho === "other" ? { name: String(o.dlvName || ""), phone: String(o.dlvPhone || ""), notes: row.notes } : { name: String(o.customer || ""), phone: String(o.phone || ""), notes: row.notes },
    // Planner, venue and florist: what this customer typed here before, or what the artist already has on the order.
    wedding: /wedding/i.test(String([...(d.events || []), ...(d.eventsGone || [])].find((e: any) => e && e.id === o.eventId)?.name || "")),
    vendors: cleanVendors(row.vendors && Object.keys(row.vendors).length ? row.vendors : o.vendors),
    allergy: (o.allergens || []).length ? { sure: allergySure(o), list: o.allergens.map(String) } : null, change: row.change_note, answered: row.answered_at,
  };
}
async function confirmAnswer(p: any) {
  const c = await cfLoad(p.token); if (!c) return { error: "This link isn't active anymore." };
  const { row, who, o, shown } = c, today = new Date().toLocaleDateString("en-CA", { timeZone: "America/Chicago" });
  const line = (v: unknown, n: number) => String(v ?? "").replace(/[\u0000-\u001f\u007f<>]+/g, " ").trim().slice(0, n), text = (v: unknown, n: number) => String(v ?? "").replace(/[\u0000-\u0009\u000b-\u001f\u007f<>]+/g, " ").trim().slice(0, n);
  if (o.status === "Cancelled" || !o.date || o.date < today) return { error: "This order can't be changed here anymore. Please contact your cake artist." };
  if (row.answers >= 15) return { error: "You've sent a lot of answers here. Please contact your cake artist directly." };
  if (p.rev !== await cfRev(shown)) return { error: "stale" };
  const name = [line(p.first, 40), line(p.last, 40)].filter(Boolean).join(" "), phone = line(p.phone, 30), notes = text(p.notes, 400), change = text(p.change, 500), ok = p.ok === true;
  if (!ok && change.length < 3) return { error: "Tell us what needs to change." };
  if (ok && (!name || phone.replace(/\D/g, "").length < 7)) return { error: "Add a name and phone number for that day." };
  const now = new Date().toISOString();
  const u = await admin.from("shop_confirms").update({ status: ok ? "confirmed" : "change", shown, contact_name: name, contact_phone: phone, notes, change_note: ok ? "" : change, vendors: cleanVendors(p.vendors), answers: row.answers + 1, answered_at: now }).eq("token", p.token).eq("answers", row.answers).select("token");
  if (u.error || !u.data?.length) return { error: "That didn't save. Please try again." };
  // A yes waits quietly in Orders (only a change is worth an email to the baker). The customer gets a copy of what they confirmed.
  let copied = false;
  if (ok && EMAIL.test(String(o.email || ""))) {
    const biz = String(who.settings.biz || who.biz.name || "Your cake artist"), al = (o.allergens || []) as string[];
    const lines = [["Order", "#" + o.no], ["Date", longDate(o.date) + (o.time ? " at " + t12(o.time) : "")], [o.handoff === "Delivered" ? "Delivery" : o.handoff === "Shipped" ? "Shipping" : "Pickup", String((await confirmView(p.token) as any)?.shown?.place || "")],
      ["Day-of contact", name + " · " + phone], ...(al.length ? [[allergySure(o) ? "Allergy note: made without" : "Allergy note", al.join(", ")]] : []), ...(notes ? [["Your note", notes]] : [])].filter((x) => x[1]);
    const subject = `Your details are confirmed for ${longDate(o.date)}`, call = who.settings.phone ? `Need a change? Call ${biz} at ${who.settings.phone}.` : `Need a change? Reply to this email.`;
    copied = await send(o.email, subject, dcbMail({ pre: subject, title: "Your Details Are Confirmed", body: dcbLead(`Thank you! Here is your copy of what you confirmed with <b>${esc(biz)}</b>.`) + dcbLines(lines.map(([k, v]) => ({ main: `<b>${esc(k)}</b>`, sub: esc(v) }))) + dcbP(esc(call), "mut"), help: false, foot: `Sent for ${esc(biz)}.` }),
      `Your details are confirmed with ${biz}.\n\n${lines.map(([k, v]) => `${k}: ${v}`).join("\n")}\n\n${call}`, `confirm-copy/${p.token}/${row.answers + 1}`, who.to).catch(() => false);
  }
  if (!ok && who.to && who.settings.alerts !== false) {
    const subject = `${o.customer || "Your customer"} asked to change details on order #${o.no}`;
    await send(who.to, subject, shell(subject, dcbLead(`<b>${esc(o.customer || "Your customer")}</b> checked the details for ${esc(longDate(o.date))} and asked for a change:`) + dcbQuote(esc(change)), ["Open the Order", SITE + "/shop.html#today"]),
      `${subject}:\n\n"${change}"\n\nOpen Orders: ${SITE}/shop.html#today`, `confirm/${p.token}/${row.answers + 1}`).catch(() => false);
  }
  return { ok: true, copied, view: await confirmView(p.token) };
}

async function digest() {
  const today = new Date(new Date().toLocaleString("en-US", { timeZone: "America/Chicago" }));
  const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const day = iso(today);
  const plus = (n: number) => { const d = new Date(today); d.setDate(d.getDate() + n); return iso(d); };
  const monday = today.getDay() === 1;
  const snaps = await admin.from("shop_snapshots").select("business_id,data").gt("revision", 0).limit(500);
  let sent = 0;
  for (const row of snaps.data || []) {
    const d: any = row.data || {};
    const st = d.settings || {};
    // Orders is paused when a plan or the free days end, so its scheduled emails rest too (answers to a customer's own yes or payment still go). A failed check never stops them.
    const own = (await admin.from("shop_businesses").select("owner_id").eq("id", row.business_id).maybeSingle()).data as any;
    const tier = own ? await admin.rpc("dcb_tier_for", { p_user: own.owner_id }) : null;
    if (tier && !tier.error && (Number(tier.data) || 0) < 2) continue;
    if (st.autoSend) {
      try { const who0 = await recipient(row.business_id); sent += await autoForBusiness(row.business_id, d, day, who0?.to || ""); } catch (_e) { /* keep going */ }
    }
    const orders: any[] = Array.isArray(d.orders) ? d.orders : [];
    const live = orders.filter((o) => o.kind === "Order" && !["Cancelled", "Completed"].includes(o.status) && o.date); // the artist's own email counts imported orders too
    const parts: string[] = [], texts: string[] = [];
    if (st.payRem) {
      const due = live.map((o) => ({ o, t: withTax(o, d.taxes || []) })).filter((x) => x.t.bal > 0.005 && x.o.date <= plus(3))
        .sort((a, b) => a.o.date.localeCompare(b.o.date));
      if (due.length) {
        parts.push(dcbH2("Balances Due Soon") + dcbLines(due.map((x) =>
          ({ main: `<b>${esc(x.o.customer)}</b> (#${esc(x.o.no)})`, sub: `${esc(x.o.date < day ? "Overdue · " : "")}${esc(prettyDay(x.o.date))}`, right: money(x.t.bal) }))));
        texts.push("Balances due soon:\n" + due.map((x) => `${x.o.date < day ? "Overdue · " : ""}${prettyDay(x.o.date)} · ${x.o.customer} #${x.o.no}: ${money(x.t.bal)}`).join("\n"));
      }
    }
    if (st.report && monday) {
      const week = live.filter((o) => o.date >= day && o.date <= plus(6)).sort((a, b) => (a.date + (a.time || "")).localeCompare(b.date + (b.time || "")));
      parts.push(dcbH2("Your Week Ahead") + dcbP(`${week.length} order${week.length === 1 ? "" : "s"}`, "mut") + (week.length ? dcbLines(week.map((o) =>
        ({ main: `<b>${esc(o.customer)}</b> (#${esc(o.no)})<br>${esc(new Date(o.date + "T12:00").toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" }))}${o.time ? " · " + esc(t12(o.time)) : ""}`,
          sub: esc((o.items || []).map((i: any) => i.notes || i.typeName || "Item").join(", ").slice(0, 160)) }))) : dcbP("Nothing booked this week.", "mut")));
      texts.push(`Your week ahead (${week.length}):\n` + week.map((o) => `${prettyDay(o.date)}${o.time ? " · " + t12(o.time) : ""} · ${o.customer} #${o.no}`).join("\n"));
    }
    const main = parts.length > 0;
    const yr = yearlyDue(d, day).filter(nudgeDays);
    if (yr.length) {
      parts.push(dcbH2("Remind Me Next Year") + dcbLines(yr.map((x) =>
        ({ main: `<b>${esc(x.who)}</b>`, sub: `${esc(x.occasion)} on ${esc(prettyDate(x.next))}${x.ageTxt ? " · " + esc(x.ageTxt) : ""}` }))) +
        dcbP("Open Orders and tap Send A Note on Today.", "mut"));
      texts.push("Remind me next year:\n" + yr.map((x) => `${x.who} · ${x.occasion} on ${prettyDate(x.next)}${x.ageTxt ? " · " + x.ageTxt : ""}`).join("\n"));
    }
    if (!parts.length) continue;
    const claim = await admin.from("shop_digest_log").insert({ business_id: row.business_id, kind: "digest", day });
    if (claim.error) continue; // already sent today
    const who = await recipient(row.business_id);
    if (!who?.to) continue;
    const ok = await send(who.to, !main ? "Remind me next year" : monday && st.report ? "Your week ahead" : "Balances due soon",
      shell(st.biz || who.biz.name || "Your orders", parts.join(""), ["Open Orders", SITE + "/shop.html#today"]),
      texts.join("\n\n") + `\n\nOpen Orders: ${SITE}/shop.html#today`, `digest/${row.business_id}/${day}`);
    if (ok) sent++;
  }
  return sent;
}

Deno.serve(async (req) => {
  const origin = req.headers.get("Origin");
  const headers: Record<string, string> = { "Content-Type": "application/json", "Cache-Control": "no-store", Vary: "Origin" };
  if (okOrigin(origin)) {
    headers["Access-Control-Allow-Origin"] = origin!;
    headers["Access-Control-Allow-Headers"] = "authorization, apikey, content-type, x-client-info";
    headers["Access-Control-Allow-Methods"] = "POST, OPTIONS";
  }
  const respond = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers });
  if (origin && !okOrigin(origin)) return respond(403, { ok: false });
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers });
  if (req.method !== "POST") return respond(405, { ok: false });
  if (!Deno.env.get("RESEND_API_KEY")) return respond(200, { ok: false });
  let p: any;
  try { const raw = await req.text(); if (raw.length > 2000) return respond(400, { ok: false }); p = JSON.parse(raw); } catch { return respond(400, { ok: false }); }

  try {
    if (p?.kind === "digest") {
      const given = req.headers.get("x-cron-secret") || "";
      const chk = given.length >= 32 ? await admin.rpc("shop_check_cron_secret", { p_secret: given }) : { data: false };
      if (chk.data !== true) return respond(401, { ok: false });
      return respond(200, { ok: true, sent: await digest() });
    }
    if (p?.kind === "sign-code" && UUID.test(p.token || "")) { const r: any = await signCode(p.token, String(p.email || "").slice(0, 120)); return respond(r.error ? 400 : 200, r); }
    if (p?.kind === "confirm-view" && UUID.test(p.token || "")) { const view = await confirmView(p.token); return respond(view ? 200 : 404, view || { error: "This link isn't active anymore." }); }
    if (p?.kind === "confirm-answer" && UUID.test(p.token || "")) { const r: any = await confirmAnswer(p); return respond(r.error ? (r.error === "stale" ? 409 : 400) : 200, r); }
    if (p?.kind === "quote" && UUID.test(p.token || "")) {
      const c = await admin.rpc("shop_claim_quote_notice", { p_token: p.token });
      const n: any = c.data;
      if (!n) return respond(200, { ok: true });
      const who = await recipient(n.business_id);
      if (!who) return respond(200, { ok: true });
      if (n.status === "approved") {
        mailFromCustomers(who.data);
        const o = (who.data?.orders || []).find((x: any) => x.id === n.order_ref);
        if (o?.email && !skipped(who.data, o, "autoinv")) {
          const links = await linksFor(n.business_id);
          await autoSend(n.business_id, who.data, o.id, "autoinv", o.email, vars(o, who.data, links[o.id] || ""), who.to, null, o).catch(() => false);
        }
      }
      if (!who.to || who.settings.alerts === false) return respond(200, { ok: true });
      const what = n.status === "approved" ? "approved" : n.status === "declined" ? "declined" : "sent you a message about";
      const label = `${n.kind === "invoice" ? "invoice" : "quote"} #${n.no}`;
      const subject = `${n.name} ${what} ${label}`;
      const inner = dcbLead(`<b>${esc(n.name)}</b> ${what} ${esc(label)}${n.total ? ` (${esc(n.total)})` : ""}.`) + (n.message ? dcbQuote(esc(n.message)) : "");
      await send(who.to, subject, shell(subject, inner, ["Open the Order", SITE + "/shop.html#orders"]),
        `${n.name} ${what} ${label}.${n.message ? `\n\n"${n.message}"` : ""}\n\nOpen Orders: ${SITE}/shop.html#orders`, `quote/${p.token}/${Date.now() / 60000 | 0}`);
      return respond(200, { ok: true });
    }
    if (p?.kind === "paid-claim" && UUID.test(p.token || "")) {
      const c = await admin.rpc("shop_claim_pay_notice", { p_token: p.token });
      const n: any = c.data;
      if (!n) return respond(200, { ok: true });
      const who = await recipient(n.business_id);
      if (!who?.to || who.settings.alerts === false) return respond(200, { ok: true });
      const name = String(n.customer || "Your customer"), amount = money(n.amount / 100);
      const subject = `${name} says they sent ${amount} by ${n.method}`;
      await send(who.to, subject, shell(subject, dcbLead(`<b>${esc(name)}</b> tapped "I Sent My Payment" on order #${esc(n.no || "")}: <b>${esc(amount)}</b> by ${esc(n.method)}.`) + dcbP(`Please check your ${esc(n.method)}. Nothing is marked paid until you record the payment.`, "mut"), ["Open the Order", SITE + "/shop.html#orders"]),
        `${subject} (order #${n.no || ""}). Please check your ${n.method}. Nothing is marked paid until you record the payment.\n\nOpen Orders: ${SITE}/shop.html#orders`, `paid-claim/${p.token}/${Date.now() / 60000 | 0}`);
      return respond(200, { ok: true });
    }
    if (p?.kind === "design" && UUID.test(p.token || "")) {
      const c = await admin.rpc("shop_claim_design_notice", { p_token: p.token });
      const n: any = c.data;
      if (!n) return respond(200, { ok: true });
      let to = "", alertsOff = false;
      if (n.business_id) { const who = await recipient(n.business_id); to = who?.to || ""; alertsOff = who?.settings.alerts === false; }
      if (!to) { const u = await admin.auth.admin.getUserById(n.owner_id); to = u.data.user?.email || ""; }
      if (!to || alertsOff) return respond(200, { ok: true });
      const subject = n.status === "approved" ? `${n.who} approved your design “${n.name}”` : `${n.who} asked for changes to “${n.name}”`;
      const inner = n.message ? dcbQuote(esc(n.message)) : dcbLead(n.status === "approved" ? "Your design is approved, so you can get started." : "Open the design to see it.");
      await send(to, subject, shell(subject, inner, ["Open the Studio", SITE + "/studio.html"]),
        `${subject}.${n.message ? `\n\n"${n.message}"` : ""}\n\nOpen the Studio: ${SITE}/studio.html`, `design/${p.token}/${Date.now() / 60000 | 0}`);
      return respond(200, { ok: true });
    }
    if (p?.kind === "paid" && UUID.test(p.id || "")) {
      // A customer just paid online: send them the artist's payment thank-you (if the artist uses it), once per payment.
      const r = await admin.from("shop_online_payments").select("id,business_id,order_ref,what,amount_cents,tip_cents,payer_email,created_at").eq("id", p.id).maybeSingle();
      const pay: any = r.data;
      // A rental deposit is money held, not money toward the cake, so it never gets the order's payment thank-you.
      if (!pay || pay.what === "rental" || pay.what === "tasting" || Date.parse(pay.created_at) < Date.now() - 15 * 60e3) return respond(200, { ok: true });
      const who = await recipient(pay.business_id);
      if (!who) return respond(200, { ok: true });
      const o = (who.data?.orders || []).find((x: any) => x.id === pay.order_ref);
      if (!o || skipped(who.data, o, "paythanks")) return respond(200, { ok: true });
      const to = EMAIL.test(o.email || "") ? o.email : (EMAIL.test(pay.payer_email || "") ? pay.payer_email : "");
      if (!to) return respond(200, { ok: true });
      // The order in the saved copy may not have this payment yet, so count it in.
      const oo = { ...o, payments: [...(o.payments || []).filter((x: any) => x.id !== "stripe:" + pay.id), { id: "stripe:" + pay.id, amount: pay.amount_cents / 100 }] };
      const links = await linksFor(pay.business_id);
      await autoSend(pay.business_id, who.data, "pay:" + pay.id, "paythanks", to, vars(oo, who.data, links[o.id] || ""), who.to, null, oo).catch(() => false);
      return respond(200, { ok: true });
    }
    if (p?.kind === "review" && /^[a-z0-9-]{2,60}$/.test(p.slug || "")) {
      const c = await admin.rpc("shop_claim_review_notice", { p_slug: p.slug });
      const n: any = c.data;
      if (!n) return respond(200, { ok: true });
      const who = await recipient(n.business_id);
      if (!who || !who.to || who.settings.alerts === false) return respond(200, { ok: true });
      const stars = "★".repeat(n.rating) + "☆".repeat(5 - n.rating);
      const subject = `${n.name} left you a ${n.rating}-star review`;
      const inner = `<p class="vi" style="margin:0 0 12px;font-size:30px;line-height:1;letter-spacing:4px;color:${VIO}">${stars}</p>` + dcbP(`<b>${esc(n.name)}</b>${n.cake ? ` · ${esc(n.cake)}` : ""}`) +
        (n.body ? dcbQuote(esc(n.body)) : "") + dcbP("Tap Show in Reviews to put it on your gallery page, order form and quotes.", "mut", "margin-bottom:20px");
      await send(who.to, subject, shell(`${n.name} left you ${n.rating} star${n.rating === 1 ? "" : "s"}`, inner, ["See Your Reviews", SITE + "/shop.html#portfolio"]),
        `${subject}\n\n${stars}\n${n.body || ""}\n\nSee your reviews: ${SITE}/shop.html#portfolio`, `review/${p.slug}/${Date.now() / 60000 | 0}`);
      return respond(200, { ok: true });
    }
    if (p?.kind === "reply" && UUID.test(p.id || "")) {
      const c = await admin.rpc("shop_claim_reply_notice", { p_id: p.id });
      const n: any = c.data;
      if (!n) return respond(200, { ok: true });
      const who = await recipient(n.business_id);
      if (!who || !who.to || who.settings.alerts === false) return respond(200, { ok: true });
      const subject = `${n.name} replied about their cake request`;
      const inner = dcbLead(`<b>${esc(n.name)}</b> sent you a message:`) + dcbQuote(esc(n.body));
      await send(who.to, subject, shell(subject, inner, ["Reply in Requests", SITE + "/shop.html#requests"]),
        `${n.name} sent you a message:\n\n"${n.body}"\n\nReply in Requests: ${SITE}/shop.html#requests`, `reply/${p.id}`);
      return respond(200, { ok: true });
    }
    if (p?.kind === "request" && UUID.test(p.id || "")) {
      const c = await admin.rpc("shop_claim_request_notice", { p_id: p.id });
      const n: any = c.data;
      if (!n) return respond(200, { ok: true });
      const who = await recipient(n.business_id);
      if (!who) return respond(200, { ok: true });
      const lc = (x: unknown) => String(x || "").trim().toLowerCase();
      const bl = (Array.isArray(who.data?.customers) ? who.data.customers : []).find((c: any) => c && c.blacklisted &&
        ((n.email && lc(c.email) === lc(n.email)) || (n.name && lc([c.first, c.last].filter(Boolean).join(" ") || c.name) === lc(n.name))));
      if (n.email && !bl) await autoSend(n.business_id, who.data, "request:" + p.id, "ack", n.email,
        vars({ customer: n.name, date: n.event_date || "", no: "" }, who.data, ""), who.to).catch(() => false);
      if (!who.to || who.settings.alerts === false) return respond(200, { ok: true });
      const rows: [string, string][] = [["From", `${n.name} · ${n.email}${n.phone ? " · " + n.phone : ""}`]];
      if (n.event_date) rows.push(["Date", new Date(n.event_date + "T12:00").toLocaleDateString("en-US", { month: "numeric", day: "numeric", year: "numeric" }) + (n.event ? " · " + n.event : "")]);
      if (n.servings) rows.push(["Servings", String(n.servings)]);
      // Tier answers are grouped by tier, top tier first. New forms count from the top ("Tier 1 (top): Lemon · Tier 2 (bottom): Vanilla"); older requests count from the bottom ("Tier 1 (bottom): Vanilla · Tier 2 (top): Lemon").
      const tiers = new Map<string, string[]>();
      const TR = /^(All \d+ tiers|Tier (\d+)(?: \((?:bottom|top)\))?): (.+)$/i;
      for (const a of (n.answers || []).slice(0, 20)) {
        const parts = String(a.a ?? "").split(" · ").map((x) => x.match(TR));
        if (parts.length && parts.every(Boolean)) {
          for (const m of parts as RegExpMatchArray[]) { const k = m[1].replace(/\b\w/g, (c) => c.toUpperCase()); tiers.set(k, [...(tiers.get(k) || []), `${a.q}: ${m[3]}`]); }
        } else rows.push([a.q, /^\d\d:\d\d$/.test(String(a.a)) ? t12(String(a.a)) : a.a]);
      }
      const topNo = [...tiers.keys()].some((k) => /^Tier 1 \(Top\)$/i.test(k));
      const tn = (k: string) => /^all/i.test(k) ? (topNo ? -1 : 999) : +((k.match(/\d+/) || [0])[0]);
      for (const k of [...tiers.keys()].sort((x, y) => topNo ? tn(x) - tn(y) : tn(y) - tn(x))) rows.push([k, tiers.get(k)!.join(" · ")]);
      if (n.photos) rows.push(["Photos", `${n.photos} attached`]);
      const warn = bl ? dcbWarn(`<b>This customer is on your blacklist.</b> Not allowed to order${bl.blReason ? ": " + esc(bl.blReason) : "."}`) : "";
      const see: [string, string] = ["See the Request", SITE + "/shop.html#requests"];
      const html = dcbMail({ pre: `${n.name}: ${rows.slice(1, 4).map((x) => x[1]).join(", ")}`, title: `New Cake Request From ${n.name}`, body: warn + (n.details ? dcbQuote(esc(n.details)) : ""), button: see,
        after: dcbGap(22) + dcbRows(rows.map(([k, v]) => [k, k === "From" ? esc(v).replace(/ · /g, "<br>") : esc(v)] as [string, string])), help: false, foot: ALERT_FOOT });
      const title = bl ? `Blacklisted customer: new cake request from ${n.name}` : `New cake request from ${n.name}`;
      await send(who.to, title, html,
        (bl ? `BLACKLISTED CUSTOMER${bl.blReason ? " (" + bl.blReason + ")" : ""}\n\n` : "") + rows.map(([k, v]) => `${k}: ${v}`).join("\n") + `\n\n${n.details || ""}\n\nSee it: ${SITE}/shop.html#requests`, `request/${p.id}`, n.email || "");
      return respond(200, { ok: true });
    }
    if (p?.kind === "ccomment" && UUID.test(p.id || "")) {
      const c = await admin.rpc("community_claim_comment", { p_id: p.id });
      const n: any = c.data;
      if (!n || !n.to_user) return respond(200, { ok: true });
      const bz = await admin.from("shop_businesses").select("id").eq("owner_id", n.to_user).maybeSingle();
      let to = "";
      if (bz.data) { const who = await recipient(bz.data.id); if (who?.settings?.communityMail === false) return respond(200, { ok: true }); to = who?.to || ""; }
      if (!to) { const u = await admin.auth.admin.getUserById(n.to_user); to = u.data.user?.email || ""; }
      if (!to) return respond(200, { ok: true });
      const subject = `${n.commenter} commented on “${String(n.title).slice(0, 60)}”`;
      const link = `${SITE}/community.html#p=${n.post_id}`;
      const inner = dcbLead(`<b>${esc(n.commenter)}</b> commented on your community post:`) + dcbQuote(esc(n.body));
      await send(to, subject, shell(subject, inner, ["Reply in the Community", link]), `${n.commenter} commented on your community post:\n\n"${n.body}"\n\nReply: ${link}`, `ccomment/${p.id}`);
      return respond(200, { ok: true });
    }
    if (p?.kind === "community") {
      const c = await admin.rpc("community_claim_notices");
      const n: any = c.data;
      if (!n || (!(n.pending || []).length && !(n.reports || []).length)) return respond(200, { ok: true });
      const pend = (n.pending || []).slice(0, 10), reps = (n.reports || []).slice(0, 10);
      const subject = reps.length ? `Community: ${reps.length} new report${reps.length > 1 ? "s" : ""}` : `Community: ${pend.length} post${pend.length > 1 ? "s" : ""} waiting for approval`;
      const inner = (reps.length ? dcbH2("Reported") + dcbLines(reps.map((r: any) => ({ main: `<b>${esc(r.title || "A comment")}</b>`, sub: esc([r.comment ? `“${r.comment}”` : "", r.reason ? "Reason: " + r.reason : "", "Reported by " + r.reporter].filter(Boolean).join(" · ")) }))) : "") +
        (pend.length ? dcbH2("First Posts From New Members") + dcbLines(pend.map((r: any) => ({ main: `<b>${esc(r.title || (r.kind === "photo" ? "Photo post" : "Post"))}</b>`, sub: esc(r.author + (r.body ? " · " + r.body : "")) }))) : "");
      await send("support@dreamcakebuilder.com", subject, shell(subject, inner, ["Open the Community", SITE + "/community.html#review"], ""),
        `${subject}\n\nOpen the community: ${SITE}/community.html#review`, `community/${Date.now() / 60000 | 0}`);
      return respond(200, { ok: true });
    }
    return respond(400, { ok: false });
  } catch (_e) {
    return respond(200, { ok: false });
  }
});
