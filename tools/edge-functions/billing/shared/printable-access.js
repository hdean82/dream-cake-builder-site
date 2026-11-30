import {BillingError} from './billing-core.js';

import {printableTeddyId,teddyPngFilename} from './printable-catalog.js';

export async function hasPrintableMembership({stripe,store,user,live,priceId,now=Date.now}){
 if(user.app_metadata?.printable_decor_owner_access===true)return true;
 if(!priceId)throw new BillingError('Printable downloads are awaiting configuration.',503);
 const customer=await store.customerFor(user.id,live);
 if(!customer)return false;
 let startingAfter;
 while(true){
  const page=await stripe.subscriptions.list({
   customer,status:'active',limit:100,...(startingAfter?{starting_after:startingAfter}:{})
  });
  const eligible=page.data.some(subscription=>
   subscription.customer===customer&&subscription.livemode===live&&subscription.status==='active'&&
   subscription.items?.data?.some(item=>item.price?.id===priceId&&item.price.currency==='usd'&&
    item.price.unit_amount===2000&&item.price.recurring?.interval==='month'&&
    item.price.recurring.interval_count===1&&item.current_period_end*1000>now())
  );
  if(eligible)return true;
  if(!page.has_more)return false;
  const next=page.data.at(-1)?.id;
  if(!next||next===startingAfter)throw new BillingError('Membership verification is unavailable.',503);
  startingAfter=next;
 }
}

export async function downloadPrintable({storage,input,...membership}){
 if(typeof input.design!=='string'||typeof input.width!=='number')throw new BillingError('Choose a printable and print width.');
 const filename=input.design===printableTeddyId&&teddyPngFilename(input.width);
 if(!filename)throw new BillingError('That printable size is unavailable.',404);
 if(!await hasPrintableMembership(membership))throw new BillingError('An active Printable Decor membership is required.',403);
 const {data,error}=await storage.from('dcb-printables').download(filename);
 if(error||!data)throw new BillingError('This printable file is temporarily unavailable.',503);
 return {filename,data};
}
