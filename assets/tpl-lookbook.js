/* Maison, the lookbook you can touch (card 8c209c93): a category runway, tear sheets in the photo viewer, numbered craft notes, a flavor ledger with
   fillings, a review that trades places, a size matrix with a guides drawer, and the visitor's picks carried to the order form. site.html draws the page
   as before, then this recuts it using only the artist's own words and data plus plain labels. Without this file the earlier pages show. */
window.DCBLookbook=function(x){
 const {esc,href,WD,MK,flav,FP,fdesc,revs,serv,money,S,minD,slug,DRAFT,v,photos,showForm,signed,cats}=x,MAX=240;
 const $1=(s,r)=>(r||document).querySelector(s),$$=(s,r)=>[...(r||document).querySelectorAll(s)];
 const el=h=>{const d=document.createElement('div');d.innerHTML=h.trim();return d.firstElementChild};
 const pathOf=p=>p.path||p.thumb,all=photos.filter(p=>!p.blur),kindOf=p=>String(p.cat||p.event||'');

 /* ---- the artist's flavor lists ---- */
 const NOT=/fill|frost|icing|cream|ganache|glaze|cover|cupcake|cookie|pops?\b|macaron|donut|brownie|treat|drip|topping/i;
 const cakeG=MK?null:flav.find(g=>g.items.length&&/^(cakes?)?[\s:·-]*flavou?rs?$|^cakes?$/i.test(String(g.t).trim())&&!NOT.test(g.t))||flav.find(g=>g.items.length&&/cake|flavou?r|sponge/i.test(g.t)&&!NOT.test(g.t));
 const fillG=cakeG&&flav.find(g=>g!==cakeG&&g.items.length&&/fill/i.test(g.t));
 const FL=cakeG?cakeG.items.map(String):[],FI=fillG?fillG.items.map(String):[],KN=cats.map(c=>String(c.name));
 const extra=(g,n)=>{const p=FP&&g&&g.p&&typeof g.p==='object'?+g.p[n]||0:0;return p>0?`+${money(p)} Extra${g.u==='tier'?' per Tier':g.u==='dozen'?' per Dozen':''}`:''};

 /* ---- what has been picked, kept for this visit ---- */
 const key='dcb-lkb-'+slug,R=(()=>{try{return JSON.parse((!DRAFT&&sessionStorage.getItem(key))||'{}')||{}}catch{return{}}})();
 const st={kind:KN.includes(R.kind)?R.kind:'',flavor:FL.includes(R.flavor)?R.flavor:'',fill:FI.includes(R.fill)?R.fill:'',like:all.some(p=>pathOf(p)===R.like)?R.like:'',guests:/^[1-9]\d{0,3}$/.test(R.guests)?R.guests:''};
 const save=()=>{if(!DRAFT)try{sessionStorage.setItem(key,JSON.stringify(st))}catch{}};
 const liked=()=>all.find(p=>pathOf(p)===st.like),likeName=p=>Array.from(String(p.title||WD('this cake'))).slice(0,80).join('');

 /* ---- order links: rebuilt from the link as the site wrote it, so a changed pick never lingers ---- */
 const occ=()=>/wedding/i.test(st.kind)?'wedding':/birthday/i.test(st.kind)?'birthday':'';
 const note=()=>{const p=[];if(st.kind&&!occ())p.push(`Category: ${st.kind}.`);if(st.flavor)p.push(`Flavor: ${st.flavor}.`);if(st.fill)p.push(`Filling: ${st.fill}.`);
  if(!p.length)return'';p.unshift(WD("I'd like a cake."));const out=p.join(' ');return out.length>MAX?out.slice(0,MAX+1).replace(/\s+\S*$/,'').slice(0,MAX):out};
 const ORDER=/[?&]v=order\b|\/request\.html\?/;
 const link=a=>{const now=a.getAttribute('href');if(a.dataset.lkSet!==now){a.dataset.lkRaw=now;a.dataset.lkOwn=a.dataset.like?'1':''}const raw=a.dataset.lkRaw;if(!ORDER.test(raw))return;
  const u=new URL(raw,location.href),had=u.href,add=(k,val)=>{if(val&&!u.searchParams.has(k))u.searchParams.set(k,val)};add('occasion',occ());add('guests',st.guests);add('slice',note());
  const p=liked(),own=u.searchParams.has('like')||a.id==='lbO';
  if(p&&!own){add('like',likeName(p));if(showForm)add('pic',pathOf(p))}
  if(!a.dataset.lkOwn&&a.id!=='lbO'){if(p&&!own&&!showForm)a.dataset.like=pathOf(p);else delete a.dataset.like}
  const next=u.href===had?raw:u.href;a.setAttribute('href',next);a.dataset.lkSet=next};

 const draws=[];
 const sync=()=>{save();
  const p=liked(),P=[['like',p&&'Like '+likeName(p)],['kind',st.kind],['flavor',st.flavor],['fill',st.fill&&st.fill+(/fill/i.test(st.fill)?'':' Filling')],['guests',st.guests&&(st.guests==='100'?'100+':st.guests)+' Guests']].filter(q=>q[1]);
  $$('.lk-picks').forEach(b=>{b.innerHTML=P.map(([k,t])=>`<button type="button" data-lkdrop="${k}" aria-label="Remove ${esc(t)}"><span>${esc(t)}</span><i aria-hidden="true">✕</i></button>`).join('')});
  draws.forEach(d=>d());$$('a[href]').forEach(link)};

 /* ---- the plates carry their category to the viewer ---- */
 const plates=()=>$$('.mz-look button[data-hero]').forEach(b=>{const p=all.find(q=>pathOf(q)===b.dataset.hero);if(p)b.dataset.hc=kindOf(p)});

 /* ---- the runway: each category title cross-fades the frame beside it ---- */
 const runway=()=>{const sec=$1('.mz-kinds');if(!sec)return;const A=$$('a[data-k]',sec),frame=$1('.ph',sec);if(A.length<2||!frame)return;
  const L=A.map(a=>{const name=new URL(a.href,location.href).searchParams.get('cat')||'',img=$1(`img[data-k="${a.dataset.k}"]`,frame),c=cats.find(q=>q.name===name)||{};return{name,img,n:+c.n||0,go:a.getAttribute('href'),label:a.firstChild.textContent.trim()}});
  const box=el(`<section class="lk-run"><h2 class="mz-sr">Browse by Kind</h2><ul>${L.map((c,i)=>`<li><button type="button" data-run="${i}" aria-pressed="false">${esc(c.label)}</button></li>`).join('')}</ul><div class="lk-stage"><div class="lk-frame"></div><p class="lk-n" role="status"></p><a class="lk-view" href=""></a></div></section>`);
  const fr=$1('.lk-frame',box);
  L.forEach((c,i)=>{if(!c.img)return;const path=c.img.dataset.cover,p=all.find(q=>pathOf(q)===path)||{};const b=el(`<button type="button" data-run="${i}" data-hero="${esc(path)}" data-ht="${esc(p.title||'')}" data-hc="${esc(c.name)}" aria-label="View ${esc(p.title||c.name)} larger"></button>`);
   c.img.removeAttribute('class');c.img.removeAttribute('loading');c.img.alt=p.title||c.name;b.append(c.img);fr.append(b)});
  sec.replaceWith(box);let at=Math.max(0,L.findIndex(c=>c.name===st.kind));
  const show=i=>{at=i;const c=L[i];$$('ul button',box).forEach((b,k)=>{b.setAttribute('aria-pressed',String(k===i))});
   $$('button',fr).forEach(b=>{const on=+b.dataset.run===i;b.disabled=!on;b.classList.toggle('on',on)});
   $1('.lk-n',box).textContent=`${c.n.toLocaleString()} ${c.n===1?'Photo':'Photos'}`;const a=$1('.lk-view',box);a.setAttribute('href',c.go);a.textContent=`View ${c.name} →`};
  const pick=b=>{if(b){show(+b.dataset.run)}};
  $1('ul',box).addEventListener('pointerover',e=>{if(e.pointerType==='mouse')pick(e.target.closest('button'))});
  $1('ul',box).addEventListener('focusin',e=>pick(e.target.closest('button')));
  $1('ul',box).addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;pick(b);st.kind=L[at].name;sync()});
  draws.push(()=>{const i=L.findIndex(c=>c.name===st.kind);$$('ul button',box).forEach((b,k)=>b.classList.toggle('mine',k===i))});show(at)};

 /* ---- the tear sheet: the standard viewer, numbered, with a pin ---- */
 const sheet=()=>{const lb=$1('#lb'),nav=lb&&$1('.nav',lb);if(!nav)return;const img=$1('#lbImg'),cap=$1('#lbCap'),count=$1('#lbC');
  const pin=el('<button type="button" class="lk-pin" hidden aria-pressed="false">Pin as Reference</button>');nav.append(pin);let cur=null;
  const two=n=>n.replace(/,/g,'').padStart(2,'0');
  const paint=()=>{const src=img.getAttribute('src');const m=count.textContent.match(/^([\d,]+) of ([\d,]+)$/);if(m)count.textContent=`${two(m[1])} / ${two(m[2])}`;
   cur=src?all.find(p=>signed(p.path)===src||signed(p.thumb)===src)||null:null;
   if(cur&&!$1('small',cap)&&kindOf(cur)&&!lb.classList.contains('veil'))cap.append(el(`<small>${esc(kindOf(cur))}</small>`));
   pin.hidden=!cur||!S.accepting||$1('#lbO').hidden||lb.classList.contains('veil');const on=!!cur&&st.like===pathOf(cur);pin.setAttribute('aria-pressed',String(on));const t=on?'Pinned as Reference':'Pin as Reference';if(pin.textContent!==t)pin.textContent=t};
  new MutationObserver(paint).observe(lb,{subtree:true,childList:true,attributes:true,attributeFilter:['class','src','href']});
  pin.addEventListener('click',()=>{if(!cur)return;st.like=st.like===pathOf(cur)?'':pathOf(cur);sync();paint()});draws.push(paint)};

 /* ---- craft notes: the artist's own paragraphs, one numbered tab each ---- */
 const notes=()=>$$('.mz-det').forEach((sec,si)=>{const p=$1('.bx p',sec);if(!p)return;const parts=p.innerHTML.split(/(?:<br>\s*){2,}/).filter(t=>t.trim());if(parts.length<2)return;
  const tabs=el(`<div class="lk-tabs" role="tablist" aria-label="Notes">${parts.map((t,i)=>`<button type="button" role="tab" id="lkT${si}-${i}" aria-controls="lkP${si}-${i}" aria-label="Note ${i+1}">${String(i+1).padStart(2,'0')}</button>`).join('')}</div>`);
  const pans=el(`<div class="lk-notes">${parts.map((t,i)=>`<p role="tabpanel" id="lkP${si}-${i}" aria-labelledby="lkT${si}-${i}">${t}</p>`).join('')}</div>`);p.replaceWith(tabs);tabs.after(pans);
  const B=$$('button',tabs),P=$$('p',pans);const go=i=>{B.forEach((b,k)=>{b.setAttribute('aria-selected',String(k===i));b.tabIndex=k===i?0:-1});P.forEach((q,k)=>q.classList.toggle('on',k===i))};
  tabs.addEventListener('click',e=>{const b=e.target.closest('button');if(b)go(B.indexOf(b))});
  tabs.addEventListener('keydown',e=>{const d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(!d)return;const i=(B.indexOf(document.activeElement)+d+B.length)%B.length;e.preventDefault();go(i);B[i].focus()});go(0)});

 /* ---- the flavor ledger: every row the same, the fillings open beneath it ---- */
 const ledger=()=>{if(!FL.length)return;const page=v==='flavors';let ul=$1('.mz-fl ul');
  if(!page&&(!ul||$1('.mz-fl h2').textContent==='From the Menu'))return;
  const L=page?FL:FL.slice(0,6);
  // every row matches: a flavor with no words of its own says how many fillings it takes; with no fillings, the middle column is for all rows or none
  const every=L.every(n=>String(fdesc[n]||'').trim());
  const list=el(`<ul class="lk-led">${L.map((n,i)=>{const own=String(fdesc[n]||'').trim(),p=extra(cakeG,n),d=FI.length?own||`${FI.length} Filling ${FI.length===1?'Choice':'Choices'}`:every?own:'';return `<li><button type="button" class="lk-row" data-f="${i}" aria-expanded="false" aria-controls="lkF${i}"><b>${esc(n)}</b><span class="d">${esc(d)}${p?`<em>${esc(p)}</em>`:''}</span><span class="more">${FI.length?'Fillings':'Select'} <i aria-hidden="true">+</i></span></button><div class="lk-strip" id="lkF${i}" hidden>${!FI.length&&!every&&own?`<p>${esc(own)}</p>`:''}${FI.length?`<div class="lk-chips" role="group" aria-label="${esc(fillG.t||'Fillings')}">${FI.map((f,k)=>`<button type="button" data-fill="${k}" aria-pressed="false">${esc(f)}${extra(fillG,f)?`<em>${esc(extra(fillG,f))}</em>`:''}</button>`).join('')}</div>`:''}${S.accepting?'<button type="button" class="lk-take" aria-pressed="false">Choose This Flavor</button>':''}</div></li>`}).join('')}</ul>`);
  if(page){const head=$1('#app .pagehead');if(!head)return;const sec=el('<section class="lk-page"><h2></h2></section>');$1('h2',sec).textContent=cakeG.t;sec.append(list);head.after(sec);
   // the same two lists are not printed twice
   const done=[cakeG,fillG].filter(Boolean).map(g=>String(g.t));$$('#app .flav').forEach(f=>{const h=$1('h3',f);if(h&&done.includes(h.textContent.trim()))f.remove()});const w=$1('#app .flavs');if(w&&!w.children.length)w.closest('.sec').querySelector('.wrap').children.length===1?w.closest('.sec').remove():w.remove()}
  else ul.replaceWith(list);
  list.addEventListener('click',e=>{const li=e.target.closest('li');if(!li)return;const n=L[+$1('.lk-row',li).dataset.f],row=e.target.closest('.lk-row'),f=e.target.closest('[data-fill]');
   if(row){const open=row.getAttribute('aria-expanded')!=='true';$$('.lk-row',list).forEach(r=>{const on=r===row&&open;r.setAttribute('aria-expanded',String(on));$1('i',r).textContent=on?'−':'+';r.nextElementSibling.hidden=!on})}
   else if(f){const q=FI[+f.dataset.fill],on=st.flavor===n&&st.fill===q;st.flavor=n;st.fill=on?'':q;sync()}
   else if(e.target.closest('.lk-take')){if(st.flavor===n){st.flavor='';st.fill=''}else{st.flavor=n;st.fill=''}sync()}});
  draws.push(()=>$$(':scope>li',list).forEach((li,i)=>{const mine=st.flavor===L[i];li.classList.toggle('mine',mine);const t=$1('.lk-take',li);if(t){t.setAttribute('aria-pressed',String(mine));t.textContent=mine?'Flavor Chosen':'Choose This Flavor'}
   $$('[data-fill]',li).forEach(b=>b.setAttribute('aria-pressed',String(mine&&st.fill===FI[+b.dataset.fill])))}))};

 /* ---- reviews: a smaller one trades places with the big one ---- */
 const quotes=()=>{const sec=$1('.mz-qu'),two=sec&&$1('.two',sec);if(!two)return;const L=revs.filter(r=>r.body).slice(0,3);if(L.length<2)return;
  const cut=(t,n)=>{t=String(t).trim();return t.length>n?t.slice(0,t.lastIndexOf(' ',n)).trim()+'…':t},who=r=>esc(r.name||'')+(r.cake?` · ${esc(r.cake)}`:'');
  const q=$1('blockquote',sec),by=$1(':scope>p',sec);q.setAttribute('aria-live','polite');let big=0,side=L.map((r,i)=>i).slice(1);
  const draw=()=>{const r=L[big];q.textContent=`“${cut(r.body,400)}”`;q.classList.toggle('lg',r.body.length>120);by.innerHTML=who(r);
   two.innerHTML=side.map(i=>`<button type="button" data-q="${i}"><span class="t">“${esc(cut(L[i].body,200))}”</span><span class="w">${who(L[i])}</span><span class="up">Read This One <i aria-hidden="true">↑</i></span></button>`).join('')};
  two.addEventListener('click',e=>{const b=e.target.closest('[data-q]');if(!b)return;const i=+b.dataset.q,k=side.indexOf(i);side[k]=big;big=i;draw();[q,by].forEach(n=>{n.classList.remove('in');void n.offsetWidth;n.classList.add('in')});$1(`[data-q="${side[k]}"]`,two).focus({preventScroll:true})});draw()};

 /* ---- Ready When You Are: the size matrix opens in place, the guides in a drawer ---- */
 const sizes=()=>{const plan=$1('.plan');if(!plan)return;const sc=$1('.plancard[href*="v=servings"]',plan),gc=$1('.plancard[href*="v=guides"]',plan);
  if(sc&&serv.length){const L=serv.slice().sort((a,b)=>a.s-b.s),wid=s=>(String(s.n).match(/\d+(?=\s*["”″])/g)||[]).map(Number),mx=Math.max(12,...L.flatMap(wid));
   const card=el('<button type="button" class="plancard lk-open" aria-expanded="false" aria-controls="lkM"><b>How Much Cake Do I Need?</b><em>Show the Sizes <i aria-hidden="true">+</i></em></button>');
   const box=el(`<div class="lk-mx" id="lkM" hidden><div class="lk-nums" role="group" aria-label="Number of Guests">${[20,40,75,100].map(n=>`<button type="button" data-n="${n}" aria-pressed="false">${n===100?'100+':n} <span>Guests</span></button>`).join('')}</div><p class="lk-fit" role="status"></p><ul>${L.map(s=>`<li><span class="stack" aria-hidden="true">${wid(s).map(d=>`<i style="width:${Math.round(d/mx*100)}%"></i>`).join('')}</span><b>${esc(s.n)}</b><span>Serves ${+s.s}${FP&&+s.p?` · From ${money(+s.p)}`:''}</span></li>`).join('')}</ul><a class="mz-ln" href="${esc(sc.getAttribute('href'))}">See All Sizes</a></div>`);
   sc.replaceWith(card);card.after(box);
   card.addEventListener('click',()=>{box.hidden=!box.hidden;card.setAttribute('aria-expanded',String(!box.hidden));$1('i',card).textContent=box.hidden?'+':'−'});
   box.addEventListener('click',e=>{const b=e.target.closest('[data-n]');if(!b)return;st.guests=st.guests===b.dataset.n?'':b.dataset.n;sync()});
   draws.push(()=>{const n=+st.guests,i=n?L.findIndex(s=>+s.s>=n):-1;$$('[data-n]',box).forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.n===st.guests)));$$('li',box).forEach((li,k)=>li.classList.toggle('fit',k===i));
    $1('.lk-fit',box).textContent=!n?'':i<0?`${n===100?'100 or more':n} guests is more than the largest listed size.`:`${L[i].n} serves ${+L[i].s}.`})}
  if(gc&&window.HTMLDialogElement){const to=gc.getAttribute('href');
   const dr=el(`<dialog class="lk-dr" aria-label="Cake Guides"><div><h2>Cake Guides</h2><button type="button" class="x">Close <i aria-hidden="true">✕</i></button></div><ul>${[['cutting','How to Cut Your Cake'],['sheet','Cutting a Sheet Cake'],['supports','Tiered Cake Supports'],['travel','Getting It Home'],['storing','Storing Your Cake']].map(([k,t])=>`<li><a href="${esc(to)}${k==='cutting'?'':'&guide='+k}">${t}</a></li>`).join('')}</ul></dialog>`);
   document.body.append(dr);gc.setAttribute('aria-haspopup','dialog');gc.addEventListener('click',e=>{if(e.metaKey||e.ctrlKey||e.shiftKey)return;e.preventDefault();dr.showModal()});
   dr.addEventListener('click',e=>{if(e.target===dr||e.target.closest('.x'))dr.close()})}};

 const picks=()=>{if(S.accepting)$$('.ctaband .btn').forEach(b=>b.before(el('<div class="lk-picks" role="group" aria-label="Your Picks"></div>')))};

 return{run(){document.documentElement.classList.add('lkb');
  plates();runway();sheet();notes();ledger();quotes();sizes();picks();
  document.addEventListener('click',e=>{const d=e.target.closest('[data-lkdrop]');if(!d)return;const k=d.dataset.lkdrop;st[k]='';if(k==='flavor')st.fill='';sync()});
  // The photo viewer and the menu write their own links when they open, so each link is checked again as it is used.
  ['click','auxclick','contextmenu'].forEach(t=>document.addEventListener(t,e=>{const a=e.target.closest('a[href]');if(a)link(a)},true));
  sync()}}};
