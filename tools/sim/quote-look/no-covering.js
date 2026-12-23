/* The old Coverings list is gone (owner, Dec 23). Checks new artists, shops that had it, old orders, papers and the order form. Needs the repo on localhost:8765. SHOT=<folder> saves a picture. */
const {shop}=require('../../guides/shop.js'),SHOT=process.env.SHOT;let bad=0;const ok=(n,v,x)=>{console.log(v?'ok ':'BAD',n,v?'':JSON.stringify(x)||'');if(!v)bad++};
setTimeout(()=>{console.log('TIMEOUT');process.exit(1)},55000).unref();
const NEW='Frosting & Fondant',ITEMS=['Vanilla Buttercream','Chocolate Buttercream','Chocolate Ganache','White Chocolate Ganache','Fondant','Naked','Semi-Naked'];
(async()=>{const x=await shop({w:+process.argv[2]||390,h:1000,scale:2}),J=async c=>JSON.parse(await x.E(`JSON.stringify(${c})`));
ok('new artists have no such list',!/covering|fondant"|frosting & /i.test(JSON.stringify(await J('defaults().types.filter(t=>t.tiers)'))));
ok('cupcakes keep their Frosting list',await J('defaults().types.some(t=>/cupcake/i.test(t.name)&&t.groups.some(g=>g.name==="Frosting"))'));
ok('the ready-made form section asks flavor and filling only',(await J('RF_READY.find(r=>r.k==="flavors").sec().qs.map(q=>q.q)')).join()==='Cake flavor,Filling');
// an older shop: the list as it came, one the artist priced, and one they renamed
const old=(items,more)=>`(()=>{S.types=defaults().types;const t=S.types.find(x=>x.tiers);t.groups.push(Object.assign({id:"cv",name:"Coverings",items:${JSON.stringify(items)}},${JSON.stringify(more||{})}));
const o=S.orders[0],T=(z,c)=>({opts:{Sizes:z,Shapes:"Round",Flavors:"Lemon",Fillings:"Lemon Curd",Coverings:c},notes:""});o.items=[Object.assign(newItem(t),{price:"300",tiers:[T('8"',"Fondant"),T('6"',"Vanilla Buttercream"),T('4"',"")]}),Object.assign(newItem(t),{price:"90",tiers:[T('6"',"Fondant")]})];fillCore();
return JSON.stringify({g:t.groups.filter(g=>g.id==="cv"),keys:o.items.flatMap(i=>i.tiers.map(r=>Object.keys(r.opts).join())),tot:totals(o).total,doc:docRows(o.items[0],o),one:docRows(o.items[1],o),contract:ctCake(o),fresh:Object.keys(newItem(t).tiers[0].opts),link:rfLinked("cake:frost").ok,site:siteFlavors()})})()`;
let r=JSON.parse(await x.E(old(ITEMS)));const D=JSON.stringify(r.doc);
ok('never changed: turned off, options kept',r.g[0].name===NEW&&r.g[0].hidden===true&&r.g[0].items.length===7,r.g);ok('old picks are kept, empty ones dropped',r.keys.join('|')===['Sizes,Shapes,Flavors,Fillings,'+NEW,'Sizes,Shapes,Flavors,Fillings,'+NEW,'Sizes,Shapes,Flavors,Fillings','Sizes,Shapes,Flavors,Fillings,'+NEW].join('|'),r.keys);
ok('papers read right',/"Frosting: Vanilla Buttercream"/.test(D)&&/"Fondant"/.test(D)&&!/covering|: Fondant|Fondant:/i.test(D+JSON.stringify(r.one)),D);ok('contracts read right',/Frosting: Vanilla Buttercream/.test(r.contract)&&!/covering|: Fondant/i.test(r.contract),r.contract);
ok('the price did not move',Math.abs(r.tot-390)<0.01,r.tot);ok('new cakes do not ask',!r.fresh.includes(NEW),r.fresh);ok('the order form does not ask',!r.link);ok('the website does not list it',!/covering|fondant/i.test(JSON.stringify(r.site)),r.site);
const again=JSON.parse(await x.E(`(()=>{const t=S.types.find(x=>x.tiers),a=JSON.stringify([S.types,S.orders]);fillCore();const same=a===JSON.stringify([S.types,S.orders]);t.groups.find(g=>g.id==="cv").hidden=false;fillCore();return JSON.stringify({same,on:!t.groups.find(g=>g.id==="cv").hidden})})()`));
ok('running it twice changes nothing',again.same);ok('an artist can turn it back on',again.on);
const ed=async()=>{await x.p.waitForTimeout(500);return x.p.evaluate(()=>document.querySelector('#dialog').innerText)};
await x.E(old(ITEMS));await x.E(`editOrder?0:0`).catch(()=>{});await x.E(`draft=clone(S.orders[0]);route="new-order";render();0`);await x.p.locator('[data-a=editItem][data-i="0"]').first().evaluate(e=>e.click());let t=await ed();
ok('an old order still shows its pick, so it can be changed',/Frosting & Fondant/i.test(t),t.slice(0,300));if(SHOT)await x.p.screenshot({path:SHOT+'/old-order.png'});
await x.E(`closeM();M=null;draft=blankOrder();draft.items=[newItem(S.types.find(x=>x.tiers))];render();0`);await x.p.locator('[data-a=editItem][data-i="0"]').first().evaluate(e=>e.click());t=await ed();ok('a new cake shows flavor and filling only',/Filling/i.test(t)&&!/Frosting & Fondant|Covering/i.test(t),t.slice(0,300));if(SHOT)await x.p.screenshot({path:SHOT+'/new-cake.png'});
r=JSON.parse(await x.E(old(ITEMS,{prices:{Fondant:20}})));ok('priced by the artist: stays on',!r.g[0].hidden&&r.g[0].name===NEW);ok('its extra line reads right',!/covering|Frosting & Fondant/i.test(JSON.stringify([r.doc,r.one])),[r.doc,r.one]);
r=JSON.parse(await x.E(old([...ITEMS,'Whipped'])));ok('options added by the artist: stays on',!r.g[0].hidden);
ok('a list the artist named is left alone',await J('(()=>{const t=S.types.find(x=>x.tiers);t.groups.push({id:"zz",name:"Cake Coverings",items:["A"]});fillCore();return t.groups.find(g=>g.id==="zz").name==="Cake Coverings"})()'));
const er=x.errs.filter(e=>!/null \(reading 'offered'\)/.test(e));ok('no page errors',!er.length,er);console.log(bad?bad+' BAD':'ALL OK');await x.b.close();process.exit(bad?1:0)})().catch(e=>{console.log('FAIL',e.stack.slice(0,700));process.exit(1)});
