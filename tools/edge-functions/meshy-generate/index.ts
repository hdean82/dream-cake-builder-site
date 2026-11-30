// AI 3D toppers for the Studio: text prompt -> Meshy preview mesh -> textured refine -> GLB saved privately.
// Quick toppers a month: Studio 5, Studio + Orders 10, Business 15, Bakery 20, beta testers 10, admins 40/day.
// Designed toppers (pictures -> changes -> 3D) a month: Studio 2, Studio + Orders 5, Business 10, Bakery 15, beta testers 5, admins 20/day.
import {createClient} from 'npm:@supabase/supabase-js@2.118.0';

const API = 'https://api.meshy.ai/openapi';
const MESHY = API + '/v2/text-to-3d', I3D = API + '/v1/image-to-3d', T2I = API + '/v1/text-to-image', I2I = API + '/v1/image-to-image';
const IMG_MODEL = 'nano-banana-2';
const OPTIONS = 3, MAX_CHANGES = 3;
// Designed toppers (picture options -> changes -> 3D) per calendar month by plan.
const DESIGN_MONTHLY: Record<string, number> = {studio: 2, orders: 5, business: 10, bakery: 15, decorator_pro: 5, playground_plus: 2, beta_tester: 5};
const DESIGN_DAILY_ADMIN = 20;
const BUCKET = 'dcb-meshy';
// AI toppers per calendar month by plan (failed attempts don't count). Admins get a daily allowance instead.
const MONTHLY: Record<string, number> = {studio: 5, orders: 10, business: 15, bakery: 20, decorator_pro: 10, playground_plus: 5, beta_tester: 10};
const DAILY_LIMIT_ADMIN = 40;
function monthStart() { // first day of this month, Central time
  const now = new Date(); const ct = new Date(now.toLocaleString('en-US', {timeZone: 'America/Chicago'}));
  const offset = now.getTime() - ct.getTime();
  return new Date(Math.round((new Date(ct.getFullYear(), ct.getMonth(), 1).getTime() + offset) / 60000) * 60000).toISOString();
}
const origins = new Set(['https://dreamcakebuilder.com','https://www.dreamcakebuilder.com','https://dream-cake-builder-app.hdean82.chatgpt.site']);

function runtimeKey(modern: string, legacy: string) {
  try { const k = JSON.parse(Deno.env.get(modern) || '{}'); return k.default || Object.values(k).find(v => typeof v === 'string' && (v as string).length > 0) || Deno.env.get(legacy) || ''; }
  catch { return Deno.env.get(legacy) || ''; }
}

async function meshy(path: string, init: RequestInit = {}, base = MESHY) {
  const key = Deno.env.get('MESHY_API_KEY');
  if (!key) throw new Error('not-configured');
  const r = await fetch(base + path, {...init, headers: {Authorization: 'Bearer ' + key, 'Content-Type': 'application/json', ...(init.headers || {})}, signal: AbortSignal.timeout(20000)});
  const j = await r.json().catch(() => ({}));
  if (!r.ok) { const e: any = new Error('meshy-' + r.status); e.status = r.status; e.body = j; throw e; }
  return j;
}

// Licensed characters and brands can't be made with AI (they belong to their owners).
const LICENSED = /\b(spider[- ]?man|spidey|miles morales|batman|batgirl|superman|supergirl|wonder ?woman|hulk|iron ?man|captain america|captain marvel|thor|loki|black panther|black widow|deadpool|wolverine|x-?men|avengers?|marvel|dc comics|justice league|the flash|aquaman|green lantern|harley quinn|venom|groot|mickey|minnie|donald duck|disney|pixar|elsa|olaf|toy story|buzz lightyear|lightning mcqueen|paw patrol|peppa|bluey|sonic|mario|luigi|yoshi|pok[eé]mon|pikachu|hello kitty|kuromi|barbie|minecraft|roblox|fortnite|sesame street|elmo|cookie monster|cocomelon|spongebob|patrick star|star wars|yoda|grogu|darth vader|mandalorian|stormtrooper|harry potter|hogwarts|lion king|simba|moana|encanto|transformers|optimus prime|power rangers|ninja turtles|tmnt|scooby|looney tunes|bugs bunny|minions?|shrek|winnie the pooh|cars movie|gabby|daniel tiger|blippi|ms rachel|super why|pj masks|my little pony|care bears|strawberry shortcake|teletubbies|thomas the tank|hot wheels|lego|nerf|dora|princess (?:elsa|anna|ariel|belle|jasmine|aurora|cinderella|rapunzel|tiana|moana|mulan)|ariel|rapunzel|cinderella)\b/i;
const licensedMsg = "We can't make licensed characters or brands with AI. Describe an original version instead (for example, \"a red and blue superhero with a cape\"), use the Hero Kit, or upload a photo of the licensed topper you bought.";
function friendly(e: any) {
  if (e?.message === 'not-configured') return 'AI generation is not set up yet (Meshy key missing).';
  if (e?.status === 402) return 'The Meshy account is out of credits.';
  if (e?.status === 400) return 'That description was not accepted. Try rewording it.';
  if (e?.status === 429) return 'Too many requests right now. Try again in a minute.';
  return 'AI generation is unavailable right now.';
}

Deno.serve(async req => {
  const origin = req.headers.get('origin');
  const headers: Record<string, string> = {'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'Vary': 'Origin', 'Access-Control-Allow-Headers': 'authorization, apikey, x-client-info, content-type', 'Access-Control-Allow-Methods': 'POST, OPTIONS'};
  if (origin && origins.has(origin)) headers['Access-Control-Allow-Origin'] = origin;
  const reply = (status: number, data: unknown) => new Response(JSON.stringify(data), {status, headers});
  if (origin && !origins.has(origin)) return reply(403, {error: 'Origin not allowed'});
  if (req.method === 'OPTIONS') return new Response(null, {status: 204, headers});
  if (req.method !== 'POST') return reply(405, {error: 'POST required'});
  const auth = req.headers.get('authorization') || '';
  if (!auth.startsWith('Bearer ')) return reply(401, {error: 'Sign in required'});

  const admin = createClient(Deno.env.get('SUPABASE_URL')!, runtimeKey('SUPABASE_SECRET_KEYS', 'SUPABASE_SERVICE_ROLE_KEY') as string, {auth: {persistSession: false, autoRefreshToken: false}});
  try {
    const {data: u, error: ue} = await admin.auth.getUser(auth.slice(7));
    if (ue || !u.user) return reply(401, {error: 'Sign in required'});
    const uid = u.user.id;
    const raw = await req.text(); if (raw.length > 4096) return reply(413, {error: 'Request too large'});
    const body = raw ? JSON.parse(raw) : {};
    const action = String(body.action || 'status');

    // Plans in use: live ones, plus test-mode ones while billing is being tested.
    const [{data: isAdmin}, {data: tester}, {data: subs}, {data: testFlag}] = await Promise.all([
      admin.from('site_admins').select('user_id').eq('user_id', uid).maybeSingle(),
      admin.from('beta_testers').select('id').eq('user_id', uid).eq('active', true).maybeSingle(),
      admin.from('billing_subscriptions').select('plan_key,livemode,status,current_period_end').eq('user_id', uid),
      admin.from('dcb_flags').select('on_').eq('key', 'billing_test_access').maybeSingle(),
    ]);
    const plans = (subs || []).filter((s: any) => (s.livemode || testFlag?.on_) && ['active', 'trialing', 'past_due'].includes(s.status) && s.current_period_end && Date.parse(s.current_period_end) > Date.now()).map((s: any) => s.plan_key);
    const best = (table: Record<string, number>) => Math.max(0, ...plans.map((p: string) => table[p] || 0), tester ? table.beta_tester : 0);
    const planLimit = best(MONTHLY);
    const designLimit = isAdmin ? DESIGN_DAILY_ADMIN : best(DESIGN_MONTHLY);
    const allowed = !!isAdmin || planLimit > 0;
    const period = isAdmin ? 'day' : 'month';
    const limit = isAdmin ? DAILY_LIMIT_ADMIN : planLimit;
    const since = isAdmin ? new Date(Date.now() - 864e5).toISOString() : monthStart();
    const usedToday = async () => { const {count} = await admin.from('meshy_generations').select('id', {count: 'exact', head: true}).eq('user_id', uid).eq('kind', 'text').gte('created_at', since).neq('stage', 'failed'); return count || 0; };
    // a design counts once its pictures start; one where every picture failed is not counted
    const designsUsed = async () => { const {data} = await admin.from('meshy_designs').select('images').eq('user_id', uid).gte('created_at', since); return (data || []).filter((d: any) => !(d.images?.length && d.images.every((im: any) => im.status === 'FAILED' || im.status === 'CANCELED'))).length; };
    const sign = async (p: string | null, s = 600) => { if (!p) return null; const {data} = await admin.storage.from(BUCKET).createSignedUrl(p, s); return data?.signedUrl || null; };
    const view = async (g: any, withModel = false) => ({id: g.id, prompt: g.prompt, stage: g.stage, progress: g.progress, error: g.error, created_at: g.created_at, thumb: await sign(g.thumb_path), model: withModel && g.stage === 'ready' ? await sign(g.storage_path, 300) : null});

    if (action === 'status') {
      const used = allowed ? await usedToday() : 0;
      const dUsed = allowed ? await designsUsed() : 0;
      return reply(200, {allowed, configured: !!Deno.env.get('MESHY_API_KEY'), limit, period, remaining: Math.max(0, limit - used), design: {limit: designLimit, remaining: Math.max(0, designLimit - dUsed), options: OPTIONS, changes: MAX_CHANGES}});
    }
    if (!allowed) return reply(403, {error: 'AI toppers come with every plan.'});

    if (action === 'create') {
      const prompt = String(body.prompt || '').replace(/\s+/g, ' ').trim();
      if (prompt.length < 3 || prompt.length > 300) return reply(400, {error: 'Describe the topper in 3 to 300 characters.'});
      if (LICENSED.test(prompt)) return reply(400, {error: licensedMsg});
      if (await usedToday() >= limit) return reply(429, {error: period === 'day' ? `Daily limit reached (${limit} per day).` : `You've used all ${limit} AI toppers for this month. More on the 1st.`});
      const open = await admin.from('meshy_generations').select('id', {count: 'exact', head: true}).eq('user_id', uid).in('stage', ['preview', 'refining', 'saving']);
      if ((open.count || 0) >= 2) return reply(429, {error: 'Two toppers are already being made. Wait for one to finish.'});
      const full = `${prompt}, cake topper decoration, single object, smooth clean shapes, flat bottom so it sits directly on a cake, no base, no stand, no pedestal, no rock, no ground`;
      let task: any;
      try { task = await meshy('', {method: 'POST', body: JSON.stringify({mode: 'preview', prompt: full.slice(0, 800), ai_model: 'latest', should_remesh: true, topology: 'triangle', target_polycount: 20000, target_formats: ['glb'], moderation: true})}); }
      catch (e) { return reply((e as any)?.status === 402 ? 402 : 502, {error: friendly(e)}); }
      const {data: g, error} = await admin.from('meshy_generations').insert({user_id: uid, prompt, preview_task_id: task.result, stage: 'preview', progress: 2}).select().single();
      if (error) throw error;
      return reply(200, {generation: await view(g)});
    }

    // ---------- designed toppers: picture options, changes, then 3D ----------
    const imgBase = (kind: string) => kind === 'i2i' ? I2I : T2I;
    const refreshImages = async (d: any) => {
      let changed = false;
      const images = await Promise.all((d.images || []).map(async (im: any) => {
        const fresh = im.status === 'SUCCEEDED' && im.url && (im.exp || 0) > Date.now() + 15 * 60000;
        if (fresh || im.status === 'FAILED' || im.status === 'CANCELED') return im;
        try {
          const t = await meshy('/' + im.task, {}, imgBase(im.kind)); changed = true;
          return {...im, status: t.status, progress: t.progress || 0, url: t.image_urls?.[0] || null, exp: t.expires_at || Date.now() + 3600000};
        } catch { return im; }
      }));
      if (changed) { const {data} = await admin.from('meshy_designs').update({images, updated_at: new Date().toISOString()}).eq('id', d.id).select().single(); return data || {...d, images}; }
      return {...d, images};
    };
    const designView = (d: any) => ({id: d.id, prompt: d.prompt, rounds: d.rounds, changesLeft: Math.max(0, MAX_CHANGES - d.rounds), built: !!d.generation_id, generation_id: d.generation_id, created_at: d.created_at,
      images: (d.images || []).map((im: any, i: number) => ({index: i, round: im.round, note: im.note || null, status: im.status, progress: im.progress || 0, url: im.status === 'SUCCEEDED' ? im.url : null}))});
    const loadDesign = async (id: unknown) => { const {data} = await admin.from('meshy_designs').select('*').eq('id', String(id || '')).eq('user_id', uid).maybeSingle(); return data; };
    const lookPrompt = (p: string) => `${p}. A single cake topper decoration made of fondant and sugar, centered, whole object visible, no base or stand under it, plain white background, soft studio lighting, product photo`;

    if (action === 'design-start') {
      if (designLimit <= 0) return reply(403, {error: 'Designed toppers come with every plan.'});
      const prompt = String(body.prompt || '').replace(/\s+/g, ' ').trim();
      if (prompt.length < 3 || prompt.length > 300) return reply(400, {error: 'Describe the topper in 3 to 300 characters.'});
      if (LICENSED.test(prompt)) return reply(400, {error: licensedMsg});
      if (await designsUsed() >= designLimit) return reply(429, {error: period === 'day' ? `Daily design limit reached (${designLimit}).` : `You've used all ${designLimit} designed toppers for this month. More on the 1st.`});
      let tasks: any[];
      try { tasks = await Promise.all(Array.from({length: OPTIONS}, () => meshy('', {method: 'POST', body: JSON.stringify({ai_model: IMG_MODEL, prompt: lookPrompt(prompt), aspect_ratio: '1:1'})}, T2I))); }
      catch (e) { return reply((e as any)?.status === 402 ? 402 : 502, {error: friendly(e)}); }
      const images = tasks.map(t => ({task: t.result, kind: 't2i', round: 0, status: 'PENDING', progress: 0}));
      const {data: d, error} = await admin.from('meshy_designs').insert({user_id: uid, prompt, images}).select().single();
      if (error) throw error;
      return reply(200, {design: designView(d)});
    }
    if (action === 'design-poll') {
      const d0 = await loadDesign(body.id); if (!d0) return reply(404, {error: 'Not found'});
      return reply(200, {design: designView(await refreshImages(d0))});
    }
    if (action === 'design-list') {
      const {data} = await admin.from('meshy_designs').select('*').eq('user_id', uid).is('generation_id', null).gte('created_at', new Date(Date.now() - 3 * 864e5).toISOString()).order('created_at', {ascending: false}).limit(1);
      return reply(200, {designs: await Promise.all((data || []).map(async d => designView(await refreshImages(d))))});
    }
    if (action === 'design-change') {
      const d = await loadDesign(body.id); if (!d) return reply(404, {error: 'Not found'});
      if (d.generation_id) return reply(409, {error: 'This design was already made into 3D. Start a new one.'});
      if (d.rounds >= MAX_CHANGES) return reply(429, {error: `That's all ${MAX_CHANGES} changes for this design. Pick a picture to make in 3D.`});
      const note = String(body.instruction || '').replace(/\s+/g, ' ').trim();
      if (note.length < 2 || note.length > 300) return reply(400, {error: 'Describe the change in a few words.'});
      if (LICENSED.test(note)) return reply(400, {error: licensedMsg});
      const src = d.images?.[Number(body.index)];
      if (!src || src.status !== 'SUCCEEDED') return reply(400, {error: 'Pick a finished picture to change.'});
      let t: any;
      try { t = await meshy('', {method: 'POST', body: JSON.stringify({ai_model: IMG_MODEL, prompt: `${note}. Keep it a single cake topper decoration, centered, whole object visible, plain white background.`, input_task_id: src.task})}, I2I); }
      catch (e) { return reply((e as any)?.status === 402 ? 402 : 502, {error: friendly(e)}); }
      const images = [...d.images, {task: t.result, kind: 'i2i', round: d.rounds + 1, note, status: 'PENDING', progress: 0}];
      const {data} = await admin.from('meshy_designs').update({images, rounds: d.rounds + 1, updated_at: new Date().toISOString()}).eq('id', d.id).eq('rounds', d.rounds).select().single();
      if (!data) return reply(409, {error: 'That design just changed. Try again.'});
      return reply(200, {design: designView(data)});
    }
    if (action === 'design-build') {
      let d = await loadDesign(body.id); if (!d) return reply(404, {error: 'Not found'});
      if (d.generation_id) return reply(409, {error: 'This design is already being made in 3D.'});
      d = await refreshImages(d);
      const pick = d.images?.[Number(body.index)];
      if (!pick || pick.status !== 'SUCCEEDED' || !pick.url) return reply(400, {error: 'Pick a finished picture.'});
      // claim the design before spending credits so a double tap can't build twice
      const {data: g, error: ge} = await admin.from('meshy_generations').insert({user_id: uid, prompt: d.prompt, kind: 'design', stage: 'refining', progress: 3}).select().single();
      if (ge) throw ge;
      const {data: claimed} = await admin.from('meshy_designs').update({generation_id: g.id, updated_at: new Date().toISOString()}).eq('id', d.id).is('generation_id', null).select().maybeSingle();
      if (!claimed) { await admin.from('meshy_generations').delete().eq('id', g.id); return reply(409, {error: 'This design is already being made in 3D.'}); }
      try {
        const t = await meshy('', {method: 'POST', body: JSON.stringify({image_url: pick.url, ai_model: 'latest', should_texture: true, enable_pbr: false, should_remesh: true, target_polycount: 20000, target_formats: ['glb'], moderation: true})}, I3D);
        const {data: g2} = await admin.from('meshy_generations').update({refine_task_id: t.result, updated_at: new Date().toISOString()}).eq('id', g.id).select().single();
        return reply(200, {generation: await view(g2 || g)});
      } catch (e) {
        await admin.from('meshy_generations').update({stage: 'failed', error: friendly(e)}).eq('id', g.id);
        await admin.from('meshy_designs').update({generation_id: null}).eq('id', d.id);
        return reply((e as any)?.status === 402 ? 402 : 502, {error: friendly(e)});
      }
    }

    if (action === 'list') {
      const {data} = await admin.from('meshy_generations').select('*').eq('user_id', uid).order('created_at', {ascending: false}).limit(12);
      return reply(200, {generations: await Promise.all((data || []).map(g => view(g)))});
    }

    if (action === 'poll' || action === 'get') {
      const id = String(body.id || '');
      const {data: g0} = await admin.from('meshy_generations').select('*').eq('id', id).eq('user_id', uid).maybeSingle();
      if (!g0) return reply(404, {error: 'Not found'});
      let g = g0;
      const set = async (patch: Record<string, unknown>, cond?: string) => {
        let q = admin.from('meshy_generations').update({...patch, updated_at: new Date().toISOString()}).eq('id', g.id);
        if (cond) q = q.eq('stage', cond);
        const {data} = await q.select().maybeSingle(); if (data) g = data; return !!data;
      };
      try {
        if (g.stage === 'preview') {
          const t = await meshy('/' + g.preview_task_id);
          if (t.status === 'SUCCEEDED') {
            // claim the step first so two polls never start two refines
            if (await set({stage: 'refining', progress: 50}, 'preview')) {
              try {
                const r = await meshy('', {method: 'POST', body: JSON.stringify({mode: 'refine', preview_task_id: g.preview_task_id, texture_prompt: g.prompt.slice(0, 800), enable_pbr: false, target_formats: ['glb'], moderation: true})});
                await set({refine_task_id: r.result});
              } catch (e) { await set({stage: 'failed', error: friendly(e)}); }
            }
          } else if (t.status === 'FAILED' || t.status === 'CANCELED') await set({stage: 'failed', error: t.task_error?.message ? 'Meshy could not make that one. Try a simpler description.' : 'Generation failed.'});
          else await set({progress: Math.max(2, Math.round((t.progress || 0) / 2))});
        } else if (g.stage === 'refining' && g.refine_task_id) {
          const t = g.kind === 'design' ? await meshy('/' + g.refine_task_id, {}, I3D) : await meshy('/' + g.refine_task_id);
          if (t.status === 'SUCCEEDED' && t.model_urls?.glb) {
            if (await set({stage: 'saving', progress: 97}, 'refining')) {
              try {
                const glb = await fetch(t.model_urls.glb, {signal: AbortSignal.timeout(60000)});
                if (!glb.ok) throw new Error('download');
                const bytes = new Uint8Array(await glb.arrayBuffer());
                const base = `generated/${uid}/${g.id}`;
                const up = await admin.storage.from(BUCKET).upload(base + '.glb', bytes, {contentType: 'model/gltf-binary', upsert: true});
                if (up.error) throw up.error;
                let thumb: string | null = null;
                if (t.thumbnail_url) {
                  const tr = await fetch(t.thumbnail_url, {signal: AbortSignal.timeout(20000)}).catch(() => null);
                  if (tr?.ok) { const ct = tr.headers.get('content-type') || 'image/png'; const ext = ct.includes('webp') ? 'webp' : ct.includes('jpeg') ? 'jpg' : 'png'; const tu = await admin.storage.from(BUCKET).upload(`${base}.${ext}`, new Uint8Array(await tr.arrayBuffer()), {contentType: ct, upsert: true}); if (!tu.error) thumb = `${base}.${ext}`; }
                }
                await set({stage: 'ready', progress: 100, storage_path: base + '.glb', thumb_path: thumb, credits: t.consumed_credits ?? null});
              } catch { await set({stage: 'refining', progress: 95}); }
            }
          } else if (t.status === 'FAILED' || t.status === 'CANCELED') await set({stage: 'failed', error: g.kind === 'design' ? 'Meshy could not turn that picture into 3D. Try another picture.' : 'Meshy could not finish the colours. Try again.'});
          else await set({progress: g.kind === 'design' ? Math.max(3, Math.round((t.progress || 0) * 0.95)) : 50 + Math.round((t.progress || 0) * 0.45)});
        } else if (g.stage === 'saving' && Date.now() - Date.parse(g.updated_at) > 120000) {
          await set({stage: 'refining'}, 'saving'); // a save that died mid-way gets retried on the next poll
        }
      } catch (e) {
        if ((e as any)?.message === 'not-configured') return reply(503, {error: friendly(e)});
        // transient Meshy hiccup: report current state, the next poll retries
      }
      return reply(200, {generation: await view(g, true)});
    }
    return reply(400, {error: 'Unknown action'});
  } catch (e) {
    console.error(e);
    return reply(503, {error: 'AI generation is unavailable right now.'});
  }
});
