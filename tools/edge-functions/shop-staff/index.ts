// shop-staff: helper logins for a cake business (Pro: up to 3; Bakery: 25).
//  invite {email,name,role}   owner (signed in, Pro): add a helper (kitchen, counter or driver) and email them a setup link
//  check  {code}              staff invite link: who is this for, do they still need a password?
//  setup  {code,password}     staff invite link: choose a password the first time (only while none is set)
import { createClient } from "npm:@supabase/supabase-js@2";
import { dcbBox, dcbLead, dcbMail, dcbP } from "../_shared/dcb.ts";
const SITE = "https://www.dreamcakebuilder.com";
const ORIGINS = [SITE, "https://dreamcakebuilder.com"];
const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const esc = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
const clean = (v: unknown, n: number) => typeof v === "string" ? v.replace(/[\u0000-\u001F]/g, "").trim().slice(0, n) : "";
const isEmail = (s: string) => /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(s) && s.length <= 254;
const newCode = () => { const a = "abcdefghjkmnpqrstuvwxyz23456789", b = crypto.getRandomValues(new Uint8Array(14)); return [...b].map((x) => a[x % a.length]).join(""); };
const cors = (o: string | null) => ({ "Access-Control-Allow-Origin": o && ORIGINS.includes(o) ? o : SITE, "Access-Control-Allow-Headers": "content-type, authorization, apikey", "Access-Control-Allow-Methods": "POST, OPTIONS", "Vary": "Origin" });
async function findUser(email: string) {
  for (let page = 1; page <= 20; page++) {
    const { data } = await admin.auth.admin.listUsers({ page, perPage: 200 });
    const u = data?.users?.find((x) => (x.email || "").toLowerCase() === email);
    if (u) return u;
    if (!data?.users || data.users.length < 200) break;
  }
  return null;
}
Deno.serve(async (req) => {
  const origin = req.headers.get("origin");
  const H = { ...cors(origin), "Content-Type": "application/json" };
  const out = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: H });
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors(origin) });
  if (req.method !== "POST") return out(405, { ok: false });
  if (origin && !ORIGINS.includes(origin)) return out(403, { ok: false, error: "Send this from dreamcakebuilder.com." });
  const b = await req.json().catch(() => null) as Record<string, unknown> | null;
  if (!b) return out(400, { ok: false, error: "Something was missing." });
  const action = clean(b.action, 20);

  if (action === "invite") {
    const tok = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
    const { data: u } = tok ? await admin.auth.getUser(tok) : { data: null };
    if (!u?.user?.id) return out(401, { ok: false, error: "Please sign in again." });
    const { data: biz } = await admin.from("shop_businesses").select("id,name").eq("owner_id", u.user.id).maybeSingle();
    if (!biz) return out(403, { ok: false, error: "Set up your business in Orders first." });
    const email = clean(b.email, 254).toLowerCase(), name = clean(b.name, 80), role = b.role === "kitchen" ? "kitchen" : b.role === "driver" ? "driver" : "counter";
    if (!name) return out(400, { ok: false, error: "Add their name." });
    if (!isEmail(email)) return out(400, { ok: false, error: "Check their email address." });
    if (email === (u.user.email || "").toLowerCase()) return out(400, { ok: false, error: "That's your own email. Use a different one for your helper." });
    const { count } = await admin.from("shop_staff").select("id", { count: "exact", head: true }).eq("business_id", biz.id);
    const { data: max } = await admin.rpc("shop_helper_plan", { p_owner: u.user.id });
    if (!max) return out(403, { ok: false, error: "Helper logins come with the Pro plan." });
    const { data: has } = await admin.from("shop_staff").select("id").eq("business_id", biz.id).eq("email", email).maybeSingle();
    const { count: on } = await admin.from("shop_staff").select("id", { count: "exact", head: true }).eq("business_id", biz.id).eq("active", true);
    if (!has && ((on ?? 0) >= max || (count ?? 0) >= 25)) return out(400, { ok: false, error: `You can have up to ${max} helper logins. Pause or remove one first.` });
    let user = await findUser(email);
    if (!user) { const c = await admin.auth.admin.createUser({ email, email_confirm: true, user_metadata: { name, staff: true } }); user = c.data?.user || null; }
    if (!user) return out(500, { ok: false, error: "Their login couldn't be created. Please try again." });
    const code = newCode();
    const { data: ex } = await admin.from("shop_staff").select("id").eq("business_id", biz.id).eq("email", email).maybeSingle();
    const row = { business_id: biz.id, email, name, role, user_id: user.id, code, active: true };
    const r = ex ? await admin.from("shop_staff").update(row).eq("id", ex.id) : await admin.from("shop_staff").insert(row);
    if (r.error) return out(500, { ok: false, error: "Couldn't save them. Please try again." });
    const link = `${SITE}/helper?code=${code}`, f = name.split(/\s+/)[0];
    const what = role === "kitchen" ? "see what to bake and decorate, and tick it off" : role === "driver" ? "see the delivery route and get drop-offs signed for" : "see today's pickups and mark them Ready or Picked Up";
    const html = dcbMail({ pre: `${biz.name} added you as a helper on Dream Cake Builder.`, title: `Welcome to the Team, ${f}`,
      body: dcbLead(`<b>${esc(biz.name)}</b> added you as a helper on Dream Cake Builder, so you can ${what}.`) + dcbP("Tap the button to choose your password. After that, sign in any time at dreamcakebuilder.com/helper with this email address.", "mut", "margin-bottom:22px"),
      button: ["Set Up My Login", link], after: dcbBox("This link is just for you, so please don't share it. Not expecting this? You can ignore this email."),
      foot: `Sent for ${esc(biz.name)}` });
    const text = `${biz.name} added you as a helper on Dream Cake Builder.\n\nSet up your login: ${link}\n\nAfter that, sign in at ${SITE}/helper with this email address.`;
    const m = await fetch("https://api.resend.com/emails", { method: "POST", signal: AbortSignal.timeout(10000),
      headers: { Authorization: "Bearer " + Deno.env.get("RESEND_API_KEY"), "Content-Type": "application/json" },
      body: JSON.stringify({ from: "Dream Cake Builder <hello@dreamcakebuilder.com>", reply_to: u.user.email, to: [email], subject: `${biz.name} added you as a helper 🎂`.slice(0, 150), html, text }) }).catch(() => null);
    return out(200, { ok: true, emailed: !!(m && m.ok), link });
  }

  if (action === "check" || action === "setup") {
    const code = clean(b.code, 40).toLowerCase();
    if (code.length < 10) return out(400, { ok: false, error: "Open the link from your invite email." });
    const { data: st } = await admin.from("shop_staff").select("id,name,email,user_id,active,business_id").eq("code", code).maybeSingle();
    if (!st || !st.active || !st.user_id) return out(404, { ok: false, error: "This staff link isn't active. Ask the bakery owner to send a new one." });
    const { data: biz } = await admin.from("shop_businesses").select("name").eq("id", st.business_id).maybeSingle();
    const { data: ud } = await admin.auth.admin.getUserById(st.user_id);
    const user = ud?.user;
    const needs = !!user && !(user.user_metadata as Record<string, unknown>)?.pw_set && !user.last_sign_in_at;
    if (action === "check") return out(200, { ok: true, name: st.name, business: biz?.name || "", email: st.email, needs_password: needs });
    const pw = typeof b.password === "string" ? b.password : "";
    if (pw.length < 8 || pw.length > 72) return out(400, { ok: false, error: "Use at least 8 characters." });
    if (!user) return out(409, { ok: false, error: "Your login isn't ready. Ask the bakery owner to send a new link." });
    if (!needs) return out(409, { ok: false, error: "You've already set your password. Sign in below, or use Forgot Password.", email: st.email });
    const upd = await admin.auth.admin.updateUserById(user.id, { password: pw, user_metadata: { ...(user.user_metadata || {}), pw_set: true } });
    if (upd.error) return out(400, { ok: false, error: /weak|short|pwned|password/i.test(upd.error.message) ? "Please pick a stronger password." : "Your password couldn't be saved. Please try again." });
    return out(200, { ok: true, email: st.email });
  }
  return out(400, { ok: false, error: "Unknown request." });
});
