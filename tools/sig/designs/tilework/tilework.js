/* TILEWORK (tilework): an old bakery's painted cement tiles, from the lintel to the doorstep.
   One global, DCBTile. draw(state, page, ui) returns the whole customer page as HTML; nothing here sends anything.
   Every pattern is drawn in code from the artist's own colors. Classes are tw-*. */
window.DCBTile=(()=>{
'use strict';
const esc=v=>String(v==null?'':v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const has=v=>!!String(v==null?'':v).trim(),money=n=>'$'+Number(n).toLocaleString('en-US');
const paras=t=>String(t||'').split(/\n+/).filter(has).map(p=>`<p>${esc(p)}</p>`).join('');
/* ---------- colors ---------- */
const hex=h=>{h=String(h||'').replace('#','');if(h.length===3)h=[...h].map(c=>c+c).join('');return /^[0-9a-f]{6}$/i.test(h)?[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)):[0,0,0]};
const lum=h=>{const[r,g,b]=hex(h).map(v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4});return .2126*r+.7152*g+.0722*b};
const con=(a,b)=>{const x=lum(a),y=lum(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
const mix=(a,b,t)=>{const A=hex(a),B=hex(b);return'#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('')};
const on=(bg,dark)=>con(bg,'#ffffff')>=4.5||con(bg,'#ffffff')>=con(bg,dark)?'#ffffff':dark;
/* move a color toward dark or light until it can be read on the ground behind it */
const read=(c,bg,min=4.5)=>{const to=lum(bg)>.35?'#000000':'#ffffff';let x=c;for(let i=0;i<20&&con(x,bg)<min;i++)x=mix(x,to,.1);return x};
function colors(B){STYLE=STY[B.pattern]?B.pattern:'tile';const ink0='#17292b',m=B.main,s=B.second,f=B.soft,p=B.paper,ink=con(ink0,p)>=7?ink0:read(ink0,p,7);
 return{m,s,f,p,ink,om:on(m,ink0),os:on(s,ink0),of:on(f,ink0),mp:read(m,p),mf:read(m,f),sm:read(s,m),line:mix(ink,p,.78),b:con(m,p)>=1.6?m:ink}}
/* ---------- patterns: one 40 by 40 tile each, in four colors ---------- */
const c=(x,y,r,f)=>`<circle cx='${x}' cy='${y}' r='${r}' fill='${f}'/>`,d=(p,f)=>`<path d='${p}' fill='${f}'/>`,cor=(r,f)=>c(0,0,r,f)+c(40,0,r,f)+c(0,40,r,f)+c(40,40,r,f);
const PAT=[
 (a,b,e)=>cor(9,e)+d('M20 1l5.500 13.500L39 20l-13.500 5.500L20 39l-5.500-13.500L1 20l13.500-5.500z',a)+c(20,20,5,b),
 (a,b,e)=>d('M0 0Q20 0 20 20Q0 20 0 0M40 0Q40 20 20 20Q20 0 40 0M40 40Q20 40 20 20Q40 20 40 40M0 40Q0 20 20 20Q20 40 0 40',a)+c(20,20,4.500,b)+c(20,0,4,e)+c(20,40,4,e)+c(0,20,4,e)+c(40,20,4,e),
 (a,b,e,g)=>cor(20,a)+cor(13,g)+cor(7,b)+d('M20 11l9 9-9 9-9-9z',e),
 (a,b,e,g)=>d('M20 0l20 20-20 20L0 20z',a)+d('M20 8l12 12-12 12L8 20z',g)+d('M20 13l7 7-7 7-7-7z',b)+cor(6,e),
 (a,b,e)=>d('M20 20L0 0h20zM20 20L40 0v20zM20 20l20 20H20zM20 20L0 40V20z',a)+d('M20 20L20 0h20zM20 20h20v20zM20 20v20H0zM20 20H0V0z',e)+c(20,20,5.500,b),
 (a,b,e)=>c(20,11,9,a)+c(29,20,9,a)+c(20,29,9,a)+c(11,20,9,a)+d('M20 13l7 7-7 7-7-7z',b)+d('M0 0h9L0 9zM40 0v9l-9-9zM40 40h-9l9-9zM0 40v-9l9 9z',e),
 (a,b,e,g)=>c(20,0,14,a)+c(40,20,14,a)+c(20,40,14,a)+c(0,20,14,a)+c(20,0,7,g)+c(40,20,7,g)+c(20,40,7,g)+c(0,20,7,g)+c(20,20,5,b)+cor(4,e),
 (a,b,e)=>d('M14 0h12v14h14v12H26v14H14V26H0V14h14z',a)+c(20,20,6,b)+cor(9,e)];
/* the artist picks the decoration: painted tiles, petals, dots or plain blocks. Same four colors, same layout. */
const el=(rx,ry,rot,f,x=20,y=20)=>`<ellipse cx='${x}' cy='${y}' rx='${rx}' ry='${ry}' fill='${f}' transform='rotate(${rot} 20 20)'/>`,ring=(n,r,pr,f,x=20,y=20)=>Array.from({length:n},(_,i)=>c((x+r*Math.cos(i*2*Math.PI/n-Math.PI/2)).toFixed(1),(y+r*Math.sin(i*2*Math.PI/n-Math.PI/2)).toFixed(1),pr,f)).join(''),bx=f=>`<rect x='3' y='3' width='34' height='34' fill='${f}'/>`;
const leaf=(x,y,f)=>d(`M20 20Q${x} 20 ${x} ${y}Q20 ${y} 20 20`,f);
const STY={tile:PAT,
 petals:[
  (a,b,e)=>el(5.500,13,0,a,20,9)+el(5.500,13,90,a,20,9)+el(5.500,13,180,a,20,9)+el(5.500,13,270,a,20,9)+cor(5,e)+c(20,20,4.500,b),
  (a,b,e)=>[0,45,90,135,180,225,270,315].map(r=>el(3.600,8,r,a,20,10)).join('')+c(20,20,5,b)+cor(3.500,e),
  (a,b,e)=>leaf(2,2,a)+leaf(38,38,a)+leaf(38,2,e)+leaf(2,38,e)+c(20,20,4,b),
  (a,b,e,g)=>ring(5,8,6.500,a)+c(20,20,4.500,b)+cor(6,e)+cor(2.500,g),
  (a,b,e)=>ring(6,10,5,e)+ring(6,10,2.200,a)+c(20,20,6,a)+c(20,20,2.500,b),
  (a,b,e)=>el(4.500,11,45,a,20,8)+el(4.500,11,135,a,20,8)+el(4.500,11,225,a,20,8)+el(4.500,11,315,a,20,8)+el(3,7,0,e,20,8)+el(3,7,90,e,20,8)+el(3,7,180,e,20,8)+el(3,7,270,e,20,8)+c(20,20,3.500,b),
  (a,b,e)=>ring(5,5,4,a,12,12)+c(12,12,2.500,b)+ring(5,5,4,e,28,28)+c(28,28,2.500,b)+c(30,9,2.200,a)+c(10,31,2.200,e),
  (a,b,e,g)=>ring(8,13,4.500,a)+c(20,20,9,e)+ring(8,6,2,g)+c(20,20,3,b)],
 dots:[
  (a,b,e)=>c(20,20,11,a)+cor(6,e)+c(20,20,3.500,b),
  (a,b,e)=>c(10,10,5.500,a)+c(30,30,5.500,a)+c(30,10,5.500,e)+c(10,30,5.500,e)+c(20,20,2.500,b),
  (a,b,e,g)=>c(20,20,14,a)+c(20,20,9,g)+c(20,20,4,b),
  (a,b,e)=>c(20,20,11,e)+c(20,20,5.500,a)+cor(3,b),
  (a,b,e)=>c(9,11,6,a)+c(29,8,3.500,e)+c(31,27,7,a)+c(13,30,4.500,e)+c(21,19,2.500,b),
  (a,b,e,g)=>cor(14,a)+cor(8,g)+cor(3.500,b)+c(20,20,4,e),
  (a,b,e)=>c(13,20,7.500,a)+c(27,20,7.500,e)+c(20,20,2.500,b),
  (a,b,e)=>ring(8,12,3.200,a)+c(20,20,5.500,e)+c(20,20,2,b)],
 plain:[0,1,2,3,4,5,6,7].map(i=>(a,b,e)=>bx([a,e,a,b][i%4]))};
let STYLE='tile';
const memo={};
const uri=(i,g,a,b,e)=>{const k=[STYLE,i%8,g,a,b,e].join();return memo[k]||(memo[k]=`url('data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'><rect width='40' height='40' fill='${g}'/>${STY[STYLE][i%8](a,b,e,g)}${STYLE==='tile'?`<path d='M0 .4H40M.4 0V40' stroke='${mix(g,'#000000',.22)}' stroke-width='.8' opacity='.5'/>`:''}</svg>`).replace(/'/g,'%27')}')`)};
/* a surface tiled in its own color, quiet enough to read on; and a border course of four tiles in a row */
const tone=(i,g,o)=>{const k=lum(g)<.2?.6:1;return uri(i,g,mix(g,o,.1*k),mix(g,o,.05*k),mix(g,o,.15*k))};
const band=T=>`url('data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${T.length*40} 40'>${T.map(([i,g,a,b,e],n)=>`<svg x='${n*40}' width='40' height='40' viewBox='0 0 40 40'><rect width='40' height='40' fill='${g}'/>${STY[STYLE][i%8](a,b,e,g)}${STYLE==='tile'?`<path d='M0 .4H40M.4 0V40' stroke='${mix(g,'#000000',.22)}' stroke-width='.8' opacity='.5'/>`:''}</svg>`).join('')}</svg>`).replace(/'/g,'%27')}')`;
/* flavor words to a color; anything unknown is vanilla */
const FC=[[/choc|fudge|cocoa|ganache|oreo|cookie/i,'#5a3324'],[/red velvet/i,'#a3262b'],[/straw|pink|champ|rose/i,'#ee9fa8'],[/rasp|berr|cherry/i,'#b52a54'],[/lemon|citrus|lime/i,'#f6d43c'],[/orange|apricot|peach|mango/i,'#f19a3e'],[/caramel|coffee|mocha|maple|butterscotch|peanut|hazel/i,'#c07c38'],[/carrot|spice|pumpkin|cinnamon/i,'#cf7434'],[/pistach|mint|matcha/i,'#9dbb77'],[/lavender|ube|grape|blue/i,'#8d7bb8'],[/funfetti|confetti|sprinkle/i,'#f28aa9'],[/coconut|white|cream cheese|fondant/i,'#f4f1ea'],[/almond|butter|vanilla/i,'#f5e2a6']];
const tint=n=>(FC.find(x=>x[0].test(n))||[0,'#f5e2a6'])[1];
/* ---------- the sections: page, name, what counts as filled in ---------- */
const some=(L,k)=>(L||[]).filter(x=>k.some(y=>has(x[y])));
const SEC={
 welcome:{p:'home',n:'Welcome',ok:s=>has(s.biz.name)||has(s.sec.welcome.photo)},
 glance:{p:'home',n:'At a Glance',ok:s=>glance(s).length>0},
 favorites:{p:'home',n:'Favorites',ok:s=>gal(s).some(x=>x.star)},
 about:{p:'about',n:'About',ok:s=>has(s.sec.about.body)},
 reviews:{p:'about',n:'Reviews',ok:s=>revs(s).length>0},
 gallery:{p:'cakes',n:'Gallery',ok:s=>gal(s).length>0},
 menu:{p:'cakes',n:'Cakes and Treats',ok:s=>some(s.sec.menu.items,['n']).length>0},
 flavors:{p:'flavors',n:'Flavors',ok:s=>FL.some(([k])=>some(s.sec.flavors[k],['n']).length)},
 sizes:{p:'flavors',n:'Sizes and Servings',ok:s=>sizes(s).length>0},
 steps:{p:'ordering',n:'How to Order',ok:s=>some(s.sec.steps.items,['n']).length>0},
 lead:{p:'ordering',n:'Lead Times',ok:s=>leads(s).length>0},
 dates:{p:'ordering',n:'Open Dates',ok:s=>+s.sec.dates.notice>0||(s.sec.dates.closed||[]).length>0||has(s.sec.dates.full)},
 policies:{p:'ordering',n:'Policies',ok:s=>pols(s).length>0||+s.sec.policies.pct>0},
 delivery:{p:'delivery',n:'Pickup and Delivery',ok:s=>{const D=s.sec.delivery;return has(D.pickup)||has(D.setup)||some(D.zones,['n']).length>0}},
 allergens:{p:'delivery',n:'Allergen Notice',ok:s=>has(s.sec.allergens.body)},
 care:{p:'delivery',n:'Cake Care',ok:s=>some(s.sec.care.items,['b']).length>0},
 faq:{p:'contact',n:'FAQ',ok:s=>s.sec.faq.items.some(x=>has(x.q)&&has(x.a))},
 contact:{p:'contact',n:'Contact',ok:s=>has(s.biz.email)||has(s.biz.phone)||has(s.biz.area)||hours(s).length>0||soc(s).length>0},
 order:{p:'order',n:'Order Form',ok:s=>has(s.biz.name)}};
const PAGES=[['home','Home'],['about','About'],['cakes','Cakes'],['flavors','Flavors and Sizes'],['ordering','How to Order'],['delivery','Delivery and Care'],['contact','FAQ and Contact'],['order','Request a Cake']];
const FL=[['cake','Cake Flavors'],['fill','Fillings'],['frost','Frostings']];
const POL=[['deposit','Deposit'],['payment','Payment'],['cancel','Cancellation'],['refund','Refunds']];
const SOC=[['instagram','Instagram'],['facebook','Facebook'],['tiktok','TikTok'],['pinterest','Pinterest']];
const gal=s=>s.sec.gallery.items.filter(x=>has(x.src)),revs=s=>s.sec.reviews.items.filter(x=>x.show!==false&&has(x.body)),
 sizes=s=>s.sec.sizes.items.filter(x=>has(x.n)&&+x.s>0).sort((a,b)=>a.s-b.s),leads=s=>s.sec.lead.items.filter(x=>has(x.n)&&+x.w>0),
 pols=s=>POL.filter(([k])=>has(s.sec.policies[k])),hours=s=>some(s.biz.hours,['h']).filter(x=>has(x.d)),
 soc=s=>SOC.map(([k,n])=>[n,(s.biz.social||{})[k]]).filter(x=>/^(https?:\/\/|@|[\w.]+$|[\w.-]+\.\w+\/)/.test(String(x[1]||'').trim())).map(([n,v])=>{v=v.trim();return[n,/^https?:/.test(v)?v:/[/]/.test(v)?'https://'+v:`https://www.${n.toLowerCase()}.com/${n==='TikTok'?'@':''}${v.replace('@','')}`]});
const shown=(s,k)=>s.on[k]!==false&&SEC[k].ok(s);
const status=(s,k)=>s.on[k]===false?'off':SEC[k].ok(s)?'on':'blank';
const secsOf=(s,p)=>s.order.filter(k=>SEC[k]&&SEC[k].p===p&&shown(s,k));
const pages=s=>PAGES.filter(([p])=>secsOf(s,p).length);
/* a page holding one section is called by that section's name, so the menu never promises something hidden */
const pageName=(s,p)=>{const L=secsOf(s,p),n=(PAGES.find(x=>x[0]===p)||[])[1];if(p==='home'||p==='order')return n;return L.length===1?SEC[L[0]].n:p==='about'&&!L.includes('about')?'Reviews':p==='cakes'&&!L.includes('gallery')?'Menu':n};
/* ---------- dates ---------- */
const iso=t=>[t.getFullYear(),t.getMonth()+1,t.getDate()].map(n=>String(n).padStart(2,'0')).join('-'),day=n=>{const t=new Date();t.setHours(12,0,0,0);t.setDate(t.getDate()+n);return t};
const nice=(t,o)=>t.toLocaleDateString('en-US',o||{weekday:'long',month:'long',day:'numeric'});
function openOn(s,t){const D=s.sec.dates;if(!shown(s,'dates'))return iso(t)>=iso(day(0));return iso(t)>=iso(day(+D.notice||0))&&!(D.closed||[]).includes(t.getDay())&&!String(D.full||'').split(/[\s,]+/).includes(iso(t))}
const nextOpen=s=>{if(!shown(s,'dates'))return null;for(let i=0;i<120;i++)if(openOn(s,day(i)))return day(i);return null};
function glance(s){const g=[],n=nextOpen(s),low=(k)=>shown(s,k)?Math.min(...s.sec[k].items.map(x=>+x.p).filter(x=>x>0)):Infinity,z=low('sizes'),m=low('menu');
 if(n)g.push(['Next Open Date',nice(n),'dates']);if(z<Infinity)g.push(['Cakes From',money(z),'sizes']);else if(m<Infinity)g.push(['Prices From',money(m),'menu']);
 if(has(s.biz.area))g.push([shown(s,'delivery')?'Delivery Area':'Service Area',s.biz.area,shown(s,'delivery')?'delivery':shown(s,'contact')?'contact':'']);return g}
/* ---------- pieces ---------- */
const img=(x,a,cl)=>`<img src="${esc(x)}" alt="${esc(a||'')}" decoding="async"${cl?` class="${cl}"`:''}>`;
const go=(p,k)=>`data-go="${p}"${k?` data-to="${k}"`:''} href="#${p}"`,link=k=>go(SEC[k].p,k);
const cta=(s,t,cl)=>shown(s,'order')?`<a class="tw-b ${cl||''}" ${go('order')}><span>${t||'Request a Cake'}</span></a>`:'';
const H=(s,k,def,tag)=>`<${tag||'h2'} class="tw-h">${esc(has(s.sec[k].title)?s.sec[k].title:def)}</${tag||'h2'}>`;
const inch=n=>esc(n).replace(/\+/g,' + ');
const wk=w=>w<1?`${Math.round(w*7)} days`:w>=8&&w%4===0?`${w/4} months`:`${w} week${+w===1?'':'s'}`;

const DRAW={
 /* a photo cut like stairs, with loose tiles filling the steps */
 welcome(s,C){const W=s.sec.welcome,ph=has(W.photo),nm=s.biz.name;return`<div class="tw-wel${ph?'':' bare'}"><div class="tx">${H(s,'welcome',nm,'h1').replace('tw-h"',`tw-h${nm.length>26?' lg':''}"`)}${has(W.script)?`<p class="tw-s">${esc(W.script)}</p>`:''}${has(W.intro)?`<p class="in">${esc(W.intro)}</p>`:''}<div class="wb">${cta(s,'','two')}${shown(s,'gallery')?`<a class="tw-l" ${link('gallery')}>See the Cakes</a>`:''}</div></div><div class="ph">${ph?img(W.photo,W.alt||'A cake by '+nm).replace('loading="lazy" ',''):''}</div>${[0,3,5,1,6,2].map((p,i)=>`<i class="t t${i}" style="background-image:${uri(p,[C.s,C.f,C.p][i%3],[C.m,C.m,C.m][i%3],[C.p,C.s,C.f][i%3],[C.f,C.p,C.s][i%3])}"></i>`).join('')}</div>`},
 /* one plain sentence, each fact a link */
 glance(s){return`<dl class="tw-gl">${glance(s).map(([a,b,k])=>`<div><dt>${a}</dt><dd>${k?`<a ${link(k)}>${esc(b)}</a>`:esc(b)}</dd></div>`).join('')}</dl>`},
 /* three photos walking down a step at a time */
 favorites(s){return`${H(s,'favorites','Three Favorites')}<div class="tw-fav">${gal(s).filter(x=>x.star).slice(0,3).map(x=>`<figure><button type="button" data-see="${s.sec.gallery.items.indexOf(x)}">${img(x.src,x.n)}</button><figcaption>${has(x.n)?`<b>${esc(x.n)}</b>`:''}${has(x.c)?`<span>${esc(x.c)}</span>`:''}</figcaption></figure>`).join('')}</div>`},
 /* a photo turned on its corner, the words following its edge */
 about(s,C){const A=s.sec.about,ph=has(A.photo);return`<div class="tw-ab${ph?'':' np'}">${ph?`<div class="dm">${img(A.photo,A.alt||'At work in the kitchen')}</div>`:''}${H(s,'about','About '+s.biz.name)}${paras(A.body)}${has(A.sign)?`<p class="tw-s">${esc(A.sign)}</p>`:''}</div>`},
 /* real words from real orders: one large, the rest stepping beside it */
 reviews(s){const R=revs(s);return`${H(s,'reviews','What Customers Say')}<div class="tw-rv n${Math.min(R.length,3)}">${R.map((r,i)=>`<blockquote${i?'':' class="big"'}><p>${esc(r.body)}</p><footer>${[r.name,r.cake].filter(has).map(esc).join(', ')}</footer></blockquote>`).join('')}</div>`},
 /* checkerboard: a photo, then its name tile, turning at every row */
 gallery(s,C,u){const G=gal(s),K=[...new Set(G.map(x=>x.c).filter(has))],cur=K.includes(u.cat)?u.cat:'',L=G.filter(x=>!cur||x.c===cur);return`<div class="tw-ga"><div class="ix">${H(s,'gallery','Gallery')}${K.length>1?`<div class="ks" role="group" aria-label="Kind of cake">${['',...K].map(k=>`<button type="button" data-cat="${esc(k)}" aria-pressed="${k===cur}">${esc(k||'All')}</button>`).join('')}</div>`:''}</div><div class="ck">${L.map((x,i)=>`<figure class="g${i%3}"><button type="button" data-see="${s.sec.gallery.items.indexOf(x)}" aria-label="Open ${esc(x.n||'photo')}">${img(x.src,x.n)}</button><figcaption>${has(x.n)?`<b>${esc(x.n)}</b>`:''}${!cur&&has(x.c)?`<span>${esc(x.c)}</span>`:''}</figcaption></figure>`).join('')}</div></div>`},
 /* price lines that slide open to a photo */
 menu(s,C,u){const L=some(s.sec.menu.items,['n']),o=u.menu==null?0:u.menu;return`${H(s,'menu','Cakes and Treats')}<div class="tw-mn">${L.map((x,i)=>{const more=has(x.d)||has(x.src)||shown(s,'order');return`<div class="r${i===o?' op':''}"><button type="button" data-menu="${i}" aria-expanded="${i===o}"${more?'':' disabled'}><b>${esc(x.n)}</b>${+x.p?`<span>from ${money(x.p)}${has(x.u)?` ${esc(x.u)}`:''}</span>`:'<span>By quote</span>'}</button><div class="m"${i===o?'':' hidden'}>${has(x.src)?img(x.src,x.n):''}<div>${paras(x.d)}${shown(s,'order')?`<a class="tw-l" ${go('order')} data-kind="${esc(x.n)}">Order This</a>`:''}</div></div></div>`}).join('')}</div>`},
 /* pick one of each and the floor is laid from them */
 flavors(s,C,u){const F=s.sec.flavors,G=FL.map(([k,n])=>[k,n,some(F[k],['n'])]).filter(x=>x[2].length),P={};G.forEach(([k,,L])=>{P[k]=(L.find(x=>x.n===u.pick[k])||L[0]).n});
  return`<div class="tw-fl"><div class="fr"><div class="flo" aria-hidden="true">${floor(P,C)}</div><p aria-live="polite">${G.map(([k])=>esc(P[k])).join(', ')}</p>${shown(s,'order')?`<a class="tw-b two" ${go('order')} data-flv="1"><span>Order These Flavors</span></a>`:''}</div><div class="ls">${H(s,'flavors',G.length>1?'Flavors, Fillings and Frostings':G[0][1])}<p class="hint">Tap one of each to lay your own floor.</p>${G.map(([k,n,L])=>`<h3>${n}</h3><ul>${L.map(x=>`<li><button type="button" data-flav="${k}" data-v="${esc(x.n)}" aria-pressed="${P[k]===x.n}"><i style="background-image:${sw(k,x.n,C)}"></i><span><b>${esc(x.n)}</b>${has(x.d)?`<small>${esc(x.d)}</small>`:''}${+x.p?`<small>adds ${money(x.p)}</small>`:''}</span></button></li>`).join('')}</ul>`).join('')}</div></div>`},
 /* one tile is one slice */
 sizes(s,C,u){const L=sizes(s),g=u.guests,fit=L.find(x=>+x.s>=g),mx=Math.max(...L.map(x=>+x.s));return`<div class="tw-sz"><div class="q">${H(s,'sizes','Sizes and Servings')}<label for="tw-guests">How many guests?</label><div class="gs"><button type="button" data-g="-5" aria-label="Fewer guests">−</button><input id="tw-guests" type="number" inputmode="numeric" min="1" max="500" value="${g}"><button type="button" data-g="5" aria-label="More guests">+</button></div><p aria-live="polite">${fit?`A <b>${inch(fit.n)}</b> cake is the right size.`:`That is more than ${mx} slices, so we'd plan a cake and extra sheet cakes together.`}</p>${has(s.sec.sizes.note)?`<p class="nt">${esc(s.sec.sizes.note)}</p>`:''}</div><div class="un"><p class="ky">One tile is one slice</p>${L.map(x=>`<div class="s${x===fit?' fit':''}"><div class="l"><b>${inch(x.n)}</b><span>${esc(x.s)} slices${+x.p?`, from ${money(x.p)}`:''}</span></div><div class="k" style="--n:${+x.s};--rows:${Math.ceil(+x.s/20)};background-image:${uri(3,C.p,x===fit?C.m:mix(C.m,C.p,.55),C.s,x===fit?C.s:C.f)}" role="img" aria-label="${esc(x.s)} slices">${+x.s%20?`<i style="--e:${+x.s%20}"></i>`:''}</div></div>`).join('')}</div></div>`},
 /* a flight of tiled stairs, each one wider */
 steps(s,C){const L=some(s.sec.steps.items,['n']);return`${H(s,'steps','How to Order')}<ol class="tw-st">${L.map((x,i)=>`<li style="--i:${L.length-1-i};--ri:${uri([1,6,5,3,0,7][i%6],i%2?C.f:C.p,C.m,C.s,i%2?C.p:C.f)}"><div><h3>${esc(x.n)}</h3>${paras(x.d)}</div></li>`).join('')}</ol>${cta(s)}`},
 /* how far ahead: bars on one ruler */
 lead(s,C){const L=leads(s),mx=Math.max(...L.map(x=>+x.w));return`<div class="tw-ld">${H(s,'lead','How Far Ahead to Book')}<dl>${L.map((x,i)=>`<div><dt>${esc(x.n)}</dt><dd><i style="width:${Math.max(6,Math.sqrt(x.w/mx)*100)}%;background-image:${uri(4,C.s,C.m,C.p,C.s)}"></i><b>${wk(+x.w)}</b></dd></div>`).join('')}</dl>${has(s.sec.lead.note)?`<p>${esc(s.sec.lead.note)}</p>`:''}</div>`},
 /* six weeks at once, open days tiled */
 dates(s,C){const st=day(-new Date().getDay()),n=nextOpen(s);let o='';for(let w=0;w<6;w++){const F=new Date(st);F.setDate(F.getDate()+w*7);o+=`<div class="w"><b>${w===0||F.getDate()<8?nice(F,{month:'short'}):''}</b>`;for(let i=0;i<7;i++){const t=new Date(F);t.setDate(t.getDate()+i);const y=openOn(s,t);o+=y&&shown(s,'order')?`<a ${go('order')} data-date="${iso(t)}" aria-label="${nice(t)}, open">${t.getDate()}</a>`:`<span class="${y?'y':''}" aria-label="${nice(t)}, ${y?'open':'not available'}">${t.getDate()}</span>`}o+='</div>'}
  return`<div class="tw-dt"><div>${H(s,'dates','Open Dates')}${n?`<p>The next open date is <b>${nice(n)}</b>.</p>`:''}${has(s.sec.dates.note)?`<p>${esc(s.sec.dates.note)}</p>`:''}${shown(s,'order')?'<p>Tap an open day to start your order.</p>':''}</div><div class="cal" style="--tp:${uri(2,C.p,C.f,C.f,C.p)}"><div class="w hd"><b></b>${['Su','Mo','Tu','We','Th','Fr','Sa'].map(x=>`<em>${x}</em>`).join('')}</div>${o}</div></div>`},
 /* four panes meeting at the deposit */
 policies(s,C){const P=s.sec.policies,L=pols(s);return`${H(s,'policies','Deposits, Payment and Changes')}<div class="tw-po n${L.length}${+P.pct?' md':''}">${L.map(([k,n])=>`<div><h3>${n}</h3>${paras(P[k])}</div>`).join('')}${+P.pct?`<div class="c"><p><b>${+P.pct}%</b>holds your date</p></div>`:''}</div>`},
 /* rings of tile around the kitchen */
 delivery(s,C){const D=s.sec.delivery,Z=some(D.zones,['n']).slice(0,4),cl=[C.m,C.s,C.f,mix(C.m,C.p,.72)];return`${H(s,'delivery',Z.length?'Pickup, Delivery and Setup':'Pickup and Setup')}<div class="tw-dl${Z.length?'':' nz'}">${has(D.pickup)?`<div class="a"><h3>Pickup</h3>${paras(D.pickup)}</div>`:''}${Z.length?`<div class="z"><svg viewBox="0 0 400 400" aria-hidden="true">${[...Z.keys()].reverse().map(i=>{const r=60+140*(i+1)/Z.length;return`<path d="M200 ${200-r}L${200+r} 200 200 ${200+r} ${200-r} 200z" fill="${cl[i]}" stroke="${C.p}" stroke-width="5"/>`}).join('')}<path d="M200 148l52 52-52 52-52-52z" fill="${C.p}"/><path d="M178 204l22-20 22 20v20h-44z" fill="${C.mp}"/></svg><ul>${Z.map((z,i)=>`<li><i style="background:${cl[i]}"></i><span>${esc(z.n)}</span><b>${esc(z.f)}</b></li>`).join('')}</ul></div>`:''}${has(D.setup)?`<div class="b"><h3>Delivery and Setup</h3>${paras(D.setup)}</div>`:''}</div>`},
 /* a plain plaque: nothing decorative, nothing to miss */
 allergens(s){const A=s.sec.allergens;return`<div class="tw-al">${H(s,'allergens','Allergen Notice')}${paras(A.body)}${(A.has||[]).length?`<p class="k">In my kitchen</p><ul>${A.has.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}</div>`},
 /* the number first, then why */
 care(s){return`<div class="tw-cr">${H(s,'care','Caring for Your Cake')}${some(s.sec.care.items,['b']).map(x=>`<div>${has(x.n)?`<b>${esc(x.n)}</b>`:''}${paras(x.b)}</div>`).join('')}</div>`},
 /* questions on the left, one answer at a time on the right */
 faq(s,C,u){const L=s.sec.faq.items.filter(x=>has(x.q)&&has(x.a)),o=Math.min(u.faq,L.length-1);return`${H(s,'faq','Questions')}<div class="tw-fq">${L.map((x,i)=>`<button type="button" data-faq="${i}" aria-expanded="${i===o}">${esc(x.q)}</button><div class="an${i===o?' op':''}">${paras(x.a)}</div>`).join('')}</div>`},
 /* the address, written large */
 contact(s){const B=s.biz,h=hours(s),so=soc(s);return`<div class="tw-ct">${H(s,'contact','Contact')}<div class="bg">${has(B.phone)?`<a href="tel:${esc(B.phone.replace(/[^\d+]/g,''))}">${esc(B.phone)}</a>`:''}${has(B.email)?`<a href="mailto:${esc(B.email)}" class="e">${esc(B.email).replace(/[@.]/g,'<wbr>$&')}</a>`:''}</div>${has(B.area)?`<div><h3>Service Area</h3><p>${esc(B.area)}</p></div>`:''}${h.length?`<div><h3>Hours</h3><dl>${h.map(x=>`<dt>${esc(x.d)}</dt><dd>${esc(x.h)}</dd>`).join('')}</dl></div>`:''}${so.length?`<div><h3>Follow Along</h3><p class="so">${so.map(([n,u])=>`<a href="${esc(u)}" target="_blank" rel="noopener">${n}</a>`).join('')}</p></div>`:''}</div>`},
 order(s,C,u){return order(s,C,u)}
};
/* flavor tiles: cake, filling and frosting each have their own drawing */
const sw=(k,n,C)=>{const t=tint(n),dk=mix(t,'#000000',.35);return k==='cake'?uri(1,mix(t,'#ffffff',.72),t,dk,mix(t,'#ffffff',.3)):k==='fill'?uri(3,mix(t,'#ffffff',.6),t,mix(t,'#ffffff',.78),dk):uri(6,mix(t,'#ffffff',.8),t,dk,mix(t,'#000000',.12))};
const floor=(P,C)=>{let o='';for(let y=0;y<4;y++)for(let x=0;x<4;x++){const inn=x>0&&x<3&&y>0&&y<3;let k=inn?'fill':(x+y)%2?'frost':'cake';if(!P[k])k=Object.keys(P)[0];o+=`<i style="background-image:${sw(k,P[k],C)}"></i>`}return o};

/* ---------- the order form: nine answers, nine tiles ---------- */
const formFields=s=>{const O=s.sec.order,f=k=>shown(s,'flavors')?some(s.sec.flavors[k],['n']).map(x=>x.n):[],kinds=shown(s,'menu')?some(s.sec.menu.items,['n']).map(x=>x.n):[];return{O,cake:f('cake'),fill:f('fill'),frost:f('frost'),kinds,del:shown(s,'delivery')&&some(s.sec.delivery.zones,['n']).length>0}};
const tiles9=(s,f)=>{const F=formFields(s),T=[['Date',f.date],['Occasion',f.event,s.sec.order.event!==false],['Guests',f.guests],['Treat',f.kind,F.kinds.length],['Your Photos',f.photos.length,s.sec.order.photos!==false],['Flavor',f.cake,F.cake.length],['Filling',f.fill||f.frost,F.fill.length||F.frost.length],[F.del?'Delivery':'Pickup',f.hand],['You',f.first&&f.last&&f.email]];return T.filter(x=>x.length<3||x[2])};
function panel(s,C,f){const T=tiles9(s,f),n=T.filter(x=>x[1]).length;return`<div class="gr c${T.length}">${T.map(([l,v],i)=>`<div class="${v?'on':''}"><i style="background-image:${l==='Your Photos'&&f.photos[0]?`url(${f.photos[0]})`:v?uri(i,[C.p,C.f,C.s][i%3],C.m,[C.s,C.p,C.f][i%3],[C.f,C.s,C.p][i%3]):'none'}"></i><span>${l}</span></div>`).join('')}</div><p aria-live="polite">${n===T.length?'Every tile is laid. Ready to send.':`${n} of ${T.length} tiles laid`}</p>`}
const EV=['Birthday','Wedding','Baby Shower','Graduation','Anniversary','Something Else'];
function order(s,C,u){const f=u.form,F=formFields(s),O=F.O,sel=(k,l,L,req)=>L.length?`<label class="f"><span>${l}</span><select data-f="${k}" id="tw-f-${k}"${req?' required':''}><option value="">Choose One</option>${L.map(x=>`<option${f[k]===x?' selected':''}>${esc(x)}</option>`).join('')}</select></label>`:'',
  inp=(k,l,t,o={})=>`<label class="f${o.w?' w':''}"><span>${l}</span><input id="tw-f-${k}" data-f="${k}" type="${t}" value="${esc(f[k]||'')}"${o.req===false?'':' required'}${o.ac?` autocomplete="${o.ac}"`:''}${o.x||''}></label>`,
  rad=(k,l,L)=>`<fieldset class="ch"><legend>${l}</legend><div>${L.map(x=>`<label><input type="radio" name="tw-${k}" data-f="${k}" value="${esc(x)}"${f[k]===x?' checked':''} required><span>${esc(x)}</span></label>`).join('')}</div></fieldset>`,
  nt=shown(s,'dates')&&+s.sec.dates.notice>0?`<p class="hint">The first date I can take is ${nice(nextOpen(s)||day(+s.sec.dates.notice))}.</p>`:'';
 if(u.sent)return`<div class="tw-or done"><div class="fm">${H(s,'order','Request a Cake','h1')}<h2 class="tw-h" tabindex="-1" id="tw-done">Thank you, ${esc(f.first)}</h2><p>${esc(has(O.thanks)?O.thanks:'Your request is in. You will get a reply by email.')}</p><p class="hint">Preview only: nothing was sent. On your live website this goes to your Orders.</p><button type="button" class="tw-b" data-again="1"><span>Start Another Request</span></button></div><aside class="pn">${panel(s,C,f)}</aside></div>`;
 return`<div class="tw-or"><form class="fm" novalidate data-form="order">${H(s,'order','Request a Cake','h1')}${has(O.intro)?`<p>${esc(O.intro)}</p>`:''}
 <section><h2>The Day</h2>${nt}<div class="fg">${inp('date','Event Date','date',{x:` min="${iso(day(0))}"`})}${inp('guests','Number of Guests','number',{x:' min="1" max="1000" inputmode="numeric"'})}</div>${O.event!==false?rad('event','What are we celebrating?',EV):''}</section>
 <section><h2>The Cake</h2><div class="fg">${sel('kind','Cake or Treat',F.kinds,1)}${sel('cake','Cake Flavor',F.cake)}${sel('fill','Filling',F.fill)}${sel('frost','Frosting',F.frost)}${O.budget!==false?inp('budget','Budget (Optional)','text',{req:false,x:' placeholder="$"'}):''}</div></section>
 <section><h2>Your Ideas</h2><label class="f w"><span>Colors, Theme and Wording</span><textarea id="tw-f-details" data-f="details" rows="4">${esc(f.details||'')}</textarea></label>${O.photos!==false?`<div class="up"><p class="lb" id="tw-ul">Inspiration Photos</p><div class="th">${f.photos.map((p,i)=>`<div>${img(p,'Inspiration photo '+(i+1))}<button type="button" data-rmph="${i}" aria-label="Remove photo ${i+1}">×</button></div>`).join('')}${f.photos.length<6?`<label class="ad"><input type="file" id="tw-up" accept="image/*" multiple aria-labelledby="tw-ul"><span>Add Photos</span></label>`:''}</div><p class="hint">Up to 6 photos.</p></div>`:''}${O.allergy!==false?inp('allergy','Allergies We Should Know About (Optional)','text',{req:false,w:1}):''}</section>
 <section><h2>Getting It to You</h2>${rad('hand','Pickup or Delivery',F.del?['Pickup','Delivery']:['Pickup'])}${f.hand==='Delivery'?inp('address','Delivery Address','text',{w:1,ac:'street-address'}):''}</section>
 <section><h2>About You</h2><div class="fg nm">${inp('first','First Name','text',{ac:'given-name'})}${inp('last','Last Name','text',{ac:'family-name'})}</div><div class="fg">${inp('email','Email','email',{ac:'email'})}${O.phone!==false?inp('phone','Phone (Optional)','tel',{req:false,ac:'tel'}):''}</div>${shown(s,'policies')?`<label class="ag"><input type="checkbox" id="tw-f-agree" data-f="agree" required${f.agree?' checked':''}><span>I have read the <a ${link('policies')}>deposit and cancellation policies</a>.</span></label>`:''}</section>
 <p class="er" role="alert" id="tw-err">${esc(u.err||'')}</p><button class="tw-b"><span>Send My Request</span></button></form><aside class="pn">${panel(s,C,f)}</aside></div>`}
/* first thing missing, in plain words */
function check(s,f){const F=formFields(s),O=F.O,t=f.date?new Date(f.date+'T12:00'):null;
 if(!t)return['date','Please pick your event date.'];if(!openOn(s,t))return['date',`${nice(t)} is not open. Please pick another date.`];
 if(!(+f.guests>0))return['guests','Please add the number of guests.'];if(O.event!==false&&!f.event)return['event','Please choose what we are celebrating.'];if(F.kinds.length&&!f.kind)return['kind','Please choose a cake or treat.'];
 if(!f.hand)return['hand','Please choose pickup or delivery.'];if(f.hand==='Delivery'&&!has(f.address))return['address','Please add the delivery address.'];if(!has(f.first))return['first','Please add your first name.'];if(!has(f.last))return['last','Please add your last name.'];
 if(!/^\S+@\S+\.\S+$/.test(f.email||''))return['email','Please check your email address.'];if(shown(s,'policies')&&!f.agree)return['agree','Please read the policies and tick the box.'];return null}

/* ---------- lintel and doorstep ---------- */
function head(s,C,page){const P=pages(s).filter(x=>x[0]!=='order'),B=s.biz,nav=P.map(([p])=>`<a ${go(p)}${p===page?' aria-current="page"':''}>${esc(pageName(s,p))}</a>`).join(''),
 id=`${has(B.logo)?`<a class="mk" ${go('home')} aria-label="${esc(B.name)}, home">${img(B.logo,B.name+' logo')}</a>`:''}<a class="nm" ${go('home')}>${esc(B.name)}</a>`,rq=shown(s,'order');
 return`<header class="tw-hd"><div class="br">${id}<nav aria-label="Pages">${nav}</nav>${rq?`<a class="or" ${go('order')}${page==='order'?' aria-current="page"':''}>Request a Cake</a>`:''}<button type="button" class="mb" data-menuopen aria-expanded="false" aria-controls="tw-mm"><span>Menu</span><i></i></button></div><div class="tw-mm" id="tw-mm" role="dialog" aria-label="Menu" hidden><div class="tp"><b>${esc(B.name)}</b><button type="button" data-menuclose><span>Close</span><i></i></button></div><nav aria-label="Pages">${nav}</nav><div class="bt2">${rq?`<a class="tw-b two" ${go('order')}><span>Request a Cake</span></a>`:''}${has(B.phone)?`<a class="ph2" href="tel:${esc(String(B.phone).replace(/[^\d+]/g,''))}">${esc(B.phone)}</a>`:''}</div></div></header>`}
function foot(s,C){const B=s.biz,h=hours(s),so=soc(s),P=pages(s),pl=shown(s,'policies')?pols(s):[],col=(t,x)=>x?`<div><h3>${t}</h3>${x}</div>`:'';
 return`<footer class="tw-ft" style="--bd:${uri(0,C.p,C.m,C.s,C.f)}"><div class="dr"><div class="nm">${has(B.logo)?img(B.logo,B.name+' logo'):''}<p class="h">${esc(B.name)}</p>${has(B.tagline)?`<p class="tg">${esc(B.tagline)}</p>`:''}</div><div class="cl">${col('Quick Links',P.map(([p])=>`<a ${go(p)}>${esc(pageName(s,p))}</a>`).join(''))}${col('Contact',[has(B.phone)&&`<a href="tel:${esc(B.phone.replace(/[^\d+]/g,''))}">${esc(B.phone)}</a>`,has(B.email)&&`<a href="mailto:${esc(B.email)}">${esc(B.email).replace(/[@.]/g,'<wbr>$&')}</a>`].filter(Boolean).join(''))}${col('Service Area',has(B.area)?`<p>${esc(B.area)}</p>`:'')}${col('Hours',h.map(x=>`<p>${esc(x.d)}<br>${esc(x.h)}</p>`).join(''))}${col('Follow Along',so.map(([n,u])=>`<a href="${esc(u)}" target="_blank" rel="noopener">${n}</a>`).join(''))}${col('Policies',[...pl.map(([k,n])=>`<a ${link('policies')}>${n}</a>`),shown(s,'allergens')?`<a ${link('allergens')}>Allergen Notice</a>`:''].join(''))}</div><p class="fn"><span>© ${new Date().getFullYear()} ${esc(B.name)}</span>${s.plan==='orders'?'<a href="https://www.dreamcakebuilder.com" target="_blank" rel="noopener">Sprinkled With Love by Dream Cake Builder</a>':''}</p></div></footer>`}
const GROUND={welcome:'m',glance:'p',favorites:'p',about:'f',reviews:'p',gallery:'p',menu:'s',flavors:'p',sizes:'f',steps:'p',lead:'m',dates:'p',policies:'f',delivery:'p',allergens:'s',care:'m',faq:'p',contact:'s',order:'p'};
function vars(s){const C=colors(s.brand),B=s.brand,q=f=>`'${String(f).replace(/[^\w -]/g,'')}'`;return{'--m':C.m,'--s':C.s,'--f':C.f,'--p':C.p,'--ink':C.ink,'--om':C.om,'--os':C.os,'--of':C.of,'--mp':C.mp,'--mf':C.mf,'--sm':C.sm,'--ln':C.line,'--hf':`${q(B.hfont)},Georgia,serif`,'--bf':`${q(B.font)},system-ui,sans-serif`,'--sf':`${q(B.script)},cursive`,'--r':(+B.corner||0)+'px','--bt':uri(5,C.s,C.m,C.p,C.f),'--bt2':uri(5,C.f,C.m,C.s,C.p),'--tm':tone(2,C.m,C.om),'--ts':tone(3,C.s,C.os),'--tf':tone(1,C.f,C.of),'--bc':band([[0,C.p,C.m,C.s,C.f],[3,C.s,C.m,C.p,C.f],[5,C.f,C.m,C.s,C.p],[2,C.m,C.s,C.p,C.f]])}}
function draw(s,page,u){const C=colors(s.brand);if(!has(s.biz.name))return`<div class="tw-em"><p>Your website starts with your business name.</p></div>`;
 const P=pages(s).map(x=>x[0]);if(!P.includes(page))page=P[0];const L=secsOf(s,page);
 return head(s,C,page)+`<main>${L.map((k,i)=>{let h=DRAW[k](s,C,u);if(!i&&!/<h1/.test(h))h=h.replace(/<h2 class="tw-h">([\s\S]*?)<\/h2>/,'<h1 class="tw-h">$1</h1>');return`<section class="tw-x g-${GROUND[k]} x-${k}" data-sec="${k}">${h}</section>`}).join('')}</main>`+foot(s,C)}
return{draw,vars,colors,con,uri,esc,has,money,SEC,PAGES,FL,POL,SOC,shown,status,pages,secsOf,check,panel,iso,day,EV,pageName};
})();
