// Payment schedule maths (Dec 20 redesign). No schedule unless the artist adds one; money paid fills the schedule from the top; nothing is picked.
// Run: node tools/tests/schedule.js   (run before publishing changes to payments)
const fs=require('fs'),A=require('assert'),L=fs.readFileSync(process.argv[2]||__dirname+'/../../shop.html','utf8').split('\n');
const grab=s=>{const i=L.findIndex(l=>l.startsWith(s));A.ok(i>=0,'schedule.js cannot find '+s);let j=i+1;while(/^\s/.test(L[j])&&L[j].trim())j++;return L.slice(i,j).join('\n').replace(/^const /,'var ')};
globalThis.S={settings:{autoDep:'1',depositPct:50,finalDays:7},orders:[]};globalThis.draft=null;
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

// No deposit unless the artist adds one (owner, Dec 22)
{S.settings.autoDep='';A.equal(totals(ord({})).dep,0);A.equal(totals(ord({deposit:'75'})).dep,75);A.equal(totals(ord({payFull:true})).dep,400);S.settings.autoDep='1'}

// 2. A schedule the artist made: plain amounts, and money paid fills it from the top. Nothing is picked (owner, Dec 20: too complicated).
const mk=x=>ord({plan:'c',schedV:2,sched:[{id:'r1',value:'100',due:day(0)},{id:'r2',value:'150',due:day(10)},{id:'r3',value:'150',due:day(23)}],...x});
const sums=o=>{const r=rows(o),t=totals(o);A.equal(Math.round(r.reduce((a,x)=>a+x.left,0)*100),Math.round(Math.max(0,t.bal)*100),'what is left adds up to the balance');A.equal(Math.round(r.reduce((a,x)=>a+x.amt,0)*100),Math.round(t.total*100),'lines add up to the total');return r};
{const r=sums(mk());A.deepEqual(r.map(x=>x.label),['Deposit','Payment 2','Final Payment']);A.ok(r.every(x=>!x.done&&x.got===0));A.equal(totals(mk()).dep,100,'the first line books the date')}
{const r=sums(mk({payments:[{id:'p1',amount:100}]}));A.deepEqual(r.map(x=>[x.amt,x.left,x.done]),[[100,0,true],[150,150,false],[150,150,false]])}
{const r=sums(mk({payments:[{id:'p1',amount:60}]}));A.deepEqual(r.map(x=>[x.amt,x.left]),[[100,40],[150,150],[150,150]],'a part payment shows on the first line')}
{const r=sums(mk({payments:[{id:'p1',amount:120}]}));A.deepEqual(r.map(x=>[x.amt,x.left,x.done]),[[120,0,true],[130,130,false],[150,150,false]],'paid over: the line shows what was paid, the next shows what is left')}
{const r=sums(mk({payments:[{id:'p1',amount:150,for:'r2'},{id:'p2',amount:-50,refundOf:'p1'}]}));A.deepEqual(r.map(x=>[x.amt,x.left]),[[100,0],[150,150],[150,150]],'old picks are ignored and a refund lowers what was paid')}
{const r=sums(mk({payments:[{id:'p1',amount:300}]}));A.deepEqual(r.map(x=>[x.amt,x.left,x.done]),[[100,0,true],[200,0,true],[100,100,false]])}
{const r=sums(mk({payments:[{id:'p1',amount:400}]}));A.ok(r.every(x=>x.done),'paid in full means every line is paid')}
// Payments Due on Today never asks for more than the balance
{const o=mk({payments:[{id:'p1',amount:350}]});S.orders=[o];const d=payDue(day(60));A.equal(d.length,1);A.equal(d[0].amt,50)}
{const o=mk();S.orders=[o];const d=payDue(day(5));A.equal(d[0].amt,100);A.equal(d[0].label,'Deposit')}

// 3. Schedules made before the redesign keep their amounts and names
{const o=ord({plan:'c',sched:[{id:'a',type:'Booking Fee',kind:'fixed',value:'100',due:day(0),remind:true},{id:'b',type:'Partial Payment',kind:'pct',value:'25',due:day(10),remind:false},{id:'c',type:'Final Payment',kind:'rest',value:'',due:day(23)}],payments:[{id:'p1',amount:150}]});
 const r=sums(o);A.equal(o.schedV,2);A.deepEqual(o.sched.map(x=>[x.id,x.value,x.label,x.remind,x.kind]),[['a','100','Booking Fee',true,undefined],['b','100','Partial Payment',false,undefined],['c','200','Final Payment',true,undefined]]);
 A.deepEqual(r.map(x=>[x.label,x.amt,x.left,x.done]),[['Booking Fee',150,0,true],['Partial Payment',50,50,false],['Final Payment',200,200,false]]);A.equal(totals(o).dep,100)}
{const o=ord({items:[],plan:'c',sched:[{id:'a',type:'Final Payment',kind:'rest',value:''}]});rows(o);A.notEqual(o.schedV,2,'a quote with no total yet is left alone until it has one')}
{const o=ord({plan:'c',sched:[{id:'a',type:'Partial Payment',kind:'fixed',value:'100'},{id:'b',type:'Final Payment',kind:'rest'}],deposit:'80'});A.equal(totals(o).dep,80,'an old first line that was not a fee or deposit does not become the deposit')}
// 4. The owner's real case: $140 paid on a $137.88 booking fee shows Booking Fee 140.00 paid and Final Payment 135.75, whatever the earlier versions left on the order
for(const extra of [{},{pre:137.88},{}]){const o=ord({items:[{price:275.75}],plan:'c',schedV:2,sched:[{id:'a',value:'137.88',label:'Booking Fee',...extra},{id:'b',value:'137.87',label:'Final Payment',pre:2.12}],payments:[{id:'p1',amount:140,method:'Cash App',for:'a'}]});const r=sums(o);
 A.deepEqual(r.map(x=>[x.label,x.amt,x.left,x.done]),[['Booking Fee',140,0,true],['Final Payment',135.75,135.75,false]]);A.equal(totals(o).bal,135.75)}
console.log('OK: payment schedule maths');

// 3. Simple payments window (Dec 20 evening): a Remainder line takes whatever is left, so adding a payment shrinks it by itself; % lines follow the total.
{const o=ord({plan:'c',schedV:2,schedFx:1,sched:[{id:'a',value:'100',due:day(0),label:'Deposit'},{id:'b',value:'',kind:'rest',due:day(23),label:'Final Payment'}]});const r=sums(o);A.deepEqual(r.map(x=>[x.label,x.amt]),[['Deposit',100],['Final Payment',300]]);A.equal(totals(o).dep,100)}
{const o=ord({plan:'c',schedV:2,schedFx:1,sched:[{id:'a',value:'25',kind:'pct',due:day(0),label:'Deposit'},{id:'c',value:'50',due:day(5),label:'Partial Payment'},{id:'b',value:'',kind:'rest',due:day(23),label:'Final Payment'}]});const r=sums(o);A.deepEqual(r.map(x=>x.amt),[100,50,250])}
{const o=ord({plan:'c',schedV:2,schedFx:1,sched:[{id:'a',value:'400',due:day(0),label:'Payment in Full'}]});A.equal(totals(o).dep,400,'Payment in Full as the only line books the date')}
console.log('schedule.js: simple payments window ok');
