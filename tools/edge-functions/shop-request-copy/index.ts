// Emails the customer a copy of the cake request they just sent from an order form.
//  POST {id}  (the request id returned by shop_submit_request)
// Sent once per request, only while the request is fresh (15 minutes), and only when the artist
// hasn't switched on their own "request received" email (that one already goes out) and hasn't
// turned the copy off in Order Form settings. Ends with the artist's email footer, if they set one.
import { createClient } from "npm:@supabase/supabase-js@2.118.0";
import { kit, lookOf } from "../_shared/look.ts";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "content-type", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const respond = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { ...CORS, "Content-Type": "application/json" } });
const esc = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
// The artist's rich-text email footer as plain lines: one line per line, no blank gaps.
const plain = (v: unknown) => String(v || "").replace(/<br\s*\/?>/gi, "\n").replace(/<\/?(div|p)[^>]*>/gi, "\n").replace(/<\/li>/gi, "\n").replace(/<li[^>]*>/gi, "• ").replace(/<[^>]+>/g, "")
  .replace(/&nbsp;/g, " ").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&").replace(/[ \t]+\n/g, "\n").replace(/\n{2,}/g, "\n").trim();
const t12 = (t: string) => { const [h, m] = t.split(":").map(Number); return `${(h % 12) || 12}:${String(m || 0).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`; };

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: CORS });
  if (req.method !== "POST") return respond(405, { ok: false });
  try {
    const p = await req.json().catch(() => null);
    if (!p || !UUID.test(p.id || "")) return respond(400, { ok: false });
    const r = await admin.from("shop_requests").select("id,business_id,name,email,event_date,event_type_id,servings,details,image_paths,answers,created_at").eq("id", p.id).maybeSingle();
    const q: any = r.data;
    if (!q || !EMAIL.test(q.email || "") || Date.now() - new Date(q.created_at).getTime() > 15 * 60000) return respond(200, { ok: true });
    const b = await admin.from("shop_businesses").select("id,name,email,public_info").eq("id", q.business_id).maybeSingle();
    if (!b.data) return respond(200, { ok: true });
    const snap = await admin.from("shop_snapshots").select("data").eq("business_id", q.business_id).maybeSingle();
    const d: any = snap.data?.data || {}, st: any = d.settings || {};
    if (d.reqForm && d.reqForm.copy === false) return respond(200, { ok: true });
    const ack = (d.tpls || []).find((t: any) => t && t.id === "ack");
    if (st.autoSend && ack && ack.on !== false) return respond(200, { ok: true }); // the artist's own email goes out instead
    // Blacklisted customers get nothing.
    const lc = (x: unknown) => String(x || "").trim().toLowerCase();
    if ((Array.isArray(d.customers) ? d.customers : []).some((c: any) => c && c.blacklisted && ((c.email && lc(c.email) === lc(q.email)) || lc([c.first, c.last].filter(Boolean).join(" ") || c.name) === lc(q.name)))) return respond(200, { ok: true });
    const claim = await admin.from("shop_auto_sent").insert({ business_id: q.business_id, order_ref: "request:" + q.id, template: "copy", to_email: String(q.email).toLowerCase() });
    if (claim.error) return respond(200, { ok: true });

    const biz = String(st.biz || b.data.name || "Your cake artist").replace(/[<>"\\,;:\r\n]/g, "").trim().slice(0, 60) || "Your cake artist";
    const qs: any[] = Array.isArray(b.data.public_info?.questions) ? b.data.public_info.questions : [];
    let ev = "";
    if (q.event_type_id) { const e = await admin.from("shop_event_types").select("name").eq("id", q.event_type_id).maybeSingle(); ev = e.data?.name || ""; }
    const rows: [string, string][] = [];
    if (q.event_date) rows.push(["Date", new Date(q.event_date + "T12:00").toLocaleDateString("en-US", { month: "numeric", day: "numeric", year: "numeric" })]);
    if (ev) rows.push(["Occasion", ev]);
    if (q.servings) rows.push(["Servings", String(q.servings)]);
    for (const a of (Array.isArray(q.answers) ? q.answers : []).slice(0, 24)) {
      if (!a || !a.a) continue;
      const label = String(a.q || (qs.find((x) => x && x.id === a.id)?.q) || "");
      if (!label) continue;
      rows.push([label, /^\d\d:\d\d$/.test(String(a.a)) ? t12(String(a.a)) : String(a.a)]);
    }
    const pics = Array.isArray(q.image_paths) ? q.image_paths.length : 0;
    if (pics) rows.push(["Photos", `${pics} attached`]);
    const details = q.details && q.details !== "(No details given)" ? String(q.details).slice(0, 3000) : "";
    const foot = st.emailFooter ? plain(st.emailFooter).slice(0, 1000) : "";
    const first = String(q.name || "").trim().split(/\s+/)[0] || "there";
    const intro = `Thanks for your cake request! ${biz} will reply with any questions or a quote. This isn't a booking until your quote is accepted.`;
    const text = `Hi ${first},\n\n${intro}\n\nHere's a copy of what you sent:\n${rows.map(([k, v]) => `${k}: ${v}`).join("\n")}${details ? "\n\n" + details : ""}\n\nJust reply to this email if you need to change anything.${foot ? "\n\n──────────\n" + foot : ""}`;
    const look = await lookOf(admin, q.business_id, st), k = kit(look);
    const pro = (await admin.rpc("shop_has_business", { p_business: b.data.id })).data === true;
    const html = k.page(biz, k.h("Your Cake Request") + k.p(`Hi ${esc(first)},`) + k.p(esc(intro)) + rows.map(([l, v]) => k.row(l, v)).join("") +
      (details ? `<div class="e-rule" style="border-top:1px solid ${k.line};padding:10px 0;white-space:pre-wrap">${esc(details)}</div>` : "") +
      `<div class="e-rule" style="border-top:1px solid ${k.line};padding:16px 0 0">${k.p("Just reply to this email if you need to change anything.")}</div>` +
      (foot ? `<div class="e-rule" style="border-top:1px solid ${k.line};padding:14px 0;white-space:pre-wrap">${esc(foot)}</div>` : ""), pro ? "" : 'Sent with 🎂 <a class="e-ft" href="https://www.dreamcakebuilder.com" style="color:inherit">Dream Cake Builder</a>', intro);
    const replyTo = EMAIL.test(st.email || "") ? st.email : (EMAIL.test(b.data.email || "") ? b.data.email : "");
    const mail: Record<string, unknown> = { from: `${biz} <hello@dreamcakebuilder.com>`, to: [q.email], subject: `Your cake request to ${biz}`, text, html, tags: [{ name: "kind", value: "copy" }] };
    if (replyTo) mail.reply_to = replyTo;
    if (look.logo) mail.attachments = [look.logo];
    const s = await fetch("https://api.resend.com/emails", {
      method: "POST", signal: AbortSignal.timeout(20000),
      headers: { Authorization: "Bearer " + Deno.env.get("RESEND_API_KEY"), "Content-Type": "application/json", "Idempotency-Key": `copy/${q.business_id}/${q.id}` },
      body: JSON.stringify(mail),
    });
    if (!s.ok) { await admin.from("shop_auto_sent").delete().match({ business_id: q.business_id, order_ref: "request:" + q.id, template: "copy" }); return respond(200, { ok: false }); }
    await admin.from("shop_email_log").insert({ business_id: q.business_id, template_key: "copy", to_email: String(q.email).toLowerCase(), subject: `Your cake request to ${biz}`, status: "sent" });
    return respond(200, { ok: true });
  } catch (_e) {
    return respond(200, { ok: false });
  }
});
