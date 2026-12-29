// phone-log: feeds the private Phone Calls page (phone.html).
// POST with a signed-in site admin's token. Pulls new Piper calls from ElevenLabs into public.phone_log,
// then returns the newest rows. Without the ELEVENLABS_API_KEY secret it returns the saved rows only.
// Voicemails are added to the same table by the evening check.
// Balances: ElevenLabs credits (the key needs User: Read) and Twilio money (TWILIO_ACCOUNT_SID and
// TWILIO_AUTH_TOKEN secrets). Either one comes back null when its secret is missing or refused.
import { createClient } from "npm:@supabase/supabase-js@2";

const ORIGINS = ["https://www.dreamcakebuilder.com", "https://dreamcakebuilder.com"];
const AGENT = "agent_8501mb1femyne07sq7rzhqwv2mvj";
const EL = "https://api.elevenlabs.io/v1/convai/conversations";
const URL_ = Deno.env.get("SUPABASE_URL")!;
const admin = createClient(URL_, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const cut = (v: unknown, n: number) => typeof v === "string" && v.trim() ? v.trim().slice(0, n) : null;

async function isAdmin(req: Request) {
  const auth = req.headers.get("authorization") || "";
  if (!/^Bearer\s+\S+/.test(auth)) return false;
  const u = createClient(URL_, Deno.env.get("SUPABASE_ANON_KEY")!, { auth: { persistSession: false }, global: { headers: { Authorization: auth } } });
  const { data } = await u.rpc("is_site_admin");
  return data === true;
}

async function pull(key: string) {
  const get = async (u: string) => {
    const r = await fetch(u, { headers: { "xi-api-key": key }, signal: AbortSignal.timeout(8000) });
    if (!r.ok) throw new Error("ElevenLabs " + r.status);
    return await r.json();
  };
  const list = (await get(`${EL}?agent_id=${AGENT}&page_size=100&summary_mode=include`)).conversations || [];
  // Real phone calls only (online tests are left out), finished ones only.
  const phone = list.filter((c: any) => c.conversation_initiation_source === "twilio" && (c.status === "done" || c.status === "failed"));
  if (!phone.length) return;
  const { data: have } = await admin.from("phone_log").select("id").in("id", phone.map((c: any) => c.conversation_id));
  const seen = new Set((have || []).map((r: any) => r.id));
  for (const c of phone.filter((c: any) => !seen.has(c.conversation_id)).slice(0, 20)) {
    const d = await get(`${EL}/${c.conversation_id}`);
    const f = d.analysis?.data_collection_results || {};
    const v = (k: string) => cut(f[k]?.value, 600);
    await admin.from("phone_log").upsert({
      id: c.conversation_id, kind: "piper",
      at: new Date(c.start_time_unix_secs * 1000).toISOString(),
      seconds: c.call_duration_secs || 0,
      caller: cut(c.user_phone_number, 30),
      name: [v("first_name"), v("last_name")].filter(Boolean).join(" ") || null,
      contact: v("contact"), message: v("message"),
      summary: cut(c.transcript_summary, 1200),
      cost: c.cost_fiat != null ? Number(c.cost_fiat).toFixed(3) : null,
    }, { onConflict: "id", ignoreDuplicates: true });
  }
}

async function credits(key: string | undefined) {
  if (!key) return null;
  try {
    const r = await fetch("https://api.elevenlabs.io/v1/user/subscription", { headers: { "xi-api-key": key }, signal: AbortSignal.timeout(6000) });
    if (!r.ok) throw new Error("ElevenLabs credits " + r.status);
    const d = await r.json();
    return { left: Math.max(0, d.character_limit - d.character_count), limit: d.character_limit, resets: d.next_character_count_reset_unix || null };
  } catch (e) { console.error(String(e)); return null; }
}

async function twilio() {
  const sid = (Deno.env.get("TWILIO_ACCOUNT_SID") || "").trim(), tok = (Deno.env.get("TWILIO_AUTH_TOKEN") || "").trim();
  if (!/^AC[0-9a-f]{32}$/i.test(sid) || !tok) return null;
  try {
    const r = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Balance.json`, { headers: { Authorization: "Basic " + btoa(sid + ":" + tok) }, signal: AbortSignal.timeout(6000) });
    if (!r.ok) throw new Error("Twilio balance " + r.status);
    const d = await r.json();
    return Number.isFinite(Number(d.balance)) ? { amount: Number(d.balance), currency: String(d.currency || "USD").slice(0, 3) } : null;
  } catch (e) { console.error(String(e)); return null; }
}

Deno.serve(async req => {
  const o = req.headers.get("origin");
  const cors = { "Access-Control-Allow-Origin": o && ORIGINS.includes(o) ? o : ORIGINS[0], "Access-Control-Allow-Headers": "content-type, authorization, apikey", "Access-Control-Allow-Methods": "POST, OPTIONS", "Vary": "Origin" };
  const out = (s: number, b: unknown) => new Response(JSON.stringify(b), { status: s, headers: { ...cors, "Content-Type": "application/json", "Cache-Control": "no-store" } });
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
  if (req.method !== "POST") return out(405, { ok: false });
  if (!await isAdmin(req)) return out(403, { ok: false });
  const key = Deno.env.get("ELEVENLABS_API_KEY");
  let live = !!key;
  if (key) { try { await pull(key); } catch (e) { console.error(String(e)); live = false; } }
  const { data, error } = await admin.from("phone_log").select("id,kind,at,seconds,caller,name,contact,message,summary,cost,done").order("at", { ascending: false }).limit(500);
  if (error) return out(500, { ok: false });
  const [el, tw] = await Promise.all([credits(key), twilio()]);
  return out(200, { ok: true, live, keySet: !!key, rows: data, credits: el, twilio: tw });
});
