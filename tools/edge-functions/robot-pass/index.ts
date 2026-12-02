// Gives the weekly real-browser test (GitHub Actions in hdean82/dream-cake-builder-site) a sign-in for Health Check Robot A,
// and takes its report. No stored password or key: GitHub proves who is asking with a short-lived signed token (OIDC),
// and only this repository is accepted.
import { createClient } from "npm:@supabase/supabase-js@2.118.0";
import { createRemoteJWKSet, jwtVerify } from "npm:jose@5.9.6";

const SB = Deno.env.get("SUPABASE_URL")!, PUB = "sb_publishable_6ruYyVr__8c65Az5WCsiaA_jD9AcOgb";
const admin = createClient(SB, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const JWKS = createRemoteJWKSet(new URL("https://token.actions.githubusercontent.com/.well-known/jwks"));
const REPO = "hdean82/dream-cake-builder-site", ROBOT = "robot-a@dreamcakebuilder.com";
const esc = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
const json = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });

Deno.serve(async (req) => {
  if (req.method !== "POST") return json({ error: "Use POST" }, 405);
  const tok = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  let claims: any = null;
  try { claims = (await jwtVerify(tok, JWKS, { issuer: "https://token.actions.githubusercontent.com", audience: "dreamcakebuilder-robot" })).payload; } catch (_e) { return json({ error: "not allowed" }, 401); }
  if (claims.repository !== REPO) return json({ error: "not allowed" }, 401);
  const body = await req.json().catch(() => ({}));

  if (body.action === "report") {
    const fails: string[] = Array.isArray(body.failures) ? body.failures.map((x: unknown) => String(x).slice(0, 300)).slice(0, 30) : [];
    const run = typeof body.run === "string" && body.run.startsWith("https://github.com/" + REPO + "/actions/runs/") ? body.run : "";
    const total = Math.max(0, Math.min(500, +body.total || 0));
    await admin.from("dcb_health_runs").insert({ kind: "browser", ok: !fails.length, passed: Math.max(0, total - fails.length), total, details: { failures: fails, run } }).then(() => {}, () => {});
    if (fails.length) {
      const html = `<!doctype html><html><body style="margin:0;background:#fff4ed;padding:24px 12px;font-family:Inter,Arial,sans-serif;color:#4b103d"><div style="text-align:center;margin:0 0 14px"><a href="https://www.dreamcakebuilder.com"><img src="https://www.dreamcakebuilder.com/assets/dcb-logo-transparent-609.png" width="200" alt="Dream Cake Builder" style="display:inline-block;width:200px;max-width:70%;height:auto;border:0"></a></div><div style="max-width:600px;margin:0 auto;background:#fffaf5;border:1px solid #eed3e3;border-radius:16px;padding:22px;font-size:15px;line-height:1.55"><div style="font-family:Georgia,serif;font-size:20px;font-weight:600;color:#c12c7e;margin-bottom:10px">Browser Test Found Problems</div><p style="margin:0 0 8px">A real browser signed in as the Health Check Robot and clicked through the site. These didn't work:</p><ul style="padding-left:18px;margin:0">${fails.map((f) => `<li>${esc(f)}</li>`).join("")}</ul>${run ? `<p style="margin:14px 0 0"><a href="${esc(run)}">See screenshots of each page</a></p>` : ""}</div></body></html>`;
      await fetch("https://api.resend.com/emails", { method: "POST", headers: { Authorization: "Bearer " + Deno.env.get("RESEND_API_KEY"), "Content-Type": "application/json" },
        body: JSON.stringify({ from: "Dream Cake Builder <hello@dreamcakebuilder.com>", to: ["support@dreamcakebuilder.com"], subject: `⚠️ Browser test: ${fails.length} problem${fails.length === 1 ? "" : "s"}`, html, text: fails.join("\n") + (run ? "\n\n" + run : "") }) }).catch(() => {});
    }
    return json({ ok: true });
  }

  const r = await admin.from("dcb_robots").select("user_id").eq("email", ROBOT).maybeSingle();
  if (!r.data) return json({ error: "robot not set up yet (the daily health check creates it)" }, 409);
  const l = await admin.auth.admin.generateLink({ type: "magiclink", email: ROBOT });
  const th = (l.data as any)?.properties?.hashed_token;
  if (l.error || !th) return json({ error: "sign-in link failed" }, 500);
  const anon = createClient(SB, PUB, { auth: { persistSession: false, autoRefreshToken: false } });
  const v = await anon.auth.verifyOtp({ token_hash: th, type: "magiclink" });
  if (v.error || !v.data.session) return json({ error: "sign-in failed" }, 500);
  const s = v.data.session;
  return json({ access_token: s.access_token, refresh_token: s.refresh_token, expires_at: s.expires_at, expires_in: s.expires_in, token_type: s.token_type, user: s.user });
});
