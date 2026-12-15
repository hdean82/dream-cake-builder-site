// Quiet site alerts for the owner (support@). Replaces the noisy health emails.
//  - POST {mode:"urgent"} every 30 minutes: only emails when something needs help right now
//    (site down, card payments down, emails can't send, pages lost database access).
//  - POST {mode:"daily"} once a morning: only emails when there's a NEW problem to look at.
// The same problem is never emailed twice in a row: urgent ones at most every 12 hours, daily ones at most once a week.
import { createClient } from "npm:@supabase/supabase-js@2.118.0";

const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const SB = Deno.env.get("SUPABASE_URL")!, SITE = "https://www.dreamcakebuilder.com", TO = "support@dreamcakebuilder.com";
const TEST_QUOTE = "cba29cc4-71e0-4693-add2-12e891135933";
const esc = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
type Issue = { key: string; title: string; detail: string; fix: string };

async function urgent(): Promise<Issue[]> {
  const out: Issue[] = [];
  const tryTwice = async (fn: () => Promise<boolean>) => (await fn().catch(() => false)) || (await new Promise((r) => setTimeout(r, 20000)), await fn().catch(() => false));
  if (!(await tryTwice(async () => { const r = await fetch(SITE + "/", { signal: AbortSignal.timeout(15000) }); return r.ok && (await r.text()).length > 1000; })))
    out.push({ key: "u:site", title: "The website isn't loading", detail: "dreamcakebuilder.com didn't open, twice in a row.", fix: "Check Cloudflare Pages for a failed deploy, or whether the domain expired." });
  if (!(await tryTwice(async () => { const r = await fetch(`${SB}/functions/v1/shop-pay`, { method: "POST", headers: { "Content-Type": "application/json", Origin: SITE }, body: JSON.stringify({ action: "options", token: TEST_QUOTE }), signal: AbortSignal.timeout(15000) }); return r.ok; })))
    out.push({ key: "u:pay", title: "Card payments aren't working", detail: "The payment system didn't answer, twice in a row. Customers may not be able to pay.", fix: "Check Stripe and Square in Business Settings → Payments, or ask Claude to look." });
  const key = Deno.env.get("RESEND_API_KEY");
  if (!key) out.push({ key: "u:mailkey", title: "Emails can't send", detail: "The email key is missing.", fix: "Add RESEND_API_KEY in Supabase → Edge Functions → Secrets." });
  else if (!(await tryTwice(async () => { const r = await fetch("https://api.resend.com/domains", { headers: { Authorization: "Bearer " + key }, signal: AbortSignal.timeout(10000) }); return r.status !== 401 && r.status !== 403; })))
    out.push({ key: "u:mailkey", title: "Emails can't send", detail: "Resend says the email key is invalid. No customer or artist emails are going out.", fix: "Make a new Full access key in Resend and paste it into Supabase as RESEND_API_KEY." });
  const r = await admin.rpc("dcb_health_report");
  const acc: string[] = (r.data as any)?.access || [];
  if (acc.length) out.push({ key: "u:access:" + acc.slice().sort().join(","), title: "Part of the site lost database access", detail: "These stopped working for customers or artists: " + acc.join(", ") + ".", fix: "Ask Claude to fix it right away." });
  return out;
}

async function daily(): Promise<Issue[]> {
  const out: Issue[] = [];
  const r = await admin.rpc("dcb_health_report");
  const h: any = r.data || {};
  if (r.error) out.push({ key: "d:report", title: "The health report failed", detail: r.error.message, fix: "Ask Claude to look." });
  for (const e of (h.errors || []).filter((e: any) => e.new))
    out.push({ key: "d:err:" + String(e.page) + ":" + String(e.message).slice(0, 80), title: "New error on " + e.page, detail: `${e.message} (${e.hits}×${e.signed_in ? ", a signed-in artist hit it" : ""})`, fix: "Ask Claude to fix it." });
  if (+h.unapplied_payments > 0) out.push({ key: "d:unapplied", title: "Card payments not on an order yet", detail: `${h.unapplied_payments} payment(s) older than 3 days haven't reached an order (the artist hasn't opened Orders since).`, fix: "Usually fixes itself when the artist opens Orders." });
  if (+h.stuck_requests > 0) out.push({ key: "d:stuck", title: "Cake requests without an alert", detail: `${h.stuck_requests} request(s) never sent the artist an alert email.`, fix: "Ask Claude to check the request alerts." });
  try {
    const st = await admin.from("artist_stories").select("id,business,created_at").eq("status", "pending").order("created_at", { ascending: false }).limit(20);
    const L: any[] = st.data || [];
    if (L.length) out.push({ key: "d:stories:" + L[0].id, title: `${L.length} artist ${L.length === 1 ? "story is" : "stories are"} waiting for you`, detail: "From " + L.slice(0, 5).map((x) => x.business).join(", ") + (L.length > 5 ? " and more" : "") + ".", fix: "Open Beta Admin → Stories (dreamcakebuilder.com/beta-admin#stories) to approve or decline." });
  } catch (_e) { /* skip */ }
  try {
    const key = Deno.env.get("RESEND_API_KEY");
    const res = await fetch("https://api.resend.com/emails?limit=100", { headers: { Authorization: "Bearer " + key }, signal: AbortSignal.timeout(10000) });
    const j: any = res.ok ? await res.json() : null;
    const since = Date.now() - 24 * 3600e3;
    const bad = (j?.data || []).filter((e: any) => Date.parse(e.created_at) > since && /bounced|complained/.test(String(e.last_event || "")));
    for (const e of bad.slice(0, 5)) out.push({ key: "d:bounce:" + e.id, title: "An email bounced or was marked as spam", detail: `"${e.subject}" to ${(e.to || []).join(", ")}`, fix: "Check the address is right." });
  } catch (_e) { /* skip */ }
  return out;
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return new Response("Use POST", { status: 405 });
  const given = req.headers.get("x-cron-secret") || "";
  const chk = given.length >= 32 ? await admin.rpc("shop_check_cron_secret", { p_secret: given }) : { data: false };
  if (chk.data !== true) return new Response("No", { status: 401 });
  const body = await req.json().catch(() => ({}));
  const isUrgent = body.mode === "urgent";
  const all = isUrgent ? await urgent() : await daily();
  if (!all.length) return Response.json({ ok: true, sent: 0 });
  const fresh = await admin.rpc("dcb_alert_claim", { p_keys: all.map((x) => x.key), p_hours: isUrgent ? 12 : 24 * 7 });
  const keys: string[] = fresh.data || [];
  const send = all.filter((x) => keys.includes(x.key));
  if (!send.length) return Response.json({ ok: true, sent: 0, known: all.length });
  const subject = isUrgent ? `🚨 Needs your help now: ${send[0].title}${send.length > 1 ? ` (+${send.length - 1} more)` : ""}` : `Dream Cake Builder: ${send.length} new thing${send.length === 1 ? "" : "s"} to check`;
  const html = `<!doctype html><html><body style="margin:0;background:#fff4ed;padding:24px 12px;font-family:Inter,Arial,sans-serif;color:#4b103d"><div style="text-align:center;margin:0 0 14px"><a href="https://www.dreamcakebuilder.com"><img src="https://www.dreamcakebuilder.com/assets/dcb-logo-transparent-609.png" width="200" alt="Dream Cake Builder" style="display:inline-block;width:200px;max-width:70%;height:auto;border:0"></a></div><div style="max-width:560px;margin:0 auto;background:#fffaf5;border:1px solid #eed3e3;border-radius:16px;padding:22px;font-size:15px;line-height:1.55">
<div style="font-family:Georgia,serif;font-size:20px;font-weight:600;color:${isUrgent ? "#b3261e" : "#c12c7e"};margin-bottom:10px">${isUrgent ? "Something Needs Your Help" : "New Things to Check"}</div>
${send.map((x) => `<div style="border-top:1px solid #eed3e3;padding:10px 0"><b>${esc(x.title)}</b><br>${esc(x.detail)}<br><span style="color:#79536e;font-size:13.5px">What to do: ${esc(x.fix)}</span></div>`).join("")}
<p style="margin:12px 0 0;color:#79536e;font-size:12.5px">You'll only hear about this problem again if it's still happening ${isUrgent ? "12 hours" : "a week"} from now.</p></div></body></html>`;
  const text = send.map((x) => `${x.title}\n${x.detail}\nWhat to do: ${x.fix}`).join("\n\n");
  await fetch("https://api.resend.com/emails", { method: "POST", signal: AbortSignal.timeout(10000),
    headers: { Authorization: "Bearer " + Deno.env.get("RESEND_API_KEY"), "Content-Type": "application/json" },
    body: JSON.stringify({ from: "Dream Cake Builder <hello@dreamcakebuilder.com>", to: [TO], subject, html, text }) });
  return Response.json({ ok: true, sent: send.length });
});
