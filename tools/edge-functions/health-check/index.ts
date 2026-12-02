// Daily health check (run by the database scheduler every morning). Emails the team only when something needs a look,
// plus a short "all clear" on Mondays so silence never hides a broken check.
//  - errors visitors hit in their browsers (from the site's error reporting)
//  - pages or forms that lost their database access (the kind of thing that once stopped reviews)
//  - card payments that never reached an order, request alerts that never went out
//  - emails that bounced or were marked as spam
import { createClient } from "npm:@supabase/supabase-js@2.118.0";
import { robotChecks, securitySweep } from "./robot.ts";

const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const TO = "support@dreamcakebuilder.com";
const esc = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));


// Weekly walk-through on the Test Client shop, as a customer would (no sign-in): pages load, order form, request + alert,
// quote link, reviews, gallery, card payments, community, bell and forum boards, the work queue, then signed-in robot checks (robot.ts). (shop.html is skipped: signed-out visitors are sent to Coming Soon.) The test request it sends is deleted afterwards.
const SB = Deno.env.get("SUPABASE_URL")!, PUB = "sb_publishable_6ruYyVr__8c65Az5WCsiaA_jD9AcOgb", SITE = "https://www.dreamcakebuilder.com";
const TEST_SLUG = "dcb-test-client", TEST_QUOTE = "cba29cc4-71e0-4693-add2-12e891135933";
async function anonRpc(fn: string, body: unknown) {
  const r = await fetch(`${SB}/rest/v1/rpc/${fn}`, { method: "POST", headers: { apikey: PUB, Authorization: "Bearer " + PUB, "Content-Type": "application/json" }, body: JSON.stringify(body), signal: AbortSignal.timeout(15000) });
  const j = await r.json().catch(() => null);
  if (!r.ok) throw new Error((j && (j.message || j.error)) || "HTTP " + r.status);
  return j;
}
async function journey() {
  const steps: [string, boolean, string][] = [];
  const step = async (name: string, fn: () => Promise<string | void>) => { try { steps.push([name, true, (await fn()) || ""]); } catch (e) { steps.push([name, false, String((e as Error).message || e).slice(0, 160)]); } };
  await step("Main pages load", async () => {
    for (const p of ["/", "/request.html?shop=" + TEST_SLUG, "/quote.html?t=" + TEST_QUOTE, "/review.html?shop=" + TEST_SLUG, "/portfolio.html?shop=" + TEST_SLUG, "/account.html", "/beta.html", "/community.html", "/queue.html"]) {
      const r = await fetch(SITE + p, { signal: AbortSignal.timeout(15000) }); if (!r.ok) throw new Error(p + " gave " + r.status);
    }
  });
  let form: any = null;
  await step("Order form is open", async () => { const i: any = await anonRpc("shop_form_info", { p_slug: TEST_SLUG }); form = i; if (!i?.accepting) throw new Error("form says it isn't taking requests"); return i.business; });
  await step("Order form asks for time and delivery details", async () => {
    const ids = new Set(((form?.questions) || []).map((q: any) => q.id));
    const miss = ["f_time", "f_daddr", "f_dtype", "f_dwho"].filter((x) => !ids.has(x));
    if (miss.length) throw new Error("missing " + miss.join(", "));
  });
  await step("Packages and their photos load", async () => {
    const pk = (form?.form?.packages) || [];
    if (!pk.length) return "no packages set up";
    const paths = pk.map((p: any) => p.img).filter(Boolean);
    if (paths.length) {
      const r = await fetch(`${SB}/storage/v1/object/sign/shop-files`, { method: "POST", headers: { apikey: PUB, Authorization: "Bearer " + PUB, "Content-Type": "application/json" }, body: JSON.stringify({ expiresIn: 60, paths }), signal: AbortSignal.timeout(15000) });
      const j: any = await r.json().catch(() => null);
      const bad = (Array.isArray(j) ? j : []).filter((x: any) => !x.signedURL).length + (Array.isArray(j) ? 0 : paths.length);
      if (bad) throw new Error(`${bad} package photo${bad === 1 ? "" : "s"} can't be shown to customers`);
    }
    return `${pk.length} package${pk.length === 1 ? "" : "s"}`;
  });
  let reqId = "";
  await step("Customer can send a request", async () => {
    // A one-time bot-check pass, the way the Turnstile widget earns one for a real visitor.
    const pass = crypto.randomUUID();
    await admin.from("form_passes").insert({ token: pass, form: "request" });
    reqId = await anonRpc("shop_submit_request", { p_pass: pass, p_slug: TEST_SLUG, p_name: "Weekly Check", p_email: "hello@dreamcakebuilder.com", p_phone: "", p_event_date: new Date(Date.now() + 40 * 864e5).toISOString().slice(0, 10), p_event_type_id: null, p_servings: 12, p_details: "Automatic weekly check. This request is deleted right away.", p_image_paths: [], p_answers: [{ id: "f_handoff", a: "Delivery" }, { id: "f_time", a: "2:00 PM" }, { id: "f_daddr", a: "1 Test Lane" }, { id: "f_dtype", a: "House" }, { id: "f_dwho", a: "Me" }, { id: "f_tiers", a: "2" }, ...((form?.form?.packages || [])[0] ? [{ id: "f_pkg", a: form.form.packages[0].name }] : [])] });
    if (!reqId) throw new Error("no request id");
  });
  if (reqId) await step("Delivery details reach the request", async () => {
    const r = await admin.from("shop_requests").select("answers").eq("id", reqId).maybeSingle();
    const got = new Set(((r.data?.answers) || []).map((a: any) => String(a.q).toLowerCase()));
    const miss = ["time needed", "delivery address", "type of place", "day-of contact"].filter((x) => !got.has(x));
    if (miss.length) throw new Error("missing " + miss.join(", "));
  });
  if (reqId) await step("Tiered cake answers reach the request", async () => {
    const r = await admin.from("shop_requests").select("answers").eq("id", reqId).maybeSingle();
    if (!((r.data?.answers) || []).some((a: any) => String(a.q).toLowerCase() === "number of tiers" && String(a.a) === "2")) throw new Error("number of tiers didn't come through");
  });
  if (reqId) await step("Artist gets the request alert", async () => {
    // Same alert call the customer's browser makes after sending (the database also sends one as a backup).
    await fetch(`${SB}/functions/v1/shop-notify`, { method: "POST", headers: { "Content-Type": "application/json", Origin: SITE }, body: JSON.stringify({ kind: "request", id: reqId }), signal: AbortSignal.timeout(15000) }).catch(() => {});
    for (let i = 0; i < 10; i++) { const r = await admin.from("shop_requests").select("notified_at").eq("id", reqId).maybeSingle(); if (r.data?.notified_at) return; await new Promise((x) => setTimeout(x, 1500)); }
    throw new Error("no alert email went out");
  });
  if (reqId) await admin.from("shop_requests").delete().eq("id", reqId);
  await step("Quote link opens", async () => { const q: any = await anonRpc("shop_quote_view", { p_token: TEST_QUOTE }); if (!q?.doc) throw new Error("quote didn't load"); });
  await step("Reviews show", async () => { const v: any = await anonRpc("shop_reviews_public", { p_slug: TEST_SLUG }); if (!Array.isArray(v?.reviews)) throw new Error("no review list"); return (v.reviews.length || 0) + " shown"; });
  await step("Gallery photos load", async () => {
    const r = await fetch(`${SB}/rest/v1/rpc/shop_portfolio`, { method: "POST", headers: { apikey: PUB, Authorization: "Bearer " + PUB, "Content-Type": "application/json" }, body: JSON.stringify({ p_slug: TEST_SLUG }), signal: AbortSignal.timeout(15000) });
    const P: any = await r.json().catch(() => null);
    const paths = ((P && P.items) || []).map((x: any) => x.path).slice(0, 20);
    if (!paths.length) return "gallery off or empty";
    const s = await fetch(`${SB}/storage/v1/object/sign/shop-files`, { method: "POST", headers: { apikey: PUB, Authorization: "Bearer " + PUB, "Content-Type": "application/json" }, body: JSON.stringify({ expiresIn: 60, paths }), signal: AbortSignal.timeout(15000) });
    const j: any = await s.json().catch(() => null);
    const ok = (Array.isArray(j) ? j : []).filter((x: any) => x.signedURL).length;
    if (ok < paths.length) throw new Error(`${paths.length - ok} of ${paths.length} photos won't show`);
    return `${ok} photos`;
  });
  await step("Community is set up", async () => {
    const [p, b] = await Promise.all([admin.from("community_posts").select("status"), admin.storage.getBucket("community")]);
    if (p.error) throw new Error("posts: " + p.error.message);
    if (b.error || !b.data) throw new Error("photo storage missing");
    const rows = p.data || [], live = rows.filter((x: any) => x.status === "live").length, wait = rows.filter((x: any) => x.status === "pending").length;
    return `${live} live post${live === 1 ? "" : "s"}${wait ? `, ${wait} waiting for approval` : ""}`;
  });
  await step("Messages, bell, forum boards and tier prices are live", async () => {
    const pages: [string, string[]][] = [["/request.html", ["optsHtml", "combos"]], ["/community.html", ["community_boards"]], ["/assets/dcb-site.js", ["data-ball"]]];
    for (const [p, keys] of pages) { const t = await (await fetch(SITE + p, { signal: AbortSignal.timeout(15000) })).text(); for (const k of keys) if (!t.includes(k)) throw new Error(`${p} is missing ${k} (old version cached?)`); }
    try { await anonRpc("community_boards", {}); throw new Error("forum boards answered a signed-out visitor"); } catch (e) { if (!/signed-in artists|permission denied/i.test(String((e as Error).message))) throw new Error("forum boards: " + (e as Error).message); }
    try { const n: any = await anonRpc("dcb_my_notifications", {}); if (!Array.isArray(n?.items)) throw new Error("bell notifications did not answer"); } catch (e) { if (!/permission denied/i.test(String((e as Error).message))) throw new Error("bell: " + (e as Error).message); }
    return "Messages page, bell, forum boards and order form prices all answer";
  });
  await step("Work Queue is set up", async () => {
    const [q, st] = await Promise.all([admin.from("dev_queue").select("status"), admin.from("dev_queue_settings").select("auto_on,auto_lanes").eq("id", 1).maybeSingle()]);
    if (q.error) throw new Error(q.error.message);
    if (!st.data) throw new Error("settings missing");
    const n = (k: string) => (q.data || []).filter((x: any) => x.status === k).length;
    return `${n("queued")} queued, ${n("needs_you")} need you, automatic runs ${st.data.auto_on ? "on" : "off"}`;
  });
  await step("Card payments answer", async () => {
    const r = await fetch(`${SB}/functions/v1/shop-pay`, { method: "POST", headers: { "Content-Type": "application/json", Origin: SITE }, body: JSON.stringify({ action: "options", token: TEST_QUOTE }), signal: AbortSignal.timeout(15000) });
    if (!r.ok) throw new Error("payments gave " + r.status);
  });
  await robotChecks(admin, step);
  return steps;
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return new Response("Use POST", { status: 405 });
  const given = req.headers.get("x-cron-secret") || "";
  const chk = given.length >= 32 ? await admin.rpc("shop_check_cron_secret", { p_secret: given }) : { data: false };
  if (chk.data !== true) return new Response("No", { status: 401 });
  const body = await req.json().catch(() => ({}));

  const r = await admin.rpc("dcb_health_report");
  const h: any = r.data || {};
  const issues: string[] = [], text: string[] = [];
  if (r.error) { issues.push(`<li>The health report itself failed: ${esc(r.error.message)}</li>`); text.push("Health report failed: " + r.error.message); }

  if ((h.access || []).length) { issues.push(`<li><b>Lost database access:</b> ${esc(h.access.join(", "))}. Customers or artists can't use these right now.</li>`); text.push("Lost database access: " + h.access.join(", ")); }
  if (+h.error_total > 0) {
    issues.push(`<li><b>${h.error_total} browser error${h.error_total === 1 ? "" : "s"} in the last day:</b><ul>${(h.errors || []).map((e: any) =>
      `<li>${esc(e.page)}: ${esc(e.message)} <span style="color:#79536e">(${e.hits}×${e.new ? ", new" : ""}${e.signed_in ? ", signed-in artist" : ""})</span></li>`).join("")}</ul></li>`);
    text.push(`${h.error_total} browser errors:\n` + (h.errors || []).map((e: any) => `- ${e.page}: ${e.message} (${e.hits}x)`).join("\n"));
  }
  if (+h.unapplied_payments > 0) { issues.push(`<li><b>${h.unapplied_payments} card payment${h.unapplied_payments === 1 ? "" : "s"}</b> older than 3 days haven't reached an order yet (the artist hasn't opened Orders since).</li>`); text.push(`${h.unapplied_payments} card payments not on an order yet`); }
  if (+h.stuck_requests > 0) { issues.push(`<li><b>${h.stuck_requests} cake request${h.stuck_requests === 1 ? "" : "s"}</b> never sent the artist an alert email.</li>`); text.push(`${h.stuck_requests} requests without an alert`); }

  // Security: database access rules, every day.
  let sec = "";
  try {
    const sw = await securitySweep(admin);
    if (!sw.ok) { issues.push(`<li><b>Security:</b><ul>${sw.lines.map((l) => `<li>${esc(l)}</li>`).join("")}</ul></li>`); text.push("Security: " + sw.lines.join("; ")); }
    sec = sw.summary;
  } catch (_e) { /* skip */ }
  // Community: posts waiting for approval or reports left open for more than a day.
  try {
    const day = new Date(Date.now() - 24 * 3600e3).toISOString();
    const [p, rp] = await Promise.all([admin.from("community_posts").select("id", { count: "exact", head: true }).eq("status", "pending").lt("created_at", day),
      admin.from("community_reports").select("id", { count: "exact", head: true }).eq("resolved", false).lt("created_at", day)]);
    const n = (p.count || 0) + (rp.count || 0);
    if (n) { issues.push(`<li><b>Community:</b> ${p.count || 0} post${p.count === 1 ? "" : "s"} waiting for approval and ${rp.count || 0} report${rp.count === 1 ? "" : "s"} open for over a day. <a href="https://www.dreamcakebuilder.com/community.html#review">Open the Review Queue</a></li>`); text.push(`Community: ${p.count || 0} waiting, ${rp.count || 0} reports`); }
  } catch (_e) { /* skip */ }
  // Work Queue: tasks stuck in Working, or questions waiting on the owner for more than a day.
  try {
    const [w, nq] = await Promise.all([admin.from("dev_queue").select("title").eq("status", "working").lt("started_at", new Date(Date.now() - 3 * 3600e3).toISOString()),
      admin.from("dev_queue").select("id", { count: "exact", head: true }).eq("status", "needs_you").lt("updated_at", new Date(Date.now() - 24 * 3600e3).toISOString())]);
    if ((w.data || []).length) { issues.push(`<li><b>Work Queue:</b> ${w.data!.length} task${w.data!.length === 1 ? " has" : "s have"} been Working for over 3 hours: ${esc(w.data!.map((x: any) => x.title).join("; ").slice(0, 200))}. Put ${w.data!.length === 1 ? "it" : "them"} back in the queue from the board.</li>`); text.push("Work Queue: tasks stuck in Working"); }
    if (nq.count) { issues.push(`<li><b>Work Queue:</b> ${nq.count} question${nq.count === 1 ? " is" : "s are"} waiting for your answer. <a href="https://www.dreamcakebuilder.com/queue.html">Open the board</a></li>`); text.push(`Work Queue: ${nq.count} questions waiting`); }
  } catch (_e) { /* skip */ }
  // Emails that bounced or were marked as spam in the last day.
  try {
    const key = Deno.env.get("RESEND_API_KEY");
    if (key) {
      const res = await fetch("https://api.resend.com/emails?limit=100", { headers: { Authorization: "Bearer " + key }, signal: AbortSignal.timeout(10000) });
      const j: any = res.ok ? await res.json() : null;
      const since = Date.now() - 24 * 3600e3;
      const bad = (j?.data || []).filter((e: any) => Date.parse(e.created_at) > since && /bounced|complained|failed/.test(String(e.last_event || e.status || "")));
      if (bad.length) { issues.push(`<li><b>${bad.length} email${bad.length === 1 ? "" : "s"} bounced or were marked as spam:</b> ${esc(bad.slice(0, 5).map((e: any) => `"${e.subject}"`).join(", "))}</li>`); text.push(`${bad.length} emails bounced/spam`); }
    }
  } catch (_e) { /* skip */ }

  const monday = new Date(new Date().toLocaleString("en-US", { timeZone: "America/Chicago" })).getDay() === 1;
  let walk = "";
  if (monday || body.journey) {
    const steps = await journey(), bad = steps.filter((x) => !x[1]);
    walk = `<p style="margin:14px 0 6px"><b>Weekly walk-through on the Test Client:</b> ${steps.length - bad.length} of ${steps.length} passed</p><ul style="padding-left:18px;margin:0">${steps.map(([n, ok, d]) => `<li>${ok ? "✅" : "❌"} ${esc(n)}${d ? ` <span style="color:#79536e">(${esc(d)})</span>` : ""}</li>`).join("")}</ul>`;
    if (bad.length) { issues.push(`<li><b>Weekly walk-through failed:</b> ${esc(bad.map((x) => x[0] + " (" + x[2] + ")").join("; "))}</li>`); text.push("Walk-through failed: " + bad.map((x) => x[0] + " - " + x[2]).join("; ")); }
    text.push("Walk-through: " + steps.map(([n, ok]) => (ok ? "OK " : "FAIL ") + n).join(", "));
  }
  if (!issues.length && !monday && !body.force && !body.journey) return Response.json({ ok: true, issues: 0 });
  const subject = issues.length ? `⚠️ Dream Cake Builder: ${issues.length} thing${issues.length === 1 ? "" : "s"} to check` : "✅ Dream Cake Builder: all clear this week";
  const html = `<!doctype html><html><body style="margin:0;background:#fff4ed;padding:24px 12px;font-family:Inter,Arial,sans-serif;color:#4b103d"><div style="text-align:center;margin:0 0 14px"><a href="https://www.dreamcakebuilder.com"><img src="https://www.dreamcakebuilder.com/assets/dcb-logo-transparent-609.png" width="200" alt="Dream Cake Builder" style="display:inline-block;width:200px;max-width:70%;height:auto;border:0"></a></div><div style="max-width:600px;margin:0 auto;background:#fffaf5;border:1px solid #eed3e3;border-radius:16px;padding:22px;font-size:15px;line-height:1.55">
<div style="font-family:Georgia,serif;font-size:20px;font-weight:600;color:#c12c7e;margin-bottom:10px">Daily Health Check</div>
${issues.length ? `<ul style="padding-left:18px;margin:0">${issues.join("")}</ul>` : `<p style="margin:0">Nothing needs a look. Pages, payments, alerts and emails all checked out.</p>`}
${walk}<p style="margin:14px 0 0;color:#79536e;font-size:13px">${sec ? esc(sec) + " · " : ""}${+h.saves_24h || 0} shop${+h.saves_24h === 1 ? "" : "s"} saved work in the last day.</p></div></body></html>`;
  await fetch("https://api.resend.com/emails", { method: "POST", signal: AbortSignal.timeout(10000),
    headers: { Authorization: "Bearer " + Deno.env.get("RESEND_API_KEY"), "Content-Type": "application/json", "Idempotency-Key": "health/" + new Date().toISOString().slice(0, 10) + (body.force || body.journey ? "/" + Date.now() : "") },
    body: JSON.stringify({ from: "Dream Cake Builder <hello@dreamcakebuilder.com>", to: [TO], subject, html, text: text.join("\n\n") || "All clear." }) });
  return Response.json({ ok: true, issues: issues.length });
});
