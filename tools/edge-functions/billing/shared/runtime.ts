import {downloadPrintable,hasPrintableMembership} from './printable-access.js';
import Stripe from 'npm:stripe@22.6.0';
import {createClient} from 'npm:@supabase/supabase-js@2.118.0';
import {BillingError,enabledMode,checkoutPrice,checkoutPayload,createCheckout,reconcileCustomer,processWebhook,safeStripeURL,selectSubscription,MAX_LOCATIONS} from './billing-core.js';
const env=(name:string)=>Deno.env.get(name);
const origins=new Set(['https://dreamcakebuilder.com','https://www.dreamcakebuilder.com','https://dream-cake-builder-app.blackcrane7.chatgpt.site','https://dream-cake-builder-app.hdean82.chatgpt.site']);
const keyFrom=(name:string,legacy:string)=>{try{return JSON.parse(env(name)||'{}').default||env(legacy)||'';}catch{return '';}};
function clients(){const url=env('SUPABASE_URL')!;return {admin:createClient(url,keyFrom('SUPABASE_SECRET_KEYS','SUPABASE_SERVICE_ROLE_KEY'),{auth:{persistSession:false,autoRefreshToken:false}}),auth:createClient(url,keyFrom('SUPABASE_PUBLISHABLE_KEYS','SUPABASE_ANON_KEY'),{auth:{persistSession:false,autoRefreshToken:false}})};}
function services(admin:any){const live=enabledMode(env);if(!env('STRIPE_WEBHOOK_SECRET')?.startsWith('whsec_'))throw new BillingError('Payment verification is awaiting configuration.',503);const stripe=new Stripe(env('STRIPE_API_KEY')!,{apiVersion:'2026-08-26.dahlia',httpClient:Stripe.createFetchHttpClient(),maxNetworkRetries:2});
const checked=async(result:any)=>{if(result.error)throw new BillingError('Billing could not be updated. Please try again.',503);return result.data;};
const rpc=async(name:string,args:any)=>checked(await admin.rpc(name,args));
const billingCatalog=(live:boolean,enabled:boolean)=>rpc('dcb_billing_catalog',{p_live:live,p_enabled:enabled});
const store={catalog:async(live:boolean,enabled:boolean)=>(await billingCatalog(live,enabled)).filter((row:any)=>row.plan_key!=='printable_decor'),customerFor:async(user:string,live:boolean)=>(await checked(await admin.from('billing_customers').select('stripe_customer_id').eq('user_id',user).eq('livemode',live).maybeSingle()))?.stripe_customer_id||null,
customerOwner:async(customer:string,live:boolean)=>(await checked(await admin.from('billing_customers').select('user_id').eq('stripe_customer_id',customer).eq('livemode',live).maybeSingle()))?.user_id||null,
saveCustomer:async(user:string,live:boolean,id:string)=>{const r=await admin.from('billing_customers').upsert({user_id:user,livemode:live,stripe_customer_id:id},{onConflict:'user_id,livemode',ignoreDuplicates:true});await checked(r);return store.customerFor(user,live);},
claimCheckout:(user:string,live:boolean,price:string)=>rpc('dcb_checkout_lease',{p_user:user,p_live:live,p_price:price}),finishCheckout:(user:string,live:boolean,token:string,session:string)=>rpc('dcb_checkout_lease',{p_user:user,p_live:live,p_price:'',p_action:'finish',p_token:token,p_session:session}),releaseCheckout:(user:string,live:boolean,token:string)=>rpc('dcb_checkout_lease',{p_user:user,p_live:live,p_price:'',p_action:'release',p_token:token}),
applySnapshot:({customer,live,observed,snapshot,event}:any)=>rpc('dcb_apply_billing_snapshot',{p_customer:customer,p_live:live,p_observed:observed,p_snapshot:snapshot,p_event_id:event?.id||null,p_event_type:event?.type||null})};return {live,stripe,store,checked,billingCatalog,rpc};}
const reply=(body:any,status=200,origin='')=>new Response(JSON.stringify(body),{status,headers:{'Content-Type':'application/json','Cache-Control':'no-store','Vary':'Origin',...(origin?{'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Headers':'authorization, apikey, content-type, x-client-info, x-cron-secret','Access-Control-Allow-Methods':'POST, OPTIONS'}:{})}});

const NEW_PLANS=['orders','business','bakery']; // the Studio-only plan was dropped Dec 17
// The price to sell for a plan: founding (monthly only, not Studio) when this person has a founding offer, otherwise regular.
function pickPrice(catalog:any[],plan:string,interval:string,offer:string|null){
 if(!NEW_PLANS.includes(plan))throw new BillingError('Choose an available plan.');
 if(!['month','year'].includes(interval))throw new BillingError('Choose monthly or yearly.');
 const rows=catalog.filter((r:any)=>r.plan_key===plan&&r.interval===interval);
 const founding=offer&&interval==='month'?rows.find((r:any)=>r.founding):null;
 const row=founding||rows.find((r:any)=>!r.founding);
 if(!row)throw new BillingError('That plan is not available yet.',409);
 return {row,founding:!!founding};
}
const clampLoc=(n:unknown)=>Math.max(1,Math.min(MAX_LOCATIONS,Math.floor(Number(n)||1)));

// Extra Gallery Space add-on (Dec 14): its own small subscription (plan subscriptions keep their single item); quantity = how many
// (each adds 1,000 Website Gallery photos). Kept in public.shop_addons (addon extra_gallery, qty, active_until) by syncGallery.
const GALLERY_MAX=5;
const galleryPrice=(live:boolean)=>(env(live?'DCB_GALLERY_LIVE_PRICE_ID':'DCB_GALLERY_TEST_PRICE_ID')||'').trim();
// The secret may hold the price ID (price_...) or the product ID (prod_...); a product means its default price.
// If the secret is missing or not found in this Stripe account, use the active product named Extra Gallery Space (its monthly price).
const GLOOK:any={};
async function galleryByName(stripe:any){
 // 1) by product name (needs Products read on the key)
 try{const list=await stripe.products.list({active:true,limit:100});GLOOK.products=list.data.length;const p=list.data.find((x:any)=>String(x.name||'').trim().toLowerCase()==='extra gallery space');
  if(p){const d=typeof p.default_price==='string'?p.default_price:p.default_price?.id;if(d)return d;const pr=await stripe.prices.list({product:p.id,active:true,limit:10});const m=pr.data.find((x:any)=>x.recurring?.interval==='month');if(m)return m.id;}}
 catch(e:any){GLOOK.products=String(e?.code||e?.type||'error');}
 // 2) prices only (always allowed): the one active $5.00 monthly price whose product is named Extra Gallery Space, or, if names can't be read, the only $5.00 monthly price
 try{const pr=await stripe.prices.list({active:true,type:'recurring',limit:100});const five=pr.data.filter((x:any)=>x.unit_amount===500&&x.currency==='usd'&&x.recurring?.interval==='month');GLOOK.five=five.length;if(five.length===1)return five[0].id;}
 catch(e:any){GLOOK.prices=String(e?.code||e?.type||'error');}
 return '';}
async function galleryPriceId(stripe:any,live:boolean){const v=galleryPrice(live);let id='';
 if(v.startsWith('prod_')){try{const p=await stripe.products.retrieve(v);id=(typeof p.default_price==='string'?p.default_price:p.default_price?.id)||'';}catch{id='';}}
 else if(v.startsWith('price_')){try{await stripe.prices.retrieve(v);id=v;}catch{id='';}}
 return id||await galleryByName(stripe);}
async function syncGallery({stripe,store,admin,customer,live}:any){const priceId=await galleryPriceId(stripe,live);if(!priceId||!customer)return 0;
 const owner=await store.customerOwner(customer,live);if(!owner)return 0;
 const biz=(await admin.from('shop_businesses').select('id').eq('owner_id',owner).maybeSingle()).data;if(!biz)return 0;
 const subs=await stripe.subscriptions.list({customer,status:'all',limit:100});let qty=0,end=0;
 for(const s of subs.data){if(s.livemode!==live||!['active','trialing','past_due'].includes(s.status))continue;
  for(const it of s.items?.data||[]){if(it.price?.id!==priceId)continue;qty+=it.quantity||1;const e=Number(it.current_period_end??s.current_period_end)||0;if(e>end)end=e;}}
 qty=Math.min(20,qty);
 if(qty>0){const r=await admin.from('shop_addons').upsert({business_id:biz.id,addon:'extra_gallery',qty,active_until:new Date((end+3*86400)*1000).toISOString(),note:'Stripe'},{onConflict:'business_id,addon'});if(r.error)throw new BillingError('Billing could not be updated. Please try again.',503);}
 else await admin.from('shop_addons').delete().eq('business_id',biz.id).eq('addon','extra_gallery');
 return qty;}
const galleryOnly=(s:any,priceId:string)=>!!priceId&&s.items?.data?.length===1&&s.items.data[0].price?.id===priceId;

// One-time AI packs (Dec 17): Stripe Checkout in payment mode with the price from public.ai_packs, so nothing has to be set up in Stripe.
// Every paid checkout with metadata.dcb_pack is granted once (the database keeps one row per checkout); a full refund switches the pack off.
async function syncPacks({stripe,store,admin,customer,live}:any){if(!customer)return;const owner=await store.customerOwner(customer,live);if(!owner)return;
 let list:any;try{list=await stripe.checkout.sessions.list({customer,status:'complete',limit:100,expand:['data.payment_intent.latest_charge']});}catch{list=await stripe.checkout.sessions.list({customer,status:'complete',limit:100});}
 for(const s of list.data){const pack=s.metadata?.dcb_pack;if(!pack||s.mode!=='payment'||s.payment_status!=='paid'||s.livemode!==live)continue;
  const r=await admin.rpc('dcb_ai_pack_grant',{p_user:owner,p_live:live,p_session:s.id,p_pack:pack,p_cents:s.amount_total||0,p_refunded:s.payment_intent?.latest_charge?.refunded===true});if(r.error)throw new BillingError('Billing could not be updated. Please try again.',503);}}

// Premium website templates (Dec 21; not sold: every template comes with Business). Same pattern as AI packs: Checkout in payment mode
// with the price from public.site_templates_premium; every paid checkout with metadata.dcb_template is granted once, a full refund switches it off.
async function syncTemplates({stripe,store,admin,customer,live}:any){if(!customer)return;const owner=await store.customerOwner(customer,live);if(!owner)return;
 let list:any;try{list=await stripe.checkout.sessions.list({customer,status:'complete',limit:100,expand:['data.payment_intent.latest_charge']});}catch{list=await stripe.checkout.sessions.list({customer,status:'complete',limit:100});}
 for(const s of list.data){const t=s.metadata?.dcb_template;if(!t||s.mode!=='payment'||s.payment_status!=='paid'||s.livemode!==live)continue;
  const r=await admin.rpc('dcb_template_grant',{p_user:owner,p_live:live,p_session:s.id,p_template:t,p_cents:s.amount_total||0,p_refunded:s.payment_intent?.latest_charge?.refunded===true});if(r.error)throw new BillingError('Billing could not be updated. Please try again.',503);}}

// Daily: Founding Artists (first 50) move to the regular price after their first year.
async function foundingSweep(admin:any){const {live,stripe,store,rpc}=services(admin);const due=await rpc('dcb_founding_due',{p_live:live});const catalog=await store.catalog(live,true);let moved=0;
 for(const d of due||[]){try{const regular=catalog.find((r:any)=>r.plan_key===d.plan&&r.interval==='month'&&!r.founding);if(!regular)continue;const sub=await stripe.subscriptions.retrieve(d.subscription);const item=sub.items.data[0];
  if(item.price.id!==regular.stripe_price_id)await stripe.subscriptions.update(sub.id,{items:[{id:item.id,price:regular.stripe_price_id,quantity:item.quantity}],proration_behavior:'none'},{idempotencyKey:'dcb-founding-move-'+sub.id});
  await rpc('dcb_founding_moved',{p_user:d.user_id});const customer=typeof sub.customer==='string'?sub.customer:sub.customer.id;await reconcileCustomer({stripe,store,customer,live});moved++;}catch(_e){/* try again tomorrow */}}
 return {moved};}

export async function billingAPI(req:Request){const origin=req.headers.get('origin')||'';
 // Scheduled job (no browser): needs the cron secret.
 if(!origin&&req.method==='POST'&&req.headers.get('x-cron-secret')){try{const {admin}=clients();const given=req.headers.get('x-cron-secret')||'';const ok=given.length>=32&&(await admin.rpc('shop_check_cron_secret',{p_secret:given})).data===true;if(!ok)return reply({error:'no'},401);return reply(await foundingSweep(admin));}catch(error){return reply({error:error instanceof BillingError?error.message:'failed'},503);}}
 if(!origins.has(origin))return reply({error:'Origin not allowed.'},403);if(req.method==='OPTIONS')return reply({},200,origin);if(req.method!=='POST')return reply({error:'Use POST.'},405,origin);
try{const authorization=req.headers.get('authorization')||'';if(!authorization.startsWith('Bearer '))throw new BillingError('Sign in to manage your subscription.',401);const {admin,auth}=clients();const {data:{user},error}=await auth.auth.getUser(authorization.slice(7));if(error||!user||!user.email_confirmed_at)throw new BillingError('Sign in with a confirmed account to manage billing.',401);
const raw=await req.text();if(raw.length>4096)throw new BillingError('Request too large.',413);let input;try{input=JSON.parse(raw);}catch{throw new BillingError('Invalid request.');}const {live,stripe,store,checked,billingCatalog,rpc}=services(admin);
const canTest=async()=>((await checked(await admin.from('studio_access_grants').select('user_id').eq('user_id',user.id).is('expires_at',null).limit(1)))||[]).length>0;
if(!live&&['checkout-plan','checkout','change-plan','gallery-checkout','gallery-set','pack-checkout','printable-checkout','template-checkout'].includes(input.action)&&!(await canTest()))throw new BillingError('Plans open for checkout soon. Nothing was charged.',503);
// One free trial per artist: if sign-up already started their 14 days, a plan only keeps what is left of them.
const trialFor=async()=>{const t=await checked(await admin.from('beta_testers').select('trial_ends').eq('user_id',user.id).not('trial_ends','is',null).order('trial_ends',{ascending:false}).limit(1).maybeSingle());
 if(t?.trial_ends)return {trial:false,days:Math.max(0,Math.ceil((Date.parse(t.trial_ends)-Date.now())/86400000))};
 return {trial:!(await rpc('dcb_trial_used',{p_user:user.id})),days:0};};
const printablePriceId=env(live?'DCB_PRINTABLE_LIVE_PRICE_ID':'DCB_PRINTABLE_TEST_PRICE_ID');
if(input.action==='printable-status'){
 const active=await hasPrintableMembership({stripe,store,user,live,priceId:printablePriceId});
 return reply({active},200,origin);
}
if(input.action==='printable-checkout'){
 const priceId=printablePriceId;
 if(!priceId)throw new BillingError('Printable checkout is awaiting configuration.',503);
 const printableStore={...store,catalog:billingCatalog};
 const result=await createCheckout({
  stripe,store:printableStore,user,priceId,live,origin,planKey:'printable_decor',
  blocksSubscription:(subscription:any)=>subscription.items?.data?.some((item:any)=>item.price?.id===priceId),
  makePayload:(customer:string,price:string,site:string)=>({
   ...checkoutPayload(customer,price,site),
   integration_identifier:'dcb_printables_ryvkqjms',
   success_url:site+'/account.html?printable=success',
   cancel_url:site+'/account.html?printable=canceled'
  })
 });
 return reply(result,200,origin);
}
if(input.action==='printable-download'){
 const priceId=printablePriceId;
 const {filename,data}=await downloadPrintable({stripe,store,storage:admin.storage,user,live,priceId,input});
 const headers=reply({},200,origin).headers;
 headers.set('Content-Type','image/png');
 headers.set('X-Content-Type-Options','nosniff');
 headers.set('Content-Disposition','attachment; filename="'+filename+'"');
 return new Response(data,{headers});
}
const galPid=/^gallery-/.test(String(input.action||''))||!!galleryPrice(live)?await galleryPriceId(stripe,live):'';
const notPrintable=(subscription:any)=>!(printablePriceId&&subscription.items?.data?.length===1&&subscription.items.data[0].price?.id===printablePriceId)&&!galleryOnly(subscription,galPid);
// Extra Gallery Space: status (also brings the add-on row up to date), checkout for the first one, and changing how many.
if(input.action==='gallery-status'){const priceId=galPid;const c=await store.customerFor(user.id,live);const qty=c?await syncGallery({stripe,store,admin,customer:c,live}):0;
 const sec=galleryPrice(live);let amount=null,why=priceId?'':(sec?`the saved ID (${sec.slice(0,5)}…${sec.slice(-4)}) is not in this Stripe account, and no product named Extra Gallery Space was found here`:'no price id set and no product named Extra Gallery Space was found');if(priceId){try{const p=await stripe.prices.retrieve(priceId);if(!p.active)why='price is archived';else if(p.livemode!==live)why='price is in the other Stripe mode';else if(p.type!=='recurring'||p.recurring?.interval!=='month')why='price is not monthly';else amount=p.unit_amount;}catch(e:any){why=e?.code==='resource_missing'?'price not found in this Stripe account':'Stripe could not be reached';}}return reply({ready:!!priceId&&amount!=null,qty,amount,max:GALLERY_MAX,why,mode:live?'live':'test',look:GLOOK},200,origin);}
if(input.action==='gallery-checkout'||input.action==='gallery-set'){const priceId=galPid;if(!priceId)throw new BillingError('Extra Gallery Space is not available yet.',503);
 if(((await rpc('dcb_tier_for',{p_user:user.id}))||0)<3)throw new BillingError('Extra Gallery Space is for the Business plan and up.',403);
 const price=await stripe.prices.retrieve(priceId);if(!price.active||price.livemode!==live||price.type!=='recurring'||price.recurring?.interval!=='month'||price.recurring.usage_type!=='licensed'||!(price.unit_amount>0))throw new BillingError('Extra Gallery Space is not available yet.',503);
 const want=Math.max(input.action==='gallery-set'?0:1,Math.min(GALLERY_MAX,Math.floor(Number(input.qty)||0)||(input.action==='gallery-set'?0:1)));
 let c=await store.customerFor(user.id,live);if(!c){const made=await stripe.customers.create({email:user.email||undefined,metadata:{dcb_user:user.id}},{idempotencyKey:'dcb-customer-'+live+'-'+user.id});c=await store.saveCustomer(user.id,live,made.id);}
 const subs=await stripe.subscriptions.list({customer:c,status:'all',limit:100});const sub=subs.data.find((s:any)=>['active','trialing','past_due'].includes(s.status)&&s.items?.data?.some((it:any)=>it.price?.id===priceId));
 if(sub){const item=sub.items.data.find((it:any)=>it.price?.id===priceId);
  if(want===0){await stripe.subscriptions.update(sub.id,{cancel_at_period_end:true});}
  else{await stripe.subscriptions.update(sub.id,{cancel_at_period_end:false,items:[{id:item.id,quantity:want}],proration_behavior:'create_prorations'});}
  return reply({ok:true,qty:await syncGallery({stripe,store,admin,customer:c,live})},200,origin);}
 if(input.action==='gallery-set')throw new BillingError('Add Extra Gallery Space first.',409);
 const slot=Math.floor(Date.now()/600000);
 const session=await stripe.checkout.sessions.create({mode:'subscription',customer:c,line_items:[{price:priceId,quantity:want,adjustable_quantity:{enabled:true,minimum:1,maximum:GALLERY_MAX}}],
  subscription_data:{metadata:{dcb_addon:'extra_gallery'}},success_url:origin+'/shop.html?gallery=added#website',cancel_url:origin+'/shop.html#website',expires_at:slot*600+4200},
  {idempotencyKey:'dcb-gallery-'+live+'-'+user.id+'-'+want+'-'+slot});
 return reply({url:safeStripeURL(session.url,'checkout')},200,origin);}
// AI packs: what's for sale, what's left, and buying one. Plans only: the free trial picks a plan first.
if(input.action==='packs'||input.action==='pack-checkout'){let c=await store.customerFor(user.id,live);if(input.action==='packs'&&c)await syncPacks({stripe,store,admin,customer:c,live});
 const lim=await rpc('dcb_ai_limits',{p_user:user.id})||{};const can=['plan','free'].includes(lim.kind);const packs=await checked(await admin.from('ai_packs').select('pack,name,cents,toppers,photos,studio').eq('enabled',true).order('sort'));
 if(input.action==='packs')return reply({live,open:live||await canTest(),can,kind:lim.kind||'none',left:lim.extra||null,packs},200,origin);
 if(!can)throw new BillingError('Packs are for paid plans. Pick a plan first.',403);
 const p=packs.find((x:any)=>x.pack===input.pack);if(!p)throw new BillingError('Choose an available pack.');
 if(!c){const made=await stripe.customers.create({email:user.email||undefined,metadata:{dcb_user:user.id}},{idempotencyKey:'dcb-customer-'+live+'-'+user.id});c=await store.saveCustomer(user.id,live,made.id);}
 const what=[p.toppers&&p.toppers+' 3D toppers',p.photos&&p.photos+' photo builds',p.studio&&p.studio+' Studio questions'].filter(Boolean).join(', ');
 const session=await stripe.checkout.sessions.create({mode:'payment',customer:c,line_items:[{quantity:1,price_data:{currency:'usd',unit_amount:p.cents,product_data:{name:p.name,description:what+' with Piper. One-time purchase.'}}}],
  metadata:{dcb_pack:p.pack},payment_intent_data:{description:'Dream Cake Builder '+p.name,metadata:{dcb_pack:p.pack}},success_url:origin+'/account.html?pack=added#aiPacks',cancel_url:origin+'/account.html?pack=canceled#aiPacks',expires_at:Math.floor(Date.now()/1000)+3600});
 return reply({url:safeStripeURL(session.url,'checkout')},200,origin);}
// Premium website templates: what this artist owns (after bringing purchases up to date), and buying one.
if(input.action==='templates'||input.action==='template-checkout'){let c=await store.customerFor(user.id,live);if(c)await syncTemplates({stripe,store,admin,customer:c,live});
 const cat=await checked(await admin.from('site_templates_premium').select('key,name,cents').eq('enabled',true).order('sort'));
 const owned=((await checked(await admin.from('site_template_purchases').select('template').eq('user_id',user.id).eq('refunded',false)))||[]).map((r:any)=>r.template);
 const all=await canTest(),tier=(await rpc('dcb_tier_for',{p_user:user.id}))||0;
 if(input.action==='templates')return reply({live,open:live||all,all,business:tier>=3,owned:[...new Set(owned)],catalog:cat},200,origin);
 if(tier<3)throw new BillingError('Premium templates are for the Business plan.',403);
 const t=cat.find((x:any)=>x.key===input.template);if(!t)throw new BillingError('Choose an available template.');
 if(all||owned.includes(t.key))throw new BillingError('You already have this template.',409);
 if(!c){const made=await stripe.customers.create({email:user.email||undefined,metadata:{dcb_user:user.id}},{idempotencyKey:'dcb-customer-'+live+'-'+user.id});c=await store.saveCustomer(user.id,live,made.id);}
 const slot=Math.floor(Date.now()/600000);
 const session=await stripe.checkout.sessions.create({mode:'payment',customer:c,line_items:[{quantity:1,price_data:{currency:'usd',unit_amount:t.cents,product_data:{name:'Premium Website Template: '+t.name,description:'Yours to use on your Dream Cake Builder website while you are on the Business plan. One-time purchase.'}}}],
  metadata:{dcb_template:t.key},payment_intent_data:{description:'Dream Cake Builder Premium Template '+t.name,metadata:{dcb_template:t.key}},success_url:origin+'/shop.html?template=added#website',cancel_url:origin+'/shop.html#website',expires_at:slot*600+4200},
  {idempotencyKey:'dcb-template-'+live+'-'+user.id+'-'+t.key+'-'+slot});
 return reply({url:safeStripeURL(session.url,'checkout')},200,origin);}
// Until live Stripe is on, only accounts with never-ending access (the owner and the Test Client) can open a test checkout.
// Everyone else sees Opening Soon, so nobody gets a plan with a test card (Dec 17).
// What this person would pay for each plan, whether a founding price applies and whether the free trial is still available.
if(input.action==='plans'){const catalog=(await store.catalog(live,true)).filter((r:any)=>NEW_PLANS.includes(r.plan_key));const list=await stripe.prices.list({active:true,limit:100});const amt=new Map(list.data.map((p:any)=>[p.id,p.unit_amount]));
 const offer=await rpc('dcb_founding_offer',{p_user:user.id});const {trial,days}=await trialFor();
 const plans=catalog.filter((r:any)=>amt.has(r.stripe_price_id)).map((r:any)=>({plan:r.plan_key,interval:r.interval,founding:!!r.founding,amount:amt.get(r.stripe_price_id)}));
 return reply({live,open:live||await canTest(),offer,trial,days,plans},200,origin);}
// New plan: Stripe Checkout (14 days free with no card the first time).
if(input.action==='checkout-plan'){const plan=String(input.plan||''),interval=String(input.interval||'month');const catalog=await store.catalog(live,true);const offer=await rpc('dcb_founding_offer',{p_user:user.id});const {row,founding}=pickPrice(catalog,plan,interval,offer);
 const opts={...(await trialFor()),perLocation:plan==='bakery',locations:clampLoc(input.locations),metadata:{dcb_plan:plan,dcb_founding:founding?String(offer):''}};
 return reply(await createCheckout({stripe,store,user,priceId:row.stripe_price_id,live,origin,planKey:plan,blocksSubscription:notPrintable,makePayload:(c:string,p:string,o:string)=>checkoutPayload(c,p,o,opts)}),200,origin);}
// Legacy: checkout by price id.
if(input.action==='checkout'){if(typeof input.price!=='string'||!/^price_[a-zA-Z0-9_]+$/.test(input.price))throw new BillingError('Choose an available plan.');return reply(await createCheckout({stripe,store,user,priceId:input.price,live,origin,blocksSubscription:notPrintable}),200,origin);}
const customer=await store.customerFor(user.id,live);
// Move up or down a plan (or change locations). New features right away; the new price starts with the next bill.
if(input.action==='change-plan'){if(!customer)throw new BillingError('Start a plan first.',409);const plan=String(input.plan||''),interval=String(input.interval||'month');const catalog=await store.catalog(live,false);
 const subs=await stripe.subscriptions.list({customer,status:'all',limit:100});const sub=selectSubscription(subs.data.filter((s:any)=>['active','trialing','past_due'].includes(s.status)),catalog,live);if(!sub)throw new BillingError('There is no active plan to change. Start a new plan instead.',409);
 const offer=await rpc('dcb_founding_offer',{p_user:user.id});const {row}=pickPrice(catalog.filter((r:any)=>r.enabled),plan,interval,offer);const item=sub.items.data[0];const qty=plan==='bakery'?clampLoc(input.locations??item.quantity):1;
 if(item.price.id===row.stripe_price_id&&item.quantity===qty)return reply({ok:true,unchanged:true},200,origin);
 await stripe.subscriptions.update(sub.id,{items:[{id:item.id,price:row.stripe_price_id,quantity:qty}],proration_behavior:'none',metadata:{dcb_plan:plan}});
 await reconcileCustomer({stripe,store,customer,live});return reply({ok:true},200,origin);}
if(input.action==='portal'){if(!customer)throw new BillingError('There is no billing account to manage yet.',409);const cfg=env('STRIPE_PORTAL_CONFIGURATION');const session=await stripe.billingPortal.sessions.create({customer,...(cfg?{configuration:cfg}:{}),return_url:origin+'/account.html?billing=returned#billingPanel'});return reply({url:safeStripeURL(session.url,'portal')},200,origin);}
if(input.action==='status'){if(customer)await reconcileCustomer({stripe,store,customer,live});const subscription=await checked(await admin.from('billing_access').select('plan_key,status,current_period_end,cancel_at_period_end,has_paid_access').eq('user_id',user.id).eq('livemode',live).maybeSingle());return reply({live,customer:!!customer,subscription},200,origin);}
throw new BillingError('Unknown billing action.');
}catch(error){return reply({error:error instanceof BillingError?error.message:'Billing is temporarily unavailable. Your saved cakes are unchanged.'},error instanceof BillingError?error.status:503,origin);}}
export async function stripeWebhook(req:Request){if(req.method!=='POST')return reply({error:'Use POST.'},405);try{if(Number(req.headers.get('content-length')||0)>1048576)throw new BillingError('Request too large.',413);const {admin}=clients();const {live,stripe,store}=services(admin);const out:any=await processWebhook({request:req,stripe,store,secret:env('STRIPE_WEBHOOK_SECRET'),live,cryptoProvider:Stripe.createSubtleCryptoProvider()});if(out.customer){try{await syncGallery({stripe,store,admin,customer:out.customer,live});}catch(_e){/* the gallery status call fixes it later */}try{await syncPacks({stripe,store,admin,customer:out.customer,live});}catch(_e){/* opening the Account page fixes it later */}try{await syncTemplates({stripe,store,admin,customer:out.customer,live});}catch(_e){/* opening Your Website fixes it later */}}delete out.customer;return reply(out);}catch(error){return reply({error:error instanceof BillingError?error.message:'Webhook processing failed. Retry delivery.'},error instanceof BillingError?error.status:503);}}
