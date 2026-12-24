/* Which plan gets which PDF style, on the server's side: the list, the fallback, and exportLayout (what the email functions call), with a pretend database.
   In a folder with esbuild: WORK=<folder> node tools/sim/quote-look/style-plans.mjs */
import {createRequire} from 'module';import fs from 'fs';
const W=process.env.WORK.replace(/\/?$/,'/'),R=new URL('../../../',import.meta.url).pathname,{build}=createRequire(W)('esbuild');let bad=0,n=0;const ok=(t,v,x)=>{n++;if(!v){bad++;console.log('FAIL',t,JSON.stringify(x))}};
await build({entryPoints:[R+'tools/edge-functions/_shared/invoice-guard.ts'],bundle:true,format:'esm',outfile:W+'guard.mjs',logLevel:'error'});
const G=await import(W+'guard.mjs?'+Date.now()),low=['biz','trim','side'],high=['drip','cake','box'];
ok('six styles, three each',INVOICE_TEMPLATES.map(t=>t.id+':'+t.plan).join()===[...low.map(x=>x+':starter'),...high.map(x=>x+':pro')].join());
const draw=/PDF_STYLES = (\[[^\]]+\])/.exec(fs.readFileSync(R+'tools/edge-functions/_shared/doc-draw.ts','utf8'));ok('the drawing knows the same six',JSON.parse(draw[1]).sort().join()===[...low,...high].sort().join());
const db=(tier,fail=0)=>({rpc:(f,a)=>Promise.resolve(f!=='dcb_tier_for'||!a.p_user?{error:'wrong call'}:fail-->0?{error:'busy'}:{data:tier}),from:()=>({select:()=>({eq:()=>({maybeSingle:async()=>({data:{owner_id:'u1'}})})})})});
for(const t of [0,1,2,3,4])for(const id of [...low,...high,'',undefined,'elegant','__proto__']){const pro=t>=3,want=low.includes(id)?id:pro?(high.includes(id)?id:'drip'):'biz';for(const [k,got] of [['send',await G.exportLayout(db(t),'u1',id)],['auto',await G.exportLayoutForShop(db(t),'b1',id)]])ok(`${k} tier ${t} ${id}`,got===want,{got,want});if(id)ok(`can ${t} ${id}`,canUseTemplate(id,t)===((low.includes(id)&&t>=2)||(high.includes(id)&&pro)))}
ok('one hiccup keeps a paid style',await G.exportLayout(db(3,1),'u1','cake')==='cake');ok('no answer at all means Business',await G.exportLayout(db(3,2),'u1','cake')==='biz');ok('no owner means Business',await G.exportLayout(db(4),null,'box')==='biz');
const src=f=>fs.readFileSync(R+`tools/edge-functions/${f}/index.ts`,'utf8');for(const [f,rx] of [['shop-send-email',/dd\.layout = await exportLayout\([\s\S]*?docPdf\(dd/],['shop-notify',/doc\.layout = await exportLayoutForShop\([\s\S]*?docPdf\(doc/]])ok(f+' checks before it makes the PDF',rx.test(src(f)));
console.log(bad?bad+' FAILED':`ALL OK, ${n} checks`);process.exit(bad?1:0);
