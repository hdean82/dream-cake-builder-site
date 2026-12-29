// Emails the customer their confirmation and call link after booking a phone or video call.
//  POST {id}  from the database trigger shop_bookings_call_mail (x-cron-secret).
// Only when shop_book_link returns a link (a call, not cancelled, and paid if there is a fee). Once per booking.
import { createClient } from "npm:@supabase/supabase-js@2.118.0";
import { kit, lookOf } from "../_shared/look.ts";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const NAME = /^[\p{L}\p{M}'’ -]{1,30}$/u; // anyone can type the name on a booking page, so only a plain name is repeated
const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const out = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
const esc = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));

Deno.serve(async (req) => {
  if (req.method !== "POST") return out(405, { ok: false });
  try {
    const given = req.headers.get("x-cron-secret") || "";
    const chk = given.length >= 32 ? await admin.rpc("shop_check_cron_secret", { p_secret: given }) : { data: false };
    if (chk.data !== true) return out(401, { ok: false });
    const p = await req.json().catch(() => null);
    if (!p || !UUID.test(p.id || "")) return out(400, { ok: false });
    const link = (await admin.rpc("shop_book_link", { p_booking: p.id })).data as string | null;
    if (!link) return out(200, { ok: true, sent: false });
    const x: any = (await admin.from("shop_bookings").select("id,business_id,day,at,first_name,last_name,email").eq("id", p.id).maybeSingle()).data;
    if (!x || !EMAIL.test(x.email || "")) return out(200, { ok: true, sent: false });
    const to = String(x.email).toLowerCase();
    const recent = await admin.from("shop_bookings").select("id", { count: "exact", head: true }).ilike("email", to.replace(/[\\%_]/g, "\\$&")).gte("call_mail_at", new Date(Date.now() - 864e5).toISOString());
    if ((recent.count || 0) >= 3) return out(200, { ok: true, sent: false });
    const b: any = (await admin.from("shop_businesses").select("id,name,email").eq("id", x.business_id).maybeSingle()).data;
    if (!b) return out(200, { ok: true, sent: false });
    const d: any = (await admin.from("shop_snapshots").select("data").eq("business_id", x.business_id).maybeSingle()).data?.data || {}, st: any = d.settings || {};
    const lc = (v: unknown) => String(v || "").trim().toLowerCase();
    if ((Array.isArray(d.customers) ? d.customers : []).some((c: any) => c?.blacklisted && lc(c.email) === to)) return out(200, { ok: true, sent: false });
    // Claim it first, so two database events can never send two emails.
    const claim = await admin.from("shop_bookings").update({ call_mail_at: new Date().toISOString() }).eq("id", x.id).is("call_mail_at", null)
      .gte("created_at", new Date(Date.now() - 2 * 864e5).toISOString()).select("id");
    if (!claim.data?.length) return out(200, { ok: true, sent: false });

    const biz = String(st.biz || b.name || "Your cake artist").replace(/[<>"\\,;:\r\n]/g, "").trim().slice(0, 60) || "Your cake artist";
    const what = String(st.book?.kinds?.c?.name || "Design Consultation").slice(0, 60);
    const [h, m] = String(x.at).split(":").map(Number);
    const when = new Date(x.day + "T12:00:00Z").toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", timeZone: "UTC" }) + ` at ${(h % 12) || 12}:${String(m || 0).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
    const first = String(x.first_name || "").trim(), hi = `Hi ${NAME.test(first) ? first : "there"},`;
    const intro = `You're booked! ${biz} has your ${what} (phone or video call) on ${when}.`;
    const look = await lookOf(admin, x.business_id, st), k = kit(look);
    const pro = (await admin.rpc("shop_has_business", { p_business: b.id })).data === true;
    const end = "Reply to this email if you need to change anything."; // with no reply address set, replies reach hello@
    const text = `${hi}\n\n${intro}\n\nYour call link: ${link}\n\n${end}`;
    const html = k.page(biz, k.h("Your Call Is Booked") + k.p(esc(hi)) + k.p(esc(intro)) + k.button(link, "Join Your Call") +
      `<p style="margin:0 0 14px;overflow-wrap:anywhere;word-break:break-all">${esc(link)}</p>` + k.p(esc(end)),
      pro ? "" : 'Sent with 🎂 <a class="e-ft" href="https://www.dreamcakebuilder.com" style="color:inherit">Dream Cake Builder</a>', intro);
    const replyTo = EMAIL.test(st.email || "") ? st.email : (EMAIL.test(b.email || "") ? b.email : "");
    const subject = `Your call with ${biz} is booked`;
    const mail: Record<string, unknown> = { from: `${biz} <hello@dreamcakebuilder.com>`, to: [x.email], subject, text, html, tags: [{ name: "kind", value: "booking" }] };
    if (replyTo) mail.reply_to = replyTo;
    if (look.logo) mail.attachments = [look.logo];
    const s = await fetch("https://api.resend.com/emails", {
      method: "POST", signal: AbortSignal.timeout(20000),
      headers: { Authorization: "Bearer " + Deno.env.get("RESEND_API_KEY"), "Content-Type": "application/json", "Idempotency-Key": `booking/${x.id}` },
      body: JSON.stringify(mail),
    });
    if (!s.ok) { await admin.from("shop_bookings").update({ call_mail_at: null }).eq("id", x.id); return out(200, { ok: false }); }
    await admin.from("shop_email_log").insert({ business_id: x.business_id, template_key: "booking", to_email: to, subject, status: "sent" });
    return out(200, { ok: true, sent: true });
  } catch (_e) {
    return out(200, { ok: false });
  }
});
