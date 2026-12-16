// Turns a short "Share > Copy Link" address from a phone (vm.tiktok.com/…, facebook.com/share/…, pin.it/…) into the full post address,
// so the post can show in an artist's website carousel. Only follows redirects between the social sites listed here and never
// returns page contents. Who: any signed-in user. Deployed as "social-link", verify_jwt off (it checks the sign-in itself).
//   POST {url} -> {url} or {url:""}
import { createClient } from "npm:@supabase/supabase-js@2.118.0";
const ORIGINS = new Set(["https://dreamcakebuilder.com", "https://www.dreamcakebuilder.com"]);
const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false, autoRefreshToken: false } });
const HOST = /^([a-z0-9-]{1,10}\.)?(instagram\.com|tiktok\.com|facebook\.com|fb\.watch|fb\.com|pinterest\.(com|co\.uk|ca)|pin\.it|youtube\.com|youtu\.be)$/i;
const ok = (u: string) => { try { const x = new URL(u); return x.protocol === "https:" && !x.port && !x.username && HOST.test(x.hostname) ? x : null; } catch { return null; } };
const UA = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1";
const FULL = /instagram\.com\/([\w.]+\/)?(p|reels?|tv)\/|tiktok\.com\/@[\w.-]+\/(video|photo)\/|facebook\.com\/(reel\/\d|watch\/?\?|permalink\.php|story\.php|photo|[^?]*\/(posts|videos|photos)\/)|pinterest\.[a-z.]+\/pin\/\d/i;

Deno.serve(async (req) => {
  const origin = req.headers.get("origin");
  const headers: Record<string, string> = { "Content-Type": "application/json", "Cache-Control": "no-store", "Vary": "Origin", "Access-Control-Allow-Headers": "authorization, apikey, x-client-info, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS" };
  if (origin && ORIGINS.has(origin)) headers["Access-Control-Allow-Origin"] = origin;
  const reply = (status: number, data: unknown) => new Response(JSON.stringify(data), { status, headers });
  if (origin && !ORIGINS.has(origin)) return reply(403, { error: "Origin not allowed" });
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers });
  if (req.method !== "POST") return reply(405, { error: "POST required" });
  const auth = req.headers.get("authorization") || "";
  if (!auth.startsWith("Bearer ")) return reply(401, { error: "Sign in required" });
  try {
    const { data: u, error } = await admin.auth.getUser(auth.slice(7));
    if (error || !u.user) return reply(401, { error: "Sign in required" });
    const raw = await req.text();
    if (raw.length > 2000) return reply(413, { error: "Too long" });
    let at = ok(String(JSON.parse(raw || "{}").url || "").trim().slice(0, 600));
    if (!at) return reply(400, { error: "Not a link we can use" });
    for (let i = 0; i < 6; i++) {
      if (FULL.test(at.href)) return reply(200, { url: at.href.slice(0, 600) });
      const r = await fetch(at.href, { redirect: "manual", headers: { "User-Agent": UA, "Accept": "text/html" }, signal: AbortSignal.timeout(7000) });
      await r.body?.cancel();
      const loc = r.headers.get("location"); if (!loc) break;
      let next = ok(new URL(loc, at).href); if (!next) break;
      // Facebook sends visitors who aren't signed in to a login page that carries the real address.
      const inner = /^\/login/i.test(next.pathname) ? ok(next.searchParams.get("next") || "") : null;
      at = inner || next;
    }
    return reply(200, { url: FULL.test(at.href) ? at.href.slice(0, 600) : "" });
  } catch { return reply(200, { url: "" }); }
});
