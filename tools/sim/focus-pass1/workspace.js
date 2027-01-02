/* Focus Pass 1 (Jan 2): sample numbers, treats, side menu. Needs tools/sim/server.js running: node tools/sim/focus-pass1/workspace.js OUT 1440 (then 390) */
const OUT=process.argv[2],W=+process.argv[3];const fs=require('fs');fs.mkdirSync(OUT,{recursive:true});
const {shop}=require('../../guides/shop.js');
(async()=>{const x=await shop({w:W,h:W<900?844:900,seed:false});const ck=(n,v)=>console.log((v?'ok   ':'FAIL ')+n);
// samples loaded five days ago, the way a returning baker sees them
await x.E(`S.orders=[];addSamples();S.orders.forEach(o=>{const back=d=>addDays(d,-9);o.date=back(o.date);o.issued=back(o.issued);delete o.smpOff;delete o.smpDate;delete o.smpOn});S.settings.fqHidden=true;S.settings.setupHide=true;save();render();0`);
const hide=()=>x.p.evaluate(()=>document.querySelectorAll('#toast,.toast').forEach(e=>e.style.visibility='hidden'));
const T=()=>x.p.evaluate(()=>document.querySelector('#main').innerText+'\n'+document.querySelector('#side').innerText);
const shot=async n=>{await hide();await x.p.screenshot({path:`${OUT}/${n}-${W}.png`,fullPage:true})};
const over=async n=>ck(n+' no sideways scroll',await x.p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
let t;
await x.go('today');t=await T();ck('today cake out',/One cake goes out today/.test(t)||W<900);ck('today badge',/Sample Data/.test(t)&&/include 4 sample orders/.test(t));ck('today no trim',!/Holiday Trim/i.test(t)&&!await x.p.$('.gar,.festwrap,.trimt'));ck('today money',/\$(78|903)/.test(t));await shot('today');await over('today');
await x.go('orders');t=await T();ck('orders footer 903',/Booked total\s*\$903/.test(t)&&/Still owed\s*\$903/.test(t));ck('orders badge in footer',await x.p.$('.sum .smpb'));
ck('badges one row or stacked neat',await x.p.evaluate(()=>[...document.querySelectorAll('.ow4')].every(e=>{const s=[...e.querySelectorAll('.st')].map(z=>z.getBoundingClientRect());return s.length<2||Math.abs(s[0].top-s[1].top)<2||Math.abs(s[0].left-s[1].left)<2})));await shot('orders');await over('orders');
await x.go('calendar');t=await T();ck('calendar booked',/Booked 3 orders\s*\$903/.test(t));ck('calendar no garland',!await x.p.$('.gar')&&!/Trim/.test(t));await shot('calendar');await over('calendar');
await x.go('kitchen');t=await T();ck('kitchen has cakes',!/Nothing to make right now/.test(t)&&/Jordan Ellis/.test(t)&&/Sample Data/.test(t));await shot('kitchen');await over('kitchen');
console.log('side week:',await x.E(`sideToday().replace(/<[^>]*>/g,' ')`));
await x.go('money');t=await T();ck('books stay real',/only show real money/.test(t)&&!/\$903/.test(t));await shot('money');
// nav
await x.E('S.settings.simpleMenu=true;PLAN.tier=3;render();0');
const nav=()=>x.p.evaluate(()=>[...document.querySelectorAll('#nav .on')].map(b=>b.textContent.trim()));
await x.p.evaluate(()=>document.querySelector('#nav [data-a=toolCust][data-v=suppliers]').click());await x.p.waitForTimeout(300);console.log('suppliers highlight',await nav());ck('only Suppliers lit',(await nav()).join()==='Suppliers');
await x.p.evaluate(()=>document.querySelector('#nav [data-r=customers]').click());await x.p.waitForTimeout(300);ck('only Customers lit',(await nav()).join()==='Customers');ck('customers page shown',/Customers/.test(await x.p.evaluate(()=>document.querySelector('#main h1').textContent)));
ck('no Storefront in menu',!await x.p.evaluate(()=>/Storefront/.test(document.querySelector('#nav').textContent)));ck('saved menu no storefront',!await x.p.evaluate(()=>/Storefront/.test(localStorage.getItem('dcb-nav')||'')));
const so=()=>x.p.evaluate(()=>getComputedStyle(document.querySelector('#nav [data-signout]')).display!=='none');ck('sign out shows signed in',await so());
await x.p.evaluate(()=>{window.__k=localStorage.getItem('sb-gcorvodfcxhumesttwvj-auth-token');localStorage.removeItem('sb-gcorvodfcxhumesttwvj-auth-token')});await x.E('render();0');ck('sign out hidden signed out',!await so());await x.p.evaluate(()=>localStorage.setItem('sb-gcorvodfcxhumesttwvj-auth-token',window.__k));
// treats
await x.E('openNew();0');await x.p.waitForTimeout(300);
for(const n of ['Cupcakes','Cookies','Cake Pops','Cakes']){const has=await x.E(`(()=>{const t=S.types.find(t=>t.name.toLowerCase()===${JSON.stringify(n.toLowerCase())});if(!t)return 'missing:'+S.types.map(t=>t.name).join();M=null;openItem?0:0;return t.id})()`);if(/^missing/.test(has)){console.log(n,has);continue}
 await x.E(`draft.items=[];M={i:null,item:newItem(ptype(${JSON.stringify(has)})),tier:0};renderItem();0`);await x.p.waitForTimeout(200);if(n!=='Cakes'){await x.p.evaluate(()=>document.querySelector('[data-a=itemUnit][data-v=dozen]').click());await x.p.waitForTimeout(200)}
 const d=await x.p.evaluate(()=>{const f=document.querySelector('#dialog .dfoot'),b=[...f.querySelectorAll('.btn')].map(x=>{const r=x.getBoundingClientRect();return[x.textContent.trim(),Math.round(r.top),Math.round(r.height),Math.round(r.left),x.scrollWidth<=x.clientWidth+1]});return{t:document.querySelector('#dialog').innerText,b}});
 const bad=/Writing on the Cake|your cake sizes/.test(d.t);ck(n+' wording',n==='Cakes'?/Writing on the Cake/.test(d.t)&&/Finish Setting Up/.test(d.t):!bad&&/Box \/ Flavor Notes/.test(d.t));if(n!=='Cakes')ck(n+' dozen line',d.t.includes('1 × dozen '+n.toLowerCase()));console.log(n,JSON.stringify(d.b));if(W>900)ck(n+' footer one row',new Set(d.b.map(z=>z[1])).size===1&&d.b.every(z=>z[4]));
 await hide();await x.p.screenshot({path:`${OUT}/add-${n.replace(' ','')}-${W}.png`})}
await x.E('closeM();0');
// invoice preview
await x.E(`draft=clone(S.orders.find(o=>o.customer==="Maya Thompson"));go("new-order");0`);await x.p.waitForTimeout(500);await shot('order');
const pv=await x.p.evaluate(()=>[...document.querySelectorAll('button')].filter(b=>/preview/i.test(b.textContent)&&b.offsetParent).map(b=>b.textContent.trim()+'|'+b.dataset.a));console.log('preview buttons',pv);
// clear
await x.E('DIRTY=false;go("orders");0');await x.p.waitForTimeout(400);const cl=await x.p.$('[data-a=smpClear]');if(cl){await cl.click();await x.p.waitForTimeout(400)}ck('clear removes samples',await x.E('S.orders.length')===0);await x.E('S.settings._x=1;0');ck('note gone',!await x.p.$('.smpnote'));
console.log('errors',x.errs);await x.b.close()})().catch(e=>{console.error(e);process.exit(1)})
