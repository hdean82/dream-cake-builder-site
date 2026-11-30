// Lets a Business-plan cake artist send customer emails from their own domain (like hello@sprinklemesilly.com).
// POST { action: "get" | "add" | "check" | "local" | "remove", domain?, local? }
// The domain is set up in Resend; the artist adds the DNS records it gives at their domain host, then taps Check.
import { createClient } from "npm:@supabase/supabase-js@2.118.0";

const ORIGINS = new Set(["https://dreamcakebuilder.com", "https://www.dreamcakebuilder.com"]);
const okOrigin = (o: string | null) => !!o && (ORIGINS.has(o) || /^https:\/\/[a-z0-9-]+(\.[a-z0-9-]+)?\.pages\.dev$/.test(o));
const DOMAIN = /^([a-z0-9-]{1,63}\.)+[a-z]{2,24}$/;
const BLOCK = /(^|\.)(dreamcakebuilder\.com|gmail\.com|googlemail\.com|yahoo\.[a-z.]+|hotmail\.[a-z.]+|outlook\.[a-z.]+|live\.com|msn\.com|icloud\.com|me\.com|mac\.com|aol\.com|proton\.me|protonmail\.com|ymail\.com|comcast\.net|att\.net|sbcglobal\.net|bellsouth\.net|verizon\.net)$/;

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
  const key = Deno.env.get("RESEND_API_KEY");
  if (!key) return respond(503, { error: "Email isn't switched on yet" });
  const bearer = req.headers.get("Authorization") || "";
  if (!/^Bearer [\w.-]+$/.test(bearer)) return respond(401, { error: "Sign in first" });
  let p: any;
  try { const raw = await req.text(); if (raw.length > 2000) return respond(400, { error: "Bad request" }); p = JSON.parse(raw); } catch { return respond(400, { error: "Bad request" }); }

  const url = Deno.env.get("SUPABASE_URL")!;
  const user = createClient(url, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: bearer } }, auth: { persistSession: false, autoRefreshToken: false } });
  const admin = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false, autoRefreshToken: false } });
  const resend = async (path: string, method = "GET", body?: unknown) => {
    const r = await fetch("https://api.resend.com" + path, { method, signal: AbortSignal.timeout(15000), headers: { Authorization: "Bearer " + key, "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined });
    const j = await r.json().catch(() => ({}));
    return { ok: r.ok, status: r.status, j };
  };
  const view = (row: any) => row ? { domain: row.domain, status: row.status, local: row.from_local, records: row.records || [] } : null;
  const recs = (list: any) => (Array.isArray(list) ? list : []).map((r: any) => ({ type: String(r.type || ""), name: String(r.name || ""), value: String(r.value || ""), priority: r.priority ?? null, status: String(r.status || "") }));

  try {
    const auth = await user.auth.getUser(bearer.slice(7));
    const uid = auth.data.user?.id;
    if (auth.error || !uid) return respond(401, { error: "Sign in first" });
    const biz = await admin.from("shop_businesses").select("id").eq("owner_id", uid).maybeSingle();
    if (!biz.data) return respond(409, { error: "Open Orders once while signed in, then try again" });
    const bid = biz.data.id;
    const cur = (await admin.from("shop_mail_domains").select("*").eq("business_id", bid).maybeSingle()).data;
    const action = String(p?.action || "get");

    if (action === "get") return respond(200, { domain: view(cur) });
    if (action === "remove") {
      if (cur?.resend_id) await resend("/domains/" + encodeURIComponent(cur.resend_id), "DELETE").catch(() => null);
      await admin.from("shop_mail_domains").delete().eq("business_id", bid);
      return respond(200, { domain: null });
    }
    const plan = await admin.rpc("shop_has_business", { p_business: bid });
    if (plan.data !== true) return respond(403, { error: "Sending from your own domain is part of the Business plan" });

    if (action === "local") {
      const local = String(p?.local || "").trim().toLowerCase();
      if (!/^[a-z0-9._-]{1,40}$/.test(local) || /^[._-]|[._-]$/.test(local)) return respond(400, { error: "Use letters, numbers, dots or dashes, like hello or orders" });
      if (!cur) return respond(400, { error: "Add your domain first" });
      const u = await admin.from("shop_mail_domains").update({ from_local: local, updated_at: new Date().toISOString() }).eq("business_id", bid).select("*").single();
      return respond(200, { domain: view(u.data) });
    }
    if (action === "add") {
      const domain = String(p?.domain || "").trim().toLowerCase().replace(/^https?:\/\//, "").replace(/^www\./, "").replace(/\/.*$/, "").replace(/^.*@/, "");
      if (!DOMAIN.test(domain) || domain.length > 253) return respond(400, { error: "Type just your domain, like sprinklemesilly.com" });
      if (BLOCK.test(domain)) return respond(400, { error: "Use a domain you own, like sprinklemesilly.com. Gmail, Yahoo and similar addresses can't be used" });
      if (cur && cur.domain === domain) return respond(200, { domain: view(cur) });
      const taken = await admin.from("shop_mail_domains").select("business_id").eq("domain", domain).maybeSingle();
      if (taken.data && taken.data.business_id !== bid) return respond(409, { error: "That domain is already set up on another account" });
      if (cur?.resend_id) await resend("/domains/" + encodeURIComponent(cur.resend_id), "DELETE").catch(() => null);
      let r = await resend("/domains", "POST", { name: domain });
      if (!r.ok && r.status !== 401) {
        // Already in our Resend account (for example added before): reuse it.
        const list = await resend("/domains");
        const hit = (list.j?.data || []).find((d: any) => d.name === domain);
        if (hit) r = await resend("/domains/" + hit.id);
      }
      if (r.status === 401) return respond(503, { error: "Own-domain sending isn't switched on for Dream Cake Builder yet" });
      if (!r.ok || !r.j?.id) return respond(502, { error: "Couldn't set up that domain. Please try again" });
      const row = { business_id: bid, domain, resend_id: r.j.id, status: String(r.j.status || "pending"), records: recs(r.j.records), from_local: cur?.from_local || "hello", updated_at: new Date().toISOString() };
      const up = await admin.from("shop_mail_domains").upsert(row).select("*").single();
      if (up.error) throw up.error;
      return respond(200, { domain: view(up.data) });
    }
    if (action === "check") {
      if (!cur?.resend_id) return respond(400, { error: "Add your domain first" });
      if (cur.status !== "verified") await resend("/domains/" + encodeURIComponent(cur.resend_id) + "/verify", "POST").catch(() => null);
      const r = await resend("/domains/" + encodeURIComponent(cur.resend_id));
      if (!r.ok) return respond(502, { error: "Couldn't check right now. Please try again" });
      const u = await admin.from("shop_mail_domains").update({ status: String(r.j.status || cur.status), records: recs(r.j.records), updated_at: new Date().toISOString() }).eq("business_id", bid).select("*").single();
      return respond(200, { domain: view(u.data) });
    }
    return respond(400, { error: "Bad request" });
  } catch (_e) {
    return respond(500, { error: "Something went wrong. Please try again" });
  }
});
