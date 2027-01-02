// One serving chart for the whole site (owner, Jan 2). Runs before every publish (tools/check-names.py).
// shop.html SERV is the chart; the order form, the calculator and its table, the Studio, the website templates and the demo must match it.
const fs=require('fs'),A=require('assert'),R=__dirname+'/../../',rd=f=>fs.readFileSync(R+f,'utf8'),pick=(f,rx)=>{const m=rx.exec(rd(f));A.ok(m,'no serving chart found in '+f);return (0,eval)('('+m[1]+')')};
const S=pick('shop.html',/const SERV=(\{round:.*?\}\});/),W=S.round.w,P=S.round.p,same=(a,b,n)=>A.deepEqual(JSON.parse(JSON.stringify(a)),JSON.parse(JSON.stringify(b)),n+' has different serving numbers');
for(const f of ['request.html','assets/botanical/look.js','assets/sugarbow/look.js','assets/nocturne/look.js']){const c=pick(f,/SVC ?= ?(\{.*?\}\s?\}\s?\});/);same(c.r.p,P,f);same(c.r.w,W,f);same(c.s.p,S.square.p,f);same(c.s.w,S.square.w,f)}
for(const f of ['studio-old.html','studio.html']){const c=pick(f,/const SERV_CHART=(\{.*?\}\}\});/);same(c.round.party,P,f);same(c.round.wedding,W,f);same(c.square.party,S.square.p,f);same(c.square.wedding,S.square.w,f)}
const C='cake-pricing-calculator.html',ch=pick(C,/const CH=(\{.*?\}\});/);for(const d in ch){A.equal(ch[d].wedding,W[d],C+' '+d+'" wedding');A.equal(ch[d].party,P[d],C+' '+d+'" party')}
const rows=[...rd(C).matchAll(/<tr><td>(\d+)"<\/td><td>(\d+)<\/td><td>(\d+)<\/td><\/tr>/g)];A.deepEqual(rows.map(r=>r[1]),Object.keys(ch),C+' table lists every size in the calculator');rows.forEach(r=>{A.equal(+r[2],W[r[1]],C+' table '+r[1]+'" wedding');A.equal(+r[3],P[r[1]],C+' table '+r[1]+'" party')});
same(pick('assets/tpl-boutique.js',/PARTY=(\{.*?\})/),P,'assets/tpl-boutique.js');
// every place that names round sizes next to a number uses the party numbers, the order form's own default
const sum=z=>z.match(/\d+(?=")/g).reduce((a,d)=>a+P[d],0),pair=(f,rx)=>{const L=[...rd(f).matchAll(rx)];A.ok(L.length,'nothing to check in '+f);L.forEach(m=>{const a=/"/.test(m[1])?[m[1],m[2]]:[m[2],m[1]];A.equal(+a[1],sum(a[0]),f+': '+a[0]+' says '+a[1])})},Z='((?:\\d+"\\+?)+)';
pair('assets/botanical/look.js',new RegExp('About (\\d+) Servings · '+Z,'g'));pair('assets/nocturne/look.js',new RegExp('About (\\d+) Servings · '+Z,'g'));pair('assets/personas.js',new RegExp(Z+', about (\\d+) servings','g'));pair('assets/personas.js',new RegExp("n: '"+Z+"', s: (\\d+)",'g'));
pair('assets/confetti/look.html',new RegExp("data-dims='"+Z+"' data-servings=\"Serves ~(\\d+)",'g'));pair('assets/atelier/look.js',new RegExp("dimsText: '"+Z+"', heightIn: \\d+, servings: '(\\d+) Guests",'g'));
JSON.parse(rd('assets/demo/demo-site.json')).shop_site.site.serv.filter(x=>/^[\d"+]+$/.test(x.n)).forEach(x=>A.equal(x.s,sum(x.n),'demo website: '+x.n));
console.log('OK: one serving chart everywhere');
