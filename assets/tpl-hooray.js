/* Hooray, the party you can tap (card 4b7e30e2): hero cakes with a speech bubble, a color-block gallery whose tiles filter it, pop-a-flavor circles with
   fillings, story tabs, candle steps, a guest count and an event date that travel to the order form. site.html draws the page as before, then this recuts
   it using only the artist's own words and data plus plain labels. Everything sits in the flow. Without this file the earlier pages show. */
window.DCBHooray=function(x){
 const {esc,href,WD,MK,flav,FP,fdesc,serv,money,S,minD,minDays,full,slug,DRAFT,v,photos,cats,lib,total,showForm,hasGal,signed,sign,facts,know,color,more}=x,MAX=240;
 const $1=(s,r)=>(r||document).querySelector(s),$$=(s,r)=>[...(r||document).querySelectorAll(s)];
 const el=h=>{const d=document.createElement('div');d.innerHTML=h.trim();return d.firstElementChild};
 const pathOf=p=>p.path||p.thumb,all=photos.filter(p=>!p.blur),kindOf=p=>String(p.cat||p.event||'').trim();
 const nameOf=p=>Array.from(String(p.title||WD('this cake'))).slice(0,80).join('');
 const img=(p,a)=>`<img data-cover="${esc(p)}" alt="${esc(a||'')}" decoding="async" style="visibility:hidden">`;
 // Photos added after the page was drawn are signed and filled here.
 const fillIn=r=>{const I=$$('img[data-cover]',r),set=()=>I.forEach(i=>{const u=signed(i.dataset.cover);if(u){i.src=u;i.style.visibility=''}});sign(I.map(i=>i.dataset.cover)).then(set)};

 /* ---- the artist's flavor lists ---- */
 const NOT=/fill|frost|icing|cream|ganache|glaze|cover|cupcake|cookie|pops?\b|macaron|donut|brownie|treat|drip|topping/i;
 const cakeG=MK?null:flav.find(g=>g.items.length&&/^(cakes?)?[\s:·-]*flavou?rs?$|^cakes?$/i.test(String(g.t).trim())&&!NOT.test(g.t))||flav.find(g=>g.items.length&&/cake|flavou?r|sponge/i.test(g.t)&&!NOT.test(g.t));
 const fillG=cakeG&&flav.find(g=>g!==cakeG&&g.items.length&&/fill/i.test(g.t));
 const FL=cakeG?cakeG.items.map(String):[],FI=fillG?fillG.items.map(String):[];
 const extra=(g,n)=>{const p=FP&&g&&g.p&&typeof g.p==='object'?+g.p[n]||0:0;return p>0?`+${money(p)} Extra${g.u==='tier'?' per Tier':g.u==='dozen'?' per Dozen':''}`:''};
 const KN=cats.map(c=>String(c.name));
 const GUESTS=[['10–15',15],['20–30',30],['40–50',50],['60+',60]];

 /* ---- what has been picked, kept for this visit ---- */
 const key='dcb-hp-'+slug,R=(()=>{try{return JSON.parse((!DRAFT&&sessionStorage.getItem(key))||'{}')||{}}catch{return{}}})();
 const okDate=d=>/^20\d\d-\d\d-\d\d$/.test(d||'')&&d>=minD;
 const st={flavor:FL.includes(R.flavor)?R.flavor:'',fill:FI.includes(R.fill)?R.fill:'',like:all.some(p=>pathOf(p)===R.like)?R.like:'',guests:GUESTS.some(g=>String(g[1])===R.guests)?R.guests:'',date:okDate(R.date)?R.date:''};
 const save=()=>{if(!DRAFT)try{sessionStorage.setItem(key,JSON.stringify(st))}catch{}};
 const liked=()=>all.find(p=>pathOf(p)===st.like);
 const day=d=>new Date(d+'T12:00').toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric',year:'numeric'});

 /* ---- order links: rebuilt from the link as the site wrote it, so a changed pick never lingers ---- */
 const occ=p=>{const k=p?kindOf(p):'';return /wedding/i.test(k)?'wedding':/birthday/i.test(k)?'birthday':''};
 const note=p=>{const n=[];if(p&&kindOf(p)&&!occ(p))n.push(`Category: ${kindOf(p)}.`);if(st.flavor)n.push(`Flavor: ${st.flavor}.`);if(st.fill)n.push(`Filling: ${st.fill}.`);
  if(!n.length)return'';n.unshift(WD("I'd like a cake."));const out=n.join(' ');return out.length>MAX?out.slice(0,MAX+1).replace(/\s+\S*$/,'').slice(0,MAX):out};
 const ORDER=/[?&]v=order\b|\/request\.html\?/;
 const link=a=>{const now=a.getAttribute('href');if(a.dataset.hpSet!==now){a.dataset.hpRaw=now;a.dataset.hpOwn=a.dataset.like?'1':''}const raw=a.dataset.hpRaw;if(!ORDER.test(raw))return;
  const u=new URL(raw,location.href),had=u.href,add=(k,val)=>{if(val&&!u.searchParams.has(k))u.searchParams.set(k,val)};
  // A link about one photo (the viewer's) keeps that photo; the rest carry the pinned one.
  const viewer=a.id==='lbO',own=u.searchParams.has('like')||viewer,p=viewer?all.find(q=>signed(q.path)===($1('#lbImg')||{}).src||nameOf(q)===u.searchParams.get('like')):liked();
  add('occasion',occ(p));add('date',st.date);add('guests',st.guests);add('slice',note(p));
  if(p&&!own){add('like',nameOf(p));if(showForm)add('pic',pathOf(p))}
  if(!a.dataset.hpOwn&&!viewer){if(p&&!own&&!showForm)a.dataset.like=pathOf(p);else delete a.dataset.like}
  const next=u.href===had?raw:u.href;a.setAttribute('href',next);a.dataset.hpSet=next};

 const draws=[];
 const sync=()=>{save();
  const p=liked(),g=GUESTS.find(q=>String(q[1])===st.guests);
  const P=[['like',p&&'Like '+nameOf(p)],['flavor',st.flavor&&st.flavor+(st.fill?' + '+st.fill:'')],['guests',g&&g[0]+' Guests'],['date',st.date&&new Date(st.date+'T12:00').toLocaleDateString(undefined,{month:'long',day:'numeric'})]].filter(q=>q[1]);
  $$('.hp-picks').forEach(b=>{b.innerHTML=P.filter(([k])=>!(b.dataset.not||'').includes(k)).map(([k,t])=>`<button type="button" data-hpdrop="${k}" aria-label="Remove ${esc(t)}"><span>${esc(t)}</span><i aria-hidden="true">✕</i></button>`).join('')});
  draws.forEach(d=>d());$$('a[href]').forEach(link)};

 /* ---- the hero lineup: tap a cake and it springs; its speech bubble sits below the line ---- */
 const hero=()=>{const h=$1('.hz-hero');if(!h)return;const B=$$('.hz-line button[data-hero]',h);if(!B.length)return;
  const L=B.map(b=>{const path=b.dataset.hero,p=all.find(q=>pathOf(q)===path)||{path,title:''};b.removeAttribute('data-hero');b.dataset.hpCake=path;b.setAttribute('aria-pressed','false');b.setAttribute('aria-label',`Pick ${p.title||WD('this cake')}`);return{b,p,path}});
  // Phones have no lineup, so the same cakes sit in a row of round picks.
  const tray=el(`<div class="hp-tray" role="group" aria-label="${WD('Pick a Cake')}">${L.map(c=>`<button type="button" data-hp-cake="${esc(c.path)}" aria-pressed="false" aria-label="Pick ${esc(c.p.title||WD('this cake'))}">${img(c.path,'')}</button>`).join('')}</div>`);
  const bub=el('<div class="hp-bub" role="status" hidden></div>');h.append(tray,bub);let at='';
  const draw=()=>{const c=L.find(q=>q.path===at);bub.hidden=!c;$$('[data-hp-cake]',h).forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.hpCake===at)));if(!c)return;
   const p=c.p,t=p.title||'',k=kindOf(p),real=all.includes(p);
   bub.innerHTML=`<p>${k?`<b>${esc(k)}</b>`:''}${t?`<span>${esc(t)}</span>`:''}</p><div><button type="button" class="hp-b2" data-hero="${esc(c.path)}" data-ht="${esc(t)}" data-hc="${esc(k)}">View Larger</button>${S.accepting&&real?`<a class="hp-b1" href="${esc(x.orderHref)}">${WD('Request a Cake')} Like This</a>`:''}</div>`;
   const a=$1('a',bub);if(a)link(a);
   const r=c.b.getBoundingClientRect(),br=bub.getBoundingClientRect();bub.style.setProperty('--tail',r.width?Math.max(30,Math.min(br.width-30,r.left+r.width/2-br.left))+'px':'50%')};
  h.addEventListener('click',e=>{const b=e.target.closest('[data-hp-cake]');if(!b)return;const path=b.dataset.hpCake,c=L.find(q=>q.path===path);at=at===path?'':path;st.like=at&&all.includes(c.p)?at:'';sync();
   L.forEach(q=>q.b.classList.remove('pop'));if(at){void c.b.offsetWidth;c.b.classList.add('pop')}});
  draws.push(()=>{if(at&&st.like!==at&&all.some(p=>pathOf(p)===at))at='';draw()})};

 /* ---- the color-block gallery: a color tile shows only that kind ---- */
 const gallery=()=>{const sec=$1('.hz-gal');if(!sec||sec.classList.contains('none'))return;
  const K=(lib?cats.map(c=>({name:c.name,n:+c.n||0})):[...new Set(all.map(kindOf).filter(Boolean))].map(n=>({name:n,n:all.filter(p=>kindOf(p)===n).length}))).slice(0,6);
  const slice=p=>/\b(slice|sliced|inside)\b/i.test(p.title||''),front=$1('.hz-hero button[data-hp-cake]'),hp=$1('.hz-hp button');
  const main=hp&&(hp.dataset.hpCake||hp.dataset.hero);let kind='';
  const fetched=new Set(),wall=el('<div class="hp-bento"></div>'),say=el('<p class="hz-sr mz-sr" role="status"></p>');
  const draw=()=>{const list=(kind?all.filter(p=>kindOf(p)===kind):all.filter(p=>pathOf(p)!==main&&!slice(p))).slice(0,6);
   const P=(list.length?list:kind?[]:all.slice(0,6)).map(p=>{const t=p.title||'',path=pathOf(p);return `<figure class="hp-ph"><button type="button" data-hero="${esc(path)}" data-ht="${esc(t)}" data-hc="${esc(kindOf(p))}" aria-label="View ${esc(t||WD('cake'))} larger">${img(path,(t||WD('Cake')))}</button>${t?`<figcaption>${esc(t)}</figcaption>`:''}</figure>`});
   const C=K.length>1?K.map((c,i)=>`<button type="button" class="hp-cat s${i%3}" data-k="${i}" aria-pressed="${kind===c.name}"><b>${esc(c.name)}</b><span>${kind===c.name?'Show All ✕':`${c.n.toLocaleString()} ${c.n===1?'Photo':'Photos'}`}</span></button>`):[];
   const out=[];let ci=0;P.forEach((t,i)=>{out.push(t);if(i%2===0&&ci<C.length)out.push(C[ci++])});out.push(...C.slice(ci));
   const c=kind&&K.find(q=>q.name===kind),n=c?c.n:lib?total:all.length;
   if(hasGal)out.push(`<a class="hp-all" href="${esc(href(kind?{v:'gallery',cat:kind}:{v:'gallery'}))}"><b>See All${n?` ${n.toLocaleString()}`:''}</b><span>${kind?esc(kind):'The Whole Gallery'} →</span></a>`);
   wall.innerHTML=out.join('');const a=$1('.hp-all',wall),len=out.length-1;
   if(a){a.style.setProperty('--r4',4-len%4);a.style.setProperty('--r2',2-len%2)}};
  wall.addEventListener('click',e=>{const b=e.target.closest('.hp-cat');if(!b)return;const n=K[+b.dataset.k].name;kind=kind===n?'':n;const k=kind,i=b.dataset.k,c=K[+i],show=()=>{draw();fillIn(wall);say.textContent=kind?`Showing ${kind}`:'Showing all';$1(`[data-k="${i}"]`,wall).focus({preventScroll:true})};
   // A big gallery hands the page only its newest photos, so a kind with few of them here asks for its own.
   const have=all.filter(p=>kindOf(p)===k).length;
   if(k&&lib&&total>photos.length&&have<Math.min(6,c.n)&&!fetched.has(k)){fetched.add(k);say.textContent=`Loading ${k}`;more(k).then(r=>{if(!r||!r.items)fetched.delete(k);else r.items.forEach(p=>{if(!p.blur&&!all.some(q=>pathOf(q)===pathOf(p)))all.push(p)});if(kind===k)show()});if(!have)return}
   show()});
  draw();$1('.hz-wall',sec).replaceWith(wall);sec.append(say)};

 /* ---- pop-a-flavor: a circle opens its fillings and makes the party combo ---- */
 const flavors=()=>{if(!FL.length)return;const page=v==='flavors';let sec=$1('.hz-in');
  if(!page&&(!sec||!$1('.hz-dots',sec)||$1('h2',sec).textContent==='On the Menu'))return;
  if(page){const head=$1('#app .pagehead');if(!head)return;sec=el('<section class="hz-in solo hp-page"><h2></h2><ul class="hz-dots"></ul></section>');$1('h2',sec).textContent=cakeG.t;head.after(sec)}
  const L=page?FL:FL.slice(0,8),ul=$1('.hz-dots',sec);
  ul.innerHTML=L.map((n,i)=>{const c=color(n,i),ink=parseInt(c.slice(1,3),16)*.3+parseInt(c.slice(3,5),16)*.59+parseInt(c.slice(5),16)*.11>128?'#4a0817':'#fff',p=extra(cakeG,n);
   return `<li style="--d:${c};--dt:${ink}"><button type="button" data-f="${i}" aria-pressed="false"><b class="hz-f">${esc(n)}</b>${p?`<em>${esc(p)}</em>`:''}</button></li>`}).join('');
  const wrap=el('<div class="hp-pop"></div>'),strip=el('<div class="hp-strip" hidden></div>'),more=$1('.hz-ln',sec);ul.replaceWith(wrap);wrap.append(ul,strip);if(more)wrap.append(more);
  ul.addEventListener('click',e=>{const b=e.target.closest('[data-f]');if(!b)return;const n=L[+b.dataset.f];st.flavor=st.flavor===n?'':n;st.fill='';sync()});
  strip.addEventListener('click',e=>{const b=e.target.closest('[data-fill]');if(!b)return;const f=FI[+b.dataset.fill];st.fill=st.fill===f?'':f;sync();const n=$1(`[data-fill="${b.dataset.fill}"]`,strip);if(n)n.focus({preventScroll:true})});
  draws.push(()=>{const i=L.indexOf(st.flavor);$$('[data-f]',ul).forEach((b,k)=>b.setAttribute('aria-pressed',String(k===i)));strip.hidden=i<0;if(i<0){strip.innerHTML='';return}
   const d=String(fdesc[st.flavor]||'').trim();
   strip.innerHTML=`${d?`<p>${esc(d)}</p>`:''}${FI.length?`<h3>Pick a Filling</h3><div class="hp-fills" role="group" aria-label="${esc(fillG.t||'Fillings')}">${FI.map((f,k)=>`<button type="button" data-fill="${k}" aria-pressed="${st.fill===f}">${esc(f)}${extra(fillG,f)?`<em>${esc(extra(fillG,f))}</em>`:''}</button>`).join('')}</div>`:''}<div class="hp-combo"><p><b>My Party Combo</b><span>${esc(st.flavor)}${st.fill?' + '+esc(st.fill):''}</span></p>${S.accepting?`<a class="hp-b1" href="${esc(x.orderHref)}">${WD('Request a Cake')}</a>`:''}</div>`;
   const a=$1('a',strip);if(a)link(a)});
  if(page){const done=[cakeG,fillG].filter(Boolean).map(g=>String(g.t)),boxes=$$('#app .flav').filter(f=>{const h=$1('h3',f);return h&&done.includes(h.textContent.trim())});
   // With descriptions, the full list stays one tap away; without, the circles and fillings already say it all.
   if(boxes.length){const wr=$1('#app .flavs');if(FL.some(n=>String(fdesc[n]||'').trim())){const d=el('<details class="pol hp-desc"><summary>Read All Descriptions</summary><div class="flavs"></div></details>');boxes.forEach(b=>$1('.flavs',d).append(b));wr.before(d)}else boxes.forEach(b=>b.remove());
     if(wr&&!wr.children.length){const s=wr.closest('.sec'),w=wr.parentElement;wr.remove();if(![...w.children].some(c=>!c.matches('.head')&&c.textContent.trim()))s.remove();else $$('.head',w).forEach(q=>q.remove())}}}};

 /* ---- the story card: tabs made only from what the artist keeps ---- */
 const story=()=>{const home=$1('.hz-me .t'),page=v==='about'&&$1('#app .about'),box=home||page;if(!box)return;
  const ph=facts.photos?'You can add photos of ideas you like to the order form.':'';
  const custom=[minDays?`Orders need at least ${minDays} ${minDays===1?'day’s':'days’'} notice.`:'',...facts.pay,facts.handoff?'Choose pickup or delivery on the order form.':'',ph].filter(Boolean);
  const good=[...(know.al&&String(know.al.body||'').trim()?[String(know.al.body).trim()]:[]),...(Array.isArray(know.care)?know.care:[]).filter(c=>c&&(c.n||c.b)).map(c=>[c.n,c.b].filter(Boolean).join(': '))].slice(0,6);
  const T=[['The Story',null],custom.length&&S.accepting?['Custom Orders',custom]:0,good.length?['Good to Know',good]:0].filter(Boolean);if(T.length<2)return;
  const story=el('<div class="hp-pan" id="hpP0" role="tabpanel" aria-labelledby="hpT0"></div>');
  if(home)$$(':scope>p,:scope>.hz-ln',box).forEach(n=>story.append(n));else{while(box.firstChild)story.append(box.firstChild)}
  const tabs=el(`<div class="hp-tabs" role="tablist" aria-label="About">${T.map((t,i)=>`<button type="button" role="tab" id="hpT${i}" aria-controls="hpP${i}">${t[0]}</button>`).join('')}</div>`);
  box.append(tabs,story,...T.slice(1).map((t,i)=>el(`<div class="hp-pan" id="hpP${i+1}" role="tabpanel" aria-labelledby="hpT${i+1}"><ul>${t[1].map(l=>`<li>${esc(l)}</li>`).join('')}</ul></div>`)));
  const B=$$('button',tabs),P=$$('.hp-pan',box),go=i=>{B.forEach((b,k)=>{b.setAttribute('aria-selected',String(k===i));b.tabIndex=k===i?0:-1});P.forEach((p,k)=>p.hidden=k!==i)};
  tabs.addEventListener('click',e=>{const b=e.target.closest('button');if(b)go(B.indexOf(b))});
  tabs.addEventListener('keydown',e=>{const d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(!d)return;const i=(B.indexOf(document.activeElement)+d+B.length)%B.length;e.preventDefault();go(i);B[i].focus()});go(0)};

 /* ---- candle steps: tap a column, its flame flares and its words open below ---- */
 const steps=()=>$$('.hz-how ol').forEach((ol,si)=>{const L=$$(':scope>li',ol);
  const D=L.map(li=>{const s=$1('b+span',li),t=s?s.textContent.trim():'';if(s)s.remove();return t});if(!D.some(Boolean))return;
  const strip=el(`<li class="hp-det" id="hpS${si}" role="status"><p></p></li>`),phone=matchMedia('(max-width:860px)');let at=0;
  L.forEach((li,i)=>{const b=el('<button type="button" class="hp-step"></button>');while(li.firstChild)b.append(li.firstChild);li.append(b);b.setAttribute('aria-controls','hpS'+si);b.addEventListener('click',()=>{at=i;show();li.classList.remove('flare');void li.offsetWidth;li.classList.add('flare')})});
  const show=()=>{L.forEach((li,i)=>{li.classList.toggle('lit',i===at);$1('button',li).setAttribute('aria-expanded',String(i===at&&!!D[i]))});
   strip.hidden=!D[at];$1('p',strip).textContent=D[at];const li=L[at];strip.className='hp-det '+((li.className.match(/\bc\d\b/)||[''])[0]);(phone.matches?li:L[L.length-1]).after(strip)};
  phone.addEventListener('change',show);show()});

 /* ---- Ready When You Are: how many guests, right in the card ---- */
 const guests=()=>{const plan=$1('.plan'),sc=plan&&$1('.plancard[href*="v=servings"]',plan);if(!sc||!serv.length)return;
  const L=serv.slice().sort((a,b)=>a.s-b.s);
  const card=el(`<div class="plancard hp-gc"><b>How Much Cake Do I Need?</b><div class="hp-nums" role="group" aria-label="Number of Guests">${GUESTS.map(([t,n])=>`<button type="button" data-n="${n}" aria-pressed="false">${t}<span>Guests</span></button>`).join('')}</div><p class="hp-fit" role="status"></p><a class="hp-ln" href="${esc(sc.getAttribute('href'))}">See All Sizes →</a></div>`);
  sc.replaceWith(card);
  card.addEventListener('click',e=>{const b=e.target.closest('[data-n]');if(!b)return;st.guests=st.guests===b.dataset.n?'':b.dataset.n;sync()});
  draws.push(()=>{const n=+st.guests,s=n&&L.find(q=>+q.s>=n),f=$1('.hp-fit',card);$$('[data-n]',card).forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.n===st.guests)));
   f.innerHTML=!n?'Choose a guest count to see a size.':!s?'That is more than the largest listed size.':`<b>${esc(s.n)}</b> serves ${+s.s}${FP&&+s.p?` · From ${money(+s.p)}`:''}`})};

 /* ---- When’s the party: the date is confirmed in the card and travels with the rest ---- */
 const party=()=>{const f=$1('#hzD');if(!f)return;const inp=$1('input',f),btn=$1('button',f);
  const badge=el('<div class="hp-date" role="status" hidden></div>'),picks=el('<div class="hp-picks" data-not="date" role="group" aria-label="Your Picks"></div>');btn.before(badge,picks);
  if(st.date)inp.value=st.date;
  const paint=()=>{const d=st.date,booked=d&&full.has(d);badge.hidden=!d;badge.classList.toggle('booked',!!booked);
   badge.innerHTML=d?`<i aria-hidden="true"></i><b>${booked?'That Date Is Booked':'Date Picked'}</b><span>${esc(day(d))}</span>`:''};
  inp.addEventListener('input',()=>{st.date=okDate(inp.value)?inp.value:'';sync()});
  draws.push(()=>{if(!st.date&&okDate(inp.value))inp.value='';paint()});
  // This runs before the site's own handler and sends everything that was picked.
  document.addEventListener('submit',e=>{if(e.target!==f)return;e.preventDefault();e.stopPropagation();st.date=okDate(inp.value)?inp.value:'';
   const a=el(`<a href="${esc(x.orderHref)}"></a>`);link(a);const u=a.getAttribute('href'),p=liked(),img=p&&!showForm&&signed(pathOf(p));
   location.href=u+(img&&/^https:/.test(img)?`&img=${encodeURIComponent(img)}`:'')},true)};

 const picks=()=>{if(S.accepting)$$('.ctaband .btn').forEach(b=>b.before(el('<div class="hp-picks" role="group" aria-label="Your Picks"></div>')))};

 return{run(){document.documentElement.classList.add('hpx');
  hero();gallery();flavors();story();steps();guests();party();picks();
  document.addEventListener('click',e=>{const d=e.target.closest('[data-hpdrop]');if(!d)return;const k=d.dataset.hpdrop;st[k]='';if(k==='flavor')st.fill='';if(k==='date'){const i=$1('#hzDate');if(i)i.value=''}sync()});
  // The photo viewer and the menu write their own links when they open, so each link is checked again as it is used.
  ['click','auxclick','contextmenu'].forEach(t=>document.addEventListener(t,e=>{const a=e.target.closest('a[href]');if(a)link(a)},true));
  sync()}}};
