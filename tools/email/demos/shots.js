// Pictures of the demo emails: node tools/email/demos/shots.js [folder for the pictures] [folder of emails]. Our www pictures come from this repo, so nothing has to be live.
// phone/desk = Apple Mail fonts; -dark = our dark colors; -backup = Georgia and Arial (Gmail, Outlook); -gmaildark = an app that flips colors by itself.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
const R=path.resolve(__dirname,'../../..'),IN=path.resolve(process.argv[3]||path.join(__dirname,'out')),O=path.resolve(process.argv[2]||path.join(R,'assets/email/demos'));
const T={'.png':'image/png','.jpg':'image/jpeg'};
(async()=>{const a=await chromium.launch(),f=await chromium.launch({args:['--blink-settings=forceDarkModeEnabled=true']});
const K=[['phone',a,390,'light',0],['phone-dark',a,390,'dark',0],['desk',a,760,'light',0],['desk-dark',a,760,'dark',0],['phone-backup',a,390,'light',1],['desk-backup',a,760,'light',1],['phone-gmaildark',f,390,'light',2]];
const L=fs.readdirSync(IN).filter(x=>/\.html$/.test(x));
await Promise.all(K.map(async([k,b,w,cs,m])=>{const c=await b.newContext({viewport:{width:w,height:700},deviceScaleFactor:2,colorScheme:cs});
 await c.route('https://www.dreamcakebuilder.com/**',r=>{const p=path.join(R,new URL(r.request().url()).pathname);return fs.existsSync(p)?r.fulfill({body:fs.readFileSync(p),contentType:T[path.extname(p)]}):r.abort()});
 const p=await c.newPage();for(const n of L){let s=fs.readFileSync(path.join(IN,n),'utf8');
 if(m)s=s.replace(/@import[^\n]*/,"@import url('https://fonts.googleapis.com/css2?family=Gelasio:ital@0;1&display=swap');").replace(/'Playfair Display',Georgia|Georgia/g,'Gelasio').replace(/'Source Sans 3',/g,'');
 else s=s.replace(/@import[^\n]*/,x=>x+"@import url('https://fonts.googleapis.com/css2?family=Gelasio:ital,wght@0,400;0,700;1,400&display=swap');").replace(/Georgia/g,'Gelasio');
 if(m===2)s=s.replace(/@media\(prefers-color-scheme:dark\)[^\n]*?\}\}/,'').replace(/<meta name="(supported-)?color-schemes?"[^>]*>/g,'').replace(/:root\{[^}]*\}/,'');
 await p.setContent(s,{waitUntil:'load'});await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(250);
 const bad=await p.evaluate(()=>{const o=[];if(document.documentElement.scrollWidth>innerWidth)o.push('WIDE '+document.documentElement.scrollWidth);document.images.length&&[...document.images].forEach(i=>i.naturalWidth||o.push('NO PICTURE '+i.src));const w=document.createTreeWalker(document.body,4);let t;while(t=w.nextNode()){const e=t.parentElement,z=parseFloat(getComputedStyle(e).fontSize);if(t.data.trim()&&t.data!=='\u00a0'&&z<15&&e.offsetHeight>1)o.push('SMALL '+z+' '+t.data.slice(0,20))}return o});
 if(bad.length)console.log(n,k,bad.join(' | '));
 await p.screenshot({path:path.join(O,n.replace('.html','-')+k+'.jpg'),type:'jpeg',quality:82,fullPage:true})}await c.close()}));await a.close();await f.close()})()
