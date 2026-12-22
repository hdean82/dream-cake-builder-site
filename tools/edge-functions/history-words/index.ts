// History Log words (history.html). Every finished Work Queue card gets a row in public.fix_history (a database trigger adds it with words 'pending').
// This function fills the pending rows: business (dcb, sms, garnished), a category, and three short lines a 3rd grader can read: what was found, why it
// happened, how it was fixed. Rows a Claude chat already wrote (words 'claude') or the owner edited (words 'owner') are never touched.
// Who: the database cron dcb-history-words (x-cron-secret) or a site admin from history.html (Write Missing Words). Body {limit?: 1..60}.
// Key: the Supabase secret ANTHROPIC_API_KEY (any spelling). Deployed as "history-words", verify_jwt off (the function checks the caller itself).
import { createClient } from "npm:@supabase/supabase-js@2.118.0";

const MODEL = "claude-haiku-5-5";
const ORIGINS = new Set(["https://dreamcakebuilder.com", "https://www.dreamcakebuilder.com"]);
const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false, autoRefreshToken: false } });
const apiKey = () => {
  const env = Deno.env.toObject();
  const name = Object.keys(env).find((k) => /^anthropic[_-]?api[_-]?key$/i.test(k)) || Object.keys(env).find((k) => /anthropic|claude/i.test(k));
  return name ? env[name] : "";
};
const clip = (v: unknown, n: number) => typeof v === "string" ? v.replace(/[\u0000-\u001F]/g, " ").replace(/\s+/g, " ").trim().slice(0, n) : "";

// Keep in step with SITES in history.html.
export const CATS: Record<string, string[]> = {
  dcb: ["Website", "Studio", "Orders", "Bakery Books", "Artist Websites", "Piper", "Security", "Emails & Alerts", "Social Posts", "Speed & Errors", "Other"],
  sms: ["Website", "Order Form", "Photos & Gallery", "Emails", "Other"],
  garnished: ["Website", "Order Form", "Emails", "Other"],
};

const SYSTEM = `You write a History Log for a small business owner. Each item is a job that was finished on one of her websites.
Write three short lines a 3rd grader can understand: short everyday words, no tech words (no code, database, API, CSS, RLS, function, edge, cron, cache, query, null), no file names, no numbers that need explaining.
- found: what was wrong or what was wanted, as a plain sentence (under 90 characters).
- why: why it happened or why it mattered (under 90 characters). If it was a new idea and nothing was broken, say why it helps.
- fix: what was done to fix it (under 110 characters).
Pick the business: "dcb" = Dream Cake Builder (the cake design and order app for cake artists, its Studio, Orders app, Bakery Books, help, social posts and artist websites in general), "sms" = Sprinkle Me Silly (the owner's own cake shop website sprinklemesilly.com and her own order form and shop settings), "garnished" = Garnished Catering. When unsure, use "dcb".
Pick one category from that business's list. Never invent facts that are not in the job. Never name another baking app.`;

const TOOL = {
  name: "log", description: "History Log lines for each job, in the same order.",
  input_schema: { type: "object", properties: { items: { type: "array", items: { type: "object", properties: {
    n: { type: "integer" }, site: { type: "string", enum: Object.keys(CATS) }, category: { type: "string" },
    found: { type: "string" }, why: { type: "string" }, fix: { type: "string" } }, required: ["n", "site", "category", "found", "why", "fix"] } } }, required: ["items"] },
};

async function writeBatch(rows: any[], cards: Map<string, any>) {
  const jobs = rows.map((r, i) => {
    const c = r.source_id ? cards.get(r.source_id) : null;
    return `#${i}\nTitle: ${clip(c?.title || r.title || r.found, 300)}\nArea: ${c?.lane || r.category}\nAsk: ${clip(c?.body, 1200)}\nWhat was done: ${clip(c?.result || r.fix, 1500)}`;
  }).join("\n\n");
  const lists = Object.entries(CATS).map(([k, v]) => `${k}: ${v.join(", ")}`).join("\n");
  const r = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST", signal: AbortSignal.timeout(90000),
    headers: { "x-api-key": apiKey(), "anthropic-version": "2023-06-01", "content-type": "application/json" },
    body: JSON.stringify({ model: MODEL, max_tokens: 4000, system: SYSTEM + "\n\nCategories:\n" + lists, tools: [TOOL], tool_choice: { type: "tool", name: "log" },
      messages: [{ role: "user", content: "Jobs:\n\n" + jobs }] }),
  });
  if (!r.ok) throw new Error("model " + r.status);
  const d = await r.json();
  const items = (d.content || []).find((b: any) => b.type === "tool_use")?.input?.items || [];
  let n = 0;
  for (const it of items) {
    const row = rows[Number(it.n)];
    if (!row) continue;
    const c = row.source_id ? cards.get(row.source_id) : null, text = [c?.title, c?.body, c?.result, row.title, row.found].join(" ");
    // Garnished Catering only when the job itself names it (the model guessed it once with no reason).
    let site = CATS[it.site] ? it.site : "dcb";
    if (site === "garnished" && !/garnish/i.test(text)) site = "dcb";
    const category = CATS[site].includes(it.category) ? it.category : "Other";
    const found = clip(it.found, 160), why = clip(it.why, 160), fix = clip(it.fix, 200);
    if (!found || !fix) continue;
    // Only fill rows that are still pending (a chat may have written them meanwhile).
    const { error } = await admin.from("fix_history").update({ site, category, found, why, fix, words: "auto", updated_at: new Date().toISOString() })
      .eq("id", row.id).eq("words", "pending");
    if (!error) n++;
  }
  return n;
}

const out = (s: number, b: unknown, origin = "") => new Response(JSON.stringify(b), { status: s, headers: { "content-type": "application/json",
  ...(ORIGINS.has(origin) ? { "access-control-allow-origin": origin, "access-control-allow-headers": "authorization, content-type, apikey", "vary": "origin" } : {}) } });

Deno.serve(async (req) => {
  const origin = req.headers.get("origin") || "";
  if (req.method === "OPTIONS") return out(204, {}, origin);
  if (req.method !== "POST") return out(405, { ok: false }, origin);
  // Who may run it: the cron (secret, no browser origin) or a signed-in site admin from our own pages.
  const sec = String(req.headers.get("x-cron-secret") || "");
  let allowed = false;
  if (sec) allowed = !origin && sec.length >= 32 && (await admin.rpc("shop_check_cron_secret", { p_secret: sec })).data === true;
  else if (ORIGINS.has(origin)) {
    const jwt = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
    const user = jwt ? createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY") || "", { global: { headers: { Authorization: "Bearer " + jwt } }, auth: { persistSession: false } }) : null;
    allowed = !!user && (await user.rpc("is_site_admin")).data === true;
  }
  if (!allowed) return out(403, { ok: false }, origin);
  if (!apiKey()) return out(500, { ok: false, error: "no key" }, origin);
  const body = await req.json().catch(() => ({}));
  const limit = Math.max(1, Math.min(60, Number(body?.limit) || 30));
  const { data: rows, error } = await admin.from("fix_history").select("id, source, source_id, title, found, fix, category")
    .eq("words", "pending").order("fixed_at", { ascending: false }).limit(limit);
  if (error) return out(500, { ok: false }, origin);
  if (!rows?.length) return out(200, { ok: true, wrote: 0, left: 0 }, origin);
  const ids = rows.filter((r) => r.source === "queue" && r.source_id).map((r) => r.source_id);
  const cards = new Map<string, any>();
  if (ids.length) {
    const { data } = await admin.from("dev_queue").select("id, title, body, lane, result").in("id", ids);
    for (const c of data || []) cards.set(String(c.id), c);
  }
  // Groups of 10, three at a time.
  const groups: any[][] = [];
  for (let i = 0; i < rows.length; i += 10) groups.push(rows.slice(i, i + 10));
  let wrote = 0;
  for (let i = 0; i < groups.length; i += 3) {
    const res = await Promise.allSettled(groups.slice(i, i + 3).map((g) => writeBatch(g, cards)));
    for (const r of res) if (r.status === "fulfilled") wrote += r.value; else console.error(String(r.reason));
  }
  const { count } = await admin.from("fix_history").select("id", { count: "exact", head: true }).eq("words", "pending");
  return out(200, { ok: true, wrote, left: count ?? null }, origin);
});
