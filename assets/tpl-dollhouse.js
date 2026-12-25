/* The Dollhouse rooms you can touch (card d29a7116): pantry jars, the mixing bowl, cake stands, staircase frames, the workroom and mantel, brass keys
   and the porch windows. site.html draws every page as before, then this dresses it, using only the artist's own words and data plus plain labels.
   Without this file the earlier Dollhouse pages show. CSS: tpl-dollhouse.css. */
window.DCBDollhouse=function(x){
 const {esc,linkTx,money,href,WD,C,flav,FP,revs,faq,serv,MK,VIEWS,S,showForm,minD,todayS,dayState,slug,DRAFT,reqUrl,likeHref,waitlist}=x,MAX=240;
 const key='dcb-dx-'+slug,R=(()=>{try{return JSON.parse((!DRAFT&&sessionStorage.getItem(key))||'{}')||{}}catch{return{}}})();
 const st={picks:{},size:null,date:/^20\d\d-\d\d-\d\d$/.test(R.date)&&R.date>=minD?R.date:'',g:+R.g>=1&&+R.g<=9999?Math.round(+R.g):''};
 const two=t=>String(t).replace(/["“”]/g,'″').replace(/\s*\+\s*/g,'+');
 const $1=(s,r)=>(r||document).querySelector(s),$$=(s,r)=>[...(r||document).querySelectorAll(s)];
 const el=h=>{const d=document.createElement('div');d.innerHTML=h.trim();return d.firstElementChild};
 const save=()=>{if(!DRAFT)try{sessionStorage.setItem(key,JSON.stringify(st))}catch{}};

 /* ---- what can be picked ---- */
 const kind=t=>/fill/i.test(t)?'fill':/frost|icing|ganache|glaze|cover|topping|drip/i.test(t)?'top':/cake|flavou?r|sponge/i.test(t)?'cake':t;
 const extra=(g,n)=>{const p=FP&&g.p&&typeof g.p==='object'?+g.p[n]||0:0;return p>0?p:0},per=g=>g.u==='tier'?' per Tier':g.u==='dozen'?' per Dozen':'';
 const badge=(g,n)=>extra(g,n)?`+${money(extra(g,n))} Extra${per(g)}`:'';
 const groupOf=(n,label)=>flav.find(g=>g.items.map(String).includes(n)&&(!label||g.t.trim().startsWith(label.replace(/…$/,''))))||flav.find(g=>g.items.map(String).includes(n));
 // A pick the artist has since removed is forgotten.
 Object.entries(R.picks&&typeof R.picks==='object'?R.picks:{}).forEach(([k,p])=>{if(p&&typeof p.n==='string'&&(groupOf(p.n)||p.menu))st.picks[k]={n:p.n,t:String(p.t||''),menu:!!p.menu}});
 if(R.size&&serv.some(z=>two(z.n)===R.size.n))st.size={n:String(R.size.n),s:+R.size.s||0};else if(R.size&&R.size.list&&C.prices===true)st.size={n:String(R.size.n),s:0,list:1};
 const slotKey=(g,n)=>g?kind(g.t):'menu';
 const isPicked=(k,n)=>!!st.picks[k]&&st.picks[k].n===n;
 const ORDER=['cake','fill','top'],picked=()=>Object.entries(st.picks).sort((a,b)=>(ORDER.indexOf(a[0])+1||9)-(ORDER.indexOf(b[0])+1||9));

 /* ---- the order link: built fresh from the link as the site wrote it, so a changed or removed pick never lingers ---- */
 const note=()=>{const lc=t=>t===t.toUpperCase()?t:t.toLowerCase(),c=st.picks.cake,f=st.picks.fill,noun=MK?WD('cakes'):'cake',parts=[];
  let s=c?(new RegExp(noun.replace(/s$/,'')+'s?\\b','i').test(c.n)?lc(c.n):`${lc(c.n)} ${noun}`):'';if(f)s=`${s||WD('a cake')} with ${lc(f.n)}${/fill/i.test(f.n)?'':' filling'}`;
  if(s)parts.push(`I'd like ${s}.`);
  picked().filter(([k])=>k!=='cake'&&k!=='fill').forEach(([,p])=>parts.push(`${p.t||'Pick'}: ${p.n}.`));
  if(st.size)parts.push(`Size: ${st.size.n}${st.size.s?` (serves ${st.size.s})`:''}.`);
  let out=parts.join(' ');if(out&&!/^i'd like/i.test(out))out=`I'd like ${WD('a cake')}. ${out}`;
  // Too long for the form: stop at the last whole word.
  return out.length>MAX?out.slice(0,MAX+1).replace(/\s+\S*$/,'').slice(0,MAX):out};
 const orderLink=h=>{const u=new URL(h,location.href),add=(k,v)=>{if(v&&!u.searchParams.has(k))u.searchParams.set(k,v)};add('date',st.date);add('guests',st.g);add('slice',note());return u.href};
 const goUrl=()=>showForm?href({v:'order'}):reqUrl;

 /* ---- the mixing bowl ---- */
 const BOWL='<svg viewBox="0 0 64 48" aria-hidden="true"><path d="M44 4l-9 20" stroke="#b98a4a" stroke-width="4" stroke-linecap="round"/><path d="M4 18h56c0 16-12 27-28 27S4 34 4 18z" fill="#f4d9d2" stroke="#8a3b52" stroke-width="2.5"/><path d="M2 18h60" stroke="#8a3b52" stroke-width="4" stroke-linecap="round"/><path d="M11 27c6 4 36 4 42 0" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg>';
 const slots=()=>{const want=[['cake','Cake',/./],['fill','Filling',/./],['top','Frosting',/./]].filter(([k])=>flav.some(g=>kind(g.t)===k)||st.picks[k]);
  const rows=want.map(([k,t])=>[k,t]).concat(picked().filter(([k])=>!ORDER.includes(k)).map(([k,p])=>[k,p.t||'Pick']));
  return rows.map(([k,t])=>{const p=st.picks[k],g=p&&!p.menu&&groupOf(p.n),b=g?badge(g,p.n):'';return `<div class="${p?'on':''}"><dt>${esc(t)}</dt><dd>${p?`<span>${esc(p.n)}${b?` <i class="dx-ex">${esc(b)}</i>`:''}</span><button type="button" data-out="${esc(k)}" aria-label="Take ${esc(p.n)} out">✕</button>`:'<em>Pick a jar</em>'}</dd></div>`}).join('')
   +(st.size?`<div class="on"><dt>Size</dt><dd><span>${esc(st.size.n)}</span><button type="button" data-out="size" aria-label="Take ${esc(st.size.n)} out">✕</button></dd></div>`:'')};
 const bowl=()=>el(`<aside class="dx-bowl"><h3>${BOWL}<span>Baker’s Mixing Bowl</span></h3><dl aria-live="polite">${slots()}</dl><a class="btn" href="${esc(goUrl())}">${WD('Request a Cake')}</a></aside>`);
 const refresh=()=>{$$('.dx-bowl dl').forEach(d=>d.innerHTML=slots());
  $$('.dx-jar').forEach(b=>b.setAttribute('aria-pressed',String(isPicked(b.dataset.k,b.dataset.n))));
  $$('.dx-size').forEach(b=>b.setAttribute('aria-pressed',String(!!st.size&&st.size.n===b.dataset.size)));
  const knock=$1('.dx-knock');if(knock)knock.classList.toggle('on',!!(st.date||st.g))};
 const jarData=(b,k,n,t,menu)=>{b.classList.add('dx-jar');b.dataset.k=k;b.dataset.n=n;b.dataset.t=t;if(menu)b.dataset.menu='1';b.setAttribute('aria-pressed','false')};

 /* ---- pantry jars on the shelves ---- */
 const jars=()=>{const sv=$1('.dh-kit .sv');if(!sv||!S.accepting)return;
  $$('li',sv).forEach(li=>{if($1('.dx-jar',li))return;const span=$1('b span',li),n=span&&(span.title||span.textContent),label=li.closest('.gp').getAttribute('aria-label'),g=n&&groupOf(n,label);
   const b=el('<button type="button"></button>');jarData(b,slotKey(g,n),n,g?g.t:label,!g);
   while(li.firstChild)b.append(li.firstChild);
   b.append(el('<img class="dx-lid" src="/assets/dollhouse/jar.webp" alt="">'));const bd=g&&badge(g,n);if(bd){b.append(el(`<i class="dx-ex">${esc('+'+money(extra(g,n)))}</i>`));b.setAttribute('aria-label',`${n}, ${bd}`)}
   li.append(b)})};
 // The extra cost is spelled out under each shelf, so a small jar tag is never the only explanation.
 const shelfNotes=()=>{if(S.accepting)$$('.dh-kit .gp').forEach(gp=>{if($1('.dx-note',gp))return;const g=flav.find(g=>g.t.trim().startsWith(gp.getAttribute('aria-label').replace(/…$/,'')));if(!g)return;const L=g.items.map(String).filter(n=>extra(g,n));if(!L.length)return;
   const same=L.every(n=>extra(g,n)===extra(g,L[0]));gp.append(el(`<p class="dx-note">${same?`Jars tagged ${esc('+'+money(extra(g,L[0])))} cost extra${esc(per(g).toLowerCase())}.`:`Tagged jars cost extra${esc(per(g).toLowerCase())}.`}</p>`))})};

 /* ---- the flavors page: the same jars, one row each ---- */
 const flavPage=()=>{const W=$$('#app main .flav');let first=null;W.forEach(d=>{const h=$1('h3',d),g=h&&flav.find(f=>f.t===h.textContent);if(!g||!S.accepting||d.closest('.plist'))return;first=first||d;
   $$('li',d).forEach(li=>{const own=li.querySelector('span')||li,t=[...own.childNodes].find(n=>n.nodeType===3),n=t?t.textContent.trim():'';if(!n||!g.items.map(String).includes(n))return;
    const b=el('<button type="button"></button>');jarData(b,slotKey(g,n),n,g.t);while(li.firstChild)b.append(li.firstChild);b.append(el('<i class="dx-in">In the Bowl</i>'));li.append(b)})});
  if(first){const w=first.closest('.flavs')||first;w.before(bowl())}};

 /* ---- sizes: cake stands in the dining room, and the rows on How Much Cake ---- */
 const sizeData=(b,n,s,list)=>{b.classList.add('dx-size');b.dataset.size=n;b.dataset.s=s||'';if(list)b.dataset.list='1';b.setAttribute('aria-pressed','false')};
 const stands=()=>{const din=$1('.dh-din');if(!din||!S.accepting)return;
  $$('.ck>li',din).forEach(li=>{const n=two($1('.tc b',li).textContent),z=serv.find(z=>two(z.n)===n),b=el('<button type="button"></button>');sizeData(b,n,z?+z.s:0,!z);while(li.firstChild)b.append(li.firstChild);li.append(b)});
  $$('.mc li',din).forEach(li=>{const n=two($1('b',li).textContent),b=el('<button type="button"></button>');sizeData(b,n,0,1);while(li.firstChild)b.append(li.firstChild);li.append(b)});
  if(!$1('.dx-size',din))return;
  const carry=el(`<a class="dx-carry" href="${esc(goUrl())}">Carry Selections to Request a Cake</a>`);($1('.mc',din)||$1('.ck',din)).before(carry)};
 const servRows=()=>{const out=$1('#servOut');if(!out||!S.accepting)return;$$('.servrow',out).forEach(r=>{if(r.classList.contains('dx-size'))return;const n=two($1('b',r).textContent),z=serv.find(z=>two(z.n)===n);
   sizeData(r,n,z?+z.s:0,!z);r.setAttribute('role','button');r.tabIndex=0});refresh()};

 /* ---- staircase frames open in the parlor (the gallery keeps the site's own photo viewer) ---- */
 const info=new Map((x.photos||[]).map(p=>[p.path||p.thumb,p]));
 let dlg=null;
 const openCake=(path,title,img,from)=>{const p=info.get(path)||{},cat=String(p.cat||p.event||'').trim();
  if(!dlg){dlg=el('<dialog class="dx-dlg" aria-labelledby="dxT"></dialog>');document.body.append(dlg);dlg.addEventListener('click',e=>{if(e.target===dlg||e.target.closest('[data-shut]'))dlg.close()})}
  const like=S.accepting?likeHref(title,path,x.signed(path)):'';
  dlg.innerHTML=`<div class="dx-card"><button type="button" data-shut aria-label="Close">✕</button><div class="dx-ph"><img src="${esc(img)}" alt="${esc(title||WD('Cake'))}"></div><div class="dx-tx">${cat?`<p class="dx-cat">${esc(cat)}</p>`:''}<h2 id="dxT">${esc(title||WD('This Cake'))}</h2>${like?`<a class="btn" href="${esc(like)}">Request a Similar ${WD('Cake')}</a>`:''}</div></div>`;
  const go=$1('.btn',dlg);if(go)go.addEventListener('click',()=>x.like());x.seen(path);
  dlg.onclose=()=>{if(from&&from.isConnected)from.focus({preventScroll:true})};dlg.showModal()};
 const frames=()=>{$$('.dh-up button.dh-fr').forEach(b=>{const p=b.dataset.hero;if(!p||/^stock\//.test(p)||b.disabled)return;b.dataset.dx=p;b.dataset.dxt=b.dataset.ht||'';b.removeAttribute('data-hero');b.setAttribute('aria-haspopup','dialog')})};

 /* ---- the workroom: the story, or the artist's own care words and allergens ---- */
 const know=C.know&&typeof C.know==='object'?C.know:{},care=(Array.isArray(know.care)?know.care:[]).filter(c=>c&&String(c.b||'').trim()).slice(0,8),al=know.al&&typeof know.al==='object'?know.al:{},alB=String(al.body||'').trim(),alH=(Array.isArray(al.has)?al.has:[]).map(String).filter(Boolean).slice(0,16);
 const hasNotes=!(C.hide||[]).includes('guides')&&!!(care.length||alB||alH.length);
 const notes=()=>`${care.map(c=>`<p>${c.n?`<b>${esc(c.n)}</b> `:''}${esc(c.b)}</p>`).join('')}${alB||alH.length?`<p><b>Allergens</b> ${esc([alB,alH.join(', ')].filter(Boolean).join(' '))}</p>`:''}`;
 // The story's parts move into the first page; the heading stays above the two buttons.
 const tabs=(box,keep)=>{if(!hasNotes||!box)return;const story=el('<div class="dx-pg"></div>');[...box.childNodes].filter(n=>!(n.nodeType===1&&n.matches(keep))).forEach(n=>story.append(n));
  const nb=el(`<div class="dx-pg dx-notes" hidden>${notes()}</div>`);box.append(el('<div class="dx-tabs" role="group" aria-label="Story or kitchen notes"><button type="button" data-tab="0" aria-pressed="true">Story</button><button type="button" data-tab="1" aria-pressed="false">Kitchen Notes</button></div>'),story,nb)};

 /* ---- the mantel: reviews in a gold frame, with dots ---- */
 const mantel=()=>{const pa=$1('.dh-pa'),qs=pa&&$1('.qs',pa);if(!qs)return;const Q=$$('blockquote',qs);
  Q.forEach(q=>{const f=$1('footer',q);if(!f)return;const t=f.textContent,r=revs.find(r=>r.cake&&t===[r.name,r.cake].filter(Boolean).join(', '));f.textContent=r?String(r.name||''):t;if(r)q.append(el(`<p class="dx-tag">${esc(r.cake)}</p>`))});
  const m=el('<div class="dx-mantel"></div>');qs.before(m);m.append(qs);
  if(Q.length<2)return;const old=$1('.nx',pa),nx=old.cloneNode(true);old.remove();
  const dots=el(`<div class="dx-dots" role="group" aria-label="Reviews">${Q.map((q,i)=>`<button type="button" aria-label="Review ${i+1} of ${Q.length}" aria-pressed="${!i}"></button>`).join('')}</div>`);m.append(dots,nx);
  const show=i=>{Q.forEach((q,n)=>q.hidden=n!==i);$$('button',dots).forEach((b,n)=>b.setAttribute('aria-pressed',String(n===i)));dispatchEvent(new Event('dhfit'))};
  nx.addEventListener('click',()=>show((Q.findIndex(q=>!q.hidden)+1)%Q.length));$$('button',dots).forEach((b,i)=>b.addEventListener('click',()=>show(i)))};

 /* ---- the front hall: brass keys on hooks ---- */
 const KEY='<svg class="dx-key" viewBox="0 0 40 80" aria-hidden="true"><path d="M20 0v9" stroke="#e4bb62" stroke-width="3" stroke-linecap="round"/><g class="sw" fill="none" stroke="#d9ab52" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><circle cx="20" cy="22" r="11"/><path d="M20 33v40M20 60h10M20 71h13"/><path d="M15 17a7 7 0 0 1 6-3" stroke="#fff2c4" stroke-width="2.5"/></g></svg>';
 const keys=()=>{const bd=$1('.dh-bl .bd');if(!bd)return;const Q=faq.slice(0,5);bd.className='bd dx-keys';
  bd.innerHTML=`<div class="dx-rail" role="group" aria-label="Questions">${Q.map((f,i)=>`<button type="button" data-key="${i}" aria-pressed="${!i}" aria-controls="dxA${i}" aria-label="${esc(f.q)}">${KEY}<span aria-hidden="true">${esc(f.q)}</span><em aria-hidden="true">${i+1}</em></button>`).join('')}</div>`
   +Q.map((f,i)=>`<div class="dx-ans" id="dxA${i}"${i?' hidden':''}><h3>${esc(f.q)}</h3><p>${linkTx(String(f.a).trim()).replace(/\n+/g,'<br>')}</p></div>`).join('');
  const go=bd.parentElement.querySelector('.go a');if(go&&faq.length<=5)go.parentElement.remove()};
 const faqPage=()=>{$$('#app main details.pol summary').forEach(s=>s.prepend(el(KEY)))};

 /* ---- the porch windows ---- */
 const porch=()=>{const end=$1('.dh-end');if(!end||!S.accepting)return;end.classList.add('dx-porch');
  const f=el(`<div class="dx-wins"><label class="dx-win l"><span>Event Date</span><input type="date" id="dxDate" min="${esc(minD)}" value="${esc(st.date)}"></label><label class="dx-win r"><span>Guest Count</span><input type="number" id="dxGuests" min="1" max="9999" inputmode="numeric" placeholder="Like 40" value="${esc(st.g)}"></label><p class="dx-say" role="status" aria-live="polite" hidden></p></div>`);
  $1('.im',end).after(f);f.after(el('<svg class="dx-knock" viewBox="0 0 40 44" aria-hidden="true"><circle cx="20" cy="7" r="6" fill="#c9973f"/><circle cx="20" cy="25" r="15" fill="none" stroke="#8a5a1c" stroke-width="6"/><circle cx="20" cy="25" r="15" fill="none" stroke="#e9c675" stroke-width="3"/></svg>'));
  const say=$1('.dx-say',f),check=()=>{const d=st.date,s=d?dayState(d):'';const t=s==='soon'?(d<todayS?'That day has passed. Pick another day.':`The first day you can pick is ${new Date(minD+'T12:00').toLocaleDateString(undefined,{month:'long',day:'numeric'})}.`):s==='closed'?'That day is closed. Pick another day.':s==='full'?`That day is booked.${waitlist?' You can still join the waitlist on the order form.':''}`:'';say.textContent=t;say.hidden=!t};
  f.addEventListener('input',e=>{const t=e.target;if(t.id==='dxDate')st.date=/^20\d\d-\d\d-\d\d$/.test(t.value)&&t.value>=todayS?t.value:'';else st.g=+t.value>=1&&+t.value<=9999?Math.round(+t.value):'';save();refresh();
   const k=$1('.dx-knock');if((st.date||st.g)&&k){k.classList.remove('rap');void k.getBoundingClientRect();k.classList.add('rap')}});
  f.addEventListener('change',check);check()};

 /* ---- on a wide screen the bowl sits in the dining room, in the space beside the taller kitchen ---- */
 const seat=()=>{const din=$1('.dh-din'),kit=$1('.dh-kit'),b=$1('.dx-bowl'),carry=din&&$1('.dx-carry',din);if(!b||!kit||!carry)return;const mq=matchMedia('(min-width:700px)');
  const move=()=>{const w=mq.matches;if(w)carry.after(b);else $1('.go',kit).after(b);carry.hidden=w;$1('.btn',b).textContent=w?'Carry Selections to Request a Cake':WD('Request a Cake')};
  move();if(mq.addEventListener)mq.addEventListener('change',()=>{move();dispatchEvent(new Event('dhfit'))})};

 /* ---- built-in lines that would speak for the baker are dropped or made plain; the artist's own words are never touched ---- */
 const plain=()=>{const swap=(s,was,now)=>$$(s).forEach(n=>{const w=document.createTreeWalker(n,NodeFilter.SHOW_TEXT);let t;while((t=w.nextNode()))if(t.data.includes(was))t.data=t.data.replace(was,now);if(!n.textContent.trim())n.remove()});
  swap('.ctaband p.muted','Share your celebration details and get a personal quote.','');
  if(!C.ordI)swap('.pagehead p','Share your celebration details, and you’ll get a personal quote once the date is checked.','');
  swap('.pagehead p','Real messages from happy customers. Tap one to read it bigger.','Tap a message to read it bigger.');
  swap('.sec p.muted','Dates fill up fast. ','');swap('.sec p.muted',' Your final size gets confirmed with your quote.','');
  if(!waitlist){swap('.sec p.muted','Booked dates can still join the waitlist on the order form.','');swap('.calkey span','Booked (Join the Waitlist)','Booked')}
  swap('.signup p.muted','Holiday dates, pre-orders and new treats, straight to your inbox.','Get email updates.');
  swap('.osteps span','Tell me the date, guest count and the look you love.','The date, guest count and look.');swap('.osteps span','I check the date and send a personal price.','A price for your cake.');swap('.osteps span','Your date is held once the deposit is paid.','Confirm your date.')};

 const run=()=>{document.documentElement.classList.add('dhx');
  if($1('.dh-kit')){jars();shelfNotes();const kit=$1('.dh-kit');if(S.accepting)$1('.go',kit).after(bowl());
   const sv=$1('.sv',kit);new MutationObserver(()=>{jars();shelfNotes();refresh()}).observe(sv,{childList:true})}
  stands();seat();plain();frames();tabs($1('.dh-wk .me .t'),'h2');mantel();keys();porch();
  if(x.v==='flavors')flavPage();
  if(x.v==='faq')faqPage();
  if(x.v==='about')tabs($1('#app main .about'),'h2');
  if(x.v==='servings'&&$1('#servOut')){const out=$1('#servOut');new MutationObserver(servRows).observe(out,{childList:true});servRows();if(S.accepting)out.after(bowl())}
  if(x.v==='reviews')$$('#app main .rev').forEach(a=>{const m=a.lastElementChild,r=revs.find(r=>r.cake&&m.textContent.includes(r.cake)&&m.textContent.includes(r.name||''));if(!r)return;m.textContent=m.textContent.split(' · ').filter(t=>t!==r.cake).join(' · ');a.append(el(`<p class="dx-tag">${esc(r.cake)}</p>`))});
  // Frames on the staircase open the parlor card. Every way to the order form carries what was picked.
  const link=e=>{const a=e.target.closest&&e.target.closest('a[href]');if(!a)return;const now=a.getAttribute('href');if(a.dataset.dxSet!==now)a.dataset.dxRaw=now;const raw=a.dataset.dxRaw;if(!/[?&]v=order\b|\/request\.html\?/.test(raw))return;a.href=orderLink(raw);a.dataset.dxSet=a.getAttribute('href')};
  document.addEventListener('auxclick',link,true);document.addEventListener('contextmenu',link,true);
  document.addEventListener('click',e=>{const c=s=>e.target.closest(s);let b;
   if(b=c('.dh-up [data-dx]')){openCake(b.dataset.dx,b.dataset.dxt,($1('img',b)||{}).currentSrc||'',b);return}
   if(b=c('.dx-jar')){const k=b.dataset.k,n=b.dataset.n;if(isPicked(k,n))delete st.picks[k];else st.picks[k]={n,t:b.dataset.t,menu:!!b.dataset.menu};save();refresh();return}
   if(b=c('.dx-size')){const n=b.dataset.size;st.size=st.size&&st.size.n===n?null:{n,s:+b.dataset.s||0,list:b.dataset.list?1:0};save();refresh();return}
   if(b=c('[data-out]')){const k=b.dataset.out;if(k==='size')st.size=null;else delete st.picks[k];save();refresh();return}
   if(b=c('[data-tab]')){const box=b.closest('.dx-tabs').parentElement;$$('[data-tab]',box).forEach(y=>y.setAttribute('aria-pressed',String(y===b)));$$('.dx-pg',box).forEach((y,i)=>y.hidden=i!==+b.dataset.tab);dispatchEvent(new Event('dhfit'));return}
   if(b=c('[data-key]')){const box=b.closest('.dx-keys');$$('[data-key]',box).forEach(y=>y.setAttribute('aria-pressed',String(y===b)));$$('.dx-ans',box).forEach((y,i)=>y.hidden=i!==+b.dataset.key);return}
   link(e)},true);
  document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches&&e.target.matches('.servrow.dx-size')){e.preventDefault();e.target.click()}});
  refresh();dispatchEvent(new Event('dhfit'))};
 return{run}};
