/* Pass 5C checks, signed out, first visit: node calm.js 1280 900 (and 390 844). One short welcome, Tiers opens in one tap from What Are We Making,
   the Just Looking bar clears the width label and the cake, a still cake is not drawn again, 3 free changes and then the sign-up card. */
const L=require('./lib'),[W,H]=process.argv.slice(2).map(Number),ph=W<=820;let bad=0;const ok=(n,v,x='')=>{if(!v)bad++;console.log(v?'ok  ':'BAD ',n,x)};
L.mock=async(c,p)=>{const a=p.addInitScript.bind(p);p.addInitScript=async f=>{p.addInitScript=a}};/* the usual run hides the welcomes: here they show */
(async()=>{const{b,p}=await L.open(W,H,{look:true}),w=t=>p.waitForTimeout(t),ev=(f,a)=>p.evaluate(f,a),tap=s=>ph?p.tap(s):p.click(s);
const hit=()=>ev(()=>{const r=document.querySelector('.dcb-lookbar').getBoundingClientRect(),t=document.querySelector('#nxLines text'),q=t&&t.getBoundingClientRect(),x=new __t.T.Box3().setFromObject(__t.cake),v=document.querySelector('#view').getBoundingClientRect(),y=new __t.T.Vector3(0,x.max.y,0).project(__t.cam);return{label:!!q&&q.bottom>r.top&&q.top<r.bottom,cake:v.top+(1-y.y)/2*v.height>r.top-60}});
await w(7000);const f=await ev(()=>({big:!!document.getElementById('nxHi'),n:document.querySelectorAll('.tour').length,hello:!!document.querySelector('.hello')}));ok('one short welcome',!f.big&&(ph?!f.n:f.n===1&&f.hello),JSON.stringify(f));
if(!ph){await tap('.hello [data-t=go]');await w(5000);ok('nothing follows it',await ev(()=>!document.querySelector('.tour,#nxHi')))}
else{await tap('#nxMenuBtn');await w(1500);await tap('#nxPanel [data-a="new"]');await w(4000)}
ok('What Are We Making is open',await ev(()=>/Making/.test(document.querySelector('#nxPanel h1').textContent)));let h=await hit();ok('the bar clears the label and the cake',!h.label&&!h.cake,JSON.stringify(h));
await tap('#nxFoot [data-a="go:0"]');await w(2000);ok('Tiers opens in one tap',await ev(()=>document.querySelector('#nxPanel').dataset.v==='0'&&document.querySelector('#nxPanel').getBoundingClientRect().top<innerHeight-100));
await ev(()=>{__t.commit(d=>{const x=JSON.parse(JSON.stringify(d.tiers[0]));x.d=6;d.tiers.push(x)})});await w(5000);h=await hit();ok('the bar clears a 2-tier cake',!h.cake&&await ev(()=>__t.design.tiers.length===2));
let n=1;for(;n<8;n++){await ev(n=>__t.commit(d=>{d.tiers[0].color=['#7c2538','#8fb0c4','#a9bf9b','#22365e','#cbbfe0','#efcf7c','#2d2a2e'][n-1]}),n);await w(1200);if(await p.$('.dcb-pvx'))break}
ok('the sign-up card comes after 3 free changes',n===(ph?2:3),'changes made: '+(n+(ph?1:0)))/* on a phone New Cake was the first one */;ok('its button is purple',await ev(()=>getComputedStyle(document.querySelector('.dcb-pvx a.p')).backgroundColor)==='rgb(109, 75, 181)');
await ev(()=>document.querySelector('.dcb-pvx [data-keep]').click());await w(9000);await ev(()=>{window.__slow=0});const A=await ev(()=>__t.R.info.render.frame);await w(6000);ok('a still cake is not drawn again',await ev(()=>__t.R.info.render.frame)-A===0);
console.log(W,'calm',bad?bad+' BAD':'ALL OK','errors',JSON.stringify(p.errs));await b.close();process.exit(bad?1:0)})().catch(e=>{console.log('FAIL',e.message);process.exit(1)});
