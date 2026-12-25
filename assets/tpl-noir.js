/* Noir Bakehouse, the parts you can touch (card f24c56ce): a production spec under each wide frame, a darkroom grid filtered by kind, a tasting menu
   with a fillings panel, a review reel, ordering steps as tabs, a guest list that stacks tiers and a date beside Save Your Date. site.html draws the
   page as before, then this recuts it, using only the artist's own words and data plus plain labels. Without this file the earlier pages show. */
window.DCBNoir=function(x){
 const {esc,href,WD,MK,flav,FP,fdesc,revs,serv,money,S,minD,minDays,full,slug,DRAFT,v,photos,facts,showForm,kindOf}=x,MAX=240;
 const $1=(s,r)=>(r||document).querySelector(s),$$=(s,r)=>[...(r||document).querySelectorAll(s)];
 const el=h=>{const d=document.createElement('div');d.innerHTML=h.trim();return d.firstElementChild};
 const all=photos.filter(p=>!p.blur),pathOf=p=>p.path||p.thumb;
 const img=(p,a)=>`<img data-cover="${esc(pathOf(p))}" alt="${esc(a||'')}" decoding="async" style="visibility:hidden">`;
 const shot=(p,cls)=>{const t=p.title||'';return `<button type="button" class="${cls||''}" data-hero="${esc(pathOf(p))}" data-ht="${esc(t)}" data-hc="${esc(kindOf(p))}" aria-label="View ${esc(t||WD('cake'))} larger">${img(p,t||WD('Cake'))}</button>`};

 /* ---- the artist's flavor lists ---- */
 const NOT=/fill|frost|icing|cream|ganache|glaze|cover|cupcake|cookie|pops?\b|macaron|donut|brownie|treat|drip|topping/i;
 const cakeG=MK?null:flav.find(g=>g.items.length&&/^(cakes?)?[\s:·-]*flavou?rs?$|^cakes?$/i.test(String(g.t).trim())&&!NOT.test(g.t))||flav.find(g=>g.items.length&&/cake|flavou?r|sponge/i.test(g.t)&&!NOT.test(g.t));
 const fillG=cakeG&&flav.find(g=>g!==cakeG&&g.items.length&&/fill/i.test(g.t));
 const FL=cakeG?cakeG.items.map(String):[],FI=fillG?fillG.items.map(String):[];
 const extra=(g,n)=>{const p=FP&&g&&g.p&&typeof g.p==='object'?+g.p[n]||0:0;return p>0?`+${money(p)} Extra${g.u==='tier'?' per Tier':g.u==='dozen'?' per Dozen':''}`:''};

 /* ---- what has been picked, kept for this visit ---- */
 const key='dcb-nbx-'+slug,R=(()=>{try{return JSON.parse((!DRAFT&&sessionStorage.getItem(key))||'{}')||{}}catch{return{}}})();
 const st={flavor:FL.includes(R.flavor)?R.flavor:'',fill:FI.includes(R.fill)?R.fill:'',like:all.some(p=>pathOf(p)===R.like)?R.like:'',date:/^20\d\d-\d\d-\d\d$/.test(R.date)&&R.date>=minD?R.date:'',guests:/^[1-9]\d{0,3}$/.test(R.guests)?R.guests:''};
 const save=()=>{if(!DRAFT)try{sessionStorage.setItem(key,JSON.stringify(st))}catch{}};
 const liked=()=>all.find(p=>pathOf(p)===st.like),likeName=p=>Array.from(String(p.title||WD('this cake'))).slice(0,80).join('');

 /* ---- order links: rebuilt from the link as the site wrote it, so a changed pick never lingers ---- */
 const note=()=>{const p=[];if(st.flavor)p.push(`Flavor: ${st.flavor}.`);if(st.fill)p.push(`Filling: ${st.fill}.`);
  if(!p.length)return'';p.unshift(WD("I'd like a cake."));const out=p.join(' ');return out.length>MAX?out.slice(0,MAX+1).replace(/\s+\S*$/,'').slice(0,MAX):out};
 const ORDER=/[?&]v=order\b|\/request\.html\?/;
 const link=a=>{const now=a.getAttribute('href');if(a.dataset.nxSet!==now){a.dataset.nxRaw=now;a.dataset.nxOwn=a.dataset.like?'1':''}const raw=a.dataset.nxRaw;if(!ORDER.test(raw))return;
  const u=new URL(raw,location.href),had=u.href,add=(k,val)=>{if(val&&!u.searchParams.has(k))u.searchParams.set(k,val)};add('date',st.date);add('guests',st.guests);add('slice',note());
  const p=liked(),own=u.searchParams.has('like')||a.id==='lbO';
  if(p&&!own){add('like',likeName(p));if(showForm)add('pic',pathOf(p))}
  if(!a.dataset.nxOwn&&a.id!=='lbO'){if(p&&!own&&!showForm)a.dataset.like=pathOf(p);else delete a.dataset.like}
  const next=u.href===had?raw:u.href;a.setAttribute('href',next);a.dataset.nxSet=next};

 const day=d=>new Date(d+'T12:00').toLocaleDateString(undefined,{month:'short',day:'numeric'});
 const draws=[];
 const sync=()=>{save();
  const p=liked(),P=[['like',p&&'Like '+likeName(p)],['flavor',st.flavor],['fill',st.fill&&st.fill+(/fill/i.test(st.fill)?'':' Filling')],['date',st.date&&day(st.date)],['guests',st.guests&&(st.guests==='100'?'100+':st.guests)+' Guests']].filter(q=>q[1]);
  $$('.nx-picks').forEach(b=>{b.innerHTML=P.map(([k,t])=>`<button type="button" data-nxdrop="${k}" aria-label="Remove ${esc(t)}"><span>${esc(t)}</span><i aria-hidden="true">✕</i></button>`).join('')});
  draws.forEach(d=>d());$$('a[href]').forEach(link)};

 /* ---- the wide frames: a production spec under each ---- */
 const reel=()=>{$$('.nb-fr').forEach((f,i)=>{const b=$1('.ph button[data-hero]',f),p=b&&all.find(q=>pathOf(q)===b.dataset.hero);if(!p)return;
  const t=p.title||WD('Cake'),cat=kindOf(p),note=String(p.note||'').trim(),id='nxSpec'+i;
  const tog=el(`<button type="button" class="nx-tog" aria-expanded="false" aria-controls="${id}">Production Spec <i aria-hidden="true">+</i></button>`);
  const spec=el(`<div class="nx-spec" id="${id}" hidden>${cat||note?`<dl>${cat?`<div><dt>Category</dt><dd>${esc(cat)}</dd></div>`:''}${note?`<div><dt>Finishing Notes</dt><dd>${esc(note)}</dd></div>`:''}</dl>`:''}<div class="nx-acts">${S.accepting?`<a class="btn" data-like="${esc(pathOf(p))}" href="${esc(x.likeHref(p.title,pathOf(p)))}">${WD('Request a Cake')} Like This</a><button type="button" class="nx-ref" aria-pressed="false">Pin as Reference</button>`:''}<button type="button" class="nx-big">View Larger</button></div></div>`);
  f.append(tog,spec);
  const set=on=>{spec.hidden=!on;tog.setAttribute('aria-expanded',String(on));$1('i',tog).textContent=on?'−':'+';f.classList.toggle('open',on);b.setAttribute('aria-label',on?`View ${t} larger`:`Production spec for ${t}`)};
  set(false);
  // The first tap on a frame brings up its spec; the next one opens the photo viewer.
  f.addEventListener('click',e=>{if(e.target.closest('.ph button')&&spec.hidden){e.preventDefault();e.stopPropagation();set(true)}},true);
  tog.addEventListener('click',()=>set(spec.hidden));
  $1('.nx-big',spec).addEventListener('click',e=>{e.stopPropagation();set(true);b.click()});
  const ref=$1('.nx-ref',spec);if(ref){ref.addEventListener('click',()=>{st.like=st.like===pathOf(p)?'':pathOf(p);sync()});
   draws.push(()=>{const on=st.like===pathOf(p);ref.setAttribute('aria-pressed',String(on));ref.textContent=on?'Pinned as Reference':'Pin as Reference'})}})};

 /* ---- the darkroom: one large print, four squares, and the kinds under the large one ---- */
 const dark=()=>{const sec=$1('.nb-gal'),old=sec&&$1('.nb-sheet',sec);if(!old)return;
  const used=new Set($$('.nb-hero [data-cover],.nb-fr [data-cover]').map(i=>i.dataset.cover)),rest=all.filter(p=>!used.has(pathOf(p)));if(rest.length<2)return;
  const N={};rest.forEach(p=>{const k=kindOf(p);if(k)N[k]=(N[k]||0)+1});
  const cats=Object.keys(N).sort((a,b)=>N[b]-N[a]).slice(0,4),view=c=>rest.filter(p=>!c||kindOf(p)===c).slice(0,5);
  const list=[...new Set([view(''),...cats.map(view)].flat())];
  const box=el(`<div class="nx-dark"><div class="nx-l"><div class="nx-big1">${list.map(p=>shot(p)).join('')}</div>${cats.length>1?`<div class="nx-kinds" role="group" aria-label="Filter Photos">${['',...cats].map(c=>`<button type="button" data-cat="${esc(c)}">${esc(c||'All Cakes')}</button>`).join('')}</div>`:''}</div><div class="nx-four">${list.map(p=>shot(p)).join('')}</div></div>`);
  old.replaceWith(box);const big=$$('.nx-big1 button',box),tiles=$$('.nx-four button',box);
  const show=(c,anim)=>{const L=view(c);[...big,...tiles].forEach((b,k)=>{const i=k%list.length,at=L.indexOf(list[i]),n=k<big.length?(at===0?0:-1):at-1;b.hidden=n<0;b.style.order=n;b.classList.remove('dev');if(anim&&n>=0){void b.offsetWidth;b.classList.add('dev')}});
   $$('.nx-kinds button',box).forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.cat===c)))};
  box.addEventListener('click',e=>{const b=e.target.closest('[data-cat]');if(b)show(b.dataset.cat,true)});show('');
  const ul=$1('.nb-all ul',sec);if(ul&&cats.length>1)ul.replaceWith(el('<span></span>'))};

 /* ---- flavors: a tasting menu with the fillings beside it ---- */
 const taste=()=>{if(!FL.length)return;let sec=$1('.nb-cred');const page=v==='flavors';
  if(!sec&&page){const head=$1('#app .pagehead');if(!head)return;sec=el('<section class="nb-cred"><h2>Tasting Menu</h2></section>');head.after(sec)}
  if(!sec)return;const more=$1('.nb-ln',sec),L=page?FL:FL.slice(0,8);
  sec.classList.add('nx-taste');sec.innerHTML=`<h2>${page?'Tasting Menu':'Flavors'}</h2><div class="nx-menu"><ul>${L.map(n=>`<li><button type="button" data-fl="${esc(n)}"><b>${esc(n)}</b>${extra(cakeG,n)?`<em>${esc(extra(cakeG,n))}</em>`:''}</button></li>`).join('')}</ul><div class="nx-panel" aria-live="polite"></div></div>`;
  if(more)sec.append(more);
  const menu=$1('.nx-menu',sec),card=$1('.nx-panel',sec),mq=matchMedia('(max-width:860px)');
  let on=L.includes(st.flavor)?st.flavor:L[0],fill=st.fill;
  const draw=()=>{const pin=st.flavor===on,d=String(fdesc[on]||''),ex=extra(cakeG,on);
   $$('[data-fl]',menu).forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.fl===on)));
   card.innerHTML=`<h3>${esc(on)}</h3>${d?`<p>${esc(d)}</p>`:''}${ex?`<em>${esc(ex)}</em>`:''}${FI.length?`<h4>Fillings and Pairing</h4><div class="nx-fills" role="group" aria-label="Choose a Filling">${FI.map(n=>`<button type="button" data-fi="${esc(n)}" aria-pressed="${n===fill}"><span>${esc(n)}</span>${extra(fillG,n)?`<em>${esc(extra(fillG,n))}</em>`:''}</button>`).join('')}</div>`:''}${S.accepting?`<button type="button" class="nx-pin" aria-pressed="${pin}">${pin?'Pinned to Your Request':'Pin to Your Request'}</button>`:''}`;
   const li=$1('[data-fl][aria-pressed=true]',menu);if(mq.matches&&li)li.parentElement.append(card);else menu.append(card)};
  const choose=b=>{if(on===b.dataset.fl)return;on=b.dataset.fl;draw()};
  menu.addEventListener('click',e=>{const f=e.target.closest('[data-fl]'),i=e.target.closest('[data-fi]');
   if(f){const y=f.getBoundingClientRect().top;choose(f);if(mq.matches)scrollBy({top:f.getBoundingClientRect().top-y,behavior:'instant'});return}
   if(i){const n=i.dataset.fi;fill=fill===n?'':n;if(S.accepting){st.flavor=on;st.fill=fill;sync()}else draw();const k=$$('[data-fi]',card).find(q=>q.dataset.fi===n);if(k)k.focus({preventScroll:true});return}
   if(e.target.closest('.nx-pin')){if(st.flavor===on){st.flavor='';st.fill='';fill=''}else{st.flavor=on;st.fill=fill}sync();$1('.nx-pin',card).focus({preventScroll:true})}});
  if(matchMedia('(hover:hover) and (min-width:861px)').matches)$$('[data-fl]',menu).forEach(b=>b.addEventListener('mouseenter',()=>choose(b)));
  mq.addEventListener('change',draw);draws.push(draw)};

 /* ---- kind words: one quote on screen, with a counter ---- */
 const reviews=()=>{const sec=$1('.nb-qu');const L=revs.filter(r=>r.body).slice(0,12);if(!L.length)return;
  if(!sec)return;const more=$1('.nb-ln',sec),two=n=>String(n).padStart(2,'0'),cut=t=>{t=String(t).trim();return t.length>240?t.slice(0,241).replace(/\s+\S*$/,'')+'…':t};let i=0;
  sec.innerHTML=`<h2 class="mz-sr">Kind Words</h2><blockquote></blockquote><p></p>${L.length>1?'<div class="nx-nav"><button type="button" data-go="-1" aria-label="Previous Review">← Prev</button><span role="status"></span><button type="button" data-go="1" aria-label="Next Review">Next →</button></div>':''}`;
  if(more)sec.append(more);const q=$1('blockquote',sec),by=$1('p',sec);
  const draw=()=>{const r=L[i],t=cut(r.body);q.className=t.length>100?'lg':'';q.textContent=`“${t}”`;by.textContent=[r.name,r.cake].filter(Boolean).join(' · ');const c=$1('[role=status]',sec);if(c)c.textContent=`${two(i+1)} / ${two(L.length)}`};
  sec.addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(!b)return;i=(i+ +b.dataset.go+L.length)%L.length;draw();q.classList.remove('cut');void q.offsetWidth;q.classList.add('cut')});draw()};

 /* ---- how to order: the steps are tabs, the note under them is the artist's own ---- */
 const steps=()=>{$$('.nb-ord').forEach((sec,si)=>{const ol=$1('ol',sec),li=$$('li',ol);if(li.length<2)return;
  const notes=li.map((l,i)=>{const own=(($1('span',l)||{}).textContent||'').trim();
   const tip=i===0?[minDays?`Orders need at least ${minDays} ${minDays===1?'day’s':'days’'} notice.`:'',facts.photos?'You can add photos of ideas you like to the order form.':'']
    :i===li.length-1?[...facts.pay,facts.handoff?'Choose pickup or delivery on the order form.':'']
    :i!==1?[]:[facts.budget?'The order form asks about your budget.':'',facts.orders?'Your quotes and invoices can be opened later under My Orders.':''];
   return[own,...tip].filter(Boolean)});
  if(!notes.some(n=>n.length))return;
  const tabs=el(`<div class="nx-tabs k${li.length}" role="tablist" aria-label="Ordering Steps">${li.map((l,i)=>`<button type="button" role="tab" id="nxT${si}-${i}" aria-controls="nxP${si}"><small aria-hidden="true">${String(i+1).padStart(2,'0')}</small>${esc((($1('b',l)||{}).textContent)||'Step '+(i+1))}</button>`).join('')}</div>`);
  const pan=el(`<div class="nx-note" role="tabpanel" id="nxP${si}" tabindex="0"></div>`);ol.replaceWith(tabs);tabs.after(pan);const B=$$('button',tabs);
  const go=i=>{B.forEach((b,k)=>{b.setAttribute('aria-selected',String(k===i));b.tabIndex=k===i?0:-1});pan.setAttribute('aria-labelledby',B[i].id);pan.innerHTML=notes[i].map(t=>`<p>${esc(t)}</p>`).join('');pan.hidden=!notes[i].length};
  tabs.addEventListener('click',e=>{const b=e.target.closest('button');if(b)go(B.indexOf(b))});
  tabs.addEventListener('keydown',e=>{const d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(!d)return;const i=(B.indexOf(document.activeElement)+d+B.length)%B.length;e.preventDefault();go(i);B[i].focus()});go(0)})};

 /* ---- the guest list: the smallest of the artist's own sizes that feeds that many, drawn as a stack ---- */
 const guests=()=>{if(!serv.length)return;const L=serv.slice().sort((a,b)=>a.s-b.s);
  const card=$1('.plancard[href*="v=servings"]');let at=card;
  if(!at&&v==='servings'){const head=$1('#app .pagehead');if(!head)return;at=el('<section class="nx-gsec"></section>');head.after(at);const in1=el('<div></div>');at.append(in1);at=in1}
  if(!at)return;
  const box=el(`<div class="nx-guest"><h3>${card?'How Much Cake Do I Need?':'Quick Pick'}</h3><div class="nx-nums" role="group" aria-label="Number of Guests">${[20,40,75,100].map(n=>`<button type="button" data-n="${n}" aria-pressed="false">${n===100?'100+':n}<span>Guests</span></button>`).join('')}</div><div class="nx-fit" role="status" hidden></div>${card?`<a class="nb-ln" href="${esc(card.getAttribute('href'))}">See All Sizes</a>`:''}</div>`);
  at.replaceWith(box);const out=$1('.nx-fit',box);
  const draw=()=>{const n=+st.guests;$$('[data-n]',box).forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.n===st.guests)));out.hidden=!n;if(!n)return;
   const hit=L.find(s=>+s.s>=n),f=hit||L[L.length-1],w=(String(f.n).match(/\d+(?=\s*["”″])/g)||[]).map(Number),mx=Math.max(...w,1);
   out.innerHTML=`${w.length?`<div class="nx-stack" aria-hidden="true">${w.map(d=>`<i style="width:${Math.round(d/Math.max(mx,10)*100)}%"></i>`).join('')}</div>`:''}<div><b>${esc(f.n)}</b><p>Serves ${+f.s}</p>${hit?'':`<p>${n===100?'100 or more':n} guests is more than the largest listed size. Add your count and ask.</p>`}</div>`};
  box.addEventListener('click',e=>{const b=e.target.closest('[data-n]');if(!b)return;st.guests=st.guests===b.dataset.n?'':b.dataset.n;sync()});draws.push(draw)};

 /* ---- the finale: the date sits beside the headline ---- */
 const finale=()=>{const box=$1('.nb-end .in'),btn=box&&$1('.btn',box);if(!btn){if(S.accepting)$$('.ctaband .btn').forEach(b=>b.before(el('<div class="nx-picks" role="group" aria-label="Your Picks"></div>')));return}
  const d=el(`<div class="nx-date"><label for="nxDate">Event Date</label><input type="date" id="nxDate" min="${minD}"><p role="status" hidden></p></div>`);btn.before(d);
  box.append(el('<div class="nx-picks" role="group" aria-label="Your Picks"></div>'));
  const i=$1('input',d),p=$1('p',d);
  const check=()=>{const q=i.value,ok=/^20\d\d-\d\d-\d\d$/.test(q)&&q>=minD;st.date=ok?q:'';
   const msg=ok&&full.has(q)?'That day is booked. You can still join the waitlist, or pick another day.':q&&/^20/.test(q)&&q<minD?`The first day you can ask for is ${day(minD)}.`:'';p.textContent=msg;p.hidden=!msg;sync()};
  i.addEventListener('change',check);draws.push(()=>{if(st.date&&i.value!==st.date)i.value=st.date;if(!st.date&&i.value>=minD)i.value=''})};

 return{run(){document.documentElement.classList.add('nbx');
  reel();dark();taste();reviews();steps();guests();finale();
  document.addEventListener('click',e=>{const d=e.target.closest('[data-nxdrop]');if(!d)return;const k=d.dataset.nxdrop;st[k]='';if(k==='flavor')st.fill='';if(k==='date'){const i=$1('#nxDate');if(i)i.value=''}sync()});
  // The photo viewer and the menu write their own links when they open, so each link is checked again as it is used.
  ['click','auxclick','contextmenu'].forEach(t=>document.addEventListener(t,e=>{const a=e.target.closest('a[href]');if(a)link(a)},true));
  sync()}}};
