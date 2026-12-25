/* Whipped, the parts you can touch (card 9d32d61c): tasting dots on the cake photo, cards to choose from, a turning cake stand, a five layer cake,
   topic buttons under the story, one review at a time, questions that open, and a date check. site.html draws the page as before, then this dresses it,
   using only the artist's own words and data plus plain labels. Without this file the earlier Whipped pages show. CSS: tpl-whipped.css. */
window.DCBWhipped=function(x){
 const {esc,linkTx,money,href,WD,MK,C,flav,FP,revs,faq,menu,cats,plist,S,showForm,showContact,minD,minDays,todayS,dayState,slug,DRAFT,waitlist}=x,MAX=240;
 const $1=(s,r)=>(r||document).querySelector(s),$$=(s,r)=>[...(r||document).querySelectorAll(s)];
 const el=h=>{const d=document.createElement('div');d.innerHTML=h.trim();return d.firstElementChild};
 const key='dcb-wx-'+slug,R=(()=>{try{return JSON.parse((!DRAFT&&sessionStorage.getItem(key))||'{}')||{}}catch{return{}}})();
 const save=()=>{if(!DRAFT)try{sessionStorage.setItem(key,JSON.stringify(st))}catch{}};
 const day=d=>new Date(d+'T12:00').toLocaleDateString(undefined,{month:'long',day:'numeric'});
 const low=t=>t===t.toUpperCase()?t:t.toLowerCase(),list=a=>a.length<2?a.join(''):`${a.slice(0,-1).join(', ')} and ${a[a.length-1]}`;

 /* ---- the artist's flavor lists ---- */
 const NOT=/fill|frost|icing|cream|ganache|glaze|cover|cupcake|cookie|pops?\b|macaron|donut|brownie|treat|drip|topping/i;
 const cakeG=MK?null:flav.find(g=>g.items.length&&/^(cakes?)?[\s:·-]*flavou?rs?$|^cakes?$/i.test(String(g.t).trim())&&!NOT.test(g.t))||flav.find(g=>g.items.length&&/cake|flavou?r|sponge/i.test(g.t)&&!NOT.test(g.t));
 const fillG=flav.find(g=>g!==cakeG&&g.items.length&&/fill/i.test(g.t)),topG=flav.find(g=>g!==cakeG&&g!==fillG&&g.items.length&&/frost|icing|ganache|glaze|cover|topping|drip/i.test(g.t));
 const extra=(g,n)=>{const p=FP&&g.p&&typeof g.p==='object'?+g.p[n]||0:0;return p>0?p:0},per=g=>g.u==='tier'?' per Tier':g.u==='dozen'?' per Dozen':'';
 const HUE=[[/red velvet|cherry|cranberr|pomegran/,'#a8323f'],[/choc|cocoa|mocha|coffee|espresso|fudge|oreo|german|tiramisu|brownie/,'#5d3526'],[/lavender|grape|ube|blackberr|blueberr/,'#8f72ad'],[/strawb|raspb|rose|pink|champagne|guava|watermelon/,'#e98a9c'],[/lemon|banana|pineapple|passion/,'#f4d35e'],[/orange|mango|peach|apricot|carrot|pumpkin/,'#eda45c'],[/caramel|honey|maple|cinnamon|spice|butterscotch|praline|peanut|hazelnut/,'#c98a4b'],[/pistach|matcha|mint|lime|apple/,'#a9bd78'],[/cream cheese|vanilla|white|almond|coconut|wedding|butter/,'#f7e2b4']];
 const hue=n=>(HUE.find(([r])=>r.test(String(n).toLowerCase()))||[0,'#f3c9a8'])[1];
 const ink=h=>{const a=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(v=>v<=.03928?v/12.92:((v+.055)/1.055)**2.4);return .2126*a[0]+.7152*a[1]+.0722*a[2]<.2?'#fff6ee':'#3a1022'};

 /* ---- what has been picked (kept for this visit, and only what the artist still offers) ---- */
 const slots=cakeG?(fillG?['c','f','c','f','c']:['c','c','c']):[],G=k=>k==='c'?cakeG:fillG;
 const st={date:/^20\d\d-\d\d-\d\d$/.test(R.date)&&R.date>=minD?R.date:'',
  cat:R.cat&&(cats.some(c=>c.name===R.cat.n)||menu.some(m=>m.name===R.cat.n))?{n:String(R.cat.n),id:String(R.cat.id||'')}:null,
  layers:slots.map((k,i)=>{const n=Array.isArray(R.layers)&&R.layers[i],L=G(k).items.map(String);return L.includes(n)?n:L[(k==='c'?i/2:(i-1)/2)%L.length]}),
  made:!!R.made&&slots.length>0};

 /* ---- the order link: built fresh from the link as the site wrote it, so a changed pick never lingers ---- */
 const note=()=>{const parts=[];
  if(st.made){const by=k=>[...new Set(st.layers.filter((n,i)=>slots[i]===k).reverse())].map(low),c=by('c'),f=by('f');
   parts.push(`I'd like a cake with ${list(c)} ${c.length>1?'layers':'sponge'}${f.length?`, filled with ${list(f)}`:''}.`)}
  if(st.cat)parts.push(parts.length?`For: ${st.cat.n}.`:`I'd like to ask about ${st.cat.n}.`);
  const out=parts.join(' ');return out.length>MAX?out.slice(0,MAX+1).replace(/\s+\S*$/,'').slice(0,MAX):out};
 const ORDER=/[?&]v=order\b|\/request\.html\?/;
 const link=a=>{const now=a.getAttribute('href');if(a.dataset.wxSet!==now)a.dataset.wxRaw=now;const raw=a.dataset.wxRaw;if(!ORDER.test(raw))return;
  const u=new URL(raw,location.href),add=(k,v)=>{if(v&&!u.searchParams.has(k))u.searchParams.set(k,v)};add('date',st.date);add('slice',note());if(st.cat&&st.cat.id&&!showForm)add('menu',st.cat.id);
  const next=u.href===new URL(raw,location.href).href?raw:u.href;a.setAttribute('href',next);a.dataset.wxSet=next};
 const links=()=>$$('a[href]').forEach(link);
 const orderUrl=()=>showForm?href({v:'order'}):x.reqUrl;

 /* ---- dots on the cake photo: the artist's choices, never a claim about the cake in the picture ---- */
 const dots=()=>{const h=$1('.wh-hero');if(!h||!$1('picture',h))return;
  const T=[[cakeG,'Cake Flavors'],[fillG,'Filling Choices'],[topG,'Frosting Choices']].filter(([g])=>g);if(!T.length)return;
  const box=el(`<div class="wx-spots n${T.length}">${T.map(([g,t],i)=>`<button type="button" class="wx-dot d${i}" aria-expanded="false" aria-controls="wxTip" aria-label="${t}"><span aria-hidden="true">+</span></button>`).join('')}<div class="wx-tip" id="wxTip" role="status" hidden></div></div>`);
  h.append(box);const tip=$1('.wx-tip',box),B=$$('.wx-dot',box);let on=-1;
  const shut=()=>{on=-1;tip.hidden=true;B.forEach(b=>b.setAttribute('aria-expanded','false'))};
  const open=i=>{const [g,t]=T[i],L=g.items.map(String);on=i;B.forEach((b,k)=>b.setAttribute('aria-expanded',String(k===i)));
   tip.innerHTML=`<b>${t}</b><span>${esc(L.slice(0,4).join(', '))}${L.length>4?' and more':''}</span>`;tip.hidden=false;
   const H=box.getBoundingClientRect(),d=B[i].getBoundingClientRect(),w=tip.offsetWidth,ht=tip.offsetHeight;
   tip.style.left=Math.max(12,Math.min(H.width-w-12,d.left-H.left+d.width/2-w/2))+'px';const up=d.top-H.top-ht-10;tip.style.top=(up>70?up:d.bottom-H.top+10)+'px'};
  B.forEach((b,i)=>{b.addEventListener("click",e=>{e.stopPropagation();on===i&&!(e.pointerType==="mouse")?shut():open(i)});b.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')open(i)})});
  box.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')shut()});
  document.addEventListener('click',e=>{if(!e.target.closest('.wx-tip'))shut()});document.addEventListener('keydown',e=>{if(e.key==='Escape')shut()});addEventListener('resize',shut)};

 /* ---- What Are We Baking: pick a card ---- */
 const cards=()=>{const tray=$1('.wh-mk .tray:not(.ls)');if(!tray)return;const K=$$('.k',tray),lead=+minDays>0;
  const panel=el('<div class="wx-pick" role="status" aria-live="polite" hidden></div>');tray.after(panel);
  const info=name=>{const m=menu.find(m=>m.name===name),c=cats.find(c=>c.name===name),g=plist.find(g=>x.sl(g.t)===x.sl(name)),
    ps=C.prices===true?(g?g.rows.map(r=>+r.p||0):m?(m.sizes||[]).map(z=>+z.p||0):[]).filter(Boolean):[];
   return{m,c,facts:[c?`${c.n.toLocaleString()} ${c.n===1?'Photo':'Photos'}`:'',ps.length?`Starts at ${money(Math.min(...ps))}${g&&g.u==='dozen'?' a Dozen':''}`:'',lead?`Earliest Date: ${day(minD)}`:''].filter(Boolean)}};
  const draw=()=>{K.forEach(k=>k.setAttribute('aria-pressed',String(!!st.cat&&$1('b',k).textContent===st.cat.n)));
   const k=st.cat&&K.find(k=>$1('b',k).textContent===st.cat.n);panel.hidden=!k;if(!k){panel.innerHTML='';return}
   const i=info(st.cat.n);panel.innerHTML=`<h3>${esc(st.cat.n)}</h3>${i.facts.length?`<ul>${i.facts.map(f=>`<li>${esc(f)}</li>`).join('')}</ul>`:''}<p class="go">${S.accepting?`<a class="btn" href="${esc(orderUrl())}">${WD('Request a Cake')}</a>`:''}<a class="wh-ln" href="${esc(k.getAttribute('href'))}">${i.c?'See These Photos':'See It on the Menu'}</a></p>`};
  K.forEach(k=>{k.setAttribute('role','button');const go=e=>{e.preventDefault();e.stopPropagation();const n=$1('b',k).textContent,m=menu.find(m=>m.name===n);st.cat=st.cat&&st.cat.n===n?null:{n,id:m&&m.id!=null?String(m.id):''};save();draw();links()};
   k.addEventListener('click',go);k.addEventListener('keydown',e=>{if(e.key===' ')go(e)})});
  draw()};

 /* ---- Fresh Off the Stand: the middle cake is on the pedestal, the rest turn around it ---- */
 const stand=()=>{const w=$1('.wh-gl .arw');if(!w)return;const A=$$('.ar',w),N=A.length;if(N<3)return;const all=$1('.all',w);
  w.className='wx-car';A.forEach(a=>a.classList.remove(...[...a.classList].filter(c=>/^a\d$/.test(c))));
  const ring=el('<div class="wx-ring"></div>');A.forEach(a=>ring.append(a));
  const bar=el('<div class="wx-bar"><button type="button" class="wx-nav" data-go="-1" aria-label="Previous cake">‹</button><p class="wx-name" aria-live="polite"></p><button type="button" class="wx-nav" data-go="1" aria-label="Next cake">›</button></div>');
  const view=el('<button type="button" class="wx-view">View Details</button>');
  w.prepend(ring,bar,view);if(all)w.append(all);
  let on=0;const draw=()=>{A.forEach((a,i)=>{let d=(i-on+N)%N;if(d>N/2)d-=N;a.dataset.pos=d;a.tabIndex=Math.abs(d)>1?-1:0});
   const a=A[on],t=a.dataset.ht||'';$1('.wx-name',bar).textContent=t||`${on+1} of ${N}`;view.dataset.hero=a.dataset.hero;view.dataset.ht=t;view.setAttribute('aria-label',`View details of ${t||'this photo'}`)};
  const turn=n=>{on=(on+n+N)%N;draw()};
  bar.addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(b)turn(+b.dataset.go)});
  let sx=null,sy=0,swiped=0;ring.addEventListener('touchstart',e=>{sx=e.touches.length===1?e.touches[0].clientX:null;sy=e.touches[0].clientY},{passive:true});
  ring.addEventListener('touchend',e=>{if(sx==null)return;const c=e.changedTouches[0],dx=c.clientX-sx;sx=null;if(Math.abs(dx)>40&&Math.abs(dx)>1.4*Math.abs(c.clientY-sy)){swiped=Date.now();turn(dx<0?1:-1)}},{passive:true});
  // A side cake turns to the middle; the middle one opens the site's own photo viewer (so the view is counted).
  ring.addEventListener('click',e=>{const a=e.target.closest('.ar');if(!a)return;const i=A.indexOf(a);if(i===on&&Date.now()-swiped>500)return;e.preventDefault();e.stopPropagation();if(Date.now()-swiped>500){on=i;draw()}});
  w.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){turn(e.key==='ArrowLeft'?-1:1);if(e.target.matches('.ar'))A[on].focus()}});
  draw()};

 /* ---- Pick Your Layers: a cake cut open ---- */
 const stack=()=>{if(!slots.length)return null;let at=0;
  const names=slots.map((k,i)=>k==='c'?['Top','Middle','Bottom'][i/(fillG?2:1)]+' Layer':(i===1?'Upper':'Lower')+' Filling');
  const box=el(`<div class="wx-stack"><div class="wx-cake" role="group" aria-label="Layers of the cake"><i class="wx-ice" aria-hidden="true"></i>${slots.map((k,i)=>`<button type="button" class="wx-l ${k}" data-i="${i}"></button>`).join('')}<i class="wx-board" aria-hidden="true"></i></div><div class="wx-ch"><div class="wx-cyc"><button type="button" class="wx-nav" data-cy="-1" aria-label="Previous flavor">‹</button><p aria-live="polite"><small></small><b></b></p><button type="button" class="wx-nav" data-cy="1" aria-label="Next flavor">›</button></div><p class="wx-desc"></p><div class="wx-chips" role="group" aria-label="Flavors for this layer"></div></div><div class="wx-sum" role="status" aria-live="polite"></div></div>`);
  const draw=()=>{const L=$$('.wx-l',box);L.forEach((b,i)=>{const n=st.layers[i],c=hue(n);b.style.backgroundColor=c;b.style.color=ink(c);b.textContent=n;b.setAttribute('aria-pressed',String(i===at));b.setAttribute('aria-label',`${names[i]}: ${n}`)});
   const k=slots[at],g=G(k),n=st.layers[at];$1('small',box).textContent=names[at];$1('.wx-cyc b',box).textContent=n;
   const d=String((x.fdesc||{})[n]||'').trim();$1('.wx-desc',box).textContent=d.length>120?d.slice(0,117).replace(/\s+\S*$/,'')+'…':d;
   $1('.wx-chips',box).innerHTML=g.items.map(String).map(f=>`<button type="button" data-f="${esc(f)}" aria-pressed="${f===n}"><i style="background:${hue(f)}" aria-hidden="true"></i><span>${esc(f)}${extra(g,f)?` <em>+${money(extra(g,f))}</em>`:''}</span></button>`).join('');
   const up=[...new Map(st.layers.map((n,i)=>[n,G(slots[i])]).filter(([n,g])=>extra(g,n))).entries()];
   const by=k=>[...new Set(st.layers.filter((n,i)=>slots[i]===k).reverse())];
   $1('.wx-sum',box).innerHTML=(st.made?`<h3>Your Cake</h3><p><b>Layers:</b> ${esc(by('c').join(', '))}</p>${fillG?`<p><b>Filling:</b> ${esc(by('f').join(', '))}</p>`:''}${up.map(([n,g])=>`<p class="up">${esc(n)}: +${money(extra(g,n))} Extra${per(g)}</p>`).join('')}`:'<h3>Tap a Layer to Make It Yours</h3>')
    +(S.accepting?`<a class="btn" href="${esc(orderUrl())}">${WD('Request a Cake')}</a>`:'')};
  const set=f=>{st.layers[at]=f;st.made=true;save();draw();links()};
  box.addEventListener('click',e=>{const c=s=>e.target.closest(s);let b;
   if(b=c('.wx-l')){at=+b.dataset.i;draw()}
   else if(b=c('[data-cy]')){const L=G(slots[at]).items.map(String);set(L[(L.indexOf(st.layers[at])+ +b.dataset.cy+L.length)%L.length])}
   else if(b=c('[data-f]')){const f=b.dataset.f;set(f);const again=$$('[data-f]',box).find(y=>y.dataset.f===f);if(again)again.focus({preventScroll:true})}});
  draw();return box};
 const layers=()=>{const sec=$1('.wh-fl');
  if(sec){const s=stack();if(!s)return;const cut=$1('.cut',sec),fi=$1('.fi',sec);if(fi)fi.remove();cut.replaceWith(s);sec.classList.add('wx-has')}
  else if(x.v==='flavors'){const s=stack(),wrap=$1('#app main .sec .wrap');if(s&&wrap)wrap.prepend(el('<div class="wx-fp"><h2>Pick Your Layers</h2></div>')),wrap.firstElementChild.append(s)}};

 /* ---- topic buttons under the story, filled only with what the artist wrote ---- */
 const know=C.know&&typeof C.know==='object'&&!(C.hide||[]).includes('guides')?C.know:{},care=(Array.isArray(know.care)?know.care:[]).filter(c=>c&&String(c.b||'').trim()).slice(0,8),al=know.al&&typeof know.al==='object'?know.al:{},alB=String(al.body||'').trim(),alH=(Array.isArray(al.has)?al.has:[]).map(String).filter(Boolean).slice(0,16);
 const topics=()=>{const box=$1('.wh-me .t')||(x.v==='about'&&$1('#app main .about'));if(!box)return;const T=[],hw=$1('.wh-hw');
  if(hw){const h=$1('h2',hw),sec=el('<div></div>');[...hw.children].filter(n=>n!==h&&!n.matches('.cr')).forEach(n=>sec.append(n));T.push([h?h.textContent:'How Ordering Works',sec])}
  if(care.length)T.push(['Good to Know',el(`<div>${care.map(c=>`<p>${c.n?`<b>${esc(c.n)}</b> `:''}${esc(c.b)}</p>`).join('')}</div>`)]);
  if(alB||alH.length)T.push(['Allergens',el(`<div>${alB?`<p>${esc(alB)}</p>`:''}${alH.length?`<p>${esc(alH.join(', '))}</p>`:''}</div>`)]);
  if(!T.length)return;if(hw)hw.remove();
  const h2=$1(':scope>h2',box),story=el('<div></div>');[...box.childNodes].filter(n=>n!==h2).forEach(n=>story.append(n));T.unshift(['My Story',story]);
  const bar=el(`<div class="wx-tabs" role="group" aria-label="About topics">${T.map(([t],i)=>`<button type="button" aria-pressed="${!i}">${esc(t)}</button>`).join('')}</div>`);box.append(bar);
  T.forEach(([,p],i)=>{p.className='wx-pg';p.hidden=!!i;box.append(p)});
  bar.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const i=[...bar.children].indexOf(b);[...bar.children].forEach((y,k)=>y.setAttribute('aria-pressed',String(k===i)));T.forEach(([,p],k)=>p.hidden=k!==i);dispatchEvent(new Event('resize'))})};

 /* ---- one review at a time ---- */
 const reviews=()=>{const q=$1('.wh-rv blockquote'),L=revs.filter(r=>r.body).slice(0,8);if(!q||L.length<2)return;
  let i=Math.max(0,L.findIndex(r=>q.textContent.includes(String(r.body).trim().slice(0,40))));
  const nav=el('<div class="wx-rvn"><button type="button" class="wx-nav" data-go="-1" aria-label="Previous review">‹</button><span aria-live="polite"></span><button type="button" class="wx-nav" data-go="1" aria-label="Next review">›</button></div>');q.after(nav);
  const draw=()=>{const r=L[i],t=String(r.body).trim(),s=t.length>240?t.slice(0,237).replace(/\s+\S*$/,'')+'…':t;q.className=s.length>120?'lg':'';$1('p',q).textContent=`“${s}”`;$1('footer',q).textContent=r.name||'';$1('span',nav).textContent=`${i+1} of ${L.length}`};
  nav.addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(b){i=(i+ +b.dataset.go+L.length)%L.length;draw()}});draw();
  if(!$1('.wh-rv .t>.wh-ln'))nav.after(el(`<a class="wh-ln" href="${esc(href({v:'reviews'}))}">Read All Reviews</a>`))};

 /* ---- questions open on a tap ---- */
 const questions=()=>{const dl=$1('.wh-rv dl');if(!dl)return;
  const box=el(`<div class="wx-faq">${faq.slice(0,3).map((f,i)=>`<div class="wx-q"><h3><button type="button" aria-expanded="false" aria-controls="wxA${i}">${esc(f.q)}</button></h3><div class="wx-a" id="wxA${i}" inert><div><p>${linkTx(String(f.a).trim()).replace(/\n+/g,'<br>')}</p></div></div></div>`).join('')}</div>`);
  dl.replaceWith(box);box.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const open=b.getAttribute('aria-expanded')!=='true',a=b.closest('.wx-q').lastElementChild;b.setAttribute('aria-expanded',String(open));a.inert=!open});
  const more=box.parentElement.querySelector(`a[href="${CSS.escape(href({v:'faq'}))}"]`);if(more&&faq.length<=3)more.remove()};

 /* ---- Check My Date answers right here ---- */
 const dates=()=>{const f=$1('#whD');if(!f||!S.accepting)return;const inp=$1('input',f),out=f.nextElementSibling;f.noValidate=true;inp.min=todayS;if(st.date)inp.value=st.date;
  const card=d=>{const s=d<todayS?'past':dayState(d),lead=+minDays>0?`${minDays} ${+minDays===1?'day':'days'}`:'';
   const [t,p]=s==='past'?['That Day Has Passed','Pick another day.']:s==='soon'?['Sooner Than the Usual Notice',`${lead?`Requests need ${lead} of notice. `:''}The first date you can pick is ${day(minD)}.`]:s==='closed'?['That Day Is Closed','Pick another day.']:s==='full'?['That Day Is Booked',waitlist?'You can still join the waitlist, or pick another day.':'Pick another day.']:['That Date Can Be Requested',`${day(d)}${lead?` meets the ${minDays}-day notice.`:' is open for requests.'}`];
   st.date=s==='open'||s==='full'?d:'';save();
   const go=s==='open'||s==='full'&&waitlist?`<a class="btn" href="${esc(showForm?href({v:'order',date:d}):x.reqUrl+'&date='+d)}">Continue to ${WD('Request a Cake')}</a>`:s==='soon'&&showContact?`<a class="btn" href="${esc(href({v:'info'}))}">Ask About a Rush Order</a>`:'';
   out.innerHTML=`<span class="wx-st ${s}"><b>${t}</b><span>${esc(p)}</span>${go}</span>`;links()};
  document.addEventListener('submit',e=>{if(e.target!==f)return;e.preventDefault();e.stopPropagation();if(inp.value)card(inp.value);else{out.innerHTML='<span class="wx-st"><b>Pick a Date First</b></span>';inp.focus()}},true);
  inp.addEventListener('input',()=>{out.textContent='';st.date='';save();links()})};

 const run=()=>{document.documentElement.classList.add('whx');
  dots();cards();stand();layers();topics();reviews();questions();dates();
  // Every way to the order form carries what was picked, also links drawn later (the photo viewer, the menu).
  const fresh=e=>{const a=e.target.closest&&e.target.closest('a[href]');if(a)link(a)};['click','auxclick','contextmenu','pointerdown','focusin'].forEach(t=>document.addEventListener(t,fresh,true));
  links();setTimeout(links,0)};
 return{run}};
