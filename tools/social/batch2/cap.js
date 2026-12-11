const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
// 1 chat panel
let p=await b.newPage({viewport:{width:390,height:760},deviceScaleFactor:2.5});await p.addInitScript(()=>localStorage.setItem('pph-hi','1'));
await p.goto('http://localhost:8765/help.html',{waitUntil:'domcontentloaded'});await p.waitForTimeout(1500);
await p.evaluate(()=>{PiperHelp.open();const log=document.querySelector('.pph-log');log.innerHTML='';const add=(c,h)=>{const d=document.createElement('div');d.className='pph-m '+c;d.innerHTML=h;log.appendChild(d)};
add('u','My client wants it by Friday. How do I add a rush fee?');add('p','Under the items on an order, tap Add a Rush Fee and enter the amount. It remembers your last amount, and it reminds you when the event is within 7 days.<div class="pph-rate"><span>Did This Help?</span><button type="button">Yes</button><button type="button">No</button></div>');
document.querySelector('.pph').style.maxHeight='none';document.querySelector('.pph-log').style.minHeight='0'});
await p.waitForTimeout(700);await (await p.$('.pph')).screenshot({path:'/tmp/soc2/chat.png'});await p.close();
// 2 tip card
p=await b.newPage({viewport:{width:430,height:800},deviceScaleFactor:2.5});await p.addInitScript(()=>{localStorage.setItem('pph-hi','1');const D=Date;const fixed=new D(2026,11,18,9,0,0);window.Date=class extends D{constructor(...a){if(a.length)super(...a);else super(fixed.getTime())}static now(){return fixed.getTime()}}});
await p.goto('http://localhost:8765/shop.html',{waitUntil:'domcontentloaded'});await p.waitForTimeout(3000);const el=await p.$('.pipercard');await el.scrollIntoViewIfNeeded();await p.addStyleTag({content:'.pph-btn{display:none!important}'});await p.waitForTimeout(500);await el.screenshot({path:'/tmp/soc2/tip.png'});console.log(await el.innerText());await p.close();
// 3 studio with Piper
p=await b.newPage({viewport:{width:1180,height:820},deviceScaleFactor:1.5});await p.addInitScript(()=>{localStorage.setItem('pph-hi','1');localStorage.setItem('dcs-tour-done','1');localStorage.setItem('dcs-tour','1')});
await p.goto('http://localhost:8765/studio.html?theme=sig_peony',{waitUntil:'domcontentloaded'});await p.waitForTimeout(12000);await p.screenshot({path:'/tmp/soc2/studio.png'});await p.close();
// 4 help page
p=await b.newPage({viewport:{width:390,height:720},deviceScaleFactor:2.5});await p.addInitScript(()=>localStorage.setItem('pph-hi','1'));await p.goto('http://localhost:8765/help.html',{waitUntil:'domcontentloaded'});await p.waitForTimeout(1800);await p.screenshot({path:'/tmp/soc2/help.png'});
await b.close()})()
