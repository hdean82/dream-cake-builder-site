/* Painted Garden, the parts you can touch (card 2f7e862c): a flower of party colors, a wreath of reviews, cakes on the vine that open as specimen cards,
   flavor stems with a filling row, garden stakes that open, and pills that carry the picks to the order form. site.html draws the page as before, then
   this dresses it, using only the artist's own words and data plus plain labels. Without this file the earlier Painted Garden pages show. CSS: tpl-painted.css. */
window.DCBGarden=function(x){
 const {esc,href,WD,MK,C,flav,FP,fdesc,revs,faq,menu,S,showForm,minD,slug,DRAFT,v,photos,photosOn,money}=x,MAX=240;
 const $1=(s,r)=>(r||document).querySelector(s),$$=(s,r)=>[...(r||document).querySelectorAll(s)];
 const el=h=>{const d=document.createElement('div');d.innerHTML=h.trim();return d.firstElementChild};
 const cut=(t,n)=>{t=String(t).trim();return t.length>n?t.slice(0,n+1).replace(/\s+\S*$/,'').slice(0,n)+'…':t};

 /* ---- the artist's flavor lists ---- */
 const NOT=/fill|frost|icing|cream|ganache|glaze|cover|cupcake|cookie|pops?\b|macaron|donut|brownie|treat|drip|topping/i;
 const cakeG=MK?null:flav.find(g=>g.items.length&&/^(cakes?)?[\s:·-]*flavou?rs?$|^cakes?$/i.test(String(g.t).trim())&&!NOT.test(g.t))||flav.find(g=>g.items.length&&/cake|flavou?r|sponge/i.test(g.t)&&!NOT.test(g.t))||flav.find(g=>g.items.length);
 const fillG=flav.find(g=>g!==cakeG&&g.items.length&&/fill/i.test(g.t));
 const FL=(cakeG?cakeG.items:menu.map(m=>m.name)).map(String),FI=fillG?fillG.items.map(String):[];
 const extra=(g,n)=>{const p=FP&&g&&g.p&&typeof g.p==='object'?+g.p[n]||0:0;return p>0?`+${money(p)} Extra${g.u==='tier'?' per Tier':g.u==='dozen'?' per Dozen':''}`:''};
 const COLORS={pink:'Pink',red:'Red',orange:'Orange',yellow:'Yellow',green:'Green',blue:'Blue',purple:'Purple',white:'White',brown:'Chocolate',black:'Black'};

 /* ---- what has been picked (kept for this visit, and only what the artist still offers) ---- */
 const key='dcb-gdx-'+slug,R=(()=>{try{return JSON.parse((!DRAFT&&sessionStorage.getItem(key))||'{}')||{}}catch{return{}}})();
 const st={color:COLORS[R.color]?R.color:'',flavor:FL.includes(R.flavor)?R.flavor:'',fill:FI.includes(R.fill)?R.fill:'',date:/^20\d\d-\d\d-\d\d$/.test(R.date)&&R.date>=minD?R.date:''};
 if(!st.flavor)st.fill='';
 const save=()=>{if(!DRAFT)try{sessionStorage.setItem(key,JSON.stringify(st))}catch{}};

 /* ---- the order link: built fresh from the link as the site wrote it, so a changed pick never lingers ---- */
 const note=()=>{const p=[];
  if(st.flavor)p.push(cakeG?`Flavor: ${st.flavor}.`:`I'd like to ask about ${st.flavor}.`);
  if(st.fill)p.push(`Filling: ${st.fill}.`);
  if(st.color)p.push(`Color: ${COLORS[st.color]}.`);
  if(!p.length)return'';if(cakeG||!st.flavor)p.unshift(WD("I'd like a cake."));
  const out=p.join(' ');return out.length>MAX?out.slice(0,MAX+1).replace(/\s+\S*$/,'').slice(0,MAX):out};
 const ORDER=/[?&]v=order\b|\/request\.html\?/;
 const link=a=>{const now=a.getAttribute('href');if(a.dataset.gxSet!==now)a.dataset.gxRaw=now;const raw=a.dataset.gxRaw;if(!ORDER.test(raw))return;
  const u=new URL(raw,location.href),had=u.href,add=(k,val)=>{if(val&&!u.searchParams.has(k))u.searchParams.set(k,val)};add('date',st.date);add('slice',note());
  const next=u.href===had?raw:u.href;a.setAttribute('href',next);a.dataset.gxSet=next};
 const links=()=>$$('a[href]').forEach(link);
 const orderUrl=()=>showForm?href({v:'order'}):x.reqUrl;
 const request=(cls,t)=>S.accepting?`<a class="${cls}" href="${esc(orderUrl())}">${t||WD('Request a Cake')}</a>`:'';

 /* ---- the pills above Request a Cake, and everything that shows a pick ---- */
 const day=d=>new Date(d+'T12:00').toLocaleDateString(undefined,{month:'short',day:'numeric'});
 const sync=()=>{save();
  const P=[['color',st.color&&COLORS[st.color]],['flavor',st.flavor],['fill',st.fill&&st.fill+(/fill/i.test(st.fill)?'':' Filling')],['date',st.date&&day(st.date)]].filter(p=>p[1]);
  $$('.gx-pills').forEach(b=>{b.innerHTML=P.map(([k,t])=>`<button type="button" data-drop="${k}" aria-label="Remove ${esc(t)}"><span>${esc(t)}</span><i aria-hidden="true">✕</i></button>`).join('')});
  const f=$1('#gdD');if(f){f.dataset.slice=note();const i=$1('input',f);if(i.value!==st.date&&(st.date||i.value>=minD))i.value=st.date}
  $$('.gx-bed').forEach(bed=>{$$('[data-fl]',bed).forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.fl===st.flavor)));
   $$('[data-fi]',bed).forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.fi===st.fill)));
   const r=$1('.gx-fill',bed);if(r)r.hidden=!st.flavor;
   const p=$1('.gx-pair',bed),ex=[[cakeG,st.flavor],[fillG,st.fill]].map(([g,n])=>n&&extra(g,n)?`${n}: ${extra(g,n)}`:'').filter(Boolean);
   p.hidden=!st.flavor;p.innerHTML=st.flavor?`<small>${FI.length?'Selected Flavor Pairing':'Selected Flavor'}</small><b>${esc(st.flavor)}${st.fill?` <i>with</i> ${esc(st.fill)}`:''}</b>${ex.map(t=>`<em>${esc(t)}</em>`).join('')}${request('btn')}`:''});
  links()};
 const pills=()=>{const f=$1('#gdD');if(f){f.before(el('<div class="gx-pills" role="group" aria-label="Your picks"></div>'));
   $1('input',f).addEventListener('input',e=>{const d=e.target.value;st.date=/^20\d\d-/.test(d)&&d>=minD?d:'';sync()})}
  else $$('.ctaband .btn').forEach(b=>b.before(el('<div class="gx-pills" role="group" aria-label="Your picks"></div>')));
  document.addEventListener('click',e=>{const b=e.target.closest('[data-drop]');if(!b)return;const k=b.dataset.drop;st[k]='';if(k==='flavor')st.fill='';if(k==='date'){const i=$1('#gdDate');if(i)i.value=''}if(k==='color')$$('.gd-co .pt').forEach(p=>p.classList.remove('mine'));sync()})};

 /* ---- What color is the party: all eight petals, and an honest note when a color has few photos ---- */
 const petals=(COL,N)=>{const L=['pink','red','orange','yellow','green','purple','white','brown'];
  // Blue or black cakes take the place of a color the gallery has none of.
  ['blue','black'].forEach(k=>{const i=N[k]?L.findIndex(c=>!N[c]):-1;if(i>=0)L[i]=k});return COL.filter(c=>L.includes(c[0]))};
 const colors=(sec,F,T,use)=>{const n=k=>T.filter(t=>t===k).length,rank=use.slice().sort((a,b)=>n(b[0])-n(a[0]));
  let on=use.some(c=>c[0]===st.color)?st.color:(rank.find(c=>c[0]!=='white'&&n(c[0]))||rank[0])[0],all=false;
  const gs=$1('.gs',sec),say=$1('[role=status]',sec),more=$1('.more',sec),few=el('<p class="gx-few" hidden></p>'),gal=el(`<a class="gd-ln gx-all" href="${esc(href({v:'gallery'}))}">${WD('See All Cakes')}</a>`);
  gs.before(few);more.after(gal);
  const show=()=>{const I=T.map((t,i)=>t===on?i:-1).filter(i=>i>=0),Y=all?I:I.slice(0,2),O=Y.length<2?F.map((f,i)=>i).filter(i=>!I.includes(i)).slice(0,2-Y.length):[],name=COLORS[on];
   F.forEach((f,i)=>{const other=O.includes(i);f.hidden=!(Y.includes(i)||other);f.classList.toggle('gx-other',other);f.style.order=other?1:0;f.classList.remove('gx-in');if(!f.hidden){void f.offsetWidth;f.classList.add('gx-in')}});
   gs.classList.remove('n1');$$('.pt',sec).forEach(p=>{p.setAttribute('aria-pressed',String(p.dataset.c===on));p.classList.toggle('mine',p.dataset.c===st.color)});
   few.hidden=!O.length;few.textContent=O.length?(I.length?`One photo is sorted under ${name}. The other is more from the gallery.`:`No photos are sorted under ${name} yet. Here is more from the gallery.`):'';
   more.hidden=I.length<=2;more.textContent=all?'Show Fewer':`See All ${I.length} ${name} ${WD('Cakes')}`;gal.hidden=I.length>2;
   say.textContent=`${name}: ${I.length} ${I.length===1?'photo':'photos'}`};
  const go=e=>{const p=e.target.closest('.pt');if(p){on=st.color=p.dataset.c;all=false;show();sync()}else if(e.target.closest('.more')){all=!all;show()}};
  sec.addEventListener('click',go);sec.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.closest('.pt')){e.preventDefault();go(e)}});
  show()};

 /* ---- the wreath: one review at a time, with arrows and dots ---- */
 const wreath=()=>{const L=revs.filter(r=>r.body).slice(0,6);let sec=$1('.gd-wr:not(.shot)');
  if(!sec&&v==='reviews'&&L.length){const main=$1('#app .pagehead');if(!main)return;sec=el(`<section class="gd-wr" data-ek="reviews"><img class="wr" src="/assets/painted/wreath.webp" alt="" aria-hidden="true"><div class="q"><blockquote></blockquote><p></p></div></section>`);main.after(sec)}
  if(!sec||!L.length)return;const q=$1('.q',sec),bq=$1('blockquote',q),by=$1('p',q);
  let i=Math.max(0,L.findIndex(r=>bq.textContent.includes(String(r.body).trim().slice(0,40))));
  const draw=()=>{const r=L[i],t=cut(r.body,125);bq.className=t.length>95?'lg':t.length>70?'md':'';bq.textContent=`“${t}”`;by.innerHTML=`<span>${esc(r.name||'')}</span>${r.cake?`<span>${esc(r.cake)}</span>`:''}`;
   $$('.gx-dots button',sec).forEach((b,k)=>b.setAttribute('aria-pressed',String(k===i)))};
  if(L.length>1){const nav=el(`<div class="gx-rvn" role="group" aria-label="More reviews"><button type="button" class="gx-leaf" data-go="-1" aria-label="Previous review">‹</button><span class="gx-dots">${L.map((r,k)=>`<button type="button" data-to="${k}" aria-label="Review ${k+1} of ${L.length}"><i></i></button>`).join('')}</span><button type="button" class="gx-leaf" data-go="1" aria-label="Next review">›</button></div>`);
   sec.append(nav);bq.setAttribute('aria-live','polite');nav.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;i=b.dataset.to!=null?+b.dataset.to:(i+ +b.dataset.go+L.length)%L.length;draw()})}
  draw()};

 /* ---- the vine: every cake opens in the site's own viewer, dressed as a specimen card ---- */
 const catOf=p=>{const y=photos.find(y=>y.path===p||y.thumb===p);return y&&(y.cat||y.event)||''};
 const vine=()=>{$$('.gd [data-hero]').forEach(b=>{const c=catOf(b.dataset.hero);if(c)b.dataset.hc=c});
  $$('.gd-vn figure').forEach(f=>{const b=$1('button',f),c=b&&b.dataset.hc;if(b)f.append(el(`<span class="gx-tag" aria-hidden="true">${esc(c||'View')}</span>`))})};
 const caption=(title,cat)=>`${esc(title||WD('Custom Cake'))}${cat?`<small>${esc(cat)}</small>`:''}`;

 /* ---- flavor stems, with a filling row in the soil ---- */
 const KIND=[[1,/choc|cocoa|mocha|coffee|espresso|fudge|brownie|oreo|german|tiramisu|s.?mores/i],[4,/red velvet|cherry|cranberr|pomegran/i],[5,/blue|lavender|grape|ube|blackberr|elderb|violet/i],[2,/strawb|raspb|rose|pink|champagne|guava|watermelon|bubble/i],[3,/lemon|banana|pineapple|mango|orange|citrus|passion|honey|peach|apricot|carrot|pumpkin|caramel/i]];
 const flower=n=>(KIND.find(([,r])=>r.test(n))||[0])[0];
 const bed=()=>{let sec=$1('.gd-bd');
  if(!sec&&v==='flavors'&&FL.length){const head=$1('#app .pagehead');if(!head)return;sec=el(`<section class="gd-bd" data-ek="flavors"><h2>${cakeG?'Pick a flavor':'On the menu'}</h2><ul class="n${Math.min(6,FL.length)}">${FL.slice(0,6).map((t,i)=>`<li class="h${i}"><div class="s"><img src="/assets/painted/f${flower(t)}.webp" alt="" aria-hidden="true"></div><div class="g"><b>${esc(t)}</b>${fdesc[t]?`<span>${esc(cut(fdesc[t],48))}</span>`:''}</div></li>`).join('')}</ul><div class="so"></div></section>`);head.after(sec)}
  if(!sec||!FL.length)return;sec.classList.add('gx-bed');const shown=[];
  $$('li',sec).forEach(li=>{const n=$1('.g b',li).textContent,b=el(`<button type="button" class="gx-stem" data-fl="${esc(n)}" aria-pressed="false"></button>`);shown.push(n);while(li.firstChild)b.append(li.firstChild);li.append(b)});
  const chip=(k,n,g,dot)=>`<button type="button" data-${k}="${esc(n)}" aria-pressed="false">${dot?'<i aria-hidden="true"></i>':''}<span>${esc(n)}${extra(g,n)?` <em>${esc(extra(g,n))}</em>`:''}</span></button>`;
  const rest=FL.filter(n=>!shown.includes(n)),soil=$1('.so',sec);
  // Extra charges show on the chips too, only when the artist shows prices.
  const up=FL.filter(n=>shown.includes(n)&&extra(cakeG,n));
  soil.before(el(`<div class="gx-soil">${up.length?`<p class="gx-up">${up.map(n=>esc(`${n}: ${extra(cakeG,n)}`)).join('<br>')}</p>`:''}${rest.length?`<div class="gx-row"><h3>More Flavors</h3><div>${rest.map(n=>chip('fl',n,cakeG,1)).join('')}</div></div>`:''}${FI.length?`<div class="gx-row gx-fill" hidden><h3>${esc(fillG.t)}</h3><div>${FI.map(n=>chip('fi',n,fillG)).join('')}</div></div>`:''}<div class="gx-pair" role="status" hidden></div></div>`));
  sec.addEventListener('click',e=>{const f=e.target.closest('[data-fl]'),g=e.target.closest('[data-fi]');if(f){st.flavor=st.flavor===f.dataset.fl?'':f.dataset.fl;if(!st.flavor)st.fill='';sync()}else if(g){st.fill=st.fill===g.dataset.fi?'':g.dataset.fi;sync()}})};

 /* ---- garden stakes: tap one to read all of it and see what to do next ---- */
 const stakes=()=>{const sec=$1('.gd-sg');if(!sec)return;
  $$('dl>div',sec).forEach((d,i)=>{const f=faq[i];if(!f)return;const mk=$1('.mk',d),dt=$1('dt',mk),dd=$1('dd',mk),full=x.plainTx(f.a),short=full.length>200;
   const photo=photosOn&&S.accepting&&/photo|picture|inspiration|screenshot/i.test(f.q);
   const more=el(`<div class="gx-more" id="gxS${i}" hidden>${photo?request('btn','Upload Inspiration Photo'):request('gd-ln')}</div>`);mk.append(more);
   if(!short&&!more.children.length)return;
   const b=el(`<button type="button" aria-expanded="false" aria-controls="gxS${i}">${dt.innerHTML}</button>`);dt.replaceChildren(b);const was=dd.innerHTML;
   const set=open=>{b.setAttribute('aria-expanded',String(open));d.classList.toggle('gx-open',open);more.hidden=!open;if(short)dd.innerHTML=open?x.linkTx(String(f.a).trim()).replace(/\n+/g,'<br>'):was};
   mk.addEventListener('click',e=>{if(e.target.closest('a'))return;const open=b.getAttribute('aria-expanded')!=='true';$$('dl>div.gx-open',sec).forEach(o=>o!==d&&$1('dt button',o).click());set(open)})})};

 const run=()=>{document.documentElement.classList.add('gdx');
  vine();wreath();bed();stakes();pills();sync();
  // Every way to the order form carries what was picked, also links drawn later (the photo viewer, the menu).
  const fresh=e=>{const a=e.target.closest&&e.target.closest('a[href]');if(a)link(a)};['click','auxclick','contextmenu','pointerdown','focusin'].forEach(t=>document.addEventListener(t,fresh,true));
  setTimeout(links,0)};
 return{run,petals,colors,caption}};
