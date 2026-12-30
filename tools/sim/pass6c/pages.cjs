// Pass 6C checks: preview endings on a real bakery, real photos on Botanical, Warm Pantry reviews and announcement, photo pop-ups, sample labels. Pretend data only.
// Needs fx.json in the folder it runs from (see tools/sim/pass6b/pages.cjs). Pictures go to ./shots. BROWSER=path picks the browser.
const {chromium,devices}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const R=path.resolve(__dirname,'../../..'),fx=JSON.parse(fs.readFileSync('fx.json'));fs.mkdirSync('shots',{recursive:true});
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.webp':'image/webp','.json':'application/json','.png':'image/png'};
http.createServer((q,s)=>{let p=decodeURIComponent(q.url.split('?')[0]);let f=path.join(R,p);if(!path.extname(f))f+='.html';fs.readFile(f,(e,b)=>{if(e){s.writeHead(404);return s.end()}s.writeHead(200,{'content-type':T[path.extname(f)]||'application/octet-stream'});s.end(b)})}).listen(8798);
const U='http://localhost:8798';let pass=0,fail=0;const ok=(n,c,x)=>{c?pass++:fail++;console.log((c?'ok   ':'FAIL ')+n+(c?'':' :: '+JSON.stringify(x)))};
const clone=o=>JSON.parse(JSON.stringify(o));
const pic=n=>`<svg xmlns="http://www.w3.org/2000/svg" width="900" height="1200"><rect width="900" height="1200" fill="hsl(${n*47},55%,72%)"/><text x="450" y="620" font-size="130" text-anchor="middle" font-family="sans-serif">REAL ${n}</text></svg>`;
const gal=[1,2,3,4,5].map(n=>({title:'Real Cake '+n,cat:['Weddings','Birthdays'][n%2],path:'u/portfolio/real-'+n+'.svg',thumb:'u/portfolio/real-'+n+'.svg',blur:n===1}));
const REV=[{name:'Pat L.',cake:'Wedding',rating:5,body:'A real review from a real customer.'},{name:'Lee & Jo',rating:5,body:'Second real review.'}];
const TPL={atelier:'sa',confetti:'cp',pantry:'wp',botanical:'bg',nocturne:'nb',sugarbow:'sb',blushbuttercream:'bb'};
(async()=>{const b=await chromium.launch({executablePath:process.env.BROWSER||undefined});
 const mk=async(big,site,o={})=>{const c=await b.newContext(big?{viewport:{width:1280,height:850}}:{...devices['iPhone 13'],defaultBrowserType:undefined});const p=await c.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));
  await c.route(u=>!u.href.startsWith(U),async r=>{const u=r.request().url();
   if(/object\/sign\/shop-files$/.test(u)){const j=r.request().postDataJSON();return r.fulfill({contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify(j.paths.map(x=>({path:x,signedURL:'/signed/'+x})))})}
   const im=u.match(/signed\/u\/portfolio\/real-(\d+)/);if(im)return r.fulfill({contentType:'image/svg+xml',body:pic(+im[1])});
   const m=u.match(/\/rpc\/([a-z0-9_]+)/);if(!m)return r.abort();let v=clone(fx[m[1]]===undefined?null:fx[m[1]]);
   if(site){if(m[1]==='shop_site'){v.slug='real-bakery';v.business='Real Bakery';Object.assign(v.site,{design:'',heroImg:'',aboutImg:'',logoImg:'',iconImg:'',blocks:[],pages:[]},site)}
    if(m[1]==='shop_gallery_page')v=o.empty?null:{total:gal.length,items:gal,cats:[{name:'Weddings',n:2},{name:'Birthdays',n:3}]};if(m[1]==='shop_reviews_public')v={active:true,reviews:o.noRev?[]:REV}}
   r.fulfill({contentType:'application/json',body:JSON.stringify(v),headers:{'access-control-allow-origin':'*','access-control-allow-headers':'*'}})});
  await c.route('**/request.html**',r=>r.fulfill({contentType:'text/html',body:'<p>form</p>'}));return p};
 const real=async(big,site,q='',o)=>{const p=await mk(big,site,o);await p.goto(`${U}/site.html?shop=real-bakery${q}`);await p.waitForTimeout(1500);return p};
 const demo=async(big,look,q='')=>{const p=await mk(big);await p.goto(`${U}/site.html?shop=dcb-test-client&look=${look}&stock=1${q}`);await p.waitForTimeout(1500);return p};
 const imgs=p=>p.evaluate(()=>({real:document.querySelectorAll('img[src*="/signed/"]').length,stock:[...document.querySelectorAll('img[src*="/stock/"]')].map(i=>i.getAttribute('src')),body:document.body.className}));
 const full=async(p,n)=>{await p.evaluate(async()=>{for(let y=0;y<document.body.scrollHeight;y+=600){scrollTo(0,y);await new Promise(r=>setTimeout(r,60))}scrollTo(0,0)});await p.waitForTimeout(250);await p.screenshot({path:`shots/${n}.png`,fullPage:true})};
 // 1. preview endings never touch a real bakery
 for(const d of Object.keys(TPL)){const base=await real(false,{design:d}),a=await imgs(base);
  for(const q of ['&stock=1',`&look=${d}&stock=1`,'&look=confetti&stock=1','&look=boutique&stock=1&inspo=1','&look=zzz','&stock=1&draft=1&tpl=1']){const p=await real(false,{design:d},q),r=await imgs(p);ok(`${d} ${q}: same page, same photos`,r.real===a.real&&r.real>0&&r.body===a.body&&r.stock.length===a.stock.length,[a,r]);await p.context().close()}
  ok(d+' real page: no errors',!base.errs.length,base.errs);await base.context().close()}
 {const p=await real(false,{design:''},'&stock=1&look=confetti'),r=await imgs(p);ok('boutique real page keeps its photos',r.real>0&&!r.stock.length,r);await p.context().close()}
 // 2. Botanical
 for(const e of ['tasting','conservatory','pages'])for(const big of [false,true]){const p=await real(big,{design:'botanical',bgEdition:e}),r=await p.evaluate(()=>({b:[...document.querySelectorAll('.bg-banner img,.bg-window img')].filter(i=>i.getClientRects().length).map(i=>i.src),s:document.querySelectorAll('img[src*="/stock/"]').length,em:document.body.innerText.includes('Sample Photo')}));
  ok(`botanical ${e} ${big?'computer':'phone'}: own photo leads, no samples`,r.b.length===1&&/real-2/.test(r.b[0])&&!r.s&&!r.em,r);if(e==='tasting')await p.screenshot({path:`shots/botanical-real-${big?'computer':'phone'}.png`});await p.context().close()}
 {const p=await real(false,{design:'botanical',bgEdition:'tasting',heroImg:'u/portfolio/real-9.svg'});ok('botanical: a banner photo still wins',await p.evaluate(()=>/real-9/.test(document.querySelector('.bg-banner img').src)));await p.context().close()
  const q=await real(false,{design:'botanical',bgEdition:'tasting'},'',{empty:true}),r=await imgs(q);ok('botanical: no photos yet, still no samples',!r.stock.length&&!r.real,r);await q.context().close()
  const d=await demo(true,'botanical','&wv=tasting');ok('botanical sample page keeps the fern',await d.evaluate(()=>/fern-wide/.test(document.querySelector('.bg-frame img').src)));await d.context().close()}
 // 3. Warm Pantry
 for(const e of ['deck','ledger'])for(const big of [false,true]){const n=`pantry ${e} ${big?'computer':'phone'}`,p=await real(big,{design:'pantry',wpEdition:e,ann:{t:'Now Booking Spring',go:'order'}});
  const r=await p.evaluate(()=>({q:[...document.querySelectorAll('.ed-reviews blockquote')].filter(x=>x.getClientRects().length).length,a:document.querySelector('.ed-ann')&&document.querySelector('.ed-ann').textContent,w:document.documentElement.scrollWidth-innerWidth}));
  ok(n+': reviews and announcement',r.q===2&&r.a==='Now Booking Spring'&&r.w<=0,r);
  await p.evaluate(()=>document.querySelector('main [data-go="cakes"]').click());await p.waitForTimeout(200);ok(n+': reviews stay on the first page',await p.evaluate(()=>![...document.querySelectorAll('.ed-reviews')].some(x=>x.getClientRects().length)));await p.context().close();
  const s=await demo(big,'pantry','&wv='+e);await full(s,`pantry-${e}-${big?'computer':'phone'}`);await s.context().close()}
 {const p=await real(false,{design:'pantry',ann:null},'',{noRev:true});ok('pantry: no reviews, no announcement, no empty boxes',await p.evaluate(()=>!document.querySelector('.ed-reviews,.ed-ann')));await p.context().close()}
 // 4. pop-ups
 const CARD={confetti:'.cp-gallery-card',botanical:'.bg-look',atelier:'.sa-gal-card',nocturne:'.nb-card',pantry:'[data-cake]'};
 for(const [d,sel] of Object.entries(CARD))for(const big of [false,true]){const px=TPL[d],p=await demo(big,d,d==='botanical'?'&wv=tasting':'');if(d==='pantry'){await p.evaluate(()=>document.querySelector('main [data-go="cakes"]').click());await p.waitForTimeout(300)}
  const n=`${d} ${big?'computer':'phone'}`,open=async()=>{await p.locator(sel+':visible').first().scrollIntoViewIfNeeded();await p.waitForTimeout(150);const l=p.locator(sel+':visible img').first();big?await l.click():await l.tap();await p.waitForTimeout(200);return p.locator('.'+px+'-box').count()},gone=async()=>{await p.waitForTimeout(350);return !(await p.locator('.'+px+'-box').count())&&!(await p.evaluate(()=>document.querySelector('[inert]')))};
  const o=await open();const x=p.locator('.'+px+'-box-close');big?await x.click():await x.tap();ok(n+': opens, Close closes and stays closed',o===1&&await gone());
  if(big){await open();await p.mouse.click(20,400);ok(n+': click beside it closes',await gone())}
  await open();await p.evaluate(px=>{addEventListener('click',e=>{if(e.target.closest('.'+px+'-box'))e.stopPropagation()},true);document.querySelector('.'+px+'-box').addEventListener('click',e=>e.stopImmediatePropagation(),true)},px);big?await x.click():await x.tap();ok(n+': Close works when the page swallows clicks',await gone());
  await open();await p.keyboard.press('Escape');ok(n+': Escape closes',await gone());
  ok(n+': no errors',!p.errs.length,p.errs);await p.context().close()}
 for(const sv of ['home','menu','pages'])for(const big of [false,true]){const p=await demo(big,'sugarbow','&sv='+sv+(sv==='pages'?'&view=cakes':'')),n=`sugarbow ${sv} ${big?'computer':'phone'}`,shown=()=>p.locator('.sb-box:visible').count(),open=async()=>{await p.locator('.sb-card .sb-open:visible').first().click();await p.waitForTimeout(500)};
  await open();if(!big)await p.evaluate(()=>{const b=document.querySelector('.sb-menubtn');b.click()});
  ok(n+': pop-up is on top of the menu',await shown()===1&&await p.evaluate(()=>[[.5,.1],[.9,.12],[.8,.3],[.5,.97]].every(([x,y])=>document.elementFromPoint(innerWidth*x,innerHeight*y).closest('.sb-box'))));if(sv==='home')await p.screenshot({path:`shots/sugarbow-popup-${big?'computer':'phone'}.png`});
  const s=await p.locator('.sb-stage').boundingBox(),box=await p.evaluate(()=>{const i=document.querySelector('.sb-big'),r=i.getBoundingClientRect(),k=Math.min(r.width/i.naturalWidth,r.height/i.naturalHeight);return{w:i.naturalWidth*k,h:i.naturalHeight*k}});
  await p.mouse.click(s.x+s.width/2,s.y+s.height/2);ok(n+': tap on the photo keeps it open',await shown()===1);
  if(big)await p.mouse.click(15,400);else if((s.height-box.h)/2>14)await p.mouse.click(s.x+s.width/2,s.y+3);else await p.mouse.click(s.x+2,s.y+s.height/2);
  await p.waitForTimeout(150);ok(n+': tap outside closes',await shown()===0,[s,box]);
  await open();await p.locator('.sb-close').click();ok(n+': Close closes',await shown()===0);await p.keyboard.press('Escape');ok(n+': no errors',!p.errs.length,p.errs);await p.context().close()}
 // labels and footers
 for(const [d,sel,q] of [['confetti','.cp-facebox',''],['sugarbow','.sb-story-photo','']])for(const big of [false,true]){const p=await demo(big,d,q),l=p.locator(sel);await l.scrollIntoViewIfNeeded();ok(`${d}: portrait says Sample Photo`,/Sample Photo/.test(await l.innerText()));await p.waitForTimeout(400);await p.screenshot({path:`shots/${d}-portrait-${big?'computer':'phone'}.png`});await p.context().close()}
 for(const [d,k,vs] of [['nocturne','nv',['split','spotlight','ledger']],['blushbuttercream','bv',['showcase','gallery','pages']]]){for(const v of vs){const p=await demo(false,d,`&${k}=${v}`);const t=await p.locator('footer').last().innerText();ok(`${d} ${v}: sample bakery line`,/Design preview\. .+ is a sample bakery\./.test(t),t);if(v===vs[0]){await p.locator('footer').last().scrollIntoViewIfNeeded();await p.waitForTimeout(300);await p.screenshot({path:`shots/${d}-footer.png`})}await p.context().close()}
  const p=await real(false,{design:d});ok(d+' real page: no sample line',!/sample bakery/i.test(await p.evaluate(()=>document.body.innerText)));await p.context().close()}
 for(const d of ['confetti','sugarbow']){const p=await real(false,{design:d,aboutImg:'u/portfolio/real-8.svg'});ok(d+' real portrait has no sample label',!/Sample Photo/.test(await p.evaluate(()=>document.body.innerText)));await p.context().close()}
 for(const big of [false,true]){const p=await demo(big,'boutique');await p.locator('.bq-cell').first().click();await p.waitForTimeout(600);const r=await p.evaluate(()=>{const c=getComputedStyle(document.querySelector('.bq-big-ph'),'::after');return[c.content,c.display]});ok('boutique quick view says Sample Photo',/Sample Photo/.test(r[0]),r);await p.screenshot({path:`shots/boutique-quickview-${big?'computer':'phone'}.png`});await p.context().close();
  const q=await real(big,{design:'',ann:null});if(await q.locator('.bq-cell').count()){await q.locator('.bq-cell').first().click();await q.waitForTimeout(400);ok('boutique real quick view has no label',await q.evaluate(()=>getComputedStyle(document.querySelector('.bq-big-ph'),'::after').content==='none'))}await q.context().close()}
 console.log(`${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0)})();
