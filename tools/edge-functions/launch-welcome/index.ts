// launch-welcome: sends the "You're on the list" email when someone joins the launch waitlist,
// and handles one-click unsubscribe links from that email.
// POST {email} with x-cron-secret (called by a database trigger)  -> sends the welcome email
// POST ?u=<email>&t=<token>  (one-click unsubscribe / leave-list.html) -> removes the email from the list
import { createClient } from "npm:@supabase/supabase-js@2";

const SITE = "https://www.dreamcakebuilder.com";
const FN = Deno.env.get("SUPABASE_URL") + "/functions/v1/launch-welcome";
const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });

async function token(email: string) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode("launch-unsub:" + Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(email.toLowerCase()));
  return [...new Uint8Array(sig)].slice(0, 16).map(b => b.toString(16).padStart(2, "0")).join("");
}
const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "content-type" } });

// The new look (Violet and Timeless, Dec 23): white, violet, titles left. No Studio words or pictures while it is held back.
function welcomeHtml(unsub: string) {
  const SERIF = "'Playfair Display',Georgia,'Times New Roman',serif", SANS = "'Source Sans 3','Segoe UI',Helvetica,Arial,sans-serif";
  const a = (href: string, t: string) => `<a href="${href}" style="color:#6d4bb5">${t}</a>`;
  const item = (t: string, d: string) => `<tr><td style="padding:13px 0;border-top:1px solid #e9e5ee;font-size:17px;line-height:1.5;color:#625c6b"><b style="color:#221d29">${t}</b><br>${d}</td></tr>`;
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="only light"><meta name="supported-color-schemes" content="light"><style>:root{color-scheme:only light;supported-color-schemes:light}</style></head>
<body bgcolor="#ffffff" style="margin:0;background:#ffffff;font-family:${SANS};color:#221d29">
<div style="display:none;max-height:0;overflow:hidden">Thanks for joining our email news. Here is what Dream Cake Builder does.</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#ffffff"><tr><td align="center" style="padding:28px 20px 40px">
<table role="presentation" width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;text-align:left">
<tr><td style="padding:0 0 22px;font-family:${SERIF};font-size:21px"><a href="${SITE}" style="color:#221d29;text-decoration:none">Dream Cake Builder</a></td></tr>
<tr><td><img src="${SITE}/assets/home-next/share.jpg" width="560" alt="Dream Cake Builder: cake orders, quotes and books in one place" style="width:100%;height:auto;border:0;border-radius:6px;display:block"></td></tr>
<tr><td style="padding:28px 0 0"><h1 style="margin:0;font-family:${SERIF};font-size:34px;line-height:1.15;font-weight:500">You&rsquo;re on the List</h1></td></tr>
<tr><td style="padding:12px 0 22px;font-size:18px;line-height:1.55;color:#625c6b">Thank you for joining our email news. Dream Cake Builder is made by a cake artist, for cake artists. It keeps your whole order in one place, from the first message to pickup.</td></tr>
<tr><td><table role="presentation" width="100%" cellpadding="0" cellspacing="0">${item("Take requests", "Your order form asks the date, size, flavors and allergies.")}${item("Send quotes", "They sign and pay from their phone, with no account.")}${item("Know your profit", "Every order keeps its own costs.")}</table></td></tr>
<tr><td style="padding:22px 0 6px;border-top:1px solid #e9e5ee"><a href="${SITE}/beta#apply" style="display:inline-block;background:#6d4bb5;color:#ffffff;text-decoration:none;padding:14px 26px;border-radius:6px;font-weight:600;font-size:17px">Start Free Trial</a></td></tr>
<tr><td style="padding:6px 0 30px;font-size:16px;line-height:1.5;color:#625c6b">Free for 14 days, no card needed.</td></tr>
<tr><td style="padding:18px 0 0;border-top:1px solid #e9e5ee;font-size:15px;line-height:1.6;color:#625c6b">You&rsquo;re getting this because you joined the email news at Dream Cake Builder. ${a(unsub, "Leave the list")} any time.<br>${a("https://www.instagram.com/dreamcakebuilder/", "Instagram")} &nbsp; ${a("https://www.facebook.com/Dreamcakebuilder", "Facebook")}<br>Dream Cake Builder, 2055 E Brooks Rd, Unit #5100, Memphis, TN 38116</td></tr>
</table></td></tr></table></body></html>`;
}
const welcomeText = (unsub: string) => `You're on the List

Thank you for joining our email news. Dream Cake Builder is made by a cake artist, for cake artists. It keeps your whole order in one place, from the first message to pickup.

- Take requests: your order form asks the date, size, flavors and allergies.
- Send quotes: they sign and pay from their phone, with no account.
- Know your profit: every order keeps its own costs.

Start your free trial (14 days, no card needed): ${SITE}/beta#apply

Leave the list any time: ${unsub}

Dream Cake Builder, 2055 E Brooks Rd, Unit #5100, Memphis, TN 38116`;

Deno.serve(async req => {
  const url = new URL(req.url);
  if (req.method === "OPTIONS") return json(200, {});
  const u = url.searchParams.get("u");
  if (u) {
    // one-click unsubscribe (mail apps POST here) or the website's Leave The List page
    if (req.method !== "POST") return json(405, { ok: false });
    const email = u.trim().toLowerCase();
    if (url.searchParams.get("t") !== (await token(email))) return json(400, { ok: false, reason: "bad link" });
    await admin.from("launch_subscribers").delete().eq("email", email);
    return json(200, { ok: true });
  }
  if (req.method !== "POST") return new Response("Not found", { status: 404 });
  const given = req.headers.get("x-cron-secret") || "";
  const chk = given.length >= 32 ? await admin.rpc("shop_check_cron_secret", { p_secret: given }) : { data: false };
  if (chk.data !== true) return new Response("Unauthorized", { status: 401 });
  const { email } = await req.json().catch(() => ({}));
  if (typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) return new Response("Bad request", { status: 400 });
  const { data: row } = await admin.from("launch_subscribers").select("email").eq("email", email.toLowerCase()).maybeSingle();
  if (!row) return new Response(JSON.stringify({ ok: false, reason: "not on list" }), { status: 200 });
  const q = `u=${encodeURIComponent(row.email)}&t=${await token(row.email)}`;
  const unsub = `${SITE}/leave-list?${q}`, oneClick = `${FN}?${q}`;
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: "Bearer " + Deno.env.get("RESEND_API_KEY"), "Content-Type": "application/json", "Idempotency-Key": "launch-welcome/" + row.email },
    body: JSON.stringify({
      from: "Dream Cake Builder <hello@dreamcakebuilder.com>",
      to: [row.email],
      reply_to: "support@dreamcakebuilder.com",
      subject: "You're on the list 🎂",
      html: welcomeHtml(unsub),
      text: welcomeText(unsub),
      headers: { "List-Unsubscribe": `<${oneClick}>, <mailto:support@dreamcakebuilder.com?subject=Unsubscribe>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" },
    }),
  });
  return new Response(JSON.stringify({ ok: r.ok, status: r.status }), { status: 200, headers: { "Content-Type": "application/json" } });
});
