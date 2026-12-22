// Bakery Books math, checked against numbers worked out by hand. Runs before every publish (tools/check-names.py).
// If you change how money is counted on purpose, work the new numbers out by hand first, then change them here.
const fs=require('fs'),A=require('assert'),L=fs.readFileSync(process.argv[2]||__dirname+'/../../shop.html','utf8').split('\n');
const at=n=>{const f=['function '+n+'(','async function '+n+'('];let i=L.findIndex(l=>f.some(x=>l.startsWith(x)));if(i<0)i=L.findIndex(l=>l.startsWith('const ')&&(l.startsWith('const '+n+'=')||l.includes(','+n+'=')));return i};
const grab=n=>{const i=at(n);A.ok(i>=0,'books.js cannot find '+n+' in shop.html');let j=i+1;while(j<L.length&&/^\s/.test(L[j])&&L[j].trim())j++;return L.slice(i,j).join('\n')};
const want=['cents','itemSub','rateOf','itemTax','totals','ym','monthKey','voucherOf','isCash','soldV','givenAmt','moneyIn','mileRateOf','IRS_MILE','IRS_LAST','irsOn','irsKnown','irsRate','mileRateAt','tripCost','keptOn','taxShare','moneyFor','REP_RANGES','repSpan','repT','reportData','realOrders','TAX_CATS','TAX_GUESS','taxCatOf','recurRun','plData','SCH_C','SCH_NOTE','cashIn','schedC','taxByMonth','taxParts','plMonthsCsv','csvCell','csvText','opRows','taxByRate','oweNow','bookedOrders','owedSum','valueSum','carWay'];
const src=[...new Set(want.map(grab))].join('\n').replace(/^const /gm,'var ');
const pad=n=>String(n).padStart(2,'0');global.isoD=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;global.uid=()=>'u'+(++global.__u);global.__u=0;global.save=global.toast=()=>{};
global.taxRate=id=>(S.taxes.find(t=>t.id===id)||{}).rate||0;global.evt=()=>null;global.ptype=()=>null;global.isCustom=()=>false;global.depPct=()=>50;global.repRange='custom';global.REP_FROM='2027-02-01';global.REP_TO='2027-02-28';
const it=(p,q=1,tax='ms',cost='')=>({typeName:'Cake',qty:q,price:String(p),cost:String(cost),tax}),o=(id,date,items,pay,x={})=>({id,no:id,kind:'Order',status:'Confirmed',handoff:'Collected',date,issued:date,customer:id,items,payments:pay.map((p,i)=>({id:id+i,amount:p[0],method:p[1],date:p[2]})),...x});
global.S={settings:{mileRate:0.7},taxes:[{id:'ms',name:'Mississippi',rate:7}],lists:{},vouchers:[],credits:[],recurring:[],bills:[],otherIncome:[{date:'2027-02-07',amount:120,category:'Classes'}],trips:[{date:'2027-02-10',miles:24.8}],
 expenses:[{date:'2027-02-04',amount:84.37,category:'Ingredients'},{date:'2027-02-09',amount:45.10,category:'Packaging'},{date:'2027-02-10',amount:19.99,category:'Marketing'},{date:'2027-02-13',amount:350,category:'Rent & utilities'}],
 orders:[o('a','2027-02-03',[it(300,1,'ms',60)],[[160.5,'Zelle','2027-01-20'],[160.5,'Cash','2027-02-03']],{tips:[{id:'t',amount:20,method:'Cash',date:'2027-02-03'}]}),
 o('b','2027-02-06',[it(33.33,3,'ms',10)],[[106.99,'Venmo','2027-02-01']]),o('d','2027-02-12',[it(250,1,'none',40)],[[250,'Venmo','2027-02-05'],[-40,'Refund (Venmo)','2027-02-12'],[40,'Complimentary','2027-02-12']]),
 o('e','2027-02-20',[it(500,1,'ms',90)],[[300,'Cash','2027-02-10']],{handoff:'Delivered',fee:25}),o('f','2027-02-25',[it(200)],[[107,'Zelle','2027-02-02'],[-32,'Refund (Zelle)','2027-02-08']],{status:'Cancelled',cancel:{at:'2027-02-08T18:00:00Z'}}),
 o('g','2027-03-06',[it(400)],[[214,'Cash','2027-02-11']]),o('q','2027-02-21',[it(999)],[],{kind:'Quote'}),o('s','2027-02-19',[it(777)],[[777,'Cash','2027-02-19']],{sample:true})]};
(0,eval)(src);const near=(a,b,m)=>A.ok(Math.abs(a-b)<0.005,`${m}: got ${a}, by hand ${b}`);
// cash month: 160.50+20+106.99+250-40+300+107-32+214+120; sales tax inside it: 10.50+7.00+0+18.75+0+14
let m=moneyFor('2027-02');near(m.income,1206.49,'Money In');near(m.taxIn,50.25,'Sales tax inside Money In');near(m.expenses,499.46,'Expenses');near(m.mileCost,17.36,'Mileage');near(m.profit,1206.49-50.25-499.46-17.36,'Overview profit');
let P=plData();near(P.income,1349.99,'P&L income');near(P.cogs,220+129.47,'Cost of goods');near(P.net,1349.99-349.47-19.99-350-17.36,'Net profit');near(P.r.tax,63,'Sales tax collected');near(P.r.kept,75,'Deposit kept');near(P.r.received,1206.49,'Money received');near(P.r.owed,260,'Still owed');A.equal(P.r.orders.length,4,'only real booked orders count');
// tax worksheet: every cost on it adds up to the Profit & Loss, and cash basis is money received without the sales tax (and with classes)
{const L=schedC(),by=n=>L.filter(x=>x[0]===n).reduce((a,x)=>a+x[2],0);near(L.slice(2).reduce((a,x)=>a+x[2],0),P.income-P.net,'Schedule C costs');near(L[0][2],1349.99,'Schedule C income');near(L[1][2],1206.49-50.25,'Schedule C cash basis');near(by('4'),349.47,'line 4');near(by('8'),19.99,'line 8');near(by('9'),17.36,'line 9');near(by('20'),350,'line 20')}
S.settings.plNoItemCost=true;near(plData().cogs,129.47,'Receipts only');near(+plMonthsCsv()[1][2],129.47,'Receipts only by month');S.settings.plNoItemCost=false;
const mo=plMonthsCsv()[1];near(+mo[1],P.income,'by month income');near(+mo[6],P.net,'by month net');near(taxByMonth()[0][1].tax,63,'tax by month');near(taxByRate().reduce((a,x)=>a+x[2],0),63,'tax by rate');
A.ok(P.r.pay.every((x,i,L)=>!i||L[i-1].p.date<=x.p.date),'payments are listed by date');
// Still Owed is one count everywhere (card 144099e5): booked orders only, done ones too; never quotes, cancelled or sample orders
near(owedSum(),260+214,'Still Owed on every booked order');near(owedSum(P.r.orders),P.r.owed,'Still Owed on the orders in a report');A.equal(bookedOrders().length,5,'booked = not quotes, cancelled or samples');
{const x=o('x','2026-12-12',[it(300,1,'none')],[],{status:'Completed'});S.orders.push(x,o('y','2026-12-12',[it(50,1,'none')],[],{sample:true}));near(owedSum(),474+300,'a done order that still owes counts; a sample order never does');S.orders.splice(-2,2)}
near(valueSum(bookedOrders().filter(x=>x.date<'2027-03')),321+106.99+250+560,'booked value');
// mileage or real car costs: tax rules allow one, so the Profit & Loss counts what the artist picks, and every copy of it agrees
{S.expenses.push({date:'2027-02-15',amount:30,category:'Gas'});const b=plData();A.ok(b.both,'mileage and car costs both found');near(b.net,P.net-30,'both counted until a pick');const b0=moneyFor('2027-02');
 for(const[w,want]of[['miles',P.net],['car',P.net+17.36-30]]){S.settings.plCar=w;const q=plData(),Lc=schedC();near(q.net,want,'pick '+w);near(+plMonthsCsv()[1][6],want,'by month follows pick '+w);near(Lc.slice(2).reduce((a,x)=>a+x[2],0),q.income-q.net,'Schedule C follows pick '+w);const mf=moneyFor('2027-02');near(mf.profit,b0.profit+(w==='miles'?30:b0.mileCost),'Money tab follows pick '+w)}
 delete S.settings.plCar;S.expenses.pop()}
// anything that totals money must skip sample orders
for(const f of ['cashAhead','sideMoney','arHtml','next30','reportData','moneyIn','yearEndCard','sideOrders','sideCalendar','sideToday'])A.ok(/realOrders\(\)|bookedOrders\(\)|owedSum\(|openQuoteList\(\)|!o\.sample|o\.sample\)/.test(grab(f)),f+' would count sample orders');
A.ok(!/S\.orders/.test(grab('cashAhead'))&&!/S\.orders/.test(grab('sideMoney')),'use realOrders() for money totals');
// QuickBooks: no minus amounts in the Credit column
A.ok(/\+p\.amount<0\?\["",n\(-p\.amount\)\]/.test(grab('accountantZip')),'refunds go in Debit');
// repeating on the 31st lands on the last day of a short month
{const R=Date;class F extends R{constructor(...a){super(...(a.length?a:['2027-04-30T12:00:00']))}}global.Date=F;S.recurring=[{id:'r',amount:9,category:'x',day:31,start:'2027-01',last:'2027-01'}];const n=S.expenses.length;recurRun();A.deepEqual(S.expenses.slice(n).map(e=>e.date),['2027-02-28','2027-03-31','2027-04-30']);global.Date=R}
// random months: the parts always add up to the whole, in whole cents
let sd=7;const rnd=n=>{sd=(sd*16807)%2147483647;return sd%n};S.taxes.push({id:'tn',name:'Tennessee',rate:9.75});
for(let k=0;k<400;k++){S.orders=Array.from({length:1+rnd(6)},(_,i)=>{const x=o('z'+i,`2027-02-${pad(1+rnd(28))}`,Array.from({length:1+rnd(3)},()=>it((rnd(50000)/100).toFixed(2),1+rnd(4),['ms','tn','none'][rnd(3)])),[],rnd(3)?{}:{handoff:'Delivered',fee:rnd(60)});const t=totals(x);if(rnd(2))x.payments=[{id:'p',amount:t.total,method:'Cash',date:x.date}];return x});
 const r=reportData();near(r.sales+r.fees+r.tax,S.orders.reduce((a,x)=>a+totals(x).total,0),'sales+fees+tax = totals');near(taxByRate().reduce((a,x)=>a+x[2],0),r.tax,'rates add up');near(taxByRate().reduce((a,x)=>a+x[1],0),r.sales,'sales by rate add up');const mm=moneyFor('2027-02');A.ok(mm.taxIn<=r.tax+0.01&&mm.taxIn>=0)}
console.log('OK: Bakery Books math matches the hand-worked month');
