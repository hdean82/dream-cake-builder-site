// Payment schedule maths (Dec 20 redesign). No schedule unless the artist adds one; a payment counts toward a line only when it is picked.
// Run: node tools/tests/schedule.js   (run before publishing changes to payments)
const fs=require('fs'),A=require('assert'),L=fs.readFileSync(process.argv[2]||__dirname+'/../../shop.html','utf8').split('\n');
const grab=s=>{const i=L.findIndex(l=>l.startsWith(s));A.ok(i>=0,'schedule.js cannot find '+s);let j=i+1;while(/^\s/.test(L[j])&&L[j].trim())j++;return L.slice(i,j).join('\n').replace(/^const /,'var ')};
globalThis.S={settings:{depositPct:50,finalDays:7},orders:[]};globalThis.draft=null;
globalThis.itemSub=i=>+i.price||0;globalThis.itemTax=()=>0;let n=0;globalThis.uid=()=>'u'+(++n);
(0,eval)(['const cents=','function depPct(','function totals(','function todayISO(','const isoD=','const addDays=','function payDays(','const isCustom=','const schedLabel=','const schedWhen=','function schedAmts(','function schedFix(','function schedFix2(','function schedMatched(','function schedCustom(','function schedule(','const schedDue=','function payDue('].map(grab).join('\n'));
const day=d=>addDays(todayISO(),d),ord=(x)=>({id:uid(),kind:'Order',status:'Confirmed',items:[{price:400}],payments:[],issued:todayISO(),date:day(30),...x});
const rows=o=>schedDue(o,totals(o));

// 1. No schedule: only a deposit and a balance, never more lines, whatever old plan number the order carries
for(const plan of [0,1,2,3,4]){S.settings.instalments=4;const r=rows(ord({plan}));A.equal(r.length,2);A.deepEqual(r.map(x=>[x.label,x.amt]),[['Deposit to book',200],['Balance',200]]);A.equal(r[0].due,todayISO());A.equal(r[1].due,day(23))}
{const o=ord({payments:[{id:'a',amount:250}]}),r=rows(o);A.ok(r[0].done);A.equal(r[1].left,150);A.equal(r[1].got,50)}
{const r=rows(ord({payFull:true}));A.equal(r.length,1);A.equal(r[0].amt,400);A.equal(r[0].label,'Payment in full')}
{const r=rows(ord({deposit:'0'}));A.equal(r.length,1);A.equal(r[0].label,'Balance');A.equal(r[0].amt,400)}
A.equal(isCustom(ord({plan:'c',sched:[]})),false,'an empty schedule is no schedule');
A.equal(rows(ord({items:[]})).length,0);

// 2. A schedule the artist made: plain amounts, and nothing is paid until a payment is picked for a line
const mk=x=>ord({plan:'c',schedV:2,sched:[{id:'r1',value:'100',due:day(0)},{id:'r2',value:'150',due:day(10)},{id:'r3',value:'150',due:day(23)}],...x});
{const r=rows(mk());A.deepEqual(r.map(x=>x.label),['Deposit','Payment 2','Final Payment']);A.ok(r.every(x=>!x.done&&x.got===0));A.equal(totals(mk()).dep,100,'the first line books the date')}
{const o=mk({payments:[{id:'p1',amount:100}]}),r=rows(o);A.deepEqual(r.map(x=>x.left),[100,150,50],'money tied to no line comes off the end, never the first line');A.equal(r[0].done,false);A.equal(totals(o).bal,300)}
{const o=mk({payments:[{id:'p1',amount:150,for:'r2'}]}),r=rows(o);A.equal(r[0].done,false);A.equal(r[1].done,true);A.equal(r[2].got,0);A.equal(r.reduce((a,x)=>a+x.left,0),totals(o).bal)}
{const o=mk({payments:[{id:'p1',amount:60,for:'r2'},{id:'p2',amount:40,for:'r2'}]}),r=rows(o);A.equal(r[1].got,100);A.equal(r[1].left,50)}
{const o=mk({payments:[{id:'p1',amount:150,for:'r2'},{id:'p2',amount:-50,refundOf:'p1'}]}),r=rows(o);A.equal(r[1].got,100,'a refund comes off the line its payment was for')}
{const o=mk({payments:[{id:'p1',amount:300,for:'r1'}]}),r=rows(o);A.equal(r[0].got,100,'a line never holds more than its amount');A.deepEqual(r.map(x=>x.left),[0,100,0])}
{const o=mk({payments:[{id:'p1',amount:400}]}),r=rows(o);A.ok(r.every(x=>x.done),'paid in full means every line is paid')}
{const o=mk({payments:[{id:'p1',amount:100,for:'gone'}]});A.deepEqual(rows(o).map(x=>x.left),[100,150,50],'a payment matched to a removed line just lowers the balance')}
// Payments Due on Today never asks for more than the balance
{const o=mk({payments:[{id:'p1',amount:350}]});S.orders=[o];const d=payDue(day(60));A.equal(d.length,1);A.equal(d[0].amt,50)}
{const o=mk();S.orders=[o];const d=payDue(day(5));A.equal(d[0].amt,100);A.equal(d[0].label,'Deposit')}

// 3. Schedules made before the redesign keep their amounts, names and what was already counted as paid
{const o=ord({plan:'c',sched:[{id:'a',type:'Booking Fee',kind:'fixed',value:'100',due:day(0),remind:true},{id:'b',type:'Partial Payment',kind:'pct',value:'25',due:day(10),remind:false},{id:'c',type:'Final Payment',kind:'rest',value:'',due:day(23)}],payments:[{id:'p1',amount:150}]});
 const r=rows(o);A.equal(o.schedV,2);A.deepEqual(o.sched.map(x=>[x.id,x.value,x.label,x.pre,x.remind,x.kind]),[['a','100','Booking Fee',undefined,true,undefined],['b','100','Partial Payment',50,false,undefined],['c','200','Final Payment',undefined,true,undefined]]);A.equal(o.payments[0].for,'a','the payment is tied to the line it started filling');
 A.deepEqual(r.map(x=>[x.label,x.amt,x.got,x.done]),[['Booking Fee',100,100,true],['Partial Payment',100,50,false],['Final Payment',200,0,false]]);A.equal(totals(o).dep,100);
 o.payments.push({id:'p2',amount:50,for:'b'});A.equal(rows(o)[1].done,true);
 o.payments=[{id:'p2',amount:50,for:'b'}];const r2=rows(o);A.equal(r2.reduce((a,x)=>a+x.got,0),50,'lines never show more paid than the money that came in')}
{const o=ord({plan:'c',sched:[{id:'a',type:'Booking Fee',kind:'fixed',value:'100'},{id:'b',type:'Final Payment',kind:'rest'}],payments:[{id:'p1',amount:100},{id:'p2',amount:50}]});const r=rows(o);
 A.deepEqual(o.payments.map(p=>p.for),['a','b'],'whole old payments are matched to the line they had filled');A.deepEqual(o.sched.map(x=>x.pre),[undefined,undefined]);A.deepEqual(r.map(x=>x.got),[100,50])}
{const o=ord({items:[],plan:'c',sched:[{id:'a',type:'Final Payment',kind:'rest',value:''}]});rows(o);A.notEqual(o.schedV,2,'a quote with no total yet is left alone until it has one')}
{const o=ord({plan:'c',sched:[{id:'a',type:'Partial Payment',kind:'fixed',value:'100'},{id:'b',type:'Final Payment',kind:'rest'}],deposit:'80'});A.equal(totals(o).dep,80,'an old first line that was not a fee or deposit does not become the deposit')}
// 4. The owner's real case: a $140 payment on a $137.88 booking fee, tidied by the first version
{const o=ord({items:[{price:275.75}],plan:'c',schedV:2,sched:[{id:'a',value:'137.88',label:'Booking Fee',pre:137.88},{id:'b',value:'137.87',label:'Final Payment',pre:2.12}],payments:[{id:'p1',amount:140,method:'Cash App'}]});const r=rows(o);
 A.equal(o.payments[0].for,'a');A.equal(o.sched[0].pre,undefined);A.equal(o.sched[1].pre,2.12);A.deepEqual(r.map(x=>[x.done,x.left]),[[true,0],[false,135.75]]);A.equal(totals(o).bal,135.75)}
{const o=ord({items:[{price:275.75}],plan:'c',sched:[{id:'a',type:'Booking Fee',kind:'pct',value:'50'},{id:'b',type:'Final Payment',kind:'rest'}],payments:[{id:'p1',amount:140}]});const r=rows(o);A.equal(o.payments[0].for,'a');A.deepEqual(r.map(x=>x.left),[0,135.75])}
console.log('OK: payment schedule maths');
