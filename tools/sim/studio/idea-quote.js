/* What Orders does with a cake picture from The Cake Idea. First: QUOTE=1 HAND=<file> node idea.js 1280 800, then: HAND=<file> node idea-quote.js 1280 800. Needs the repo on localhost:8765. */
const L=require('../lab.js'),fs=require('fs'),[W,H]=process.argv.slice(2).map(Number);let bad=0;const ok=(n,v,x)=>{console.log(v?'ok ':'BAD',n,v?'':JSON.stringify(x)||'');if(!v)bad++};
setTimeout(()=>{console.log('TIMEOUT');process.exit(1)},70000).unref();
(async()=>{const a=await L.artist('ideaq'+W,{width:W,height:H,biz:'Test Bakery'}),p=a.page,h=JSON.parse(fs.readFileSync(process.env.HAND,'utf8'));h.at=Date.now();
await p.route(/\/shop\.html/,r=>r.fulfill({contentType:'text/html',body:fs.readFileSync(L.REPO+'/shop.html','utf8').replace('window.dcbSiteDraft=()=>','window.__D=()=>draft;window.dcbSiteDraft=()=>')}));
await p.evaluate(x=>localStorage.setItem('dcs-shop-handoff',JSON.stringify(x)),h);await p.goto(L.BASE+'/shop.html?from=studio#new-order',{waitUntil:'load'});await p.waitForTimeout(2500);
const d=await p.evaluate(()=>__D());ok('a new quote opens',d.kind==='Quote'&&!d.id,d.kind);ok('the picture is on it and shows to the customer',(d.images||[]).length===1&&/^data:image\/jpeg/.test(d.images[0])&&d.imagesOnDoc===true);
ok('the cake is a line with its name',d.items.length===1&&d.items[0].notes===h.name&&d.items[0].price==='',d.items);ok('the plan is only in the private notes',/How to make it/.test(d.prodNotes)&&!d.notes,d.notes);
ok('the history reads right',!/\(\)/.test(JSON.stringify(d.log||[])),d.log);if(process.env.SHOT)await p.screenshot({path:process.env.SHOT,fullPage:true});
console.log(W,'idea-quote',bad?bad+' BAD':'ALL OK','errors',a.errors);await a.browser.close();process.exit(bad||a.errors.length?1:0)})().catch(e=>{console.log('FAIL',e.stack.slice(0,500));process.exit(1)});
