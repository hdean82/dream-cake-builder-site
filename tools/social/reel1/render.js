const { chromium } = require('/opt/npm-tools/node_modules/playwright');const fs=require('fs');
const [a,b,dir]=[+process.argv[2],+process.argv[3],process.argv[4]];fs.mkdirSync(dir,{recursive:true});
(async()=>{const br=await chromium.launch();const p=await br.newPage({viewport:{width:1080,height:1920},deviceScaleFactor:1});
await p.goto('file:///tmp/reel/reel.html');await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(500);
let n=0;for(let f=Math.round(a*30);f<Math.round(b*30);f++){await p.evaluate(t=>setT(t),f/30/1.3);await p.screenshot({path:`${dir}/${String(n++).padStart(4,'0')}.jpg`,type:'jpeg',quality:92})}
await br.close();console.log(dir,n)})();
