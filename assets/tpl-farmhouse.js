/* Farmhouse, the parts you can touch (card a58adbb7): occasion pills on the blue card, a filtered kitchen grid, flavors you can pick and pin,
   a What's Included card, ordering steps that open, a review switcher and a guest count beside the date. site.html draws the page as before, then this
   dresses it, using only the artist's own words and data plus plain labels. Without this file the earlier Farmhouse pages show. CSS: tpl-farmhouse.css. */
window.DCBFarm=function(x){
 const {esc,href,WD,MK,C,flav,FP,fdesc,revs,serv,S,minD,minDays,slug,DRAFT,v,photos,money,facts}=x,MAX=240;
 const $1=(s,r)=>(r||document).querySelector(s),$$=(s,r)=>[...(r||document).querySelectorAll(s)];
 const el=h=>{const d=document.createElement('div');d.innerHTML=h.trim();return d.firstElementChild};

 /* ---- the artist's flavor lists ---- */
 const NOT=/fill|frost|icing|cream|ganache|glaze|cover|cupcake|cookie|pops?\b|macaron|donut|brownie|treat|drip|topping/i;
 const cakeG=MK?null:flav.find(g=>g.items.length&&/^(cakes?)?[\s:·-]*flavou?rs?$|^cakes?$/i.test(String(g.t).trim())&&!NOT.test(g.t))||flav.find(g=>g.items.length&&/cake|flavou?r|sponge/i.test(g.t)&&!NOT.test(g.t));
 const fillG=cakeG&&flav.find(g=>g!==cakeG&&g.items.length&&/fill/i.test(g.t));
 const FL=cakeG?cakeG.items.map(String):[],FI=fillG?fillG.items.map(String):[];
 const extra=(g,n)=>{const p=FP&&g&&g.p&&typeof g.p==='object'?+g.p[n]||0:0;return p>0?`+${money(p)} Extra${g.u==='tier'?' per Tier':g.u==='dozen'?' per Dozen':''}`:''};
 const OCC={birthday:['Birthday','a birthday'],wedding:['Wedding','a wedding'],because:['Just Because','just because']};

 /* ---- what has been picked (kept for this visit, and only what the artist still offers) ---- */
 const key='dcb-fhx-'+slug,R=(()=>{try{return JSON.parse((!DRAFT&&sessionStorage.getItem(key))||'{}')||{}}catch{return{}}})();
 const st={occ:OCC[R.occ]?R.occ:'',flavor:FL.includes(R.flavor)?R.flavor:'',fill:FI.includes(R.fill)?R.fill:'',like:'',date:/^20\d\d-\d\d-\d\d$/.test(R.date)&&R.date>=minD?R.date:'',guests:/^[1-9]\d{0,3}$/.test(R.guests)?R.guests:''};
 const save=()=>{if(!DRAFT)try{sessionStorage.setItem(key,JSON.stringify(st))}catch{}};

 /* ---- order links: built fresh from the link as the site wrote it, so a changed pick never lingers ---- */
 const note=()=>{const p=[];
  if(st.occ)p.push(`It's for ${OCC[st.occ][1]}.`);
  if(st.flavor)p.push(`Flavor: ${st.flavor}.`);
  if(st.fill)p.push(`Filling: ${st.fill}.`);
  if(!p.length)return'';p.unshift(WD("I'd like a cake."));
  const out=p.join(' ');return out.length>MAX?out.slice(0,MAX+1).replace(/\s+\S*$/,'').slice(0,MAX):out};
 const ORDER=/[?&]v=order\b|\/request\.html\?/;
 const link=a=>{const now=a.getAttribute('href');if(a.dataset.fxSet!==now)a.dataset.fxRaw=now;const raw=a.dataset.fxRaw;if(!ORDER.test(raw))return;
  const u=new URL(raw,location.href),had=u.href,add=(k,val)=>{if(val&&!u.searchParams.has(k))u.searchParams.set(k,val)};add('date',st.date);add('guests',st.guests);add('occasion',st.occ);add('slice',note());
  const next=u.href===had?raw:u.href;a.setAttribute('href',next);a.dataset.fxSet=next};

 /* ---- the guest count: the smallest of the artist's own sizes that feeds that many ---- */
 const fit=n=>{const L=serv.slice().sort((a,b)=>a.s-b.s),f=L.find(s=>+s.s>=n);if(!L.length||!n)return'';
  return f?`A good fit for ${n}: ${f.n} (serves ${+f.s})`:`${n} is more than the largest listed size, ${L[L.length-1].n} (serves ${+L[L.length-1].s}). Add your count and ask.`};

 const day=d=>new Date(d+'T12:00').toLocaleDateString(undefined,{month:'short',day:'numeric'});
 const sync=()=>{save();
  const P=[['occ',st.occ&&OCC[st.occ][0]],['flavor',st.flavor],['fill',st.fill&&st.fill+(/fill/i.test(st.fill)?'':' Filling')],['date',st.date&&day(st.date)],['guests',st.guests&&st.guests+(st.guests==='1'?' Guest':' Guests')]].filter(p=>p[1]);
  $$('.fx-pills').forEach(b=>{b.innerHTML=P.map(([k,t])=>`<button type="button" data-fxdrop="${k}" aria-label="Remove ${esc(t)}"><span>${esc(t)}</span><i aria-hidden="true">✕</i></button>`).join('')});
  $$('[data-occ]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.occ===st.occ)));
  const say=$1('.fh-top .pan p');if(say&&say.dataset.own!=null)say.textContent=st.occ?`Your request will say it’s for ${OCC[st.occ][1]}.`:say.dataset.own;
  if(say&&say.dataset.own==='')say.hidden=!st.occ;
  const f=$1('#fhD');if(f){f.dataset.slice=note();f.dataset.fxoc=st.occ;const d=$1('#fhDate'),g=$1('#fhGuests');if(st.date&&d.value!==st.date)d.value=st.date;if(!st.date&&d.value>=minD)d.value='';if(g&&g.value!==st.guests)g.value=st.guests;
   const s=$1('.fx-fit',f);if(s){const t=fit(+st.guests);s.textContent=t;s.hidden=!t}}
  draws.forEach(d=>d());
  $$('a[href]').forEach(link)};
 const draws=[];

 /* ---- the blue card: what's the occasion ---- */
 const hero=()=>{const pan=$1('.fh-top .pan');if(!pan||!S.accepting)return;const b=$1('.btn',pan);if(!b)return;
  let say=$1('p',pan);if(!say){say=el('<p hidden></p>');b.before(say)}say.dataset.own=say.textContent;say.setAttribute('aria-live','polite');
  b.before(el(`<div class="fx-occ" role="group" aria-label="Choose an Occasion">${Object.entries(OCC).map(([k,o])=>`<button type="button" data-occ="${k}" aria-pressed="false">${o[0]}</button>`).join('')}</div>`))};

 /* ---- lately in the kitchen: the same staggered grid, with a filter by kind ---- */
 const grid=()=>{const sec=$1('.fh-gal'),gr=sec&&$1('.fh-gr',sec);if(!gr)return;
  const hp=(($1('.fh-hero [data-cover]:not(.herologo)')||{}).dataset||{}).cover||'';
  const all=photos.filter(p=>!p.blur&&p.path!==hp&&!/\b(slice|sliced|inside)\b/i.test(p.title||''));
  const kind=p=>String(p.cat||p.event||''),N={};all.forEach(p=>{if(kind(p))N[kind(p)]=(N[kind(p)]||0)+1});
  const cats=Object.keys(N).sort((a,b)=>N[b]-N[a]).slice(0,4);
  const view=c=>(c?all.filter(p=>kind(p)===c):all).slice(0,4);
  const list=[...new Set([view(''),...cats.map(view)].flat())];
  const figs=new Map(list.map(p=>{const t=p.title||'',c=kind(p);return[p,el(`<figure><div class="ph"><button type="button" data-hero="${esc(p.path||p.thumb)}" data-ht="${esc(t)}" data-hc="${esc(c)}" aria-label="View ${esc(t||WD('cake'))} larger"><img data-cover="${esc(p.path||p.thumb)}" alt="${esc(t||WD('Cake'))}" decoding="async" style="visibility:hidden"></button></div>${t||c?`<figcaption><b>${esc(t)}</b><span>${esc(c)}</span></figcaption>`:''}</figure>`)]}));
  gr.textContent='';figs.forEach(f=>gr.append(f));
  const show=c=>{const L=view(c);figs.forEach((f,p)=>{const i=L.indexOf(p);f.hidden=i<0;f.className=i<0?'':'f'+i;f.style.order=i});gr.className='fh-gr n'+L.length;
   $$('.fx-tabs button',sec).forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.cat===c)))};
  if(cats.length>1){const bar=el(`<div class="fx-tabs" role="group" aria-label="Filter Photos">${['',...cats].map(c=>`<button type="button" data-cat="${esc(c)}">${esc(c||'All')}</button>`).join('')}</div>`);
   gr.before(bar);bar.addEventListener('click',e=>{const b=e.target.closest('button');if(b)show(b.dataset.cat)})}
  show('')};

 /* ---- what's baking: tap a flavor to read about it, pin it to the request ---- */
 const bake=()=>{if(!FL.length)return;let sec=$1('.fh-fl');
  if(!sec&&v==='flavors'){const head=$1('#app .pagehead');if(!head)return;const p=photos.find(p=>!p.blur&&/\b(slice|sliced|inside)\b/i.test(p.title||''));
   sec=el(`<section class="fh-fl${p?'':' solo'}"><div class="pap">${p?`<div class="ph"><img data-cover="${esc(p.path||p.thumb)}" alt="${esc(p.title||'')}" style="visibility:hidden"></div>`:''}<div class="t"><h2>What’s Baking</h2><ul></ul></div></div></section>`);head.after(sec)}
  if(!sec)return;const ul=$1('ul',sec),pap=$1('.pap',sec),t=$1('.t',sec),ph=$1('.ph',pap),L=v==='flavors'?FL:FL.slice(0,8);
  $1('h2',t).textContent='What’s Baking';
  ul.innerHTML=L.map(n=>`<li><button type="button" data-fl="${esc(n)}"><b>${esc(n)}</b>${extra(cakeG,n)?`<em>${esc(extra(cakeG,n))}</em>`:''}</button></li>`).join('');
  const left=el('<div class="fx-left"></div>'),card=el('<div class="fx-note" aria-live="polite"></div>');pap.prepend(left);if(ph)left.append(ph);left.append(card);
  let on=L.includes(st.flavor)?st.flavor:L[0],fill=st.fill;
  const mq=matchMedia('(max-width:860px)');
  const draw=()=>{const pin=st.flavor===on,d=fdesc[on]||'',ex=[extra(cakeG,on),fill&&extra(fillG,fill)&&`${fill}: ${extra(fillG,fill)}`].filter(Boolean);
   $$('[data-fl]',ul).forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.fl===on)));
   card.innerHTML=`<small>${FI.length?'Flavor and Filling':'Flavor Note'}</small><b>${esc(on)}</b>${d?`<p>${esc(d)}</p>`:''}${ex.map(e=>`<em>${esc(e)}</em>`).join('')}${FI.length?`<label>Filling<select><option value="">No Filling Picked</option>${FI.map(n=>`<option value="${esc(n)}"${n===fill?' selected':''}>${esc(n)}${extra(fillG,n)?` (${esc(extra(fillG,n))})`:''}</option>`).join('')}</select></label>`:''}${S.accepting?`<button type="button" class="fx-pin" aria-pressed="${pin}">${pin?'Pinned to Your Request':'Pin to Your Request'}</button>`:''}`;
   const li=$1(`[data-fl][aria-pressed=true]`,ul);if(mq.matches&&li)li.parentElement.append(card);else left.append(card)};
  ul.addEventListener('click',e=>{const b=e.target.closest('[data-fl]');if(!b)return;const y=b.getBoundingClientRect().top;on=b.dataset.fl;draw();if(mq.matches)scrollBy({top:b.getBoundingClientRect().top-y,behavior:'instant'})});
  card.addEventListener('change',e=>{if(e.target.tagName!=='SELECT')return;fill=e.target.value;st.flavor=on;st.fill=fill;sync();const s=$1('select',card);if(s)s.focus({preventScroll:true})});
  card.addEventListener('click',e=>{if(!e.target.closest('.fx-pin'))return;if(st.flavor===on){st.flavor='';st.fill=''}else{st.flavor=on;st.fill=fill}sync();$1('.fx-pin',card).focus({preventScroll:true})});
  mq.addEventListener('change',draw);draws.push(()=>{if(!st.flavor&&!st.fill)fill=fill&&FI.includes(fill)?fill:'';draw()});
  if(S.accepting&&v!=='flavors')$1('.fh-ln',t).before(el('<div class="fx-pills" role="group" aria-label="Your Picks"></div>'))};

 /* ---- what's included: pickup, delivery, care and allergens, only what the artist has written ---- */
 const box=()=>{const sec=$1('.fh-me'),ph=sec&&$1('.ph',sec);if(!ph)return;const K=C.know&&typeof C.know==='object'?C.know:{},D=K.del||{},rows=[],s=t=>String(t||'').trim();
  const del=[s(D.pickup),s(D.setup),...(Array.isArray(D.zones)?D.zones:[]).filter(z=>z&&s(z.n)).slice(0,4).map(z=>s(z.n)+(FP&&s(z.f)?': '+s(z.f):''))].filter(Boolean);
  if(!del.length&&facts.handoff)del.push('Choose pickup or delivery on the order form.');if(facts.pickAt)del.push('Pickup: '+facts.pickAt);
  if(del.length)rows.push(['Pickup and Delivery',del]);
  const care=(Array.isArray(K.care)?K.care:[]).filter(c=>c&&s(c.b)).slice(0,8).map(c=>(s(c.n)?s(c.n)+': ':'')+s(c.b));if(care.length)rows.push(['Cake Care',care]);
  if(s(K.al&&K.al.body))rows.push(['Allergens',[s(K.al.body)]]);
  if(!rows.length)return;const wrap=el('<div class="fx-box"></div>');ph.before(wrap);wrap.append(ph);
  wrap.append(el('<button type="button" class="fx-pill" aria-expanded="false" aria-controls="fxInc">What’s Included</button>'),
   el(`<div class="fx-inc" id="fxInc" hidden>${rows.map(([h,l])=>`<h3>${h}</h3>${l.map(t=>`<p>${esc(t)}</p>`).join('')}`).join('')}</div>`));
  const b=$1('.fx-pill',wrap),c=$1('.fx-inc',wrap);b.addEventListener('click',()=>{c.hidden=!c.hidden;b.setAttribute('aria-expanded',String(!c.hidden))})};

 /* ---- how to order: each step opens a tip drawn from the order form and the artist's policies ---- */
 const steps=()=>{$$('.fh-how').forEach((sec,si)=>{const li=$$('ol>li',sec);if(!li.length)return;
  const tips=li.map((l,i)=>i===0?[minDays?`Orders need at least ${minDays} ${minDays===1?'day’s':'days’'} notice.`:'',facts.photos?'You can add photos of ideas you like to the order form.':'']
    :i===li.length-1?[...facts.pay,facts.handoff?'Choose pickup or delivery on the order form.':'']
    :[facts.budget?'The order form asks about your budget.':'',facts.orders?'Your quotes and invoices can be opened later under My Orders.':'']).map(t=>t.filter(Boolean));
  if(!tips.some(t=>t.length))return;const tip=el(`<div class="fx-tip" id="fxTip${si}" hidden></div>`);$1('ol',sec).after(tip);let open=-1;
  li.forEach((l,i)=>{if(!tips[i].length)return;const b=el(`<button type="button" class="fx-more" aria-expanded="false" aria-controls="fxTip${si}">Step ${i+1} Tip</button>`);$1('div',l).append(b);
   const go=()=>{open=open===i?-1:i;li.forEach((o,k)=>{o.classList.toggle('on',k===open);const m=$1('.fx-more',o);if(m)m.setAttribute('aria-expanded',String(k===open))});
    tip.hidden=open<0;tip.innerHTML=open<0?'':tips[i].map(t=>`<p>${esc(t)}</p>`).join('')};
   l.classList.add('tap');l.addEventListener('click',go)})})};

 /* ---- kind words: one at a time ---- */
 const reviews=()=>{const sec=$1('.fh-rv'),L=revs.filter(r=>r.body).slice(0,8);if(!sec||!L.length)return;
  const bq=$1('blockquote',sec),by=$1('p',sec),cut=t=>{t=String(t).trim();return t.length>260?t.slice(0,261).replace(/\s+\S*$/,'')+'…':t};let i=0;
  const draw=()=>{const r=L[i],t=cut(r.body);bq.className=t.length>130?'lg':'';bq.textContent=`“${t}”`;by.innerHTML=`${r.name?`<span>${esc(r.name)}</span>`:''}${r.cake?`<span class="fx-tag">${esc(r.cake)}</span>`:''}`;if(n)$1('[role=status]',n).textContent=`${i+1} of ${L.length}`};
  const n=L.length>1?el('<div class="fx-nav"><button type="button" data-go="-1" aria-label="Previous Review">← Previous</button><span role="status"></span><button type="button" data-go="1" aria-label="Next Review">Next →</button></div>'):null;
  if(n){by.after(n);n.addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(b){i=(i+ +b.dataset.go+L.length)%L.length;draw()}})}
  draw()};

 /* ---- when's the party: date, guest count, and the picks ---- */
 const party=()=>{const f=$1('#fhD');if(!f){if(S.accepting)$$('.ctaband .btn').forEach(b=>b.before(el('<div class="fx-pills" role="group" aria-label="Your Picks"></div>')));return}
  const btn=$1('button[type=submit]',f);
  if(!MK){btn.before(el(`<label>Guest Count<input type="text" inputmode="numeric" id="fhGuests" maxlength="4" autocomplete="off" placeholder="How many?"></label>`));
   if(serv.length)btn.before(el('<p class="fx-fit" role="status" hidden></p>'));
   $1('#fhGuests',f).addEventListener('input',e=>{const n=e.target.value.replace(/\D/g,'').replace(/^0+/,'').slice(0,4);e.target.value=n;st.guests=n;sync()})}
  btn.before(el('<div class="fx-pills" role="group" aria-label="Your Picks"></div>'));
  $1('#fhDate',f).addEventListener('change',e=>{const d=e.target.value;st.date=/^20\d\d-/.test(d)&&d>=minD?d:'';sync()})};

 return{run(){document.documentElement.classList.add('fhx');
  hero();grid();bake();box();steps();reviews();party();
  document.addEventListener('click',e=>{const o=e.target.closest('[data-occ]');if(o){st.occ=st.occ===o.dataset.occ?'':o.dataset.occ;sync();return}
   const d=e.target.closest('[data-fxdrop]');if(d){const k=d.dataset.fxdrop;st[k]='';if(k==='flavor')st.fill='';if(k==='date'){const i=$1('#fhDate');if(i)i.value=''}sync()}});
  // The photo viewer and the menu write their own links when they open, so each link is checked again as it is used.
  ['click','auxclick','contextmenu'].forEach(t=>document.addEventListener(t,e=>{const a=e.target.closest('a[href]');if(a)link(a)},true));
  sync()}}};
