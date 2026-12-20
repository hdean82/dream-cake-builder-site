// address-suggest: as-you-type US address suggestions for the public order form (request.html), powered by Geoapify.
// The Geoapify key lives only in the GEOAPIFY_KEY secret, never in the site. Public on purpose (verify_jwt off): it returns
// address text only. Light per-visitor limit + short-text guard keep the free daily allowance safe.
const KEY = Deno.env.get("GEOAPIFY_KEY") || "";
const hits = new Map<string, number[]>();
let daily = { day: "", n: 0 };
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "content-type", "Access-Control-Allow-Methods": "GET,OPTIONS" };
const out = (s: number, d: unknown) => new Response(JSON.stringify(d), { status: s, headers: { ...cors, "Content-Type": "application/json", "Cache-Control": "no-store" } });
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });
  if (req.method !== "GET") return out(405, { error: "GET required" });
  if (!KEY) return out(200, { items: [] });
  const q = (new URL(req.url).searchParams.get("q") || "").trim().slice(0, 120);
  if (q.length < 4) return out(200, { items: [] });
  const ip = (req.headers.get("x-forwarded-for") || "x").split(",")[0].trim();
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < 60000);
  if (recent.length >= 40) return out(429, { items: [] });
  recent.push(now); hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  const day = new Date().toISOString().slice(0, 10);
  if (daily.day !== day) daily = { day, n: 0 };
  if (++daily.n > 2500) return out(200, { items: [] }); // stay under Geoapify's free 3,000/day
  try {
    const u = "https://api.geoapify.com/v1/geocode/autocomplete?format=json&limit=5&lang=en&filter=countrycode:us&text=" + encodeURIComponent(q) + "&apiKey=" + encodeURIComponent(KEY);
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
