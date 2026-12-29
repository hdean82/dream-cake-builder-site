// Emails the customer a confirmation after booking a tasting or consultation, with the call link when there is one.
//  POST {id}  from the database trigger shop_bookings_call_mail (x-cron-secret).
// Not while an online fee is still unpaid, and not for cancelled bookings. Once per booking (call_mail_at).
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
    const x: any = (await admin.from("shop_bookings").select("id,business_id,kind,how,day,at,fee,paid_cents,hold_until,status,first_name,email").eq("id", p.id).maybeSingle()).data;
    if (!x || !EMAIL.test(x.email || "")) return out(200, { ok: true, sent: false });
    const paid = +x.paid_cents > 0;
    if (!["new", "confirmed"].includes(x.status) || (x.hold_until && !paid)) return out(200, { ok: true, sent: false });
    const link = x.how === "call" ? (await admin.rpc("shop_book_link", { p_booking: x.id })).data as string | null : null;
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
    const kc: any = st.book?.kinds?.[x.kind] || {};
    const what = String(kc.name || (x.kind === "c" ? "Design Consultation" : "Cake Tasting")).slice(0, 60);
    const note = String(kc.note || "").trim().slice(0, 1000);
    const [h, m] = String(x.at).split(":").map(Number);
    const when = new Date(x.day + "T12:00:00Z").toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", timeZone: "UTC" }) + ` at ${(h % 12) || 12}:${String(m || 0).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
    const first = String(x.first_name || "").trim(), hi = `Hi ${NAME.test(first) ? first : "there"},`;
    const intro = x.how === "pickup" ? `You're booked! Pick up your ${what} box from ${biz} on ${when}.`
      : `You're booked! ${biz} has your ${what}${x.how === "call" ? " (phone or video call)" : ""} on ${when}.`;
    const fee = +x.fee > 0 ? `Fee: $${(+x.fee).toFixed(2)}${+x.paid_cents >= Math.round(+x.fee * 100) ? " (paid)" : ""}` : "";
    const how = x.how === "call" && !link ? `${biz} will be in touch about how to connect.` : "";
    const look = await lookOf(admin, x.business_id, st), k = kit(look);
    const pro = (await admin.rpc("shop_has_business", { p_business: b.id })).data === true;
    const end = "Reply to this email if you need to change anything."; // with no reply address set, replies reach hello@
    const text = [hi, intro, link ? `Your call link: ${link}` : how, note, fee, end].filter(Boolean).join("\n\n");
    const html = k.page(biz, k.h("You're Booked") + k.p(esc(hi)) + k.p(esc(intro)) +
      (link ? k.button(link, "Join Your Call") + `<p style="margin:0 0 14px;overflow-wrap:anywhere;word-break:break-all">${esc(link)}</p>` : how ? k.p(esc(how)) : "") +
      (note ? `<p style="margin:0 0 14px;white-space:pre-wrap">${esc(note)}</p>` : "") + (fee ? k.p(esc(fee)) : "") + k.p(esc(end)),
      pro ? "" : 'Sent with 🎂 <a class="e-ft" href="https://www.dreamcakebuilder.com" style="color:inherit">Dream Cake Builder</a>', intro);
    const replyTo = EMAIL.test(st.email || "") ? st.email : (EMAIL.test(b.email || "") ? b.email : "");
    const subject = `Your ${what} with ${biz} is booked`.replace(/[\r\n]+/g, " ");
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
