// launch-welcome: sends the "You're on the list" email when someone joins the launch waitlist,
// and handles one-click unsubscribe links from that email.
// POST {email} with x-cron-secret (called by a database trigger)  -> sends the welcome email
// POST ?u=<email>&t=<token>  (one-click unsubscribe / leave-list.html) -> removes the email from the list
import { createClient } from "npm:@supabase/supabase-js@2";
import { dcbBeside, dcbBtn, dcbGap, dcbH2, dcbLead, dcbLines, dcbP, dcbShell, dcbTitle, MUT } from "../_shared/dcb.ts";

const SITE = "https://www.dreamcakebuilder.com";
const FN = Deno.env.get("SUPABASE_URL") + "/functions/v1/launch-welcome";
const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });

async function token(email: string) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode("launch-unsub:" + Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(email.toLowerCase()));
  return [...new Uint8Array(sig)].slice(0, 16).map(b => b.toString(16).padStart(2, "0")).join("");
}
const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "content-type" } });

// Same look as every email of ours: _shared/dcb.ts (The First Day). No Studio words or pictures while it is held back.
const welcomeHtml = (unsub: string) => dcbShell(dcbTitle("You're on the List") +
  dcbLead("Thank you for joining our email news. Dream Cake Builder is made by a cake artist, for cake artists. It keeps your whole order in one place, from the first message to pickup.") +
  dcbBtn(`${SITE}/beta#apply`, "Start Free Trial") + dcbGap(12) + dcbP("Free for 14 days, no card needed.", "mut", "margin-bottom:34px") +
  dcbBeside(dcbH2("What It Does for You", "padding-bottom:20px") + dcbLines([
    { main: "<b>Take requests</b>", sub: "Your order form asks the date, size, flavors and allergies." },
    { main: "<b>Send quotes</b>", sub: "They sign and pay from their phone, with no account." },
    { main: "<b>Know your profit</b>", sub: "Every order keeps its own costs." }])),
  { pre: "Thanks for joining our email news. Here is what Dream Cake Builder does.", title: "You're on the List",
    foot: `You're getting this because you joined the email news at Dream Cake Builder. <a href="${unsub.replace(/&/g, "&amp;")}" class="mut" style="color:${MUT};text-decoration:underline">Leave the list</a> any time.` });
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
