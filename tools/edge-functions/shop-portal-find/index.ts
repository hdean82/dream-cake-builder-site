// "Find My Orders": a customer types their email on an artist's public page (find-orders.html?s=<shop slug>) and gets their
// private portal link by email. No password and no account. The answer is always the same, so nobody can use it to check
// whether an email is a customer. If the artist turned a customer's portal off, nothing is sent.
//   POST {slug, email} -> {ok:true}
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
  const snap = (await admin.from("shop_snapshots").select("customers:data->customers, settings:data->settings").eq("business_id", b.id).maybeSingle()).data as any;
  const list: any[] = Array.isArray(snap?.customers) ? snap.customers : [];
  const c = list.find((x) => x && String(x.email || "").trim().toLowerCase() === email);
  if (!c || !c.id) return;
  const cid = String(c.id).slice(0, 64);
  let row = (await admin.from("shop_portal_links").select("token,revoked").eq("business_id", b.id).eq("customer_id", cid).maybeSingle()).data;
  if (!row) {
    await admin.from("shop_portal_links").upsert({ business_id: b.id, customer_id: cid }, { onConflict: "business_id,customer_id", ignoreDuplicates: true });
    row = (await admin.from("shop_portal_links").select("token,revoked").eq("business_id", b.id).eq("customer_id", cid).maybeSingle()).data;
  }
  if (!row || row.revoked) return;
  await admin.from("shop_portal_links").update({ renewed_at: new Date().toISOString() }).eq("token", row.token); // Sim R2 S-09: a link we send is good for another 180 days
  const biz = String(snap?.settings?.biz || b.name || "Your cake artist").replace(/[<>"\\,;:\r\n]/g, "").trim().slice(0, 60) || "Your cake artist";
  const first = String(c.first || String(c.name || "").split(/\s+/)[0] || "there").slice(0, 40);
  const link = `${SITE}/portal.html?t=${row.token}`;
  const subject = `Your cake orders with ${biz}`;
  const text = `Hi ${first},\n\nHere's your private page with all your quotes, invoices and payments from ${biz}:\n\n${link}\n\nSave this email to find it again anytime. If you didn't ask for this, you can ignore it.\n\n${biz}`;
  const html = `<!doctype html><html><body style="margin:0;background:#fff4ed;padding:24px 12px;font-family:Inter,Arial,sans-serif;color:#4b103d"><div style="max-width:520px;margin:0 auto;background:#fff;border:1px solid #eed3e3;border-radius:16px;padding:24px"><h2 style="margin:0 0 12px">Your cake orders</h2><p>Hi ${esc(first)},</p><p>Here's your private page with all your quotes, invoices and payments from ${esc(biz)}.</p><p style="margin:20px 0"><a href="${esc(link)}" style="background:#c12c7e;color:#fff;text-decoration:none;padding:12px 18px;border-radius:10px;font-weight:700">Open My Orders</a></p><p style="font-size:13px;color:#79536e">Save this email to find it again anytime. If you didn't ask for this, you can ignore it.</p></div></body></html>`;
  const key = env("RESEND_API_KEY"); if (!key) return;
  const replyTo = EMAIL.test(String(snap?.settings?.email || b.email || "")) ? String(snap?.settings?.email || b.email) : undefined;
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
  try { await work(String(j.slug || "").toLowerCase().trim(), String(j.email || "").toLowerCase().trim()); } catch (_e) { /* same answer either way */ }
  return reply(req, SAME);
});
