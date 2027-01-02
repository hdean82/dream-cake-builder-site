// app-customer: the free customer side of the Dream Cake Studio app (tools/app-ios). Tables and rules: tools/app-ios/server-plan.sql.
//  POST {action:"invite", code}   -> {baker:{id,name,town}|null}          a baker's code
//  POST {action:"bakers", zip}    -> {bakers:[{id,name,town,miles,photo}]} paying Pro bakers who turned their listing on, by their own distance
//  POST {action:"photos", id}     -> {photos:[...]}                        up to 6 real cakes
//  POST {action:"code", email}    -> emails a 6-digit code, and makes the free account the first time (never a baker, never a trial)
//  POST {action:"send", ...}      -> signed in: the cake becomes a request in that baker's Orders
// A customer never gets a baker's address, phone, email, prices or dietary tags from here.
// Until the flag app_customers_open is on, codes only go to our own test addresses.
import { createClient } from "npm:@supabase/supabase-js@2";
import { dcbBox, dcbLead, dcbMail, SANS, VIO } from "../_shared/dcb.ts";

const SITE = "https://www.dreamcakebuilder.com", ORIGINS = [SITE, "https://dreamcakebuilder.com"];
const DAY_CAP = 50; // code emails a day for the whole app, while our email plan allows 100 a day in all
const url = Deno.env.get("SUPABASE_URL")!, KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const admin = createClient(url, KEY, { auth: { persistSession: false, autoRefreshToken: false } });
const cors = (o: string | null) => ({ "Access-Control-Allow-Origin": o && ORIGINS.includes(o) ? o : SITE, "Access-Control-Allow-Headers": "content-type, apikey, authorization", "Access-Control-Allow-Methods": "POST, OPTIONS", "Vary": "Origin" });
const isEmail = (s: string) => /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(s) && s.length <= 254;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
async function hash(s: string) {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("app:" + s + KEY.slice(-12)));
  return [...new Uint8Array(d)].slice(0, 12).map((b) => b.toString(16).padStart(2, "0")).join("");
}
const hit = async (kind: string, who: string, max: number, every: string) => (await admin.rpc("app_hit", { p_kind: kind, p_who: who, p_max: max, p_every: every })).data === true;
async function links(paths: string[]) {
  if (!paths.length) return [];
  const r = await admin.storage.from("shop-files").createSignedUrls(paths, 86400);
  return paths.map((p) => (r.data || []).find((x) => x.path === p)?.signedUrl || "");
}

Deno.serve(async (req) => {
  const origin = req.headers.get("origin"), H = { ...cors(origin), "Content-Type": "application/json", "Cache-Control": "no-store" };
  const out = (s: number, b: unknown) => new Response(JSON.stringify(b), { status: s, headers: H }), no = (s: number, error: string) => out(s, { ok: false, error });
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors(origin) });
  if (req.method !== "POST") return no(405, "method");
  if (origin && !ORIGINS.includes(origin)) return no(403, "forbidden");
  let b: any;
  try { const raw = await req.text(); if (raw.length > 2_600_000) return no(413, "That cake is too big to send."); b = JSON.parse(raw); } catch { return no(400, "Bad request."); }
  const ip = await hash((req.headers.get("cf-connecting-ip") || (req.headers.get("x-forwarded-for") || "").split(",").pop() || "").trim() || "unknown");
  const BUSY = "Too many tries. Please wait a few minutes and try again.";

  if (b?.action === "invite") {
    const code = String(b.code || "").trim();
    if (!/^[A-Za-z0-9-]{3,60}$/.test(code)) return out(200, { ok: true, baker: null });
    if (!(await hit("invite", ip, 30, "1 hour"))) return no(429, BUSY);
    const r = await admin.rpc("app_open_invite", { p_code: code });
    if (r.error) return no(500, "Something went wrong. Please try again.");
    return out(200, { ok: true, baker: r.data || null });
  }
  if (b?.action === "bakers") {
    const zip = String(b.zip || "");
    if (!/^\d{5}$/.test(zip)) return no(400, "Type your 5-digit ZIP code.");
    if (!(await hit("bakers", ip, 60, "1 hour"))) return no(429, BUSY);
    const r = await admin.rpc("app_find_bakers", { p_zip: zip });
    if (r.error) return no(500, "Something went wrong. Please try again.");
    const A: any[] = r.data || [], L = await links(A.map((x) => x.path));
    return out(200, { ok: true, bakers: A.map(({ path: _p, ...x }, i) => ({ ...x, photo: L[i] })).filter((x) => x.photo) });
  }
  if (b?.action === "photos") {
    if (!UUID.test(String(b.id || ""))) return no(400, "Bad request.");
    if (!(await hit("bakers", ip, 60, "1 hour"))) return no(429, BUSY);
    const r = await admin.rpc("app_baker_photos", { p_id: b.id });
    if (r.error) return no(500, "Something went wrong. Please try again.");
    return out(200, { ok: true, photos: (await links(r.data || [])).filter(Boolean) });
  }

  if (b?.action === "code") {
    const email = String(b.email || "").trim().toLowerCase();
    if (!isEmail(email)) return no(400, "Check your email address.");
    const open = (await admin.from("dcb_flags").select("on_").eq("key", "app_customers_open").maybeSingle()).data?.on_ === true;
    if (!open && !/@dreamcakebuilder\.com$/.test(email)) return no(403, "The app is not open to everyone yet.");
    if (!(await hit("code-ip", ip, 10, "1 hour")) || !(await hit("code", await hash(email), 3, "15 minutes"))) return no(429, "Too many codes asked for. Please wait a few minutes and try again.");
    if (!(await hit("code-all", "all", DAY_CAP, "1 day"))) return no(429, "We can't send more codes today. Your cake is safe on this phone. Please try again tomorrow.");
    const ex = await admin.rpc("dcb_auth_user_exists", { p_email: email });
    if (ex.error) return no(500, "Something went wrong. Please try again.");
    if (ex.data !== true) {
      const c = await admin.auth.admin.createUser({ email, email_confirm: false, app_metadata: { app_customer: true } });
      if (c.error) return no(500, "We could not send your code. Please try again.");
    }
    const l = await admin.auth.admin.generateLink({ type: "magiclink", email });
    const code = String((l.data as any)?.properties?.email_otp || "");
    if (l.error || !code) return no(500, "We could not send your code. Please try again.");
    const html = dcbMail({
      pre: `Your Dream Cake Studio code is ${code}.`, title: "Your Code",
      body: dcbLead("Type this code in the Dream Cake Studio app. It works once and expires soon.") + `<div class="vi" style="font-family:${SANS};font-size:${code.length > 6 ? 50 : 62}px;line-height:1.05;letter-spacing:.1em;font-weight:600;color:${VIO};padding:0 0 28px">${code}</div>`,
      after: dcbBox("Didn't ask for this? You can ignore this email. Never share this code with anyone, including someone saying they're from Dream Cake Studio."),
      foot: "Questions? Reply to this email.",
    });
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST", signal: AbortSignal.timeout(10000), headers: { Authorization: "Bearer " + Deno.env.get("RESEND_API_KEY"), "Content-Type": "application/json" },
      body: JSON.stringify({ from: "Dream Cake Studio <hello@dreamcakebuilder.com>", reply_to: "support@dreamcakebuilder.com", to: [email], subject: `${code} is your Dream Cake Studio code`, html, text: `Your Dream Cake Studio code: ${code}\n\nType it in the app. It works once and expires soon.\n\nDidn't ask for this? You can ignore this email. Never share this code with anyone.` }),
    }).catch(() => null);
    return r?.ok ? out(200, { ok: true }) : no(502, "We could not send your code. Please try again in a minute.");
  }

  if (b?.action === "send") {
    const bearer = req.headers.get("Authorization") || "";
    if (!/^Bearer [\w.-]+$/.test(bearer)) return no(401, "Please sign in again.");
    const user = (await admin.auth.getUser(bearer.slice(7))).data?.user;
    if (!user?.email || !user.email_confirmed_at) return no(401, "Please sign in again.");
    const s = (v: unknown, n: number) => String(v ?? "").trim().slice(0, n), first = s(b.first, 60), last = s(b.last, 60), day = s(b.date, 10), guests = Math.round(Number(b.guests));
    if (!UUID.test(String(b.baker || ""))) return no(400, "Pick a baker first.");
    if (!first || !last) return no(400, "Add your first and last name.");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || isNaN(Date.parse(day))) return no(400, "Pick the day of your event.");
    if (!(guests > 0 && guests <= 9999)) return no(400, "About how many guests? A guess is fine.");
    if (!Array.isArray(b.design?.tiers) || !b.design.tiers.length || JSON.stringify(b.design).length > 400000) return no(400, "This cake could not be sent. Please try again.");
    const m = /^data:image\/jpeg;base64,([A-Za-z0-9+/=]+)$/.exec(String(b.pic || ""));
    if (!m || m[1].length > 2_000_000) return no(400, "The cake picture is missing. Open your cake and try again.");
    const bytes = Uint8Array.from(atob(m[1]), (c) => c.charCodeAt(0));
    if (bytes[0] !== 0xff || bytes[1] !== 0xd8) return no(400, "The cake picture is missing. Open your cake and try again.");
    if (!(await hit("send", await hash(user.id), 12, "1 hour"))) return no(429, BUSY);
    const path = `${String(b.baker).toLowerCase()}/requests/app-${crypto.randomUUID()}.jpg`;
    // the picture first, so it is there when the baker's alert goes out; it goes away again if the request is not taken
    const up = await admin.storage.from("shop-files").upload(path, bytes, { contentType: "image/jpeg" });
    if (up.error) return no(500, "We could not send your cake picture. Please try again.");
    const r = await admin.rpc("app_take_request", { p_user: user.id, p_email: user.email, p_path: path, p: { baker: b.baker, code: s(b.code, 12), date: day, guests, first, last, name: s(b.name, 80) || "My Cake", design: b.design } });
    const own = r.error ? [] : (await admin.from("shop_requests").select("image_paths").eq("id", r.data).maybeSingle()).data?.image_paths || [];
    if (!own.includes(path)) await admin.storage.from("shop-files").remove([path]);
    if (r.error) return no(r.error.code === "P0001" ? 400 : 500, r.error.code === "P0001" ? r.error.message : "We could not send your cake. Please try again.");
    await fetch(url + "/functions/v1/shop-request-copy", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: r.data }), signal: AbortSignal.timeout(12000) }).catch(() => null);
    return out(200, { ok: true });
  }
  return no(400, "Bad request.");
});
