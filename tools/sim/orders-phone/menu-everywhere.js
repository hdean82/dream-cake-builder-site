/* Opens the phone menu on every page of ours, signed in and out: node tools/sim/server.js const {shop} node tools/sim/orders-phone/menu-everywhere.js */
const {shop}=require('../../guides/shop.js'),{chromium}=require('playwright'),B='http://localhost:8765',fs=require('fs');
const OWN=['index','404','account','beta-board','beta','cake-deposit-policy','cake-pricing-calculator','coming-soon','community','contact','help','leave-list','new-look','pricing','privacy','sms-consent','status','story','terms','beta-admin','history','phone','queue','social','requests'];
(async()=>{const b=await chromium.launch();let ref;
for(const who of ['in','out'])for(const W of [390,320]){const H=W<350?568:760;
 const x=await shop({browser:b,w:W,h:H,cloud:who==='in'});const p0=x.p;
 if(who==='in'){await x.E('nav();0');await p0.click('[data-navtoggle]');await p0.waitForTimeout(500);await p0.screenshot({path:`/tmp/w/m-shop-${W}.png`});
  ref=await p0.evaluate(()=>[...document.querySelectorAll('#nav .navbtn')].map(a=>a.textContent.trim()).join('|'));console.log('SHOP',ref,'\n saved',await p0.evaluate(()=>(localStorage.getItem('dcb-nav')||'').length));}
 for(const f of W===390?OWN:['index','community','account','pricing']){const p=await x.ctx.newPage(),er=[];p.on('pageerror',e=>er.push(e.message.slice(0,100)));
  await p.goto(B+'/'+f+'.html');await p.waitForTimeout(who==='in'?1500:900);await p.evaluate(()=>scrollTo(0,400));
  const s=await p.$('.site-head details.menu>summary:visible, .bar>header>details>summary:visible, .dcbnav-btn:visible');if(!s){console.log(who,W,f,'NO BUTTON',p.url());await p.screenshot({path:`/tmp/w/nob-${f}.png`});await p.close();continue}
  await s.click();await p.waitForTimeout(450);
  const r=await p.evaluate(()=>{const d=document.querySelector('.dcbdr');if(!d)return{none:1};const q=d.getBoundingClientRect(),y=scrollY;d.scrollTop=1e6;const L=[...d.querySelectorAll('a,button')].filter(e=>e.offsetParent).pop().getBoundingClientRect();const o={on:q.right<=innerWidth+1&&q.bottom>=innerHeight,gap:Math.round(innerHeight-L.bottom),open:!!document.querySelector('.site-head details[open],.bar>header details[open]'),t:[...d.querySelectorAll('.navbtn')].map(a=>a.textContent.trim()).join('|'),foot:(d.querySelector('.navfoot')||{}).textContent,old:/Dream Cake Orders/.test(document.body.innerText),y,sw:document.documentElement.scrollWidth>innerWidth};d.scrollTop=0;return o});
  const same=who==='in'?r.t===ref:'';if(['index','community','account','pricing','queue'].includes(f))await p.screenshot({path:`/tmp/w/m-${who}-${f}-${W}.png`});
  await p.click('.navclose');await p.waitForTimeout(350);const closed=await p.evaluate(()=>!document.documentElement.classList.contains('dcbdr-on')&&scrollY);
  console.log(who,W,f,JSON.stringify({...r,t:same===true?'SAME':r.t}),closed,er.join(';'));await p.close()}
 await x.ctx.close()}
const x=await shop({browser:b,w:1280,h:800});for(const f of ['index','community','pricing']){const p=await x.ctx.newPage();await p.goto(B+'/'+f+'.html');await p.waitForTimeout(1500);await p.screenshot({path:`/tmp/w/desk-${f}.png`})}
await b.close()})()
