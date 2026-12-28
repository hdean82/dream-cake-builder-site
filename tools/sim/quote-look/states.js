// Every kind of quote and invoice on quote.html, with made-up data. Compares words, buttons and links with an older copy, and looks for sideways scroll, small words and weak contrast.
// node tools/sim/server.js & then: node tools/sim/quote-look/states.js <folder> [older quote.html] [only,names]
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),O=path.resolve(process.argv[2]||'.')+'/',OLD=process.argv[3]&&process.argv[3]!=='-'?fs.readFileSync(process.argv[3],'utf8'):null,ONLY=(process.argv[4]||'').split(',').filter(Boolean),R=path.join(__dirname,'../../../');
const T='11111111-1111-4111-8111-111111111111',HD={'access-control-allow-origin':'*','access-control-allow-headers':'*'};
const D=x=>({kind:'quote',title:'Quote',no:1042,biz:'Sugar & Bloom Cakery',slug:'sugar-bloom',contact:'hello@example.com · (555) 010-0100',customer:'Marisol Vega',first:'Marisol',last:'Vega',date:'Saturday, January 16, 2027',iso:'2027-01-16',time:'2:00 PM',t24:'14:00',event:'Birthday',handoff:'Pickup',address:'12 Baker Street',validLabel:'Valid Until',validDate:'December 30, 2026',accent:'#c12c7e',
items:[{title:'Movie Night Cake',qty:'1',price:'$245.00',total:'$245.00',lines:['6" Tier','Flavor: Chocolate','Filling: Ganache','8" Tier','Flavor: Vanilla','Filling: Strawberry']},{title:'Cupcakes, 1 Dozen',qty:'1',price:'$36.00',total:'$36.00',lines:['Lemon with raspberry']}],sub:'$281.00',tax:'$20.00',total:'$301.00',depLabel:'Deposit to Book',dep:'$150.50',bal:'$301.00',images:['p1'],addons:[],
contract:{n:'Standard Order Contract',h:'Your deposit holds your date. Final payment is due before pickup. Please ask for changes in writing.',key:'k'},policies:[{t:'Cancellation Policy',h:'Cancel 14 days before for a full refund.'}],terms:'All cakes are made in a home kitchen.',footer:'Thank you for letting us bake for you!',...x});
const Q=(d,x)=>({doc:D(d),status:'sent',needs_contract:false,words:'x',expired:false,responder_name:null,...x}),INV={kind:'invoice',title:'Invoice',depLabel:'Deposit Due',stage:'Confirmed'},YES={status:'approved',responded_at:'2026-12-20T15:00:00Z',responder_name:'Marisol Vega',signed:true,has_copy:true};
const DES={name:'Movie Night',servings:'38',rev:'2',words:[['Front','Happy Birthday Lanyah']]},SCH=[{label:'Deposit',amt:15050,due:'2026-12-28',got:15050},{label:'Second Payment',amt:7525,due:'2027-01-05',got:0},{label:'Final Payment',amt:7525,due:'2027-01-12',got:0}];
const S={
 contract:{q:Q({},{needs_contract:true}),pay:{enabled:true,deposit:15050,balance:30100}},
 typed:{q:Q({},{needs_contract:true}),act:async p=>{await p.click('[data-sg=type]');await p.waitForTimeout(700)}},
 code:{q:Q({},{needs_contract:true}),act:async p=>{await p.click('[data-sg=type]');await p.check('#a-terms');await p.click('[data-act=approve]');await p.click('#cFirst');await p.waitForSelector('#cIn')}},
 design:{q:Q({design:DES,images:['p1','p2'],contract:null,addons:[{name:'Sparkler Candles',price:'$8.00'},{name:'Gold Cake Topper',price:'$15.00'}],allergens:['Tree Nuts','Eggs'],notes:'Party theme: Movie Night',msgs:[{at:'2026-12-18T15:00:00Z',ch:'Email',text:'Can we do popcorn on top?'}]},{last_msg:{at:'2026-12-19T15:00:00Z',msg:'Could the stars be gold?'}})},
 again:{q:Q({design:DES,total:'$325.00'},{again:true,needs_contract:true,terms:{total:'$301.00',date:'Friday, January 15, 2027'}})},
 nodep:{q:Q({dep:'$0.00',bal:'$301.00'})},
 nodep_yes:{q:Q({dep:'$0.00',bal:'$301.00'},YES)},
 approved:{q:Q({},YES),pay:{enabled:true,deposit:15050,balance:30100}},
 approved_sched:{q:Q({...INV,paid:'$150.50',bal:'$150.50',sched:SCH,payNote:'Card, Zelle or cash.',paypal:'sugarbloom'},YES),pay:{enabled:true,balance:15050,tips:true}},
 paid:{q:Q({...INV,paid:'$301.00',bal:'$0.00',dep:'$0.00'},YES),pay:{enabled:false}},
 justpaid:{q:Q({...INV,sched:SCH,dep:'$0.00'},YES),pay:{enabled:true,balance:15050,paid:15050}},
 declined:{q:Q({},{status:'declined',responded_at:'2026-12-20T15:00:00Z'})},
 expired:{q:Q({validDate:'December 1, 2026'},{expired:true})},
 cancelled:{q:Q({...INV,cancelled:{at:'2026-12-20',note:'We are sorry, this order was cancelled. Your deposit was sent back.'},moves:[['Paid','$150.50'],['Refunded','−$150.50']],bal:'$0.00'},YES)},
 invoice:{q:Q({...INV,stage:'Ready',handoff:'Delivery',address:'48 Garden Lane',dlv:{place:'Venue',contact:'Dana Whitlock · (555) 010-0111'},fee:'$25.00',cards:['p2'],images:['p1','p2'],rentals:[{t:'Gold Cake Stand',due:'Jan 18',dep:'$40.00'}],payNote:'Card, Zelle or cash.',payLink:'https://example.com/pay',balBy:'2027-01-12'},{status:'sent'}),pay:{enabled:true,balance:30100,tips:true}},
 newprice:{q:Q({...INV,total:'$325.00',bal:'$325.00',design:DES},{new_design:true,terms:{total:'$301.00',date:'Saturday, January 16, 2027'}})},
 done:{q:Q({...INV,stage:'Completed',paid:'$301.00',bal:'$0.00',dep:'$0.00',review:'https://www.dreamcakebuilder.com/review?shop=x'},YES)},
 cake3:{q:Q({...INV,items:[{title:'3-Tier Round Cake',qty:'1',price:'$345.00',total:'$345.00',lines:['4" Tier','Cake Flavor: Fiesta','6" Tier','Cake Flavor: Fiesta','8" Tier','Cake Flavor: Fiesta']}]},{status:'sent'})},
 cake_mix:{q:Q({...INV,items:[{title:'3-Tier Round Cake',qty:'1',price:'$345.00',total:'$345.00',lines:['4" Tier','Cake Flavor: Fiesta','Filling: Buttercream','6" Tier','Cake Flavor: Vanilla','Filling: Strawberry','8" Tier','Cake Flavor: Chocolate','Filling: Buttercream']},{title:'2-Tier Square Cake',qty:'1',price:'$200.00',total:'$200.00',lines:['6" Tier','Cake Flavor: <b>Lemon</b>','Fondant','Note: Nut free please, and keep the board plain','8" Tier','Frosting: Buttercream']}]},{status:'sent'})},
 ship:{q:Q({handoff:'Shipped',address:'48 Willow Lane, Tupelo, MS'})},
 ship_ready:{q:Q({...INV,stage:'Ready',handoff:'Shipped',address:'48 Willow Lane, Tupelo, MS'},YES),pay:{enabled:true,balance:30100}},
 ship_done:{q:Q({...INV,stage:'Completed',handoff:'Shipped',address:'48 Willow Lane, Tupelo, MS',paid:'$301.00',bal:'$0.00',dep:'$0.00'},YES)},
 ai_only:{q:Q({ai:['p1']},{})},
 ai_mix:{q:Q({...INV,images:['p1','p2'],ai:['p1']},{})},
 ai_design:{q:Q({design:DES,images:['p1','p2'],ai:['p1']},{})},
 gone:{q:null},
 c_gold:{q:Q({accent:'#775b29'},{needs_contract:true}),pay:{enabled:true,deposit:15050,balance:30100}},
 c_palepink:{q:Q({...INV,accent:'#f4a4c0',stage:'Baking',sched:SCH,design:DES,rentals:[]},{needs_contract:true})},
 c_yellow:{q:Q({accent:'#ffe45c'},{needs_contract:true})},
 c_orange:{q:Q({accent:'#e98a3c'},YES),pay:{enabled:true,deposit:15050,balance:30100}},
 c_pickedpink:{q:Q({accent:'#c22c7e'},{needs_contract:true})}};
(async()=>{const b=await chromium.launch();
const run=async(n,w,old,print)=>{const s=S[n],c=await b.newContext({viewport:{width:w,height:900},isMobile:w<500,hasTouch:w<500,deviceScaleFactor:1,reducedMotion:'reduce'}),p=await c.newPage(),errs=[];await p.clock.setFixedTime(new Date('2026-12-23T16:00:00Z'));p.on('pageerror',e=>errs.push(e.message));
 await p.route(/supabase/,r=>{const u=r.request().url(),m=r.request().method(),j=x=>r.fulfill({status:200,contentType:'application/json',headers:HD,body:JSON.stringify(x)});if(m==='OPTIONS')return j({});
  if(u.includes('/object/sign/'))return j([{path:'p1',signedURL:'/pic1'},{path:'p2',signedURL:'/pic2'}]);if(/pic[12]$/.test(u))return r.fulfill({status:200,contentType:'image/webp',headers:HD,body:fs.readFileSync(R+'assets/home/real/movie.webp')});
  if(u.includes('shop_quote_view'))return j(s.q);if(u.includes('sign_code_info'))return j({ok:false,to:'m•••@example.com'});if(u.includes('reviews_public'))return j({reviews:[{rating:5,name:'Dana',body:'Best cake we ever had.'}]});if(u.includes('shop-pay'))return j(s.pay||{enabled:false});if(u.includes('shop-notify'))return j({sent:true});return j(null)});
 if(old)await p.route(/\/quote\.html/,r=>r.fulfill({contentType:'text/html',body:OLD}));
 await p.goto('http://localhost:8765/quote.html?t='+T);await p.waitForFunction(()=>!/Loading/.test(document.getElementById('app').textContent));await p.waitForTimeout(900);if(s.act)await s.act(p);await p.evaluate(()=>document.fonts.ready);
 const info=await p.evaluate(()=>{const vis=e=>{const r=e.getBoundingClientRect(),c=getComputedStyle(e);return r.width>0&&r.height>0&&c.visibility!=='hidden'},root=document.querySelector('main'),px=s=>{const m=s.match(/[\d.]+/g).map(Number);return m.length>3?m:[...m.slice(0,3),1]},L=c=>c.slice(0,3).map(v=>v/255).map(v=>v<=.03928?v/12.92:((v+.055)/1.055)**2.4).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);
  const small=new Set(),weak=new Set(),w=document.createTreeWalker(document.body,4);let t;while(t=w.nextNode()){const e=t.parentElement;if(!t.data.trim()||!vis(e)||/SCRIPT|STYLE/.test(e.tagName)||e.closest('.dcb-bug,[class^=dcb]'))continue;const c=getComputedStyle(e),f=parseFloat(c.fontSize);if(f<15)small.add(f+' '+t.data.trim().slice(0,30));let a=e,bg=[255,255,255];while(a){const g=px(getComputedStyle(a).backgroundColor);if(g[3]>.9){bg=g;break}a=a.parentElement}const x=L(px(c.color)),y=L(bg),k=(Math.max(x,y)+.05)/(Math.min(x,y)+.05);if(k<4.5&&!e.closest(':disabled'))weak.add(k.toFixed(1)+' '+t.data.trim().slice(0,30))}
  return{text:root.innerText.replace(/\s+/g,' ').trim().toLowerCase(),btn:[...document.querySelectorAll('main :is(button,a,input,textarea,canvas,summary,img)')].filter(vis).map(e=>e.tagName+':'+(e.innerText||e.id||e.alt||'').replace(/\s+/g,' ').trim().toLowerCase()+(e.href||'')),side:document.documentElement.scrollWidth-innerWidth,small:[...small],weak:[...weak],tap:[...document.querySelectorAll('main :is(button,a.btn,summary)')].filter(vis).filter(e=>e.getBoundingClientRect().height<40&&e.id!=='sigClear').map(e=>e.innerText)}});
 if(!old){await p.screenshot({path:`${O}${n}-${w}.png`,fullPage:true});if(print)await p.pdf({path:`${O}${n}.pdf`,format:'Letter',printBackground:true,margin:{top:'0.5in',bottom:'0.5in',left:'0.5in',right:'0.5in'}})}
 await c.close();return{...info,errs}};
const jobs=Object.keys(S).filter(n=>!ONLY.length||ONLY.includes(n)).flatMap(n=>[390,1280].map(w=>[n,w]));let bad=0;const work=async()=>{let j;while(j=jobs.shift()){const[n,w]=j;try{const a=await run(n,w,false,w===1280),o=OLD?await run(n,w,true):null,f=[];
 if(a.errs.length)f.push('errors '+a.errs);if(a.side>0)f.push('sideways '+a.side);if(a.small.length)f.push('small '+a.small.join(' | '));if(a.weak.length)f.push('weak '+a.weak.join(' | '));if(a.tap.length)f.push('low buttons '+a.tap.join(' | '));
 if(o){if(o.text!==a.text)f.push('WORDS DIFFER');if(o.btn.join('\n')!==a.btn.join('\n'))f.push('BUTTONS DIFFER old '+o.btn.filter(x=>!a.btn.includes(x))+' new '+a.btn.filter(x=>!o.btn.includes(x)))}
 if(f.length)bad++;console.log(f.length?'LOOK':'ok  ',n,w,f.join('\n       '))}catch(e){bad++;console.log('FAIL',n,w,e.message.split('\n')[0])}}};
await Promise.all(Array.from({length:6},work));await b.close();console.log(bad?bad+' to look at':'ALL OK')})();
