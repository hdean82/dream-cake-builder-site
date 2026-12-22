// beta: the Dream Cake Builder beta program.
// Public:   apply                      ask to join (every field required)
// Tester:   check, setup, me, board, report, vote, track   (identified by their beta link code, or their signed-in account)
//           setup = choose a password the first time they open their invite link (only while their account has none)
// Admin:    admin_*                    (signed in as a site admin)
import { createClient } from "npm:@supabase/supabase-js@2";
import { dcbShell, dcbFirst } from "./dcb.ts";

const SITE = "https://www.dreamcakebuilder.com";
const ORIGINS = [SITE, "https://dreamcakebuilder.com"];
const SUPPORT = "support@dreamcakebuilder.com";
const KINDS = ["bug", "works", "idea", "question"];
const AREAS = ["Studio", "Orders", "Calendar", "Website", "Client Review Link", "Home Page", "Account and Sign-In", "Emails", "Something Else"];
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
const first = (n: string | null, email?: string) => dcbFirst(n, email);
const hi = (n: string | null, email?: string, word = "Hi") => { const f = first(n, email); return f ? `${word}, ${esc(f)}` : `${word} there`; };
const newCode = () => { const a = "abcdefghjkmnpqrstuvwxyz23456789", b = crypto.getRandomValues(new Uint8Array(10)); return [...b].map(x => a[x % a.length]).join(""); };
const pick = (v: unknown, list: string[]) => { const s = clean(v, 60); return list.includes(s) ? s : ""; };
const picks = (v: unknown, list: string[], max = 99) => [...new Set((Array.isArray(v) ? v : []).map(x => clean(x, 60)).filter(x => list.includes(x)))].slice(0, max);
const ansText = (a: Record<string, unknown>) => Object.entries(QL).filter(([k]) => a[k] && String(a[k]).length).map(([k, l]) => [l, Array.isArray(a[k]) ? (a[k] as string[]).join(", ") : String(a[k])] as [string, string]);

async function ipHash(req: Request) {
  const ip = (req.headers.get("cf-connecting-ip") || (req.headers.get("x-forwarded-for") || "").split(",").pop() || "").trim() || "unknown";
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("beta:" + ip + Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!.slice(-12)));
  return [...new Uint8Array(d)].slice(0, 12).map(b => b.toString(16).padStart(2, "0")).join("");
}
const BAD = new Map<string, number[]>();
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
// Same look as every Dream email (_shared/dcb.ts: pink sprinkle header with the mascot, frosting drips, sprinkle footer).
const shell = (inner: string) => dcbShell(inner.replace(/<td style="padding:/g, '<td bgcolor="#fffaf9" style="background:#fffaf9;padding:'));
const btn = (href: string, label: string) => `<a href="${href}" style="display:inline-block;background:#c12c7e;color:#fff;text-decoration:none;padding:13px 24px;border-radius:10px;font-weight:600;font-size:15px">${label}</a>`;
const row = (h: string, pad = "10px 28px 0") => `<tr><td style="padding:${pad};font-size:15.5px;line-height:1.65;color:#79536e">${h}</td></tr>`;

function inviteEmail(name: string, code: string, trial = false) {
  const link = `${SITE}/beta?code=${code}`, f = first(name);
  const tests = `<ol style="margin:6px 0 0;padding-left:22px">${TESTS.map(([a, b]) => `<li style="margin:0 0 6px"><b>${esc(a)}.</b> ${esc(b)}</li>`).join("")}</ol>`;
  const open = trial
    ? "<b>Your 14 days free start now.</b> No card needed. Use everything, including the Studio, Orders and your website. We'll email you before day 14 so you can pick a plan."
    : "<b>You have free access to everything,</b> including the Studio, Orders and your website.";
  const html = shell(`<tr><td style="padding:10px 24px 0"><h1 style="margin:0;font:500 30px/1.16 Fraunces,Georgia,serif">${f ? `Welcome, ${esc(f)}!` : "Welcome to Dream Cake Builder!"}</h1></td></tr>
${row(open)}
<tr><td style="padding:16px 24px 6px">${btn(link, "Create Your Password")}</td></tr>
${row("That button takes you to choose a password for your Dream Cake Builder account (it uses this email address). Once it's set, you're signed in and can open the Studio and Orders right away. Next time, sign in from the Account page with your email and password.")}
${row(`<b style="color:#4b103d;font-size:17px">Good First Things to Try</b>${tests}`, "16px 24px 0")}
${row("We're always improving. A <b>Give Feedback</b> button sits in the corner of every page, so tell us what works and what doesn't. We read everything. While you're getting started, keep your own copy of important order details.")}
<tr><td style="padding:16px 24px 20px;font-size:12px;color:#8a6a80">This link is just for you, so please don't share it. Questions? Reply to this email.</td></tr>`);
  const text = `${f ? `Welcome, ${f}!` : "Welcome!"}\n\n${open.replace(/<[^>]+>/g, "")}\n\nCreate your password here, then you're signed in:\n${link}\n\nYour Dream Cake Builder account uses this email address. Next time, sign in from the Account page with your email and password.\n\nGOOD FIRST THINGS TO TRY\n${TESTS.map(([a, b], i) => `${i + 1}. ${a}. ${b}`).join("\n")}\n\nA Give Feedback button sits in the corner of every page. We read everything. While you're getting started, keep your own copy of important order details.\n\nThis link is just for you. Questions? Reply to this email.`;
  return { html, text };
}
function doneEmail(name: string, id: number, title: string, note: string) {
  const html = shell(`<tr><td style="padding:10px 24px 0"><h1 style="margin:0;font:500 28px/1.18 Fraunces,Georgia,serif">💗 Done${first(name) ? ", " + esc(first(name)) : ""}!</h1></td></tr>
${row(`Your report <b>#${id}: ${esc(title)}</b> is completed.`)}${note ? row(`<b>From the team:</b> ${esc(note)}`) : ""}
<tr><td style="padding:16px 24px 20px">${btn(SITE + "/beta-board", "See All Feedback")}</td></tr>`);
  return { html, text: `Done! Your report #${id}: ${title} is completed.${note ? "\n\nFrom the team: " + note : ""}\n\nSee All Feedback: ${SITE}/beta-board` };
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
  const emailed = noSend ? false : await mail([email], trial ? "Your 14 days free start now 🎂" : "Welcome to Dream Cake Builder 🎂", m.html, m.text, SUPPORT, "beta-invite/" + t!.id + "/" + Date.now());
  return { ok: true, link: `${SITE}/beta?code=${t!.code}`, emailed } as any;
}

// Trial reminders (hourly, from the database cron): 4 days left, 1 day left, and once after it ends.
function trialEmail(name: string, kind: "d4" | "d1" | "end") {
  const f = first(name), link = SITE + "/pricing";
  const nm = f ? `, ${esc(f)}` : "";
  const head = kind === "end" ? `Your free 14 days ended${nm}` : kind === "d1" ? `1 day left${nm}` : `4 days left${nm}`;
  const body = kind === "end"
    ? `Your free trial has ended, so Orders and the Studio are paused. We'll keep your cakes, orders and customers saved until ${keepUntil()}. After that we may remove them. Pick a plan before then and everything is right back, just as you left it.`
    : `Your free trial ends in ${kind === "d1" ? "about a day" : "4 days"}. Pick a plan any time before then so nothing pauses. Your cakes, orders and customers stay exactly as they are, and you keep the rest of your free days.`;
  const html = shell(`<tr><td style="padding:10px 24px 0"><h1 style="margin:0;font:500 28px/1.18 Fraunces,Georgia,serif">${head}</h1></td></tr>
${row(body)}
<tr><td style="padding:16px 24px 6px">${btn(link, "Choose My Plan")}</td></tr>
${row("Not sure which plan fits? The pricing page shows what each one includes. Questions? Just reply to this email.", "10px 24px 22px")}`);
  return { html, text: `${head}\n\n${body}\n\nChoose your plan: ${link}\n\nQuestions? Just reply to this email.` };
}
// Saved work is kept for 30 days after a free trial or a paid plan ends (terms.html, privacy.html, help.json).
// The trial-ended email and this one give the date. Nothing is deleted by itself: anyone who removes old work
// must check that trial_mail holds an "end" or "plan-end:<subscription>" date at least 30 days old.
const keepUntil = () => new Date(Date.now() + 30 * 86400000).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "America/Chicago" });
function planEndEmail(name: string, until: string) {
  const f = first(name), head = "Your plan has ended", link = SITE + "/pricing";
  const body = `Your Dream Cake Builder plan has ended${f ? `, ${f}` : ""}. We'll keep your cakes, orders and customers saved until ${until}. After that we may remove them. Pick a plan before then and everything comes right back.`;
  const html = shell(`<tr><td style="padding:10px 24px 0"><h1 style="margin:0;font:500 28px/1.18 Fraunces,Georgia,serif">${head}</h1></td></tr>
${row(esc(body))}
<tr><td style="padding:16px 24px 6px">${btn(link, "Choose My Plan")}</td></tr>
${row("Want a copy of your work, or need more time? Just reply to this email.", "10px 24px 22px")}`);
  return { html, text: `${head}\n\n${body}\n\nChoose your plan: ${link}\n\nWant a copy of your work, or need more time? Just reply to this email.` };
}
// A row for a paying artist who never had one. Its free days are already over: a row without trial_ends means free access for good.
async function plainRow(user: any) {
  const email = String(user.email).toLowerCase(), meta = (user.user_metadata || {}) as Record<string, unknown>;
  const name = clean(String(meta.name || meta.full_name || email.split("@")[0]), 80);
  const ins = await admin.from("beta_testers").insert({ email, name, code: newCode(), user_id: user.id, trial_ends: new Date().toISOString(), trial_mail: { d4: "has-plan", d1: "has-plan", end: "has-plan" } }).select("*").single();
  return ins.error ? null : ins.data;
}
async function planEndSweep() {
  const DAY = 86400000, now = Date.now();
  const { data } = await admin.from("billing_subscriptions").select("user_id,stripe_subscription_id,current_period_end,synced_at").eq("livemode", true).in("status", ["canceled", "unpaid"]).gte("synced_at", new Date(now - 3 * DAY).toISOString()).limit(100);
  let sent = 0;
  for (const s of (data || []) as any[]) {
    // A plan that stopped early (a failed payment) has a period end still to come, so the earlier of the two is when it ended.
    const ended = Math.min(...[s.current_period_end, s.synced_at].filter(Boolean).map((x: string) => new Date(x).getTime()));
    if (!s.user_id || !s.stripe_subscription_id || ended < now - 3 * DAY) continue;
    const key = "plan-end:" + s.stripe_subscription_id;
    const found = await admin.from("beta_testers").select("id,name,trial_mail").eq("user_id", s.user_id).limit(1).maybeSingle();
    if (found.error) continue;
    let t = found.data as any; const past = t?.trial_mail || {};
    // The trial-ended email just gave them the same date.
    if (past[key] || now - Date.parse(past.end || "") < 3 * DAY) continue;
    // Still has access another way (a new plan, free days left or a free account): nothing is ending.
    const tier = await admin.rpc("dcb_tier_for", { p_user: s.user_id });
    if (tier.error || Number(tier.data) > 0) continue;
    // The address they sign in with now. No account means it was deleted: nothing to keep, nobody to email.
    const u = (await admin.auth.admin.getUserById(s.user_id)).data?.user;
    if (!u?.email) continue;
    if (!t) t = await plainRow(u);
    if (!t) continue;
    const until = keepUntil(), m = planEndEmail(t.name || "", until);
    if (await mail([u.email], `Your plan has ended. Your work is saved until ${until}`, m.html, m.text, SUPPORT, `plan-end/${s.stripe_subscription_id}`)) {
      await admin.from("beta_testers").update({ trial_mail: { ...(t.trial_mail || {}), [key]: new Date().toISOString() } }).eq("id", t.id);
      await log(t.id, "plan_end", "Plan ended email sent"); sent++;
    }
  }
  return sent;
}
async function trialSweep() {
  const { data } = await admin.from("beta_testers").select("id,email,name,user_id,trial_ends,trial_mail").eq("active", true).not("user_id", "is", null).not("trial_ends", "is", null).gte("trial_ends", new Date(Date.now() - 3 * 86400000).toISOString());
  let sent = 0;
  for (const t of (data || []) as any[]) {
    const left = (new Date(t.trial_ends).getTime() - Date.now()) / 86400000;
    const kind = left <= 0 ? "end" : left <= 1 ? "d1" : left <= 4 ? "d4" : null;
    if (!kind || (t.trial_mail || {})[kind]) continue;
    // Skip anyone who already picked a plan (their billing subscription is active or trialing).
    const { data: sub } = t.user_id ? await admin.from("billing_subscriptions").select("status").eq("user_id", t.user_id).in("status", ["active", "trialing", "past_due"]).limit(1) : { data: [] };
    if (sub && sub.length) { await admin.from("beta_testers").update({ trial_mail: { ...(t.trial_mail || {}), [kind]: "has-plan" } }).eq("id", t.id); continue; }
    const u = (await admin.auth.admin.getUserById(t.user_id)).data?.user;
    if (!u?.email) continue;
    const m = trialEmail(t.name || "", kind);
    const subject = kind === "end" ? "Your free 14 days have ended" : kind === "d1" ? "1 day left of your free trial" : "4 days left of your free trial";
    const ok = await mail([u.email], subject, m.html, m.text, SUPPORT, `beta-trial/${t.id}/${kind}`);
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
    if (u?.user?.id) {
      const { data } = await admin.from("beta_testers").select("*").eq("user_id", u.user.id).maybeSingle(); if (data?.active) return data;
      // Anyone signed in with a real plan can send feedback, even with no trial row (Dec 17: we are shaping this together, not running a beta).
      // A paused row stays paused; a missing one is made once.
      if (!data && u.user.email) {
        const { data: tier } = await admin.rpc("dcb_tier_for", { p_user: u.user.id });
        if (Number(tier) >= 1) {
          const email = String(u.user.email).toLowerCase();
          const { data: byMail } = await admin.from("beta_testers").select("*").eq("email", email).maybeSingle();
          if (byMail) { if (!byMail.active) return null; await admin.from("beta_testers").update({ user_id: u.user.id }).eq("id", byMail.id); return { ...byMail, user_id: u.user.id }; }
          const row = await plainRow(u.user); if (row) return row;
        }
      }
    }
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
  const names = Object.fromEntries((ts || []).map(t => [t.id, first(t.name) || "A Tester"]));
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
    return out(200, { ok: true, sent: await trialSweep(), ended: await planEndSweep() });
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
    const ih = await ipHash(req);
    if (await recent("beta_applications", ih, 60) >= 3) return out(429, { ok: false, error: "That's a few sign-ups in a row. Please check your email, or try again in an hour." });
    // Already signed up (or invited): send their way back in instead of silence, at most once an hour. The page says the same thing either way.
    const [{ data: dup }, { data: had }] = await Promise.all([admin.from("beta_applications").select("id").eq("email", email).limit(1), admin.from("beta_testers").select("*").eq("email", email).maybeSingle()]);
    if (dup?.length || had) {
      if (had?.active) {
        const { data: again } = await admin.from("beta_activity").select("id").eq("tester_id", had.id).in("kind", ["invited", "resent"]).gte("at", new Date(Date.now() - 3600e3).toISOString()).limit(1);
        if (!again?.length) {
          const a = await accountFor(had), link = a?.needs ? `${SITE}/beta?code=${had.code}` : `${SITE}/account`, label = a?.needs ? "Create Your Password" : "Sign In";
          const line = a?.needs ? "Your account is ready and waiting. Choose a password and you're in, piping bag in hand." : "Good news: you already have a Dream Cake Builder account with this email, so your cakes and orders are right where you left them. Sign in below, or tap Forgot Password on that page if it slipped your mind.";
          await log(had.id, "resent", "Asked to sign up again");
          await mail([email], "Your Dream Cake Builder account", shell(`<tr><td style="padding:10px 24px 0"><h1 style="margin:0;font:500 28px/1.18 Fraunces,Georgia,serif">${first(had.name, email) ? `Welcome back, ${esc(first(had.name, email))}!` : "Welcome back!"}</h1></td></tr>${row(line)}<tr><td style="padding:16px 24px 22px">${btn(link, label)}</td></tr>`), `${line}\n\n${link}`, SUPPORT);
        }
      }
      return out(200, { ok: true });
    }
    const { data: r, error } = await admin.from("beta_applications").insert({ name, email, business, social, cakes: cakes.join(", "), devices, why, answers, ip_hash: ih }).select("id").single();
    if (error) return out(500, { ok: false, error: "Your account couldn't be set up. Please email " + SUPPORT + "." });
    const extra = ansText(answers);
    await mail([SUPPORT], `New artist: ${name} (${business})`,
      `<div style="font-family:Helvetica,Arial,sans-serif;color:#4b103d"><h2 style="font:600 20px Georgia,serif">New Artist on a Free Trial</h2>${table([["Name", esc(name)], ["Email", esc(email)], ["Business", esc(business)], ...(social ? [["Instagram or website", esc(social)] as [string, string]] : []), ...extra.map(([k, v]) => [k, esc(v)] as [string, string])])}<p style="color:#8a6a80;font-size:13px">Their 14 days started by themselves, so there's nothing to do. See everyone at ${SITE}/beta-admin.</p></div>`,
      `New artist on a free trial\n\n${name} <${email}>\n${business}${social ? "\n" + social : ""}\n\nTheir 14 days started by themselves. See everyone at ${SITE}/beta-admin`, email, "beta-apply/" + r.id);
    // Open sign-up: everyone who applies gets in at once with 14 days free.
    const inv = await inviteTester(email, name, r.id, true, false);
    if (!inv.ok || !inv.emailed) return out(502, { ok: false, error: "Your account is started, but the email didn't go out. Please email " + SUPPORT + " and we'll send your link." });
    return out(200, { ok: true });
  }

  // ---------- tester ----------
  if (["check", "setup", "me", "board", "report", "vote", "track"].includes(action)) {
    // Sim R2 S-08: slow down anyone guessing invite codes (kept in memory per address; a few misses are normal).
    const ih0 = await ipHash(req), nowMs = Date.now(), misses = (BAD.get(ih0) || []).filter((x) => nowMs - x < 15 * 60000);
    if (misses.length >= 12) return out(429, { ok: false, error: "That link didn't work a few times in a row. Please wait a bit, or email " + SUPPORT + "." });
    const t = await tester(req, b);
    if (!t) { misses.push(nowMs); BAD.set(ih0, misses); if (BAD.size > 5000) BAD.clear(); }
    if (!t) return out(403, { ok: false, error: "This link isn't active. Email " + SUPPORT + " and we'll sort it out." });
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
    const kind = KINDS.includes(String(b.kind)) ? String(b.kind) : "", title = clean(b.title, 140), area = AREAS.find(a => a.toLowerCase() === clean(b.area, 60).toLowerCase()) || "", what = clean(b.what, 4000), expected = clean(b.expected, 2000), page = clean(b.page, 500), device = clean(b.device, 500);
    if (!kind) return out(400, { ok: false, error: "Pick what kind of report this is." });
    if (title.length < 4) return out(400, { ok: false, error: "Give your report a short title." });
    if (!area) return out(400, { ok: false, error: "Pick where it happened." });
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
