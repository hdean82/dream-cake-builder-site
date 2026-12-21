// topper-art: flat printable topper art (edible image sheets and cardstock) made on fal.ai.
// Dec 21, 2026 (owner said yes to testing): step 1 is a server-only test action so the owner can compare models by looks.
// Called from the database (net.http_post) with x-cron-secret; nothing public yet. The artist-facing actions come later.
// Deployed as "topper-art", verify_jwt off (the function checks the secret itself).
import { createClient } from "npm:@supabase/supabase-js@2.118.0";
const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false, autoRefreshToken: false } });
// Only these models may be called, with only these inputs.
const MODELS: Record<string, (p: string) => Record<string, unknown>> = {
  "fal-ai/nano-banana": (p) => ({ prompt: p, num_images: 1, aspect_ratio: "1:1", output_format: "png" }),
  "fal-ai/nano-banana-pro": (p) => ({ prompt: p, num_images: 1, aspect_ratio: "1:1", resolution: "1K", output_format: "png" }),
  "fal-ai/flux-2-pro": (p) => ({ prompt: p, image_size: "square_hd", output_format: "png" }),
};
Deno.serve(async (req) => {
  const json = (s: number, d: unknown) => new Response(JSON.stringify(d), { status: s, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
  if (req.method !== "POST") return json(405, { error: "POST required" });
  const secret = String(req.headers.get("x-cron-secret") || "");
  if (!secret || (await admin.rpc("shop_check_cron_secret", { p_secret: secret })).data !== true) return json(403, { error: "no" });
  try {
    const b = await req.json().catch(() => ({}));
    if (b.action !== "test") return json(400, { error: "unknown action" });
    const model = String(b.model || ""), prompt = String(b.prompt || "").slice(0, 1500);
    if (!MODELS[model] || prompt.length < 10) return json(400, { error: "model or prompt" });
    const key = Deno.env.get("FAL_KEY"); if (!key) return json(500, { error: "not-configured" });
    const r = await fetch("https://fal.run/" + model, { method: "POST", headers: { Authorization: "Key " + key, "Content-Type": "application/json" }, body: JSON.stringify(MODELS[model](prompt)), signal: AbortSignal.timeout(120000) });
    const j: any = await r.json().catch(() => ({}));
    if (!r.ok) return json(502, { error: "fal-" + r.status, detail: JSON.stringify(j).slice(0, 300) });
    return json(200, { model, urls: (j.images || []).map((x: any) => x.url).filter(Boolean) });
  } catch (e) { return json(500, { error: String((e as any)?.message || e) }); }
});
