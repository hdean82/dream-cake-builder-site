// Lets a Business-plan cake artist show their Dream Cake Builder website on their own web address (like www.yourbakery.com).
// POST { action: "get" | "add" | "check" | "remove", domain? }
// The address is attached to our Cloudflare Pages project; the artist adds one CNAME record at their domain host, then taps Check.
// Needs three secrets: CF_PAGES_TOKEN (Cloudflare API token with Pages Edit), CF_ACCOUNT_ID, and optionally CF_PAGES_PROJECT.
import { createClient } from "npm:@supabase/supabase-js@2.118.0";

const ORIGINS = new Set(["https://dreamcakebuilder.com", "https://www.dreamcakebuilder.com"]);
const okOrigin = (o: string | null) => !!o && (ORIGINS.has(o) || /^https:\/\/[a-z0-9-]+(\.[a-z0-9-]+)?\.pages\.dev$/.test(o));
const DOMAIN = /^([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,24}$/;
const BLOCK = /(^|\.)(dreamcakebuilder\.com|pages\.dev|workers\.dev|cloudflare\.com|supabase\.co|github\.io|wixsite\.com|squarespace\.com|godaddysites\.com|weebly\.com|blogspot\.com|wordpress\.com|facebook\.com|instagram\.com|google\.com|gmail\.com|yahoo\.com|outlook\.com|icloud\.com)$/;
// A bare domain can't be pointed with a CNAME at most domain hosts, so yourbakery.com becomes www.yourbakery.com.
const SECOND = /^(co|com|org|net|gov|ac|edu)$/;
function tidy(v: string) {
  let d = String(v || "").trim().toLowerCase().replace(/^https?:\/\//, "").replace(/[\/?#].*$/, "").replace(/:\d+$/, "").replace(/\.$/, "");
  const parts = d.split(".");
  const bare = parts.length === 2 || (parts.length === 3 && parts[2].length === 2 && SECOND.test(parts[1]));
  if (bare) d = "www." + d;
  return d;
}

Deno.serve(async (req) => {
  const origin = req.headers.get("Origin");
  const headers: Record<string, string> = { "Content-Type": "application/json", "Cache-Control": "no-store", Vary: "Origin" };
  if (okOrigin(origin)) {
    headers["Access-Control-Allow-Origin"] = origin!;
    headers["Access-Control-Allow-Headers"] = "authorization, apikey, content-type, x-client-info";
    headers["Access-Control-Allow-Methods"] = "POST, OPTIONS";
  }
  const respond = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers });
  if (origin && !okOrigin(origin)) return respond(403, { error: "forbidden" });
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers });
  if (req.method !== "POST") return respond(405, { error: "method" });
  const bearer = req.headers.get("Authorization") || "";
  if (!/^Bearer [\w.-]+$/.test(bearer)) return respond(401, { error: "Sign in first" });
  let p: any;
  try { const raw = await req.text(); if (raw.length > 2000) return respond(400, { error: "Bad request" }); p = JSON.parse(raw); } catch { return respond(400, { error: "Bad request" }); }

  const token = (Deno.env.get("CF_PAGES_TOKEN") || "").trim(), account = (Deno.env.get("CF_ACCOUNT_ID") || "").trim();
  const project = (Deno.env.get("CF_PAGES_PROJECT") || "dream-cake-builder-site").trim();
  const target = project + ".pages.dev";
  const ready = !!token && /^[a-f0-9]{32}$/.test(account);
  const cf = async (path: string, method = "GET", body?: unknown) => {
    const r = await fetch(`https://api.cloudflare.com/client/v4/accounts/${account}/pages/projects/${encodeURIComponent(project)}/domains${path}`, { method, signal: AbortSignal.timeout(20000), headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined });
    const j = await r.json().catch(() => ({}));
    return { ok: r.ok && j?.success !== false, status: r.status, j };
  };
  // What Cloudflare said when it refused (its status and error codes, never the token), so setup problems can be told apart.
  const why = (r: any) => ({ status: r.status, errors: (Array.isArray(r.j?.errors) ? r.j.errors : []).slice(0, 3).map((e: any) => ({ code: e?.code ?? null, message: String(e?.message || "").slice(0, 140) })) });
  // Cloudflare says: initializing, pending, active, deactivated, blocked, error. We keep pending, active or problem.
  const state = (s: unknown) => s === "active" ? "active" : (s === "blocked" || s === "error" || s === "deactivated") ? "problem" : "pending";
  const view = (row: any) => row ? { domain: row.domain, status: row.status, note: row.note || "", target, host: row.domain.split(".")[0] } : null;

  const url = Deno.env.get("SUPABASE_URL")!;
  const user = createClient(url, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: bearer } }, auth: { persistSession: false, autoRefreshToken: false } });
  const admin = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false, autoRefreshToken: false } });

  try {
    // Our own server jobs (x-cron-secret, never from a browser) may act for one named shop, so Claude can connect an address for the owner.
    const given = String(req.headers.get("x-cron-secret") || "");
    const cron = !origin && given.length >= 32 && /^[0-9a-f-]{36}$/.test(String(p?.shop || "")) && (await admin.rpc("shop_check_cron_secret", { p_secret: given })).data === true;
    // Every few minutes (cron, x-cron-secret): look at addresses still waiting for DNS and switch them on by themselves once Cloudflare says active.
    if (String(p?.action) === "sweep") {
      const ok = !origin && given.length >= 32 && (await admin.rpc("shop_check_cron_secret", { p_secret: given })).data === true;
      if (!ok) return respond(403, { error: "forbidden" });
      if (!ready) return respond(200, { checked: 0, ready });
      const since = new Date(Date.now() - 14 * 864e5).toISOString(), stale = Date.now() - 30 * 60e3;
      const rows = (await admin.from("shop_site_domains").select("*").neq("status", "active").gte("updated_at", since).order("updated_at").limit(25)).data || [];
      let active = 0;
      for (const row of rows) {
        const nudge = Date.parse(row.updated_at) < stale && new Date().getMinutes() < 5; // after 30 minutes, ask Cloudflare to try again about once an hour
        if (nudge) await cf("/" + encodeURIComponent(row.domain), "PATCH").catch(() => null);
        const r = await cf("/" + encodeURIComponent(row.domain)).catch(() => null);
        if (!r || !r.ok || !r.j?.result) continue;
        const st = state(r.j.result.status);
        if (st === "active") active++;
        if (st !== row.status) {
          const note = st === "problem" ? String(r.j.result.verification_data?.error_message || r.j.result.validation_data?.error_message || "").slice(0, 200) : "";
          await admin.from("shop_site_domains").update({ status: st, note, updated_at: new Date().toISOString() }).eq("business_id", row.business_id).eq("domain", row.domain);
        }
      }
      return respond(200, { checked: rows.length, active, ready });
    }
    let bid: string;
    if (cron) {
      const b = await admin.from("shop_businesses").select("id").eq("id", p.shop).maybeSingle();
      if (!b.data) return respond(404, { error: "No such shop" });
      bid = b.data.id;
    } else {
      const auth = await user.auth.getUser(bearer.slice(7));
      const uid = auth.data.user?.id;
      if (auth.error || !uid) return respond(401, { error: "Sign in first" });
      const biz = await admin.from("shop_businesses").select("id").eq("owner_id", uid).maybeSingle();
      if (!biz.data) return respond(409, { error: "Open Orders once while signed in, then try again" });
      bid = biz.data.id;
    }
    const cur = (await admin.from("shop_site_domains").select("*").eq("business_id", bid).maybeSingle()).data;
    const action = String(p?.action || "get");

    if (action === "get") return respond(200, { domain: view(cur), ready });
    if (action === "remove") {
      if (cur && ready) await cf("/" + encodeURIComponent(cur.domain), "DELETE").catch(() => null);
      await admin.from("shop_site_domains").delete().eq("business_id", bid);
      return respond(200, { domain: null, ready });
    }
    const plan = await admin.rpc("shop_has_business", { p_business: bid });
    if (plan.data !== true) return respond(403, { error: "Your own web address is part of the Business plan" });
    if (!ready) return respond(503, { error: "Own web addresses aren't switched on for Dream Cake Builder yet" });

    if (action === "add") {
      const domain = tidy(p?.domain);
      if (!DOMAIN.test(domain) || domain.length > 253) return respond(400, { error: "Type your web address, like www.yourbakery.com" });
      if (BLOCK.test(domain)) return respond(400, { error: "Use a domain you own, like www.yourbakery.com" });
      if (cur && cur.domain === domain) return respond(200, { domain: view(cur), ready });
      const taken = await admin.from("shop_site_domains").select("business_id").eq("domain", domain).maybeSingle();
      if (taken.data && taken.data.business_id !== bid) return respond(409, { error: "That web address is already set up on another account" });
      const first = await cf("", "POST", { name: domain });
      let r = first;
      if (!r.ok) {
        // Already attached to our project (for example added before): only reuse it when no other shop holds it, which was checked above.
        const g = await cf("/" + encodeURIComponent(domain));
        if (g.ok && g.j?.result?.name === domain) r = g;
      }
      if (r.status === 401 || r.status === 403) return respond(503, { error: "Own web addresses aren't switched on for Dream Cake Builder yet", why: why(first) });
      if (!r.ok || !r.j?.result) return respond(502, { error: "Couldn't set up that web address. Check the spelling and try again", why: why(first) });
      if (cur && cur.domain !== domain) await cf("/" + encodeURIComponent(cur.domain), "DELETE").catch(() => null);
      const row = { business_id: bid, domain, status: state(r.j.result.status), note: "", updated_at: new Date().toISOString() };
      const up = await admin.from("shop_site_domains").upsert(row).select("*").single();
      if (up.error) throw up.error;
      return respond(200, { domain: view(up.data), ready });
    }
    if (action === "check") {
      if (!cur) return respond(400, { error: "Add your web address first" });
      if (cur.status !== "active") await cf("/" + encodeURIComponent(cur.domain), "PATCH").catch(() => null);
      const r = await cf("/" + encodeURIComponent(cur.domain));
      if (!r.ok || !r.j?.result) return respond(502, { error: "Couldn't check right now. Please try again" });
      const res = r.j.result, st = state(res.status);
      const note = st === "problem" ? String(res.verification_data?.error_message || res.validation_data?.error_message || "").slice(0, 200) : "";
      const u = await admin.from("shop_site_domains").update({ status: st, note, updated_at: new Date().toISOString() }).eq("business_id", bid).select("*").single();
      return respond(200, { domain: view(u.data), ready });
    }
    return respond(400, { error: "Bad request" });
  } catch (_e) {
    return respond(500, { error: "Something went wrong. Please try again" });
  }
});
