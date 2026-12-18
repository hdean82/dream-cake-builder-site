// One-time helper: copies photos an artist already has on their own website into their Dream website gallery
// (table shop_gallery, files in shop-files/<shop id>/portfolio/). Called from the database with the x-cron-secret header only.
// POST { business, items: [{ ref, src, thumb, title, cat, sort }] }   (25 at a time; sources must be on an allowed host)
import { createClient } from "npm:@supabase/supabase-js@2.118.0";
const env = (k: string) => Deno.env.get(k) || "";
const keyFrom = (name: string, legacy: string) => { try { return JSON.parse(env(name) || "{}").default || env(legacy); } catch { return env(legacy); } };
const admin = createClient(env("SUPABASE_URL"), keyFrom("SUPABASE_SECRET_KEYS", "SUPABASE_SERVICE_ROLE_KEY"), { auth: { persistSession: false, autoRefreshToken: false } });
// Sites we copy from: the owner's own (Sprinkle Me Silly, Dec 14) and MyMoniCakes (a tester onboarded by the owner, Dec 17).
const HOSTS = new Set(["www.sprinklemesilly.com", "mymonicakes.com"]);
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
const okUrl = (u: unknown) => { try { const x = new URL(String(u)); return x.protocol === "https:" && HOSTS.has(x.hostname) && /\.(jpe?g|png|webp)$/i.test(x.pathname); } catch { return false; } };
async function copy(url: string, path: string) {
  const r = await fetch(url, { signal: AbortSignal.timeout(20000) });
  if (!r.ok) throw new Error("fetch " + r.status);
  const type = (r.headers.get("content-type") || "image/jpeg").split(";")[0];
  if (!/^image\/(jpeg|png|webp)$/.test(type)) throw new Error("type " + type);
  const buf = new Uint8Array(await r.arrayBuffer());
  if (buf.length > 8_000_000) throw new Error("too big");
  const up = await admin.storage.from("shop-files").upload(path, buf, { contentType: type, upsert: true, cacheControl: "31536000" });
  if (up.error) throw new Error(up.error.message);
}
Deno.serve(async (req) => {
  if (req.method !== "POST") return new Response("Use POST", { status: 405 });
  const given = req.headers.get("x-cron-secret") || "";
  const chk = given.length >= 32 ? await admin.rpc("shop_check_cron_secret", { p_secret: given }) : { data: false };
  if (chk.data !== true) return new Response("No", { status: 401 });
  const b = await req.json().catch(() => ({}));
  const bid = String(b.business || "");
  // {source:"sms", offset}: read the list from the Sprinkle Me Silly site's own gallery file instead of sending it.
  if (b.source === "sms") {
    const r = await fetch("https://www.sprinklemesilly.com/tools/data.json", { signal: AbortSignal.timeout(20000) });
    const d: any = r.ok ? await r.json() : {};
    const NAMES: Record<string, string> = { "RK Treats": "Rice Krispie Treats", "Lollipop Design": "Lollipops", "Pretzel Designs": "Pretzels" };
    const all: any[] = [];
    Object.values(d.galleries || {}).forEach((g: any, ci: number) => {
      const h = String(g.h1 || "").replace(/ Gallery$/, "").trim(), cat = NAMES[h] || h;
      (g.items || []).forEach((it: any, i: number) => all.push({ ref: it.ref, src: `https://www.sprinklemesilly.com/img/g/${it.ref}.jpg`, thumb: `https://www.sprinklemesilly.com/img/g/t/${it.ref}.jpg`, title: it.title || it.label || "", cat, sort: ci * 10000 + i }));
    });
    const off = Math.max(0, Math.trunc(Number(b.offset) || 0));
    b.items = all.slice(off, off + 25);
    b.total = all.length;
  }
  // {photo: {src, kind: "hero" | "about"}}: copy one photo from the owner's old site files on GitHub for the website's main photo or artist photo; returns its path.
  if (b.photo) {
    const src = String(b.photo.src || ""), kind = ["about", "shot", "icon"].includes(b.photo.kind) ? b.photo.kind : "hero";
    let ok = false; try { const x = new URL(src); ok = x.protocol === "https:" && ((x.hostname === "raw.githubusercontent.com" && x.pathname.startsWith("/hdean82/sprinklemesilly/")) || (x.hostname === "mymonicakes.com" && x.pathname.startsWith("/wp-content/uploads/"))) && (kind === "icon" ? /\.png$/i : /\.(jpe?g)$/i).test(x.pathname); } catch { ok = false; }
    if (!UUID.test(bid) || !ok) return Response.json({ ok: false, error: "bad request" }, { status: 400 });
    const path = `${bid}/portfolio/site-${kind}-${crypto.randomUUID()}.${kind === "icon" ? "png" : "jpg"}`;
    try { await copy(src, path); } catch (e) { return Response.json({ ok: false, error: String((e as Error).message).slice(0, 120) }, { status: 502 }); }
    return Response.json({ ok: true, path });
  }
  if (!UUID.test(bid) || !Array.isArray(b.items) || b.items.length > 25) return Response.json({ ok: false, error: "bad request" }, { status: 400 });
  let added = 0; const failed: string[] = [];
  for (const it of b.items) {
    const ref = String(it?.ref || "").replace(/[^A-Za-z0-9-]/g, "").slice(0, 40);
    try {
      if (!ref || !okUrl(it.src) || (it.thumb && !okUrl(it.thumb))) throw new Error("bad item");
      const path = `${bid}/portfolio/site-${ref}.jpg`, thumb = it.thumb ? `${bid}/portfolio/site-${ref}-t.jpg` : null;
      const have = await admin.from("shop_gallery").select("id").eq("business_id", bid).eq("path", path).maybeSingle();
      if (have.data) continue;
      await copy(it.src, path);
      if (thumb) await copy(it.thumb, thumb);
      const ins = await admin.from("shop_gallery").insert({ business_id: bid, path, thumb,
        title: String(it.title || "").trim().slice(0, 80), cat: String(it.cat || "").trim().slice(0, 40), sort: Number(it.sort) || 0 });
      if (ins.error) throw new Error(ins.error.message);
      added++;
    } catch (e) { failed.push(ref + ": " + String((e as Error).message).slice(0, 80)); }
  }
  return Response.json({ ok: true, added, failed, total: b.total ?? null });
});
