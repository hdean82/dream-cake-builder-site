const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const U='http://localhost:8765/';
// 1 tour on phone
let p=await b.newPage({viewport:{width:400,height:760},deviceScaleFactor:3});
await p.goto(U+'help.html',{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.PiperHelp&&PiperHelp.tour,{timeout:30000});
await p.evaluate(()=>PiperHelp.tour());await p.waitForTimeout(1500);await p.screenshot({path:'tour.png'});
await p.close();
// 3 help page
p=await b.newPage({viewport:{width:520,height:820},deviceScaleFactor:2});await p.goto(U+'help.html',{waitUntil:'domcontentloaded'});await p.waitForTimeout(2500);
await p.evaluate(()=>{try{localStorage.setItem('pph-hi','1')}catch(e){}});await p.reload();await p.waitForTimeout(2500);await p.screenshot({path:'help.png'});await p.close();
// 4 meet piper
p=await b.newPage({viewport:{width:1100,height:900},deviceScaleFactor:2});await p.goto(U+'index.html',{waitUntil:'domcontentloaded'});await p.waitForTimeout(2500);
const s=await p.$('section#piper');await s.scrollIntoViewIfNeeded();await p.waitForTimeout(1200);const bb=await s.boundingBox();console.log('piper sec',bb);await s.screenshot({path:'meet.png'});await p.close();
// 2 + 5 studio
p=await b.newPage({viewport:{width:1180,height:820},deviceScaleFactor:1});
await p.goto(U+'studio.html',{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.__dcsPiperDo&&window.__dcsPiperCake,{timeout:90000});await p.waitForTimeout(4000);
try{await p.getByText('Skip',{exact:true}).click({timeout:3000})}catch(e){console.log('no skip')}
console.log(await p.evaluate(()=>window.__dcsPiperDo([{do:'addTier'}])));await p.waitForTimeout(3000);
console.log(await p.evaluate(()=>window.__dcsPiperDo([{do:'color',tier:1,color:'#f7a8c8'},{do:'decor',tier:1,key:'rose',count:5,color:'#ec5f9b',layout:'crown'},{do:'border',tier:2,edge:'bottom',key:'pearls'}])));
await p.waitForTimeout(12000);console.log(await p.evaluate(()=>window.__dcsPiperCake()));
await p.screenshot({path:'doit.png',clip:{x:0,y:0,width:1180,height:820}});
try{await p.locator('text=Decor').first().click({timeout:3000})}catch(e){console.log('no decor tab')}
await p.waitForTimeout(3000);await p.screenshot({path:'decor.png',clip:{x:0,y:0,width:1180,height:820}});
await b.close()})().catch(e=>{console.error(e);process.exit(1)});
