// queue-image: lets the Work Queue's Claude chats open screenshots the owner attaches to board tasks (private bucket dev-queue).
// Server only: called from the database (net.http_post) with x-cron-secret. Returns short-lived signed links (10 minutes) for the
// screenshots of ONE task, looked up by its id, so nothing else in the bucket can be reached through it.
// Deployed as "queue-image", verify_jwt off (the function checks the secret itself).
import { createClient } from "npm:@supabase/supabase-js@2.118.0";
const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false, autoRefreshToken: false } });
Deno.serve(async (req) => {
  const json = (s: number, d: unknown) => new Response(JSON.stringify(d), { status: s, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
  if (req.method !== "POST") return json(405, { error: "POST required" });
  const secret = String(req.headers.get("x-cron-secret") || "");
  if (!secret || (await admin.rpc("shop_check_cron_secret", { p_secret: secret })).data !== true) return json(403, { error: "no" });
  try {
    const body = await req.json().catch(() => ({}));
    const id = String(body.id || "");
    if (!/^[0-9a-f-]{36}$/.test(id)) return json(400, { error: "task id needed" });
    const { data: t } = await admin.from("dev_queue").select("images").eq("id", id).maybeSingle();
    const paths = (Array.isArray(t?.images) ? t!.images : []).map(String).filter((p: string) => /^[0-9A-Za-z/_.-]{5,200}$/.test(p) && !p.includes("..")).slice(0, 10);
    if (!paths.length) return json(200, { urls: [] });
    const { data, error } = await admin.storage.from("dev-queue").createSignedUrls(paths, 600);
    if (error) return json(500, { error: error.message });
    return json(200, { urls: (data || []).map((x: any) => x.signedUrl).filter(Boolean) });
  } catch (e) { return json(500, { error: String((e as any)?.message || e) }); }
});
