const {chromium}=require('playwright'),fs=require('fs');
const ALL='boutique classic editorial soft modern whimsy rustic minimal luxe pastel garden coastal retro parisian bubblegum cocoa berry citrus marble vintage gingham candy atelier midnight farmhouse painted patisserie whipped dollhouse teacake tilework'.split(' ');
const V=['','gallery','flavors','guides','about','reviews','faq','servings','dates','order'];
const W={390:844,820:1180,1280:900};
const [sh,n]=[+process.argv[2],+process.argv[3]];
const jobs=[];for(const t of ALL)for(const v of V)for(const w in W)jobs.push([t,v,+w]);
const mine=jobs.filter((_,i)=>i%n===sh);
const measure=()=>{const R={},de=document.documentElement;R.h=de.scrollHeight;R.over=de.scrollWidth-innerWidth;R.title=document.title;
 R.broken=[...document.images].filter(i=>i.complete&&!i.naturalWidth&&i.getAttribute('src')&&i.getClientRects().length).map(i=>i.src.slice(-80));
 R.noalt=[...document.images].filter(i=>!i.hasAttribute('alt')).length;
 const vis=e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return r.width>1&&r.height>1&&s.visibility!=='hidden'&&+s.opacity>.05&&!e.closest('[aria-hidden=true]')};
 const lum=c=>{const f=c.map(x=>{x/=255;return x<=.03928?x/12.92:((x+.055)/1.055)**2.4});return .2126*f[0]+.7152*f[1]+.0722*f[2]};
 const rgb=s=>(s.match(/[\d.]+/g)||[]).map(Number);
 const small={},low=[],clip=[],fonts={},off=[];
 const tw=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let nd;
 while(nd=tw.nextNode()){const t=nd.data.trim();if(t.length<2)continue;const e=nd.parentElement;if(!e||/SCRIPT|STYLE|NOSCRIPT|OPTION/.test(e.tagName)||!vis(e))continue;const s=getComputedStyle(e),fs=parseFloat(s.fontSize);
  const f=s.fontFamily.split(',')[0].replace(/["']/g,'');fonts[f]=(fonts[f]||0)+t.length;
  if(fs<12)small[fs.toFixed(1)+' '+t.slice(0,28)]=1;
  const r=e.getBoundingClientRect();if(r.right>innerWidth+2&&s.position!=='fixed'&&!e.closest('.marq'))off.push(t.slice(0,30));
  if((s.overflow!=='visible'||s.textOverflow==='ellipsis')&&(e.scrollWidth>e.clientWidth+2)&&e.clientWidth)clip.push(t.slice(0,40));
  let b=e,bg=null;while(b){const q=getComputedStyle(b);if(q.backgroundImage!=='none'){bg='img';break}const c=rgb(q.backgroundColor);if(c.length>=3&&(c[3]===undefined||c[3]>.95)){bg=c;break}if(c[3]>0){bg='img';break}b=b.parentElement}
  if(bg===null)bg=[255,255,255];if(bg!=='img'){const c=rgb(s.color);if(c[3]===undefined||c[3]>.95){const a=lum(c),d=lum(bg),k=(Math.max(a,d)+.05)/(Math.min(a,d)+.05),big=fs>=24||(fs>=18.6&&+s.fontWeight>=700);if(k<(big?3:4.5))low.push(k.toFixed(2)+' '+fs+'px '+t.slice(0,32))}}}
 R.small=Object.keys(small).slice(0,15);R.low=[...new Set(low)].slice(0,15);R.clip=[...new Set(clip)].slice(0,8);R.off=[...new Set(off)].slice(0,8);R.fonts=fonts;
 R.tap=innerWidth<500?[...new Set([...document.querySelectorAll('a[href],button,select,input:not([type=hidden])')].filter(vis).filter(e=>{const r=e.getBoundingClientRect();return r.height<30&&!e.closest('p')}).map(e=>Math.round(e.getBoundingClientRect().height)+' '+(e.innerText||e.id||e.type||'').trim().slice(0,25)))].slice(0,12):[];
 R.secs=[...document.querySelectorAll('main>section,main section')].map(s=>s.className).slice(0,25);R.h1=[...document.querySelectorAll('h1')].map(e=>e.innerText.slice(0,60));R.words=[...document.querySelectorAll('h1,h2,h3,.btn')].map(e=>e.innerText.trim().slice(0,50)).slice(0,50);return R};
(async()=>{const b=await chromium.launch(),out=[];let k=0;
 const work=async()=>{while(k<mine.length){const [t,v,w]=mine[k++],r={t,v:v||'home',w,err:[],bad:[]};const c=await b.newContext({viewport:{width:w,height:W[w]},isMobile:w<900,hasTouch:w<900,deviceScaleFactor:1});const p=await c.newPage();
  p.on('pageerror',e=>r.err.push('PAGE '+e.message.slice(0,160)));p.on('console',m=>{if(m.type()==='error')r.err.push(m.text().slice(0,160))});p.on('response',q=>{if(q.status()>=400)r.bad.push(q.status()+' '+q.url().slice(0,120))});
  try{await p.goto(`https://www.dreamcakebuilder.com/site?shop=demo&tpl=${t}&o=zz:1${v?'&v='+v:''}`,{waitUntil:'load',timeout:40000});await p.waitForTimeout(1200);
   await p.evaluate(async()=>{for(let y=0;y<document.documentElement.scrollHeight;y+=700){scrollTo(0,y);await new Promise(r=>setTimeout(r,90))}scrollTo(0,0)});await p.waitForTimeout(700);
   Object.assign(r,await p.evaluate(measure));await p.screenshot({path:`shots/${t}_${r.v}_${w}.jpg`,type:'jpeg',quality:80,fullPage:true,timeout:30000})}catch(e){r.fail=e.message.slice(0,200)}
  out.push(r);await c.close();fs.writeFileSync(`data/${sh}.json`,JSON.stringify(out))}};
 await Promise.all([work(),work()]);await b.close();console.log('done',out.length,out.filter(x=>x.fail).length)})();
