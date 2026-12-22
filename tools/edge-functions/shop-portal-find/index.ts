// "Find My Orders": a customer types their email on an artist's public page (find-orders.html?s=<shop slug>) and gets their
// private portal link by email. No password and no account. The answer is always the same, so nobody can use it to check
// whether an email is a customer. If the artist turned a customer's portal off, nothing is sent.
// Without a slug (find-orders.html opened from our own menu, card d735c696) it looks through every bakery for that email and sends
// ONE email with a link for each bakery that has that customer (at most 5). Same answer, same limits.
// The answer goes back right away and the work runs after it, so how long it takes says nothing either.
//   POST {slug, email} or {email} -> {ok:true}
import { createClient } from "npm:@supabase/supabase-js@2.118.0";

const SITE = "https://www.dreamcakebuilder.com";
const SITES = new Set(["https://dreamcakebuilder.com", "https://www.dreamcakebuilder.com"]);
const env = (k: string) => Deno.env.get(k) || "";
const keyFrom = (name: string, legacy: string) => { try { return JSON.parse(env(name) || "{}").default || env(legacy); } catch { return env(legacy); } };
const admin = createClient(env("SUPABASE_URL"), keyFrom("SUPABASE_SECRET_KEYS", "SUPABASE_SERVICE_ROLE_KEY"), { auth: { persistSession: false, autoRefreshToken: false } });
const SLUG = /^[a-z0-9-]{2,60}$/;
const EMAIL = /^[^@\s<>",;]+@[^@\s<>",;]+\.[^@\s<>",;]+$/;
const esc = (v: unknown) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));

function cors(req: Request) {
  const o = req.headers.get("origin") || "";
  // Artists' own website addresses call this too (My Orders page). The answer never says anything, so any https page may ask.
  return { "Access-Control-Allow-Origin": SITES.has(o) || /^https:\/\/[a-z0-9.-]{4,253}$/i.test(o) ? o : "https://www.dreamcakebuilder.com", "Access-Control-Allow-Headers": "content-type, authorization, apikey, x-client-info", "Access-Control-Allow-Methods": "POST, OPTIONS", "Vary": "Origin" };
}
const reply = (req: Request, body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors(req), "Content-Type": "application/json" } });
const SAME = { ok: true };
// Salted hash of the caller's IP (same way as other functions), so the database never keeps the address itself.
async function ipHash(req: Request) {
  const ip = (req.headers.get("cf-connecting-ip") || (req.headers.get("x-forwarded-for") || "").split(",").pop() || "").trim() || "unknown";
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("portal-find:" + ip + keyFrom("SUPABASE_SECRET_KEYS", "SUPABASE_SERVICE_ROLE_KEY").slice(-12)));
  return [...new Uint8Array(d)].slice(0, 12).map((b) => b.toString(16).padStart(2, "0")).join("");
}

type Hit = { biz: string; first: string; link: string; replyTo?: string; id: string };
// One bakery's portal link for this customer, or null (not a customer there, or the artist turned their portal off).
async function linkFor(b: { id: string; name?: string; email?: string }, email: string): Promise<Hit | null> {
  const snap = (await admin.from("shop_snapshots").select("customers:data->customers, settings:data->settings").eq("business_id", b.id).maybeSingle()).data as any;
  const list: any[] = Array.isArray(snap?.customers) ? snap.customers : [];
  const c = list.find((x) => x && String(x.email || "").trim().toLowerCase() === email);
  if (!c || !c.id) return null;
  const cid = String(c.id).slice(0, 64);
  let row = (await admin.from("shop_portal_links").select("token,revoked").eq("business_id", b.id).eq("customer_id", cid).maybeSingle()).data;
  if (!row) {
    await admin.from("shop_portal_links").upsert({ business_id: b.id, customer_id: cid }, { onConflict: "business_id,customer_id", ignoreDuplicates: true });
    row = (await admin.from("shop_portal_links").select("token,revoked").eq("business_id", b.id).eq("customer_id", cid).maybeSingle()).data;
  }
  if (!row || row.revoked) return null;
  await admin.from("shop_portal_links").update({ renewed_at: new Date().toISOString() }).eq("token", row.token); // Sim R2 S-09: a link we send is good for another 180 days
  const biz = String(snap?.settings?.biz || b.name || "Your cake artist").replace(/[<>"\\,;:\r\n]/g, "").trim().slice(0, 60) || "Your cake artist";
  const first = String(c.first || String(c.name || "").split(/\s+/)[0] || "there").slice(0, 40);
  const replyTo = EMAIL.test(String(snap?.settings?.email || b.email || "")) ? String(snap?.settings?.email || b.email) : undefined;
  return { biz, first, link: `${SITE}/portal.html?t=${row.token}`, replyTo, id: b.id };
}

// No bakery named: every bakery where this email is a customer (service-role rpc shop_portal_find_shops, card d735c696).
async function workAll(email: string, ip: string) {
  if (!EMAIL.test(email) || email.length > 200) return;
  // The rpc is the one check that decides (card d735c696 review): in one locked step it counts and records this search,
  // per hour 3 per email, 10 per IP and 300 in all, counted even when nothing is found. It returns nothing when the
  // limit is reached, so at most 3 emails an hour can reach one inbox, however many requests come at once.
  const ids = await admin.rpc("shop_portal_find_shops", { p_email: email, p_ip_hash: ip });
  if (ids.error || !Array.isArray(ids.data) || !ids.data.length) return;
  const biz = (await admin.from("shop_businesses").select("id,name,email").in("id", ids.data.slice(0, 5).map((x: any) => String(x?.business_id ?? x))).limit(5)).data || [];
  const hits: Hit[] = [];
  for (const b of biz) { const h = await linkFor(b as any, email); if (h) hits.push(h); }
  if (!hits.length) return;
  const first = hits[0].first, one = hits.length === 1;
  const subject = one ? `Your cake orders with ${hits[0].biz}` : "Your cake orders";
  const text = `Hi ${first},\n\nHere ${one ? "is your private page" : "are your private pages"} with your quotes, invoices and payments:\n\n${hits.map((h) => `${h.biz}: ${h.link}`).join("\n")}\n\nSave this email to find ${one ? "it" : "them"} again anytime. If you didn't ask for this, you can ignore it.`;
  const html = `<!doctype html><html><body style="margin:0;background:#fff4ed;padding:24px 12px;font-family:Inter,Arial,sans-serif;color:#4b103d"><div style="max-width:520px;margin:0 auto;background:#fff;border:1px solid #eed3e3;border-radius:16px;padding:24px"><h2 style="margin:0 0 12px">Your cake orders</h2><p>Hi ${esc(first)},</p><p>Here ${one ? "is your private page" : "are your private pages"} with your quotes, invoices and payments.</p>${hits.map((h) => `<p style="margin:18px 0"><a href="${esc(h.link)}" style="background:#c12c7e;color:#fff;text-decoration:none;padding:12px 18px;border-radius:10px;font-weight:700;display:inline-block">Open My Orders with ${esc(h.biz)}</a></p>`).join("")}<p style="font-size:13px;color:#79536e">Save this email to find ${one ? "it" : "them"} again anytime. If you didn't ask for this, you can ignore it.</p></div></body></html>`;
  const key = env("RESEND_API_KEY"); if (!key) return;
  const r = await fetch("https://api.resend.com/emails", { method: "POST", signal: AbortSignal.timeout(15000),
    headers: { Authorization: "Bearer " + key, "Content-Type": "application/json" },
    body: JSON.stringify({ from: `${one ? hits[0].biz : "Dream Cake Builder"} <hello@dreamcakebuilder.com>`, to: [email], subject, text, html, reply_to: one ? hits[0].replyTo : undefined, tags: [{ name: "kind", value: "portal-find" }] }) }).catch(() => null);
  const status = r && r.ok ? "sent" : "failed";
  // one log row per bakery (so each artist's own limits and log see it) plus one all-bakeries row for the log (the limit is the rpc)
  await admin.from("shop_email_log").insert([...hits.map((h) => ({ business_id: h.id, template_key: "portal-find", to_email: email, subject, status })), { business_id: hits[0].id, template_key: "portal-find-all", to_email: email, subject, status }]);
}

async function work(slug: string, email: string) {
  if (!SLUG.test(slug) || !EMAIL.test(email) || email.length > 200) return;
  const b = (await admin.from("shop_businesses").select("id,name,email").eq("slug", slug).maybeSingle()).data;
  if (!b) return;
  // At most 3 per customer per hour and 60 per shop per hour.
  const since = new Date(Date.now() - 3600e3).toISOString();
  const mine = await admin.from("shop_email_log").select("id", { count: "exact", head: true }).eq("business_id", b.id).eq("template_key", "portal-find").eq("to_email", email).gte("created_at", since);
  if ((mine.count || 0) >= 3) return;
  const all = await admin.from("shop_email_log").select("id", { count: "exact", head: true }).eq("business_id", b.id).eq("template_key", "portal-find").gte("created_at", since);
  if ((all.count || 0) >= 60) return;
  const h = await linkFor(b, email);
  if (!h) return;
  const { biz, first, link } = h;
  const subject = `Your cake orders with ${biz}`;
  const text = `Hi ${first},\n\nHere's your private page with all your quotes, invoices and payments from ${biz}:\n\n${link}\n\nSave this email to find it again anytime. If you didn't ask for this, you can ignore it.\n\n${biz}`;
  const html = `<!doctype html><html><body style="margin:0;background:#fff4ed;padding:24px 12px;font-family:Inter,Arial,sans-serif;color:#4b103d"><div style="max-width:520px;margin:0 auto;background:#fff;border:1px solid #eed3e3;border-radius:16px;padding:24px"><h2 style="margin:0 0 12px">Your cake orders</h2><p>Hi ${esc(first)},</p><p>Here's your private page with all your quotes, invoices and payments from ${esc(biz)}.</p><p style="margin:20px 0"><a href="${esc(link)}" style="background:#c12c7e;color:#fff;text-decoration:none;padding:12px 18px;border-radius:10px;font-weight:700">Open My Orders</a></p><p style="font-size:13px;color:#79536e">Save this email to find it again anytime. If you didn't ask for this, you can ignore it.</p></div></body></html>`;
  const key = env("RESEND_API_KEY"); if (!key) return;
  const replyTo = h.replyTo;
  const r = await fetch("https://api.resend.com/emails", { method: "POST", signal: AbortSignal.timeout(15000),
    headers: { Authorization: "Bearer " + key, "Content-Type": "application/json" },
    body: JSON.stringify({ from: `${biz} <hello@dreamcakebuilder.com>`, to: [email], subject, text, html, reply_to: replyTo, tags: [{ name: "kind", value: "portal-find" }] }) }).catch(() => null);
  await admin.from("shop_email_log").insert({ business_id: b.id, template_key: "portal-find", to_email: email, subject, status: r && r.ok ? "sent" : "failed" });
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors(req) });
  if (req.method !== "POST") return reply(req, { error: "Not found" }, 404);
  let j: any = {};
  try { j = await req.json(); } catch { return reply(req, SAME); }
  const slug = String(j.slug || "").toLowerCase().trim(), email = String(j.email || "").toLowerCase().trim();
  const job = (slug ? work(slug, email) : ipHash(req).then((ip) => workAll(email, ip))).catch(() => { /* same answer either way */ });
  // Answer at once and finish the work afterwards, so a real customer and a stranger get the same answer in the same time.
  const rt = (globalThis as any).EdgeRuntime;
  if (rt && typeof rt.waitUntil === "function") rt.waitUntil(job); else await job;
  return reply(req, SAME);
});
