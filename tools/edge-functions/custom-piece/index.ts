// custom-piece: "Request a Custom Piece" from the Studio.
// Public:  POST {action:'submit', ...}  saves the request + photo, emails the team and the customer.
//          POST {action:'status', token} returns the safe fields a customer link needs.
// Team:    POST {action:'list'|'update', ...} with a signed-in site admin's token (Authorization: Bearer ...).
//          Marking a request Ready or Declined emails the customer.
import { createClient } from "npm:@supabase/supabase-js@2";
import { dcbGap, dcbLead, dcbMail, dcbP, dcbQuote, dcbRows } from "../_shared/dcb.ts";

const SITE = "https://www.dreamcakebuilder.com";
const ORIGINS = [SITE, "https://dreamcakebuilder.com"];
const URL_ = Deno.env.get("SUPABASE_URL")!;
const admin = createClient(URL_, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const BUCKET = "custom-pieces";

const cors = (o: string | null) => ({ "Access-Control-Allow-Origin": o && ORIGINS.includes(o) ? o : ORIGINS[0], "Access-Control-Allow-Headers": "content-type, authorization, apikey", "Access-Control-Allow-Methods": "POST, OPTIONS", "Vary": "Origin" });
const esc = (s: string) => s.replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
const clean = (v: unknown, max: number) => typeof v === "string" ? v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").trim().slice(0, max) : "";
const isEmail = (s: string) => /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(s) && s.length <= 254;
const KEY_RE = /^[a-z0-9_]{2,60}$/;

async function ipHash(req: Request) {
  const ip = (req.headers.get("cf-connecting-ip") || (req.headers.get("x-forwarded-for") || "").split(",").pop() || "").trim() || "unknown";
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("piece:" + ip + Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!.slice(-12)));
  return [...new Uint8Array(d)].slice(0, 12).map(b => b.toString(16).padStart(2, "0")).join("");
}

// Same look as every email of ours: _shared/dcb.ts (The First Day).
async function send(to: string[], subject: string, html: string, text: string, idem: string, extra: Record<string, unknown> = {}) {
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: "Bearer " + Deno.env.get("RESEND_API_KEY"), "Content-Type": "application/json", "Idempotency-Key": idem },
    body: JSON.stringify({ from: "Dream Cake Builder <hello@dreamcakebuilder.com>", to, subject: subject.slice(0, 150), html, text, ...extra }),
  }).catch(() => null);
  return !!(r && r.ok);
}

async function isAdmin(req: Request) {
  const auth = req.headers.get("authorization") || "";
  if (!/^Bearer\s+\S+/.test(auth)) return false;
  const u = createClient(URL_, Deno.env.get("SUPABASE_ANON_KEY")!, { auth: { persistSession: false }, global: { headers: { Authorization: auth } } });
  const { data } = await u.rpc("is_site_admin");
  return data === true;
}

function decodePhoto(s: string): { bytes: Uint8Array; type: string } | null {
  const m = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(s);
  if (!m) return null;
  const bin = atob(m[2]);
  if (bin.length > 7 * 1024 * 1024 || bin.length < 200) return null;
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return { bytes, type: m[1] };
}

Deno.serve(async req => {
  const origin = req.headers.get("origin");
  const H = { ...cors(origin), "Content-Type": "application/json", "Cache-Control": "no-store" };
  const out = (s: number, b: unknown) => new Response(JSON.stringify(b), { status: s, headers: H });
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors(origin) });
  if (req.method !== "POST") return out(405, { ok: false });
  if (origin && !ORIGINS.includes(origin)) return out(403, { ok: false, error: "Send this from dreamcakebuilder.com." });
  const b = await req.json().catch(() => null) as Record<string, unknown> | null;
  if (!b || typeof b !== "object") return out(400, { ok: false, error: "Something was missing. Please try again." });
  const action = clean(b.action, 20);

  // ---------- public: customer sends a request ----------
  if (action === "submit") {
    if (clean(b.website, 200)) return out(200, { ok: true });
    const pk = await admin.rpc("form_pass_take", { p_pass: clean(b.pass, 40) || null, p_form: "piece" });
    if (pk.data !== true) return out(403, { ok: false, error: "Please confirm you're not a robot, then send again." });
    // Signed-in customers: name and email come from their account unless they typed a different email.
    let uid: string | null = null, uEmail = "", uName = "", expedited = false;
    const auth = req.headers.get("authorization") || "";
    const jwt = /^Bearer\s+(\S+)/.exec(auth)?.[1];
    if (jwt) {
      const { data: ud } = await admin.auth.getUser(jwt).catch(() => ({ data: null as any }));
      const u = ud?.user;
      if (u) {
        uid = u.id; uEmail = (u.email || "").toLowerCase();
        const m = (u.user_metadata || {}) as Record<string, unknown>;
        uName = clean(m.full_name, 100) || clean(m.name, 100) || [clean(m.first_name, 50), clean(m.last_name, 50)].filter(Boolean).join(" ");
        const t = await admin.rpc("dcb_tier_for", { p_user: uid });
        expedited = (Number(t.data) || 0) >= 3; // Business (3) and Bakery (4) plans
      }
    }
    const email = (clean(b.email, 254) || uEmail).toLowerCase();
    const name = clean(b.name, 100) || uName || (uEmail ? uEmail.split("@")[0] : "");
    const what = clean(b.what, 120), note = clean(b.note, 2000);
    const may_share = b.may_share === true;
    if (!name) return out(400, { ok: false, error: "Add your name." });
    if (!isEmail(email)) return out(400, { ok: false, error: "Check your email address." });
    if (what.length < 2) return out(400, { ok: false, error: "Tell us what the piece is." });
    const ph = decodePhoto(typeof b.photo === "string" ? b.photo : "");
    if (!ph) return out(400, { ok: false, error: "Add a photo (JPG or PNG, under 7 MB)." });
    const ih = await ipHash(req);
    const since = new Date(Date.now() - 24 * 3600 * 1000).toISOString();
    const { count } = await admin.from("custom_piece_requests").select("id", { count: "exact", head: true }).eq("ip_hash", ih).gte("created_at", since);
    if ((count ?? 0) >= 4) return out(429, { ok: false, error: "You've sent several requests today. We'll get to those first, or email support@dreamcakebuilder.com." });
    const token = crypto.randomUUID();
    const ext = ph.type === "image/png" ? "png" : ph.type === "image/webp" ? "webp" : "jpg";
    const path = `req/${token}.${ext}`;
    const up = await admin.storage.from(BUCKET).upload(path, ph.bytes, { contentType: ph.type, upsert: false });
    if (up.error) return out(500, { ok: false, error: "Your photo couldn't be saved. Please try again." });
    const { data: row, error } = await admin.from("custom_piece_requests").insert({ token, name, email, what, note: note || null, photo_path: path, may_share, ip_hash: ih, user_id: uid, expedited }).select("id").single();
    if (error) return out(500, { ok: false, error: "Your request couldn't be sent. Please try again." });

    let b64 = ""; { let s = ""; for (let i = 0; i < ph.bytes.length; i += 0x8000) s += String.fromCharCode(...ph.bytes.subarray(i, i + 0x8000)); b64 = btoa(s); }
    const tHtml = dcbMail({ title: "New Custom Piece Request", help: false, body: (expedited ? dcbLead("<b>Expedited:</b> this customer is on the Business plan.") : "") + dcbRows([["From", `${esc(name)} &lt;${esc(email)}&gt;`], ["Piece", `<b>${esc(what)}</b>`], ["Library", may_share ? "OK to add to the Studio library" : "Keep it private to them"], ["Request", `#${row.id}`]]) + dcbGap(22) + (note ? dcbQuote(esc(note)) : "") + dcbP("Their photo is attached."), button: ["Open Custom Requests", SITE + "/requests.html"] });
    const okTeam = await send(["support@dreamcakebuilder.com"], `${expedited ? "⚡ EXPEDITED · " : ""}Custom piece request: ${what} (${name})`, tHtml, `New custom piece request #${row.id}\n\nFrom: ${name} <${email}>\nPiece: ${what}\nLibrary: ${may_share ? "OK to share" : "Private"}\n\n${note}\n\n${SITE}/requests.html`, "piece-team/" + row.id, { reply_to: email, attachments: [{ filename: `request-${row.id}.${ext}`, content: b64 }] });
    if (okTeam) await admin.from("custom_piece_requests").update({ emailed_team: true }).eq("id", row.id);
    const first = name.split(/\s+/)[0];
    await send([email], `We got your custom piece request: ${what}`, dcbMail({ title: `Thanks, ${first}!`, pre: "We got your request for a custom 3D piece.", body: dcbLead(`Our team received your request for a custom 3D <b>${esc(what)}</b>. We sculpt every piece by hand from your photo, usually within 2 business days.${expedited ? " Because you're on the Business plan, your request goes to the front of the line." : ""}`) + dcbP("When it's ready, we'll email you a link that opens your piece in the Studio, ready to place on your cake.") + dcbP("We can't recreate trademarked characters or logos you don't own. If that applies, we'll let you know and suggest something close.", "mut") }), `Thanks, ${name}!\n\nOur team received your request for a custom 3D ${what}. We sculpt every piece by hand from your photo, usually within 2 business days. When it's ready, we'll email you a link that opens it in the Studio.`, "piece-ack/" + row.id, { reply_to: "support@dreamcakebuilder.com" });
    return out(200, { ok: true, id: row.id });
  }

  // ---------- public: the "your piece is ready" link ----------
  if (action === "status") {
    const token = clean(b.token, 40);
    if (!/^[0-9a-f-]{36}$/.test(token)) return out(400, { ok: false });
    const { data } = await admin.from("custom_piece_requests").select("status,what,model_key,model_label,reply").eq("token", token).maybeSingle();
    if (!data) return out(404, { ok: false });
    return out(200, { ok: true, status: data.status, what: data.what, label: data.model_label || data.what, key: data.status === "ready" ? data.model_key : null, reply: data.status === "declined" ? data.reply : null });
  }

  // ---------- team ----------
  if (action === "list" || action === "update") {
    if (!(await isAdmin(req))) return out(403, { ok: false, error: "Sign in with a team account." });
    if (action === "list") {
      const { data, error } = await admin.from("custom_piece_requests").select("id,created_at,updated_at,token,name,email,what,note,photo_path,may_share,expedited,status,model_key,model_label,in_library,team_note,reply,emailed_ready_at").order("created_at", { ascending: false }).limit(200);
      if (error) return out(500, { ok: false, error: error.message });
      const paths = (data || []).map(r => r.photo_path);
      const signed = paths.length ? (await admin.storage.from(BUCKET).createSignedUrls(paths, 3600)).data || [] : [];
      const urlOf = Object.fromEntries(signed.map(s => [s.path, s.signedUrl]));
      return out(200, { ok: true, rows: (data || []).map(r => ({ ...r, photo: urlOf[r.photo_path] || null, photo_path: undefined })) });
    }
    const id = Number(b.id);
    if (!Number.isInteger(id)) return out(400, { ok: false, error: "Which request?" });
    const { data: cur } = await admin.from("custom_piece_requests").select("*").eq("id", id).maybeSingle();
    if (!cur) return out(404, { ok: false, error: "Request not found." });
    const status = clean(b.status, 12) || cur.status;
    if (!["new", "making", "ready", "declined"].includes(status)) return out(400, { ok: false, error: "Unknown status." });
    const patch: Record<string, unknown> = { status, updated_at: new Date().toISOString() };
    if ("team_note" in b) patch.team_note = clean(b.team_note, 2000) || null;
    if ("reply" in b) patch.reply = clean(b.reply, 2000) || null;
    if ("in_library" in b) patch.in_library = b.in_library === true;
    if ("model_label" in b) patch.model_label = clean(b.model_label, 80) || null;
    if ("model_key" in b) {
      const k = clean(b.model_key, 60).toLowerCase();
      if (k && !KEY_RE.test(k)) return out(400, { ok: false, error: "Model names use lowercase letters, numbers and _ only." });
      patch.model_key = k || null;
    }
    const key = (patch.model_key ?? cur.model_key) as string | null;
    if (status === "ready") {
      if (!key) return out(400, { ok: false, error: "Add the model name before marking it ready." });
      const h = await fetch(`${SITE}/assets/models/${key}.glb`, { method: "HEAD" }).catch(() => null);
      if (!h || !h.ok) return out(400, { ok: false, error: `The model "${key}" isn't on the site yet. Send the file to Claude to add it first.` });
    }
    const { error } = await admin.from("custom_piece_requests").update(patch).eq("id", id);
    if (error) return out(500, { ok: false, error: error.message });
    const first = cur.name.split(/\s+/)[0], what = esc((patch.model_label as string) || cur.model_label || cur.what);
    let emailed = false;
    if (status === "ready" && (cur.status !== "ready" || b.resend === true)) {
      const link = `${SITE}/studio.html?piece=${cur.token}`;
      const reply = (patch.reply ?? cur.reply) as string | null;
      emailed = await send([cur.email], `Your custom ${(patch.model_label as string) || cur.model_label || cur.what} is ready!`, dcbMail({ title: `Your piece is ready, ${first}!`, pre: "Open it in the Studio and it goes on your cake.", body: dcbLead(`Our team finished sculpting your <b>${what}</b>. Open it in the Studio and it'll be added to your cake, ready to move, resize and recolor.`) + (reply ? dcbQuote(esc(reply)) : ""), button: ["Open My Piece", link], after: dcbGap(24) + dcbP("This link is just for you. It keeps working, so you can use your piece on future cakes too.", "mut") }), `Your piece is ready, ${cur.name}!\n\nOur team finished sculpting your ${(patch.model_label as string) || cur.model_label || cur.what}. Open it in the Studio:\n${link}`, `piece-ready/${id}/${Date.now()}`, { reply_to: "support@dreamcakebuilder.com" });
      if (emailed) await admin.from("custom_piece_requests").update({ emailed_ready_at: new Date().toISOString() }).eq("id", id);
    }
    if (status === "declined" && cur.status !== "declined") {
      const reply = (patch.reply ?? cur.reply) as string | null;
      emailed = await send([cur.email], `About your custom piece request: ${cur.what}`, dcbMail({ title: `Hi ${first},`, pre: "About your custom piece request.", body: dcbLead(`Thanks for your request for a custom <b>${esc(cur.what)}</b>. Unfortunately we can't make this one.`) + (reply ? dcbQuote(esc(reply)) : "") + dcbP("You're welcome to send another photo any time from the Decor tab in the Studio.") }), `Hi ${cur.name},\n\nThanks for your request for a custom ${cur.what}. Unfortunately we can't make this one.\n\n${reply || ""}`, `piece-decline/${id}`, { reply_to: "support@dreamcakebuilder.com" });
    }
    return out(200, { ok: true, emailed });
  }
  return out(400, { ok: false, error: "Unknown action." });
});
