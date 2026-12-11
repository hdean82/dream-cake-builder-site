const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
let p=await b.newPage({viewport:{width:390,height:720},deviceScaleFactor:2.5});await p.addInitScript(()=>localStorage.setItem('pph-hi','1'));await p.goto('http://localhost:8765/help.html',{waitUntil:'domcontentloaded'});await p.waitForTimeout(1800);await p.screenshot({path:'/tmp/soc2/help.png'});await p.close();
p=await b.newPage({viewport:{width:1180,height:820},deviceScaleFactor:1});await p.addInitScript(()=>{localStorage.setItem('pph-hi','1');localStorage.setItem('dcs-tour-done','1');localStorage.setItem('dcs-tour','1')});
await p.goto('http://localhost:8765/studio.html?theme=sig_peony',{waitUntil:'domcontentloaded'});await p.waitForTimeout(14000);await p.screenshot({path:'/tmp/soc2/studio.png',clip:{x:0,y:0,width:1180,height:820},timeout:60000});
await b.close()})()
