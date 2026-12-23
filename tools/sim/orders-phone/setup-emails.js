/* Checks the Turn On Automatic Emails step in Get Set Up, phone and computer: off to begin with, only Turn On switches it on, Keep Them Off finishes the step.
   Start node tools/sim/server.js first, then OUT=folder/ node tools/sim/orders-phone/setup-emails.js */
const fs=require('fs'),OUT=process.env.OUT||'/tmp/setup-emails/';fs.mkdirSync(OUT,{recursive:true});const {shop}=require('../../guides/shop.js');
let bad=0;const ok=(t,v,x='')=>{if(!v)bad++;console.log(v?'ok  ':'FAIL',t,v?'':x)};
(async()=>{await Promise.all([[390,844],[1280,900]].map(async([w,h])=>{const x=await shop({w,h,scale:2}),{p}=x,n=w<900?'phone ':'computer ',on=()=>p.evaluate(()=>window.__E('!!S.settings.autoSend')),done=()=>p.evaluate(()=>window.__E('setupDone().auto')),T=()=>p.evaluate(()=>document.body.innerText);p.setDefaultTimeout(8000);
 // steps before it finished, so it is one of the first three
 await p.addStyleTag({content:'#ppGreet,.pph-greet{display:none!important}'});
 await x.E('S.settings.autoSend=false;delete S.settings._autoOk;S.settings.setupHidden=false;Object.assign(S.settings,{_payOk:true,_taxOk:true,_formOk:true,_cardsOk:true,_picsOk:true,emailFooter:"Thank you"});S.settings.brand="#6d4bb5";save();render();0');await p.waitForTimeout(400);
 const open=async()=>{if(w<900){const s=p.locator('summary:has-text("Get Set Up")');if(await s.count()&&!await s.evaluate(e=>e.parentElement.open))await s.click()}const r=p.locator('.setup .trow:has-text("Turn On Automatic Emails")');if(!await r.isVisible())await p.locator('.setup details.cdmore>summary').click();return r};
 let r=await open();ok(n+'step is there, not done, emails off',/Start/.test(await r.innerText())&&!await on()&&!await done());const c0=await p.locator('.setup .hint').first().innerText();ok(n+'both words of Turn On have capitals',/Turn On Automatic Emails/.test(await r.innerText()),await r.innerText());ok(n+'counts 12 steps',/of 12 done/.test(c0),c0);
 await p.locator('.setup').scrollIntoViewIfNeeded();await p.screenshot({path:OUT+n.trim()+'-step.png'});
 await r.click();await p.waitForTimeout(300);await p.screenshot({path:OUT+n.trim()+'-window.png'});
 const o=await p.evaluate(()=>{const d=document.querySelector('#dialog');return{names:[...d.querySelectorAll('.aelist b')].map(e=>e.textContent),off:(d.querySelector('.dbody>.hint')||{}).textContent,wide:d.scrollWidth>d.clientWidth+1||document.documentElement.scrollWidth>innerWidth}});
 const real=await p.evaluate(()=>window.__E('S.tpls.filter(t=>t.group==="auto"&&t.on).map(t=>t.name)'));ok(n+'lists exactly the emails that are on',JSON.stringify(real)===JSON.stringify(o.names),JSON.stringify([real,o.names]));ok(n+'fits',!o.wide);console.log('     not included line:',o.off);
 ok(n+'opening the window turns nothing on',!await on());await p.click('#dialog [data-a=closeM]');ok(n+'closing leaves it off and not done',!await on()&&!await done());
 r=await open();await r.click();await p.click('[data-a=suAutoSee]');await p.waitForTimeout(400);ok(n+'See or Change the Words opens Email Templates',/Send automatic emails/i.test(await T())&&!await on());await x.go('today');
 r=await open();await r.click();await p.click('[data-a=suAutoOff]');ok(n+'Keep Them Off: off, step done',!await on()&&await done());
 await x.E('delete S.settings._autoOk;save();render();0');r=await open();await r.click();await p.click('[data-a=suAutoOn]');await p.waitForTimeout(300);ok(n+'Turn On: on, step done',await on()&&await done());ok(n+'says so',/Automatic emails are on/.test(await T()));
 r=await open();ok(n+'row says Done',/Done/.test(await r.innerText()));await p.locator('.setup').scrollIntoViewIfNeeded();await p.screenshot({path:OUT+n.trim()+'-done.png'});
 await r.click();ok(n+'window says they are on',/Automatic Emails Are On/i.test(await p.locator('#dialog h2').innerText()));await p.click('[data-a=suAutoOff]');ok(n+'can turn off again',!await on());
 await x.go('emails');ok(n+'Email Templates switch matches',!await p.locator('#autoSendSw').isChecked());
 await x.E('PAYST={state:"ready",data:{}};SQST={state:"ready",data:{}};CV.state="error";0');await x.go('preferences');ok(n+'also in Business Settings list',await p.locator('.setup .trow:has-text("Turn On Automatic Emails")').count()===1);
 ok(n+'no page errors',!x.errs.filter(e=>!/offered/.test(e)).length,x.errs.join('|'));await x.b.close()}));console.log(bad?bad+' FAILED':'ALL OK');process.exit(bad?1:0)})();
