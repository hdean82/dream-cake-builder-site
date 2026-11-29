// Signed-in checks with two Health Check Robot artists (robot-a and robot-b @dreamcakebuilder.com).
// They sign in from the server (one-time sign-in links, no passwords), use the Orders app like an artist would,
// and try to read each other's shop data so we know every shop stays private. Everything they create is cleaned up.
import { createClient, SupabaseClient } from "npm:@supabase/supabase-js@2.118.0";

const SB = Deno.env.get("SUPABASE_URL")!, PUB = "sb_publishable_6ruYyVr__8c65Az5WCsiaA_jD9AcOgb", SITE = "https://www.dreamcakebuilder.com";
const PNG = Uint8Array.from(atob("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=="), (c) => c.charCodeAt(0));
type Step = (name: string, fn: () => Promise<string | void>) => Promise<void>;

async function call(tok: string, path: string, init: any = {}) {
  const r = await fetch(SB + path, { ...init, headers: { apikey: PUB, Authorization: "Bearer " + tok, "Content-Type": "application/json", ...(init.headers || {}) }, signal: AbortSignal.timeout(15000) });
  const t = await r.text(); let j: any = null; try { j = t ? JSON.parse(t) : null; } catch { j = t; }
  if (!r.ok) throw new Error((j && (j.message || j.error)) || "HTTP " + r.status);
  return j;
}
const rpc = (tok: string, fn: string, body: unknown = {}) => call(tok, "/rest/v1/rpc/" + fn, { method: "POST", body: JSON.stringify(body) });

async function signIn(admin: SupabaseClient, email: string, label: string) {
  let uid = "";
  const have = await admin.from("dcb_robots").select("user_id").eq("email", email).maybeSingle();
  if (have.data) uid = have.data.user_id;
  else {
    const c = await admin.auth.admin.createUser({ email, email_confirm: true, user_metadata: { name: label, robot: true } });
    if (c.error || !c.data.user) throw new Error("couldn't create " + label + ": " + (c.error?.message || "no user"));
    uid = c.data.user.id;
    const ins = await admin.from("dcb_robots").insert({ email, user_id: uid });
    if (ins.error) throw new Error("robot list: " + ins.error.message);
  }
  // keep the robot's artist access current (beta access, no plan, no expiry)
  const g = await admin.from("studio_access_grants").select("user_id").eq("user_id", uid).maybeSingle();
  if (!g.data) { const gi = await admin.from("studio_access_grants").insert({ user_id: uid, kind: "beta" }); if (gi.error) throw new Error("artist access: " + gi.error.message); }
  const l = await admin.auth.admin.generateLink({ type: "magiclink", email });
  const th = (l.data as any)?.properties?.hashed_token;
  if (l.error || !th) throw new Error("sign-in link: " + (l.error?.message || "none"));
  const anon = createClient(SB, PUB, { auth: { persistSession: false, autoRefreshToken: false } });
  const v = await anon.auth.verifyOtp({ token_hash: th, type: "magiclink" });
  if (v.error || !v.data.session) throw new Error("sign-in: " + (v.error?.message || "no session"));
  return { uid, tok: v.data.session.access_token };
}

export async function robotChecks(admin: SupabaseClient, step: Step) {
  let A: any = null, B: any = null, bizA = "", bizB = "", qtok = "";
  await step("Robot artists sign in", async () => {
    A = await signIn(admin, "robot-a@dreamcakebuilder.com", "Health Check Robot A");
    B = await signIn(admin, "robot-b@dreamcakebuilder.com", "Health Check Robot B");
    if ((await rpc(A.tok, "dcb_has_artist_access")) !== true) throw new Error("robot A has no artist access");
    const a = await rpc(A.tok, "shop_ensure_business"), b = await rpc(B.tok, "shop_ensure_business");
    bizA = (Array.isArray(a) ? a[0] : a)?.id; bizB = (Array.isArray(b) ? b[0] : b)?.id;
    if (!bizA || !bizB) throw new Error("robot shops weren't created");
    return "two robot shops ready";
  });
  if (!A || !B || !bizA) return;

  await step("Orders save and load (signed in)", async () => {
    const L: any = await rpc(A.tok, "shop_load_snapshot");
    const data = { ...(L?.data || {}), settings: { ...((L?.data || {}).settings || {}), biz: "Health Check Robot" }, robot: { checked: new Date().toISOString() } };
    delete (data as any).public;
    await rpc(A.tok, "shop_save_snapshot_v2", { p_data: data, p_revision: L?.revision || 0 });
    const L2: any = await rpc(A.tok, "shop_load_snapshot");
    if (L2?.data?.robot?.checked !== data.robot.checked) throw new Error("saved orders didn't come back");
    return "revision " + L2.revision;
  });

  await step("Quote link: share, open, take back", async () => {
    qtok = await rpc(A.tok, "shop_quote_share", { p_order_ref: "robot-check", p_doc: { v: 1, no: "0", kind: "quote", title: "Quote", biz: "Health Check Robot", customer: "Robot", items: [], total: "$0.00", sub: "$0.00", bal: "$0.00" } });
    if (!qtok) throw new Error("no link made");
    const v: any = await rpc(PUB, "shop_quote_view", { p_token: qtok });
    if (!v?.doc) throw new Error("customer couldn't open the link");
    await rpc(A.tok, "shop_quote_revoke", { p_order_ref: "robot-check" });
    const v2: any = await rpc(PUB, "shop_quote_view", { p_token: qtok });
    if (v2) throw new Error("link still opens after it was taken back");
  });

  await step("Bell, Messages, forum and designs (signed in)", async () => {
    const n: any = await rpc(A.tok, "dcb_my_notifications"); if (!Array.isArray(n?.items)) throw new Error("bell");
    const m = await call(A.tok, "/rest/v1/shop_request_messages?select=id&limit=1"); if (!Array.isArray(m)) throw new Error("messages");
    const q = await call(A.tok, "/rest/v1/shop_quote_links?select=order_ref&limit=20"); if (!Array.isArray(q) || !q.some((x: any) => x.order_ref === "robot-check")) throw new Error("own quote links didn't load");
    const bd: any = await rpc(A.tok, "community_boards"); if (!bd || typeof bd !== "object") throw new Error("forum boards");
    const fd = await rpc(A.tok, "community_feed", {}); if (!Array.isArray(fd)) throw new Error("forum feed");
    const d = await call(A.tok, "/rest/v1/shop_designs?select=name&limit=1"); if (!Array.isArray(d)) throw new Error("designs");
  });

  await step("Shops can't see each other's data", async () => {
    // a private file in robot A's shop folder
    const path = `${bizA}/robot/check.png`;
    const up = await fetch(`${SB}/storage/v1/object/shop-files/${path}`, { method: "POST", headers: { apikey: PUB, Authorization: "Bearer " + A.tok, "Content-Type": "image/png", "x-upsert": "true" }, body: PNG, signal: AbortSignal.timeout(15000) });
    if (!up.ok) throw new Error("robot A couldn't save its own file (" + up.status + ")");
    const leaks: string[] = [];
    const tables: [string, string][] = [["shop_businesses", "id"], ["shop_snapshots", "business_id"], ["shop_quote_links", "business_id"], ["shop_orders", "business_id"], ["shop_customers", "business_id"], ["shop_requests", "business_id"], ["shop_request_messages", "business_id"], ["shop_email_log", "business_id"], ["shop_online_payments", "business_id"], ["shop_payment_accounts", "business_id"], ["shop_reviews", "business_id"], ["shop_product_types", "business_id"], ["shop_email_templates", "business_id"]];
    // positive control: robot A can see its own snapshot and quote link
    const own = await call(A.tok, `/rest/v1/shop_snapshots?select=business_id&business_id=eq.${bizA}`);
    if (!Array.isArray(own) || !own.length) throw new Error("robot A can't see its own saved orders, so this test can't run");
    for (const [t, col] of tables) {
      for (const [who, tok] of [["another artist", B.tok], ["a signed-out visitor", PUB]] as [string, string][]) {
        try { const rows = await call(tok, `/rest/v1/${t}?select=*&${col}=eq.${bizA}&limit=1`); if (Array.isArray(rows) && rows.length) leaks.push(`${who} can read ${t}`); } catch (_e) { /* refused is good */ }
      }
    }
    for (const [t, col] of [["shop_designs", "owner_id"], ["shop_design_reviews", "owner_id"]] as [string, string][]) {
      try { const rows = await call(B.tok, `/rest/v1/${t}?select=*&${col}=eq.${A.uid}&limit=1`); if (Array.isArray(rows) && rows.length) leaks.push(`another artist can read ${t}`); } catch (_e) { /* ok */ }
    }
    // changing another shop's data must do nothing
    try {
      const ch = await call(B.tok, `/rest/v1/shop_quote_links?business_id=eq.${bizA}`, { method: "PATCH", headers: { Prefer: "return=representation" }, body: JSON.stringify({ status: "approved" }) });
      if (Array.isArray(ch) && ch.length) leaks.push("another artist can change quote links");
    } catch (_e) { /* ok */ }
    // files: robot B and a visitor must not open robot A's private file
    const fileAs = (tok: string) => fetch(`${SB}/storage/v1/object/authenticated/shop-files/${path}`, { headers: { apikey: PUB, Authorization: "Bearer " + tok }, signal: AbortSignal.timeout(15000) }).then((r) => r.status);
    if ((await fileAs(A.tok)) !== 200) throw new Error("robot A can't open its own file, so the file test can't run");
    if ((await fileAs(B.tok)) === 200) leaks.push("another artist can open private shop files");
    if ((await fileAs(PUB)) === 200) leaks.push("a signed-out visitor can open private shop files");
    const sg = await fetch(`${SB}/storage/v1/object/sign/shop-files/${path}`, { method: "POST", headers: { apikey: PUB, Authorization: "Bearer " + B.tok, "Content-Type": "application/json" }, body: JSON.stringify({ expiresIn: 60 }), signal: AbortSignal.timeout(15000) });
    if (sg.ok) leaks.push("another artist can make a link to private shop files");
    // robot B must not be able to drop a file into robot A's folder
    const wr = await fetch(`${SB}/storage/v1/object/shop-files/${bizA}/robot/intruder.png`, { method: "POST", headers: { apikey: PUB, Authorization: "Bearer " + B.tok, "Content-Type": "image/png", "x-upsert": "true" }, body: PNG, signal: AbortSignal.timeout(15000) });
    if (wr.ok) { leaks.push("another artist can add files to someone else's shop"); await admin.storage.from("shop-files").remove([`${bizA}/robot/intruder.png`]); }
    await admin.storage.from("shop-files").remove([path]);
    if (leaks.length) throw new Error(leaks.join("; "));
    return `${tables.length + 2} tables and private files checked from another artist and a visitor`;
  });

  await step("Pages stay locked and protected", async () => {
    const r = await fetch(SITE + "/", { signal: AbortSignal.timeout(15000) });
    const miss = ["strict-transport-security", "x-content-type-options", "content-security-policy", "x-frame-options", "referrer-policy"].filter((h) => !r.headers.get(h));
    if (miss.length) throw new Error("site is missing " + miss.join(", "));
    for (const p of ["/shop.html", "/calendar.html", "/beta-admin.html"]) {
      const g = await fetch(SITE + p, { redirect: "manual", signal: AbortSignal.timeout(15000) });
      if (g.status === 200) throw new Error(p + " opens without the team key");
    }
    return "security headers present, team pages locked";
  });
}

// Daily database lock check: every table has access rules, nothing lets visitors write where they shouldn't, etc.
export async function securitySweep(admin: SupabaseClient) {
  const r = await admin.rpc("dcb_security_report");
  if (r.error) return { ok: false, lines: ["The security check itself failed: " + r.error.message], summary: "" };
  const d: any = r.data || {}, lines: string[] = [];
  const say = (k: string, msg: string) => { if ((d[k] || []).length) lines.push(`${msg}: ${d[k].join(", ")}`); };
  say("no_rls", "Tables with no access rules (anyone signed in could read them)");
  say("open_writes", "Rules that let signed-out visitors add or change data");
  say("definer_no_path", "Database functions missing their safety setting");
  say("public_buckets", "Photo storage open to the whole internet");
  say("unsafe_views", "Shortcut views that skip access rules");
  say("anon_table_grants", "Tables visitors can reach without rules");
  return { ok: !lines.length, lines, summary: `${d.tables} tables and ${d.policies} access rules checked` };
}
