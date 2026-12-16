// Social Queue: posts due items to Instagram and Facebook through Meta's Graph API.
//  - POST {action:"run"} with x-cron-secret (hourly cron): posts everything that is due.
//  - POST {action:"now", id} with the owner's sign-in: posts one item right away.
//  - POST {action:"check"} with the owner's sign-in: confirms the Meta connection (shows names only).
// Secrets (Supabase > Edge Functions > Secrets, pasted by the owner): META_PAGE_TOKEN, FB_PAGE_ID, IG_USER_ID.
// Sprinkle Me Silly (optional, same posts): SMS_FB_PAGE_ID, SMS_IG_USER_ID, and SMS_META_TOKEN (only if it needs its own key; otherwise META_PAGE_TOKEN is used).
// A row lists "instagram" and "facebook" for Dream Cake Builder, and "sms_instagram" and "sms_facebook" for Sprinkle Me Silly. Until Sprinkle Me Silly is connected, its entries are skipped without any error.
// Nothing posts twice: a row is claimed before posting, and each platform's result is saved the moment it succeeds.
import { createClient } from "npm:@supabase/supabase-js@2.118.0";
import { AsyncLocalStorage } from "node:async_hooks";

const SBU = Deno.env.get("SUPABASE_URL")!, SRK = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const admin = createClient(SBU, SRK, { auth: { persistSession: false } });
const G = "https://graph.facebook.com/v21.0";
type Acct = { tok: string; fb: string; ig: string };
const env = (k: string) => Deno.env.get(k) || "";
const MAIN = (): Acct => ({ tok: env("META_PAGE_TOKEN"), fb: env("FB_PAGE_ID"), ig: env("IG_USER_ID") });
const SMS = (): Acct => ({ tok: env("SMS_META_TOKEN") || env("META_PAGE_TOKEN"), fb: env("SMS_FB_PAGE_ID") || "330737020395796", ig: env("SMS_IG_USER_ID") || "17841401310903388" }); // Sprinkle Me Silly Cakery and @sprinklemesillycakes (public IDs, not secrets)
const als = new AsyncLocalStorage<Acct>(); // which account the current call posts to, so two runs never mix accounts
const cur = () => als.getStore() || MAIN();
const TOKEN = () => cur().tok, FB = () => cur().fb, IG = () => cur().ig;
const MAX_LATE_MS = 2 * 3600e3; // never post something more than 2 hours late
const json = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "Content-Type": "application/json" } });
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

// META_PAGE_TOKEN may be a system user token: Facebook Page posts need the Page's own token, so swap it once per start.
const pageToks: Record<string, string> = {};
async function pageToken(): Promise<string> {
  if (pageToks[FB()]) return pageToks[FB()];
  const r = await fetch(`${G}/${FB()}?${new URLSearchParams({ fields: "access_token", access_token: TOKEN() })}`, { signal: AbortSignal.timeout(30000) });
  const j: any = await r.json().catch(() => ({}));
  if (j?.access_token) return (pageToks[FB()] = j.access_token);
  return TOKEN(); // already a Page token
}

async function gcall(path: string, params: Record<string, string>, method = "POST", token = TOKEN()) {
  const body = new URLSearchParams({ ...params, access_token: token });
  const r = await fetch(method === "GET" ? `${G}${path}?${body}` : `${G}${path}`, { method, body: method === "GET" ? undefined : body, signal: AbortSignal.timeout(60000) });
  const j: any = await r.json().catch(() => ({}));
  if (!r.ok || j.error) throw new Error(`${path}: ${j?.error?.message || r.status}`);
  return j;
}

// A carousel is a feed post with 2 to 10 pictures in image_urls (image_url is the first one).
const pics = (row: any): string[] => row.kind === "feed" && !row.video_url && Array.isArray(row.image_urls) && row.image_urls.length > 1 ? row.image_urls.slice(0, 10) : [];

async function igReady(id: string) { // wait until Instagram has processed the media
  for (let i = 0; i < 30; i++) {
    const s = await gcall(`/${id}`, { fields: "status_code" }, "GET");
    if (s.status_code === "FINISHED") return;
    if (s.status_code === "ERROR" || s.status_code === "EXPIRED") throw new Error("Instagram could not process the media (" + s.status_code + ")");
    await sleep(4000);
  }
  throw new Error("Instagram took too long to process the media");
}

async function igPublish(row: any): Promise<string> {
  const many = pics(row);
  if (many.length) {
    const kids: string[] = [];
    for (const u of many) kids.push(String((await gcall(`/${IG()}/media`, { image_url: u, is_carousel_item: "true" })).id));
    for (const k of kids) await igReady(k);
    const c = await gcall(`/${IG()}/media`, { media_type: "CAROUSEL", children: kids.join(","), ...(row.caption ? { caption: row.caption } : {}) });
    await igReady(String(c.id));
    return String((await gcall(`/${IG()}/media_publish`, { creation_id: String(c.id) })).id);
  }
  const p: Record<string, string> = {};
  if (row.video_url) { p.media_type = row.kind === "story" ? "STORIES" : "REELS"; p.video_url = row.video_url; if (row.kind !== "story") { p.share_to_feed = "true"; if (row.image_url) p.cover_url = row.image_url; } }
  else if (row.kind === "story") { p.media_type = "STORIES"; p.image_url = row.image_url; }
  else p.image_url = row.image_url;
  if (row.kind !== "story" && row.caption) p.caption = row.caption;
  const c = await gcall(`/${IG()}/media`, p);
  await igReady(String(c.id));
  const pub = await gcall(`/${IG()}/media_publish`, { creation_id: c.id });
  return String(pub.id);
}

const fcall = async (path: string, params: Record<string, string>) => gcall(path, params, "POST", await pageToken());
// A video Story on Facebook: start, hand over the file's address, wait, then publish. It must never go through /videos, which puts it in the feed.
async function fbVideoStory(url: string): Promise<string> {
  const tok = await pageToken(), s = await fcall(`/${FB()}/video_stories`, { upload_phase: "start" });
  const u = await fetch(s.upload_url, { method: "POST", headers: { Authorization: `OAuth ${tok}`, file_url: url }, signal: AbortSignal.timeout(60000) });
  const j: any = await u.json().catch(() => ({}));
  if (!u.ok || !j.success) throw new Error("story upload: " + (j?.debug_info?.message || j?.error?.message || u.status));
  for (let i = 0; i < 15; i++) { // the upload has to finish before it can be published
    const v = await gcall(`/${s.video_id}`, { fields: "status" }, "GET", tok), st = v.status || {};
    if (st.video_status === "error" || st.uploading_phase?.status === "error" || st.processing_phase?.status === "error") throw new Error("Facebook could not process the story video");
    if (st.uploading_phase?.status === "complete" || st.video_status === "ready") break;
    await sleep(3000);
  }
  return String(s.video_id);
}
async function fbPublish(row: any): Promise<string> {
  if (row.video_url && row.kind === "story") {
    let vid = "";
    try { vid = await fbVideoStory(row.video_url); } catch (e) { if (!row.image_url) throw e; } // nothing is public yet, so the still Story can take its place
    if (vid) { const f = await fcall(`/${FB()}/video_stories`, { upload_phase: "finish", video_id: vid }); return String(f.post_id || vid); }
  } else if (row.video_url) {
    const j = await fcall(`/${FB()}/videos`, { file_url: row.video_url, description: row.caption || "" });
    return String(j.id);
  }
  if (row.kind === "story") {
    const ph = await fcall(`/${FB()}/photos`, { url: row.image_url, published: "false" });
    const st = await fcall(`/${FB()}/photo_stories`, { photo_id: String(ph.id) });
    return String(st.post_id || st.id || ph.id);
  }
  const many = pics(row);
  if (many.length) { // several pictures in one post: load each one unseen, then post them together
    const p: Record<string, string> = { message: row.caption || "" };
    for (let i = 0; i < many.length; i++) p[`attached_media[${i}]`] = JSON.stringify({ media_fbid: String((await fcall(`/${FB()}/photos`, { url: many[i], published: "false" })).id) });
    return String((await fcall(`/${FB()}/feed`, p)).id);
  }
  const j = await fcall(`/${FB()}/photos`, { url: row.image_url, caption: row.caption || "", published: "true" });
  return String(j.post_id || j.id);
}

async function postRow(row: any) {
  const results: Record<string, any> = { ...(row.results || {}) };
  const errs: string[] = [];
  const pls = row.platforms as string[];
  const ready = (pl: string) => !pl.startsWith("sms_") || (() => { const a = SMS(); return !!a.tok && !!(pl === "sms_facebook" ? a.fb : a.ig); })(); // Sprinkle Me Silly not connected yet: skip quietly
  for (const pl of pls) {
    if (results[pl]?.id || !ready(pl)) continue; // already posted there: never twice
    try {
      const base = pl.replace(/^sms_/, ""), acct = pl.startsWith("sms_") ? SMS() : MAIN();
      const id = await als.run(acct, async () => base === "instagram" ? await igPublish(row) : base === "facebook" ? await fbPublish(row) : "");
      if (!id) throw new Error("Unknown platform " + pl);
      results[pl] = { id, at: new Date().toISOString() };
      await admin.from("social_posts").update({ results }).eq("id", row.id); // save immediately
    } catch (e) { errs.push(`${pl}: ${(e as Error).message}`); }
  }
  const done = pls.filter(ready).every((pl) => results[pl]?.id);
  await admin.from("social_posts").update({
    results, status: done ? "posted" : "failed", error: errs.join(" | ") || null, posted_at: done ? new Date().toISOString() : null,
  }).eq("id", row.id);
  return { id: row.id, status: done ? "posted" : "failed", errors: errs };
}

async function claim(id?: string) {
  // Atomically take rows that are due so two runs can never post the same one.
  const now = new Date().toISOString();
  let q = admin.from("social_posts").update({ status: "posting", error: null }).eq("status", "scheduled").lte("post_at", now);
  if (id) q = admin.from("social_posts").update({ status: "posting", error: null }).eq("id", id).in("status", ["scheduled", "draft", "failed"]);
  const { data } = await q.select("*").order("post_at", { ascending: true }).limit(id ? 1 : 6);
  return data || [];
}

const ORIGINS = new Set(["https://www.dreamcakebuilder.com", "https://dreamcakebuilder.com"]);
// The Social Queue page calls this from the browser, so our own site gets the CORS headers (nobody else does).
Deno.serve(async (req) => {
  const o = req.headers.get("origin") || "";
  const H: Record<string, string> = ORIGINS.has(o) ? { "Access-Control-Allow-Origin": o, "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info", "Access-Control-Allow-Methods": "POST, OPTIONS", Vary: "Origin" } : {};
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: H });
  const res = await handle(req);
  for (const k in H) res.headers.set(k, H[k]);
  return res;
});

async function handle(req: Request): Promise<Response> {
  if (req.method !== "POST") return new Response("Use POST", { status: 405 });
  const body: any = await req.json().catch(() => ({}));
  const action = body.action || "run";
  const given = req.headers.get("x-cron-secret") || "";
  let isCron = false, isOwner = false;
  if (given.length >= 32) isCron = (await admin.rpc("shop_check_cron_secret", { p_secret: given })).data === true;
  if (!isCron) {
    const auth = req.headers.get("authorization") || "";
    if (auth.startsWith("Bearer ")) {
      const u = createClient(SBU, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: auth } }, auth: { persistSession: false } });
      isOwner = (await u.rpc("is_site_admin")).data === true;
    }
  }
  if (!isCron && !isOwner) return json({ error: "No" }, 401);

  if (action === "accounts") { // lists the Pages (and their Instagram accounts) this key can use: names and IDs only
    try {
      const r = await gcall("/me/assigned_pages", { fields: "id,name,instagram_business_account{id,username}", limit: "50" }, "GET");
      return json({ ok: true, pages: (r.data || []).map((x: any) => ({ id: x.id, name: x.name, ig: x.instagram_business_account || null })) });
    } catch (e) { return json({ ok: false, error: (e as Error).message }); }
  }
  if (action === "profiles") { // read-only look at the four profiles (text and links only)
    const out: any = {};
    for (const [nm, a] of [["dcb", MAIN()], ["sms", SMS()]] as [string, Acct][]) {
      out[nm] = {};
      await als.run(a, async () => {
        for (const f of ["name,about,description,website,category,fan_count,followers_count,link,phone,emails,single_line_address,hours,cover{source},picture{url}", "name,about,description,website,category,fan_count,link", "name,about,fan_count"]) {
          try { out[nm].facebook = await gcall(`/${FB()}`, { fields: f }, "GET", await pageToken()); break; } catch (e) { out[nm].facebook = { error: (e as Error).message }; }
        }
        for (const f of ["username,name,biography,website,followers_count,follows_count,media_count,profile_picture_url", "username,name,biography,website,media_count"]) {
          try { out[nm].instagram = await gcall(`/${IG()}`, { fields: f }, "GET"); break; } catch (e) { out[nm].instagram = { error: (e as Error).message }; }
        }
      });
    }
    return json({ ok: true, ...out });
  }
  if (action === "check") {
    if (!TOKEN() || !FB() || !IG()) return json({ ok: false, missing: [!TOKEN() && "META_PAGE_TOKEN", !FB() && "FB_PAGE_ID", !IG() && "IG_USER_ID"].filter(Boolean) });
    try {
      const f = await gcall(`/${FB()}`, { fields: "name" }, "GET");
      const i = await gcall(`/${IG()}`, { fields: "username" }, "GET");
      const out: any = { ok: true, facebook: f.name, instagram: i.username };
      const sm = SMS();
      if (sm.tok && sm.fb && sm.ig) {
        try {
          const sf = await als.run(sm, () => gcall(`/${FB()}`, { fields: "name" }, "GET")), si = await als.run(sm, () => gcall(`/${IG()}`, { fields: "username" }, "GET"));
          out.sms = { facebook: sf.name, instagram: si.username };
        } catch (e) { out.sms = { error: (e as Error).message }; }
      } else out.sms = { missing: [!sm.fb && "SMS_FB_PAGE_ID", !sm.ig && "SMS_IG_USER_ID"].filter(Boolean) };
      return json(out);
    } catch (e) { return json({ ok: false, error: (e as Error).message }); }
  }

  if (!TOKEN() || !FB() || !IG()) return json({ ok: false, error: "Meta keys are not set yet" });
  if (action === "now") {
    const rows = await claim(String(body.id || ""));
    if (!rows.length) return json({ ok: false, error: "Nothing to post (already posted or being posted)" });
    return json({ ok: true, results: [await postRow(rows[0])] });
  }

  // run: mark anything that is too late as missed, then post what is due
  const late = new Date(Date.now() - MAX_LATE_MS).toISOString();
  await admin.from("social_posts").update({ status: "failed", error: "Missed its time by more than 2 hours, so it was not posted. Use Post Now or pick a new time." }).eq("status", "scheduled").lt("post_at", late);
  const rows = await claim();
  const out = [];
  for (const r of rows) out.push(await postRow(r));
  return json({ ok: true, ran: out.length, results: out });
}
