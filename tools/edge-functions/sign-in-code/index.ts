// sign-in-code: "Email Me a Code" on the Account page.
//  POST {email}  -> if that email has an account, sends a branded email with a one-time sign-in code
//                   and a Sign Me In button. Always answers {ok:true} so nobody can test which emails have accounts.
// The browser then checks the code with Supabase Auth itself (POST /auth/v1/verify {type:"email", email, token}).
// Limits: 3 emails per address per 15 minutes, 10 per visitor per hour.
import { createClient } from "npm:@supabase/supabase-js@2";
import { dcbBox, dcbMail } from "../_shared/dcb.ts";

const SITE = "https://www.dreamcakebuilder.com";
const ORIGINS = [SITE, "https://dreamcakebuilder.com"];
const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const cors = (o: string | null) => ({ "Access-Control-Allow-Origin": o && ORIGINS.includes(o) ? o : SITE, "Access-Control-Allow-Headers": "content-type, apikey, authorization", "Access-Control-Allow-Methods": "POST, OPTIONS", "Vary": "Origin" });
const isEmail = (s: string) => /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(s) && s.length <= 254;
async function hash(s: string) {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("signin:" + s + Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!.slice(-12)));
  return [...new Uint8Array(d)].slice(0, 12).map((b) => b.toString(16).padStart(2, "0")).join("");
}

Deno.serve(async (req) => {
  const origin = req.headers.get("origin");
  const H = { ...cors(origin), "Content-Type": "application/json", "Cache-Control": "no-store" };
  const out = (s: number, b: unknown) => new Response(JSON.stringify(b), { status: s, headers: H });
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors(origin) });
  if (req.method !== "POST") return out(405, { ok: false });
  if (origin && !ORIGINS.includes(origin)) return out(403, { ok: false });
  const b = await req.json().catch(() => null);
  const email = String(b?.email || "").trim().toLowerCase();
  if (!isEmail(email)) return out(400, { ok: false, error: "Enter a valid email address." });

  const eh = await hash(email), ih = await hash((req.headers.get("cf-connecting-ip") || (req.headers.get("x-forwarded-for") || "").split(",").pop() || "").trim() || "unknown");
  const [byEmail, byIp] = await Promise.all([
    admin.from("auth_code_sends").select("id", { count: "exact", head: true }).eq("email_hash", eh).gte("created_at", new Date(Date.now() - 15 * 60e3).toISOString()),
    admin.from("auth_code_sends").select("id", { count: "exact", head: true }).eq("ip_hash", ih).gte("created_at", new Date(Date.now() - 60 * 60e3).toISOString()),
  ]);
  if ((byEmail.count || 0) >= 3 || (byIp.count || 0) >= 10) return out(429, { ok: false, error: "Too many codes asked for. Please wait a few minutes and try again." });
  const row = await admin.from("auth_code_sends").insert({ email_hash: eh, ip_hash: ih }).select("id").single();

  const ex = await admin.rpc("dcb_auth_user_exists", { p_email: email });
  if (ex.data !== true) return out(200, { ok: true });
  const l = await admin.auth.admin.generateLink({ type: "magiclink", email, options: { redirectTo: SITE + "/account.html" } });
  const p: any = (l.data as any)?.properties;
  if (l.error || !p?.email_otp) return out(200, { ok: true });
  const code = String(p.email_otp), link = String(p.action_link || "");
  const html = dcbMail({
    pre: `Your Dream Cake Builder sign-in code is ${code}.`,
    kicker: "Your Ideas Are Calling.",
    title: "Your Sign-In Code",
    body: `<p style="margin:0 0 6px">Type this code on the sign-in page. It works once and expires soon.</p>
<div style="margin:16px 0 4px;padding:16px;border:1px solid #eed3e3;border-radius:10px;background:#fff4ed;text-align:center;font-size:34px;line-height:1.1;letter-spacing:8px;font-weight:bold;color:#4b103d;font-family:'Courier New',monospace">${code}</div>
<p style="margin:14px 0 0">On this same device? You can tap the button instead.</p>`,
    button: link ? ["Sign Me In", link] : undefined,
    after: dcbBox("Didn't ask for this? You can ignore this email. Never share this code with anyone, including someone saying they're from Dream Cake Builder."),
  });
  const text = `Your Dream Cake Builder sign-in code: ${code}\n\nType it on the sign-in page. It works once and expires soon.${link ? `\n\nOr sign in on this device: ${link}` : ""}\n\nDidn't ask for this? You can ignore this email. Never share this code with anyone.`;
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST", signal: AbortSignal.timeout(10000),
    headers: { Authorization: "Bearer " + Deno.env.get("RESEND_API_KEY"), "Content-Type": "application/json" },
    body: JSON.stringify({ from: "Dream Cake Builder <hello@dreamcakebuilder.com>", reply_to: "support@dreamcakebuilder.com", to: [email], subject: `${code} is your Dream Cake Builder sign-in code`, html, text }),
  }).catch(() => null);
  if (r?.ok && row.data) await admin.from("auth_code_sends").update({ sent: true }).eq("id", row.data.id);
  return out(200, { ok: true });
});
