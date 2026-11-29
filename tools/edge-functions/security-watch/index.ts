// security-watch: run by the database scheduler.
//  {"kind":"signins"} every 10 minutes: emails an account holder when their account signs in on a new device.
//  {"kind":"weekly"} once a week: emails support@ only if the security scan finds something new.
import { createClient } from "npm:@supabase/supabase-js@2";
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
const shell = (body: string) => `<div style="background:#fff4ed;padding:24px 12px;font-family:Helvetica,Arial,sans-serif"><div style="max-width:520px;margin:0 auto;background:#ffffff;border:1px solid #eed3e3;border-radius:16px;padding:24px;color:#4b103d;font-size:15px;line-height:1.55">${body}<p style="color:#8a6a80;font-size:12.5px;margin:22px 0 0;border-top:1px solid #f3e1ea;padding-top:12px">Dream Cake Builder security alert. Questions? Reply to this email.</p></div></div>`;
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
      await send("support@dreamcakebuilder.com", "Dream Cake Builder: new security finding", shell(`<h2 style="font:600 20px Georgia,serif;color:#c12c7e;margin:0 0 8px">Weekly Security Check</h2><p>This week's check found something new:</p><ul>${items.map((i) => `<li>${esc(i)}</li>`).join("")}</ul><p>It may be on purpose. Ask Claude to look at it ("check the security warning").</p>`), "Weekly security check found:\n" + items.join("\n"));
    }
    return Response.json({ ok: true, ...d });
  }
  const r = await admin.rpc("dcb_signin_watch");
  if (r.error) return Response.json({ ok: false, error: r.error.message }, { status: 500 });
  const list: any[] = Array.isArray(r.data) ? r.data : [];
  for (const a of list.slice(0, 25)) {
    const when = new Date(a.at).toLocaleString("en-US", { timeZone: "America/Chicago", weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }) + " Central";
    const dev = device(a.ua);
    const html = shell(`<h2 style="font:600 20px Georgia,serif;color:#c12c7e;margin:0 0 8px">New Sign-In to Your Account</h2><p>Your Dream Cake Builder account was just signed in on a device we haven't seen before.</p><table style="font-size:14px;margin:8px 0 14px"><tr><td style="color:#8a6a80;padding:2px 14px 2px 0">Device</td><td>${esc(dev)}</td></tr><tr><td style="color:#8a6a80;padding:2px 14px 2px 0">When</td><td>${esc(when)}</td></tr>${a.ip ? `<tr><td style="color:#8a6a80;padding:2px 14px 2px 0">Network</td><td>${esc(a.ip)}</td></tr>` : ""}</table><p><b>Was this you?</b> Then you're all set. Nothing to do.</p><p><b>Not you?</b> Change your password now and turn on two-step sign-in.</p><p style="margin:18px 0 4px"><a href="https://www.dreamcakebuilder.com/account.html" style="background:#c12c7e;color:#ffffff;text-decoration:none;border-radius:10px;padding:11px 18px;font-weight:600;display:inline-block">Secure My Account</a></p>`);
    await send(a.email, "New sign-in to your Dream Cake Builder account", html, `New sign-in to your Dream Cake Builder account\nDevice: ${dev}\nWhen: ${when}\n${a.ip ? "Network: " + a.ip + "\n" : ""}\nWas this you? Then you're all set.\nNot you? Change your password now: https://www.dreamcakebuilder.com/account.html`);
  }
  return Response.json({ ok: true, alerts: list.length });
});
