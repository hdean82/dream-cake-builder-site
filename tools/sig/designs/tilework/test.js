/* node test.js OUT : uses the editor and the site the way an artist and a customer would. */
const{chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path'),out=process.argv[2]||'.';
const ty={html:'text/html',js:'text/javascript',css:'text/css',webp:'image/webp'};let bad=0;const ok=(n,v,x='')=>{if(!v)bad++;console.log(v?'ok  ':'FAIL',n,x)};
const srv=http.createServer((q,r)=>{const f=path.join(__dirname,q.url==='/'?'index.html':q.url);fs.readFile(f,(e,d)=>{r.writeHead(e?404:200,{'content-type':ty[f.split('.').pop()]||'text/plain'});r.end(d)})}).listen(0,async()=>{
 const u='http://localhost:'+srv.address().port+'/',b=await chromium.launch(),errs=[];
 const p=await b.newPage({viewport:{width:1440,height:900}});p.on('pageerror',e=>errs.push(e.message));await p.goto(u,{waitUntil:'networkidle'});
 const site=p.locator('#site'),T=()=>site.innerText();
 await p.locator('[data-open=welcome]').click();await p.fill('#e-sec-welcome-title','Hazel & Fig');await p.waitForTimeout(900);ok('title typed shows live',(await T()).includes('Hazel & Fig'));
 await p.click('[data-close]');
 for(const k of['reviews','glance']){await p.locator(`label.sw:has(#on-${k})`).click();await p.waitForTimeout(80)}
 await site.locator('.tw-hd [data-go=about]').click();ok('section off is gone',!(await T()).includes('Sample Review'));
 await p.click('#undo');await p.click('#undo');await p.waitForTimeout(80);ok('undo brings it back',(await T()).includes('Sample Review'));
 await p.locator('[data-ord=reviews][data-d="-1"]').click();ok('sections move',await site.locator('[data-sec]').first().getAttribute('data-sec')==='reviews');
 await p.click('#blank');await p.waitForTimeout(150);let t=await T();ok('blank site shows no sample words',!/Sugar|Maya|Sample|Lemon/.test(t),JSON.stringify(t.slice(0,200)));
 await p.screenshot({path:out+'/t-blank.png'});
 await p.fill('#e-biz-name','The Marigold Lane Celebration Cake Company');await p.fill('#e-biz-email','a@b.example');await p.waitForTimeout(900);t=await T();ok('name fills site',t.includes('Marigold'));await p.screenshot({path:out+'/t-name.png'});
 ok('empty pages leave the menu',await site.locator('.tw-hd nav a').count()<4,await site.locator('.tw-hd nav').innerText().catch(()=>''));
 await p.click('[data-tab=sections]');await p.click('[data-open=gallery]');await p.click('[data-add]');await p.setInputFiles('details[open] input[type=file]',__dirname+'/img/sheet.webp');await p.waitForTimeout(500);await p.fill('details[open] input[type=text]','One Cake');await p.waitForTimeout(900);await site.locator('.tw-hd [data-go=cakes]').click();ok('uploaded photo in gallery',await site.locator('.ck img').count()===1);await p.screenshot({path:out+'/t-one.png'});
 await p.click('[data-close]');await p.click('[data-open=sizes]');await p.click('[data-add]');await p.fill('details[open] input[type=text]','6"+8"');await p.locator('details[open] input[type=number]').first().focus();await p.waitForTimeout(150);ok('slices fill in',await p.locator('details[open] input[type=number]').first().inputValue()==='32');
 await p.reload({waitUntil:'networkidle'});ok('saved after reload',(await T()).includes('Marigold'));
 await p.click('#sample');await p.click('[data-tab=brand]');await p.click('[data-set="5"]');await p.selectOption('#e-hfont','Vidaloka');await p.setInputFiles('#e-logo',__dirname+'/img/slice.webp');await p.waitForTimeout(700);await p.screenshot({path:out+'/t-night.png'});ok('logo in header and footer',await site.locator('.tw-hd .mk img').count()===1&&await site.locator('.tw-ft img').count()===1);
 for(const v of['petals','dots','plain']){const was=await site.locator('.tw-ft').getAttribute('style');await p.click(`label:has(#e-pat-${v})`);await p.waitForTimeout(120);ok('pattern '+v,was!==await site.locator('.tw-ft').getAttribute('style'));await p.screenshot({path:out+`/p-${v}.png`})}
 await p.click('#undo');await p.click('#undo');await p.click('#undo');
 await p.click('[data-tab=business]');await p.click('label:has(#e-plan-orders)');await p.waitForTimeout(100);ok('Dream line on Studio + Orders',/Dream Cake Builder/.test(await T()));await p.click('label:has(#e-plan-business)');await p.waitForTimeout(100);ok('no Dream line on Business',!/Dream/.test(await T()));
 await p.click('#check');await p.screenshot({path:out+'/t-check.png'});await p.click('#chk .pri');
 await p.close();
 const c=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});c.on('pageerror',e=>errs.push(e.message));await c.goto(u+'#customer',{waitUntil:'networkidle'});const s=c.locator('#site');
 await s.locator('[data-menuopen]').click();await c.waitForTimeout(100);await c.screenshot({path:out+'/c-menu.png'});await s.locator('.tw-mm [data-go=flavors]').click();
 await s.locator('[data-flav=cake][data-v=Strawberry]').click();await s.getByText('Order These Flavors').click();ok('flavor carries to the form',await s.locator('[data-f=cake]').inputValue()==='Strawberry');
 await s.getByText('Send My Request').click();ok('missing answer explained',(await s.locator('#tw-err').innerText()).length>5,await s.locator('#tw-err').innerText());
 const d=await c.evaluate(()=>{const x=new Date();x.setDate(x.getDate()+15);while([0,1].includes(x.getDay()))x.setDate(x.getDate()+1);return DCBTile.iso(x)});
 await s.locator('[data-f=date]').fill(d);await s.locator('[data-f=guests]').fill('30');await s.locator('label:has([data-f=event])').first().click();await s.locator('[data-f=kind]').selectOption({index:1});await s.locator('#tw-up').setInputFiles([__dirname+'/img/wedding.webp',__dirname+'/img/kids.webp']);await c.waitForTimeout(600);ok('two photos added',await s.locator('.th img').count()===2);
 await s.locator('label:has([data-f=hand][value*=elivery])').click();ok('address appears for delivery',await s.locator('[data-f=address]').count()===1);if(await s.locator('[data-f=address]').count())await s.locator('[data-f=address]').fill('12 Oak Street');
 await s.locator('[data-f=first]').fill('Ana');await s.locator('[data-f=last]').fill('Reed');await s.locator('[data-f=email]').fill('ana@b.example');await s.locator('[data-f=agree]').check();await c.screenshot({path:out+'/c-form.png'});
 await s.getByText('Send My Request').click();await c.waitForTimeout(200);ok('thank you shows',await s.locator('.done').count()===1,await s.locator('#tw-err').innerText().catch(()=>''));await c.screenshot({path:out+'/c-done.png'});
 await s.locator('[data-menuopen]').click();await s.locator('.tw-mm [data-go=cakes]').click();await s.locator('[data-see]').nth(2).click();await c.waitForTimeout(200);await c.screenshot({path:out+'/c-see.png'});await c.locator('[data-like]').click();await c.waitForTimeout(500);ok('order like this carries the cake',/Whale/.test(await s.locator('[data-f=details]').inputValue()));
 for(const w of[360,390,720,1024,1280])for(const k of['home','about','cakes','flavors','ordering','delivery','contact','order']){await c.setViewportSize({width:w,height:844});await c.evaluate(k=>document.querySelector(`#site [data-go="${k}"]`).click(),k);await c.waitForTimeout(40);const x=await c.evaluate(()=>{const s=document.querySelector('#stage');return s.scrollWidth-s.clientWidth});if(x>1)ok(`no sideways scroll ${k} ${w}`,false,x)}
 await b.close();srv.close();ok('no page errors',!errs.length,errs.join('|'));console.log(bad?bad+' FAILED':'ALL OK')});
