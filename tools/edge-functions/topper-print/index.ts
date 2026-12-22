// topper-print: Get This Printed (Dec 22, owner said "Yes, build it", card 8071aa0a).
// The Studio makes the topper's print file in the browser (thin spots thickened, 2 mm base) and posts it here as raw bytes.
// We keep it privately in dcb-meshy under prints/<user>/ and hand Craftcloud a signed link to it (7 days), using
// Craftcloud's public configuration API (POST https://customer-api.craftcloud3d.com/configuration, no key; the same call
// the open-source all3dp gem makes). Craftcloud answers with a configuration id; the artist opens
// https://craftcloud3d.com/configuration/<id>, where Craftcloud shows the real price, materials and checkout.
// The link is made fresh on every tap and never stored. Files older than 7 days are removed on each call.
// Who: signed-in artists with Studio access (dcb_tier_for >= 1) or site admins. 15 a day per artist.
// Deployed as "topper-print", verify_jwt off (the function checks the user itself). Keep this file in step with the deployed version.
import { createClient } from "npm:@supabase/supabase-js@2.118.0";

const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false, autoRefreshToken: false } });
const origins = new Set(["https://dreamcakebuilder.com", "https://www.dreamcakebuilder.com"]);
const BUCKET = "dcb-meshy", MAX = 24 * 1024 * 1024, DAILY = 15, KEEP_MS = 7 * 864e5;
const CC_API = "https://customer-api.craftcloud3d.com/configuration", CC_PAGE = "https://craftcloud3d.com/configuration/";

Deno.serve(async (req) => {
  const origin = req.headers.get("origin");
  const headers: Record<string, string> = { "Content-Type": "application/json", "Cache-Control": "no-store", Vary: "Origin", "Access-Control-Allow-Headers": "authorization, apikey, x-client-info, content-type, x-print-name", "Access-Control-Allow-Methods": "POST, OPTIONS" };
  if (origin && origins.has(origin)) headers["Access-Control-Allow-Origin"] = origin;
  const reply = (s: number, d: unknown) => new Response(JSON.stringify(d), { status: s, headers });
  if (origin && !origins.has(origin)) return reply(403, { error: "Origin not allowed" });
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers });
  if (req.method !== "POST") return reply(405, { error: "POST required" });
  try {
    const auth = req.headers.get("authorization") || "";
    if (!auth.startsWith("Bearer ")) return reply(401, { error: "Sign in required" });
    const { data: u, error: ue } = await admin.auth.getUser(auth.slice(7));
    if (ue || !u.user) return reply(401, { error: "Sign in required" });
    const uid = u.user.id;
    const [{ data: isAdmin }, { data: tier }] = await Promise.all([
      admin.from("site_admins").select("user_id").eq("user_id", uid).maybeSingle(),
      admin.rpc("dcb_tier_for", { p_user: uid }),
    ]);
    if (!isAdmin && !(Number(tier) >= 1)) return reply(403, { error: "Get This Printed comes with every plan." });

    const len = Number(req.headers.get("content-length") || 0);
    if (len > MAX) return reply(413, { error: "This topper is too detailed to send. Try a smaller size." });
    const buf = new Uint8Array(await req.arrayBuffer());
    if (buf.length < 84 + 50 || buf.length > MAX) return reply(400, { error: "The print file did not come through. Please try again." });
    const n = new DataView(buf.buffer, buf.byteOffset, buf.byteLength).getUint32(80, true);
    if (n < 1 || 84 + 50 * n !== buf.length) return reply(400, { error: "The print file did not come through. Please try again." });

    const dir = "prints/" + uid;
    const { data: list } = await admin.storage.from(BUCKET).list(dir, { limit: 200, sortBy: { column: "created_at", order: "desc" } });
    const now = Date.now(), old: string[] = []; let today = 0;
    (list || []).forEach((f: any) => { const t = Date.parse(f.created_at || "") || 0; if (now - t > KEEP_MS) old.push(dir + "/" + f.name); else if (now - t < 864e5) today++; });
    if (old.length) await admin.storage.from(BUCKET).remove(old);
    if (!isAdmin && today >= DAILY) return reply(429, { error: "That's " + DAILY + " print orders started today. Please try again tomorrow." });

    const name = String(req.headers.get("x-print-name") || "topper").replace(/[^A-Za-z0-9-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40) || "topper";
    const path = dir + "/" + crypto.randomUUID() + "-" + name + ".stl";
    const up = await admin.storage.from(BUCKET).upload(path, buf, { contentType: "application/octet-stream", upsert: false });
    if (up.error) { console.error("topper-print upload", up.error.message); return reply(500, { error: "We couldn't get your topper ready to print. Please try again." }); }
    const { data: s } = await admin.storage.from(BUCKET).createSignedUrl(path, KEEP_MS / 1000);
    if (!s?.signedUrl) return reply(500, { error: "We couldn't get your topper ready to print. Please try again." });

    const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 25000);
    let r: Response;
    try { r = await fetch(CC_API, { method: "POST", headers: { "Content-Type": "application/json; charset=UTF-8" }, body: JSON.stringify({ items: [{ modelUrl: s.signedUrl }] }), signal: ctl.signal }); }
    finally { clearTimeout(timer); }
    const txt = await r.text();
    let id = ""; try { id = String(JSON.parse(txt).configurationId || ""); } catch { /* not JSON */ }
    console.log("topper-print craftcloud", r.status, id ? "ok" : txt.slice(0, 300));
    if (!r.ok || !/^[A-Za-z0-9_-]{4,80}$/.test(id)) return reply(502, { error: "The print shop didn't answer just now.", fallback: true });
    return reply(200, { url: CC_PAGE + id });
  } catch (e) {
    console.error("topper-print", String((e as Error)?.message || e));
    return reply(500, { error: "The print shop didn't answer just now.", fallback: true });
  }
});
