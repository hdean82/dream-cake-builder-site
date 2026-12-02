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

function welcomeHtml(unsub: string) {
  const btn = (href: string, label: string, primary = true) => `<a href="${href}" style="display:inline-block;background:${primary ? "#c12c7e" : "#ffffff"};color:${primary ? "#ffffff" : "#4b103d"};border:1px solid ${primary ? "#c12c7e" : "#eed3e3"};text-decoration:none;padding:12px 22px;border-radius:10px;font-weight:600;font-size:15px">${label}</a>`;
  const cake = (k: string, n: string) => `<td width="33%" style="padding:4px"><a href="${SITE}/studio?theme=${k}" style="text-decoration:none;color:#4b103d"><img src="${SITE}/assets/home/cakes/${k}.jpg" width="168" alt="${n}" style="width:100%;height:auto;border-radius:10px;display:block;background:#e1ddde"><div style="font-size:12px;font-weight:600;padding-top:5px">${n}</div></a></td>`;
  return `<!doctype html><html><body style="margin:0;background:#fff4ed;font-family:Helvetica,Arial,sans-serif;color:#4b103d">
<div style="display:none;max-height:0;overflow:hidden">You're on the Dream Cake Studio launch list. Here's a sneak peek.</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#fff4ed"><tr><td align="center" style="padding:20px 12px">
<table role="presentation" width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;background:#ffffff;border:1px solid #eed3e3;border-radius:18px;overflow:hidden">
<tr><td style="background:#f9a8cc;height:8px;line-height:8px;font-size:0">&nbsp;</td></tr>
<tr><td align="center" style="padding:18px 24px 6px;background:#fff8e8"><a href="${SITE}"><img src="${SITE}/assets/dcb-logo-transparent-609.png" width="220" alt="Dream Cake Builder" style="width:220px;max-width:70%;height:auto;border:0;display:block"></a></td></tr>
<tr><td style="padding:14px 24px 0"><img src="${SITE}/assets/home/lambeth-hero.jpg" width="512" alt="Blush Lambeth cake designed in Dream Cake Studio" style="width:100%;height:auto;border-radius:12px;display:block;background:#e1ddde"></td></tr>
<tr><td style="padding:18px 24px 4px"><h1 style="margin:0;font:600 28px/1.15 Georgia,serif">You're On The List!</h1></td></tr>
<tr><td style="padding:6px 24px 0;font-size:15.5px;line-height:1.55;color:#5d3352">Thank you for joining the Dream Cake Studio launch list. You'll be among the first to know when we open, so you can design real-looking cakes in 3D and send your clients a link to approve them before you bake.</td></tr>
<tr><td style="padding:16px 24px 4px;font:600 16px Georgia,serif">A Few Cakes Made In The Studio</td></tr>
<tr><td style="padding:0 20px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>${cake("golddrip", "Gold Drip Birthday")}${cake("unicorn", "Pastel Unicorn")}${cake("deco", "Art Deco Black And Gold")}</tr></table></td></tr>
<tr><td style="padding:18px 24px 4px;font-size:15px;line-height:1.55;color:#5d3352">Can't wait? The Studio preview is open now. Pick any cake above to make it yours.</td></tr>
<tr><td style="padding:10px 24px 22px">${btn(SITE + "/studio", "Try The Studio")}&nbsp; ${btn(SITE + "/#gallery", "See More Cakes", false)}</td></tr>
<tr><td style="padding:14px 24px 18px;border-top:1px solid #f3e1eb;font-size:12px;line-height:1.5;color:#8a6a80">Follow along on <a href="https://www.instagram.com/dreamcakebuilder/" style="color:#9a1b5f">Instagram</a> and <a href="https://www.facebook.com/Dreamcakebuilder" style="color:#9a1b5f">Facebook</a> for sneak peeks.<br>You're getting this because you joined the launch list at Dream Cake Builder. <a href="${unsub}" style="color:#9a1b5f">Leave the list</a> anytime.</td></tr>
</table></td></tr></table></body></html>`;
}
const welcomeText = (unsub: string) => `You're On The List!

Thank you for joining the Dream Cake Studio launch list. You'll be among the first to know when we open, so you can design real-looking cakes in 3D and send your clients a link to approve them before you bake.

Can't wait? The Studio preview is open now: ${SITE}/studio

Leave the list anytime: ${unsub}`;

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
      subject: "You're On The List! 🎂",
      html: welcomeHtml(unsub),
      text: welcomeText(unsub),
      headers: { "List-Unsubscribe": `<${oneClick}>, <mailto:support@dreamcakebuilder.com?subject=Unsubscribe>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" },
    }),
  });
  return new Response(JSON.stringify({ ok: r.ok, status: r.status }), { status: 200, headers: { "Content-Type": "application/json" } });
});
