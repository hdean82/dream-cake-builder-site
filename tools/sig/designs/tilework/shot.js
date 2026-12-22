/* node shot.js OUT : every customer page at 390 and 1280, plus the editor. */
const{chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path'),out=process.argv[2]||'.';
const ty={html:'text/html',js:'text/javascript',css:'text/css',webp:'image/webp'};
const srv=http.createServer((q,r)=>{const f=path.join(__dirname,q.url.split('?')[0]==='/'?'index.html':q.url.split('?')[0]);fs.readFile(f,(e,d)=>{r.writeHead(e?404:200,{'content-type':ty[f.split('.').pop()]||'text/plain'});r.end(d)})}).listen(0,async()=>{
 const u='http://localhost:'+srv.address().port,b=await chromium.launch();
 await Promise.all([390,1280].map(async w=>{const p=await b.newPage({viewport:{width:w,height:w<500?844:860},reducedMotion:'reduce'});p.on('pageerror',e=>console.log(w,'ERR',e.message));p.on('console',m=>m.type()==='error'&&console.log(w,m.text()));
  await p.goto(u+'/#customer',{waitUntil:'networkidle'});
  for(const k of['home','about','cakes','flavors','ordering','delivery','contact','order']){await p.evaluate(k=>{const a=document.querySelector(`#site [data-go="${k}"]`);a.click()},k);
   await p.evaluate(()=>{document.body.style.cssText='height:auto';document.documentElement.style.height='auto';document.querySelector('.app').style.height='auto';document.querySelector('#stage').style.overflow='visible';document.querySelectorAll('img').forEach(i=>i.loading='eager')});
   await p.waitForTimeout(1700);const o=await p.evaluate(()=>[...document.querySelectorAll('#site *')].filter(e=>{const r=e.getBoundingClientRect();return r.right>innerWidth+1&&r.width&&!e.closest('svg')}).slice(0,4).map(e=>e.tagName+'.'+e.className));if(o.length)console.log(w,k,'wide',o);
   await p.screenshot({path:`${out}/${w}-${k}.png`,fullPage:true})}
  await p.close()}));
 for(const[w,h]of[[1440,900],[390,844]]){const p=await b.newPage({viewport:{width:w,height:h}});p.on('pageerror',e=>console.log('ed',e.message));await p.goto(u+'/#edit',{waitUntil:'networkidle'});if(w<500)await p.click('.switch [data-pane=panel]');await p.screenshot({path:`${out}/ed-${w}.png`});await p.goto(u+'/#plan');await p.waitForTimeout(300);await p.screenshot({path:`${out}/plan-${w}.png`});await p.close()}
 await b.close();srv.close()});
