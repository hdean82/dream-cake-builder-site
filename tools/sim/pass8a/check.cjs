// Pass 8A: the Bakery Books sum and its plain lines, Ready ticks the steps on Production, the Order Form words.
// node tools/sim/server.js, then: NODE_PATH=$(npm root -g) node tools/sim/pass8a/check.cjs OUT   (made-up orders, sends nothing)
const{shop}=require('../../guides/shop.js'),{chromium}=require('playwright'),O=(process.argv[2]||'/tmp/pass8a')+'/';require('fs').mkdirSync(O,{recursive:true});let bad=0;const ok=(n,c,x)=>{if(!c)bad++;console.log((c?'ok   ':'BAD  ')+n+(c?'':' :: '+JSON.stringify(x)))};
const num=t=>+String(t).replace(/−/g,'-').replace(/[^\d.-]/g,'');
(async()=>{for(const w of[375,1280]){const{p,E,go,errs}=await shop({w}),T=s=>p.evaluate(s=>[...document.querySelectorAll(s)].map(e=>e.textContent.trim()),s),shot=n=>p.screenshot({path:O+n+'-'+w+'.png',fullPage:true}),wide=()=>p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth);
 await E('S.settings.mileRate=0.7;const td=todayISO();S.orders.forEach(o=>(o.payments||[]).forEach(x=>x.date=td));S.taxes=S.taxes||[];S.taxes.push({id:"tt",name:"Test",rate:7});S.orders[0].items[0].tax="tt";delete S.orders[0].items[0].taxRate;S.expenses.push({id:"e1",date:td,amount:84.37,category:"Ingredients"});S.trips.push({id:"t1",date:td,miles:24.8,purpose:"Delivery"});persist();render();0');
 await go('money');const m=await E('(()=>{const m=moneyFor(monthKey(monCur));return JSON.stringify([m.income,m.taxIn,m.expenses,m.mileCost,m.profit])})()'),v=JSON.parse(m);
 ok(w+' there is tax, mileage and spending to add up',v.every(x=>x>0),v);const sum=(await T('.bksum'))[0]||'',L=(sum.match(/−?\$[\d,.]+/g)||[]).slice(0,5).map(x=>+x.replace(/[^\d.]/g,''));
 ok(w+' the sum shown adds up to Profit',Math.abs(L[0]-L[1]-L[2]-L[3]-L[4])<0.011&&Math.abs(L[4]-v[4])<0.006,[sum,v]);ok(w+' words on Profit and Still Owed',/only/.test(sum)&&/all time/.test(sum),sum);
 if(w<900){const t=await T('.fig button');ok(w+' Mileage tile is dollars',t.some(x=>/^Mileage\$17\.36/.test(x)),t)}ok(w+' one sum only',(await T('.bksum')).length===1);ok(w+' no sideways scroll',await wide());await shot('books');
 // no sales tax: the four tiles alone add up
 await E('S.orders[0].items[0].tax="none";S.orders[0].items[0].taxRate=0;render();0');if(w<900){const t=(await T('.fig button b')).map(num);ok(w+' tiles add up without tax',Math.abs(t[0]-t[1]-t[2]-t[3])<0.011,t)}ok(w+' no sales tax words when there is none',!/sales tax/.test((await T('.bksum'))[0]));
 // big numbers with cents still fit on a small phone
 if(w<900){await E('S.expenses.push({id:"e2",date:todayISO(),amount:12345.67,category:"Ingredients"});S.otherIncome=[{id:"i2",date:todayISO(),amount:23456.78,category:"Classes"}];render();0');for(const n of[320,375]){await p.setViewportSize({width:n,height:800});await p.waitForTimeout(200);ok(n+' big numbers fit',await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&[...document.querySelectorAll('.fig button')].every((b,i,L)=>b.querySelector('b').scrollWidth<=b.clientWidth+1&&b.getBoundingClientRect().right<=innerWidth)),await p.evaluate(()=>[...document.querySelectorAll('.fig button')].map(b=>[b.querySelector('b').scrollWidth,b.clientWidth,b.getBoundingClientRect().right])));await shot('big'+n)}await p.setViewportSize({width:375,height:844})}
 await E('monTab="reports";render();0');await p.waitForTimeout(300);const r=(await T('#main')).join(' ');ok(w+' Reports words',/on its event date, paid or not/.test(r)&&/All time: every booked order/.test(r));ok(w+' Reports no sideways scroll',await wide());await shot('reports');await E('monTab="overview";0');
 // Ready
 await E('{const o=S.orders[1];o.status="Baking";o.date=todayISO();o.issued=addDays(todayISO(),-30);o.tasks={};o.tasks[S.prepSteps[0].id]=true;delete o.autoSteps}prodWk=null;persist();0');await go('production');
 const row=()=>p.evaluate(()=>{const r=[...document.querySelectorAll('tr.pordr')].find(x=>/Jordan/.test(x.textContent));return{late:r.querySelectorAll('.late').length,on:r.querySelectorAll('input:checked').length,all:r.querySelectorAll('.pstep').length}});
 let x=await row();ok(w+' late before Ready',x.late>0&&x.on===1,x);await go('kitchen');await p.evaluate(()=>{document.querySelectorAll('details.pbcard').forEach(d=>d.open=true);[...document.querySelectorAll('.pbcard')].find(c=>/Jordan/.test(c.textContent)).querySelector('[data-v=Ready]').click()});await p.waitForTimeout(300);
 ok(w+' order is Ready',await E('S.orders[1].status')==='Ready');await go('production');x=await row();ok(w+' Ready: every step done, none late',x.late===0&&x.all>0&&x.on===x.all,x);await shot('production');
 ok(w+' job sheet agrees',await E('jobDone(S.orders[1])===jobSteps().length'));
 // one step unticked by hand stays unticked and is never late
 await p.evaluate(()=>[...document.querySelectorAll('tr.pordr')].find(x=>/Jordan/.test(x.textContent)).querySelector('.pstep input').click());await go('production');x=await row();ok(w+' a hand untick stays, not late',x.on===x.all-1&&x.late===0,x);
 // saved in the order page, and back again
 await E('{const o=S.orders[1];o.tasks={};o.tasks[S.prepSteps[0].id]=true;delete o.autoSteps;o.status="Baking"}persist();editOrder&&0;0').catch(()=>{});
 await E('S.orders[1].status="Ready";persist();S.orders[1].status="Baking";persist();0');ok(w+' moved back: only her own tick stays',await E('Object.values(S.orders[1].tasks).filter(Boolean).length')===1,await E('JSON.stringify(S.orders[1].tasks)'));
 // Order Form words
 await go('reqform');const f=(await T('#main')).join(' ');ok(w+' Order Form name words',/stacked on phones/.test(f)&&!/Two boxes, side by side/.test(f));
 ok(w+' Soy-Free from a request becomes the Soy allergy note',await E('allergyWords(["Soy-Free"]).join()')==='Soy',await E('allergyWords(["Soy-Free"]).join()'));
 ok(w+' no errors',!errs.length,errs);await p.context().browser().close()}
 const b=await chromium.launch();for(const w of[375,1280]){const p=await b.newPage({viewport:{width:w,height:850}});for(const n of['index','pricing','coming-soon','looks']){await p.goto('http://localhost:8765/'+n+'.html',{waitUntil:'load'}).catch(()=>{});await p.waitForTimeout(900);const t=await p.evaluate(()=>document.body.textContent);
  if(n==='index')ok(w+' home price',/\$1,250/.test(t)&&/\$968/.test(t)&&!/\$640/.test(t));if(n==='pricing')ok(w+' badge',/Best Place to Start/.test(t)&&!/Most Popular/.test(t));if(n==='coming-soon')ok(w+' coming soon words',/coming soon too/.test(t)&&!/Open The Studio/.test(t));
  ok(w+' '+n+' no sideways scroll',await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await p.screenshot({path:O+n+'-'+w+'.png',fullPage:true})}await p.close()}await b.close();
 console.log(bad?bad+' BAD':'ALL OK');process.exit(bad?1:0)})().catch(e=>{console.log('FAIL',e.stack);process.exit(1)});
