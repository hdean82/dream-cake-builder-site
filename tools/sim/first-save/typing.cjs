// A brand-new account's first save must not wipe what is being typed. Pretend data only.
// node tools/sim/server.js, then: node tools/sim/first-save/typing.cjs
const {shop}=require('../../guides/shop.js');let bad=0;const ok=(n,c,x)=>{if(!c)bad++;console.log((c?'ok   ':'FAIL ')+n+(c?'':' :: '+JSON.stringify(x)))};
(async()=>{for(const[N,w,h]of[['phone',390,844],['computer',1280,900]])for(const how of['typing','typed, then tapped away','not typing']){const x=await shop({w,h}),{p,E}=x;
 await E('S.settings.simpleMenu=false;save();0');await x.go('money');for(const t of['expenses','income','accounts','settings']){await E(`monTab="${t}";render();0`);await p.waitForTimeout(80);if(await p.evaluate(()=>!!document.querySelector('.draws')))break}
 const early=await p.evaluate(()=>!/now saved to your account/.test(document.body.innerText));
 await p.evaluate(()=>{window.__d=0;new MutationObserver(()=>window.__d++).observe(document.querySelector('#main'),{childList:true})});
 if(how!=='not typing')await p.type('#dr-note','For groceries');if(how==='typed, then tapped away')await p.evaluate(()=>document.activeElement.blur());
 await p.waitForFunction(()=>/now saved to your account/.test(document.body.innerText),null,{timeout:15000}).catch(()=>{});await p.waitForTimeout(1500);
 const r=await p.evaluate(()=>({v:document.querySelector('#dr-note').value,d:window.__d,on:document.activeElement.id,t:/now saved/.test(document.body.innerText)})),st=await E('CLOUD.state');
 ok(`${N}, ${how}: first save landed while the page was open`,early&&st==='on',[early,st]);
 if(how==='not typing')ok(`${N}: page still refreshes when nothing is typed`,r.d>0,r);else ok(`${N}, ${how}: words kept`,r.v==='For groceries'&&(how!=='typing'||r.on==='dr-note'),r);
 await x.go('today');await x.go('money');ok(`${N}, ${how}: pages open as usual after`,await E('TYPED')===false&&!x.errs.length,x.errs);await x.b.close()}
 console.log(bad?bad+' failed':'all ok');process.exit(bad?1:0)})().catch(e=>{console.error(e);process.exit(1)});
