// Emails a cake artist when something happens that they should know about:
//  - POST {kind:"quote", token}   a customer approved, declined or messaged on a quote link
//  - POST {kind:"request", id}    a new cake request came in from the order form
//  - POST {kind:"reply", id}      a customer replied in a request conversation
//  - POST {kind:"paid", id}       a customer paid online (from shop-pay): their payment thank-you email
//  - POST {kind:"review", slug}   a customer left a review (newest unannounced one, within 15 minutes)
//  - POST {kind:"ccomment", id}   someone commented on an artist's community post (emails the post's author)
//  - POST {kind:"community"}      new community reports or first posts waiting for approval (to the site team)
//  - POST {kind:"digest"}         daily run (scheduled): payment heads-up, Monday's week ahead,
//                                 and automatic customer emails the artist switched on
// Quote and request alerts can be triggered by anyone, but each answer/request is only
// emailed once and only while it is fresh, so the endpoint can't be used to spam.
// Automatic customer emails respect each customer's Send/Skip choices and carry the artist's logo.
import { createClient } from "npm:@supabase/supabase-js@2.118.0";

const SITE = "https://www.dreamcakebuilder.com";
const okOrigin = (o: string | null) =>
  !!o && (o === SITE || o === "https://www.dreamcakebuilder.com" || /^https:\/\/[a-z0-9-]+(\.[a-z0-9-]+)?\.pages\.dev$/.test(o));
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const EMAIL = /^[^@\s<>",;]+@[^@\s<>",;]+\.[^@\s<>",;]+$/;
const LOGO = /^data:image\/(png|jpeg);base64,([A-Za-z0-9+/=]+)$/;
const plain = (v: unknown) => String(v || "").replace(/<br\s*\/?>/gi, "\n").replace(/<\/(div|p|li)>/gi, "\n").replace(/<li>/gi, "• ").replace(/<[^>]+>/g, "")
  .replace(/&nbsp;/g, " ").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&").replace(/\n{3,}/g, "\n\n").trim();
// Keep the light pink look when a phone is in dark mode (Apple Mail and most apps honor this).
const LIGHT = `<head><meta name="color-scheme" content="light only"><meta name="supported-color-schemes" content="light only"><style>:root{color-scheme:light only;supported-color-schemes:light only}</style></head>`;
const esc = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));

const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
  auth: { persistSession: false, autoRefreshToken: false },
});

function shell(title: string, inner: string, button?: [string, string]) {
  return `<!doctype html><html>${LIGHT}<body style="margin:0;background:#fff4ed;padding:24px 12px;font-family:Inter,Arial,sans-serif;color:#4b103d">
<div style="max-width:560px;margin:0 auto;background:#fffaf5;border:1px solid #eed3e3;border-radius:16px;padding:22px;font-size:15px;line-height:1.55">
<div style="font-family:Georgia,serif;font-size:20px;font-weight:600;color:#c12c7e;margin-bottom:10px">${esc(title)}</div>${inner}
${button ? `<p style="margin:18px 0 0"><a href="${button[1]}" style="background:#c12c7e;color:#fff;text-decoration:none;padding:10px 16px;border-radius:10px;font-weight:600;display:inline-block">${esc(button[0])}</a></p>` : ""}
</div><p style="text-align:center;font-size:11px;color:#79536e;margin:14px 0 0">Dream Cake Builder · Turn these emails off in Orders → Preferences → Notifications</p></body></html>`;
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

async function send(to: string, subject: string, html: string, text: string, key: string) {
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST", signal: AbortSignal.timeout(10000),
    headers: { Authorization: "Bearer " + Deno.env.get("RESEND_API_KEY"), "Content-Type": "application/json", "Idempotency-Key": key },
    body: JSON.stringify({ from: "Dream Cake Builder <hello@dreamcakebuilder.com>", to: [to], subject, html, text, tags: [{ name: "kind", value: "alert" }] }),
  });
  return r.ok;
}

const money = (n: number) => "$" + (Math.round(n * 100) / 100).toFixed(2);
function withTax(o: any, taxes: any[]) {
  let total = o.handoff === "Delivered" ? (+o.fee || 0) : 0;
  for (const it of o.items || []) {
    const sub = (+it.price || 0) * (+it.qty || 1);
    const rate = +(taxes.find((x) => x.id === it.tax)?.rate || 0);
    total += sub + sub * rate / 100;
  }
  const paid = (o.payments || []).reduce((a: number, p: any) => a + (+p.amount || 0), 0);
  return { total, paid, bal: total - paid };
}

// ---------- Automatic emails to customers (only when the artist switches them on)
function fmtDate(iso: string) { return iso ? new Date(iso + "T12:00").toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" }) : "your event date"; }
function t12(t: string) { if (!t) return "the agreed time"; const [h, m] = t.split(":").map(Number); return `${(h % 12) || 12}:${String(m || 0).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`; }
function addDaysIso(iso: string, n: number) { const d = new Date(iso + "T12:00"); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); }
function vars(o: any, d: any, link: string) {
  const st = d.settings || {}, t = withTax(o, d.taxes || []);
  const pct = st.payFull ? 100 : (+st.fullUnder > 0 && t.total < +st.fullUnder) ? 100 : (+st.depositPct || 0);
  const dep = o.deposit != null && o.deposit !== "" ? +o.deposit : Math.round(t.total * pct) / 100;
  const issued = o.issued || new Date().toISOString().slice(0, 10);
  const paidUp = t.total > 0 && t.bal <= 0.005;
  const addr = (o.handoff === "Collected" && o.pickupAlt && String(o.pickupAddr || "").trim()) || st.address || "";
  const pickup = !addr ? "" : (!st.pickupPaidOnly || paidUp ? String(addr) : "Address shared once your invoice is paid");
  return {
    CUSTOMER_FIRST_NAME: String(o.customer || "").trim().split(/\s+/)[0] || "there", CUSTOMER_NAME: o.customer || "",
    ORDER_NUMBER: String(o.no || ""), EVENT_DATE: fmtDate(o.date), PICKUP_TIME: t12(o.time), ORDER_TOTAL: money(t.total),
    DEPOSIT_DUE: money(Math.max(0, dep - t.paid)), BALANCE_DUE: money(Math.max(0, t.bal)), AMOUNT_PAID: money(t.paid),
    QUOTE_EXPIRY: fmtDate(addDaysIso(issued, +o.expiryDays || 0)), QUOTE_LINK: link, CANCEL_NOTE: o.cancel?.clientNote || "",
    BUSINESS_NAME: st.biz || "", BUSINESS_PHONE: st.phone || "", BUSINESS_EMAIL: st.email || "", PICKUP_ADDRESS: pickup, DELIVERY_ADDRESS: String(o.address || "").trim(),
    REVIEW_LINK: d._slug ? `${SITE}/review.html?shop=${encodeURIComponent(d._slug)}${o.customer ? "&name=" + encodeURIComponent(String(o.customer).slice(0, 60)) : ""}` : "",
  } as Record<string, string>;
}
function fillTpl(str: string, v: Record<string, string>) {
  return String(str || "").split("\n").filter((line) => !(/\{\{QUOTE_LINK\}\}/.test(line) && !v.QUOTE_LINK) && !(/\{\{REVIEW_LINK\}\}/.test(line) && !v.REVIEW_LINK)
      && !(/\{\{PICKUP_ADDRESS\}\}/.test(line) && !v.PICKUP_ADDRESS) && !(/\{\{DELIVERY_ADDRESS\}\}/.test(line) && !v.DELIVERY_ADDRESS) && !(/^\s*balance due[^:]*:\s*\{\{BALANCE_DUE\}\}\s*$/i.test(line) && v.BALANCE_DUE === "$0.00"))
    .join("\n").replace(/\{\{([A-Z_]+)\}\}/g, (_m, k) => (k in v ? v[k] : "")).replace(/\n{3,}/g, "\n\n").trim();
}
function customerHtml(text: string, biz: string, accent: string, logo: boolean) {
  const body = esc(text).replace(/(https:\/\/[^\s<]+)/g, `<a href="$1" style="color:${accent}">$1</a>`)
    .split(/\n{2,}/).map((p) => `<p style="margin:0 0 14px">${p.replace(/\n/g, "<br>")}</p>`).join("");
  const head = logo
    ? `<div style="text-align:center;margin:0 0 16px"><img src="cid:logo" alt="${esc(biz)}" style="max-height:72px;max-width:220px;height:auto;width:auto;display:inline-block;border:0"></div>`
    : `<div style="font-family:Georgia,serif;font-size:20px;font-weight:600;color:${accent};margin-bottom:14px">${esc(biz)}</div>`;
  return `<!doctype html><html>${LIGHT}<body style="margin:0;background:#fff4ed;padding:24px 12px;font-family:Inter,Arial,sans-serif;color:#4b103d">
<div style="max-width:560px;margin:0 auto;background:#fffaf5;border:1px solid #eed3e3;border-radius:16px;padding:24px 22px;font-size:15px;line-height:1.55">
${head}${body}</div>
<p style="text-align:center;font-size:11px;color:#79536e;margin:14px 0 0">Sent with Dream Cake Builder</p></body></html>`;
}
// The customer's own Send/Skip choice for an automatic email (set on their profile in Orders).
function skipped(d: any, o: any, tplId: string) {
  const c = (Array.isArray(d.customers) ? d.customers : []).find((x: any) => x && o && x.id === o.customerId);
  return !!(c && c.emailSkip && c.emailSkip[tplId]);
}
async function autoSend(businessId: string, d: any, ref: string, tplId: string, to: string, v: Record<string, string>, replyTo: string) {
  const st = d.settings || {};
  if (!st.autoSend || !EMAIL.test(to || "")) return false;
  const tpl = (d.tpls || []).find((t: any) => t.id === tplId);
  if (!tpl || tpl.on === false) return false;
  const claim = await admin.from("shop_auto_sent").insert({ business_id: businessId, order_ref: ref, template: tplId, to_email: to.toLowerCase() });
  if (claim.error) return false; // already sent once
  const name = String(st.biz || "Your cake artist").replace(/[<>"\\,;:\r\n]/g, "").trim().slice(0, 60) || "Your cake artist";
  const subject = fillTpl(tpl.subject, v).replace(/[\r\n]+/g, " ").slice(0, 200);
  const text = fillTpl(tpl.body, v) + (st.emailFooter ? "\n\n" + plain(st.emailFooter) : "");
  const accent = /^#[0-9a-fA-F]{6}$/.test(st.doc?.accent || "") ? st.doc.accent : "#c12c7e";
  const lm = st.emailLogo !== false && typeof st.doc?.logo === "string" && st.doc.logo.length < 400000 ? st.doc.logo.match(LOGO) : null;
  const mail: Record<string, unknown> = { from: `${name} <hello@dreamcakebuilder.com>`, to: [to], subject, text, html: customerHtml(text, name, accent, !!lm), tags: [{ name: "kind", value: "auto" }] };
  if (lm) mail.attachments = [{ filename: lm[1] === "png" ? "logo.png" : "logo.jpg", content: lm[2], content_type: "image/" + lm[1], content_id: "logo" }];
  if (EMAIL.test(replyTo || "")) { mail.reply_to = replyTo; if (st.copyMe) mail.bcc = [replyTo]; }
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST", signal: AbortSignal.timeout(10000),
    headers: { Authorization: "Bearer " + Deno.env.get("RESEND_API_KEY"), "Content-Type": "application/json", "Idempotency-Key": `auto/${businessId}/${ref}/${tplId}` },
    body: JSON.stringify(mail),
  });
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
async function autoForBusiness(businessId: string, d: any, day: string, replyTo: string) {
  const st = d.settings || {};
  if (!st.autoSend) return 0;
  const orders: any[] = Array.isArray(d.orders) ? d.orders : [];
  const links = await linksFor(businessId);
  if (!d._slug) { const sb = await admin.from("shop_businesses").select("slug").eq("id", businessId).maybeSingle(); d._slug = sb.data?.slug || ""; }
  const remindOn = addDaysIso(day, +st.remindDays || 3), payOn = addDaysIso(day, 3), yest = addDaysIso(day, -1);
  let n = 0;
  for (const o of orders) {
    if (!o?.id || !o.email || o.status === "Cancelled" || o.imported) continue;
    const v = vars(o, d, links[o.id] || "");
    const go = (tpl: string) => skipped(d, o, tpl) ? Promise.resolve(false) : autoSend(businessId, d, o.id, tpl, o.email, v, replyTo);
    if (o.kind === "Order" && o.date) {
      const t = withTax(o, d.taxes || []);
      if (o.date === remindOn && o.status !== "Completed") {
        // Delivery orders get the delivery reminder (if the artist has it); everyone else gets the pickup one.
        const del = o.handoff === "Delivered" && (d.tpls || []).some((x: any) => x.id === "remindDel");
        n += +(await go(del ? "remindDel" : "remind"));
      }
      if (o.date <= payOn && o.date >= day && t.bal > 0.005) n += +(await go("payrem"));
      if (o.date === yest) n += +(await go("followup"));
    }
    const ls = (links as any)._status?.[o.id];
    if (o.kind === "Quote" && o.issued && ls && ls.status === "sent" && ls.sent && !(o.approval && o.approval.status) &&
        addDaysIso(ls.sent, 3) <= day && addDaysIso(ls.sent, 6) >= day && (!o.date || o.date > day) &&
        !(+o.expiryDays > 0 && addDaysIso(o.issued, +o.expiryDays) < day)) n += +(await go("nudge"));
    if (o.kind === "Quote" && o.issued && +o.expiryDays > 0 && !(o.approval && o.approval.status === "approved")) {
      if (addDaysIso(o.issued, +o.expiryDays) === yest) n += +(await go("expired"));
    }
  }
  return n;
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
    if (st.autoSend) {
      try { const who0 = await recipient(row.business_id); sent += await autoForBusiness(row.business_id, d, day, who0?.to || ""); } catch (_e) { /* keep going */ }
    }
    const orders: any[] = Array.isArray(d.orders) ? d.orders : [];
    const live = orders.filter((o) => o.kind === "Order" && !["Cancelled", "Completed"].includes(o.status) && o.date && !o.imported);
    const parts: string[] = [], texts: string[] = [];
    if (st.payRem) {
      const due = live.map((o) => ({ o, t: withTax(o, d.taxes || []) })).filter((x) => x.t.bal > 0.005 && x.o.date <= plus(3))
        .sort((a, b) => a.o.date.localeCompare(b.o.date));
      if (due.length) {
        parts.push(`<p style="margin:0 0 6px"><b>Balances due soon</b></p>` + due.map((x) =>
          `<div style="display:flex;justify-content:space-between;gap:10px;border-top:1px solid #eed3e3;padding:6px 0"><span>${esc(x.o.date < day ? "Overdue · " : "")}${esc(x.o.date)} · ${esc(x.o.customer)} (#${esc(x.o.no)})</span><b>${money(x.t.bal)}</b></div>`).join(""));
        texts.push("Balances due soon:\n" + due.map((x) => `${x.o.date} ${x.o.customer} #${x.o.no}: ${money(x.t.bal)}`).join("\n"));
      }
    }
    if (st.report && monday) {
      const week = live.filter((o) => o.date >= day && o.date <= plus(6)).sort((a, b) => (a.date + (a.time || "")).localeCompare(b.date + (b.time || "")));
      parts.push(`<p style="margin:14px 0 6px"><b>Your week ahead</b> · ${week.length} order${week.length === 1 ? "" : "s"}</p>` + (week.length ? week.map((o) =>
        `<div style="border-top:1px solid #eed3e3;padding:6px 0">${esc(new Date(o.date + "T12:00").toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" }))}${o.time ? " " + esc(o.time) : ""} · <b>${esc(o.customer)}</b> (#${esc(o.no)})<br><span style="color:#79536e;font-size:13px">${esc((o.items || []).map((i: any) => i.notes || i.typeName || "Item").join(", ").slice(0, 160))}</span></div>`).join("") : `<p style="margin:0;color:#79536e">Nothing booked this week.</p>`));
      texts.push(`Your week ahead (${week.length}):\n` + week.map((o) => `${o.date} ${o.time || ""} ${o.customer} #${o.no}`).join("\n"));
    }
    if (!parts.length) continue;
    const claim = await admin.from("shop_digest_log").insert({ business_id: row.business_id, kind: "digest", day });
    if (claim.error) continue; // already sent today
    const who = await recipient(row.business_id);
    if (!who?.to) continue;
    const ok = await send(who.to, monday && st.report ? "Your week ahead" : "Balances due soon",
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
    if (p?.kind === "quote" && UUID.test(p.token || "")) {
      const c = await admin.rpc("shop_claim_quote_notice", { p_token: p.token });
      const n: any = c.data;
      if (!n) return respond(200, { ok: true });
      const who = await recipient(n.business_id);
      if (!who) return respond(200, { ok: true });
      if (n.status === "approved") {
        const o = (who.data?.orders || []).find((x: any) => x.id === n.order_ref);
        if (o?.email && !skipped(who.data, o, "autoinv")) {
          const links = await linksFor(n.business_id);
          await autoSend(n.business_id, who.data, o.id, "autoinv", o.email, vars(o, who.data, links[o.id] || ""), who.to).catch(() => false);
        }
      }
      if (!who.to || who.settings.alerts === false) return respond(200, { ok: true });
      const what = n.status === "approved" ? "approved" : n.status === "declined" ? "declined" : "sent you a message about";
      const label = `${n.kind === "invoice" ? "invoice" : "quote"} #${n.no}`;
      const subject = `${n.name} ${what} ${label}`;
      const inner = `<p style="margin:0 0 10px"><b>${esc(n.name)}</b> ${what} ${esc(label)}${n.total ? ` (${esc(n.total)})` : ""}.</p>${n.message ? `<blockquote style="margin:0;padding:8px 12px;border-left:3px solid #c12c7e;background:#fde3f0;border-radius:8px">${esc(n.message)}</blockquote>` : ""}`;
      await send(who.to, subject, shell(subject, inner, ["Open the order", SITE + "/shop.html#orders"]),
        `${n.name} ${what} ${label}.${n.message ? `\n\n"${n.message}"` : ""}\n\nOpen Orders: ${SITE}/shop.html#orders`, `quote/${p.token}/${Date.now() / 60000 | 0}`);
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
      const inner = `<p style="margin:0 0 10px">${esc(subject)}.</p>${n.message ? `<blockquote style="margin:0;padding:8px 12px;border-left:3px solid #c12c7e;background:#fde3f0;border-radius:8px">${esc(n.message)}</blockquote>` : ""}`;
      await send(to, subject, shell(subject, inner, ["Open the Studio", SITE + "/studio.html"]),
        `${subject}.${n.message ? `\n\n"${n.message}"` : ""}\n\nOpen the Studio: ${SITE}/studio.html`, `design/${p.token}/${Date.now() / 60000 | 0}`);
      return respond(200, { ok: true });
    }
    if (p?.kind === "paid" && UUID.test(p.id || "")) {
      // A customer just paid online: send them the artist's payment thank-you (if the artist uses it), once per payment.
      const r = await admin.from("shop_online_payments").select("id,business_id,order_ref,amount_cents,tip_cents,payer_email,created_at").eq("id", p.id).maybeSingle();
      const pay: any = r.data;
      if (!pay || Date.parse(pay.created_at) < Date.now() - 15 * 60e3) return respond(200, { ok: true });
      const who = await recipient(pay.business_id);
      if (!who) return respond(200, { ok: true });
      const o = (who.data?.orders || []).find((x: any) => x.id === pay.order_ref);
      if (!o || skipped(who.data, o, "paythanks")) return respond(200, { ok: true });
      const to = EMAIL.test(o.email || "") ? o.email : (EMAIL.test(pay.payer_email || "") ? pay.payer_email : "");
      if (!to) return respond(200, { ok: true });
      // The order in the saved copy may not have this payment yet, so count it in.
      const oo = { ...o, payments: [...(o.payments || []).filter((x: any) => x.id !== "stripe:" + pay.id), { id: "stripe:" + pay.id, amount: pay.amount_cents / 100 }] };
      const links = await linksFor(pay.business_id);
      await autoSend(pay.business_id, who.data, "pay:" + pay.id, "paythanks", to, vars(oo, who.data, links[o.id] || ""), who.to).catch(() => false);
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
      const inner = `<p style="margin:0 0 6px;font-size:20px;color:#e0a100;letter-spacing:2px">${stars}</p><p style="margin:0 0 10px"><b>${esc(n.name)}</b>${n.cake ? ` · ${esc(n.cake)}` : ""}</p>${n.body ? `<blockquote style="margin:0;padding:8px 12px;border-left:3px solid #c12c7e;background:#fde3f0;border-radius:8px;white-space:pre-wrap">${esc(n.body)}</blockquote>` : ""}<p style="margin:12px 0 0;color:#79536e;font-size:13px">Tap Show in Reviews to put it on your gallery page, order form and quotes.</p>`;
      await send(who.to, subject, shell(subject, inner, ["See your reviews", SITE + "/shop.html#portfolio"]),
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
      const inner = `<p style="margin:0 0 10px"><b>${esc(n.name)}</b> sent you a message:</p><blockquote style="margin:0;padding:8px 12px;border-left:3px solid #c12c7e;background:#fde3f0;border-radius:8px;white-space:pre-wrap">${esc(n.body)}</blockquote>`;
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
      if (n.event_date) rows.push(["Date", new Date(n.event_date + "T12:00").toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" }) + (n.event ? " · " + n.event : "")]);
      if (n.servings) rows.push(["Servings", String(n.servings)]);
      for (const a of (n.answers || []).slice(0, 14)) rows.push([a.q, /^\d\d:\d\d$/.test(String(a.a)) ? t12(String(a.a)) : a.a]);
      if (n.photos) rows.push(["Photos", `${n.photos} attached`]);
      const inner = rows.map(([k, v]) => `<div style="border-top:1px solid #eed3e3;padding:6px 0"><span style="color:#79536e;font-size:13px">${esc(k)}</span><br>${esc(v)}</div>`).join("") +
        (n.details ? `<p style="white-space:pre-wrap;margin:10px 0 0">${esc(n.details)}</p>` : "");
      const title = bl ? `Blacklisted customer: new cake request from ${n.name}` : `New cake request from ${n.name}`;
      const warn = bl ? `<div style="background:#b3261e;color:#fff;border-radius:10px;padding:10px 12px;margin:0 0 10px"><b>This customer is on your blacklist.</b> Not allowed to order${bl.blReason ? ": " + esc(bl.blReason) : "."}</div>` : "";
      await send(who.to, title, shell(title, warn + inner, ["See the request", SITE + "/shop.html#requests"]),
        (bl ? `BLACKLISTED CUSTOMER${bl.blReason ? " (" + bl.blReason + ")" : ""}\n\n` : "") + rows.map(([k, v]) => `${k}: ${v}`).join("\n") + `\n\n${n.details || ""}\n\nSee it: ${SITE}/shop.html#requests`, `request/${p.id}`);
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
      const inner = `<p style="margin:0 0 10px"><b>${esc(n.commenter)}</b> commented on your community post:</p><blockquote style="margin:0;padding:8px 12px;border-left:3px solid #c12c7e;background:#fde3f0;border-radius:8px;white-space:pre-wrap">${esc(n.body)}</blockquote>`;
      await send(to, subject, shell(subject, inner, ["Reply in the Community", link]), `${n.commenter} commented on your community post:\n\n"${n.body}"\n\nReply: ${link}`, `ccomment/${p.id}`);
      return respond(200, { ok: true });
    }
    if (p?.kind === "community") {
      const c = await admin.rpc("community_claim_notices");
      const n: any = c.data;
      if (!n || (!(n.pending || []).length && !(n.reports || []).length)) return respond(200, { ok: true });
      const pend = (n.pending || []).slice(0, 10), reps = (n.reports || []).slice(0, 10);
      const subject = reps.length ? `Community: ${reps.length} new report${reps.length > 1 ? "s" : ""}` : `Community: ${pend.length} post${pend.length > 1 ? "s" : ""} waiting for approval`;
      const row = (h: string, b: string) => `<div style="border-top:1px solid #eed3e3;padding:8px 0"><b>${h}</b>${b ? `<br><span style="color:#79536e">${b}</span>` : ""}</div>`;
      const inner = (reps.length ? `<p style="margin:0 0 6px"><b>Reported</b></p>` + reps.map((r: any) => row(esc(r.title || "A comment"), esc([r.comment ? `“${r.comment}”` : "", r.reason ? "Reason: " + r.reason : "", "Reported by " + r.reporter].filter(Boolean).join(" · ")))).join("") : "") +
        (pend.length ? `<p style="margin:12px 0 6px"><b>First posts from new members</b></p>` + pend.map((r: any) => row(esc(r.title || (r.kind === "photo" ? "Photo post" : "Post")), esc(r.author + (r.body ? " · " + r.body : "")))).join("") : "");
      await send("support@dreamcakebuilder.com", subject, shell(subject, inner, ["Open the community", SITE + "/community.html#review"]),
        `${subject}\n\nOpen the community: ${SITE}/community.html#review`, `community/${Date.now() / 60000 | 0}`);
      return respond(200, { ok: true });
    }
    return respond(400, { ok: false });
  } catch (_e) {
    return respond(200, { ok: false });
  }
});
