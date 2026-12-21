// barcode-lookup: the Orders app scans a grocery barcode and asks here what the product is (owner said yes, Dec 21).
// Looks the number up in Open Food Facts (free, open data, no key) and returns only product facts: name, brand,
// package size, ingredient list, allergens and nutrition per 100 g (owner said yes, Dec 21). Signed-in artists only (verify_jwt on). Barcodes never hold prices.
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info", "Access-Control-Allow-Methods": "POST,OPTIONS" };
const out = (s: number, d: unknown) => new Response(JSON.stringify(d), { status: s, headers: { ...cors, "Content-Type": "application/json", "Cache-Control": "no-store" } });
const hits = new Map<string, number[]>();
const cache = new Map<string, { at: number; d: unknown }>();
// Open Food Facts allergen tags -> the app's allergen names (FOOD_ALLERGENS in shop.html).
const ALG: Record<string, string> = { milk: "Milk", eggs: "Eggs", gluten: "Wheat", soybeans: "Soy", peanuts: "Peanuts", nuts: "Tree nuts", "sesame-seeds": "Sesame", fish: "Fish", crustaceans: "Shellfish", molluscs: "Shellfish", "sulphur-dioxide-and-sulphites": "Sulfites", mustard: "Mustard" };
const UNIT: Record<string, [string, number]> = { g: ["g", 1], kg: ["kg", 1], mg: ["g", 0.001], oz: ["oz", 1], lb: ["lb", 1], lbs: ["lb", 1], ml: ["ml", 1], cl: ["ml", 10], dl: ["ml", 100], l: ["l", 1], "fl oz": ["ml", 29.5735], "fl. oz": ["ml", 29.5735], floz: ["ml", 29.5735], ct: ["each", 1], count: ["each", 1], pcs: ["each", 1], eggs: ["each", 1] };
// The size as printed on the package first ("5 lb (2.26 kg)" stays 5 lb), then the database's metric figure.
function size(p: any): { size: number; unit: string } | null {
  const m = /(\d+(?:[.,]\d+)?)\s*(fl\.?\s*oz|floz|kg|mg|g|oz|lbs?|ml|cl|dl|l|ct|count|pcs|eggs)\b/i.exec(String(p.quantity || ""));
  if (m) {
    const n = +m[1].replace(",", "."), u = m[2].toLowerCase().replace(/[.\s]/g, "");
    const k = UNIT[u];
    if (k && n > 0) return { size: +(n * k[1]).toFixed(2), unit: k[0] };
  }
  const pq = +p.product_quantity, pu = String(p.product_quantity_unit || "").toLowerCase().trim();
  return pq > 0 && UNIT[pu] ? { size: +(pq * UNIT[pu][1]).toFixed(2), unit: UNIT[pu][0] } : null;
}
// Nutrition per 100 g, only when the package lists calories. Cholesterol and sodium come back in mg.
function nut(p: any): Record<string, number> | null {
  const n = p.nutriments || {}, v = (k: string) => { const r = n[k + "_100g"]; if (r == null || r === "") return null; const x = +r; return isFinite(x) && x >= 0 ? x : null; };
  let kcal = v("energy-kcal");
  if (kcal == null && v("energy") != null) kcal = (v("energy") as number) / 4.184;
  if (kcal == null) return null;
  const o: Record<string, number> = { kcal: Math.round(kcal) };
  const g: [string, string, number][] = [["fat", "fat", 1], ["saturated-fat", "satfat", 1], ["trans-fat", "trans", 1], ["cholesterol", "chol", 1000], ["sodium", "sodium", 1000], ["carbohydrates", "carbs", 1], ["fiber", "fiber", 1], ["sugars", "sugars", 1], ["added-sugars", "added", 1], ["proteins", "protein", 1]];
  for (const [k, key, m] of g) { const x = v(k); if (x != null) o[key] = +(x * m).toFixed(2); }
  return o;
}
// The small front photo, fetched here so the app never loads pictures from other sites (owner said yes, Dec 21). Only from
// Open Food Facts' own image host, only a real picture, at most 80 KB; sent back as a data URL the app saves to its own storage.
async function photo(p: any): Promise<string> {
  try {
    const u = new URL(String(p.image_front_small_url || ""));
    if (u.protocol !== "https:" || !/^(images|static)\.openfoodfacts\.org$/.test(u.hostname)) return "";
    const r = await fetch(u, { headers: { "User-Agent": "DreamCakeBuilder/1.0 (recipe costing app)" }, signal: AbortSignal.timeout(6000), redirect: "error" });
    const t = (r.headers.get("content-type") || "").split(";")[0].trim();
    if (!r.ok || !/^image\/(jpeg|png|webp)$/.test(t)) return "";
    const b = new Uint8Array(await r.arrayBuffer());
    if (!b.length || b.length > 80000) return "";
    let bin = ""; for (let i = 0; i < b.length; i += 8192) bin += String.fromCharCode(...b.subarray(i, i + 8192));
    return `data:${t};base64,${btoa(bin)}`;
  } catch (_e) { return ""; }
}
// Allergens the ingredient list names, added to the database's own tags (the artist checks them against the package).
const WORDS: [RegExp, string][] = [[/\bwheat\b/i, "Wheat"], [/\b(milk|whey|casein|lactose|cheese|buttermilk)\b/i, "Milk"], [/\beggs?\b/i, "Eggs"], [/\bsoy(a|bean)?s?\b/i, "Soy"], [/\bpeanuts?\b/i, "Peanuts"], [/\b(almonds?|pecans?|walnuts?|cashews?|hazelnuts?|pistachios?|macadamias?)\b/i, "Tree nuts"], [/\bsesame\b/i, "Sesame"]];
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });
  if (req.method !== "POST") return out(405, { error: "POST required" });
  const code = String((await req.json().catch(() => ({}))).code || "").replace(/\D/g, "");
  if (code.length < 8 || code.length > 14) return out(400, { error: "That doesn't look like a barcode number" });
  const who = (req.headers.get("authorization") || "x").slice(-24), now = Date.now();
  const recent = (hits.get(who) || []).filter((t) => now - t < 60000);
  if (recent.length >= 30) return out(429, { error: "Too many scans in a minute. Wait a moment." });
  recent.push(now); hits.set(who, recent); if (hits.size > 5000) hits.clear();
  const c = cache.get(code);
  if (c && now - c.at < 864e5) return out(200, c.d);
  try {
    const f = "product_name,product_name_en,generic_name_en,brands,quantity,product_quantity,product_quantity_unit,ingredients_text_en,ingredients_text,allergens_tags,nutriments,serving_size,image_front_small_url";
    const r = await fetch(`https://world.openfoodfacts.org/api/v2/product/${code}.json?fields=${f}`, { headers: { "User-Agent": "DreamCakeBuilder/1.0 (recipe costing app)" }, signal: AbortSignal.timeout(9000) });
    const j = r.ok ? await r.json() : {};
    const p = j && j.status === 1 ? j.product || {} : null;
    let d: unknown = { found: false, code };
    if (p) {
      const s = size(p);
      d = {
        found: true, code,
        name: String(p.product_name_en || p.product_name || p.generic_name_en || "").trim().slice(0, 120),
        brand: String(p.brands || "").split(",")[0].trim().slice(0, 60),
        size: s ? s.size : null, unit: s ? s.unit : null,
        ingredients: String(p.ingredients_text_en || p.ingredients_text || "").replace(/_/g, "").replace(/\s+/g, " ").trim().slice(0, 1500),
        nut: nut(p),
        serving: String(p.serving_size || "").trim().slice(0, 60),
        photo: await photo(p),
        allergens: [...new Set([...(p.allergens_tags || []).map((t: string) => ALG[String(t).replace(/^[a-z]{2}:/, "")]), ...WORDS.filter(([r]) => r.test(String(p.ingredients_text_en || p.ingredients_text || ""))).map(([, a]) => a)].filter(Boolean))],
      };
    }
    if (r.ok || r.status === 404) { if (cache.size > 3000) cache.clear(); cache.set(code, { at: now, d }); }
    else return out(502, { error: "The product lookup isn't answering. Try again, or fill it in yourself." });
    return out(200, d);
  } catch (_e) {
    return out(502, { error: "The product lookup isn't answering. Try again, or fill it in yourself." });
  }
});
