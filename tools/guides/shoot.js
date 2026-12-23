// Takes the Help guide pictures (assets/guides/*.webp) from Orders itself, on a private copy with made-up orders,
// and writes each picture's shape and number spots into assets/guides.json.
//   node tools/sim/server.js &            (the local copy, localhost:8765)
//   node tools/guides/shoot.js [names]    (all of them, or quote-1,form-2 ...)
// Then raise the ?v= of the pictures in guides.json, help.html and shop.html, and of guides.json in help.html.
// Each shot: go = get to the screen; crop = [first thing, last thing] (or one thing); marks = what 1, 2, 3 point at.
const fs=require('fs'),path=require('path'),{execFileSync}=require('child_process'),{chromium}=require('playwright');
const {shop}=require('./shop'),ROOT=path.join(__dirname,'../..'),OUT=ROOT+'/assets/guides/',TMP=require('os').tmpdir()+'/';
const only=(process.argv[2]||'').split(',').filter(Boolean);
const EMMA=`draft={...clone(S.orders[3]),id:"",no:S.settings.nextNo,customer:"Emma Rivers",first:"Emma",last:"Rivers",phone:"(555) 201-3340",email:"emma@example.com",customerId:"c0",eventId:(S.events.find(e=>e.name==="Birthday")||S.events[0]).id,date:addDays(todayISO(),24),time:"14:00",kind:"Quote",status:"Inquiry"};OD_BASE=null;ORD_EDIT_ID=null;`;
const form=EMMA+'route="new-order";render();0',saved=EMMA+'draft.id="oEmma";S.orders.push(clone(draft));route="new-order";render();0';
const edit=n=>`draft=clone(S.orders[${n}]);OD_BASE=null;ORD_EDIT_ID=draft.id;route="new-order";render();0`;
const read=n=>`draft=clone(S.orders[${n}]);OD_BASE=null;ORD_EDIT_ID=null;route="new-order";render();0`;
const T=(s,t)=>p=>p.locator(s).filter({hasText:t}).first(),L=s=>p=>p.locator(s).first();
const tab=v=>async x=>{await x.go('reqform');await x.p.locator(`.rftabs [data-v=${v}]`).click()};
const CSV='First Name,Last Name,Email,Phone\nEmma,Stone,emmas@example.com,(555) 201-3351\nNoah,Patel,noah@example.com,(555) 201-3352\nLily,Chen,lily@example.com,(555) 201-3353\n';
const pick=async x=>{const [f]=await Promise.all([x.p.waitForEvent('filechooser'),x.p.locator('#dialog label.btn.primary').click()]);await f.setFiles({name:'customers.csv',mimeType:'text/csv',buffer:Buffer.from(CSV)});await x.p.waitForSelector('#dialog .immap')};
const row=t=>p=>p.locator('#dialog').getByText(t,{exact:true}).first().locator('xpath=ancestor-or-self::*[self::button or self::label or contains(@class,"rowi") or contains(@class,"trow") or @data-a][1]');
const D='#dialog';
// h = window height, cut = stop the picture this far down
const S={
'quote-1':{h:560,go:x=>x.go('orders'),crop:null,marks:[L('[data-a=newOrder]:visible')]},
'quote-2':{go:x=>x.E(form),crop:[T('#main h3','Who Is It For?'),L('#o-email')],marks:[L('#o-customer'),L('#o-last'),L('#o-email')]},
'quote-3':{go:x=>x.E(form),crop:[T('#main h3','When Is It?'),T('#main summary','Status and Expiry')],marks:[L('#o-date'),L('#o-time'),T('#main summary','Status and Expiry')]},
'quote-4':{h:844,go:async x=>{await x.E(EMMA+'draft.items=[];route="new-order";render();openItem();0')},cut:500,crop:[L(D)],marks:[row('Cakes')]},
'quote-5':{go:x=>x.E(form+';0').then(()=>x.E('openItem(0);M.i=null;renderItem();0')),crop:[L(D)],h:844,marks:[L(D+' [data-k=Sizes]'),L(D+' [data-k=Flavors]'),L(D+' [data-a=addTier]'),L(D+' .dfoot .primary')]},
'quote-6':{go:async x=>{await x.E('OPEN.add("dotcheck");0');await x.E(form)},crop:[L('.readycard'),L('.readycard .rc-l')],marks:[L('.readycard summary')]},
'quote-7':{go:x=>x.E(saved),crop:[L('.ovp .pay')],marks:[T('.ovp .pay .btn','Send Quote')]},
'quote-8':{h:844,go:x=>x.go('orders'),crop:[L('#main h1'),T('#main [data-a=openOrder]','Maya Thompson')],marks:[T('#main button','Booked'),T('#main [data-a=openOrder]','Maya Thompson')]},
'quote-9':{go:x=>x.E(read(0)),crop:[L('.ovp .pay')],marks:[L('.ovp .pay [data-a=flowPay]')]},
'quote-10':{h:844,go:x=>x.E(edit(0)+';0').then(()=>x.E('openPayDlg();0')),crop:[L(D)],marks:[L(D+' .ppamt'),L(D+' .ppmeth,'+D+' .pptiles'),L(D+' .dfoot .primary')]},
'quote-11':{h:4400,go:x=>x.E(edit(4)),crop:[L('#main [data-fold=pay]'),L('#main [data-a=payForm]')],marks:[L('#main [data-a=speOpen]')]},
'form-1':{go:async x=>{await x.E('RQ.biz.accepting_requests=false;0');await x.go('reqform')},crop:[L('.rfstat'),L('.rftabs')],marks:[L('.rfstat .sw2,.rfonsw'),L('#rfCheck'),L('.rftabs [data-v=fields]')]},
'form-2':{go:tab('fields'),crop:[T('.rfpanel h3','Contact'),T('.rfpanel h3','The Event')],marks:[T('.rfpanel .rfst','Required'),T('.rfpanel *:not(:has(*))','Always On'),L('.rfpanel .rfset summary')]},
'form-3':{h:844,go:async x=>{await x.go('reqform');await x.p.locator('.rfpvfab').click();await x.p.waitForTimeout(2500)},crop:[L('.rfprevbar'),null],marks:[L('.rfprevbar .seg'),L('.rfpvclose')]},
'form-4':{go:tab('share'),crop:[T('.rfpanel h3','Go Live'),L('.rfpanel [data-a=qrOpen]')],marks:[L('#rqSlug'),L('.rfpanel [data-a=rqCopy]'),L('.rfpanel [data-a=qrOpen]')]},
'movein-1':{h:844,go:x=>x.E('openImport("customers");0'),crop:[L(D)],marks:[L(D+' .imkinds'),L(D+' label.btn.primary')]},
'movein-2':{h:844,go:x=>x.E('openImport("customers");0').then(()=>pick(x)),crop:[L(D)],marks:[L('#im-first'),L(D+' .dfoot .primary')]},
'movein-3':{h:844,go:async x=>{await x.E('openImport("customers");0');await pick(x);await x.p.locator(D+' .dfoot .primary').click();await x.p.waitForTimeout(700)},crop:[L(D)],marks:[]},
};
const r1=n=>Math.round(n*10)/10;
(async()=>{const browser=await chromium.launch(),names=Object.keys(S).filter(n=>!only.length||only.includes(n)),done={};let bad=0;
 const one=async n=>{const s=S[n],h=s.h||3000,x=await shop({browser,scale:2,h});try{
  await s.go(x);
  // no cursor rings, no half-played movement, and the real web address in place of the local one
  await x.p.addStyleTag({content:'*{animation:none!important;transition:none!important;caret-color:transparent!important}.dcbp-hi,#dcbPiper,.shhint{display:none!important}html#ov#ov#ov#ov#ov :focus,html#ov#ov#ov#ov#ov .mv{outline:0!important;box-shadow:none!important}'});
  await x.p.evaluate(()=>{const f=document.activeElement;if(f){if(f.type==='number')f.type='text';f.setSelectionRange&&f.setSelectionRange(0,0);f.blur()}getSelection().removeAllRanges();const w=document.createTreeWalker(document.body,4);let t;while(t=w.nextNode())if(t.data.includes('http://localhost:8765'))t.data=t.data.replaceAll('http://localhost:8765','https://dreamcakebuilder.com')});
  await x.p.waitForTimeout(500);
  const box=async f=>{const b=await f(x.p).boundingBox({timeout:4000});if(!b)throw Error('not on screen');return b};
  let c={x:0,y:0,width:390,height:h};
  if(s.crop){const a=await box(s.crop[0]);if(s.crop.length===1)c={x:a.x,y:a.y,width:a.width,height:Math.min(a.height,s.cut||9999)};
   else{const z=s.crop[1]?await box(s.crop[1]):{y:h,height:-16},y=Math.max(0,Math.floor(a.y-16));c={x:0,y,width:390,height:Math.min(h,Math.ceil(z.y+z.height+8))-y}}}
  const m=[];for(const f of s.marks){const b=await box(f);m.push([r1((b.x-c.x)/c.width*100),r1((b.y-c.y)/c.height*100),r1(b.width/c.width*100),r1(b.height/c.height*100)])}
  const png=TMP+n+'.png';await x.p.screenshot({path:png,clip:c});
  execFileSync('python3',['-c','import sys;from PIL import Image;i=Image.open(sys.argv[1]).convert("RGB");i=i.resize((780,round(780*i.height/i.width)),3);i.save(sys.argv[2],quality=84,method=6);print(i.size)',png,OUT+n+'.webp']);
  done[n]={r:Math.round(c.height/c.width*1000)/1000,m};
  const off=m.findIndex(q=>q[0]<-1||q[1]<-1||q[0]+q[2]>101||q[1]+q[3]>101);console.log(n,done[n].r,off<0?'ok':'SPOT '+(off+1)+' IS OUTSIDE '+m[off]);if(off>=0)bad++
 }catch(e){bad++;console.log(n,'FAILED',e.message.split('\n').slice(0,3).join(' '))}await x.ctx.close()};
 await Promise.all([0,1,2,3].map(async k=>{for(let i=k;i<names.length;i+=4)await one(names[i])}));await browser.close();
 const f=ROOT+'/assets/guides.json',g=JSON.parse(fs.readFileSync(f,'utf8'));
 for(const q of g.guides)for(const st of q.steps){const n=st.img&&path.basename(st.img.split('?')[0],'.webp');if(done[n]){st.r=done[n].r;if(done[n].m.length)st.m=done[n].m;else delete st.m}}
 fs.writeFileSync(f,JSON.stringify(g,null,1)+'\n');console.log(bad?bad+' to fix':'All good');process.exit(bad?1:0)})();
