/* The fringe, the board's edge trim, the square board and the raised pattern controls in the new Studio (free): HTML=<path>/studio.html node trim.js */
const L=require('./lib');
(async()=>{setTimeout(()=>process.exit(1),100000).unref();const {b,p}=await L.open(390,844,{});const w=ms=>p.waitForTimeout(ms),ev=(f,a)=>p.evaluate(f,a);let bad=0;const ok=(n,v,x='')=>{if(!v)bad++;console.log(v?'ok  ':'BAD ',n,v?'':JSON.stringify(x))};await w(1200);
const mem=()=>ev(()=>__t.R.info.memory.geometries);
await ev(()=>__nx.commit(d=>{d.tiers[0].stencil={pattern:'harlequin',color:'#9a7cc8'};d.tiers[0].top='fringe';d.tiers[0].topColor='#d4ae5a'}));await w(1500);
await ev(()=>{__nxGo(0);__nx.goSection('board','tiers')});await w(1500);
const click=t=>ev(t=>{const b=[...document.querySelectorAll('aside.left .pane button')].find(x=>x.textContent.trim()===t);if(b)b.click();return!!b},t);
for(const t of['Jeweled Flowers','Pearls','Rope','Ribbon','Rhinestones']){ok(t,await click(t));await w(900)}
ok('saved on the design',await ev(()=>JSON.stringify(__t.design.boardTrim))==='{"color":"#d4ae5a","style":"gems"}',await ev(()=>JSON.stringify(__t.design.boardTrim)));
await ev(()=>[...document.querySelectorAll('aside.left .pane button')].filter(x=>x.textContent.trim()==='Square')[1].click());await w(1500);ok('square board',await ev(()=>__t.design.boardShape==='square'));
const m1=await mem();for(let i=0;i<6;i++){await click(i%2?'Pearls':'Rope');await w(700)}const m2=await mem();ok('no 3D pieces left behind',m2-m1<6,[m1,m2]);
await click('None');await ev(()=>__nx.undo());await w(900);ok('undo brings it back',await ev(()=>!!__t.design.boardTrim));
await ev(()=>__nx.goSection('Stencils and Lace'));await w(1200);const tg=await ev(()=>[...document.querySelectorAll('aside.left .pane label, aside.left .pane .toggle, aside.left .pane button')].map(x=>x.textContent.trim()).filter(t=>/Raised|Gold balls/i.test(t)));ok('raised and gold balls',tg.length>=2,tg);
console.log(bad?bad+' BAD':'ALL OK',JSON.stringify(p.errs.slice(0,3)));await b.close();process.exit(0)})().catch(e=>{console.log('FAIL',e.stack.slice(0,500));process.exit(1)})
