// open the Orders app on a private copy with made-up orders. E(code) runs inside the app.
const fs=require('fs'),{chromium}=require('playwright'),lab=require('../sim/lab.js'),BASE=lab.BASE,REPO=lab.REPO;
const J=(r,b)=>r.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify(b)});
const SEED=`(()=>{const at=o=>addDays(todayISO(),o),ev=n=>(S.events.find(e=>e.name===n)||S.events[0]).id,ck=S.types.find(t=>t.tiers),cu=S.types.find(t=>/cupcake/i.test(t.name))||ck;
S.settings.biz="Sweet Tiers Bakery";S.settings.nextNo=1001;S.settings.phone="(555) 201-0100";S.settings.email="hello@example.com";
const g=(ck.groups||[]).map(x=>x.name);const T=(size,flavor)=>({opts:Object.fromEntries((ck.groups||[]).map(x=>[x.name,/size/i.test(x.name)?size:/shape/i.test(x.name)?"Round":/flavor/i.test(x.name)?flavor:""]).filter(x=>x[1])),notes:""});
const P=[["Emma","Rivers"],["Maya","Thompson"],["Jordan","Ellis"],["Priya","Nair"],["Sam","Ortiz"],["Grace","Kim"],["Olivia","Hart"]];
S.customers=P.map(([f,l],i)=>({id:"c"+i,first:f,last:l,name:f+" "+l,email:f.toLowerCase()+"@example.com",phone:"(555) 201-33"+(40+i),address:"",notes:""}));
const mk=(c,e,off,time,kind,status,tiers,price,more)=>{const p=S.customers[c];return{...blankOrder(),id:"o"+S.settings.nextNo,no:S.settings.nextNo++,customer:p.name,first:P[c][0],last:P[c][1],email:p.email,phone:p.phone,customerId:p.id,eventId:ev(e),date:at(off),time,kind,status,issued:at(-6),
 items:[{id:uid(),typeId:ck.id,typeName:ck.name,qty:1,price,cost:"",tax:"none",notes:"",opts:{},tiers}],...(more||{})}};
S.orders=[mk(1,"Wedding",3,"11:00","Order","Confirmed",[T('10"',"Vanilla"),T('8"',"Lemon"),T('6"',"Vanilla")],640,{payments:[{id:"p1",amount:320,date:at(-5),method:"Cash",note:"Deposit"}],handoff:"Delivered",address:"12 Garden Lane"}),
 mk(2,"Birthday",1,"15:30","Order","Baking",[T('8"',"Chocolate")],185,{payments:[{id:"p2",amount:185,date:at(-2),method:"Cash"}]}),
 mk(3,"Anniversary",0,"17:00","Order","Ready",[T('6"',"Lemon")],78),
 mk(4,"Baby Shower",6,"10:00","Quote","Inquiry",[T('8"',"Strawberry"),T('6"',"Vanilla")],240),
 mk(5,"Wedding",40,"13:00","Quote","Inquiry",[T('10"',"Almond"),T('8"',"Vanilla")],420),
 mk(6,"Birthday",-9,"12:00","Order","Completed",[T('8"',"Vanilla")],160,{payments:[{id:"p3",amount:160,date:at(-9),method:"Venmo"}]})];
S.todos=[{id:"t1",text:"Order gold board for Saturday",done:false},{id:"t2",text:"Buy strawberries",done:false}];
S.settings.fqHidden=true;S.settings.setupHide=true;save();render();return S.orders.length})()`;
exports.SEED=SEED;
exports.shop=async({w=390,h=844,scale=1,dark=false,browser,route='today',seed=true,cloud=true,path}={})=>{
 const b=browser||await chromium.launch(dark?{args:['--blink-settings=forceDarkModeEnabled=true']}:{});
 const ctx=await b.newContext({viewport:{width:w,height:h},isMobile:w<900,hasTouch:w<900,deviceScaleFactor:scale});
 await ctx.addCookies([{name:'dcb_beta_ui',value:'1',url:BASE}]);
 if(cloud)await ctx.addInitScript(()=>localStorage.setItem('sb-gcorvodfcxhumesttwvj-auth-token',JSON.stringify({access_token:'x.y.z',refresh_token:'r',expires_at:4102444800,user:{id:'u1',email:'artist@example.com'}})));
 await ctx.route(u=>!u.href.startsWith(BASE)&&/^https?:/.test(u.protocol)&&!/fonts\.(googleapis|gstatic)\.com/.test(u.href),r=>r.abort());
 await ctx.route(/supabase\.co/,r=>{const m=r.request().method();if(m==='OPTIONS')return r.fulfill({status:204,headers:{'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'}});const f=new URL(r.request().url()).pathname.split('/').pop();if(/plan_tier|tier_for/.test(f))return J(r,3);if(f==='canva-auth')return J(r,{});return J(r,m==='GET'?[]:null)});
 await ctx.route(/dcb-trial\.js/,r=>r.fulfill({contentType:'application/javascript',body:''}));
 await ctx.route(/dcb-auth\.js/,r=>r.fulfill({contentType:'application/javascript',body:"window.DCBAuth={session:async()=>window.__fakeOn?{access_token:'x',user:{id:'u1',email:'artist@example.com'}}:null,user:async()=>null,onChange(){},signOut(){}};"}));
 await ctx.route(/\/shop\.html/,r=>{const s=fs.readFileSync(REPO+'/shop.html','utf8');return r.fulfill({contentType:'text/html',body:s.replace('window.dcbSiteDraft=()=>','window.__E=c=>eval(c);window.dcbSiteDraft=()=>')})});
 const p=await ctx.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message.slice(0,160)));p.on('dialog',d=>d.accept());
 await p.goto(BASE+(path||'/shop.html#today'),{waitUntil:'load'});await p.waitForFunction(()=>window.__E);await p.waitForTimeout(700);
 const E=c=>p.evaluate(x=>{const r=window.__E(x);return r&&typeof r==='object'&&!Array.isArray(r)?null:r},c);
 if(seed)await E(SEED);
 if(cloud)await p.evaluate(()=>{window.__fakeOn=true;window.__E(`CLOUD.state="on";CLOUD.shopId="s1";PLAN.tier=3;Object.assign(RQ,{biz:{id:"s1",name:"Sweet Tiers Bakery",slug:"sweet-tiers-bakery",accepting_requests:true},state:"ready"});0`)});
 const go=async r=>{await E(`closeM();go(${JSON.stringify(r)});0`);await p.waitForTimeout(450)};if(route!=='today')await go(route);else{await E('render();0');await p.waitForTimeout(300)}
 return{b,ctx,p,errs,E,go}};
