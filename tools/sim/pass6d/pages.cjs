// Pass 6D checks: Other items, Keep This Open, calendar Week View and Print, Piper's bag, Bakery Books and the accountant page. Pretend data only.
// node tools/sim/server.js, then: node tools/sim/pass6d/pages.cjs OUT
const {shop}=require('../../guides/shop.js'),fs=require('fs'),D=process.argv[2]||'/tmp/pass6d';fs.mkdirSync(D,{recursive:true});
let pass=0,fail=0;const ok=(n,c,x)=>{c?pass++:fail++;console.log((c?'ok   ':'FAIL ')+n+(c?'':' :: '+JSON.stringify(x)))};
(async()=>{let share;for(const[N,w,h]of[['phone',390,844],['computer',1280,900]]){const x=await shop({w,h}),{p,E,go}=x,J=c=>E(`JSON.stringify(${c})`).then(s=>s===undefined?s:JSON.parse(s)),pic=n=>p.screenshot({path:`${D}/${N}-${n}.png`}),W=t=>p.waitForTimeout(t),clk=s=>p.evaluate(s=>document.querySelector(s).click(),s),on=()=>p.evaluate(()=>document.querySelector('#modal').classList.contains('on'));
 const ck=(n,c,v)=>ok(`${N}: ${n}`,c,v);
 // Signing in redraws the page once, a few seconds after it opens. Wait for that, or it lands in the middle of a check.
 for(let i=0;i<40&&!await E('CLOUD.state==="on"');i++)await W(250);await W(500);
 await E(`draft=clone(S.orders[4]);ORD_EDIT_ID=draft.id;go("new-order");0`);await W(500);const n0=await J('draft.items.length');
 const add=()=>E('openItem();0');await add();await W(150);
 const pos=await p.evaluate(()=>{const b=document.querySelector('#dialog .dbody'),k=document.querySelector('#qkKeep').closest('label');return{first:b.firstElementChild===k,bottom:k.getBoundingClientRect().bottom,h:innerHeight}});ck('Keep This Open is in view on phones',N!=='phone'||pos.first&&pos.bottom<pos.h/2,pos);await pic('add-item');
 // stuck ON
 await clk('#qkKeep');ck('Keep ticks',await E('qkKeepOpen()'));
 await p.mouse.click(3,3);await W(100);ck('tap outside closes',!await on());ck('tap outside unticks',!await E('qkKeepOpen()'));
 await add();ck('opens unticked',!await p.evaluate(()=>document.querySelector('#qkKeep').checked));await clk('#qkKeep');await p.keyboard.press('Escape');ck('Escape unticks',!await E('qkKeepOpen()'));
 await add();await clk('#qkKeep');await E('closeM();0');await add();ck('any other close starts unticked',!await E('qkKeepOpen()'));
 // Other
 await clk('#qkKeep');const other=await E('S.types.find(t=>t.name==="Other").id'),pick=async id=>{await p.evaluate(id=>{const b=document.querySelector(`#dialog [data-a="pickType"][data-id="${id}"]`);b.click()},id);await W(120)};
 await pick(other);ck('Item Name box, empty',await p.evaluate(()=>{const i=document.querySelector('#it-name');return i&&i.value===''}));await clk('[data-a="saveItem"]');await W(100);ck('no name: not saved',await on()&&await J('draft.items.length')===n0);await pic('other-name');
 await p.fill('#it-name','gold cake stand');ck('footer shows the name',/Gold Cake Stand/i.test(await p.evaluate(()=>{const e=document.querySelector('[data-m=qty]');e.dispatchEvent(new Event('input',{bubbles:true}));return document.querySelector('#mFoot').textContent})),await p.evaluate(()=>document.querySelector('#mFoot').textContent));
 await clk('[data-a="saveItem"]');await W(100);ck('no price: not saved',await on()&&await J('draft.items.length')===n0);
 await p.fill('[data-m="price"]','25');await clk('[data-a="saveItem"]');await W(200);
 ck('saved with its name',await E('itemTitle(draft.items[draft.items.length-1])')==='Gold Cake Stand');ck('Keep This Open reopened, still ticked',await on()&&await p.evaluate(()=>document.querySelector('#qkKeep')&&document.querySelector('#qkKeep').checked));
 await pick(other);await p.fill('#it-name','Free topper');await p.fill('[data-m="price"]','0');await clk('[data-a="qkAnother"]');await W(200);ck('a typed 0 is allowed; Save & Add Another works',await J('draft.items.length')===n0+2&&await on());
 const plain=await E('S.types.find(t=>!t.tiers&&t.name!=="Other"&&t.on).id');await pick(plain);await clk('[data-a="saveItem"]');await W(100);ck('blank $0 item of any kind: not saved',await on()&&await J('draft.items.length')===n0+2);
 await p.fill('[data-m="notes"]','Two dozen');await clk('[data-a="saveItem"]');await W(200);ck('described item saves',await J('draft.items.length')===n0+3);await E('closeM();0');
 await E(`draft.items.push({...newItem(ptype("${other}")),price:"5"});openItem(draft.items.length-1);0`);ck('an old Other item asks for a name',await p.evaluate(()=>document.querySelector('#it-name').value===''));await E('closeM();draft=null;OD_BASE=null;0');
 // calendar
 await E(`localStorage.setItem("dcb-calview","week");calWk=true;S.settings.cleanCal=false;S.settings.calHideQ=false;calSel=isoD(new Date());0`);await go('calendar');
 const wk=()=>p.evaluate(()=>({t:document.querySelector('.calhead h1').textContent,m:+document.querySelector('.calbar select[aria-label=Month]').value,y:+document.querySelector('.calbar select[aria-label=Year]').value,b:document.querySelector('.cweek').innerText}));
 const Y=new Date().getFullYear();const set=(l,v)=>p.evaluate(([l,v])=>{const s=document.querySelector(`.calbar select[aria-label=${l}]`);s.value=v;s.dispatchEvent(new Event('change'))},[l,v]);
 await set('Year',Y+1);await set('Month',6);await W(100);let r=await wk();ck('Month and Year move the week',r.m===6&&r.y===Y+1&&/July 4|Jul 4|Jul 1/.test(r.b),r);
 for(let i=0;i<2&&!/independence|4th|fourth/i.test(r.b);i++){await clk('[data-a=calNext]');await W(100);r=await wk()}ck('holiday shows',/independence|4th|fourth/i.test(r.b),r.b);await clk('[data-s=cleanCal]');await W(150);r=await wk();ck('Clean Calendar hides it',!/independence|4th of|fourth/i.test(r.b)&&r.m===6,r.b);
 await E(`{const d=isoD(new Date());S.orders[4].date=d;S.orders[4].customer="Quote Person";S.orders[1].date=d;S.orders[1].customer="Booked Person";S.settings.cleanCal=false;calJump(${Y},new Date().getMonth())};0`);await W(150);r=await wk();ck('back to this week, quote shows',/Quote Person/.test(r.b)&&/Booked Person/.test(r.b),r.b);await pic('week');
 const print=async()=>{await E(`window.__h="";window.open=()=>({document:{write(h){window.__h=h},close(){}},close(){}});0`);await clk('[data-a="calPrint"]');return p.evaluate(()=>window.__h)};
 let H=await print();ck('print has the quote',/Quote Person/.test(H)&&/Faded entries/.test(H));
 await clk('[data-s=calHideQ]');await W(150);r=await wk();ck('Hide Unbooked Quotes in Week View',!/Quote Person/.test(r.b)&&/Booked Person/.test(r.b),r.b);H=await print();ck('and in Print',!/Quote Person/.test(H)&&/Booked Person/.test(H)&&!/Faded entries/.test(H));
 await E(`calWk=false;calJump(${Y},11);0`);H=await print();ck('month print: holidays on',/Christmas/.test(H));await clk('[data-s=cleanCal]');await W(100);H=await print();ck('month print: Clean Calendar hides them',!/class="h">/.test(H)&&!/Christmas/.test(H));
 await E(`calJump(${Y+1},2);0`);await clk('[data-a=calView][data-v=week]');await W(100);r=await wk();ck('Month View to Week View keeps the month',r.m===2&&r.y===Y+1,r);
 // books
 await E(`{const t=todayISO();S.draws=Array.from({length:11},(_,i)=>({id:"d"+i,amount:100+i,date:addDays(t,-i),note:"n"+i}));S.taxSent=[{id:"tx",date:t,thru:t,amount:42.5}];const o=S.orders[0];o.status="Completed";o.date=t;o.handoff="Delivered";o.tripMiles=20;S.trips=[]};0`);
 const mi=v=>E(`S.settings.autoMiles=${v};opRows().find(x=>x.o.id===S.orders[0].id).mi`);
 const off=await mi(false);ck('delivery miles stay when auto-mileage is off',off>10,off);ck('logging by hand replaces the estimate',await E(`S.trips=[{id:"t",date:todayISO(),miles:10,orderId:S.orders[0].id}];Math.abs(opRows().find(x=>x.o.id===S.orders[0].id).mi*2-${off})<.02`));
 await E('S.trips=[];S.settings.autoMiles=true;S.settings.simpleMenu=false;0');await go('money');
 const has=await p.evaluate(()=>!!document.querySelector('.draws'));if(!has)for(const t of['expenses','income','accounts','settings']){await E(`monTab="${t}";render();0`);await W(150);if(await p.evaluate(()=>!!document.querySelector('.draws')))break}
 const cnt=()=>p.evaluate(()=>document.querySelectorAll('.draws .offlist li').length);ck('8 draws, then Show All',await cnt()===8);await p.evaluate(()=>{document.querySelector('#dr-note').value='typing'});await clk('[data-a=drawAll]');ck('all 11, typing kept',await cnt()===11&&await p.evaluate(()=>document.querySelector('#dr-note').value==='typing'));
 await p.evaluate(()=>document.querySelector('.draws').scrollIntoView());await pic('paid-myself');await clk('[data-a=drawAll]');ck('Show Fewer',await cnt()===8);
 share=await J('(repRange="year",booksShareData())');ck('share holds both',share.draws.length>0&&share.taxPaid.length===1,share.draws);
 await E('GVO.s="ready";GVO.st={connected:false};0');await go('vouchers');ck('voucher words',await p.evaluate(()=>{const t=document.querySelector('#main').textContent;return /Settings > Quotes & Payments > How Do People Pay You/.test(t)&&!/Preferences/.test(t)}));
 // Piper
 await go('today');ck("Piper's bag shows",await p.evaluate(()=>{const i=[...document.querySelectorAll('.pph-btn img')].find(i=>i.getClientRects().length);return !!i&&/friends\/piper/.test(getComputedStyle(i).content)}));await pic('today');await E('PiperHelp.open();0');await W(400);await pic('piper');
 ck('no errors',!x.errs.length,x.errs);
 // accountant page
 for(const[k,d]of[['full',share],['empty',{...share,draws:[],taxPaid:[]}],['old',(({draws,taxPaid,...o})=>o)(share)]]){const q=await x.ctx.newPage(),er=[];q.on('pageerror',e=>er.push(e.message));await x.ctx.route(/shop_books_share_get/,r=>r.fulfill({contentType:'application/json',headers:{'access-control-allow-origin':'*','access-control-allow-headers':'*'},body:JSON.stringify({data:d,created:new Date(),expires:new Date(Date.now()+864e5)})}));
  await q.goto('http://localhost:8765/books.html?t=11111111-1111-1111-1111-111111111111');await q.waitForTimeout(600);const t=await q.evaluate(()=>document.body.innerText);
  ck('accountant page '+k,!er.length&&(k==='old'?!/Paid Myself|Sales Tax Paid/.test(t):/Paid Myself/.test(t)&&/Sales Tax Paid/.test(t)&&(k==='full'?/42\.50/.test(t):/Nothing recorded/.test(t))),[er,t.slice(0,200)]);if(k==='full')await q.screenshot({path:`${D}/${N}-accountant.png`,fullPage:true});await q.close();await x.ctx.unroute(/shop_books_share_get/)}
 await x.b.close()}console.log(`${pass} ok, ${fail} failed`);process.exit(fail?1:0)})().catch(e=>{console.error(e);process.exit(1)});
