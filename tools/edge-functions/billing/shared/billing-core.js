// Runtime-independent billing rules. All ownership comes from verified auth/database records.
export class BillingError extends Error { constructor(message,status=400){super(message);this.status=status;} }
export const BILLING_EVENTS=new Set(['checkout.session.completed','checkout.session.async_payment_succeeded','customer.subscription.created','customer.subscription.updated','customer.subscription.deleted','customer.subscription.paused','customer.subscription.resumed','customer.subscription.trial_will_end','invoice.paid','invoice.payment_failed','invoice.payment_action_required','charge.refunded']);
// Plans: Studio, Studio + Orders, Business, Bakery (per location). The old ones stay readable for history.
export const PLAN_KEYS=['studio','orders','business','bakery','playground_plus','decorator_pro','printable_decor'];
export const MAX_LOCATIONS=20;
export function enabledMode(env){const mode=env('DCB_BILLING_MODE');if(!['test','live'].includes(mode))throw new BillingError('Subscriptions Are Not Open Yet. The free cake sampler remains available.',503);const key=env('STRIPE_API_KEY')||'';if(!key.startsWith(mode==='live'?'rk_live_':'rk_test_'))throw new BillingError('Billing is awaiting secure configuration.',503);if(mode==='live'&&env('DCB_LIVE_BILLING_ENABLED')!=='true')throw new BillingError('Live subscriptions are not enabled.',503);return mode==='live';}
export function checkoutPrice(price,live,plan='decorator_pro'){if(!PLAN_KEYS.includes(plan))throw new BillingError('This subscription option is unavailable.',409);if(!price||!price.active||price.livemode!==live||price.type!=='recurring'||!['month','year'].includes(price.recurring?.interval)||price.recurring.interval_count!==1||!Number.isInteger(price.unit_amount)||price.unit_amount<=0||price.billing_scheme!=='per_unit'||price.recurring.usage_type!=='licensed')throw new BillingError('This subscription option is unavailable.',409);if(plan==='printable_decor'&&(price.unit_amount!==2000||price.currency!=='usd'||price.recurring.interval!=='month'))throw new BillingError('The printable membership price is unavailable.',409);return {id:price.id,amount:price.unit_amount,currency:price.currency,interval:price.recurring.interval,plan};}
export function selectSubscription(subscriptions,prices,live){const rank={active:8,trialing:7,past_due:6,unpaid:5,paused:4,incomplete:3,canceled:2,incomplete_expired:1};const allowed=new Set(prices.map(p=>p.stripe_price_id));return subscriptions.filter(s=>s.livemode===live&&s.items?.data?.length===1&&s.items.data[0].quantity>=1&&s.items.data[0].quantity<=MAX_LOCATIONS&&allowed.has(s.items.data[0].price.id)).sort((a,b)=>(rank[b.status]||0)-(rank[a.status]||0)||b.created-a.created||b.id.localeCompare(a.id))[0]||null;}
export function subscriptionSnapshot(s){if(!s)return null;const item=s.items.data[0],expiry=item.current_period_end??s.current_period_end;return {stripe_subscription_id:s.id,stripe_price_id:item.price.id,status:s.status,quantity:item.quantity||1,trial_end:Number.isFinite(s.trial_end)&&s.trial_end>0?new Date(s.trial_end*1000).toISOString():null,current_period_end:Number.isFinite(expiry)?new Date(expiry*1000).toISOString():null,cancel_at_period_end:!!s.cancel_at_period_end||(Number.isFinite(s.cancel_at)&&s.cancel_at>0)};}
export function billingAccess(s,live,now=Date.now()){return !!(live&&s&&['active','trialing'].includes(s.status)&&Date.parse(s.current_period_end)>now);}
export function eventCustomer(event){const o=event.data?.object;if(!BILLING_EVENTS.has(event.type))return null;return typeof o?.customer==='string'?o.customer:o?.customer?.id||null;}
// opts: { trial: true } adds a 14-day free trial that needs no card; { locations } for Bakery (customers can change it at checkout).
export function checkoutPayload(customer,price,origin,opts={}){
 const qty=Math.max(1,Math.min(MAX_LOCATIONS,Math.floor(+opts.locations||1)));
 const line=opts.perLocation?{price,quantity:qty,adjustable_quantity:{enabled:true,minimum:1,maximum:MAX_LOCATIONS}}:{price,quantity:1};
 const sub={billing_mode:{type:'flexible'}};
 const p={mode:'subscription',customer,line_items:[line],subscription_data:sub,success_url:origin+'/account.html?billing=success#billingPanel',cancel_url:origin+'/pricing.html?billing=canceled',integration_identifier:'dcb_artist_checkout_kvprwqaz',allow_promotion_codes:true};
 if(opts.trial){sub.trial_period_days=14;sub.trial_settings={end_behavior:{missing_payment_method:'cancel'}};p.payment_method_collection='if_required';}
 // { days } = what is left of the 14 days free they already started: the card is saved now and the first payment comes after them.
 else if(opts.days>0){sub.trial_period_days=Math.min(14,Math.ceil(opts.days));}
 if(opts.metadata){sub.metadata=opts.metadata;}
 return p;
}
export function safeStripeURL(value,kind){let u;try{u=new URL(value);}catch{throw new BillingError('Stripe did not return a secure billing link.',502);}if(u.protocol!=='https:'||u.username||u.password||u.port||u.hostname!==(kind==='checkout'?'checkout.stripe.com':'billing.stripe.com'))throw new BillingError('Stripe did not return a secure billing link.',502);return u.href;}
export async function reconcileCustomer({stripe,store,customer,live,event=null,now=()=>new Date().toISOString()}){const owner=await store.customerOwner(customer,live);if(!owner)return {outcome:'unmapped'};const observed=now();const catalog=await store.catalog(live,false);const list=await stripe.subscriptions.list({customer,status:'all',limit:100});if(list.has_more)throw new BillingError('Subscription history needs review.',503);const snapshot=subscriptionSnapshot(selectSubscription(list.data,catalog,live));return store.applySnapshot({customer,live,observed,snapshot,event});}
export async function createCheckout({stripe,store,user,priceId,live,origin,now=Date.now,planKey,blocksSubscription=()=>true,makePayload=checkoutPayload}){const catalog=await store.catalog(live,true);const row=catalog.find(p=>p.stripe_price_id===priceId&&(!planKey||p.plan_key===planKey));if(!row)throw new BillingError('Choose an available subscription option.');checkoutPrice(await stripe.prices.retrieve(priceId),live,row.plan_key);let customer=await store.customerFor(user.id,live);if(!customer){const made=await stripe.customers.create({email:user.email||undefined,metadata:{dcb_user:user.id}},{idempotencyKey:'dcb-customer-'+live+'-'+user.id});customer=await store.saveCustomer(user.id,live,made.id);}
const subscriptions=await stripe.subscriptions.list({customer,status:'all',limit:100});if(subscriptions.has_more)throw new BillingError('Contact support to review billing.',409);if(subscriptions.data.some(s=>blocksSubscription(s)&&!['canceled','incomplete_expired'].includes(s.status)))throw new BillingError('You already have a plan. Use Change Plan or Manage Billing on your account page.',409);
const lease=await store.claimCheckout(user.id,live,priceId);if(lease.price!==priceId)throw new BillingError('Another plan checkout is already open. Resume it or wait for it to expire before changing plans.',409);if(lease.session){const old=await stripe.checkout.sessions.retrieve(lease.session);if(old.status==='open'&&old.expires_at*1000>now())return {url:safeStripeURL(old.url,'checkout')};if(old.status==='complete')throw new BillingError('Checkout is complete. Refresh your subscription status.',409);await store.releaseCheckout(user.id,live,lease.token);return createCheckout({stripe,store,user,priceId,live,origin,now,planKey,blocksSubscription,makePayload});}
if(new Date(lease.created_at).getTime()+3600000<now()+1800000)throw new BillingError('The previous checkout is still being recovered. Please try again after it expires.',409);
const session=await stripe.checkout.sessions.create({...makePayload(customer,priceId,origin),expires_at:Math.floor(new Date(lease.created_at).getTime()/1000)+3600},{idempotencyKey:'dcb-checkout-'+lease.token});await store.finishCheckout(user.id,live,lease.token,session.id);return {url:safeStripeURL(session.url,'checkout')};}
export async function processWebhook({request,stripe,store,secret,live,cryptoProvider}){if(!secret)throw new BillingError('Webhook configuration pending.',503);const signature=request.headers.get('stripe-signature');if(!signature)throw new BillingError('Missing signature.',400);const raw=new Uint8Array(await request.arrayBuffer());let event;try{event=await stripe.webhooks.constructEventAsync(raw,signature,secret.trim(),undefined,cryptoProvider);}catch(error){console.warn('Stripe webhook verification failed:', webhookVerificationFailure(error), await webhookPayloadDiagnostic(raw, signature));throw new BillingError('Invalid signature.',400);}if(event.livemode!==live)throw new BillingError('Wrong billing environment.',400);const customer=eventCustomer(event);if(!customer)return {received:true,outcome:'ignored'};const result=await reconcileCustomer({stripe,store,customer,live,event:{id:event.id,type:event.type}});return {received:true,customer,...result};}

function webhookVerificationFailure(error) {
  const message = error instanceof Error ? error.message : '';
  if (message.includes('The signing secret you provided')) return 'signing_secret_mismatch';
  if (message.includes('request body you passed to this function differs')) return 'payload_changed';
  if (message.includes('Timestamp outside')) return 'timestamp_outside_tolerance';
  if (message.includes('No signatures found matching')) return 'signature_mismatch';
  if (message.includes('No signatures found with expected scheme')) return 'missing_v1_signature';
  if (message.includes('Unable to extract timestamp')) return 'malformed_signature_header';
  if (message.includes('thin event')) return 'unexpected_thin_event';
  return 'other_verification_error';
}

async function webhookPayloadDiagnostic(raw, signature) {
  const expected = /(?:^|,\s*)payload=([a-f0-9]{8})(?:,|$)/i.exec(signature)?.[1];
  if (!expected) return 'stripe_payload_digest_absent';
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', raw));
  const suffix = Array.from(digest.slice(-4), byte => byte.toString(16).padStart(2, '0')).join('');
  return suffix === expected.toLowerCase() ? 'stripe_payload_digest_matches' : 'stripe_payload_digest_differs';
}
