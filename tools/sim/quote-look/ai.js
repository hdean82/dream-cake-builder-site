// Pictures marked AI on an order: the note on the preview, PDF and after upload. node tools/sim/server.js & then: node tools/sim/quote-look/ai.js <folder>
const {shop}=require('../../guides/shop.js'),fs=require('fs'),O=(process.argv[2]||'.')+'/';let bad=0;const ok=(n,v,x='')=>{if(!v)bad++;console.log(v?'ok  ':'FAIL',n,v?'':x)};
(async()=>{const x=await shop({w:390,scale:2}),p=x.p;const J=f=>'data:image/webp;base64,'+fs.readFileSync(__dirname+'/../../../assets/home/real/movie.webp').toString('base64')+(f?'':'');
await p.evaluate(a=>{window.__a=a;window.__b=a.slice(0,-8)+'AAAAAAA='},J());
await x.E('(()=>{const o=S.orders.find(o=>o.kind==="Quote");o.images=[window.__a,window.__b];ORD_EDIT_ID=o.id;draft=clone(o);OD_BASE=null;go("new-order");return 1})()');await p.waitForTimeout(600);
const doc=async()=>{await x.E('closeM();openDoc();0');await p.waitForSelector('#docPrint');const t=await p.evaluate(()=>[...document.querySelectorAll('#docPrint text')].map(e=>e.textContent).join(' '));await x.E('closeM();0');return t},pdf=()=>x.E('pdfDocData(draft,"quote").notes');
let t=await doc();ok('no AI picked: old note only',/Inspired By, Not Copied/i.test(t)&&!/AI Design/.test(t));
const b=p.locator('.aitag');ok('a button on each picture',await b.count()===2);await b.first().scrollIntoViewIfNeeded();await b.first().click();await p.waitForTimeout(300);
ok('marked counts as unsaved',await x.E('ordDirty()'));await p.locator('[data-fold=pics]').screenshot({path:O+'ai-card.png'});
t=await doc();ok('mixed: both notes',/AI Design created using customer inspiration and theme\./.test(t)&&/Inspired By, Not Copied/i.test(t));let n=await pdf();ok('mixed pdf',/AI Design created/.test(n)&&/INSPIRED BY/.test(n));
await b.nth(1).click();await p.waitForTimeout(300);t=await doc();n=await pdf();ok('all AI: old note gone',/AI Design created/.test(t)&&!/Inspired By/i.test(t)&&!/INSPIRED/.test(n));
await x.E('openDoc();0');await p.waitForSelector('#docPrint image');await p.locator('#docPrint image').first().scrollIntoViewIfNeeded();await p.locator('#dialog').screenshot({path:O+'ai-doc.png'});await x.E('closeM();0');
await x.E('window.__k=putPic;putPic=async(u,f)=>{const h=UPMAP.get(u);if(h)return h;const v="sb:s1/orders/"+(UPMAP.size+1)+".jpg";UPMAP.set(u,v);return v};0').catch(e=>console.log(e.message));
await p.evaluate(()=>window.__E('uploadAll()'));await p.waitForTimeout(300);const r=await x.E('JSON.stringify([draft.images,draft.aiPics,docData(draft).ai])');ok('still AI after upload',(z=>z[0].every(i=>/^sb:/.test(i))&&z[1].join()===z[0].join()&&z[2].length===2&&!/^sb:/.test(z[2][0]))(JSON.parse(r)),r);
const hand=h=>x.E(`(()=>{studioIn(Object.assign({v:1,at:Date.now(),sid:'',name:'Planet Cake',rev:'Picture',code:'',img:window.__a,servings:'',client:'',date:'',allergens:'',flavors:[],price:0,lines:[],summary:'x'},${JSON.stringify(h)}));return aiPicsOf(draft).length})()`);
ok('picture made in Cake Idea arrives as AI',await hand({tiers:2})===1);ok('own uploaded picture does not',await hand({tiers:0})===0);ok('3D Studio cake does not',await hand({tiers:0,rev:'2',code:''})===0);
ok('no errors',!x.errs.filter(e=>!/offered/.test(e)).length,x.errs.join('|'));console.log(bad?bad+' bad':'ALL OK');await x.b.close()})();
