/* Recipe Binder: the stationery pieces of the Teacake template (card c858ec42). site.html draws every page as before, then this dresses it.
   It only uses the artist's own words and data plus plain labels. Without this file the earlier Teacake pages show. CSS: tpl-binder.css. */
window.DCBBinder=function(x){
 const {esc,money,href,WD,C,flav,FP,revs,serv,MK,VIEWS,S,showForm,minD,slug,DRAFT,reqUrl}=x,MAX=240;
 const key='dcb-rb-'+slug,base='dcb-tk-'+slug,read=k=>{try{return JSON.parse((!DRAFT&&sessionStorage.getItem(k))||'{}')||{}}catch{return{}}},write=(k,o)=>{if(!DRAFT)try{sessionStorage.setItem(k,JSON.stringify(o))}catch{}};
 const R=read(key),B=read(base);
 const st={idea:String(R.idea||'').slice(0,60),pins:(Array.isArray(R.pins)?R.pins:[]).filter(p=>p&&typeof p.p==='string').slice(0,6),picks:R.picks&&typeof R.picks==='object'?R.picks:{},done:Array.isArray(R.done)?R.done:[],
  g:+B.g>=1&&+B.g<=9999?Math.round(+B.g):'',date:/^20\d\d-\d\d-\d\d$/.test(B.date)&&B.date>=minD?B.date:''};
 // A pick the artist has since removed is forgotten.
 Object.keys(st.picks).forEach(t=>{const g=flav.find(f=>f.t===t);if(!g||!g.items.map(String).includes(st.picks[t]))delete st.picks[t]});
 const save=()=>write(key,{idea:st.idea,pins:st.pins,picks:st.picks,done:st.done});
 const $1=(s,r)=>(r||document).querySelector(s),$$=(s,r)=>[...(r||document).querySelectorAll(s)];
 const el=(h)=>{const d=document.createElement('div');d.innerHTML=h.trim();return d.firstElementChild};
 const kind=g=>/fill/i.test(g.t)?'fill':/frost|icing|ganache|glaze|topping|drip/i.test(g.t)?'top':'cake';
 const extra=(g,n)=>{const p=FP&&g.p&&typeof g.p==='object'?+g.p[n]||0:0;return p>0?p:0},per=g=>g.u==='tier'?' per Tier':g.u==='dozen'?' per Dozen':'';
 const day=d=>new Date(d+'T12:00').toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric'});
 const picked=()=>flav.filter(g=>st.picks[g.t]).map(g=>({g,k:kind(g),n:st.picks[g.t]})).sort((a,b)=>['cake','fill','top'].indexOf(a.k)-['cake','fill','top'].indexOf(b.k));

 // What goes to the order form. It takes one short note, so the parts are added while they fit.
 const note=()=>{const lc=t=>t===t.toUpperCase()?t:t.toLowerCase(),P=picked(),parts=[];
  const c=P.find(p=>p.k==='cake'),f=P.find(p=>p.k==='fill'),noun=MK?WD('cakes'):'cake';
  let s=c?(new RegExp(noun.replace(/s$/,'')+'s?\\b','i').test(c.n)?lc(c.n):`${lc(c.n)} ${noun}`):'';if(f)s=`${s||WD('a cake')} with ${lc(f.n)}`;
  // The kind of cake picked on the order card.
  const sel=document.querySelector('#tk-s-o'),o=sel?sel.value:String(read(base).o||'');
  if(o)parts.push(s?`I'd like ${s}, like your ${o}.`:`I'd like something from your ${o}.`);else if(s)parts.push(`I'd like ${s}.`);
  if(st.idea.trim())parts.push(`Idea: ${st.idea.trim()}.`);
  P.filter(p=>p!==c&&p!==f).forEach(p=>parts.push(`${p.g.t}: ${p.n}.`));
  const pins=st.pins.map(p=>p.t).filter(Boolean);if(pins.length)parts.push(`Pinned: ${pins.join(', ')}.`);
  let out=parts.join(' ');if(out&&!/^i'd like/i.test(out))out=`I'd like ${WD('a cake')}. ${out}`;
  // Too long for the form: stop at the last whole word.
  return out.length>MAX?out.slice(0,MAX+1).replace(/\s+\S*$/,'').slice(0,MAX):out};
 // A pinned photo goes along: by name on the website's own form, with its picture's signed link on the plain form.
 const addPin=(u,own)=>{const p=st.pins[0];if(!p||!p.t||u.searchParams.has('like'))return;u.searchParams.set('like',p.t);if(own)u.searchParams.set('pic',p.p);else{const i=x.signed(p.p);if(/^https:/.test(i||''))u.searchParams.set('img',i)}};
 // Built from the link as the site wrote it, so a changed or removed choice never lingers.
 const orderLink=(h,own)=>{const u=new URL(h,location.href),add=(k,v)=>{if(v&&!u.searchParams.has(k))u.searchParams.set(k,v)};add('date',st.date);add('guests',st.g);add('slice',note());addPin(u,own);return u.href};
 const url=(d,g)=>{const u=new URL(showForm?href({v:'order'}):reqUrl,location.href);Object.entries({date:d,guests:g,slice:note()}).forEach(([k,v])=>{if(v)u.searchParams.set(k,v)});addPin(u,showForm);return u.href};

 /* ---- the order slip ---- */
 const slipRows=()=>[st.date&&['Date',day(st.date)],st.g&&['Guests',st.g],st.idea.trim()&&['Idea',st.idea.trim()],...picked().map(p=>[p.g.t,p.n+(extra(p.g,p.n)?` (+${money(extra(p.g,p.n))}${per(p.g)})`:'')])].filter(Boolean);
 const fillSlip=s=>{const rows=slipRows(),go=s.dataset.go!=='0'&&S.accepting;
  s.innerHTML=`<h3>My ${esc(WD('Cake'))} Order Slip</h3>${rows.length||st.pins.length?`<dl>${rows.map(([k,v])=>`<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>${st.pins.length?`<ul>${st.pins.map((p,i)=>`<li><span>${esc(p.t||'Pinned Photo')}</span><button type="button" data-unpin="${i}" aria-label="Remove ${esc(p.t||'pinned photo')}">✕</button></li>`).join('')}</ul>`:''}`:'<p>Nothing picked yet.</p>'}${go?`<a class="rb-go" href="${esc(showForm?href({v:'order'}):reqUrl)}">${WD('Request a Cake')}</a>`:''}`;
  if(s.dataset.quiet!==undefined)s.hidden=!st.pins.length};
 const slip=a=>{const s=el(`<aside class="rb-slip" aria-live="polite"${a||''}></aside>`);fillSlip(s);return s};
 const refresh=()=>{$$('.rb-slip').forEach(fillSlip);
  $$('[data-pin]').forEach(b=>{const on=st.pins.some(p=>p.p===b.dataset.pin);b.setAttribute('aria-pressed',String(on));b.textContent=on?'Pinned to My Quote':'Pin to My Quote'});
  $$('.rb-pick').forEach(b=>b.setAttribute('aria-pressed',String(st.picks[b.dataset.g]===b.dataset.n)))};

 /* ---- photos that flip ---- */
 const cats=new Map((x.photos||[]).map(p=>[p.path||p.thumb,String(p.cat||p.event||'').trim()]));
 const back=(path,title,cat,view)=>`<div class="rb-face rb-bk" inert>${cat?`<p class="rb-cat">${esc(cat)}</p>`:''}${title?`<p class="rb-ttl">${esc(title)}</p>`:''}${S.accepting?`<button type="button" class="rb-pin" data-pin="${esc(path)}" data-t="${esc(title)}" aria-pressed="false">Pin to My Quote</button>`:''}${view}<button type="button" class="rb-turn" data-turn>Flip Back</button></div>`;
 const flipHome=b=>{const path=b.dataset.hero,title=b.dataset.ht||'',card=b.closest('[data-card]'),h=card&&$1('h2',card),cat=cats.get(path)||(card&&/^cakes-/.test(card.dataset.card)?h.textContent:'');
  const d=el(`<div class="${esc(b.className)} rb-card" style="${esc(b.getAttribute('style')||'')}"><div class="rb-in"><button type="button" class="rb-face rb-fr" aria-label="Turn over ${esc(title||WD('this cake'))}">${b.innerHTML}</button>${back(path,title,cat,`<button type="button" class="rb-view" data-hero="${esc(path)}" data-ht="${esc(title)}">View Larger</button>`)}</div></div>`);b.replaceWith(d)};
 const flipGrid=f=>{const b=$1('button[data-i]',f);if(!b||f.classList.contains('rb-card'))return;const img=$1('img',b),t=$1('figcaption strong',f),s=$1('figcaption span',f),path=img&&img.dataset.cover||'',title=t?t.textContent:'',cat=cats.get(path)||(s?s.textContent:'');
  f.classList.add('rb-card');const i=b.dataset.i,label=b.getAttribute('aria-label')||'';b.removeAttribute('data-i');b.className='rb-face rb-fr';b.setAttribute('aria-label','Turn over '+(title||label||WD('this cake')));
  const cap=$1('figcaption',f);if(cap)b.append(cap);const d=el('<div class="rb-in"></div>');d.append(b);d.append(el(back(path,title,cat,`<button type="button" class="rb-view" data-i="${esc(i)}">View Larger</button>`)));f.append(d)};
 const turn=(card,on)=>{card.classList.toggle('rb-on',on);const f=$1('.rb-fr',card),b=$1('.rb-bk',card);f.inert=on;b.inert=!on;(on?$1('button',b):f).focus({preventScroll:true})};

 /* ---- flavor cards with ink stamps ---- */
 const STAMP='<svg viewBox="0 0 64 64" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="32" cy="32" r="29" stroke-dasharray="2 4"/><path d="M14 40c10 8 26 8 36 0M32 46V20"/><path d="M32 30c-9 1-14-4-14-10 8-1 14 3 14 10ZM32 37c9 1 14-4 14-10-8-1-14 3-14 10ZM32 21c-5-4-5-10 0-14 5 4 5 10 0 14Z"/></svg>';
 const stampList=(box,g)=>{box.classList.add('rb-index');$$('li',box).forEach(li=>{const own=li.querySelector('span')||li,t=[...own.childNodes].find(n=>n.nodeType===3),n=t?t.textContent.trim():'';if(!n||!g.items.map(String).includes(n))return;
   const b=el(`<button type="button" class="rb-pick" aria-pressed="false"></button>`);b.dataset.g=g.t;b.dataset.n=n;while(li.firstChild)b.append(li.firstChild);
   b.append(el(`<i class="rb-stamp">${STAMP}<b>Picked</b></i>`));if(extra(g,n))b.append(el(`<i class="rb-badge">+${money(extra(g,n))} Extra${per(g)}</i>`));li.append(b)})};
 const setSelect=g=>{const k=kind(g)==='fill'?'f':'c',s=$1(`select[data-k="${k}"]`);if(!s)return;const v=st.picks[g.t]||'';if([...s.options].some(o=>o.value===v)&&(v||g.items.map(String).includes(s.value))){s.value=v;s.dispatchEvent(new Event('input',{bubbles:true}))}};

 /* ---- the lines under You Bring ---- */
 const guestList=()=>{let L=MK?[]:[...new Set(serv.map(z=>+z.s))].sort((a,b)=>a-b).slice(0,10);if(L.length<3)L=[10,20,30,50,75,100];if(st.g&&!L.includes(st.g))L=[...L,st.g].sort((a,b)=>a-b);return L};
 const scratch=ul=>{const f=el(`<div class="rb-pad"><label>A Party Date<input type="date" data-rb="date" min="${esc(minD)}" value="${esc(st.date)}"></label><label>A Guest Count<select data-rb="g"><option value="">pick a number</option>${guestList().map(n=>`<option value="${n}"${n===st.g?' selected':''}>about ${n} guests</option>`).join('')}</select></label><label>One Good Idea<input type="text" data-rb="idea" maxlength="60" autocomplete="off" placeholder="your theme" value="${esc(st.idea)}"></label></div>`);ul.replaceWith(f)};
 // Writes into the order card's blank too, so the price and the saved answers follow.
 const toBlank=(k,v)=>{const i=$1(k==='g'?'#tk-g':'#tk-d');if(i){i.value=v;i.dispatchEvent(new Event('input',{bubbles:true}))}else{const o=read(base);o[k]=v;write(base,o)}};

 /* ---- review postcards ---- */
 const cards=()=>{const L=revs.filter(r=>r.body).slice(0,10);if(!L.length)return null;
  const s=el(`<section class="rb-post" aria-label="Customer notes"><div class="rb-stack">${L.map((r,i)=>`<blockquote${i?' inert':' class="on"'}><p>${esc(r.body)}</p><footer><b>${esc(r.name||'')}</b>${r.cake?`<small>${esc(r.cake)}</small>`:''}</footer></blockquote>`).join('')}</div>${L.length>1?`<div class="rb-row"><p role="status">1 of ${L.length}</p><button type="button" data-next>Next Postcard</button></div>`:''}</section>`);return s};
 const next=p=>{const L=$$('blockquote',p),i=(L.findIndex(q=>q.classList.contains('on'))+1)%L.length;L.forEach((q,n)=>{q.classList.toggle('on',n===i);q.inert=n!==i});const r=$1('[role=status]',p);if(r)r.textContent=`${i+1} of ${L.length}`};

 /* ---- the reference sheet: the artist's sizes, care words and allergens ---- */
 const know=C.know&&typeof C.know==='object'?C.know:{},care=(Array.isArray(know.care)?know.care:[]).filter(c=>c&&String(c.b||'').trim()).slice(0,8),al=know.al&&typeof know.al==='object'?know.al:{},alB=String(al.body||'').trim(),alH=(Array.isArray(al.has)?al.has:[]).map(String).filter(Boolean).slice(0,16);
 const DIAG='<figure><svg viewBox="0 0 200 200" role="img" aria-label="Cutting diagram: a round cake seen from above, cut into straight strips and then pieces"><circle cx="100" cy="100" r="92" fill="var(--band)" stroke="var(--ink)" stroke-width="2"/><g stroke="var(--ink)" stroke-width="1.5" stroke-dasharray="6 5" fill="none"><path d="M46 26v148M82 11v178M118 11v178M154 26v148"/><path d="M14 72h32M14 128h32M46 62h36M46 100h36M46 138h36M82 48h36M82 82h36M82 118h36M82 152h36M118 62h36M118 100h36M118 138h36M154 72h32M154 128h32"/></g></svg><figcaption>Cutting Diagram</figcaption></figure>';
 // General cutting facts, the same as the Cake Guides page. They go when the artist hides the guides.
 const TIPS='<h4 class="rb-th">Slicing Tips</h4><ul class="rb-tips"><li>Take out all dowels, straws and toppers before slicing.</li><li>Cut straight across in strips about 2 inches wide, then cut each strip into pieces.</li><li>Wipe the knife clean between cuts.</li></ul>';
 const sheet=()=>{const sizes=MK?[]:serv.slice().sort((a,b)=>a.s-b.s).slice(0,10),T=[];
  if(sizes.length)T.push(['Sizes and Slicing',`<div class="rb-cut">${DIAG}<ul>${sizes.map(z=>`<li><b>${esc(String(z.n).replace(/"/g,'″'))}</b><span>feeds ${+z.s}</span></li>`).join('')}</ul></div>${VIEWS.guides?TIPS:''}`]);
  if(care.length||alB||alH.length)T.push(['Care',`${care.length?`<ul class="rb-check">${care.map((c,i)=>`<li><label><input type="checkbox" data-care="${i}"${st.done.includes(String(c.n||c.b))?' checked':''}><span>${c.n?`<b>${esc(c.n)}</b>`:''}${esc(c.b)}</span></label></li>`).join('')}</ul>`:''}${alB||alH.length?`<div class="rb-al"><h4>Allergens</h4>${alB?`<p>${esc(alB)}</p>`:''}${alH.length?`<p>${alH.map(esc).join(', ')}</p>`:''}</div>`:''}`]);
  if(!T.length)return null;
  return el(`<section class="rb-sheet"><h3>Kitchen Reference</h3>${T.length>1?`<div class="rb-tabs2" role="group" aria-label="Reference pages">${T.map((t,i)=>`<button type="button" data-sheet="${i}" aria-pressed="${!i}">${t[0]}</button>`).join('')}</div>`:''}${T.map((t,i)=>`<div class="rb-pg"${i?' hidden':''}>${t[1]}</div>`).join('')}${VIEWS.guides?`<p class="rb-more"><a href="${esc(href({v:'guides'}))}">Open ${esc(x.guides||'Cake Guides')}</a></p>`:''}</section>`)};

 /* ---- questions as sticky notes ---- */
 const noteList=ul=>{$$(':scope>li',ul).forEach(li=>{const h=$1('h3',li),p=$1('p',li);if(!h||!p)return;const d=el('<details><summary></summary><div class="rb-ans"></div></details>');d.firstElementChild.append(h);d.lastElementChild.append(p);li.append(d)});ul.classList.add('rb-notes')};

 /* ---- inner pages get the same folder tabs and pager ---- */
 const binder=()=>{const main=$1('#app main'),panel=$1('#drawer .panel');if(!main||!panel)return;
  const seen=new Set(),L=$$('a[href]:not(.dbtn)',panel).filter(a=>{const h=a.getAttribute('href');return !seen.has(h)&&seen.add(h)}).map(a=>({h:a.getAttribute('href'),t:a.textContent,c:a.hasAttribute('aria-current')}));if(L.length<2)return;
  main.before(el(`<nav class="rb-folder" aria-label="Pages"><div>${L.map(a=>`<a href="${esc(a.h)}"${a.c?' aria-current="page"':''}>${esc(a.t)}</a>`).join('')}</div></nav>`));
  const i=L.findIndex(a=>a.c);if(i<0)return;const p=L[(i-1+L.length)%L.length],n=L[(i+1)%L.length];
  main.after(el(`<nav class="rb-pager" aria-label="Previous and next page"><a href="${esc(p.h)}">← ${esc(p.t)}</a><a href="${esc(n.h)}">${esc(n.t)} →</a></nav>`))};
 const center=()=>$$('.rb-folder>div,#tk .tk-row').forEach(row=>{const a=$1('[aria-current]',row);if(!a)return;const r=row.getBoundingClientRect(),b=a.getBoundingClientRect();row.scrollLeft+=b.left-r.left-(r.width-b.width)/2});

 const run=()=>{document.documentElement.classList.add('rb');
  const tk=$1('#tk');
  if(tk){
   const lip=$1('.tk-lip',tk),deck=$1('.tk-cards',tk);if(lip&&deck)deck.after(lip);
   const ul=$1('.tk-ing',tk);if(ul&&S.accepting)scratch(ul);
   $$('button.tk-pr[data-hero]',tk).forEach(b=>{if(/^(cakes|more)/.test(b.closest('[data-card]').dataset.card))flipHome(b)});
   $$('[data-card^="cakes"],[data-card^="more"]',tk).forEach(c=>c.append(slip(' data-quiet')));
   const fl=$1('[data-card="flavors"]',tk);
   if(fl){$$('.tk-flv>.tk-pn',fl).forEach(d=>{const g=flav.find(f=>f.t===$1('h3',d).textContent);if(g&&S.accepting)stampList(d,g)});const w=$1('.tk-flv',fl);if(w&&S.accepting){const h=$1('h2',fl);h.after(slip())}}
   const about=$1('[data-card="baker"]',tk),pc=cards();if(about&&pc){const m=$1('.tk-mail',about);m?m.before(pc):about.append(pc)}
   const know=$1('[data-card="good-to-know"]',tk),sh=know&&sheet();if(sh){const at=$1('.tk-know',know);at?at.before(sh):know.append(sh)}
   $$('.tk-ask',tk).forEach(noteList);
   const form=$1('#tkD',tk);if(form){const hint=$1('.tk-hint',form);
    hint.before(el(`<label class="rb-idea">One Good Idea<input type="text" data-rb="idea" maxlength="60" autocomplete="off" placeholder="your theme" value="${esc(st.idea)}"></label>`));hint.before(slip(' data-go="0"'));
    const bl=read(base);if(st.date&&!$1('#tk-d').value)toBlank('date',st.date);if(st.g&&!bl.g&&!$1('#tk-g').value)toBlank('g',st.g)}
   addEventListener('hashchange',()=>{$$('.rb-card.rb-on').forEach(c=>{c.classList.remove('rb-on');$1('.rb-fr',c).inert=false;$1('.rb-bk',c).inert=true});center()});
  }else{
   binder();
   const grid=$1('#grid');if(grid){const all=()=>{$$('figure.cake',grid).forEach(flipGrid);refresh()};new MutationObserver(()=>{if($$('figure.cake:not(.rb-card)',grid).length)all()}).observe(grid,{childList:true});all();grid.after(slip(' data-quiet'))}
   if(x.v==='flavors'&&S.accepting){const W=$$('#app main .flav');let any=false;W.forEach(d=>{const g=flav.find(f=>f.t===$1('h3',d).textContent);if(g){stampList(d,g);any=true}});if(any)W[0].parentElement.before(slip())}
   const wrap=$1('#app main>.sec .wrap');
   if(x.v==='about'&&wrap){const pc=cards();if(pc)wrap.append(pc)}
   if((x.v==='info'||x.v==='servings')&&wrap){const sh=sheet();if(sh)wrap.append(sh)}
  }
  document.addEventListener('click',e=>{const c=s=>e.target.closest(s);let b;
   if(b=c('.rb-card .rb-fr')){turn(b.closest('.rb-card'),true);return}
   if(b=c('[data-turn]')){turn(b.closest('.rb-card'),false);return}
   if(b=c('[data-pin]')){const p=b.dataset.pin,i=st.pins.findIndex(z=>z.p===p);if(i<0){st.pins.push({p,t:b.dataset.t});if(st.pins.length>6)st.pins.shift()}else st.pins.splice(i,1);save();refresh();return}
   if(b=c('[data-unpin]')){st.pins.splice(+b.dataset.unpin,1);save();refresh();return}
   if(b=c('.rb-pick')){const g=flav.find(f=>f.t===b.dataset.g),n=b.dataset.n;if(st.picks[g.t]===n)delete st.picks[g.t];else st.picks[g.t]=n;save();setSelect(g);refresh();return}
   if(b=c('.rb-post')){if(c('[data-next]')||c('.rb-stack'))next(b);return}
   if(b=c('[data-sheet]')){const s=b.closest('.rb-sheet');$$('[data-sheet]',s).forEach(y=>y.setAttribute('aria-pressed',String(y===b)));$$('.rb-pg',s).forEach((y,i)=>y.hidden=i!==+b.dataset.sheet);return}
   // Every way to the order form carries what was filled in.
   const a=c('a[href]');if(!a)return;const now=a.getAttribute('href');if(a.dataset.rbSet!==now)a.dataset.rbRaw=now;const raw=a.dataset.rbRaw;if(!/[?&]v=order\b|\/request\.html\?/.test(raw))return;
   a.href=orderLink(raw,showForm&&/[?&]v=order\b/.test(raw));a.dataset.rbSet=a.getAttribute('href')},true);
  const input=e=>{const t=e.target,k=t.dataset&&t.dataset.rb;
   if(k){st[k]=k==='g'?(+t.value||''):t.value;$$(`[data-rb="${k}"]`).forEach(o=>{if(o!==t)o.value=t.value});if(k!=='idea')toBlank(k,st[k]);else save();refresh();return}
   const q=t.dataset&&t.dataset.k;
   if(q==='g'||q==='date'){const v=q==='g'?(+t.value>=1&&+t.value<=9999?Math.round(+t.value):''):t.value;st[q]=v;const p=$1(`[data-rb="${q}"]`);if(p){if(q==='g'&&v&&![...p.options].some(o=>+o.value===v))p.add(new Option(`about ${v} guests`,v));p.value=v}refresh()}
   else if(q==='c'||q==='f'){const g=flav.find(g=>g.items.map(String).includes(t.value)&&kind(g)===(q==='f'?'fill':'cake'))||flav.find(g=>g.items.map(String).includes(t.value));if(g)st.picks[g.t]=t.value;else flav.filter(g=>kind(g)===(q==='f'?'fill':'cake')).forEach(g=>delete st.picks[g.t]);save();refresh()}};
  document.addEventListener('input',input);
  document.addEventListener('change',e=>{const t=e.target;if(t.dataset&&t.dataset.care!==undefined){const c=care[+t.dataset.care],id=String(c.n||c.b);st.done=st.done.filter(d=>d!==id);if(t.checked)st.done.push(id);save()}else if(t.dataset&&t.dataset.rb)input(e)});
  // The site re-measures the tab row now and then, which loses its place.
  const row=$1('#tk .tk-row');if(row)new MutationObserver(center).observe(row,{attributes:true,attributeFilter:['style']});addEventListener('resize',center);
  refresh();requestAnimationFrame(center);if(document.fonts)document.fonts.ready.then(center)};
 return{run,url}};
