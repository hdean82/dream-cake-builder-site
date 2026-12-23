/* A request is marked done only when its quote is saved, so an artist who gets interrupted never loses it. Phone and computer, made-up data, nothing leaves this computer.
   Start node tools/sim/server.js first, then: node tools/sim/quote-look/request-kept.js */
const {shop}=require('../../guides/shop.js');let bad=0;const ok=(t,v,x)=>{if(!v)bad++;console.log(v?'ok  ':'FAIL',t,v?'':JSON.stringify(x)||'')};
setTimeout(()=>{console.log('TIMEOUT');process.exit(1)},58000).unref();
(async()=>{await Promise.all([[390,844],[1280,900]].map(async([w,h])=>{const n=w<900?'phone ':'computer ',x=await shop({w,h}),{p}=x,E=x.E;p.setDefaultTimeout(6000);
 const calls=[];await p.route(/rest\/v1\/shop_requests\?id=eq/,r=>{calls.push([r.request().url().split('id=eq.')[1],r.request().postDataJSON()]);return r.fulfill({status:204,headers:{'access-control-allow-origin':'*'}})});
 const id='11111111-1111-4111-8111-111111111111',mk=()=>E(`(()=>{RQ.state="ready";RQ.list=[{id:"${id}",name:"Robin Practice",first_name:"Robin",last_name:"Practice",email:"robin@example.com",phone:"(662) 555-0123",event_date:"2030-05-04",servings:20,details:"A made-up cake",answers:[],image_paths:[],status:"new",chat_token:null,created_at:new Date().toISOString()}];const b=document.createElement("button");b.dataset.a="rqQuote";b.dataset.id="${id}";b.id="tstQ";document.querySelector("#main").append(b);})();0`);
 await mk();await p.evaluate(()=>document.querySelector('#tstQ').click());await p.waitForTimeout(300);
 ok(n+'the quote is filled in',await E('draft.customer')==='Robin Practice'&&await E('draft.requestId')===id);ok(n+'not saved, so still a new request',calls.length===0&&await E('RQ.list[0].status')==='new',calls);
 const c=await E('S.orders.length');await p.evaluate(()=>document.querySelector('[data-a=saveOrder]').click());await p.waitForTimeout(600);
 ok(n+'saved',await E('S.orders.length')===c+1);ok(n+'now the request is done, once',calls.length===1&&calls[0][0]===id&&calls[0][1].status==='converted'&&await E('RQ.list[0].status')==='converted',calls);
 await x.b?.close?.()}));console.log(bad?bad+' FAILED':'ALL OK');process.exit(bad?1:0)})().catch(e=>{console.log('STOP',e.message.slice(0,500));process.exit(1)});
