// CHECK ONLY (Dec 16): can our own Meta connection read a business account's newest posts (official Business Discovery call)?
// Needs META_PAGE_TOKEN to carry instagram_basic, instagram_manage_insights and pages_read_engagement (and ads_read if the Page role came through Business Manager).
// On Dec 16 it answered "(#10) Application does not have permission". Server job only (x-cron-secret). Never returns the token.
import { createClient } from "npm:@supabase/supabase-js@2.118.0";
const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const G = "https://graph.facebook.com/v21.0", T = Deno.env.get("META_PAGE_TOKEN") || "", IG = Deno.env.get("IG_USER_ID") || "";
const get = async (p: string) => {
  const r = await fetch(`${G}/${p}${p.includes("?") ? "&" : "?"}access_token=${encodeURIComponent(T)}`, { signal: AbortSignal.timeout(15000) });
  const t = await r.text();
  return { s: r.status, b: (T ? t.split(T).join("[token]") : t).replace(/access_token=[^&"\\]+/g, "access_token=[token]") };
};
Deno.serve(async (req) => {
  const g = req.headers.get("x-cron-secret") || "";
  if (g.length < 32 || (await admin.rpc("shop_check_cron_secret", { p_secret: g })).data !== true) return new Response("no", { status: 401 });
  const f = "username,media.limit(4){id,caption,media_type,media_product_type,media_url,thumbnail_url,permalink,timestamp}", out: Record<string, unknown> = {};
  for (const u of ["sprinklemesillycakes", "dreamcakebuilder"]) out[u] = await get(`${IG}?fields=${encodeURIComponent(`business_discovery.username(${u}){${f}}`)}`);
  return new Response(JSON.stringify(out), { headers: { "Content-Type": "application/json" } });
});
