// Shared by the Pass 6G checks: a small web server for this repo, and a browser that may only READ public shop answers.
const{chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path'),{execFile}=require('child_process');
const R=path.resolve(__dirname,'../../..'),T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.webp':'image/webp','.json':'application/json','.png':'image/png','.woff2':'font/woff2'};
const srv=http.createServer((q,s)=>{let f=path.join(R,decodeURIComponent(q.url.split('?')[0]));if(!path.extname(f))f+='.html';fs.readFile(f,(e,b)=>{if(e){s.writeHead(404);return s.end()}s.writeHead(200,{'content-type':T[path.extname(f)]||'application/octet-stream'});s.end(b)})});
const READ=/\/rpc\/(shop_site|shop_form_info2|shop_policies|shop_portfolio|shop_reviews_public|shop_gallery_page|shop_site_gift|shop_preorder_left|shop_form_track)$|\/storage\/v1\/object\/sign\/|fonts\.(googleapis|gstatic)\.com/,H={'access-control-allow-origin':'*','access-control-allow-headers':'*'},cache=new Map();
const curl=(m,u,h,d)=>new Promise(ok=>{const k=m+u+(d||'');if(cache.has(k))return ok(cache.get(k));const a=['-sS','-m','25','-X',m];for(const n of['apikey','authorization','content-type','user-agent'])if(h[n])a.push('-H',n+': '+h[n]);if(d)a.push('--data-raw',d);a.push('-w','\n%{http_code} %{content_type}',u);execFile('curl',a,{encoding:'buffer',maxBuffer:5e7},(e,o)=>{if(!o||!o.length)return ok(null);const i=o.lastIndexOf(10),[c,...t]=o.slice(i+1).toString().split(' ');const v={status:+c||502,contentType:t.join(' '),body:o.slice(0,i),headers:H};cache.set(k,v);ok(v)})});
exports.start=()=>new Promise(ok=>srv.listen(0,()=>ok('http://localhost:'+srv.address().port+'/')));
exports.stop=()=>srv.close();
exports.launch=()=>chromium.launch();
// over: made-up answers by server function name; a function gets the request body
exports.page=async(b,w,h,over={},edit)=>{const c=await b.newContext({viewport:{width:w,height:h},isMobile:w<700,hasTouch:w<700,deviceScaleFactor:w<700?2:1,timezoneId:'America/Chicago',reducedMotion:'reduce'}),p=await c.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));
 await c.route(u=>u.hostname!=='localhost',async r=>{const q=r.request(),u=q.url(),n=(u.match(/\/(?:rpc|functions\/v1)\/([a-z0-9_-]+)/)||[])[1];if(q.method()==='OPTIONS')return r.fulfill({status:200,headers:H});
  if(n&&n in over)return r.fulfill({contentType:'application/json',headers:H,body:JSON.stringify(typeof over[n]==='function'?over[n](q.postDataJSON()):over[n])});
  if(!READ.test(u.split('?')[0]))return r.abort();const v=await curl(q.method(),u,q.headers(),q.postData());if(!v)return r.abort();
  if(edit&&n&&/json/.test(v.contentType)){const x=edit(n,JSON.parse(v.body));return r.fulfill({...v,body:JSON.stringify(x)})}r.fulfill(v)});return p};
