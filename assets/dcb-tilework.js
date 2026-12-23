/* TILEWORK (tilework) on real artist websites: an old bakery's painted cement tiles. site.html loads this file only for this template
   and hands it the artist's own data (TW in site.html). Styles: tools/sig/82-tilework.css. The first design: tools/sig/designs/tilework. */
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
const read=(c,bg,min=4.5)=>{const to=lum(bg)>.18?'#000000':'#ffffff';let x=c;for(let i=0;i<20&&con(x,bg)<min;i++)x=mix(x,to,.1);return x};
function colors(B){STYLE=STY[B.pattern]?B.pattern:'tile';const ink0=B.ink||'#17292b',m=B.main,s=B.second,f=B.soft,p=B.paper,ink=con(ink0,p)>=7?ink0:read(ink0,p,7);
 const best=c=>[on(c,ink0),'#17292b','#ffffff','#000000'].find(x=>con(x,c)>=4.5)||'#000000'; /* an artist's light ink on a dark page never lands on a light color */
 return{m,s,f,p,ink,om:best(m),os:best(s),of:best(f),mp:read(m,p),mf:read(m,f),sm:read(s,m),line:mix(ink,p,.78),b:con(m,p)>=1.6?m:ink}}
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
const SEC={
 welcome:{p:'home',n:'Welcome',ok:()=>true},
 glance:{p:'home',n:'At a Glance',ok:s=>glance(s).length>0},
 favorites:{p:'home',n:'Favorites',ok:s=>favs(s).length>0},
 about:{p:'about',n:'About',ok:s=>has(s.about.html)},
 reviews:{p:'about',n:'Reviews',ok:s=>s.reviews.length>0||has(s.shots)},
 gallery:{p:'cakes',n:'Gallery',ok:s=>s.gallery.items.length>0},
 menu:{p:'cakes',n:'Menu',ok:s=>s.menu.length>0},
 flavors:{p:'flavors',n:'Flavors',ok:s=>s.flavors.length>0},
 sizes:{p:'flavors',n:'Sizes and Servings',ok:s=>s.sizes.length>0},
 prices:{p:'flavors',n:'Starting Prices',ok:s=>s.prices.length>0},
 steps:{p:'ordering',n:'How to Order',ok:s=>s.steps.length>0},
 lead:{p:'ordering',n:'Lead Times',ok:s=>s.lead.items.length>0},
 dates:{p:'ordering',n:'Available Dates',ok:s=>s.dates.on},
 policies:{p:'ordering',n:'Policies',ok:s=>s.policies.items.length>0||s.policies.lines.length>0},
 delivery:{p:'delivery',n:'Pickup and Delivery',ok:s=>{const D=s.delivery;return has(D.pickup)||has(D.setup)||D.zones.length>0}},
 allergens:{p:'delivery',n:'Allergen Notice',ok:s=>has(s.allergens.body)||s.allergens.has.length>0},
 care:{p:'delivery',n:'Cake Care',ok:s=>s.care.length>0},
 faq:{p:'contact',n:'FAQ',ok:s=>s.faq.length>0},
 contact:{p:'contact',n:'Contact',ok:s=>has(s.email)||has(s.phone)||has(s.area)||has(s.pickAt)||s.hours.length>0||s.social.length>0},
 order:{p:'order',n:'Order Form',ok:s=>s.form}};
const ORDER=Object.keys(SEC);
const PAGES=[['home','Home'],['about','About'],['cakes','Cakes'],['flavors','Flavors and Sizes'],['ordering','How to Order'],['delivery','Delivery and Care'],['contact','FAQ and Contact'],['order','Request a Cake']];
const favs=s=>{const a=s.gallery.items.filter(x=>!x.blur),b=a.filter(x=>x.star);return(b.length>=3?b:a).slice(0,3)};
const shown=(s,k)=>!s.off.includes(k)&&SEC[k].ok(s);
const secsOf=(s,p)=>ORDER.filter(k=>SEC[k].p===p&&shown(s,k));
const pages=s=>PAGES.map(x=>x[0]).filter(p=>secsOf(s,p).length);
/* a page holding one section is called by that section's name, so the menu never promises something hidden */
const pageName=(s,p)=>{const L=secsOf(s,p);if(has(s.names[p]))return s.names[p];const n=s.WD((PAGES.find(x=>x[0]===p)||[])[1]);if(p==='home'||p==='order')return n;return L.length===1?s.WD(SEC[L[0]].n):p==='about'&&!L.includes('about')?'Reviews':p==='cakes'&&!L.includes('gallery')?'Menu':n};
/* ---------- dates: the page decides what is open with the order form's own rule ---------- */
const iso=t=>[t.getFullYear(),t.getMonth()+1,t.getDate()].map(n=>String(n).padStart(2,'0')).join('-'),day=n=>{const t=new Date();t.setHours(12,0,0,0);t.setDate(t.getDate()+n);return t};
const nice=(t,o)=>t.toLocaleDateString('en-US',o||{weekday:'long',month:'long',day:'numeric'});
const openOn=(s,t)=>s.dates.open(iso(t));
const nextOpen=s=>{if(!shown(s,'dates'))return null;for(let i=0;i<200;i++)if(openOn(s,day(i)))return day(i);return null};
const low=L=>{const a=L.map(x=>+x.p).filter(x=>x>0);return a.length?Math.min(...a):Infinity};
function glance(s){const g=[],n=nextOpen(s),z=shown(s,'sizes')?low(s.sizes):Infinity,m=shown(s,'menu')?low(s.menu):Infinity;
 if(n)g.push(['Next Available',nice(n),'dates']);if(z<Infinity)g.push([s.WD('Cakes From'),money(z),'sizes']);else if(m<Infinity)g.push(['Prices From',money(m),'menu']);
 if(has(s.area)){const d=shown(s,'delivery')&&s.delivery.zones.length;g.push([d?'Delivery Area':'Based In',s.area,d?'delivery':shown(s,'contact')?'contact':''])}return g}
/* ---------- pieces ---------- */
/* photos are private paths: the page signs them and fills in the address, so nothing shows until it can */
const img=(path,a,cl)=>`<img data-cover="${esc(path)}" alt="${esc(a||'')}" decoding="async" style="visibility:hidden"${cl?` class="${cl}"`:''}>`;
const go=(s,p,k,q)=>`href="${esc(s.url(p,q))}${k?'#tw-'+k:''}"`,link=(s,k)=>go(s,SEC[k].p,k);
const cta=(s,t,cl,q)=>s.takes?`<a class="tw-b ${cl||''}" href="${esc(s.orderUrl(q||{}))}"><span>${t||s.WD('Request a Cake')}</span></a>`:'';
const H=(s,k,def,tag)=>`<${tag||'h2'} class="tw-h">${esc(has(s.titles[k])?s.titles[k]:def)}</${tag||'h2'}>`;
const pic=(s,x)=>`<button type="button" data-hero="${esc(x.path)}" data-ht="${esc(x.title||'')}"${x.blur?' data-hb="1" class="bl"':''} aria-label="Open ${esc(x.blur?'a grown-up cake':x.title||'photo')}">${img(x.thumb||x.path,x.blur?s.WD('A grown-up cake, blurred'):x.title||s.WD('Cake')+' by '+s.name)}${x.blur?'<em>Tap to See</em>':''}</button>`;
/* a small drawing of the cake, top tier first, to scale with the others; only for sizes given in inches */
const tiers=n=>{const P=String(n).split('+').map(p=>(p.match(/\d+(\.\d+)?/g)||[]).map(Number)).filter(a=>a.length);if(!P.length||!/["”″+]|inch|\bin\b/i.test(n))return'';const W=P.map(a=>Math.max(4,Math.min(18,Math.max(...a)))),h=W.length*14;return`<svg viewBox="0 0 72 ${h}" width="72" height="${h}" aria-hidden="true">${W.map((w,i)=>`<rect x="${36-w*2}" y="${i*14}" width="${w*4}" height="13" rx="1.5"/>`).join('')}</svg>`};
const inch=n=>esc(n).replace(/\s*\+\s*/g,' + ');
const wk=w=>w<1?`${Math.max(1,Math.round(w*7))} day${Math.round(w*7)===1?'':'s'}`:w>=8&&w%4===0?`${w/4} months`:`${w} week${+w===1?'':'s'}`;
const tel=p=>esc(String(p).replace(/[^\d+]/g,'')),mail=e=>esc(e).replace(/[@.]/g,'<wbr>$&');
const kindOf=t=>/fill/i.test(t)?'fill':/frost|icing|buttercream/i.test(t)?'frost':'cake';
/* flavor tiles: cake, filling and frosting each have their own drawing */
const sw=(k,n)=>{const t=tint(n),dk=mix(t,'#000000',.35);return k==='cake'?uri(1,mix(t,'#ffffff',.72),t,dk,mix(t,'#ffffff',.3)):k==='fill'?uri(3,mix(t,'#ffffff',.6),t,mix(t,'#ffffff',.78),dk):uri(6,mix(t,'#ffffff',.8),t,dk,mix(t,'#000000',.12))};
/* the picks in one line of plain words for the order form */
const word=(v,w)=>new RegExp('\\b'+w,'i').test(v)?v:v+' '+w;
const slice=(s,P)=>{const a=s.flavors.map(([t],i)=>[kindOf(t),P[i]]).filter(x=>x[1]),g=k=>(a.find(x=>x[0]===k)||[])[1],c=g('cake'),r=[g('fill')&&word(g('fill'),'filling'),g('frost')&&(/frosting|icing|buttercream|ganache|fondant/i.test(g('frost'))?g('frost'):g('frost')+' frosting')].filter(Boolean);return((c?word(c,s.WD('cake')):'')+(r.length?(c?' with ':'')+r.join(' and '):'')).slice(0,80)};
const picks=(s,u)=>s.flavors.map(([,L],i)=>(L.find(x=>x.n===u.pick[i])||L[0]).n);

const DRAW={
 /* a photo cut like stairs, with loose tiles filling the steps */
 welcome(s,C){const ph=has(s.welcome.photo),nm=s.name,ln=has(s.tagline)&&s.tagline.length<=60;return`<div class="tw-wel${ph?'':' bare'}"><div class="tx"><h1 class="tw-h${nm.length>26?' lg':''}">${esc(nm)}</h1>${ln?`<p class="tw-s">${esc(s.tagline)}</p>`:has(s.tagline)?`<p class="in">${esc(s.tagline)}</p>`:''}${has(s.welcome.intro)?`<p class="in">${esc(s.welcome.intro)}</p>`:''}<div class="wb">${cta(s,'','two')}${shown(s,'gallery')?`<a class="tw-l" ${link(s,'gallery')}>${s.WD('See the Cakes')}</a>`:''}</div></div><div class="ph">${ph?img(s.welcome.photo,s.WD('A cake by ')+nm):''}</div>${[0,3,5,1,6,2].map((p,i)=>`<i class="t t${i}" style="background-image:${uri(p,[C.s,C.f,C.p][i%3],C.m,[C.p,C.s,C.f][i%3],[C.f,C.p,C.s][i%3])}"></i>`).join('')}</div>`},
 /* plain facts, each one a link */
 glance(s){return`<dl class="tw-gl">${glance(s).map(([a,b,k])=>`<div><dt>${a}</dt><dd>${k?`<a ${link(s,k)}>${esc(b)}</a>`:esc(b)}</dd></div>`).join('')}</dl>`},
 /* three photos walking down a step at a time */
 favorites(s){const L=favs(s);return`${H(s,'favorites',L.length===3?'Three Favorites':'Favorites')}<div class="tw-fav">${L.map(x=>`<figure>${pic(s,x)}<figcaption>${has(x.title)?`<b>${esc(x.title)}</b>`:''}${has(x.cat)&&x.cat!==x.title?`<span>${esc(x.cat)}</span>`:''}</figcaption></figure>`).join('')}</div>`},
 /* a photo turned on its corner, the words following its edge */
 about(s){const A=s.about,ph=has(A.photo);return`<div class="tw-ab${ph?'':' np'}">${ph?`<div class="dm">${img(A.photo,s.name)}</div>`:''}${H(s,'about','About '+s.name)}${A.html}${has(A.sign)?`<p class="tw-s">${esc(A.sign)}</p>`:''}</div>`},
 /* real words from real orders: one large, the rest stepping beside it */
 reviews(s){const R=s.reviews;return`${H(s,'reviews','What Customers Say')}${R.length?`<div class="tw-rv n${Math.min(R.length,3)}">${R.map((r,i)=>`<blockquote${i?'':' class="big"'}><p>${esc(r.body)}</p><footer>${[r.name,r.cake].filter(has).map(esc).join(', ')}${r.rating?`<span class="st">${r.rating} out of 5 stars</span>`:''}</footer></blockquote>`).join('')}</div>`:''}${s.shots||''}`},
 /* photos two across on phones; a checkerboard of photos and names on computers */
 gallery(s,C,u){const G=s.gallery,K=G.cats,cur=u.cat;return`<div class="tw-ga"><div class="ix">${H(s,'gallery','Gallery')}${K.length>1?`<div class="ks" role="group" aria-label="${s.WD('Kind of cake')}">${['',...K].map(k=>`<button type="button" data-cat="${esc(k)}" aria-pressed="${k===cur}">${esc(k||'All')}</button>`).join('')}</div>`:''}</div><div><div class="ck" aria-live="polite">${u.list.map((x,i)=>`<figure class="g${i%3}">${pic(s,x)}<figcaption>${has(x.title)&&!x.blur?`<b>${esc(x.title)}</b>`:''}${!cur&&has(x.cat)&&x.cat!==x.title?`<span>${esc(x.cat)}</span>`:''}</figcaption></figure>`).join('')}</div>${u.err?'<p class="mo">The photos did not load. <button type="button" class="tw-l" data-more="1">Try Again</button></p>':u.list.length<u.found?`<p class="mo"><button type="button" class="tw-b" data-more="1"${u.busy?' disabled':''}><span>${u.busy?'Loading':'See More'}</span></button></p>`:''}</div></div>`},
 /* price lines that slide open to a photo */
 menu(s,C,u){const o=u.menu;return`${H(s,'menu',s.WD('Cakes and Treats'))}<div class="tw-mn">${s.menu.map((x,i)=>`<div class="r${i===o?' op':''}"><button type="button" data-menu="${i}" aria-expanded="${i===o}"><b>${esc(x.n)}</b>${+x.p?`<span>${x.one?'':'from '}${money(x.p)}</span>`:'<span>By quote</span>'}</button><div class="m"${i===o?'':' hidden'}>${has(x.path)?img(x.path,x.n):''}<div>${paras(x.d)}${s.takes?`<a class="tw-l" href="${esc(s.orderUrl({like:x.n}))}">Order This</a>`:''}</div></div></div>`).join('')}</div>`},
 /* pick one of each and the floor is laid from them */
 flavors(s,C,u){const G=s.flavors,P=picks(s,u);
  return`<div class="tw-fl">${H(s,'flavors',G.length>1?'Flavors, Fillings and Frostings':G[0][0])}<div class="ls">${G.map(([t,L],i)=>`<div><h3>${esc(t)}</h3><ul>${L.map(x=>`<li><button type="button" data-flav="${i}" data-v="${esc(x.n)}" aria-pressed="${P[i]===x.n}"><i style="background-image:${sw(kindOf(t),x.n)}"></i><b>${esc(x.n)}</b>${has(x.d)||+x.p?`<small>${[has(x.d)&&esc(x.d),+x.p&&'adds '+money(x.p)].filter(Boolean).join(', ')}</small>`:''}</button></li>`).join('')}</ul></div>`).join('')}</div><div class="pk"><div class="pv" aria-hidden="true">${G.map(([t],i)=>`<i style="background-image:${sw(kindOf(t),P[i])}"></i>`).join('')}</div><p aria-live="polite"><small>Your Pick</small>${P.map(esc).join(', ')}</p>${cta(s,'Order These Flavors','two',{slice:slice(s,P)})}</div></div>`},
 sizes(s,C,u){const L=s.sizes,g=u.guests,fit=L.find(x=>+x.s>=g),mx=Math.max(...L.map(x=>+x.s)),pr=L.some(x=>+x.p);return`<div class="tw-sz"><div class="q">${H(s,'sizes','Sizes and Servings')}<label for="tw-guests">How many guests?</label><div class="gs"><button type="button" data-g="-5" aria-label="Fewer guests">−</button><input id="tw-guests" type="number" inputmode="numeric" min="1" max="2000" value="${g}"><button type="button" data-g="5" aria-label="More guests">+</button></div><p aria-live="polite">${fit?`<b>${inch(fit.n)}</b> is the right size, with ${esc(fit.s)} servings.`:`That is more than ${mx} servings, so it takes more than one cake. Ask for a quote.`}</p>${s.takes?`<a class="tw-l" href="${esc(s.orderUrl({guests:g}))}">Order for ${g} Guests</a>`:''}</div><div class="un"><table><thead><tr><th scope="col" colspan="2">Size</th><th scope="col">Serves</th>${pr?'<th scope="col">From</th>':''}</tr></thead><tbody>${L.map(x=>`<tr${x===fit?' class="fit"':''}><td class="pic">${tiers(x.n)}</td><th scope="row">${inch(x.n)}</th><td>${esc(x.s)}</td>${pr?`<td>${+x.p?money(x.p):''}</td>`:''}</tr>`).join('')}</tbody></table></div></div>`},
 /* the price list, only when the artist shows prices */
 prices(s){return`<div class="tw-pr">${H(s,'prices','Starting Prices')}<div class="gp">${s.prices.map(g=>`<div><h3>${esc(g.t)}</h3><dl>${g.rows.map(r=>`<dt>${inch(r.n)}</dt><dd>${money(r.p)}${g.u==='dozen'?' a dozen':''}</dd>`).join('')}</dl></div>`).join('')}</div><p class="hint">These are base prices for a simple design. The final price comes with your quote.</p></div>`},
 /* a flight of tiled stairs, each one wider */
 steps(s,C){const L=s.steps;return`${H(s,'steps','How to Order')}<ol class="tw-st n${L.length}">${L.map((x,i)=>`<li><i style="background-image:${uri([1,3,5,0,6,7][i%6],[C.s,C.f][i%2],C.m,C.p,[C.f,C.s][i%2])}"></i><div><h3>${esc(x.n)}</h3>${paras(x.d)}</div></li>`).join('')}</ol>${cta(s)}`},
 /* how far ahead to book */
 lead(s){const L=[...s.lead.items].sort((a,b)=>b.w-a.w);return`<div class="tw-ld">${H(s,'lead','How Far Ahead to Book')}${has(s.lead.note)?`<p>${esc(s.lead.note)}</p>`:''}<dl>${L.map(x=>{const[n,...r]=wk(+x.w).split(' ');return`<div><dt>${esc(x.n)}</dt><dd><b>${n}</b> ${r.join(' ')}</dd></div>`}).join('')}</dl></div>`},
 /* six weeks at once, open days tiled */
 dates(s,C,u){const n=nextOpen(s),b=day(u.wk*42),st=new Date(b);st.setDate(st.getDate()-st.getDay());let o='';for(let w=0;w<6;w++){const F=new Date(st);F.setDate(F.getDate()+w*7);o+=`<div class="w"><b>${w===0||F.getDate()<8?nice(F,{month:'short'}):''}</b>`;for(let i=0;i<7;i++){const t=new Date(F);t.setDate(t.getDate()+i);const y=openOn(s,t);o+=y&&s.takes?`<a href="${esc(s.orderUrl({date:iso(t)}))}" aria-label="${nice(t)}, open">${t.getDate()}</a>`:`<span class="${y?'y':''}" aria-label="${nice(t)}, ${y?'open':'not available'}">${t.getDate()}</span>`}o+='</div>'}
  return`<div class="tw-dt"><div>${H(s,'dates','Available Dates')}${n?`<p>The next available date is <b>${nice(n)}</b>.</p>`:''}${s.takes?'<p>Tap an available day to start your order.</p>':''}<p class="wkn"><button type="button" class="tw-l" data-wk="-1"${u.wk?'':' disabled'}>Earlier</button><button type="button" class="tw-l" data-wk="1"${u.wk<8?'':' disabled'}>Later</button></p></div><div class="cal" style="--tp:${uri(2,C.p,C.f,C.f,C.p)}"><div class="w hd"><b></b>${['Su','Mo','Tu','We','Th','Fr','Sa'].map(x=>`<em>${x}</em>`).join('')}</div>${o}</div></div>`},
 /* the deposit first, then each policy in the artist's own words */
 policies(s){const P=s.policies;return`<div class="tw-po">${H(s,'policies','Deposits, Payment and Changes')}${P.pct>0&&P.pct<100?`<p class="c"><b>${P.pct}%</b> <span>holds your date</span></p>`:''}${P.lines.length?`<p class="ln">${P.lines.map(esc).join(' ')}</p>`:''}${P.items.length?`<dl>${P.items.map(x=>`<div><dt>${esc(x.t)}</dt><dd>${x.h}</dd></div>`).join('')}</dl>`:''}</div>`},
 /* rings of tile around the kitchen */
 delivery(s,C){const D=s.delivery,Z=D.zones.slice(0,4),cl=[C.m,C.s,C.f,mix(C.m,C.p,.72)].map(c=>con(c,C.p)<1.3?mix(c,C.ink,.25):c); /* a pale color still shows as a ring */return`${H(s,'delivery',Z.length?'Pickup, Delivery and Setup':has(D.setup)?'Pickup and Setup':'Pickup')}<div class="tw-dl${Z.length?'':' nz'}">${has(D.pickup)?`<div class="a"><h3>Pickup</h3>${paras(D.pickup)}</div>`:''}${Z.length?`<div class="z"><svg viewBox="0 0 400 400" aria-hidden="true">${[...Z.keys()].reverse().map(i=>{const r=60+140*(i+1)/Z.length;return`<path d="M200 ${200-r}L${200+r} 200 200 ${200+r} ${200-r} 200z" fill="${cl[i]}" stroke="${C.p}" stroke-width="5"/>`}).join('')}<path d="M200 148l52 52-52 52-52-52z" fill="${C.p}"/><path d="M178 204l22-20 22 20v20h-44z" fill="${C.mp}"/></svg><ul>${Z.map((z,i)=>`<li><i style="background:${cl[i]}"></i><span>${esc(z.n)}</span><b>${esc(z.f)}</b></li>`).join('')}</ul></div>`:''}${has(D.setup)?`<div class="b"><h3>Delivery and Setup</h3>${paras(D.setup)}</div>`:''}</div>`},
 /* a plain plaque: nothing decorative, nothing to miss */
 allergens(s){const A=s.allergens;return`<div class="tw-al">${H(s,'allergens','Allergen Notice')}${paras(A.body)}${A.has.length?`<p class="k">In my kitchen</p><ul>${A.has.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}</div>`},
 care(s){return`<div class="tw-cr">${H(s,'care',s.WD('Caring for Your Cake'))}${s.care.map(x=>`<div>${has(x.n)?`<b>${esc(x.n)}</b>`:''}${paras(x.b)}</div>`).join('')}</div>`},
 /* questions on the left, one answer at a time on the right */
 faq(s,C,u){const L=s.faq,o=Math.min(u.faq,L.length-1);return`${H(s,'faq','Questions')}<div class="tw-fq">${L.map((x,i)=>`<button type="button" data-faq="${i}" aria-expanded="${i===o}">${esc(x.q)}</button><div class="an${i===o?' op':''}">${x.html}</div>`).join('')}</div>`},
 /* the address, written large */
 contact(s){const h=s.hours,so=s.social;return`<div class="tw-ct">${H(s,'contact','Contact')}<div class="bg">${has(s.phone)?`<a href="tel:${tel(s.phone)}">${esc(s.phone)}</a>`:''}${has(s.email)?`<a href="mailto:${esc(s.email)}" class="e">${mail(s.email)}</a>`:''}</div>${has(s.area)?`<div><h3>Based In</h3><p>${esc(s.area)}</p></div>`:''}${has(s.pickAt)?`<div><h3>Pickup Address</h3><p>${esc(s.pickAt)}</p></div>`:''}${h.length?`<div><h3>Hours</h3><dl>${h.map(x=>`<dt>${esc(x.d)}</dt><dd>${esc(x.h)}</dd>`).join('')}</dl></div>`:''}${so.length?`<div><h3>Follow Along</h3><p class="so">${so.map(([n,u])=>`<a href="${esc(u)}" target="_blank" rel="noopener">${n}</a>`).join('')}</p></div>`:''}</div>`},
 /* the artist's real order form, joined to Orders */
 order(s){return`<div class="tw-or live"><div class="fm">${H(s,'order',s.WD('Request a Cake'),'h1')}${has(s.order.intro)?`<p>${esc(s.order.intro)}</p>`:''}${s.order.html}</div></div>`}
};

/* ---------- lintel and doorstep ---------- */
function head(s,page){const P=pages(s).filter(x=>x!=='order'),X=s.extras,nav=P.map(p=>`<a ${go(s,p)}${p===page?' aria-current="page"':''}>${esc(pageName(s,p))}</a>`),ex=X.map(x=>`<a href="${esc(x[1])}"${x[2]?' aria-current="page"':''}>${esc(x[0])}</a>`),lg=s.logo?s.logo.startsWith('data:')?`<img class="hlogo" src="${s.logo}" alt="${esc(s.name)} logo">`:`<img class="hlogo" data-cover="${esc(s.logo)}" alt="${esc(s.name)} logo" style="visibility:hidden">`:'',
 id=`${lg?`<a class="mk${s.logoOnly?' solo':''}" ${go(s,'home')} aria-label="${esc(s.name)}, home">${lg}</a>`:''}${s.logoOnly?'':`<a class="nm" ${go(s,'home')}>${esc(s.name)}</a>`}`,rq=s.takes?s.orderUrl({}):'',rt=s.WD('Request a Cake');
 return`${s.ann||''}<header class="tw-hd" data-ek="l-logo"><div class="br">${id}<nav aria-label="Pages">${nav.join('')}${ex.length?`<div class="mr"><button type="button" data-moreopen aria-expanded="false">More</button><div hidden>${ex.join('')}</div></div>`:''}</nav>${rq?`<a class="or" href="${esc(rq)}"${page==='order'?' aria-current="page"':''}>${rt}</a>`:''}<button type="button" class="mb" data-menuopen aria-expanded="false" aria-controls="tw-mm"><span>Menu</span><i></i></button></div><div class="tw-mm" id="tw-mm" role="dialog" aria-label="Menu" hidden><div class="tp"><b>${esc(s.name)}</b><button type="button" data-menuclose><span>Close</span><i></i></button></div><nav aria-label="Pages">${nav.join('')}${ex.join('')}</nav><div class="bt2">${rq?`<a class="tw-b two" href="${esc(rq)}"><span>${rt}</span></a>`:''}${has(s.phone)?`<a class="ph2" href="tel:${tel(s.phone)}">${esc(s.phone)}</a>`:''}</div></div></header>`}
function foot(s,C){const h=s.hours,so=s.social,P=pages(s),ql=P.map(p=>`<a ${p==='order'?`href="${esc(s.orderUrl({}))}"`:go(s,p)}>${esc(pageName(s,p))}</a>`).concat(s.extras.map(x=>`<a href="${esc(x[1])}">${esc(x[0])}</a>`)),
 pol=[shown(s,'policies')?`<a ${link(s,'policies')}>Policies</a>`:'',shown(s,'allergens')?`<a ${link(s,'allergens')}>Allergen Notice</a>`:'',shown(s,'care')?`<a ${link(s,'care')}>${s.WD('Cake Care')}</a>`:''].join('');
 return`<footer class="tw-ft" data-ek="l-soc" style="--bd:${uri(0,C.p,C.m,C.s,C.f)}"><div class="dr"><div class="nm">${s.logo&&s.logoFoot?s.logo.startsWith('data:')?`<img class="footlogo" src="${s.logo}" alt="">`:`<img class="footlogo" data-cover="${esc(s.logo)}" alt="${esc(s.name)} logo" style="visibility:hidden">`:''}<p class="h">${esc(s.name)}</p>${has(s.tagline)?`<p class="tg">${esc(s.tagline)}</p>`:''}</div>
 <div class="cl">${has(s.phone)||has(s.email)||so.length?`<div class="ct"><h3>Contact</h3>${has(s.phone)?`<a class="big" href="tel:${tel(s.phone)}">${esc(s.phone)}</a>`:''}${has(s.email)?`<a href="mailto:${esc(s.email)}">${mail(s.email)}</a>`:''}${so.length?`<div class="so">${so.map(([n,u])=>`<a href="${esc(u)}" target="_blank" rel="noopener">${n}</a>`).join('')}</div>`:''}</div>`:''}
 ${has(s.area)||h.length?`<div class="hr">${h.length?`<h3>Hours</h3><dl>${h.map(x=>`<dt>${esc(x.d)}</dt><dd>${esc(x.h)}</dd>`).join('')}</dl>`:''}${has(s.area)?`<h3>Based In</h3><p>${esc(s.area)}</p>`:''}</div>`:''}
 <div class="ql"><h3>Quick Links</h3><div>${ql.join('')}</div></div></div>
 ${pol?`<nav class="pl" aria-label="Policies">${pol}</nav>`:''}<p class="fn"><span>© ${new Date().getFullYear()} ${esc(s.name)}</span>${s.line?'<a href="https://www.dreamcakebuilder.com" rel="noopener">Sprinkled With Love by Dream Cake Builder</a>':''}</p></div></footer>`}
const GROUND={welcome:'m',glance:'p',favorites:'p',about:'f',reviews:'p',gallery:'p',menu:'s',flavors:'p',sizes:'f',prices:'p',steps:'p',lead:'m',dates:'p',policies:'f',delivery:'p',allergens:'s',care:'m',faq:'p',contact:'s',order:'p'};
/* which setting each section opens in Your Website */
const EDIT={welcome:'l-top',glance:'l-top',favorites:'gallery',about:'about',reviews:'reviews',gallery:'gallery',menu:'flavors',flavors:'flavors',sizes:'flavors',prices:'flavors',steps:'k-steps',lead:'k-lead',dates:'plan',policies:'x-order',delivery:'k-del',allergens:'k-al',care:'k-care',faq:'faq',contact:'k-hours',order:'x-order'};
function vars(s){const C=colors(s.brand);return{'--m':C.m,'--s':C.s,'--f':C.f,'--p':C.p,'--ink':C.ink,'--om':C.om,'--os':C.os,'--of':C.of,'--mp':C.mp,'--mf':C.mf,'--sm':C.sm,'--ln':C.line,'--hf':'var(--hfont)','--bf':'var(--font)','--sf':'var(--sfont)','--bt':uri(5,C.s,C.m,C.p,C.f),'--bt2':uri(5,C.f,C.m,C.s,C.p),'--tm':tone(2,C.m,C.om),'--ts':tone(3,C.s,C.os),'--tf':tone(1,C.f,C.of),'--bc':band([[0,C.p,C.m,C.s,C.f],[3,C.s,C.m,C.p,C.f],[5,C.f,C.m,C.s,C.p],[2,C.m,C.s,C.p,C.f]])}}
const first=h=>/<h1/.test(h)?h:h.replace(/<h2 class="tw-h">([\s\S]*?)<\/h2>/,'<h1 class="tw-h">$1</h1>');
const state=s=>({cat:s.gallery.cat||'',list:s.gallery.first,found:s.gallery.found,err:false,busy:false,menu:0,pick:{},guests:s.guests||30,faq:0,wk:0});
/* page = one of PAGES, or '' for a page the website already draws itself (own pages, pre-orders, My Orders): then body holds it */
function draw(s,page,body,extra){const C=colors(s.brand),u=s.u=state(s),L=page?secsOf(s,page):[];
 return head(s,page)+`<main id="top"${page?'':' class="tw-own"'}>${L.map((k,i)=>`<section class="tw-x g-${GROUND[k]} x-${k}" id="tw-${k}" data-sec="${k}" data-ek="${EDIT[k]}">${i?DRAW[k](s,C,u):first(DRAW[k](s,C,u))}</section>`).join('')}${body||''}</main>${extra||''}`+foot(s,C)}
/* taps: redraw only the section that changed, then sign its photos */
function run(root,s,api){const C=colors(s.brand),u=s.u;
 const re=(k,foc)=>{const x=root.querySelector('#tw-'+k);if(!x)return;const h=x.querySelector('h1.tw-h'),ed=x.querySelector('.dcbek');x.innerHTML=h?first(DRAW[k](s,C,u)):DRAW[k](s,C,u);if(ed)x.append(ed);api.fill();if(foc){const f=x.querySelector(foc);if(f)f.focus({preventScroll:true})}};
 let seq=0;const load=async more=>{const q=++seq;u.busy=true;u.err=false;if(!more)u.list=u.list.slice(0,0);re('gallery');const r=await api.page(u.cat,more?u.list.length:0);if(q!==seq)return;u.busy=false;if(!r)u.err=true;else{u.list=(more?u.list:[]).concat(r.items||[]);u.found=r.found||u.list.length}re('gallery',more?`figure:nth-child(${Math.max(1,u.list.length-(r&&r.items||[]).length+1)}) button`:`[data-cat="${CSS.escape(u.cat)}"]`)};
 const mm=root.querySelector('#tw-mm'),mb=root.querySelector('[data-menuopen]'),menu=on=>{if(!mm||mm.hidden===!on)return;mm.hidden=!on;mb.setAttribute('aria-expanded',on);document.documentElement.style.setProperty('--vh',innerHeight+'px');(on?mm.querySelector('[data-menuclose]'):mb).focus({preventScroll:true})};
 const mr=root.querySelector('.mr'),more=on=>{if(!mr)return;mr.lastElementChild.hidden=!on;mr.firstElementChild.setAttribute('aria-expanded',on)};
 /* a computer menu that would break into two lines gets a full line of its own under the name */
 const br=root.querySelector('.tw-hd .br'),nv=br&&br.querySelector(':scope>nav');if(nv&&window.ResizeObserver){const fit=()=>{br.classList.remove('two');const a=nv.firstElementChild,z=nv.lastElementChild;if(a&&nv.offsetParent&&z.offsetTop-a.offsetTop>20)br.classList.add('two')};new ResizeObserver(fit).observe(br);document.fonts&&document.fonts.ready.then(fit)}
 root.addEventListener('click',e=>{const t=e.target.closest('button,a');if(!t)return;const D=t.dataset;
  if('menuopen' in D)return menu(true);if('menuclose' in D)return menu(false);
  if('moreopen' in D){e.stopPropagation();return more(mr.lastElementChild.hidden)}
  if('cat' in D){if(u.cat===D.cat&&!u.err)return;u.cat=D.cat;return load(false)}
  if(D.more)return load(u.list.length>0);
  if(D.menu){const i=+D.menu;u.menu=u.menu===i?-1:i;return re('menu',`[data-menu="${i}"]`)}
  if(D.flav){u.pick[+D.flav]=D.v;return re('flavors',`[data-flav="${D.flav}"][data-v="${CSS.escape(D.v)}"]`)}
  if(D.g){u.guests=Math.max(1,Math.min(2000,(+u.guests||0)+ +D.g));return re('sizes',`[data-g="${D.g}"]`)}
  if(D.wk){u.wk=Math.max(0,Math.min(8,u.wk+ +D.wk));return re('dates',`[data-wk="${D.wk}"]:not(:disabled)`)}
  if(D.faq){const i=+D.faq;u.faq=u.faq===i?-1:i;return re('faq',`[data-faq="${i}"]`)}
  if(mm&&mm.contains(t)&&t.matches('a'))menu(false)});
 root.addEventListener('change',e=>{if(e.target.id==='tw-guests'){u.guests=Math.max(1,Math.min(2000,Math.round(+e.target.value)||1));re('sizes')}});
 document.addEventListener('click',e=>{if(mr&&!mr.contains(e.target))more(false);if(mm&&!mm.hidden&&!e.target.closest('.tw-hd'))menu(false)});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'){menu(false);more(false)}})}
return{draw,run,vars,colors,con,mix,pages,secsOf,shown,pageName,SEC,PAGES,EDIT,kindOf};
})();
