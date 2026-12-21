// security-watch: run by the database scheduler.
//  {"kind":"signins"} every 10 minutes: emails an account holder when their account signs in on a new device.
//  {"kind":"weekly"} every morning since Dec 22, 2026 (owner: run with the daily health check; the kind name stays for the cron job): emails support@ only if the security scan finds something new.
import { createClient } from "npm:@supabase/supabase-js@2";
import { dcbMail, dcbRows } from "./dcb.ts";
const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const esc = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
const send = (to: string, subject: string, html: string, text: string) => fetch("https://api.resend.com/emails", {
  method: "POST", signal: AbortSignal.timeout(10000),
  headers: { Authorization: "Bearer " + Deno.env.get("RESEND_API_KEY"), "Content-Type": "application/json" },
  body: JSON.stringify({ from: "Dream Cake Builder <hello@dreamcakebuilder.com>", reply_to: "support@dreamcakebuilder.com", to: [to], subject, html, text }),
}).catch(() => null);
function device(ua: string) {
  ua = ua || "";
  const os = /iPad/.test(ua) ? "iPad" : /iPhone/.test(ua) ? "iPhone" : /Android/.test(ua) ? "Android phone or tablet" : /Mac OS X|Macintosh/.test(ua) ? "Mac" : /Windows/.test(ua) ? "Windows computer" : /CrOS/.test(ua) ? "Chromebook" : /Linux/.test(ua) ? "Linux computer" : "device";
  const br = /Edg\//.test(ua) ? "Edge" : /SamsungBrowser/.test(ua) ? "Samsung Internet" : /Firefox|FxiOS/.test(ua) ? "Firefox" : /Chrome|CriOS/.test(ua) ? "Chrome" : /Safari/.test(ua) ? "Safari" : "";
  return br ? `${br} on ${/^[AEIOU]/.test(os) ? "an" : "a"} ${os}` : `a ${os}`;
}
Deno.serve(async (req) => {
  if (req.method !== "POST") return new Response("Use POST", { status: 405 });
  const given = req.headers.get("x-cron-secret") || "";
  const chk = given.length >= 32 ? await admin.rpc("shop_check_cron_secret", { p_secret: given }) : { data: false };
  if (chk.data !== true) return new Response("No", { status: 401 });
  const body = await req.json().catch(() => ({}));
  if (body.kind === "weekly") {
    const r = await admin.rpc("dcb_security_scan");
    if (r.error) return Response.json({ ok: false, error: r.error.message }, { status: 500 });
    const d: any = r.data || {}; const items: string[] = d.new || [];
    if (items.length) {
      await send("support@dreamcakebuilder.com", "Dream Cake Builder: new security finding", dcbMail({ kicker: "Daily Security Check", title: "Something New to Look At", body: `<p style="margin:0 0 10px">Today's check found something that wasn't there at the last check:</p><ul style="margin:0;padding-left:18px">${items.map((i) => `<li>${esc(i)}</li>`).join("")}</ul><p style="margin:12px 0 0">It may be on purpose. Ask Claude to look at it ("check the security warning").</p>`, help: false, foot: "Dream Cake Builder · Daily security check" }), "Daily security check found:\n" + items.join("\n"));
    }
    return Response.json({ ok: true, ...d });
  }
  const r = await admin.rpc("dcb_signin_watch");
  if (r.error) return Response.json({ ok: false, error: r.error.message }, { status: 500 });
  const list: any[] = Array.isArray(r.data) ? r.data : [];
  for (const a of list.slice(0, 25)) {
    const when = new Date(a.at).toLocaleString("en-US", { timeZone: "America/Chicago", weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }) + " Central";
    const dev = device(a.ua);
    const html = dcbMail({ pre: "Your account was signed in on a new device.", kicker: "Account Security", title: "New Sign-In to Your Account", body: `<p style="margin:0">Your Dream Cake Builder account was just signed in on a device we haven't seen before.</p>${dcbRows([["Device", esc(dev)], ["When", esc(when)], ...(a.ip ? [["Network", esc(a.ip)] as [string, string]] : [])])}<p style="margin:16px 0 0"><b>Was this you?</b> You're all set. There's nothing to do.</p><p style="margin:6px 0 0"><b>Not you?</b> Change your password right away and turn on two-step sign-in.</p>`, button: ["Secure My Account", "https://www.dreamcakebuilder.com/account.html"], foot: "Dream Cake Builder · Account security alert. We never ask for your password by email." });
    await send(a.email, "New sign-in to your Dream Cake Builder account", html, `New sign-in to your Dream Cake Builder account\nDevice: ${dev}\nWhen: ${when}\n${a.ip ? "Network: " + a.ip + "\n" : ""}\nWas this you? Then you're all set.\nNot you? Change your password now: https://www.dreamcakebuilder.com/account.html`);
  }
  return Response.json({ ok: true, alerts: list.length });
});
