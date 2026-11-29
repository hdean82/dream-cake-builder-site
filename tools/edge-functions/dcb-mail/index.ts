// dcb-mail: Dream Cake Builder's own "thank you" emails, sent by database triggers.
//  POST {kind:"beta_thanks", id}     someone applied to the beta: let them know we got it
//  POST {kind:"contact_thanks", id}  someone used the contact form: let them know we got it
// Needs the x-cron-secret header. Each email goes out once (idempotency key).
import { createClient } from "npm:@supabase/supabase-js@2";
import { dcbBox, dcbMail } from "./dcb.ts";
const SITE = "https://www.dreamcakebuilder.com";
const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const esc = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
const first = (n: unknown) => String(n || "").trim().split(/\s+/)[0] || "there";
async function send(to: string, subject: string, html: string, text: string, key: string) {
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST", signal: AbortSignal.timeout(10000),
    headers: { Authorization: "Bearer " + Deno.env.get("RESEND_API_KEY"), "Content-Type": "application/json", "Idempotency-Key": key },
    body: JSON.stringify({ from: "Dream Cake Builder <hello@dreamcakebuilder.com>", reply_to: "support@dreamcakebuilder.com", to: [to], subject, html, text }),
  }).catch(() => null);
  return !!(r && r.ok);
}
Deno.serve(async (req) => {
  if (req.method !== "POST") return new Response("Use POST", { status: 405 });
  const given = req.headers.get("x-cron-secret") || "";
  const chk = given.length >= 32 ? await admin.rpc("shop_check_cron_secret", { p_secret: given }) : { data: false };
  if (chk.data !== true) return new Response("No", { status: 401 });
  const b = await req.json().catch(() => ({}));
  const id = Number(b.id);
  if (!Number.isFinite(id)) return Response.json({ ok: false }, { status: 400 });
  if (b.kind === "beta_thanks") {
    const { data: a } = await admin.from("beta_applications").select("id,name,email,business,created_at").eq("id", id).maybeSingle();
    if (!a?.email || Date.now() - Date.parse(a.created_at) > 3600e3) return Response.json({ ok: false, reason: "not found or old" });
    const f = first(a.name);
    const html = dcbMail({
      pre: "Thanks for applying to the Dream Cake Studio beta. Here's what happens next.",
      kicker: "Your Beta Application", title: `Thank You, ${f}!`,
      body: `<p style="margin:0 0 12px">We got your application to join the Dream Cake Studio beta${a.business ? ` for <b>${esc(a.business)}</b>` : ""}. We're so glad you want to help shape a tool made for cake artists like you.</p>
<p style="margin:0 0 12px"><b>What happens next:</b> we read every application ourselves and pick a small, well-rounded group of artists for each round. If you're picked, you'll get an invite email with your own link to set up your account.</p>
<p style="margin:0">In the meantime, the Studio preview is open, so you can play with 3D cake designs right now.</p>`,
      button: ["Try the Studio", SITE + "/studio"],
      after: dcbBox("Didn't apply? You can ignore this email. Nothing else will be sent."),
      foot: "Dream Cake Builder · You're getting this because you applied to the beta",
    });
    const text = `Thank you, ${f}!\n\nWe got your application to join the Dream Cake Studio beta. We read every application ourselves and pick a small group of artists for each round. If you're picked, you'll get an invite email with your own link.\n\nIn the meantime, try the Studio: ${SITE}/studio\n\nQuestions? support@dreamcakebuilder.com`;
    return Response.json({ ok: await send(a.email, "Thanks for applying to the Dream Cake Studio beta 🎂", html, text, "beta-thanks/" + id) });
  }
  if (b.kind === "contact_thanks") {
    const { data: m } = await admin.from("contact_messages").select("id,name,email,topic,message,created_at").eq("id", id).maybeSingle();
    if (!m?.email || Date.now() - Date.parse(m.created_at) > 3600e3) return Response.json({ ok: false, reason: "not found or old" });
    const f = first(m.name);
    const quote = esc(String(m.message || "").slice(0, 600)) + (String(m.message || "").length > 600 ? "…" : "");
    const html = dcbMail({
      pre: "We got your message and will reply soon.",
      kicker: "Message Received", title: `Thanks for Reaching Out, ${f}`,
      body: `<p style="margin:0 0 12px">Your message made it to our team. A real person reads every one, and we usually reply within one business day.</p>
<p style="margin:0">Need to add something? Just reply to this email and it comes straight to us.</p>`,
      after: dcbBox(`<b>${esc(m.topic || "Your message")}</b><br><span style="white-space:pre-wrap">${quote}</span>`),
      foot: "Dream Cake Builder · You're getting this because you used our contact form",
    });
    const text = `Thanks for reaching out, ${f}!\n\nYour message made it to our team. A real person reads every one, and we usually reply within one business day. Need to add something? Just reply to this email.\n\nYour message (${m.topic}):\n${String(m.message || "").slice(0, 600)}`;
    return Response.json({ ok: await send(m.email, "We got your message 💌", html, text, "contact-thanks/" + id) });
  }
  return Response.json({ ok: false, reason: "unknown kind" }, { status: 400 });
});
