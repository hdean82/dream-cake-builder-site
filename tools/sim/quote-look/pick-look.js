/* Pick the Look: an artist chooses how a flavor or filling looks inside the cut-open cake. Phone and computer, made-up data, nothing leaves this computer.
   Start node tools/sim/server.js first, then: node tools/sim/quote-look/pick-look.js   (SHOT=<folder> saves pictures) */
const fs=require('fs'),path=require('path'),R=path.join(__dirname,'../../../'),{shop}=require('../../guides/shop.js'),SHOT=process.env.SHOT;let bad=0;const ok=(t,v,x)=>{if(!v)bad++;console.log(v?'ok  ':'FAIL',t,v?'':JSON.stringify(x)||'')};
setTimeout(()=>{console.log('TIMEOUT');process.exit(1)},58000).unref();
(async()=>{await Promise.all([[390,844],[1280,900]].map(async([w,h])=>{const n=w<900?'phone ':'computer ',x=await shop({w,h,scale:SHOT?2:1}),{p}=x,E=x.E,J=async c=>JSON.parse(await E(`JSON.stringify((${c})??null)`)),pic=async k=>{if(SHOT)await p.screenshot({path:`${SHOT}/${n.trim()}-${k}.png`})};p.setDefaultTimeout(6000);
 const sent=[];await p.route(/rpc\/dcb_flavor_miss/,r=>{sent.push(r.request().postDataJSON());return r.fulfill({status:204,headers:{'access-control-allow-origin':'*'}})});
 const D='#dialog ',code=(v,g='Flavors')=>J(`lookGet(S.types[0].groups.find(g=>g.name==="${g}"),${JSON.stringify(v)})`);
 // two sent quotes and one not sent, all with Lemon; Lemon has no look yet
 await E(`(()=>{const o=S.orders[0];o.share={token:"t1",at:new Date().toISOString()};delete S.orders[3].share;o.items[0].tiers.forEach(t=>t.opts.Flavors="Lemon");S.orders[4].items[0].tiers.forEach(t=>t.opts.Flavors="Lemon");delete S.orders[4].share;S.orders[4].emails=[];persist()})();0`);
 const before=await J('docData(S.orders[0]).items[0]');ok(n+'nothing extra on a quote without a picked look',!('looks' in before),before);
 // the step while adding a cake
 await x.go('new-order');await p.evaluate(()=>document.querySelector('#main [data-a=addItem]').click());await p.locator(D+'[data-a=pickType]').first().click();
 await E(`(()=>{const t=M.item.tiers;t[0].opts.Sizes='8"';t.push({opts:{Sizes:'6"',Shapes:"Round",Flavors:"Vanilla"},notes:""});M.tier=0;renderItem()})();0`);
 const add=async(g,v)=>{await p.locator(D+`[data-a=tRow][data-k=${g}]`).first().click();await p.fill(D+`[data-oaddin="t:${g}"]`,v);await p.click(D+'[data-a=optAdd]');await p.waitForTimeout(150)};
 await add('Flavors','purple galaxy');const T=()=>p.locator('#lkBox').innerText();
 ok(n+'a new name starts plain, folded',/New flavor, so it starts plain/.test(await T())&&await p.locator('#lkBox .lkw').count()===0,await T());await pic('1-added');
 ok(n+'our list gets the name only',JSON.stringify(sent)===JSON.stringify([{p_kind:'flavor',p_names:['Purple Galaxy']}]),sent);
 await p.click('#lkBox [data-a=lkOpen]');await p.click('#lkBox [data-k=c][data-v=purple]');await p.click('#lkBox [data-k=t][data-v=w]');await p.waitForTimeout(100);
 const s1=await p.evaluate(()=>document.querySelector('#lkBox .lkc').innerHTML);await p.click('#lkBox [data-k=a][data-v=pink]');const s2=await p.evaluate(()=>document.querySelector('#lkBox .lkc').innerHTML);
 ok(n+'the cake changes with a tap',s1!==s2&&/#8d68c4/.test(s2)&&/#f59ac6/.test(s2));ok(n+'nothing is saved before Save',await code('Purple Galaxy')==='');const sv=await p.evaluate(()=>[document.querySelector('#lkBox [data-a=lkSave]').getBoundingClientRect().bottom,document.querySelector('#dialog .dbody').getBoundingClientRect().bottom]);ok(n+'Save This Look is in view',sv[0]<=sv[1],sv);await pic('2-open');
 const m=await p.evaluate(()=>{const b=document.querySelector('#lkBox'),r=b.getBoundingClientRect(),small=[...b.querySelectorAll('*')].filter(e=>e.childNodes.length&&[...e.childNodes].some(c=>c.nodeType===3&&c.data.trim())&&parseFloat(getComputedStyle(e).fontSize)<15).length,B=[...b.querySelectorAll('.lki button')].map(e=>e.scrollWidth-e.clientWidth);return{side:document.documentElement.scrollWidth>innerWidth,out:r.right>innerWidth,small,B:Math.max(...B),focus:document.activeElement&&document.activeElement.dataset.v}});
 ok(n+'fits, words 15px or more, keyboard stays put',!m.side&&!m.out&&!m.small&&m.B<=0&&m.focus==='pink',m);
 await p.click('#lkBox [data-k=c][data-v=pink]');ok(n+'the second color never matches the cake',await J('LOOK.d.a')!=='pink');await p.click('#lkBox [data-k=c][data-v=purple]');await p.click('#lkBox [data-k=a][data-v=pink]');
 await p.click('#lkBox [data-k=t][data-v=s]');ok(n+'sprinkles need no second color',await p.locator('#lkBox [data-k=a]').count()===0);await p.click('#lkBox [data-k=t][data-v=w]');await p.click('#lkBox [data-k=a][data-v=pink]');
 await p.click('#lkBox [data-a=lkSave]');ok(n+'saved',await code('Purple Galaxy')==='purple.w.pink',await code('Purple Galaxy'));ok(n+'folds again and says so',/Saved\. This is how it looks/.test(await T()),await T());await pic('3-saved');
 // a filling, kept without tapping Save
 await add('Fillings','Raspberry Moon Jam');ok(n+'a filling we know shows a best guess',/best guess/.test(await T()),await T());await p.click('#lkBox [data-a=lkOpen]');ok(n+'no Swirl or Stripes for a filling',await p.locator('#lkBox [data-k=t]').count()===5);await p.click('#lkBox [data-k=c][data-v=blue]');
 ok(n+'a known name is not sent to us',sent.length===1,sent);await p.click(D+'[data-a=saveItem]');await p.waitForTimeout(200);ok(n+'Add Cake keeps the picks',/^blue/.test(await code('Raspberry Moon Jam','Fillings')),await code('Raspberry Moon Jam','Fillings'));
 const dd=await J('docData(Object.assign(draft,{no:9,customer:"Test Client"})).items[0]');ok(n+'the look goes with the quote',dd.looks&&dd.looks.c['purple galaxy']==='purple.w.pink'&&/^blue/.test(dd.looks.f['raspberry moon jam']),dd);
 await E('docPreview&&0').catch(()=>0);const paper=await J('docLinesHtml(docRows(draft.items[0],draft)[0].lines,"Cake",docRows(draft.items[0],draft)[0].looks)');ok(n+'the paper in Orders draws it',/#8d68c4/.test(paper)&&/#f59ac6/.test(paper)&&/#474a92/.test(paper));
 // Build Your Own: change Lemon, a built-in one
 await E('draft=blankOrder();0');await x.go('products');await E('editType=S.types[0].id;render();0');await p.evaluate(()=>document.querySelectorAll('.gfolded [data-a=gFold]').forEach(b=>b.click()));
 const cnt=await p.evaluate(()=>['0','1','2','3','4'].map(i=>document.querySelectorAll('#opt-'+i+' .lkb').length));ok(n+'pictures beside flavors and fillings only',!cnt[0]&&!cnt[1]&&cnt[2]===9&&cnt[3]===7&&!cnt[4],cnt);
 await p.evaluate(()=>document.querySelector('#opt-2').closest('.card').scrollIntoView());await pic('4-list');await p.click('#opt-2 [aria-label="Change the look of Lemon"]');await p.waitForTimeout(150);await pic('5-list-window');
 await p.click('#lkBox [data-k=c][data-v=green]');await p.click('#lkBox [data-a=lkSave]');ok(n+'Lemon changed',/^green/.test(await code('Lemon')),await code('Lemon'));await E('persist();0');
 const a=await J('docData(S.orders[0]).items[0]'),b=await J('docData(S.orders[4]).items[0]');ok(n+'a quote already sent keeps its look',JSON.stringify(a)===JSON.stringify(before),a);ok(n+'a quote not sent yet takes the new look',b.looks&&/^green/.test(b.looks.c.lemon),b);
 // change again: the sent one still keeps the first look
 await p.click('#opt-2 [aria-label="Change the look of Lemon"]');await p.click('#lkBox [data-k=c][data-v=blue]');await p.click('#lkBox [data-a=lkSave]');ok(n+'changed twice, still kept',JSON.stringify(await J('docData(S.orders[0]).items[0]'))===JSON.stringify(before));
 // rename and remove
 const box=p.locator('#opt-2 input.nm').nth(3);await box.fill('Lemon Drop');ok(n+'a new name keeps the look',/^blue/.test(await code('Lemon Drop'))&&/^blue/.test(await code('Lemon')));
 await E('S.types[0].groups[2].items[3]="Lemon";render();0');await p.click('#opt-2 [aria-label="Delete Lemon"]');ok(n+'removed from the list, older quotes still have it',/^blue/.test((await J('docData(S.orders[4]).items[0].looks')).c.lemon||''));
 // Start Over
 await p.click('#opt-2 [aria-label="Change the look of Purple Galaxy"]');await p.click('#lkBox [data-a=lkReset]');await p.click('#lkBox [data-a=lkSave]');ok(n+'Start Over goes back to our guess',await code('Purple Galaxy')==='');
 await E('S.orders[4].items[0].tiers[0].opts.Flavors="Purple Galaxy";S.types[0].groups[2].looks["purple galaxy"]="purple.w.pink";const _=0;0');await p.evaluate(()=>{window.confirm=()=>true});await p.locator('#main [data-a=gDel][data-g="2"]').click();ok(n+'deleting the whole list keeps it too',(await J('docData(S.orders[4]).items[0].looks')).c['purple galaxy']==='purple.w.pink');
 ok(n+'no page errors',!x.errs.filter(e=>!/offered/.test(e)).length,x.errs);
 if(w<900){// the customer's page, with and without a look
  const c=await x.b.newContext({viewport:{width:390,height:900}}),q=await c.newPage(),H={'access-control-allow-origin':'*','access-control-allow-headers':'*'},doc={kind:'quote',title:'Quote',no:'7',biz:'Junie Marlowe Cakes',customer:'Test Client',date:'Saturday, January 16, 2027',validLabel:'Valid Until',validDate:'January 1, 2027',accent:'#6d4bb5',images:[],addons:[],policies:[],sub:'$1',total:'$1',dep:'$0.00',bal:'$1',depLabel:'Deposit to Book',items:[{...dd,title:'2-Tier Round Cake'}]};
  await q.route(/supabase/,r=>r.fulfill({status:200,contentType:'application/json',headers:H,body:JSON.stringify(/shop_quote_view/.test(r.request().url())?{doc,status:'sent',words:'x'}:null)}));const go=async()=>{await q.goto('http://localhost:8765/quote.html?t=11111111-1111-4111-8111-111111111111');await q.waitForSelector('.ckd-p');return q.evaluate(()=>document.querySelector('.ckd').innerHTML)};
  const y=await go();ok('customer page draws the look',/#8d68c4/.test(y)&&/#f59ac6/.test(y));if(SHOT)await q.locator('.doc table').screenshot({path:SHOT+'/6-customer.png'});doc.items[0].looks={c:{'purple galaxy':'"><img src=x onerror=alert(1)>'},f:7};const z=await go();ok('an odd look is skipped safely',!/onerror/.test(z)&&!/#8d68c4/.test(z))}
 await x.b.close()}));console.log(bad?bad+' FAILED':'ALL OK');process.exit(bad?1:0)})().catch(e=>{console.log('FAIL',e.stack.slice(0,900));process.exit(1)});
