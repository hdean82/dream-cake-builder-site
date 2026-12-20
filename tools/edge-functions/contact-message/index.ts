// contact-message: the website contact form. Saves the message and emails it to support.
// Public endpoint (no sign-in), so it validates everything, ignores bots and limits how often one visitor can send.
import { createClient } from "npm:@supabase/supabase-js@2";

const ORIGINS = ["https://www.dreamcakebuilder.com", "https://dreamcakebuilder.com"];
const TOPICS = ["A question about the Studio", "A problem with my account", "Something isn't working", "An idea or request", "Business or press", "Something else"];
const PAGES = ["", "Home", "Studio", "Account", "Orders", "Contact", "A quote or design link", "Somewhere else"];
const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });

const cors = (origin: string | null) => ({ "Access-Control-Allow-Origin": origin && ORIGINS.includes(origin) ? origin : ORIGINS[0], "Access-Control-Allow-Headers": "content-type", "Access-Control-Allow-Methods": "POST, OPTIONS", "Vary": "Origin" });
const esc = (s: string) => s.replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
const clean = (v: unknown, max: number) => typeof v === "string" ? v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").trim().slice(0, max) : "";
const isEmail = (s: string) => /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(s) && s.length <= 254;

async function ipHash(req: Request) {
  const ip = (req.headers.get("cf-connecting-ip") || (req.headers.get("x-forwarded-for") || "").split(",").pop() || "").trim() || "unknown";
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("contact:" + ip + Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!.slice(-12)));
  return [...new Uint8Array(d)].slice(0, 12).map(b => b.toString(16).padStart(2, "0")).join("");
}

Deno.serve(async req => {
  const origin = req.headers.get("origin");
  const H = { ...cors(origin), "Content-Type": "application/json" };
  const out = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: H });
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors(origin) });
  if (req.method !== "POST") return out(405, { ok: false });
  if (origin && !ORIGINS.includes(origin)) return out(403, { ok: false, error: "Send this from dreamcakebuilder.com." });
  const b = await req.json().catch(() => null);
  if (!b || typeof b !== "object") return out(400, { ok: false, error: "Something was missing. Please try again." });
  if (clean(b.website, 200)) return out(200, { ok: true }); // honeypot: quietly accept bots, store nothing
  // Bot check (Cloudflare Turnstile): a one-time pass from the form-pass function, required once switched on.
  const pk = await admin.rpc("form_pass_take", { p_pass: clean(b.pass, 40) || null, p_form: "contact" });
  if (pk.data !== true) return out(403, { ok: false, error: "Please confirm you're not a robot, then send again." });
  const name = clean(b.name, 100), email = clean(b.email, 254).toLowerCase(), topic = clean(b.topic, 60), page = clean(b.page, 60), account = clean(b.account, 254).toLowerCase(), message = clean(b.message, 4000);
  if (!name) return out(400, { ok: false, error: "Add your name." });
  if (!isEmail(email)) return out(400, { ok: false, error: "Check your email address." });
  if (!TOPICS.includes(topic)) return out(400, { ok: false, error: "Pick what your message is about." });
  if (!PAGES.includes(page)) return out(400, { ok: false, error: "Pick the page you were on." });
  if (account && !isEmail(account)) return out(400, { ok: false, error: "Check the email you sign in with." });
  if (message.length < 5) return out(400, { ok: false, error: "Write a little more about what you need." });
  const ih = await ipHash(req);
  const since = new Date(Date.now() - 60 * 60 * 1000).toISOString();
  const { count } = await admin.from("contact_messages").select("id", { count: "exact", head: true }).eq("ip_hash", ih).gte("created_at", since);
  if ((count ?? 0) >= 5) return out(429, { ok: false, error: "You've sent several messages in the last hour. Please email support@dreamcakebuilder.com instead." });
  const { data: row, error } = await admin.from("contact_messages").insert({ name, email, topic, page: page || null, account_email: account || null, message, ip_hash: ih }).select("id").single();
  if (error) return out(500, { ok: false, error: "Your message couldn't be sent. Please email support@dreamcakebuilder.com." });
  const rows = [["From", `${esc(name)} &lt;${esc(email)}&gt;`], ["About", esc(topic)], ["Page", esc(page || "Not given")], ["Signs in with", esc(account || "Not given")]]
    .map(([k, v]) => `<tr><td style="padding:4px 12px 4px 0;color:#8a6a80">${k}</td><td style="padding:4px 0">${v}</td></tr>`).join("");
  const html = `<!doctype html><html><body style="margin:0;background:#fff4ed;padding:24px 12px;font-family:Helvetica,Arial,sans-serif;color:#4b103d"><div style="text-align:center;margin:0 0 14px"><a href="https://www.dreamcakebuilder.com"><img src="https://www.dreamcakebuilder.com/assets/dcb-logo-transparent-609.png" width="200" alt="Dream Cake Builder" style="width:200px;max-width:60%;height:auto;border:0"></a></div><div style="max-width:600px;margin:0 auto;background:#fffaf5;border:1px solid #eed3e3;border-radius:16px;padding:22px;font-size:15px;line-height:1.5"><h2 style="font:600 20px Georgia,serif;margin:0 0 10px;color:#c12c7e">New Message From the Contact Form</h2><table>${rows}</table><div style="margin-top:14px;padding:12px 14px;background:#fff4f8;border:1px solid #eed3e3;border-radius:10px;white-space:pre-wrap">${esc(message)}</div><p style="color:#8a6a80;font-size:13px">Reply to this email to answer ${esc(name)} directly. Message #${row.id}.</p></div></body></html>`;
  const text = `New message from the contact form\n\nFrom: ${name} <${email}>\nAbout: ${topic}\nPage: ${page || "Not given"}\nSigns in with: ${account || "Not given"}\n\n${message}\n\nReply to this email to answer ${name} directly. Message #${row.id}.`;
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: "Bearer " + Deno.env.get("RESEND_API_KEY"), "Content-Type": "application/json", "Idempotency-Key": "contact/" + row.id },
    body: JSON.stringify({ from: "Dream Cake Builder <hello@dreamcakebuilder.com>", to: ["support@dreamcakebuilder.com"], reply_to: email, subject: `Contact form: ${topic} (${name})`.slice(0, 150), html, text }),
  }).catch(() => null);
  if (r && r.ok) await admin.from("contact_messages").update({ emailed: true }).eq("id", row.id);
  return out(200, { ok: true });
});
