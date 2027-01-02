// account-delete: "Delete My Account" on the Account page.
//  POST {confirm: "<the email they sign in with>"} with the person's own sign-in.
//  Refuses (never deletes) when: the typed email does not match, the account is a site admin, or a paid plan is still renewing
//  (they must cancel it first, so nobody is billed for an account that no longer exists).
//  Then: removes the shop's website address from Cloudflare, removes every file in storage that belongs to the person or their shop,
//  removes rows that have no foreign key to the shop, and finally deletes the login. Every other table cascades from the login or the shop.
//  Sends one short goodbye email. Nothing is kept except a line in the function log (no names, no contents).
import { createClient } from "npm:@supabase/supabase-js@2";
import { dcbLead, dcbMail, dcbP } from "../_shared/dcb.ts";

const SITE = "https://www.dreamcakebuilder.com";
const ORIGINS = [SITE, "https://dreamcakebuilder.com"];
const cors = (o: string | null) => ({ "Access-Control-Allow-Origin": o && ORIGINS.includes(o) ? o : SITE, "Access-Control-Allow-Headers": "content-type, apikey, authorization, x-client-info", "Access-Control-Allow-Methods": "POST, OPTIONS", "Vary": "Origin" });
const BUCKETS = ["shop-files", "community", "studio-assets", "studio-blobs", "dcb-meshy", "custom-pieces", "artist-stories", "artist-stories-public", "dcb-review-models", "dcb-printables"];

Deno.serve(async (req) => {
  const origin = req.headers.get("Origin");
  const h = { ...cors(origin), "Content-Type": "application/json", "Cache-Control": "no-store" };
  const out = (s: number, b: unknown) => new Response(JSON.stringify(b), { status: s, headers: h });
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: h });
  if (req.method !== "POST") return out(405, { error: "method" });
  if (origin && !ORIGINS.includes(origin)) return out(403, { error: "forbidden" });
  const bearer = req.headers.get("Authorization") || "";
  if (!/^Bearer [\w.-]+$/.test(bearer)) return out(401, { error: "Sign in first." });
  let p: any;
  try { const raw = await req.text(); if (raw.length > 1000) throw 0; p = JSON.parse(raw); } catch { return out(400, { error: "Bad request." }); }

  const url = Deno.env.get("SUPABASE_URL")!;
  const userC = createClient(url, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: bearer } }, auth: { persistSession: false, autoRefreshToken: false } });
  const admin = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false, autoRefreshToken: false } });

  const { data: ud } = await userC.auth.getUser();
  const user = ud?.user;
  if (!user?.id || !user.email) return out(401, { error: "Sign in first." });
  const email = user.email.trim().toLowerCase();
  if (String(p?.confirm || "").trim().toLowerCase() !== email) return out(400, { error: "Type the email you sign in with to confirm." });

  // Never delete the team's own accounts from here.
  const adm = await admin.from("site_admins").select("user_id").eq("user_id", user.id).maybeSingle();
  if (adm.data) return out(403, { error: "This is a team account. Please contact support to remove it." });

  // A plan that is still renewing must be cancelled first.
  const bill = await admin.from("billing_access").select("plan_key,status,cancel_at_period_end,current_period_end").eq("user_id", user.id);
  const renewing = (bill.data || []).filter((r: any) => ["active", "trialing", "past_due"].includes(String(r.status)) && !r.cancel_at_period_end);
  if (renewing.length) return out(409, { error: "Your plan is still renewing. Please cancel it first (Account, then Manage Billing), then come back here.", code: "plan" });

  const biz = (await admin.from("shop_businesses").select("id").eq("owner_id", user.id)).data || [];
  const bizIds: string[] = biz.map((b: any) => b.id);

  // 1) Website addresses: detach from Cloudflare so the address stops pointing at our servers.
  const token = (Deno.env.get("CF_PAGES_TOKEN") || "").trim(), account = (Deno.env.get("CF_ACCOUNT_ID") || "").trim();
  const project = (Deno.env.get("CF_PAGES_PROJECT") || "dream-cake-builder-site").trim();
  let domainsLeft = 0;
  if (bizIds.length) {
    const doms = (await admin.from("shop_site_domains").select("domain").in("business_id", bizIds)).data || [];
    for (const d of doms) {
      let ok = false;
      if (token && /^[a-f0-9]{32}$/.test(account)) {
        const r = await fetch(`https://api.cloudflare.com/client/v4/accounts/${account}/pages/projects/${encodeURIComponent(project)}/domains/${encodeURIComponent(d.domain)}`, { method: "DELETE", signal: AbortSignal.timeout(20000), headers: { Authorization: "Bearer " + token } }).catch(() => null);
        ok = !!r && (r.ok || r.status === 404);
      }
      if (!ok) domainsLeft++;
    }
  }
  if (domainsLeft) return out(503, { error: "We could not release your website address just now. Nothing was deleted. Please try again in a few minutes.", code: "domain" });

  // 2) Files in storage owned by the person or their shop (first folder is the user id or the shop id).
  let files = 0;
  const prefixes = [user.id, ...bizIds];
  for (const bucket of BUCKETS) {
    for (const pre of prefixes) {
      for (let round = 0; round < 40; round++) {
        const paths: string[] = [];
        const walk = async (dir: string, depth: number) => {
          const l = await admin.storage.from(bucket).list(dir, { limit: 1000 });
          for (const it of l.data || []) {
            const full = dir + "/" + it.name;
            if (it.id) paths.push(full); else if (depth < 5) await walk(full, depth + 1);
          }
        };
        await walk(pre, 0);
        if (!paths.length) break;
        for (let i = 0; i < paths.length; i += 100) await admin.storage.from(bucket).remove(paths.slice(i, i + 100));
        files += paths.length;
      }
    }
  }

  // 3) Rows with no foreign key to the shop.
  if (bizIds.length) {
    await admin.rpc("account_delete_orphans", { p_business_ids: bizIds });
  }

  // 4) The login itself. Everything else cascades from it.
  const del = await admin.auth.admin.deleteUser(user.id);
  if (del.error) return out(500, { error: "We could not finish deleting your account. Please try again, or contact support." });
  console.log("account-delete done", JSON.stringify({ shops: bizIds.length, files }));

  const cust = user.app_metadata?.app_customer === true && !bizIds.length, NAME = cust ? "Dream Cake Studio" : "Dream Cake Builder";
  // 5) One short goodbye email (never blocks the result).
  try {
    const html = dcbMail({
      pre: `Your ${NAME} account has been deleted.`,
      title: "Your Account Is Deleted",
      // someone who only used the free customer side of the app has no orders or website to speak of
      body: cust ? dcbLead("As you asked, we deleted your Dream Cake Studio account and your saved cakes. This can't be undone.") + dcbP("A cake you already sent stays with the baker you sent it to. If this wasn't you, please reply to this email right away.") : dcbLead("As you asked, we deleted your Dream Cake Builder account, your orders, customers, designs, photos and website. This can't be undone.") + dcbP("Thank you for baking with us. If this wasn't you, please reply to this email right away."),
    });
    await fetch("https://api.resend.com/emails", {
      method: "POST", signal: AbortSignal.timeout(10000),
      headers: { Authorization: "Bearer " + Deno.env.get("RESEND_API_KEY"), "Content-Type": "application/json" },
      body: JSON.stringify({ from: NAME + " <hello@dreamcakebuilder.com>", reply_to: "support@dreamcakebuilder.com", to: [email], subject: `Your ${NAME} account is deleted`, html, text: cust ? "As you asked, we deleted your Dream Cake Studio account and your saved cakes. A cake you already sent stays with the baker you sent it to. This can't be undone. If this wasn't you, please reply to this email right away." : "As you asked, we deleted your Dream Cake Builder account, your orders, customers, designs, photos and website. This can't be undone. Thank you for baking with us. If this wasn't you, please reply to this email right away." }),
    });
  } catch { /* ignore */ }
  return out(200, { ok: true });
});
