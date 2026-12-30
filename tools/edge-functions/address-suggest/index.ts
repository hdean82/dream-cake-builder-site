// address-suggest: as-you-type US address suggestions for the public order form (request.html), powered by Geoapify.
// The Geoapify key lives only in the GEOAPIFY_KEY secret, never in the site. Public on purpose (verify_jwt off): it returns
// address text only. Light per-visitor limit + short-text guard keep the free daily allowance safe.
const KEY = Deno.env.get("GEOAPIFY_KEY") || "";
const hits = new Map<string, number[]>();
// Bias toward the cake artist's area (Dec 20): the shop's pickup address is read on the server and only its
// coordinates are used, never sent back, so a private address stays private.
const SB_URL = Deno.env.get("SUPABASE_URL") || "";
const SB_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
const near = new Map<string, { at: number; ll: string }>();
async function shopLL(slug: string): Promise<string> {
  if (!slug || !/^[a-z0-9-]{2,60}$/.test(slug) || !SB_URL || !SB_KEY) return "";
  const c = near.get(slug);
  if (c && Date.now() - c.at < 6 * 3600e3) return c.ll;
  let ll = "";
  try {
    const r = await fetch(SB_URL + "/rest/v1/shop_businesses?select=id,pickup_address&slug=eq." + encodeURIComponent(slug), { headers: { apikey: SB_KEY, Authorization: "Bearer " + SB_KEY } });
    const row = r.ok ? ((await r.json())[0] || {}) : {};
    let a = String(row.pickup_address || "").trim();
    // Sim R2 S-01: a shop that shares its address only after payment never gets a bias, so nothing about it can leak.
    if (a && row.id && /^[0-9a-f-]{36}$/.test(String(row.id))) {
      const sr = await fetch(SB_URL + "/rest/v1/shop_snapshots?select=ppo:data->settings->>pickupPaidOnly,pl:data->public->form->>pickupLater&business_id=eq." + row.id, { headers: { apikey: SB_KEY, Authorization: "Bearer " + SB_KEY } });
      const sn = sr.ok ? ((await sr.json())[0] || {}) : { ppo: "true" };
      if (sn.ppo !== "false" || sn.pl === "true") a = "";
    }
    if (a.length > 4) {
      const g = await fetch("https://api.geoapify.com/v1/geocode/search?format=json&limit=1&filter=countrycode:us&text=" + encodeURIComponent(a) + "&apiKey=" + encodeURIComponent(KEY));
      const x = g.ok ? ((await g.json()).results || [])[0] : null;
      if (x && isFinite(x.lon) && isFinite(x.lat)) ll = (+x.lon).toFixed(3) + "," + (+x.lat).toFixed(3);
    }
  } catch (_e) { /* no bias */ }
  if (near.size > 2000) near.clear();
  near.set(slug, { at: Date.now(), ll });
  return ll;
}
let daily = { day: "", n: 0 };
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "content-type", "Access-Control-Allow-Methods": "GET,OPTIONS" };
const out = (s: number, d: unknown) => new Response(JSON.stringify(d), { status: s, headers: { ...cors, "Content-Type": "application/json", "Cache-Control": "no-store" } });
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });
  if (req.method !== "GET") return out(405, { error: "GET required" });
  if (!KEY) return out(200, { items: [] });
  const q = (new URL(req.url).searchParams.get("q") || "").trim().slice(0, 120);
  if (q.length < 4) return out(200, { items: [] });
  const ip = (req.headers.get("cf-connecting-ip") || (req.headers.get("x-forwarded-for") || "x").split(",").pop() || "x").trim();
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < 60000);
  if (recent.length >= 40) return out(429, { items: [] });
  recent.push(now); hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  const day = new Date().toISOString().slice(0, 10);
  if (daily.day !== day) daily = { day, n: 0 };
  if (++daily.n > 2500) return out(200, { items: [] }); // stay under Geoapify's free 3,000/day
  try {
    const ll = await shopLL((new URL(req.url).searchParams.get("shop") || "").toLowerCase());
    const u = "https://api.geoapify.com/v1/geocode/autocomplete?format=json&limit=5&lang=en&filter=countrycode:us" + (ll ? "&bias=proximity:" + ll : "") + "&text=" + encodeURIComponent(q) + "&apiKey=" + encodeURIComponent(KEY);
    const r = await fetch(u);
    if (!r.ok) return out(200, { items: [] });
    const j = await r.json();
    const items = (j.results || []).map((x: any) => ({
      label: String(x.formatted || "").slice(0, 200),
      line: String([x.housenumber, x.street].filter(Boolean).join(" ") || x.address_line1 || "").slice(0, 120),
      city: String(x.city || x.town || x.village || x.county || "").slice(0, 60),
      state: String(x.state_code || "").slice(0, 3),
      zip: String(x.postcode || "").slice(0, 10),
    })).filter((x: any) => x.label);
    return out(200, { items });
  } catch (_e) { return out(200, { items: [] }); }
});
