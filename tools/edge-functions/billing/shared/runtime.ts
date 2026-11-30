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

const NEW_PLANS=['studio','orders','business','bakery'];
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
const notPrintable=(subscription:any)=>!(printablePriceId&&subscription.items?.data?.length===1&&subscription.items.data[0].price?.id===printablePriceId);
// What this person would pay for each plan, whether a founding price applies and whether the free trial is still available.
if(input.action==='plans'){const catalog=(await store.catalog(live,true)).filter((r:any)=>NEW_PLANS.includes(r.plan_key));const list=await stripe.prices.list({active:true,limit:100});const amt=new Map(list.data.map((p:any)=>[p.id,p.unit_amount]));
 const offer=await rpc('dcb_founding_offer',{p_user:user.id});const trial=!(await rpc('dcb_trial_used',{p_user:user.id}));
 const plans=catalog.filter((r:any)=>amt.has(r.stripe_price_id)).map((r:any)=>({plan:r.plan_key,interval:r.interval,founding:!!r.founding,amount:amt.get(r.stripe_price_id)}));
 return reply({live,offer,trial,plans},200,origin);}
// New plan: Stripe Checkout (14 days free with no card the first time).
if(input.action==='checkout-plan'){const plan=String(input.plan||''),interval=String(input.interval||'month');const catalog=await store.catalog(live,true);const offer=await rpc('dcb_founding_offer',{p_user:user.id});const {row,founding}=pickPrice(catalog,plan,interval,offer);
 const trial=!(await rpc('dcb_trial_used',{p_user:user.id}));const opts={trial,perLocation:plan==='bakery',locations:clampLoc(input.locations),metadata:{dcb_plan:plan,dcb_founding:founding?String(offer):''}};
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
export async function stripeWebhook(req:Request){if(req.method!=='POST')return reply({error:'Use POST.'},405);try{if(Number(req.headers.get('content-length')||0)>1048576)throw new BillingError('Request too large.',413);const {admin}=clients();const {live,stripe,store}=services(admin);return reply(await processWebhook({request:req,stripe,store,secret:env('STRIPE_WEBHOOK_SECRET'),live,cryptoProvider:Stripe.createSubtleCryptoProvider()}));}catch(error){return reply({error:error instanceof BillingError?error.message:'Webhook processing failed. Retry delivery.'},error instanceof BillingError?error.status:503);}}
