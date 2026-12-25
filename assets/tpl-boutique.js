/* Boutique (Blush & Gold) website: the home page and, on inner pages (x.page), the same calculator, slice builder and artist card. Rebuilt Dec 25 so visitors can play with it: category hero, filtered gallery with a quick view,
   cake size calculator, Build Your Slice, ordering steps with a date check, story tabs and reviews. Used by site.html for this template only
   (styles: assets/tpl-boutique.css). build(x) returns HTML for the sections it replaces; a key it leaves out keeps the shared section.
   run(y) wires them up after the page is drawn. Every word about the bakery comes from the artist's own data. */
(function(){
'use strict';
const up=v=>String(v||'').trim();
// Round party servings, the same chart as SVC in request.html and SERV in shop.html (only used when the artist has no size list of their own).
const PARTY={4:8,5:6,6:12,7:12,8:20,9:24,10:28,11:34,12:40,13:48,14:63,16:77,18:100},STD=[[6],[8],[4,6],[6,8],[10],[4,6,8],[6,8,10],[8,10,12]];
// "4"+6"" or "6 inch + 8 inch Round" -> [4,6] (top tier first). Anything that isn't round tiers -> null.
const dia=t=>{const s=String(t);if(!/["″“”]|\binch|\bin\b/i.test(s)&&!s.includes('+'))return null;const a=s.replace(/["″“”]/g,' ').replace(/\b(round|cakes?|tiers?|tiered|inch(es)?|in)\b\.?/gi,' ').replace(/-/g,' ').split('+').map(x=>x.trim()).map(x=>/^\d{1,2}$/.test(x)?+x:0);return a.length&&a.length<=4&&a.every(d=>d>=4&&d<=18)?a.sort((p,q)=>p-q):null};
const sizeName=d=>d.map(n=>n+'"').join('+');
const norm=t=>String(t||'').toLowerCase().replace(/[’']/g,'').split(/[^a-z0-9]+/).filter(Boolean).map(w=>w.replace(/s$/,'')).join(' ');
const art=w=>/^[aeiou]/i.test(w)?'an ':'a ';
let D=null;

function build(x){
 const{esc,linkTx,C,WD,MK,href,money}=x,out={steps:{}},page=x.page||'';
 const gl=x.gl.filter(p=>p.path||p.thumb),clean=gl.filter(p=>!p.blur);
 const pathOf=p=>p.path||p.thumb;
 // Categories: the big gallery's own, else the groups on the portfolio photos.
 const cats=(x.lib?x.cats.map(c=>({name:c.name,n:c.n,cover:c.cover})):[...new Set(gl.map(p=>p.cat).filter(Boolean))].map(name=>({name,n:gl.filter(p=>p.cat===name).length}))).filter(c=>up(c.name)&&c.n>0);
 cats.forEach(c=>{const mine=gl.filter(p=>p.cat===c.name),ok=mine.find(p=>!p.blur);c.photo=ok?pathOf(ok):mine.length?'':c.cover||''});
 const total=x.lib?x.G.total:gl.length;
 const orderUrl=q=>x.showForm?href(Object.assign({v:'order'},q)):x.reqUrl+Object.entries(q).filter(e=>e[1]).map(([k,v])=>`&${k}=${encodeURIComponent(v)}`).join('');
 const catCta=c=>{if(MK)return{t:WD('Request a Cake'),u:x.orderHref};const n=up(c.name),m=/^(.*)\s+cakes$/i.exec(n),want=m?m[1]+' Cake':/s$/i.test(n)?n:n+' Cake',a=/s$/i.test(want)?'':art(want);
  return{t:`Request ${a}${want}`,u:orderUrl({slice:(a+want).slice(0,80)})}};
 const heroP=x.heroImg||(clean[0]?pathOf(clean[0]):'');
 const views=[{key:'',label:WD('All Cakes'),photo:heroP,count:total,cta:{t:WD('Request a Cake'),u:x.orderHref}},...cats.slice(0,8).map(c=>({key:c.name,label:c.name,photo:c.photo,count:c.n,cta:catCta(c)}))];
 D={x,views,cats,clean,pathOf,total,orderUrl,lists:{}};
 const countTx=v=>v.count?`${v.count.toLocaleString()} ${v.count===1?'Photo':'Photos'}`:'';
 const logo=x.LOGO&&C.logoHero?`<img class="herologo" data-cover="${esc(x.LOGO)}" alt="${esc(x.name)} logo" style="visibility:hidden">`:'';
 const pm=up(x.form.pauseMsg);
 out.hero=`<section class="sec band bq-s bq-hero${heroP?'':' nopic'}" data-ek="l-top"><div class="bq-in">
  <div class="bq-intro">${logo}<p class="bq-eye">${WD('Custom Cakes & Sweet Treats')}</p><h1 class="bq-name">${esc(x.name)}</h1>${C.intro?`<p class="bq-say">${esc(C.intro)}</p>`:''}${x.S.accepting?'':`<p class="bq-say"><b>${esc(pm||WD('Online cake requests are closed right now.'))}</b>${x.showContact&&!pm?` You can still <a href="${href({v:'info'})}">get in touch</a>.`:''}</p>`}</div>
  ${heroP?`<div class="bq-arch"><button type="button" class="bq-ph" data-bq-hero aria-label="View this photo larger"><img class="on" data-cover="${esc(heroP)}" alt="${esc(WD('Cake')+' by '+x.name)}" style="visibility:hidden"><img alt="" aria-hidden="true"></button></div>`:''}
  <div class="bq-pick">${views.length>2?`<div class="bq-chips" role="group" aria-label="${esc(WD('Pick a kind of cake'))}">${views.map((v,i)=>`<button type="button" class="bq-chip" data-bq-occ="${i}" aria-pressed="${!i}">${esc(v.label)}</button>`).join('')}</div><p class="bq-count" aria-live="polite">${countTx(views[0])}</p>`:''}
   <div class="bq-btns">${x.S.accepting?`<a class="btn" data-bq-cta href="${esc(x.orderHref)}">${WD('Request a Cake')}</a>`:''}${x.hasGal?`<a class="btn ghost" href="${href({v:'gallery'})}">${WD('See the Cakes')}</a>`:''}</div></div>
 </div></section>`;

 // Gallery
 if(x.hasGal&&clean.length){
  out.gallery=`<section class="sec bq-s bq-gal" data-ek="gallery"><div class="bq-in"><div class="bq-head"><p class="bq-eye">Gallery</p><h2>${WD('Browse the Cakes')}</h2></div>
   ${cats.length>1?`<div class="bq-filters" role="group" aria-label="Show">${[{name:'',l:'All'},...cats.map(c=>({name:c.name,l:c.name}))].map((c,i)=>`<button type="button" class="bq-chip" data-bq-cat="${esc(c.name)}" aria-pressed="${!i}">${esc(c.l)}</button>`).join('')}</div>`:''}
   <div class="bq-grid" id="bqGrid" aria-live="polite"></div><p class="bq-more" id="bqMore"></p></div></section>`;
 }

 // Cake size calculator. Their own round sizes and servings first.
 if(!x.hide('servings')&&!MK){
  const mine=x.serv.map(s=>({d:dia(s.n),s:+s.s,p:x.FP?+s.p||0:0})).filter(s=>s.d&&s.s>0);
  D.sizes=(mine.length?mine:STD.map(d=>({d,s:d.reduce((a,n)=>a+PARTY[n],0),p:0}))).sort((a,b)=>a.s-b.s||a.d.length-b.d.length);
  const cards=[x.VIEWS.dates?[href({v:'dates'}),'Open Dates','See the Calendar']:null,x.VIEWS.guides?[href({v:'guides'}),'Cake Guides',WD('How to cut your cake')]:null,x.VIEWS.servings?[href({v:'servings'}),'All Sizes','See every size that fits']:null,x.VIEWS.gifts?[href({v:'gifts'}),'Gift Vouchers',WD('Give the gift of cake')]:null].filter(Boolean);
  out.plan=`<section class="sec band bq-s bq-calc" data-ek="plan"><div class="bq-in">${page?'':`<div class="bq-head"><p class="bq-eye">${WD('Plan Your Cake')}</p><h2>How Much Cake Do I Need?</h2></div>`}
   <div class="bq-two"><div class="bq-ctl"><label for="bqG">Guest Count</label><output id="bqGn" for="bqG">40</output><input type="range" id="bqG" min="15" max="150" step="1" value="40">
    <div class="bq-presets" role="group" aria-label="Common party sizes">${[20,40,60,100,150].map(n=>`<button type="button" class="bq-chip" data-bq-g="${n}" aria-pressed="${n===40}">${n} Guests</button>`).join('')}</div></div>
    <div class="bq-card bq-tier" aria-live="polite"><div id="bqArt"></div><p class="bq-big" id="bqSize"></p><p id="bqServ"></p>${x.S.accepting?`<a class="btn" id="bqSizeGo" href="${esc(x.orderHref)}">Request This Size</a>`:''}</div></div>
   ${!page&&cards.length?`<ul class="bq-links">${cards.map(([u,t,s])=>`<li><a href="${u}"><b>${esc(t)}</b><span>${esc(s)}</span></a></li>`).join('')}</ul>`:''}${page?'':'<div id="bqDateSlot"></div>'}</div></section>`;
 }

 // Build Your Slice
 const K=window.DCBCake;
 if(K&&!MK&&!x.teaseFlav&&x.flav.length){
  const G=x.flav.map(g=>({g,p:K.partOf(g.t)})),cake=G.filter(o=>o.p==='c').map(o=>o.g),fill=G.filter(o=>o.p==='f').map(o=>o.g),rest=G.filter(o=>!o.p).map(o=>o.g);
  if(cake.length){
   const looks={c:{},f:{}};x.flav.forEach(g=>{const p=K.partOf(g.t);if(p&&g.looks&&typeof g.looks==='object')Object.assign(looks[p],g.looks)});
   const extra=g=>g.u==='tier'?' per tier':g.u==='dozen'?' per dozen':'';
   const opts=(list,part)=>list.map(g=>{const P=g.p&&typeof g.p==='object'?g.p:{},btn=(n,prem)=>`<button type="button" class="bq-opt" data-bq-${part}="${esc(n)}" data-up="${prem?+P[n]:0}" data-u="${esc(g.u||'')}" aria-pressed="false"><i aria-hidden="true" style="background:${K.inside(part,String(n),looks)[1]}"></i><span>${esc(n)}${prem?`<small>Premium${x.FP?` +${money(P[n])} extra${extra(g)}`:''}</small>`:''}</span></button>`,plain=g.items.filter(n=>!(+P[n]>0)),pr=g.items.filter(n=>+P[n]>0);
     return `<fieldset class="bq-set"><legend>${esc(g.t)}</legend><div class="bq-opts">${plain.map(n=>btn(n,0)).join('')}${pr.map(n=>btn(n,1)).join('')}</div></fieldset>`}).join('');
   D.looks=looks;
   out.flavors=`<section class="sec bq-s bq-slice" data-ek="flavors"><div class="bq-in">${page?'<div class="bq-head"><h2>Build Your Slice</h2></div>':`<div class="bq-head"><p class="bq-eye">Build Your Slice</p><h2>${fill.length?'Flavors & Fillings':'Flavors'}</h2></div>`}
    <div class="bq-two"><div>${opts(cake,'c')}${opts(fill,'f')}${rest.map(g=>`<div class="bq-rest"><h3>${esc(g.t)}</h3><p>${g.items.map(n=>esc(n)+(+(g.p||{})[n]>0?` <small>(Premium${x.FP?` +${money(g.p[n])}${extra(g)}`:''})</small>`:'')).join(', ')}</p></div>`).join('')}</div>
     <div class="bq-card bq-cut" aria-live="polite"><h3>Your Slice</h3><div id="bqCut"></div><p class="bq-big" id="bqCombo"></p><div id="bqNotes"></div><p id="bqUp" class="bq-up"></p>${x.S.accepting?`<a class="btn" id="bqSliceGo" href="${esc(x.orderHref)}">Request This Flavor</a>`:''}</div></div>
    ${page?'':`<p class="bq-more"><a class="bq-ln" href="${x.fvHref}">See All Flavors</a>${x.flavPgs.slice(0,3).map(i=>` <a class="bq-ln" href="${href({page:i+1})}">${esc(x.pages[i].t)}</a>`).join('')}</p>`}</div></section>`;
  }
 }

 // How ordering works: cards that open, and a date check against the bakery's own notice, closed days and full days.
 const notice=Math.trunc(+x.form.minDays||0);
 const date=x.S.accepting&&notice>0&&!x.hide('form')?`<div class="bq-card bq-date"><h3>Event Date Check</h3><label for="bqD">Your Event Date</label><input type="date" id="bqD" min="${esc(x.todayS)}"><p id="bqDm" role="status">This bakery asks for ${notice} day${notice===1?'':'s'} of notice.</p><a class="btn" id="bqDgo" href="${esc(x.orderHref)}" hidden></a></div>`:'';
 let dated=false;
 x.BL.filter(b=>b.k==='steps').forEach(b=>{const its=(Array.isArray(b.items)?b.items:[]).filter(i=>i&&(i.n||i.r)).slice(0,6);if(!its.length)return;
  const go=x.goBtn(b,WD('Request a Cake')),mine=!dated&&date;if(mine)dated=true;
  out.steps[b.id]=`<section class="sec bq-s bq-how" data-ek="${esc(b.id)}"><div class="bq-in"><div class="bq-head"><p class="bq-eye">Ordering</p><h2>${esc(b.t||'How Ordering Works')}</h2>${b.b?`<p>${esc(b.b).replace(/\n/g,'<br>')}</p>`:''}</div>
   <ol class="bq-steps n${its.length}">${its.map((s,i)=>`<li class="bq-card">${s.r||s.img?`<button type="button" class="bq-step" aria-expanded="${!i}" aria-controls="bqS${b.id}${i}"><i>${i+1}</i><b>${esc(s.n||'Step '+(i+1))}</b><u aria-hidden="true"></u></button><div class="bq-body" id="bqS${b.id}${i}"${i?' hidden':''}>${s.r?`<p>${esc(s.r)}</p>`:''}${s.img?`<img data-cover="${esc(s.img)}" alt="" style="visibility:hidden">`:''}</div>`:`<div class="bq-step"><i>${i+1}</i><b>${esc(s.n)}</b></div>`}</li>`).join('')}</ol>${mine?date:''}${go?`<div class="bq-mid">${go}</div>`:''}</div></section>`});
 if(!dated&&date&&out.plan)out.plan=out.plan.replace('<div id="bqDateSlot"></div>',()=>date);

 // Meet the Artist: a tab only for words the artist wrote.
 if(x.about){
  const Kn=C.know&&typeof C.know==='object'?C.know:{},al=Kn.al&&typeof Kn.al==='object'?Kn.al:{},paras=t=>t.split(/\n\s*\n/).filter(s=>s.trim()).map(s=>`<p>${linkTx(s.trim()).replace(/\n/g,'<br>')}</p>`).join('');
  const has=(Array.isArray(al.has)?al.has:[]).map(up).filter(Boolean).slice(0,16),care=(Array.isArray(Kn.care)?Kn.care:[]).filter(c=>c&&up(c.b)).slice(0,8);
  const long=!page&&x.plainTx(x.about).length>700,story=long?x.about.slice(0,x.about.lastIndexOf(' ',600))+'…':x.about;
  const tabs=[['My Story',paras(story)+(long?`<p><a class="bq-ln" href="${href({v:'about'})}">Read the Story</a></p>`:'')],
   ...(up(al.body)||has.length?[['Allergens',(up(al.body)?paras(up(al.body)):'')+(has.length?`<p>${has.map(esc).join(', ')}</p>`:'')]]:[]),
   ...(care.length?[['Cake Care',care.map(c=>`${up(c.n)?`<h3>${esc(c.n)}</h3>`:''}${paras(up(c.b))}`).join('')]]:[])];
  out.about=`<section class="sec band bq-s bq-me" data-ek="about"><div class="bq-in${x.aboutImg?' two':''}">${x.aboutImg?`<div class="bq-ap"><img data-cover="${esc(x.aboutImg)}" alt="${esc(x.name)}" style="visibility:hidden"></div>`:''}<div class="bq-card">${page?'':'<h2>Meet the Artist</h2>'}${tabs.length>1?`<div class="bq-tabs" role="tablist" aria-label="About the artist">${tabs.map(([t],i)=>`<button type="button" class="bq-chip" role="tab" id="bqT${i}" aria-controls="bqP${i}" aria-selected="${!i}" tabindex="${i?-1:0}">${t}</button>`).join('')}</div>`:''}${tabs.map(([,h],i)=>`<div class="bq-pane"${tabs.length>1?` role="tabpanel" id="bqP${i}" aria-labelledby="bqT${i}" tabindex="0"`:''}${i?' hidden':''}>${h}</div>`).join('')}${page&&x.socials?`<ul class="soc">${x.socials}</ul>`:''}</div></div></section>`;
 }

 // Kind Words: a swipe row on phones. A little category photo only when the review's cake really is one of the categories.
 const R=x.revs.filter(r=>up(r.body)).slice(0,6);
 if(R.length){
  const cards=R.map(r=>{const n=Math.min(5,Math.max(0,Math.round(+r.rating||0))),c=r.cake&&cats.find(c=>c.photo&&norm(c.name)===norm(r.cake));
   return `<figure class="bq-card bq-rev"><div class="bq-stars" role="img" aria-label="${n} out of 5 stars">${'★'.repeat(n)}${'☆'.repeat(5-n)}</div><blockquote><p>“${esc(r.body)}”</p></blockquote><figcaption><b>${esc(r.name||'')}</b>${r.cake?`<span>${esc(r.cake)}</span>`:''}</figcaption>${c?`<a class="bq-th" href="${href({v:'gallery',cat:c.name})}"><img data-cover="${esc(c.photo)}" alt="" style="visibility:hidden"><span>See ${esc(c.name)}</span></a>`:''}</figure>`}).join('');
  const more=x.revs.length>R.length||x.shots.length;
  out.reviews=`<section class="sec bq-s bq-kind" data-ek="reviews"><div class="bq-in"><div class="bq-head"><p class="bq-eye">Reviews</p><h2>Kind Words</h2>${x.revAvgTx?`<p>★ ${esc(x.revAvgTx)}</p>`:''}</div>
   <div class="bq-revs n${R.length}" tabindex="0" role="group" aria-label="Reviews">${cards}</div>${R.length>1?`<div class="bq-nav"><button type="button" class="btn ghost" data-bq-r="-1">Back</button><span class="bq-dots">${R.map((_,i)=>`<button type="button" data-bq-dot="${i}" aria-label="Review ${i+1} of ${R.length}"${i?'':' aria-current="true"'}><i></i></button>`).join('')}</span><button type="button" class="btn ghost" data-bq-r="1">Next</button></div>`:''}
   ${more?`<p class="bq-more"><a class="bq-ln" href="${href({v:'reviews'})}">Read All Reviews</a></p>`:''}</div></section>`;
 }
 return out;
}

function run(y){
 if(!D)return;
 const x=D.x,{esc,WD}=x,root=document.querySelector('#app main');if(!root)return;
 const q=s=>root.querySelector(s),all=s=>[...root.querySelectorAll(s)],urls=y.urls;
 const press=(list,b)=>list.forEach(o=>o.setAttribute('aria-pressed',String(o===b)));
 const still=matchMedia('(prefers-reduced-motion: reduce)').matches,glide=()=>still?'auto':'smooth';
 const src=p=>y.sign([p]).then(()=>urls[p]||'');
 function swipe(el,go){let t=null;el.addEventListener('touchstart',e=>{t=e.touches.length===1?[e.touches[0].clientX,e.touches[0].clientY]:null},{passive:true});
  el.addEventListener('touchend',e=>{if(!t)return;const c=e.changedTouches[0],dx=c.clientX-t[0],dy=c.clientY-t[1];t=null;if(Math.abs(dx)>45&&Math.abs(dx)>1.5*Math.abs(dy))go(dx<0?1:-1)},{passive:true})}

 // Hero
 const ph=q('.bq-ph');let cur=0,seq=0;
 const heroShow=async i=>{const v=D.views[i],me=++seq;cur=i;
  const c=q('.bq-count');if(c)c.textContent=v.count?`${v.count.toLocaleString()} ${v.count===1?'Photo':'Photos'}`:'';
  const a=q('[data-bq-cta]');if(a){a.textContent=v.cta.t;a.href=v.cta.u}
  if(!ph||!v.photo)return;const u=await src(v.photo);if(!u||me!==seq)return;
  const on=ph.querySelector('img.on'),next=ph.querySelector('img:not(.on)');if(on.getAttribute('src')===u)return;
  const show=()=>{if(me!==seq)return;next.alt=(v.key?v.label:WD('Cake'))+' by '+x.name;next.removeAttribute('aria-hidden');next.style.visibility='';next.classList.add('on');on.classList.remove('on');on.alt='';on.setAttribute('aria-hidden','true')};
  next.onload=show;next.src=u;if(next.complete&&next.naturalWidth)show()};

 // Gallery
 const grid=q('#bqGrid');let shown=[],gseq=0;
 const list=async cat=>{if(!cat)return D.clean;if(D.lists[cat])return D.lists[cat];
  const own=()=>D.clean.filter(p=>p.cat===cat);if(!x.lib)return D.lists[cat]=own();
  const r=await x.rpc('shop_gallery_page',{p_slug:x.slug,p_cat:cat,p_q:'',p_offset:0,p_limit:24});if(!r||!r.items)return own();
  return D.lists[cat]=r.items.filter(p=>!p.blur)};
 const draw=async cat=>{const me=++gseq,L=(await list(cat)).slice(0,10);await y.sign(L.map(p=>p.thumb||p.path));if(me!==gseq)return;
  shown=L.filter(p=>urls[p.thumb||p.path]);
  grid.className='bq-grid n'+Math.min(shown.length,5);
  grid.innerHTML=shown.map((p,i)=>`<button type="button" class="bq-cell" data-bq-i="${i}" style="--i:${i}" aria-label="Quick view: ${esc(p.title||WD('Cake'))}"><img class="in" src="${esc(urls[p.thumb||p.path])}" alt="${esc((p.title||WD('Cake'))+' by '+x.name)}" loading="lazy">${p.title?`<span>${esc(p.title)}</span>`:''}</button>`).join('')||`<p>No photos here yet.</p>`;
  const tot=cat?(D.cats.find(c=>c.name===cat)||{}).n||shown.length:D.total;
  q('#bqMore').innerHTML=`<a class="bq-ln" href="${x.href({v:'gallery',cat})}">${tot>1?`See All ${tot.toLocaleString()} Photos`:'See the Gallery'}</a>`};
 if(grid)draw('');

 // Quick view
 let box=null,L=[],at=0,from=null;
 const shut=()=>{if(!box||box.hidden)return;box.hidden=true;document.documentElement.classList.remove('bq-lock');document.getElementById('app').inert=false;if(from&&from.isConnected)from.focus({preventScroll:true})};
 const put=async i=>{at=(i+L.length)%L.length;const p=L[at],path=p.path||p.thumb,me=at;const u=await src(path)||urls[p.thumb]||'';if(me!==at)return;
  const im=box.querySelector('img');im.src=u;im.alt=p.title||WD('Cake');box.querySelector('h2').textContent=p.title||WD('Custom Cake');
  const t=box.querySelector('.bq-tag');t.textContent=p.cat||'';t.hidden=!p.cat;
  const go=box.querySelector('[data-bq-like]');if(go)go.href=x.likeHref(p.title,path,u);
  box.querySelectorAll('[data-bq-m]').forEach(b=>b.hidden=L.length<2);
  if(x.lib&&/^[0-9a-f-]{36}\/portfolio\//.test(path))y.hit(['p:'+path])};
 const open=(items,i,btn)=>{if(!items.length)return;L=items;from=btn;
  if(!box){box=document.createElement('div');box.className='bq-modal';box.hidden=true;
   box.innerHTML=`<div class="bq-shade" data-bq-x></div><div class="bq-sheet" role="dialog" aria-modal="true" aria-labelledby="bqMt"><button type="button" class="bq-x" data-bq-x>Close</button><div class="bq-big-ph"><img alt=""></div><div class="bq-info"><p class="bq-tag"></p><h2 id="bqMt"></h2>${x.S.accepting?`<a class="btn" data-bq-like href="${esc(x.orderHref)}">${WD('Customize a Cake Like This')}</a>`:''}<div class="bq-mnav"><button type="button" class="btn ghost" data-bq-m="-1">Back</button><button type="button" class="btn ghost" data-bq-m="1">Next</button></div></div></div>`;
   document.body.appendChild(box);
   box.addEventListener('click',e=>{if(e.target.closest('[data-bq-x]'))shut();const m=e.target.closest('[data-bq-m]');if(m)put(at+(+m.dataset.bqM));if(e.target.closest('[data-bq-like]'))y.hit(['like'])});
   box.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();shut()}else if(e.key==='ArrowLeft'&&L.length>1)put(at-1);else if(e.key==='ArrowRight'&&L.length>1)put(at+1);
    else if(e.key==='Tab'){const F=[...box.querySelectorAll('button,a[href]')].filter(b=>b.getClientRects().length),a=F[0],z=F[F.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}}});
   swipe(box.querySelector('.bq-big-ph'),d=>{if(L.length>1)put(at+d)});}
  box.hidden=false;document.documentElement.classList.add('bq-lock');document.getElementById('app').inert=true;put(i);box.querySelector('.bq-x').focus()};

 // Cake size
 const slider=q('#bqG');
 const tiers=d=>{const W=360,H=54,mx=Math.max(18,...d),base=14+d.length*H;
  return `<svg viewBox="0 0 ${W} ${base+22}" role="img" aria-label="${d.length===1?'One tier':d.length+' tiers'}, ${esc(sizeName(d))}, top tier first">${d.map((n,i)=>{const w=Math.round(90+(W-130)*(n-4)/(mx-4)),l=(W-w)/2,t=14+i*H;return `<g><rect x="${l}" y="${t}" width="${w}" height="${H-3}" rx="6" fill="#fff" stroke="#8d6a72" stroke-width="1.5"/><path d="M${l+2} ${t+H-12}H${l+w-2}" stroke="var(--accent)" stroke-width="5" opacity=".55"/><text x="${W/2}" y="${t+H/2+3}" text-anchor="middle" font-size="19" font-weight="600" fill="#36232f">${n}"</text></g>`}).join('')}<rect x="10" y="${base-1}" width="${W-20}" height="9" rx="3" fill="var(--accent)" opacity=".8"/></svg>`};
 const size=g=>{g=Math.min(150,Math.max(15,g|0));const S=D.sizes,fit=S.find(s=>s.s>=g),s=fit||S[S.length-1];
  q('#bqGn').textContent=g;slider.setAttribute('aria-valuetext',g+' guests');slider.style.setProperty('--f',(g-15)/135*100+'%');
  all('[data-bq-g]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.bqG===g)));
  q('#bqArt').innerHTML=tiers(s.d);
  q('#bqSize').textContent=`${sizeName(s.d)} ${['','Single Tier','Two Tier','Three Tier','Four Tier'][s.d.length]}`;
  q('#bqServ').textContent=fit?`Serves about ${s.s}.${s.p?` From ${x.money(s.p)}.`:''}`:`This serves about ${s.s}. For ${g} guests, say your guest count in your request and ask about extra cake.`;
  const a=q('#bqSizeGo');if(a)a.href=D.orderUrl({guests:String(g)})};
  // On the How Much Cake page the slider also fills the exact-number box under it, and a number typed there moves the slider.
 const exact=q('#guests'),tell=()=>{if(exact){exact.value=slider.value;exact.dispatchEvent(new Event('input',{bubbles:true}))}};
 if(slider){slider.addEventListener('input',e=>{size(+slider.value);tell()});size(+slider.value);
  if(exact)exact.addEventListener('input',e=>{const g=+exact.value;if(e.isTrusted&&g>=15&&g<=150){slider.value=g;size(g)}})}

 // Slice
 let cake=null,fill=null;
 const nameC=()=>cake?cake.dataset.bqC:'',nameF=()=>fill?fill.dataset.bqF:'';
 const comboTx=()=>{const c=nameC(),f=nameF();return `${c}${/cake/i.test(c)?'':' cake'}${f?/^(no |none)/i.test(f)?', '+f.toLowerCase():' with '+f+(/filling/i.test(f)?'':' filling'):''}`};
 const cut=()=>{const K=window.DCBCake,C=K.inside('c',nameC(),D.looks),F=fill&&!/^(no |none)/i.test(nameF())?K.inside('f',nameF(),D.looks):null;
  const tex=(c,x0,y0,w,h)=>K.slab(c,w,h).replace('<svg ',`<svg x="${x0}" y="${y0}" width="${w}" height="${h}" `);
  let s=`<rect x="20" y="14" width="272" height="204" rx="10" fill="#fff" stroke="#b9a5ad" stroke-width="1.5"/>`;
  (F?[24,92,160]:[24,87,150]).forEach(t=>s+=tex(C,28,t,244,F?52:63));
  if(F)[76,144].forEach(t=>s+=tex(F,28,t,244,16));
  s+=`<path d="M8 222H312" stroke="var(--accent)" stroke-width="7" stroke-linecap="round"/>`;
  q('#bqCut').innerHTML=`<svg viewBox="0 0 320 230" role="img" aria-label="${esc(comboTx())}">${s}</svg>`;
  if(!still)q('#bqCut svg').classList.add('pop')};
 const slice=()=>{if(!cake)return;cut();q('#bqCombo').textContent=comboTx();
  q('#bqNotes').innerHTML=[nameC(),nameF()].map(n=>n&&x.FD&&x.FD[n]?`<p><b>${esc(n)}:</b> ${esc(x.FD[n])}</p>`:'').join('');
  const picks=[cake,fill].filter(b=>b&&+b.dataset.up>0),el=q('#bqUp');
  const u=b=>b.dataset.u==='tier'?' per tier':b.dataset.u==='dozen'?' per dozen':'',same=picks.every(b=>b.dataset.u===picks[0].dataset.u);
  el.textContent=!picks.length?'':!x.FP?'Includes a premium choice.':same?`Premium: +${x.money(picks.reduce((a,b)=>a+ +b.dataset.up,0))} extra${u(picks[0])}.`:'Premium: '+picks.map(b=>`+${x.money(+b.dataset.up)} extra${u(b)}`).join(' and ')+'.';
  const a=q('#bqSliceGo');if(a){let t=comboTx();if(t.length>80)t=t.replace(/ filling$/,'');a.href=D.orderUrl({slice:t.slice(0,80)})}};
 if(q('.bq-slice')){cake=q('[data-bq-c]');fill=q('[data-bq-f]');[cake,fill].forEach(b=>b&&b.setAttribute('aria-pressed','true'));slice()}

 // Date check
 const dt=q('#bqD');
 if(dt){const m=q('#bqDm'),go=q('#bqDgo'),notice=Math.trunc(+x.form.minDays||0),nice=d=>new Date(d+'T12:00').toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'});
  const check=()=>{const d=dt.value;go.hidden=true;m.dataset.s='';if(!/^20\d\d-\d\d-\d\d$/.test(d))return;
   if(d<x.todayS){m.textContent='That date has passed. Pick a later date.';m.dataset.s='no';return}
   const s=x.dayState(d);m.dataset.s=s==='open'?'ok':'no';
   m.textContent=s==='open'?`${nice(d)} meets the standard ${notice} day notice. This does not hold the date. The bakery confirms it with you.`:s==='soon'?`${nice(d)} is sooner than the standard ${notice} day notice. Standard notice starts ${nice(x.minD)}.`:s==='closed'?`${nice(d)} is not a pickup day for this bakery. Try another day.`:`${nice(d)} is marked full. You can ask to join the waitlist, or pick another day.`;
   if(s==='open'||s==='full'){go.hidden=false;go.textContent=s==='full'?'Join the Waitlist':WD('Request a Cake');go.href=D.orderUrl({date:d})}};
  dt.addEventListener('change',check);dt.addEventListener('input',check)}

 // Reviews: the row scrolls inside itself; Back, Next and the dots move it.
 const row=q('.bq-revs'),revs=all('.bq-rev'),dots=all('[data-bq-dot]');let ri=0;
 const mark=i=>{ri=i;dots.forEach((d,k)=>k===i?d.setAttribute('aria-current','true'):d.removeAttribute('aria-current'))};
 const rev=i=>{const k=(i+revs.length)%revs.length;row.scrollTo({left:revs[k].offsetLeft-revs[0].offsetLeft,behavior:glide()});mark(k)};
 if(row){let t=0;row.addEventListener('scroll',()=>{clearTimeout(t);t=setTimeout(()=>{const at0=row.scrollLeft+revs[0].offsetLeft;let best=0;revs.forEach((r,k)=>{if(Math.abs(r.offsetLeft-at0)<Math.abs(revs[best].offsetLeft-at0))best=k});mark(best)},90)},{passive:true})}

 // Tabs
 const tabs=all('[role=tab]');
 const tab=(b,focus)=>{tabs.forEach(o=>{const on=o===b;o.setAttribute('aria-selected',String(on));o.tabIndex=on?0:-1;document.getElementById(o.getAttribute('aria-controls')).hidden=!on});if(focus)b.focus()};
 tabs.forEach((b,i)=>b.addEventListener('keydown',e=>{const d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(d){e.preventDefault();tab(tabs[(i+d+tabs.length)%tabs.length],true)}}));

 root.addEventListener('click',e=>{const t=s=>e.target.closest(s);let b;
  if(b=t('[data-bq-occ]')){press(all('[data-bq-occ]'),b);heroShow(+b.dataset.bqOcc)}
  else if(b=t('[data-bq-hero]')){const v=D.views[cur],p=D.clean.find(o=>D.pathOf(o)===v.photo)||{path:v.photo,title:'',cat:v.key};if(v.photo)open([p],0,b)}
  else if(b=t('[data-bq-cat]')){press(all('[data-bq-cat]'),b);draw(b.dataset.bqCat)}
  else if(b=t('[data-bq-i]'))open(shown,+b.dataset.bqI,b);
  else if(b=t('[data-bq-g]')){slider.value=b.dataset.bqG;size(+slider.value);tell()}
  else if(b=t('[data-bq-c]')){press(all('[data-bq-c]'),b);cake=b;slice()}
  else if(b=t('[data-bq-f]')){press(all('[data-bq-f]'),b);fill=b;slice()}
  else if(b=t('.bq-step[aria-expanded]')){const o=b.getAttribute('aria-expanded')!=='true';b.setAttribute('aria-expanded',String(o));document.getElementById(b.getAttribute('aria-controls')).hidden=!o}
  else if(b=t('[data-bq-r]'))rev(ri+(+b.dataset.bqR));
  else if(b=t('[data-bq-dot]'))rev(+b.dataset.bqDot);
  else if(b=t('[role=tab]'))tab(b)});
}
window.DCBBoutique={build,run};
})();
