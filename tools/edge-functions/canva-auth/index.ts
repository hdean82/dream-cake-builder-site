// canva-auth: lets a shop's artists design edible images in the shop's own Canva account from an order.
// The shop owner connects Canva once (Canva OAuth with PKCE); the owner and active staff can then use it.
//  GET ?code&state            -> Canva sends the owner back here; finishes connecting and goes to the Orders app
//  GET                        -> whether the Canva keys are set (never their values)
//  Signed in (owner or staff): {action:"status"} | {action:"create", title, w, h} -> new design + edit link
//                              {action:"open", id}   -> a fresh edit link for a design made earlier
//                              {action:"pull", id, name?} -> exports the design as PNG and saves it in the shop's files
//                              {action:"image", id, clear?} -> the design's first page as PNG bytes (nothing is stored)
//  Owner only:                 {action:"list", q?, next?} -> the account's own designs with small pictures, newest first
//                              {action:"connect"} -> Canva sign-in link | {action:"disconnect"}
import { createClient } from "npm:@supabase/supabase-js@2.118.0";

const SITES = new Set(["https://dreamcakebuilder.com", "https://www.dreamcakebuilder.com"]);
const SITE = "https://www.dreamcakebuilder.com";
const env = (k: string) => (Deno.env.get(k) || "").trim();
const REDIRECT = env("SUPABASE_URL") + "/functions/v1/canva-auth";
const API = "https://api.canva.com/rest/v1";
const SCOPES = "design:content:read design:content:write design:meta:read";
const MAX_BYTES = 12 * 1048576;
const admin = createClient(env("SUPABASE_URL"), env("SUPABASE_SERVICE_ROLE_KEY"), { auth: { persistSession: false, autoRefreshToken: false } });
const authc = createClient(env("SUPABASE_URL"), env("SUPABASE_ANON_KEY"), { auth: { persistSession: false, autoRefreshToken: false } });
class CErr extends Error { constructor(msg: string, public status = 400) { super(msg); } }

const b64u = (b: ArrayBuffer | Uint8Array) => btoa(String.fromCharCode(...new Uint8Array(b as ArrayBuffer))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const basic = () => "Basic " + btoa(env("CANVA_CLIENT_ID") + ":" + env("CANVA_CLIENT_SECRET"));

async function tokenCall(body: Record<string, string>) {
  const r = await fetch(API + "/oauth/token", { method: "POST", headers: { Authorization: basic(), "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams(body), signal: AbortSignal.timeout(15000) });
  const j: any = await r.json().catch(() => ({}));
  if (!r.ok || !j.access_token) { console.log("canva token refused", r.status, j.error || j.code || ""); throw new CErr("Canva didn't finish connecting. Please try again.", r.status === 400 || r.status === 401 ? 410 : 502); }
  return j;
}
// Until Canva releases the app (secret CANVA_RELEASED = 1), only our own accounts can connect, so nobody else is offered it.
const OURS = ["hello@dreamcakebuilder.com", "hello+canvareview@dreamcakebuilder.com"]; // the Test Client, and the shop Canva's reviewer signs in to
async function offered(user: any) {
  if (env("CANVA_RELEASED") === "1" || OURS.includes(String(user.email || "").toLowerCase())) return true;
  return !!(await admin.from("site_admins").select("user_id").eq("user_id", user.id).maybeSingle()).data;
}
const CANVA_FILE = /^https:\/\/([a-z0-9-]+\.)*(canva\.com|canva-user-content\.com|canva\.cn|amazonaws\.com)\//;
// Small pictures come back inside the answer, because our pages only load pictures from our own addresses.
async function thumb(url: string) {
  try {
    if (!CANVA_FILE.test(url)) return "";
    const r = await fetch(url, { signal: AbortSignal.timeout(8000) });
    const type = (r.headers.get("content-type") || "").split(";")[0];
    if (!r.ok || !/^image\/(png|jpeg|webp)$/.test(type)) return "";
    const b = new Uint8Array(await r.arrayBuffer());
    if (b.length > 400_000) return "";
    let t = ""; for (let i = 0; i < b.length; i += 8192) t += String.fromCharCode(...b.subarray(i, i + 8192));
    return `data:${type};base64,${btoa(t)}`;
  } catch { return ""; }
}
async function exportUrls(id: string, token: any, format: Record<string, unknown>) {
  const job = (await canva("/exports", token, { method: "POST", body: { design_id: id, format } })).job;
  for (let i = 0; i < 24 && job?.id; i++) {
    await new Promise((r) => setTimeout(r, i < 3 ? 1000 : 2000));
    const s = (await canva("/exports/" + encodeURIComponent(job.id), token)).job;
    if (s?.status === "failed") throw new CErr(s.error?.code === "license_required" ? "That design uses Canva Pro items this account hasn't licensed." : "Canva couldn't export that design.", 502);
    if (s?.status === "success") return (s.urls || []) as string[];
  }
  return [];
}
// Canva tokens are kept encrypted (AES-256-GCM). The keys come from the Canva app secret, which lives outside the
// database, with a different key for each kind of token; the shop's id is bound in, so a row can't be swapped for another.
// If the Canva app secret is ever replaced, shops just connect Canva again.
type Kind = "access" | "refresh";
const keys: Partial<Record<Kind, Promise<CryptoKey>>> = {};
const te = new TextEncoder();
const unb64u = (t: string) => Uint8Array.from(atob(t.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
const keyFor = (kind: Kind) => keys[kind] ??= (async () => {
  const base = await crypto.subtle.importKey("raw", te.encode(env("CANVA_CLIENT_SECRET")), "HKDF", false, ["deriveKey"]);
  return crypto.subtle.deriveKey({ name: "HKDF", hash: "SHA-256", salt: te.encode("dcb-canva-tokens-v1"), info: te.encode(kind) }, base, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
})();
const isSealed = (t: string) => t.startsWith("v1.");
async function seal(kind: Kind, biz: string, t: string | null | undefined) {
  if (!t) return null;
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = await crypto.subtle.encrypt({ name: "AES-GCM", iv, additionalData: te.encode(kind + ":" + biz) }, await keyFor(kind), te.encode(t));
  return `v1.${b64u(iv)}.${b64u(ct)}`;
}
async function unseal(kind: Kind, biz: string, t: string | null) {
  if (!t || !isSealed(t)) return t;
  const [, iv, ct] = t.split(".");
  return new TextDecoder().decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: unb64u(iv), additionalData: te.encode(kind + ":" + biz) }, await keyFor(kind), unb64u(ct)));
}
// Rows saved before encryption was added (Dec 15, 2026) are encrypted the first time anyone uses Canva.
async function sealOld() {
  const rows = (await admin.from("shop_canva_accounts").select("business_id,access_token,refresh_token").not("access_token", "like", "v1.%").limit(50)).data || [];
  for (const x of rows) {
    await admin.from("shop_canva_accounts").update({ access_token: await seal("access", x.business_id, x.access_token), refresh_token: await seal("refresh", x.business_id, x.refresh_token) }).eq("business_id", x.business_id).eq("access_token", x.access_token);
  }
}
// The row with its tokens opened; saved_refresh is the stored (encrypted) value, used to spot a change by another request.
async function acct(businessId: string) {
  const get = async () => (await admin.from("shop_canva_accounts").select("*").eq("business_id", businessId).maybeSingle()).data;
  let a: any = await get();
  if (a && !isSealed(a.access_token)) { await sealOld(); a = await get(); }
  if (!a) return null;
  try {
    return { ...a, saved_refresh: a.refresh_token, access_token: await unseal("access", businessId, a.access_token), refresh_token: await unseal("refresh", businessId, a.refresh_token) };
  } catch { console.log("canva tokens could not be opened"); return null; }
}
// A usable access token; refresh tokens work once (using one twice cancels the connection), so only one request
// may renew it, and the new pair is saved right away. force = Canva refused the token we have.
const GONE = "Canva needs to be connected again.";
async function tok(a: any, force = false): Promise<string> {
  if (!force && a.expires_at && new Date(a.expires_at).getTime() - Date.now() > 5 * 60e3) return a.access_token as string;
  if (!a.refresh_token) throw new CErr(GONE, 409);
  const mine = (await admin.from("shop_canva_accounts").update({ updated_at: new Date().toISOString() }).eq("business_id", a.business_id).eq("refresh_token", a.saved_refresh).eq("updated_at", a.updated_at).select("business_id")).data;
  if (!mine?.length) {
    await new Promise((r) => setTimeout(r, 2500));
    const n = await acct(a.business_id);
    if (!n) throw new CErr(GONE, 409);
    if (n.access_token === a.access_token) throw new CErr("Canva is busy. Wait a moment and try again.", 429);
    Object.assign(a, n); return a.access_token as string;
  }
  let j: any;
  try { j = await tokenCall({ grant_type: "refresh_token", refresh_token: a.refresh_token }); }
  catch (e) {
    // Only a clear refusal ends the connection; a hiccup on the way doesn't.
    if (!(e instanceof CErr) || e.status !== 410) throw new CErr("Canva is temporarily unavailable. Please try again.", 502);
    await admin.from("shop_canva_accounts").delete().eq("business_id", a.business_id).eq("refresh_token", a.saved_refresh);
    throw new CErr(GONE, 409);
  }
  const n = { access_token: j.access_token, refresh_token: j.refresh_token || null, expires_at: new Date(Date.now() + (+j.expires_in || 14400) * 1000).toISOString(), updated_at: new Date().toISOString() };
  const saved = { ...n, access_token: await seal("access", a.business_id, n.access_token), refresh_token: await seal("refresh", a.business_id, n.refresh_token) };
  await admin.from("shop_canva_accounts").update(saved).eq("business_id", a.business_id);
  Object.assign(a, n, { saved_refresh: saved.refresh_token });
  return a.access_token as string;
}
async function canva(path: string, a: any, init: { method?: string; body?: unknown } = {}, again = true): Promise<any> {
  const token = await tok(a);
  const r = await fetch(API + path, { method: init.method || "GET", headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" }, body: init.body ? JSON.stringify(init.body) : undefined, signal: AbortSignal.timeout(20000) });
  const j: any = await r.json().catch(() => ({}));
  if (!r.ok) {
    console.log("canva refused", r.status, path.split("?")[0].replace(/[A-Za-z0-9_-]{9,}/g, "id"), j?.code || "");
    if (r.status === 401) { if (!again) throw new CErr(GONE, 409); await tok(a, true); return canva(path, a, init, false); }
    if (r.status === 404) throw new CErr("That design isn't in the connected Canva account anymore.", 404);
    if (r.status === 429) throw new CErr("Canva is busy. Wait a minute and try again.", 429);
    throw new CErr(j?.message || "Canva couldn't finish that. Please try again.", 502);
  }
  return j;
}
// Owner or active staff of a shop.
async function member(req: Request) {
  const h = req.headers.get("authorization") || "";
  if (!h.startsWith("Bearer ")) throw new CErr("Sign in first.", 401);
  const { data: { user }, error } = await authc.auth.getUser(h.slice(7));
  if (error || !user) throw new CErr("Sign in first.", 401);
  const own = await admin.from("shop_businesses").select("id,name,owner_id").eq("owner_id", user.id).maybeSingle();
  if (own.data) return { user, biz: own.data, owner: true };
  const st = await admin.from("shop_staff").select("business_id").eq("user_id", user.id).eq("active", true).limit(1).maybeSingle();
  if (!st.data) throw new CErr("Set up your shop in Orders first.", 409);
  const b = await admin.from("shop_businesses").select("id,name,owner_id").eq("id", st.data.business_id).maybeSingle();
  if (!b.data) throw new CErr("Set up your shop in Orders first.", 409);
  return { user, biz: b.data, owner: false };
}

Deno.serve(async (req) => {
  const origin = req.headers.get("origin") || "";
  const headers: Record<string, string> = { "Content-Type": "application/json", "Cache-Control": "no-store", Vary: "Origin" };
  if (SITES.has(origin)) Object.assign(headers, { "Access-Control-Allow-Origin": origin, "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info", "Access-Control-Allow-Methods": "GET, POST, OPTIONS" });
  const reply = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers });
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers });

  if (req.method === "GET") {
    const u = new URL(req.url), code = u.searchParams.get("code"), state = u.searchParams.get("state") || "";
    if (!code && !u.searchParams.get("error")) return reply({ ready: !!(env("CANVA_CLIENT_ID") && env("CANVA_CLIENT_SECRET")) });
    const go = (ok: boolean) => new Response(null, { status: 302, headers: { Location: `${SITE}/shop.html?canva=${ok ? "1" : "0"}`, "Cache-Control": "no-store" } });
    try {
      if (!code || !/^[0-9a-f]{32}$/.test(state)) return go(false);
      const s = (await admin.from("shop_canva_states").select("business_id,verifier,created_at").eq("state", state).maybeSingle()).data;
      await admin.from("shop_canva_states").delete().eq("state", state);
      if (!s || Date.now() - new Date(s.created_at).getTime() > 3600e3) return go(false);
      const j = await tokenCall({ grant_type: "authorization_code", code, code_verifier: s.verifier, redirect_uri: REDIRECT });
      await admin.from("shop_canva_accounts").upsert({ business_id: s.business_id, access_token: await seal("access", s.business_id, j.access_token), refresh_token: await seal("refresh", s.business_id, j.refresh_token), expires_at: new Date(Date.now() + (+j.expires_in || 14400) * 1000).toISOString(), updated_at: new Date().toISOString() }, { onConflict: "business_id" });
      return go(true);
    } catch { return go(false); }
  }
  if (req.method !== "POST") return reply({ error: "Use POST." }, 405);
  if (!SITES.has(origin)) return reply({ error: "Origin not allowed." }, 403);
  try {
    const raw = await req.text();
    if (raw.length > 4000) throw new CErr("Request too large.", 413);
    let p: any; try { p = JSON.parse(raw); } catch { throw new CErr("Invalid request."); }
    if (!env("CANVA_CLIENT_ID") || !env("CANVA_CLIENT_SECRET")) throw new CErr("Canva is being set up. Please try again soon.", 503);
    const { user, biz, owner } = await member(req);
    const a = await acct(biz.id);

    if (p.action === "status") return reply({ connected: !!a, owner, offered: !!a || await offered(user) });
    if (p.action === "connect") {
      if (!owner) throw new CErr("Only the shop owner can connect Canva.", 403);
      if (!(await offered(user))) throw new CErr("Canva is coming soon.", 403);
      const state = crypto.randomUUID().replace(/-/g, "");
      const verifier = b64u(crypto.getRandomValues(new Uint8Array(48)));
      const challenge = b64u(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier)));
      await admin.from("shop_canva_states").delete().lt("created_at", new Date(Date.now() - 864e5).toISOString());
      await admin.from("shop_canva_states").insert({ state, business_id: biz.id, verifier });
      const q = new URLSearchParams({ code_challenge_method: "S256", response_type: "code", client_id: env("CANVA_CLIENT_ID"), scope: SCOPES, redirect_uri: REDIRECT, state, code_challenge: challenge });
      return reply({ url: "https://www.canva.com/api/oauth/authorize?" + q.toString() });
    }
    if (p.action === "disconnect") {
      if (!owner) throw new CErr("Only the shop owner can disconnect Canva.", 403);
      if (a?.access_token) await fetch(API + "/oauth/revoke", { method: "POST", headers: { Authorization: basic(), "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ token: a.refresh_token || a.access_token }), signal: AbortSignal.timeout(10000) }).catch(() => null);
      await admin.from("shop_canva_accounts").delete().eq("business_id", biz.id);
      return reply({ ok: true });
    }
    if (!a) throw new CErr("Canva isn't connected yet. Ask the shop owner to connect it.", 409);
    const t = a;

    if (p.action === "create") {
      const w = Math.round(Number(p.w)), h = Math.round(Number(p.h));
      if (!(w >= 40 && w <= 8000 && h >= 40 && h <= 8000 && w * h <= 25_000_000)) throw new CErr("That size is too big or too small for Canva.");
      const title = String(p.title || "Edible Image").replace(/[\u0000-\u001f]/g, " ").trim().slice(0, 120) || "Edible Image";
      const j = await canva("/designs", t, { method: "POST", body: { design_type: { type: "custom", width: w, height: h }, title } });
      const d = j.design || {};
      if (!d.id || !/^https:\/\/([a-z0-9-]+\.)*canva\.com\//.test(d.urls?.edit_url || "")) throw new CErr("Canva didn't return a design. Please try again.", 502);
      return reply({ id: d.id, url: d.urls.edit_url });
    }
    if (p.action === "open") {
      if (!/^[A-Za-z0-9_-]{6,40}$/.test(p.id || "")) throw new CErr("Invalid request.");
      const j = await canva("/designs/" + p.id, t);
      const url = j.design?.urls?.edit_url || "";
      if (!/^https:\/\/([a-z0-9-]+\.)*canva\.com\//.test(url)) throw new CErr("Canva didn't return a link. Please try again.", 502);
      return reply({ url });
    }
    if (p.action === "list") {
      if (!owner) throw new CErr("Only the shop owner can look through the Canva account.", 403);
      const q = new URLSearchParams({ ownership: "owned", sort_by: "modified_descending", limit: "12" });
      const term = String(p.q || "").trim().slice(0, 100); if (term) q.set("query", term);
      if (typeof p.next === "string" && p.next && p.next.length < 1500) q.set("continuation", p.next);
      const j = await canva("/designs?" + q, t);
      const items = await Promise.all((j.items || []).slice(0, 12).map(async (d: any) => ({ id: d.id, title: String(d.title || "Untitled Design").slice(0, 120), at: d.updated_at || 0, pages: d.page_count || 1, pic: d.thumbnail?.url ? await thumb(d.thumbnail.url) : "" })));
      return reply({ items, next: j.continuation || "" });
    }
    if (p.action === "image") {
      if (!/^[A-Za-z0-9_-]{6,40}$/.test(p.id || "")) throw new CErr("Invalid request.");
      const base = { type: "png", pages: [1] };
      let urls: string[] = [];
      // See-through backgrounds need a paid Canva plan, so a refusal falls back to the normal picture.
      if (p.clear) { try { urls = await exportUrls(p.id, t, { ...base, transparent_background: true }); } catch { urls = []; } }
      if (!urls.length) urls = await exportUrls(p.id, t, base);
      if (!urls.length || !CANVA_FILE.test(urls[0])) throw new CErr("Canva is still getting that picture ready. Wait a moment and try again.", 504);
      const r = await fetch(urls[0], { signal: AbortSignal.timeout(30000) });
      if (!r.ok) throw new CErr("Canva's picture couldn't be downloaded. Please try again.", 502);
      const buf = new Uint8Array(await r.arrayBuffer());
      if (buf.length > MAX_BYTES) throw new CErr("That picture is over 12 MB. Make the Canva design a little smaller and try again.", 413);
      return new Response(buf, { headers: { ...headers, "Content-Type": "image/png" } });
    }
    if (p.action === "pull") {
      if (!/^[A-Za-z0-9_-]{6,40}$/.test(p.id || "")) throw new CErr("Invalid request.");
      const urls = (await exportUrls(p.id, t, { type: "png" })).slice(0, 4);
      if (!urls.length) throw new CErr("Canva is still exporting. Wait a moment and tap Pull Finished Image again.", 504);
      const base = String(p.name || "Canva Design").replace(/[^\p{L}\p{N} ._-]/gu, "").trim().slice(0, 50) || "Canva Design";
      const files: unknown[] = [];
      for (let i = 0; i < urls.length; i++) {
        if (!CANVA_FILE.test(urls[i])) continue;
        const r = await fetch(urls[i], { signal: AbortSignal.timeout(30000) });
        if (!r.ok) throw new CErr("Canva's export couldn't be downloaded. Please try again.", 502);
        const buf = new Uint8Array(await r.arrayBuffer());
        if (buf.length > MAX_BYTES) throw new CErr("That image is over 12 MB. Make the Canva design a little smaller and try again.", 413);
        const path = `${biz.id}/kit/${crypto.randomUUID()}.png`;
        const up = await admin.storage.from("shop-files").upload(path, buf, { contentType: "image/png", upsert: false });
        if (up.error) throw new CErr("Couldn't save the image. Please try again.", 502);
        files.push({ name: `${base}${urls.length > 1 ? " Page " + (i + 1) : ""}.png`.slice(0, 80), path, size: buf.length, type: "image/png" });
      }
      if (!files.length) throw new CErr("Canva didn't return an image. Please try again.", 502);
      return reply({ files });
    }
    throw new CErr("Unknown action.");
  } catch (e) {
    const msg = e instanceof CErr ? e.message : "Canva is temporarily unavailable. Please try again.";
    return reply({ error: msg }, e instanceof CErr ? e.status : 502);
  }
});
