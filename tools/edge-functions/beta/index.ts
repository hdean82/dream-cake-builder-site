// beta: the Dream Cake Builder beta program.
// Public:   apply                      ask to join (every field required)
// Tester:   check, setup, me, board, report, vote, track   (identified by their beta link code, or their signed-in account)
//           setup = choose a password the first time they open their invite link (only while their account has none)
// Admin:    admin_*                    (signed in as a site admin)
import { createClient } from "npm:@supabase/supabase-js@2";

const SITE = "https://www.dreamcakebuilder.com";
const ORIGINS = [SITE, "https://dreamcakebuilder.com"];
const SUPPORT = "support@dreamcakebuilder.com";
const KINDS = ["bug", "works", "idea", "question"];
const AREAS = ["Studio", "Orders", "Calendar", "Client review link", "Home page", "Account and sign-in", "Emails", "Something else"];
const STATUSES = ["sent", "reviewing", "in_progress", "completed", "wontfix"];
const CAKES = ["Wedding", "Birthday", "Kids and baby", "Sculpted and 3D", "Cupcakes and treats", "Cookies", "Holiday and seasonal", "Something else"];
const DEVICES = ["Phone", "Tablet", "Computer", "A mix"];
// Questions that help us pick a well-rounded beta team.
const Q = {
  tech: ["I keep it simple", "I'm comfortable", "I love trying new tech"],
  orders: ["Instagram or Facebook messages", "Texts and calls", "Email", "Paper or a notebook", "A website form", "Another baking app"],
  wants: ["Easy to learn", "Fast on my phone", "Saves me time", "Looks beautiful", "Impresses my clients", "Helps me price cakes", "Lots of features"],
  show: ["Sketches", "Photos of other cakes", "Digital mockups", "I describe it in words", "Something else"],
  volume: ["1-5", "6-15", "16-40", "More than 40"],
  time: ["About 15 minutes", "About 30 minutes", "An hour or more"],
};
const QL: Record<string, string> = { place: "Where", tech: "With apps", orders: "Takes orders by", wants: "Wants most", show: "Shows designs with", volume: "Cakes a month", time: "Feedback time a week", app: "Other app" };
// What we'd love beta artists to try (same list as the beta page).
const TESTS: [string, string][] = [
  ["Design a cake in the Studio", "Start from a theme or a blank cake. Try tiers, colors, toppers and text."],
  ["Send a design for approval", "Send the link to a client, or to yourself, and tap Approve or Request Changes."],
  ["Take a cake request", "Share your order form link or put it on your website, then send a test request."],
  ["Turn it into a quote and an order", "Add the cake, flavors and price, then save it as an order with a deposit."],
  ["Send the quote or invoice link", "See what your client sees. If you connect Square or Stripe, try a small payment."],
  ["Run a busy week", "Use the Calendar and Kitchen views to plan baking and pickups."],
  ["Try every device you use", "Phone, tablet and computer. Tell us where it feels slow or cramped."],
  ["Tell us what's missing", "Anything you still do on paper or in another app is worth a report."],
];
const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });

const cors = (o: string | null) => ({ "Access-Control-Allow-Origin": o && ORIGINS.includes(o) ? o : SITE, "Access-Control-Allow-Headers": "content-type, authorization", "Access-Control-Allow-Methods": "POST, OPTIONS", "Vary": "Origin" });
const esc = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
const clean = (v: unknown, max: number) => typeof v === "string" ? v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").trim().slice(0, max) : "";
const isEmail = (s: string) => /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(s) && s.length <= 254;
const first = (n: string | null) => (n || "A tester").split(" ")[0];
const newCode = () => { const a = "abcdefghjkmnpqrstuvwxyz23456789", b = crypto.getRandomValues(new Uint8Array(10)); return [...b].map(x => a[x % a.length]).join(""); };
const pick = (v: unknown, list: string[]) => { const s = clean(v, 60); return list.includes(s) ? s : ""; };
const picks = (v: unknown, list: string[], max = 99) => [...new Set((Array.isArray(v) ? v : []).map(x => clean(x, 60)).filter(x => list.includes(x)))].slice(0, max);
const ansText = (a: Record<string, unknown>) => Object.entries(QL).filter(([k]) => a[k] && String(a[k]).length).map(([k, l]) => [l, Array.isArray(a[k]) ? (a[k] as string[]).join(", ") : String(a[k])] as [string, string]);

async function ipHash(req: Request) {
  const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "unknown";
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("beta:" + ip + Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!.slice(-12)));
  return [...new Uint8Array(d)].slice(0, 12).map(b => b.toString(16).padStart(2, "0")).join("");
}
async function recent(t: string, ih: string, minutes: number) {
  const { count } = await admin.from(t).select("id", { count: "exact", head: true }).eq("ip_hash", ih).gte("created_at", new Date(Date.now() - minutes * 60000).toISOString());
  return count ?? 0;
}
async function mail(to: string[], subject: string, html: string, text: string, replyTo?: string, key?: string) {
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: "Bearer " + Deno.env.get("RESEND_API_KEY"), "Content-Type": "application/json", ...(key ? { "Idempotency-Key": key } : {}) },
    body: JSON.stringify({ from: "Dream Cake Builder <hello@dreamcakebuilder.com>", to, subject: subject.slice(0, 150), html, text, ...(replyTo ? { reply_to: replyTo } : {}) }),
  }).catch(() => null);
  return !!(r && r.ok);
}
const log = (tester_id: number | null, kind: string, detail = "", report_id: number | null = null) => admin.from("beta_activity").insert({ tester_id, kind, detail: detail.slice(0, 500), report_id });
const table = (rows: [string, string][]) => `<table style="font-size:15px">${rows.map(([k, v]) => `<tr><td style="padding:4px 12px 4px 0;color:#8a6a80;vertical-align:top">${k}</td><td style="padding:4px 0">${v}</td></tr>`).join("")}</table>`;
const LIGHT = `<head><meta name="color-scheme" content="light only"><meta name="supported-color-schemes" content="light only"><style>:root{color-scheme:light only;supported-color-schemes:light only}</style></head>`;
const shell = (inner: string) => `<!doctype html><html>${LIGHT}<body style="margin:0;background:#fff4ed;font-family:Helvetica,Arial,sans-serif;color:#4b103d">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#fff4ed"><tr><td align="center" style="padding:20px 12px">
<table role="presentation" width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;background:#fff;border:1px solid #eed3e3;border-radius:18px;overflow:hidden">
<tr><td><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td bgcolor="#f77fbd" height="6" style="height:6px;font-size:1px;line-height:6px">&nbsp;</td><td bgcolor="#ffd458" height="6" style="height:6px;font-size:1px;line-height:6px">&nbsp;</td><td bgcolor="#77d8cf" height="6" style="height:6px;font-size:1px;line-height:6px">&nbsp;</td><td bgcolor="#b798e6" height="6" style="height:6px;font-size:1px;line-height:6px">&nbsp;</td><td bgcolor="#ffad7d" height="6" style="height:6px;font-size:1px;line-height:6px">&nbsp;</td><td bgcolor="#6fb6ef" height="6" style="height:6px;font-size:1px;line-height:6px">&nbsp;</td></tr></table></td></tr>
<tr><td align="center" bgcolor="#fff8e8" style="padding:18px 20px 12px;background:#fff8e8"><a href="${SITE}"><img src="${SITE}/assets/dcb-logo-transparent-609.png" width="230" alt="Dream Cake Builder" style="display:block;width:230px;max-width:80%;height:auto;margin:0 auto;border:0"></a></td></tr>${inner}
<tr><td><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td bgcolor="#f77fbd" height="6" style="height:6px;font-size:1px;line-height:6px">&nbsp;</td><td bgcolor="#ffd458" height="6" style="height:6px;font-size:1px;line-height:6px">&nbsp;</td><td bgcolor="#77d8cf" height="6" style="height:6px;font-size:1px;line-height:6px">&nbsp;</td><td bgcolor="#b798e6" height="6" style="height:6px;font-size:1px;line-height:6px">&nbsp;</td><td bgcolor="#ffad7d" height="6" style="height:6px;font-size:1px;line-height:6px">&nbsp;</td><td bgcolor="#6fb6ef" height="6" style="height:6px;font-size:1px;line-height:6px">&nbsp;</td></tr></table></td></tr>
</table></td></tr></table></body></html>`;
const btn = (href: string, label: string) => `<a href="${href}" style="display:inline-block;background:#c12c7e;color:#fff;text-decoration:none;padding:13px 24px;border-radius:10px;font-weight:600;font-size:15px">${label}</a>`;
const row = (h: string, pad = "10px 24px 0") => `<tr><td style="padding:${pad};font-size:15.5px;line-height:1.6;color:#5d3352">${h}</td></tr>`;

function inviteEmail(name: string, code: string, trial = false) {
  const link = `${SITE}/beta?code=${code}`, f = first(name);
  const tests = `<ol style="margin:6px 0 0;padding-left:22px">${TESTS.map(([a, b]) => `<li style="margin:0 0 6px"><b>${esc(a)}.</b> ${esc(b)}</li>`).join("")}</ol>`;
  const html = shell(`<tr><td style="padding:10px 24px 0"><h1 style="margin:0;font:600 28px/1.15 Georgia,serif">You're in the beta, ${esc(f)}!</h1></td></tr>
${trial ? row("<b>Your 14 days free start now.</b> No card needed. Use everything, including Studio, Orders and your website. Before day 14 ends you pick a plan, and as a beta artist you keep the founding price for life.") : ""}
${row("Thank you for helping us shape Dream Cake Builder. You're one of a small group of cake artists getting early access. Use it for real cakes, and tell us anything that's confusing, broken or missing.")}
<tr><td style="padding:16px 24px 6px">${btn(link, "Create Your Password")}</td></tr>
${row("That button takes you to choose a password for your Dream Cake Builder account (it uses this email address). Once it's set, you're signed in and can open the Studio and Orders right away. Next time, sign in from the Account page with your email and password.")}
${row(`<b style="color:#4b103d;font-size:17px">What to Expect</b><br>The beta runs for 30 days. After that, we'll look at where things are and decide whether to keep testing or launch. It's still being built, so things will change and sometimes break. Keep your own copy of important order details for now. Most of all, tell us what's working well and what isn't: both help. We read everything, and you'll hear back when a fix is done. As a beta artist, you keep the founding price for as long as your account stays active.`, "18px 24px 0")}
${row(`<b style="color:#4b103d;font-size:17px">What We'd Love You to Test</b>${tests}`, "16px 24px 0")}
${row("Open the same link once on each other phone, tablet or computer you use. A <b>Give Feedback</b> button sits in the corner of every page, including the Studio, and your <b>Beta Board</b> shows everything that's been sent and where it stands.")}
<tr><td style="padding:16px 24px 20px;font-size:12px;color:#8a6a80">This link is just for you, so please don't share it. Questions? Reply to this email.</td></tr>`);
  const text = `You're in the beta, ${f}!\n\n${trial ? "Your 14 days free start now. No card needed. Before day 14 ends you pick a plan, and as a beta artist you keep the founding price for life.\n\n" : ""}Create your password here, then you're signed in:\n${link}\n\nYour Dream Cake Builder account uses this email address. Next time, sign in from the Account page with your email and password.\n\nWHAT TO EXPECT\nThe beta runs for 30 days. After that, we'll look at where things are and decide whether to keep testing or launch. It's still being built, so things will change and sometimes break. Keep your own copy of important order details for now. Most of all, tell us what's working well and what isn't: both help. We read everything, and you'll hear back when a fix is done. As a beta artist, you keep the founding price for as long as your account stays active.\n\nWHAT WE'D LOVE YOU TO TEST\n${TESTS.map(([a, b], i) => `${i + 1}. ${a}. ${b}`).join("\n")}\n\nOpen the same link once on each other device you use. A "Give Feedback" button sits in the corner of every page, including the Studio, and your Beta Board shows everything that's been sent and where it stands: ${SITE}/beta-board\n\nThis link is just for you, so please don't share it.`;
  return { html, text };
}
function doneEmail(name: string, id: number, title: string, note: string) {
  const html = shell(`<tr><td style="padding:10px 24px 0"><h1 style="margin:0;font:600 26px/1.2 Georgia,serif">💗 Done, ${esc(first(name))}!</h1></td></tr>
${row(`Your report <b>#${id}: ${esc(title)}</b> is completed.`)}${note ? row(`<b>From the team:</b> ${esc(note)}`) : ""}
<tr><td style="padding:16px 24px 20px">${btn(SITE + "/beta-board", "See Your Beta Board")}</td></tr>`);
  return { html, text: `Done! Your report #${id}: ${title} is completed.${note ? "\n\nFrom the team: " + note : ""}\n\nSee your Beta Board: ${SITE}/beta-board` };
}


// Makes the account, the beta record and the invite email. trial = a 14-day free trial that ends by itself.
async function inviteTester(email: string, nameIn: string, appId: number | null, trial: boolean, noSend: boolean) {
  const { data: app } = appId ? await admin.from("beta_applications").select("*").eq("id", appId).maybeSingle() : { data: null };
  const name = nameIn || app?.name || "";
  const profile = { business: app?.business || null, social: app?.social || null, cakes: app?.cakes || null, devices: app?.devices || null };
  const ends = trial ? new Date(Date.now() + 14 * 86400000).toISOString() : null;
  let user = await findUser(email);
  if (!user) { const c = await admin.auth.admin.createUser({ email, email_confirm: true, user_metadata: { name, beta: true, ...profile } }); user = c.data?.user || null; }
  else await admin.auth.admin.updateUserById(user.id, { user_metadata: { ...(user.user_metadata || {}), name: (user.user_metadata as Record<string, unknown>)?.name || name, beta: true, ...profile } });
  const ans = app?.answers && Object.keys(app.answers).length ? { answers: app.answers } : {};
  let { data: t } = await admin.from("beta_testers").select("id,code,name").eq("email", email).maybeSingle();
  if (!t) { const ins = await admin.from("beta_testers").insert({ email, name, code: newCode(), application_id: appId, user_id: user?.id || null, trial_ends: ends, ...profile, ...ans }).select("id,code,name").single(); if (ins.error) return { ok: false, error: "Couldn't add them." } as any; t = ins.data; }
  else await admin.from("beta_testers").update({ active: true, user_id: user?.id || null, ...(trial ? {} : { trial_ends: null }), ...Object.fromEntries(Object.entries(profile).filter(([, v]) => v)), ...ans }).eq("id", t.id);
  if (appId) { await admin.from("beta_applications").update({ status: "invited", user_id: user?.id || null }).eq("id", appId); }
  await log(t!.id, "invited", trial ? "Joined with a 14-day free trial" : "Invited to the beta");
  const m = inviteEmail(t!.name || name, t!.code, trial);
  const emailed = noSend ? false : await mail([email], trial ? "Your 14 days free start now 🎂" : "You're in the Dream Cake Builder beta 🎂", m.html, m.text, SUPPORT, "beta-invite/" + t!.id + "/" + Date.now());
  return { ok: true, link: `${SITE}/beta?code=${t!.code}`, emailed } as any;
}

// Trial reminders (hourly, from the database cron): 4 days left, 1 day left, and once after it ends.
function trialEmail(name: string, kind: "d4" | "d1" | "end") {
  const f = first(name), link = SITE + "/pricing";
  const head = kind === "end" ? `Your free 14 days ended, ${esc(f)}` : kind === "d1" ? `1 day left, ${esc(f)}` : `4 days left, ${esc(f)}`;
  const body = kind === "end"
    ? "Your free trial has ended, so Orders and the Studio are paused. Pick a plan and everything is right back, with all your cakes, orders and customers just as you left them. As a beta artist you keep the founding price for life."
    : `Your free trial ends in ${kind === "d1" ? "about a day" : "4 days"}. Pick a plan any time before then so nothing pauses. Your cakes, orders and customers stay exactly as they are, and as a beta artist you keep the founding price for life.`;
  const html = shell(`<tr><td style="padding:10px 24px 0"><h1 style="margin:0;font:600 26px/1.2 Georgia,serif">${head}</h1></td></tr>
${row(body)}
<tr><td style="padding:16px 24px 6px">${btn(link, "Choose My Plan")}</td></tr>
${row("Not sure which plan fits? The pricing page shows what each one includes. Questions? Just reply to this email.", "10px 24px 22px")}`);
  return { html, text: `${head}\n\n${body}\n\nChoose your plan: ${link}\n\nQuestions? Just reply to this email.` };
}
async function trialSweep() {
  const { data } = await admin.from("beta_testers").select("id,email,name,user_id,trial_ends,trial_mail").eq("active", true).not("trial_ends", "is", null).gte("trial_ends", new Date(Date.now() - 3 * 86400000).toISOString());
  let sent = 0;
  for (const t of (data || []) as any[]) {
    const left = (new Date(t.trial_ends).getTime() - Date.now()) / 86400000;
    const kind = left <= 0 ? "end" : left <= 1 ? "d1" : left <= 4 ? "d4" : null;
    if (!kind || (t.trial_mail || {})[kind]) continue;
    // Skip anyone who already picked a plan (their billing subscription is active or trialing).
    const { data: sub } = t.user_id ? await admin.from("billing_subscriptions").select("status").eq("user_id", t.user_id).in("status", ["active", "trialing", "past_due"]).limit(1) : { data: [] };
    if (sub && sub.length) { await admin.from("beta_testers").update({ trial_mail: { ...(t.trial_mail || {}), [kind]: "has-plan" } }).eq("id", t.id); continue; }
    const m = trialEmail(t.name || "", kind);
    const subject = kind === "end" ? "Your free 14 days have ended" : kind === "d1" ? "1 day left of your free trial" : "4 days left of your free trial";
    const ok = await mail([t.email], subject, m.html, m.text, SUPPORT, `beta-trial/${t.id}/${kind}`);
    if (ok) { await admin.from("beta_testers").update({ trial_mail: { ...(t.trial_mail || {}), [kind]: new Date().toISOString() } }).eq("id", t.id); await log(t.id, "trial_" + kind, "Trial reminder emailed"); sent++; }
  }
  return sent;
}

async function tester(req: Request, b: Record<string, unknown>) {
  const code = clean(b.code, 40).toLowerCase();
  if (code) { const { data } = await admin.from("beta_testers").select("*").eq("code", code).maybeSingle(); if (data?.active) return data; }
  const tok = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  if (tok) {
    const { data: u } = await admin.auth.getUser(tok);
    if (u?.user?.id) { const { data } = await admin.from("beta_testers").select("*").eq("user_id", u.user.id).maybeSingle(); if (data?.active) return data; }
  }
  return null;
}
// The tester's account, and whether they still need to choose a password (never signed in, none chosen yet).
async function accountFor(t: any) {
  if (!t?.user_id) return null;
  const { data } = await admin.auth.admin.getUserById(t.user_id);
  const u = data?.user;
  if (!u) return null;
  const needs = !(u.user_metadata as Record<string, unknown>)?.pw_set && !u.last_sign_in_at;
  return { user: u, needs };
}
async function isAdmin(req: Request) {
  const tok = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  if (!tok) return false;
  const { data: u } = await admin.auth.getUser(tok);
  if (!u?.user?.id) return false;
  const { data } = await admin.from("site_admins").select("user_id").eq("user_id", u.user.id).maybeSingle();
  return !!data;
}
async function findUser(email: string) {
  for (let page = 1; page <= 10; page++) {
    const { data } = await admin.auth.admin.listUsers({ page, perPage: 200 });
    const u = data?.users?.find(x => (x.email || "").toLowerCase() === email);
    if (u) return u;
    if (!data?.users || data.users.length < 200) break;
  }
  return null;
}
async function boardRows() {
  const [{ data: reps }, { data: votes }, { data: ts }] = await Promise.all([
    admin.from("bug_reports").select("id,created_at,updated_at,tester_id,kind,title,area,what,expected,status,team_note").order("created_at", { ascending: false }).limit(600),
    admin.from("bug_votes").select("report_id,tester_id"),
    admin.from("beta_testers").select("id,name")]);
  const names = Object.fromEntries((ts || []).map(t => [t.id, first(t.name)]));
  const count: Record<number, number> = {};
  (votes || []).forEach(v => count[v.report_id] = (count[v.report_id] || 0) + 1);
  return { reps: reps || [], votes: votes || [], names, count };
}

Deno.serve(async req => {
  const origin = req.headers.get("origin");
  const H = { ...cors(origin), "Content-Type": "application/json" };
  const out = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: H });
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors(origin) });
  if (req.method !== "POST") return out(405, { ok: false });
  if (origin && !ORIGINS.includes(origin)) return out(403, { ok: false, error: "Send this from dreamcakebuilder.com." });
  const b = await req.json().catch(() => null) as Record<string, unknown> | null;
  if (!b || typeof b !== "object") return out(400, { ok: false, error: "Something was missing. Please try again." });
  const action = clean(b.action, 30);
  if (action === "trial_sweep") {
    const sec = String(req.headers.get("x-cron-secret") || "");
    if (origin || sec.length < 32 || (await admin.rpc("shop_check_cron_secret", { p_secret: sec })).data !== true) return out(403, { ok: false });
    return out(200, { ok: true, sent: await trialSweep() });
  }

  // ---------- apply ----------
  if (action === "apply") {
    if (clean(b.website, 200)) return out(200, { ok: true });
    // Bot check (Cloudflare Turnstile): a one-time pass from the form-pass function, required once switched on.
    const pk = await admin.rpc("form_pass_take", { p_pass: clean(b.pass, 40) || null, p_form: "beta" });
    if (pk.data !== true) return out(403, { ok: false, error: "Please confirm you're not a robot, then send again." });
    const name = clean(b.name, 100), email = clean(b.email, 254).toLowerCase(), business = clean(b.business, 120), social = clean(b.social, 200), devices = clean(b.devices, 40), why = clean(b.why, 1500);
    const cakes = (Array.isArray(b.cakes) ? b.cakes : []).map(x => clean(x, 40)).filter(x => CAKES.includes(x));
    const answers = {
      place: clean(b.place, 80), tech: pick(b.tech, Q.tech), orders: picks(b.orders, Q.orders), app: clean(b.app, 80),
      wants: picks(b.wants, Q.wants, 3), show: pick(b.show, Q.show), volume: pick(b.volume, Q.volume), time: pick(b.time, Q.time),
    };
    if (!name) return out(400, { ok: false, error: "Add your name." });
    if (!isEmail(email)) return out(400, { ok: false, error: "Check your email address." });
    if (!business) return out(400, { ok: false, error: "Add your business name." });
    if (!social) return out(400, { ok: false, error: "Add your Instagram or website." });
    if (!answers.place) return out(400, { ok: false, error: "Add your city and state." });
    if (!cakes.length) return out(400, { ok: false, error: "Pick at least one kind of cake you make." });
    if (!answers.volume) return out(400, { ok: false, error: "Pick about how many cakes you make a month." });
    if (!DEVICES.includes(devices)) return out(400, { ok: false, error: "Pick what you'll use it on." });
    if (!answers.tech) return out(400, { ok: false, error: "Pick how you feel about apps." });
    if (!answers.orders.length) return out(400, { ok: false, error: "Pick how you take orders today." });
    if (!answers.show) return out(400, { ok: false, error: "Pick how you show clients a design today." });
    if (!answers.wants.length) return out(400, { ok: false, error: "Pick what matters most to you in an app." });
    if (!answers.time) return out(400, { ok: false, error: "Pick how much time you could give us each week." });
    if (why.length < 10) return out(400, { ok: false, error: "Tell us a little about why you'd like to try it." });
    const ih = await ipHash(req);
    if (await recent("beta_applications", ih, 60) >= 3) return out(429, { ok: false, error: "We already have your request. We'll be in touch." });
    const { data: dup } = await admin.from("beta_applications").select("id").eq("email", email).maybeSingle();
    if (dup) return out(200, { ok: true });
    const { data: r, error } = await admin.from("beta_applications").insert({ name, email, business, social, cakes: cakes.join(", "), devices, why, answers, ip_hash: ih }).select("id").single();
    if (error) return out(500, { ok: false, error: "Your request couldn't be sent. Please email " + SUPPORT + "." });
    const extra = ansText(answers);
    await mail([SUPPORT], `Beta request: ${name} (${business})`,
      `<div style="font-family:Helvetica,Arial,sans-serif;color:#4b103d"><h2 style="font:600 20px Georgia,serif">New beta request</h2>${table([["Name", esc(name)], ["Email", esc(email)], ["Business", esc(business)], ["Instagram or website", esc(social)], ["Cakes they make", esc(cakes.join(", "))], ["Uses", esc(devices)], ...extra.map(([k, v]) => [k, esc(v)] as [string, string]), ["Why", esc(why)]])}<p style="color:#8a6a80;font-size:13px">Invite them from ${SITE}/beta-admin. Request #${r.id}.</p></div>`,
      `New beta request\n\n${name} <${email}>\n${business}\n${social}\nCakes: ${cakes.join(", ")}\nUses: ${devices}\n${extra.map(([k, v]) => k + ": " + v).join("\n")}\nWhy: ${why}\n\nInvite them from ${SITE}/beta-admin`, email, "beta-apply/" + r.id);
    // Open sign-up: everyone who applies gets in at once with 14 days free.
    await inviteTester(email, name, r.id, true, false);
    return out(200, { ok: true });
  }

  // ---------- tester ----------
  if (["check", "setup", "me", "board", "report", "vote", "track"].includes(action)) {
    const t = await tester(req, b);
    if (!t) return out(403, { ok: false, error: "This beta link isn't active. Email " + SUPPORT + " and we'll sort it out." });
    if (action === "check") {
      if (!t.last_seen) await log(t.id, "joined", "Opened their beta link for the first time");
      await admin.from("beta_testers").update({ last_seen: new Date().toISOString() }).eq("id", t.id);
      const a = clean(b.code, 40) ? await accountFor(t) : null;
      return out(200, { ok: true, name: first(t.name), needs_password: !!a?.needs, email: a ? a.user.email : undefined });
    }
    if (action === "setup") {
      if (!clean(b.code, 40)) return out(400, { ok: false, error: "Open the link from your invite email." });
      const pw = typeof b.password === "string" ? b.password : "";
      if (pw.length < 8 || pw.length > 72) return out(400, { ok: false, error: "Use at least 8 characters." });
      const a = await accountFor(t);
      if (!a) return out(409, { ok: false, error: "Your account isn't ready yet. Email " + SUPPORT + " and we'll sort it out." });
      if (!a.needs) return out(409, { ok: false, error: "You've already set up your account. Sign in on the Account page, or use Forgot password.", signin: true, email: a.user.email });
      const upd = await admin.auth.admin.updateUserById(a.user.id, { password: pw, user_metadata: { ...(a.user.user_metadata || {}), pw_set: true } });
      if (upd.error) return out(400, { ok: false, error: /weak|short|pwned|password/i.test(upd.error.message) ? "Please pick a stronger password." : "Your password couldn't be saved. Please try again." });
      await log(t.id, "account", "Created their password");
      return out(200, { ok: true, email: a.user.email });
    }
    if (action === "track") {
      const page = clean(b.page, 200);
      if (page) {
        const { data: last } = await admin.from("beta_activity").select("id").eq("tester_id", t.id).eq("kind", "visit").eq("detail", page).gte("at", new Date(Date.now() - 6 * 3600e3).toISOString()).limit(1);
        if (!last?.length) await log(t.id, "visit", page);
        await admin.from("beta_testers").update({ last_seen: new Date().toISOString() }).eq("id", t.id);
      }
      return out(200, { ok: true });
    }
    if (action === "me" || action === "board") {
      const { reps, votes, names, count } = await boardRows();
      const mine = new Set(votes.filter(v => v.tester_id === t.id).map(v => v.report_id));
      const list = reps.map(r => ({ id: r.id, created_at: r.created_at, updated_at: r.updated_at, kind: r.kind, title: r.title || r.what.slice(0, 80), area: r.area || "", what: r.what, expected: r.expected || "", status: r.status, team_note: r.team_note || "", by: names[r.tester_id] || "A tester", mine: r.tester_id === t.id, votes: count[r.id] || 0, voted: mine.has(r.id) }));
      return out(200, { ok: true, me: { name: first(t.name), id: t.id }, reports: list, areas: AREAS });
    }
    if (action === "vote") {
      const id = Number(b.id);
      const { data: r } = await admin.from("bug_reports").select("id,tester_id,title").eq("id", id).maybeSingle();
      if (!r) return out(404, { ok: false, error: "That report isn't there anymore." });
      if (r.tester_id === t.id) return out(400, { ok: false, error: "That's your own report." });
      const { data: v } = await admin.from("bug_votes").select("report_id").eq("report_id", id).eq("tester_id", t.id).maybeSingle();
      if (v) { await admin.from("bug_votes").delete().eq("report_id", id).eq("tester_id", t.id); }
      else { await admin.from("bug_votes").insert({ report_id: id, tester_id: t.id }); await log(t.id, "me_too", `Me too on #${id}: ${r.title || ""}`, id); }
      return out(200, { ok: true, voted: !v });
    }
    // report
    const kind = KINDS.includes(String(b.kind)) ? String(b.kind) : "", title = clean(b.title, 140), area = clean(b.area, 60), what = clean(b.what, 4000), expected = clean(b.expected, 2000), page = clean(b.page, 500), device = clean(b.device, 500);
    if (!kind) return out(400, { ok: false, error: "Pick what kind of report this is." });
    if (title.length < 4) return out(400, { ok: false, error: "Give your report a short title." });
    if (!AREAS.includes(area)) return out(400, { ok: false, error: "Pick where it happened." });
    if (what.length < 10) return out(400, { ok: false, error: "Tell us a little more about what happened." });
    if (kind !== "works" && expected.length < 3) return out(400, { ok: false, error: kind === "bug" ? "Tell us what you expected to happen." : "Tell us what would make it better." });
    const ih = await ipHash(req);
    if (await recent("bug_reports", ih, 60) >= 20) return out(429, { ok: false, error: "That's a lot of reports in an hour. Please email the rest to " + SUPPORT + "." });
    const { data: r, error } = await admin.from("bug_reports").insert({ tester_id: t.id, kind, title, area, what, expected, page, device, ip_hash: ih }).select("id").single();
    if (error) return out(500, { ok: false, error: "Your report couldn't be sent. Please email " + SUPPORT + "." });
    await log(t.id, "report", `Sent #${r.id}: ${title}`, r.id);
    const label = ({ bug: "problem", works: "what's working", idea: "idea", question: "question" } as Record<string, string>)[kind];
    await mail([SUPPORT], `Beta ${label} #${r.id}: ${title}`,
      `<div style="font-family:Helvetica,Arial,sans-serif;color:#4b103d;line-height:1.55"><h2 style="font:600 20px Georgia,serif">Beta ${label} #${r.id}: ${esc(title)}</h2>${table([["From", `${esc(t.name || "")} &lt;${esc(t.email)}&gt;`], ["Where", esc(area)], ["Page", esc(page)], ["Device", esc(device)]])}<div style="margin-top:12px;padding:12px 14px;background:#fff4f8;border:1px solid #eed3e3;border-radius:10px;white-space:pre-wrap">${esc(what)}</div>${expected ? `<p><b>${kind === "bug" ? "They expected" : kind === "works" ? "Why it helps" : "What would help"}:</b> ${esc(expected)}</p>` : ""}<p style="color:#8a6a80;font-size:13px">Update its status at ${SITE}/beta-admin.</p></div>`,
      `Beta ${label} #${r.id}: ${title}\nFrom: ${t.name} <${t.email}>\nWhere: ${area}\nPage: ${page}\n\n${what}\n\nExpected: ${expected}`, t.email, "beta-report/" + r.id);
    return out(200, { ok: true, id: r.id });
  }

  // ---------- admin ----------
  if (action.startsWith("admin_")) {
    if (!(await isAdmin(req))) return out(401, { ok: false, error: "Sign in with the owner account to manage the beta." });
    if (action === "admin_list") {
      const [{ reps, names, count }, a, t, act] = await Promise.all([boardRows(),
        admin.from("beta_applications").select("id,created_at,name,email,business,social,cakes,devices,why,status,answers").order("created_at", { ascending: false }).limit(300),
        admin.from("beta_testers").select("id,created_at,email,name,code,active,last_seen,user_id,business,social,cakes,devices,answers").order("created_at", { ascending: false }).limit(300),
        admin.from("beta_activity").select("id,at,tester_id,kind,detail,report_id").order("at", { ascending: false }).limit(300)]);
      return out(200, { ok: true, applications: a.data || [], testers: t.data || [], reports: reps.map(r => ({ ...r, by: names[r.tester_id] || "", votes: count[r.id] || 0 })), activity: act.data || [], labels: QL });
    }
    if (action === "admin_history") {
      const id = Number(b.id);
      const { data } = await admin.from("beta_activity").select("id,at,kind,detail,report_id").eq("tester_id", id).order("at", { ascending: false }).limit(500);
      return out(200, { ok: true, activity: data || [] });
    }
    if (action === "admin_invite") {
      const email = clean(b.email, 254).toLowerCase(), appId = Number(b.application_id) || null;
      if (!isEmail(email)) return out(400, { ok: false, error: "Check the email address." });
      const r = await inviteTester(email, clean(b.name, 100), appId, false, b.send === false);
      if (!r.ok) return out(500, { ok: false, error: r.error });
      return out(200, { ok: true, link: r.link, emailed: r.emailed });
    }
    if (action === "admin_tester") { const id = Number(b.id); await admin.from("beta_testers").update({ active: !!b.active }).eq("id", id); await log(id, b.active ? "resumed" : "paused", b.active ? "Beta access turned back on" : "Beta access paused"); return out(200, { ok: true }); }
    if (action === "admin_app") { const s = ["new", "invited", "declined"].includes(String(b.status)) ? b.status : "new"; await admin.from("beta_applications").update({ status: s }).eq("id", Number(b.id)); return out(200, { ok: true }); }
    if (action === "admin_report") {
      const id = Number(b.id), status = STATUSES.includes(String(b.status)) ? String(b.status) : null, note = typeof b.team_note === "string" ? clean(b.team_note, 2000) : null;
      const { data: r } = await admin.from("bug_reports").select("id,tester_id,title,status,team_note").eq("id", id).maybeSingle();
      if (!r) return out(404, { ok: false, error: "That report isn't there anymore." });
      const patch: Record<string, unknown> = { updated_at: new Date().toISOString() };
      if (status) patch.status = status; if (note !== null) patch.team_note = note;
      await admin.from("bug_reports").update(patch).eq("id", id);
      if (status && status !== r.status) await log(r.tester_id, "status", `#${id} is now ${status.replace("_", " ")}`, id);
      if (note !== null && note !== (r.team_note || "")) await log(r.tester_id, "team_note", `Team note on #${id}`, id);
      if (status === "completed" && r.status !== "completed") {
        const { data: t } = await admin.from("beta_testers").select("name,email").eq("id", r.tester_id).maybeSingle();
        if (t?.email) { const m = doneEmail(t.name || "", id, r.title || "Your report", note ?? r.team_note ?? ""); await mail([t.email], `💗 Done: ${r.title || "your report"}`, m.html, m.text, SUPPORT, "beta-done/" + id); }
      }
      return out(200, { ok: true });
    }
  }
  return out(400, { ok: false, error: "Unknown request." });
});
