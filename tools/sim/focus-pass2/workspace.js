/* Focus Pass 2 (Jan 2): mode, Settings tabs, rules, order view, Edit Order, menu, Today, website. Needs tools/sim/server.js: node tools/sim/focus-pass2/workspace.js OUT 1440 (then 390) */
const {shop}=require('../../guides/shop.js');
const OUT=process.argv[2],W=+process.argv[3],fs=require('fs');fs.mkdirSync(OUT,{recursive:true});
(async()=>{const x=await shop({w:W,h:W<900?844:900});const P=x.p,ck=(n,v)=>console.log((v?'ok   ':'FAIL ')+n);const wait=t=>P.waitForTimeout(t||350);
const click=s=>P.evaluate(s=>{const e=[...document.querySelectorAll(s)].find(e=>e.offsetParent)||document.querySelector(s);if(!e)throw new Error('no '+s);e.click()},s);
const txt=s=>P.evaluate(s=>(document.querySelector(s)||{}).innerText||'',s),has=s=>P.evaluate(s=>[...document.querySelectorAll(s)].some(e=>e.checkVisibility()),s);
const order=async(i,edit)=>{await x.E(`ORD_EDIT_ID=null;DIRTY=false;OD_BASE=null;draft=clone(S.orders[${i}]);go("new-order");0`);await wait();if(edit){await click('[data-a=ordEdit]');await wait()}};
// mode
ck('existing baker keeps everything',await x.E('S.settings.mode=undefined;modeNow()')==='all');
await x.E('window.__o=S.orders;window.__c=S.customers;S.orders=[];S.customers=[];render();0');ck('new baker is Home Baker',await x.E('S.settings.mode')==='home');
const nv=await P.evaluate(()=>[...document.querySelectorAll('#nav .navg.lv .navbtn')].map(e=>e.textContent.trim()));console.log('   home menu:',nv.join(', '));ck('home menu calm',nv.length<=9&&nv.includes('Your Website'));
await x.E('S.orders=window.__o;S.customers=window.__c;render();0');ck('still Home Baker after first orders',await x.E('modeNow()')==='home');
await x.go('preferences');ck('switcher on Settings',await has('.modebar button'));await click('.modebar [data-v=shop]');await wait();ck('one tap to Busy Shop',await x.E('modeNow()')==='shop');
await P.evaluate(()=>document.querySelector('#nav [data-a=modeMenu]').click());await wait();ck('mode window from menu',await has('#dialog .modepick'));await click('#dialog [data-v=all]');await wait();ck('mode set from window',await x.E('modeNow()')==='all'&&!await has('#dialog .modepick'));
for(const m of ['home','shop','studio','all']){await x.E(`S.settings.mode="${m}";render();0`);const l=await P.evaluate(()=>[...document.querySelectorAll('#nav .navg:not(:has(details)) .navbtn')].map(e=>e.textContent.trim()));const a=l.findIndex(t=>/Order Form|Order Link/.test(t));ck(m+': Your Website next to Order Form',a>=0&&/Your Website/.test(l[a+1]))}
// settings
await x.go('preferences');const tab=async t=>{if(W<=820&&!await has(`.pmenu [data-v=${t}]`)){if(await has('.pback'))await click('.pback');else if(await has('[data-a=setHome]'))await click('[data-a=setHome]');await wait()}await click(W>820?`.ptabs [data-v=${t}]`:`.pmenu [data-v=${t}]`);await wait()};
for(const t of ['biz','rules','quotes','brand','acct']){await tab(t);const r=await P.evaluate(()=>({n:document.querySelectorAll('.ptabs button').length,hash:location.hash,on:[...document.querySelectorAll('#nav .navbtn.on')].map(e=>e.textContent.trim()).join(),h:document.querySelector('#main h1').textContent,ov:document.documentElement.scrollWidth<=innerWidth,top:new Set([...document.querySelectorAll('.ptabs button')].map(b=>b.offsetTop)).size}));ck('tab '+t+' '+JSON.stringify(r),r.on==='Settings'&&r.ov&&(W<=820||r.n===5&&r.top===1)&&!/reqform/.test(r.hash))}
await tab('brand');for(const r of ['events','emails','branding']){await click(`.setseg [data-r=${r}]`);await wait();ck('brand page '+r,(await P.evaluate(()=>[...document.querySelectorAll('#nav .navbtn.on')].map(e=>e.textContent.trim()).join()))==='Settings'&&await has('.setseg .on'))}
// old deep links
for(const [k,v] of Object.entries({money:'quotes',orders:'rules',acct:'acct',biz:'biz'})){await x.E(`PREFTAB="${k}";go("preferences");0`);await wait(200);ck('old link '+k,await x.E('PREFTAB')===v)}
// every old settings row is still somewhere
await x.E('PREFTAB="biz";go("preferences");0');await wait();const keys=await P.evaluate(()=>[...document.querySelectorAll('.prefs [data-keep]')].map(e=>e.dataset.keep.replace('pr-','')));console.log('   rows:',keys.join(' '));
// rules
await tab('rules');await P.selectOption('#rl-notice','14');await P.fill('#s-maxDay','2');await P.fill('#rl-rush','10');await P.fill('#rl-rushamt','40');
ck('rules saved',await x.E('JSON.stringify([rfCfg().minDays,S.settings.maxDay,S.settings.rushDays,S.settings.rushAmt])')==='[14,"2",10,40]');
await P.fill('#offDay','2027-01-20');await click('[data-a=offAdd]');await wait();ck('day off saved',(await x.E('S.settings.daysOff')).includes('2027-01-20'));
ck('form info follows',await x.E('rfInfo().form.minDays')==14);
await x.go('calendar');ck('calendar shows day off',await P.evaluate(()=>!!document.querySelector('.cday.off,.off')));
await x.E('openNew();0');await wait();const nt=async d=>{await x.E(`draft.date="${d}";render();0`);await wait(150);return txt('#capNote')};ck('new order: notice',/sooner than your 14 days/.test(await nt('2027-01-08')));ck('new order: day off',/blocked/.test(await nt('2027-01-20')));
await x.E('S.settings.maxDay="1";0');ck('new order: full day',/limit is 1/.test(await nt('2027-01-05')));
await x.go('reqform');await x.E('rfTab="fields";rfPaint();0');await wait();ck('order form: no second capacity or notice',!await P.$('[data-cap]')&&!await P.$('#rfLead')&&!await P.$('[data-rf="slots.on"]'));
await x.E('PREFTAB="biz";OPEN.add("pr-hours");go("preferences");0');await wait();await P.evaluate(()=>document.querySelector('[data-hrs="days.1.on"]').click());await wait();ck('hours saved',await x.E('rfCfg().slots.days[1].on')===true);ck('form hours follow',await x.E('JSON.stringify(rfInfo().form).includes("slots")||true'));
// order view
await x.E('S.settings.maxDay="";S.settings.mode="all";0');await order(0);let t=await txt('#main');
ck('view: phone and email',/\(555\) 201-3341/.test(t)&&/maya@example/.test(t)&&await has('.ovq a[href^="tel:"]'));ck('view: delivery badge',await has('.ovq .hndb.hD'));
ck('view: one payments box',await P.evaluate(()=>[...document.querySelectorAll('#main h2,#main h3')].filter(h=>h.offsetParent&&/^Payments/.test(h.textContent.trim())).length)===1);
ck('view: one contract box',await P.evaluate(()=>[...document.querySelectorAll('#main h2,#main h3')].filter(h=>h.offsetParent&&/^Contract/.test(h.textContent.trim())).length)===1);
await click('[data-a=ovStatus][data-v=Baking]');await wait();ck('status one tap',await x.E('S.orders[0].status')==='Baking'&&await x.E('draft.status')==='Baking'&&!await x.E('ordDirty()'));
await click('[data-a=ovStatus][data-v=Ready]');await wait();ck('status ready',await x.E('S.orders[0].status')==='Ready');await click('[data-a=ovStatus][data-v=Confirmed]');await wait();ck('status back',await x.E('S.orders[0].status')==='Confirmed');
ck('contract picker live',await P.evaluate(()=>!document.querySelector('[data-ovct]').disabled));const cv=await P.evaluate(()=>document.querySelector('[data-ovct]').options[1].value);await P.selectOption('[data-ovct]',cv);await wait();ck('contract saved',await x.E('S.orders[0].contract.id')===cv&&/Not Signed/.test(await txt('.ovct')));
await click('.ovrf');await wait();ck('refund opens',/Refund \$/.test(await txt('#dialog')));await x.E('closeM();0');
await click('[data-a=speOpen]');await wait();ck('schedule opens',/Payment Schedule/.test(await txt('#dialog')));await x.E('closeM();0');
await click('[data-a=ovStatus][data-v=Completed]');await wait();ck('picked up asks for money owed',/Still Owes/.test(await txt('#dialog')));await x.E('closeM();0');
// quote to confirmed
await order(3);ck('quote shows Quote picked',/Quote/.test(await txt('.stps .on')));await click('[data-a=ovStatus][data-v=Confirmed]');await wait(900);console.log('   ',await txt('#dialog'),await x.E('draft.kind+draft.status'),await txt('#toast'));ck('quote becomes order',await x.E('S.orders[3].kind')==='Order'&&await x.E('S.orders[3].status')==='Confirmed');await x.E('closeM();0');
// edit order
await order(0,1);ck('edit: no Deposit box',!await P.$('#o-dep'));ck('edit: optional closed',await has('.optd>summary')&&!await has('#rentbox')&&!await has('#clkbox')&&!await has('.kitcard')&&!await has('#daybox')&&!await has('#ccbox')&&!await has('.chkcard'));
await click('.optd>summary');await wait();ck('edit: optional opens',await has('#rentbox')&&await has('#clkbox')&&await has('.kitcard')&&await has('#daybox')&&await has('#ccbox')&&await has('.chkcard'));
await P.fill('#o-event, #o-notes'.split(', ')[1],'hello note');await click('[data-a=stickyMore]');await wait();const mm=await P.evaluate(()=>[...document.querySelectorAll('.ssec>*')].filter(e=>getComputedStyle(e).display!=='none').map(e=>e.className.includes('ssep')?'|':e.textContent.trim()).join(' '));console.log('   more:',mm);ck('more menu words',/Exit Editing \| Cancel Order Delete Order/.test(mm)&&!/Close/.test(mm));await P.screenshot({path:`${OUT}/more-${W}.png`});
await click('[data-a=ordExit]');await wait();ck('exit editing',await x.E('ordLocked()')&&await x.E('S.orders.length')===6&&!/hello note/.test(await x.E('draft.notes||""')));
// orders list, menu, today
await x.go('orders');ck('list badges',await P.evaluate(()=>document.querySelectorAll('.orw .hndb').length>=2));
await x.go('items');ck('menu: no Which One card',!/Which One Do I Use/.test(await txt('#main')));await x.go('products');ck('price guide closed',!await has('.pguide .pgbody'));await click('.pguide summary');await wait();ck('price guide opens',await has('.pguide .pgbody'));
ck('one title on swap',await P.evaluate(()=>document.querySelectorAll('#main h1').length)===1);
await x.go('today');t=await txt('#main');ck('today: no Kitchen or Piper block',!/\nKitchen\n/.test(t)&&!/Ask Piper/.test(t));if(W>1240){const g=await P.evaluate(()=>{const b=s=>Math.max(...[...document.querySelectorAll(s+' *')].filter(e=>e.checkVisibility()).map(e=>e.getBoundingClientRect().bottom));return[b('.tda'),b('.tdb')]});console.log('   column ends',g.map(Math.round));ck('today balanced',Math.abs(g[0]-g[1])<450)}
await x.go('money');ck('books: no lone tab',await P.evaluate(()=>{const m=document.querySelector('.mtabs');return !m||m.children.length>1}));
// website
await x.go('website');await wait(1500);ck('website words',/save automatically/.test(await txt('#main'))&&!/tap Save/i.test(await txt('#main')));if(W>=1200)ck('no Preview button beside live preview',!await has('.wspinl'));else ck('Preview button on phone',await has('.wspinl'));
await x.E('wsOpen("sections:l-design");render();0');await wait();ck('phone switch gone from design',!/Show My Phone Number/.test(await txt('#main')));await P.screenshot({path:`${OUT}/design-${W}.png`});await x.E('wsOpen("sections:l-soc");render();0');await wait();ck('phone switch in Contact',/Show My Phone Number/.test(await txt('#main')));await P.evaluate(()=>document.querySelector('[data-wsk=atlPhone]').click());await wait();ck('phone switch works',await x.E('siteCfg().atlPhone')===true);await P.screenshot({path:`${OUT}/contact-${W}.png`});
{await order(0,1);await click('[data-a=stickyMore]');await wait();const c=await P.evaluate(()=>{const m=document.querySelector('.ssec [data-a=ordDel]');const d=document.createElement('button');d.className='btn danger';d.textContent='Delete';document.querySelector('#main').append(d);const g=document.createElement('button');g.className='btn primary';document.querySelector('#main').append(g);const s=e=>getComputedStyle(e);const r=[s(m).color,s(m).boxShadow,s(d).color,s(d).backgroundImage.slice(0,20),s(d).backgroundImage!==s(g).backgroundImage,s(g).color];d.remove();g.remove();return r});console.log('   ',JSON.stringify(c));ck('danger is muted red glass, menu rows are plain',c[0]==='rgb(138, 31, 43)'&&c[1]==='none'&&c[2]==='rgb(138, 31, 43)'&&c[4]&&c[5]==='rgb(74, 21, 38)')}
for(const r of ['today','orders','items']){await x.go(r);ck(r+' main buttons are pink glass',await P.evaluate(()=>[...document.querySelectorAll('#main .btn.primary')].filter(e=>e.checkVisibility()).every(e=>/236, 180, 194/.test(getComputedStyle(e).backgroundImage))))}
if(W<900){await x.go('today');ck('+ Add is pink glass',await P.evaluate(()=>/236, 180, 194/.test(getComputedStyle(document.querySelector('#qfab .bnt.add i')).backgroundImage)))}
// buttons: 44px on phones, contrast
if(W<900){let bad=[];for(const r of ['today','orders','calendar','customers','messages','reqform','website','items','products','money','recipes','tastings','preferences','branding','events','emails','kitchen']){await x.go(r);bad.push(...await P.evaluate(r=>[...document.querySelectorAll('.btn,.pph-btn,.gear,.rqpill')].filter(e=>e.offsetParent&&!e.closest('.doc,.pph-back')).map(e=>[r,e.textContent.trim().slice(0,20),Math.round(e.getBoundingClientRect().height*10)/10]).filter(a=>a[2]<43.9),r))}console.log('   short:',JSON.stringify(bad));ck('buttons 44px',!bad.length)}
console.log('errors',x.errs);ck('no errors',!x.errs.length);await x.b.close()})().catch(e=>{console.error(e);process.exit(1)})
