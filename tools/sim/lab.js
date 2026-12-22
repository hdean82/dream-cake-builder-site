// Shared test lab. A private copy of the real pages; Supabase is faked here, so nothing reaches a real account and nothing is really sent.
const {chromium}=require('playwright'),fs=require('fs'),D=process.env.SIM||'/tmp/dcb-sim',REPO=require('path').resolve(__dirname,'../..'),BASE='http://localhost:8765';
['builds','photos'].forEach(d=>fs.mkdirSync(D+'/'+d,{recursive:true}));
const demo=JSON.parse(fs.readFileSync(REPO+'/assets/demo/demo-site.json','utf8'));
const file=n=>`${D}/builds/${n}.json`;
const load=n=>fs.existsSync(file(n))?JSON.parse(fs.readFileSync(file(n),'utf8')):{n,gallery:[],blobs:{},rev:1,store:null,site:null,sent:[],unknown:[]};
const save=(n,db)=>fs.writeFileSync(file(n),JSON.stringify(db));
const J=(r,b,s=200)=>r.fulfill({status:s,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify(b)});
const summary=g=>{const c={};g.filter(x=>!x.hidden).forEach(x=>{const k=x.cat||'';(c[k]=c[k]||{name:k,n:0,cover:x.thumb}).n++});return{total:g.length,hidden:g.filter(x=>x.hidden).length,cats:Object.values(c)}};
async function routes(ctx,n,role){
 await ctx.route(u=>!u.href.startsWith(BASE)&&!/fonts\.(googleapis|gstatic)\.com/.test(u.href)&&!/supabase\.co$/.test(u.hostname)&&/^https?:/.test(u.protocol),r=>r.abort());
 await ctx.route(/dcb-trial\.js/,r=>r.fulfill({contentType:'application/javascript',body:''}));
 if(role==='artist'){await ctx.route(/\/shop\.html/,async r=>{let b=fs.readFileSync(REPO+'/shop.html','utf8');b=b.replace('window.dcbSiteDraft=()=>','window.__L={get RQ(){return RQ},get CLOUD(){return CLOUD},get PLAN(){return PLAN},get GAL(){return GAL},S:()=>S,render:()=>render()};window.dcbSiteDraft=()=>');return r.fulfill({contentType:'text/html',body:b})});
  await ctx.route(/dcb-auth\.js/,r=>r.fulfill({contentType:'application/javascript',body:"window.DCBAuth={session:async()=>window.__fakeOn?{access_token:'x',user:{id:'u1',email:'artist@example.com'}}:null,user:async()=>null,onChange(){},signOut(){}};"}))}
 await ctx.route(u=>/supabase\.co$/.test(u.hostname),async r=>{const q=r.request(),u=new URL(q.url()),m=q.method(),p=u.pathname,db=load(n);let b=null;try{b=q.postDataJSON()}catch{}
  if(m==='OPTIONS')return r.fulfill({status:204,headers:{'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'}});
  const f=p.split('/').pop();
  if(p.includes('/object/sign/')&&m==='POST')return J(r,(b.paths||[]).map(x=>({path:x,signedURL:'/object/sign/shop-files/'+encodeURI(x)+'?token=t'})));
  if(p.includes('/object/sign/')){const k=decodeURI(p.split('shop-files/')[1]||'');const h=db.blobs[k];if(h&&fs.existsSync(h))return r.fulfill({contentType:'image/jpeg',body:fs.readFileSync(h)});return r.fulfill({status:404})}
  if(p.includes('/object/shop-files/')&&m==='POST'){const k=decodeURI(p.split('shop-files/')[1]),h=`${D}/photos/${n}-${k.replace(/[^a-z0-9.-]/gi,'_')}`;fs.writeFileSync(h,q.postDataBuffer());db.blobs[k]=h;save(n,db);return J(r,{Key:k})}
  if(p.endsWith('/rest/v1/shop_gallery')){const id=(u.searchParams.get('id')||'').replace('eq.','');
   if(m==='GET'){let L=db.gallery.slice();const c=u.searchParams.get('cat');if(c)L=L.filter(x=>x.cat===c.replace(/^eq\./,'').replace(/^"|"$/g,''));if(u.searchParams.get('hidden'))L=L.filter(x=>!x.hidden);const o=+u.searchParams.get('offset')||0;L.sort((a,b)=>(b.featured?1:0)-(a.featured?1:0)||a.sort-b.sort);return J(r,L.slice(o,o+(+u.searchParams.get('limit')||25)))}
   if(m==='POST'){db.gallery.push({id:'g'+Date.now()+db.gallery.length,note:'',hidden:false,blur:false,featured:false,tint:null,...b});save(n,db);return J(r,null,201)}
   const ids=id.startsWith('in.')?id.slice(4,-1).split(','):[id];if(m==='PATCH')db.gallery.forEach(x=>{if(ids.includes(x.id))Object.assign(x,b)});if(m==='DELETE')db.gallery=db.gallery.filter(x=>!ids.includes(x.id));save(n,db);return J(r,null)}
  if(f==='shop_gallery_summary')return J(r,summary(db.gallery));
  if(f==='dcb_plan_tier'||f==='dcb_tier_for')return J(r,db.tier||3);
  if(f==='shop_ensure_business')return J(r,{id:'shop'+n,name:db.name||'My Bakery',slug:n,accepting_requests:true});
  if(/shop_save_snapshot/.test(f)){db.rev++;save(n,db);return J(r,{revision:db.rev,ok:true})}
  if(role==='client'||/^shop_(gallery_page|form_info|reviews_public|policies|portfolio|site_gift)/.test(f)){const g=db.gallery.filter(x=>!x.hidden),biz=(db.site||{}).business||n;
   if(f==='shop_site')return J(r,db.site);
   if(f==='shop_gallery_page'){const c=(b&&b.p_cat)||'',s=String((b&&b.p_q)||'').toLowerCase(),L=g.filter(x=>(!c||x.cat===c)&&(!s||(x.title+' '+x.cat).toLowerCase().includes(s))).sort((a,b)=>(b.featured?1:0)-(a.featured?1:0)||a.sort-b.sort),o=b.p_offset||0;return J(r,{total:g.length,found:L.length,cats:summary(g).cats,items:L.slice(o,o+(b.p_limit||24)).map(x=>({path:x.path,thumb:x.thumb,title:x.title,cat:x.cat,note:x.note,star:x.featured,blur:x.blur,tint:x.tint}))})}
   if(/^shop_form_info/.test(f)){const d=JSON.parse(JSON.stringify(demo.shop_form_info2));d.business=biz;if(db.form)Object.assign(d,db.form);return J(r,d)}
   if(f==='shop_reviews_public')return J(r,{active:true,business:biz,review_url:'',reviews:db.reviews||[]});
   if(f==='shop_policies')return J(r,{business:biz,terms:'',policies:[],finalDays:'7',fullUnder:'0',depositPct:50});
   if(f==='shop_portfolio')return J(r,{slug:n,intro:'',items:[],business:biz,accepting:true});
   if(f==='shop_site_gift')return J(r,false);
   if(f==='shop_submit_request'||f==='shop_site_signup'){db.sent.push({f,b,at:Date.now()});save(n,db);return J(r,f==='shop_submit_request'?{ok:true,id:'req1'}:true)}}
  if(!db.unknown.includes(m+' '+p)){db.unknown.push(m+' '+p);save(n,db)}return J(r,m==='GET'&&p.includes('/rest/v1/')&&!p.includes('/rpc/')?[]:null)})}
/* Artist: opens Orders > Your Website. biz = shop name (first time). Returns {browser,ctx,page,errors,publish}. Reopen later with the same n: settings are kept after publish(). */
async function artist(n,{width=1440,height=950,biz,tier}={}){const db=load(n);if(biz)db.name=biz;if(tier)db.tier=tier;save(n,db);const browser=await chromium.launch(),ctx=await browser.newContext({viewport:{width,height},isMobile:width<900,hasTouch:width<900});await routes(ctx,n,'artist');
 if(db.store)await ctx.addInitScript(s=>{if(!sessionStorage.getItem('seed')&&window.top===window){localStorage.setItem('dcs-shop-v1',s);sessionStorage.setItem('seed','1')}},db.store);
 const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message.slice(0,250)));page.on('dialog',d=>d.accept());
 await page.goto(BASE+'/shop.html#website',{waitUntil:'load'});await page.waitForTimeout(1500);
 await page.evaluate(([n,biz,t])=>{window.__fakeOn=true;const L=window.__L;Object.assign(L.RQ,{biz:{id:'shop'+n,name:biz,slug:n,accepting_requests:true},state:'ready'});L.CLOUD.state='on';L.CLOUD.shopId='shop'+n;L.PLAN.tier=t;if(biz)L.S().settings.biz=biz;L.render()},[n,db.name||'My Bakery',db.tier||3]);await page.waitForTimeout(1200);
 // publish(): run AFTER clicking Save in the editor. Hands the saved website to the client side.
 const publish=async()=>{const d=await page.evaluate(()=>({site:window.dcbSiteDraft(),store:JSON.stringify(window.__L.S())}));const x=load(n);x.site=d.site;x.site.site.on=true;x.store=d.store;save(n,x);return d.site};
 return{browser,ctx,page,errors,publish}}
/* Client: opens the website artist n published. q = extra like '&v=gallery'. Form sends are recorded in builds/n.json "sent", never really sent. */
async function client(n,{width=390,height=844,q=''}={}){const browser=await chromium.launch(),ctx=await browser.newContext({viewport:{width,height},isMobile:width<900,hasTouch:width<900});await routes(ctx,n,'client');const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message.slice(0,250)));page.on('console',m=>{if(m.type()==='error')errors.push('console '+m.text().slice(0,200))});
 await page.goto(`${BASE}/site.html?shop=${n}${q}`,{waitUntil:'load'});await page.waitForTimeout(2000);return{browser,ctx,page,errors}}
module.exports={artist,client,load,save,BASE,REPO,D};
