// The totals on quote.html (deposit due, what is left after it) and where signing takes the customer next. Made-up data, nothing real is called.
// node tools/sim/server.js & then: node tools/sim/quote-look/totals-page.js
const {chromium}=require('playwright'),T='11111111-1111-4111-8111-111111111111',H={'access-control-allow-origin':'*','access-control-allow-headers':'*'};let bad=0;const ok=(t,v,x)=>{if(!v)bad++;console.log(v?'ok  ':'FAIL',t,v?'':JSON.stringify(x)||'')};setTimeout(()=>{console.log('TIMEOUT');process.exit(1)},55000).unref();
const D=x=>({kind:'quote',title:'Quote',no:7,biz:'Test Bakery',customer:'Marisol Vega',first:'Marisol',last:'Vega',date:'January 16, 2027',iso:'2027-01-16',time:'2:00 PM',handoff:'Pickup',items:[{title:'Cake',qty:'1',price:'$240.00',total:'$240.00',lines:[]}],sub:'$240.00',total:'$240.00',depLabel:'Deposit to Book',dep:'$120.00',bal:'$240.00',images:[],addons:[],policies:[],...x}),on={enabled:true,deposit:12000,balance:24000},no={enabled:false};
const DUE='Deposit Due Today',REM='Remaining Balance (After Deposit)',EST='Estimated Remaining Balance',BAL='Balance Due';
// name, quote, payment, rows expected (null = must not show), then where signing lands
const C=[
['half',D(),on,{[DUE+' (50%)']:'$120.00',[EST]:'$120.00',[REM]:null,[BAL]:null}],
['a third, no even percent',D({dep:'$80.55'}),{...on,deposit:8055},{[DUE]:'$80.55',[EST]:'$159.45'}],
['thousands',D({total:'$1,240.50',bal:'$1,240.50',dep:'$310.13'}),on,{[DUE+' (25%)']:'$310.13',[EST]:'$930.37'}],
['no deposit',D({dep:'$0.00'}),{enabled:true,deposit:0,balance:24000},{[DUE]:null,[REM]:null,[BAL]:'$240.00'},'pay'],
['paid in full up front',D({full:true}),{enabled:true,deposit:0,balance:24000},{[DUE]:null,[REM]:null,[BAL]:'$240.00'}],
['some paid before, no percent',D({paid:'$40.00',bal:'$200.00',dep:'$80.00'}),{enabled:true,deposit:8000,balance:20000},{[DUE]:'$80.00',[EST]:'$120.00'}],
['deposit just paid online',D(),{enabled:true,deposit:0,balance:12000,paid:12000},{[DUE]:null,[REM]:null,[BAL]:'$120.00'},0,{status:'approved'}],
['part of the deposit paid online',D(),{enabled:true,deposit:7000,balance:19000,paid:5000},{[DUE]:'$70.00',[REM]:'$120.00'},0,{status:'approved'}],
['order, not a quote',D({kind:'invoice',title:'Invoice',depLabel:'Deposit Due',stage:'Confirmed'}),on,{[DUE]:'$120.00',[REM]:'$120.00',[EST]:null,[BAL]:null},0,{status:'approved'}],
['expired',D(),on,{[DUE]:null,'Deposit (50%)':'$120.00',[EST]:'$120.00'},0,{expired:true}],
['approved, deposit not paid yet',D(),on,{[DUE]:'$120.00',[REM]:'$120.00',[EST]:null,[BAL]:null},0,{status:'approved'}],
['cancelled',D({cancelled:{note:''},bal:'$0.00'}),no,{[DUE]:null,[REM]:null,[BAL]:'$0.00'},0,{status:'approved'}],
['owed back',D({kind:'invoice',bal:'-$20.00',dep:'$0.00',stage:'Confirmed'}),no,{[REM]:null,[BAL]:'-$20.00'},0,{status:'approved'}],
['signing goes to Pay',D(),on,{},'pay'],
['signing goes to PayPal',D({paypal:'testbakery'}),no,{},'pay'],
['signing goes to How to Pay',D({payNote:'Zelle or cash.'}),no,{},'how'],
['no way to pay set: stays on the approved note',D(),no,{},'note'],
['asked for an add-on: stays on the approved note',D({addons:[{name:'Candles',price:'$8.00'}]}),on,{},'note'],
['no last name: asked in the signature part',D({customer:'Marisol',last:''}),on,{},'name']];
(async()=>{const b=await chromium.launch(),jobs=C.flatMap(c=>[390,1280].map(w=>[c,w]));await Promise.all(Array.from({length:5},async()=>{let j;while(j=jobs.shift()){const[[n,doc,pay,rows,go,x],w]=j,t=w+' '+n,c=await b.newContext({viewport:{width:w,height:844},isMobile:w<900,hasTouch:w<900,reducedMotion:'reduce'}),p=await c.newPage(),er=[];let sent=null;p.setDefaultTimeout(8000);p.on('pageerror',e=>er.push(e.message));
 await p.route(/^https?:\/\/(?!localhost)/,r=>{const u=r.request().url(),y=z=>r.fulfill({contentType:'application/json',headers:H,body:JSON.stringify(z)});if(!/supabase/.test(u))return r.abort();if(r.request().method()==='OPTIONS')return y({});if(/quote_view/.test(u))return y({doc,status:'sent',needs_contract:false,expired:false,words:'x',...x});if(/quote_approve/.test(u)){sent=r.request().postDataJSON();return y({status:'approved'})}if(/shop-pay/.test(u))return y(pay);if(/square/.test(u))return y(no);return y(null)});
 try{await p.goto('http://localhost:8765/quote.html?t='+T);await p.waitForSelector('#balAmt');await p.waitForTimeout(600);
 const got=()=>p.evaluate(()=>Object.fromEntries([...document.querySelectorAll('.dtot .kv')].filter(e=>e.offsetParent).map(e=>[e.children[0].innerText.replace(/\s+/g,' ').trim(),e.children[1].innerText.trim()])));
 const g=await got();for(const[k,v]of Object.entries(rows))ok(`${t}: ${k} ${v||'not shown'}`,v===null?!Object.keys(g).some(q=>q===k||k===DUE&&q.startsWith(DUE)):g[k]===v,g);
 ok(t+': fits',await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&[...document.querySelectorAll('.dtot .kv')].filter(e=>e.offsetParent).every(e=>e.children[1].getBoundingClientRect().right<=e.getBoundingClientRect().right+1)));
 ok(t+': label in one size',await p.evaluate(()=>[...document.querySelectorAll('#balLbl *')].every(e=>getComputedStyle(e).fontSize===getComputedStyle(e.parentNode).fontSize&&getComputedStyle(e).fontFamily===getComputedStyle(e.parentNode).fontFamily)));

 const big=await p.evaluate(()=>[...document.querySelectorAll('.dtot .kv')].filter(e=>e.offsetParent&&parseFloat(getComputedStyle(e.children[1]).fontSize)>20).map(e=>e.id)),dep=await p.isVisible('#depRow');ok(t+': one big number, the one to pay',big.join()===(dep?'depRow':'balRow'),big);
 if(dep)ok(t+': what is left looks like Subtotal',await p.evaluate(()=>{const s=e=>{const c=getComputedStyle(e);return[c.fontSize,c.fontWeight,c.fontFamily].join()},a=document.querySelector('.dtot .kv'),b=document.querySelector('#balRow');return s(a.children[0])===s(b.children[0])&&s(a.children[1])===s(b.children[1])}));
 if(go){if(go==='name'){ok(t+': shown',await p.isVisible('.sigwrap #a-last')&&!await p.locator('#sgAs').count());await p.click('[data-act=approve]');ok(t+': says so',/last name/.test(await p.innerText('#a-out')));await p.fill('#a-last','Vega')}else ok(t+': name not asked again',!await p.isVisible('#a-first')&&/Signing as Marisol Vega/.test(await p.innerText('#sgAs')));
  if(doc.addons.length)await p.check('.adon');await p.click('[data-sg=type]');await p.waitForSelector('#sgName');await p.click('[data-act=approve]');await p.waitForSelector('.state.ok');await p.waitForTimeout(1300);
  if(pay.deposit){const g=await got();ok(t+': signed, so no percent and no estimate',g[DUE]==='$120.00'&&g[REM]==='$120.00'&&!(EST in g),g)}const see=q=>p.evaluate(q=>{const e=document.querySelector(q);if(!e||!e.offsetParent)return false;const r=e.getBoundingClientRect();return r.top>=0&&r.top<innerHeight-40},q),step=await p.locator('#payNext').count();
  ok(t+': lands right',go==='note'?!step&&await see('.state.ok'):step===1&&await see('#payNext')&&await see(go==='how'?'#howPay':'#payBox [data-pay],#payBox .ppbox a'),step);ok(t+': their name is sent',sent&&sent.p_name==='Marisol Vega',sent&&sent.p_name)}
 ok(t+': no errors',!er.length,er)}catch(e){ok(t,false,e.message.slice(0,200))}await c.close()}}));
await b.close();console.log(bad?bad+' FAILED':'ALL OK');process.exit(bad?1:0)})();
