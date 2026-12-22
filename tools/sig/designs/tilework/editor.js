/* The artist's editor and the customer preview around DCBTile. Everything stays in this browser; nothing is published or sent. */
{
const T=DCBTile,D=TILE_DATA,{esc,has,SEC,PAGES}=T,$=q=>document.querySelector(q),clone=o=>JSON.parse(JSON.stringify(o)),KEY='dcb-tilework-1';
const form0=()=>({photos:[]}),ui={cat:'',menu:0,faq:0,pick:{},guests:24,form:form0(),sent:false,err:''};
let S=D.sample(),view='edit',tab='sections',open='',page='home',mode='phone',back=[],fwd=[],mark=null,tmr;
const site=$('#site'),stage=$('#stage'),panel=$('#panel'),see=$('#see');
const get=p=>p.split('.').reduce((o,k)=>o==null?o:o[k],S),put=(p,v)=>{const a=p.split('.'),k=a.pop();a.reduce((o,x)=>o[x],S)[k]=v};
/* fields: [path, label, kind, hint] */
const F={
 welcome:[['title','Big Title','text','Leave empty to use your business name.'],['script','Small Handwritten Line','text'],['intro','Welcome Words','area'],['photo','Main Photo','photo','A tall photo with a plain background looks best.'],['alt','What the Photo Shows','text','Read aloud to people who can’t see it.']],
 glance:[['','','note','This line writes itself from your open dates, your lowest price and your service area. Change those and it follows.']],
 favorites:[['title','Section Title','text'],['','','note','Star up to three cakes in Gallery to show them here.']],
 about:[['title','Section Title','text'],['body','Your Story','area'],['sign','Signature','text'],['photo','Your Photo','photo'],['alt','What the Photo Shows','text']],
 reviews:[['title','Section Title','text'],['','','reviews']],
 gallery:[['title','Section Title','text'],['items','Cakes','list',[['src','Photo','photo'],['n','Name','text'],['c','Category','cat'],['star','Show in Favorites','check']],'Add a Cake']],
 menu:[['title','Section Title','text'],['items','What You Make','list',[['n','Name','text'],['p','Starting Price ($)','num'],['u','Price Is For','text','a dozen'],['d','Short Description','area'],['src','Photo','photo']],'Add an Item']],
 flavors:[['title','Section Title','text'],...[['cake','Cake Flavors','Add a Flavor'],['fill','Fillings','Add a Filling'],['frost','Frostings','Add a Frosting']].map(([k,l,a])=>[k,l,'list',[['n','Name','text'],['d','Short Note','text'],['p','Extra Cost ($)','num']],a])],
 sizes:[['title','Section Title','text'],['note','Small Note','text'],['items','Sizes, Top Tier First','list',[['n','Size','text','6"+8"'],['s','Slices','num'],['p','Starting Price ($)','num']],'Add a Size'],['','','note','Type a round size like 6"+8" and the party slices fill in from the standard chart. You can change them.']],
 steps:[['title','Section Title','text'],['items','Steps','list',[['n','Step','text'],['d','What Happens','area']],'Add a Step']],
 lead:[['title','Section Title','text'],['items','How Far Ahead','list',[['n','Cake or Treat','text'],['w','Weeks Ahead','num']],'Add a Line'],['note','Small Note','text']],
 dates:[['title','Section Title','text'],['notice','Days of Notice You Need','num'],['closed','Days You’re Closed','days'],['full','Dates You’re Booked','dates'],['note','Small Note','text']],
 policies:[['title','Section Title','text'],['pct','Deposit (% of the Total)','num'],['deposit','Deposit','area'],['payment','Payment','area'],['cancel','Cancellation','area'],['refund','Refunds','area']],
 delivery:[['title','Section Title','text'],['pickup','Pickup','area'],['setup','Delivery and Setup','area'],['zones','Delivery Area, Nearest First','list',[['n','Distance','text','Up to 10 miles'],['f','Fee','text','$20']],'Add a Distance',4]],
 allergens:[['title','Section Title','text'],['body','Your Notice','area'],['has','In Your Kitchen','allergy']],
 care:[['title','Section Title','text'],['items','Care Tips','list',[['n','Big Word or Number','text','2 hours'],['b','Tip','area']],'Add a Tip']],
 faq:[['title','Section Title','text'],['items','Questions','list',[['q','Question','text'],['a','Answer','area']],'Add a Question']],
 contact:[['title','Section Title','text'],['','','biz']],
 order:[['title','Section Title','text'],['intro','Words Above the Form','area'],['','','note','Date, guests, name and email are always asked. Flavors, sizes, delivery and policies come from your other sections.'],['event','Ask What They’re Celebrating','check'],['budget','Ask for a Budget','check'],['photos','Let Them Add Inspiration Photos','check'],['allergy','Ask About Allergies','check'],['phone','Ask for a Phone Number','check'],['thanks','Thank You Message','area']]};
const DEF={favorites:'Three Favorites',reviews:'What Customers Say',gallery:'Gallery',menu:'Cakes and Treats',flavors:'Flavors, Fillings and Frostings',sizes:'Sizes and Servings',steps:'How to Order',lead:'How Far Ahead to Book',dates:'Open Dates',policies:'Deposits, Payment and Changes',delivery:'Pickup, Delivery and Setup',allergens:'Allergen Notice',care:'Caring for Your Cake',faq:'Questions',contact:'Contact',order:'Request a Cake'};
const PARTY={4:8,5:6,6:12,7:12,8:20,9:24,10:28,11:34,12:40,13:48,14:63,16:77,18:100};
const SETS=[['Peacock','#12464b','#f0b13c','#f4cfc3','#ffffff'],['Blackberry','#4a1942','#f29a76','#dfe3f5','#ffffff'],['Olive','#4d5522','#f3c6cf','#f5e9a9','#ffffff'],['Brick','#8f2f22','#9fd0d6','#f7dfae','#ffffff'],['Indigo','#2b2f77','#ff9d8a','#d5ecdf','#ffffff'],['Night','#f3c65b','#e8785f','#24484a','#0e2326']];
const HF=['Rufina','Gloock','Vidaloka','Oranienbaum','Bellefair','Cormorant Garamond','Playfair Display','Marcellus'],BF=['Commissioner','Red Hat Text','Figtree','Mulish','Lato','Jost'],SF=['Corinthia','Birthstone','Ephesis','Mea Culpa','Dancing Script'];
const loaded={};function fonts(){[S.brand.hfont,S.brand.font,S.brand.script].forEach(f=>{if(loaded[f]||['Rufina','Commissioner','Corinthia'].includes(f))return;loaded[f]=1;const l=document.createElement('link');l.rel='stylesheet';l.href=`https://fonts.googleapis.com/css2?family=${f.replace(/ /g,'+')}:wght@400;700&display=swap`;l.onerror=()=>{l.onerror=null;l.href=l.href.replace(':wght@400;700','')};document.head.append(l)})}
/* ---------- the customer page ---------- */
function paint(to){fonts();Object.entries(T.vars(S)).forEach(([k,v])=>[site,see].forEach(e=>e.style.setProperty(k,v)));const P=T.pages(S).map(x=>x[0]);if(!P.includes(page))page=P[0]||'home';
 const a=document.activeElement,id=a&&site.contains(a)&&a.id;site.firstElementChild.innerHTML=T.draw(S,page,ui);if(id){const e=document.getElementById(id);e&&e.focus({preventScroll:true})}if(to)goTo(to);fit()}
function goTo(k){const e=k==='top'?null:site.querySelector(`[data-sec="${k}"]`);if(!e)return stage.scrollTo({top:0});const y=stage.scrollTop+e.getBoundingClientRect().top-stage.getBoundingClientRect().top;stage.scrollTo({top:Math.max(0,e.previousElementSibling?y-60:0)})}
function nav(p,k){page=p;if(p!=='order')ui.sent=false;paint(k||'top')}
function fit(){const w=stage.clientWidth;if(view==='site'){site.style.width='100%';site.style.zoom=1}else if(mode==='phone'){site.style.width=Math.min(390,w)+'px';site.style.zoom=1}else{site.style.width='1280px';site.style.zoom=Math.min(1,w/1280)}}
new ResizeObserver(fit).observe(stage);
const lay=()=>{const p=site.querySelector('.pn');if(!p)return;const was=[...p.querySelectorAll('.gr>div')].map(x=>x.className);p.innerHTML=T.panel(S,T.colors(S.brand),ui.form);p.querySelectorAll('.gr>div').forEach((x,i)=>x.classList.contains('on')&&!/on/.test(was[i])&&x.classList.add('new'))};
const redraw=k=>{const y=stage.scrollTop;paint();stage.scrollTop=y};
site.addEventListener('click',e=>{const q=x=>e.target.closest(x);let b;
 if(b=q('[data-go]')){e.preventDefault();const d=b.dataset;if(d.kind)ui.form.kind=d.kind;if(d.date)ui.form.date=d.date;if(d.flv){const f=S.sec.flavors;T.FL.forEach(([k])=>{const L=f[k].filter(x=>has(x.n));if(L.length)ui.form[k]=(L.find(x=>x.n===ui.pick[k])||L[0]).n})}return nav(d.go,d.to)}
 if(view==='edit'&&(b=q('[data-sec]'))&&!q('button,a,input,select,textarea,label')){if(tab!=='sections'||open!==b.dataset.sec){tab='sections';open=b.dataset.sec;side()}return}
 if(q('[data-menuopen]')){const m=site.querySelector('.tw-mm');m.hidden=false;m.querySelector('button').focus();return}
 if(q('[data-menuclose]')){site.querySelector('.tw-mm').hidden=true;site.querySelector('[data-menuopen]').focus();return}
 if(b=q('[data-cat]')){ui.cat=b.dataset.cat;redraw();return}
 if(b=q('[data-menu]')){const i=+b.dataset.menu;ui.menu=ui.menu===i?-1:i;redraw();const n=site.querySelector(`[data-menu="${i}"]`);n&&n.focus({preventScroll:true});return}
 if(b=q('[data-faq]')){ui.faq=+b.dataset.faq;redraw();const n=site.querySelector(`[data-faq="${ui.faq}"]`);n&&n.focus({preventScroll:true});return}
 if(b=q('[data-flav]')){const{flav:k,v}=b.dataset;ui.pick[k]=v;redraw();const n=[...site.querySelectorAll('[data-flav]')].find(x=>x.dataset.flav===k&&x.dataset.v===v);n&&n.focus({preventScroll:true});return}
 if(b=q('[data-g]')){ui.guests=Math.max(1,Math.min(500,ui.guests+ +b.dataset.g));redraw();return}
 if(b=q('[data-see]'))return view1(+b.dataset.see);
 if(b=q('[data-rmph]')){ui.form.photos.splice(+b.dataset.rmph,1);redraw();return}
 if(q('[data-again]')){ui.form=form0();ui.sent=false;nav('order');return}
 if((b=q('a[href]'))&&/example/.test(b.href))e.preventDefault()});
site.addEventListener('input',e=>{const t=e.target;if(t.id==='tw-guests'){ui.guests=Math.max(1,Math.min(500,+t.value||1));const x=document.createElement('div');x.innerHTML=T.draw(S,page,ui);['.un','.tw-sz [aria-live]'].forEach(q=>site.querySelector(q).innerHTML=x.querySelector(q).innerHTML);return}
 const k=t.dataset.f;if(!k)return;ui.form[k]=t.type==='checkbox'?t.checked:t.value;if(k==='hand'){redraw();const n=site.querySelector(`[data-f="hand"][value="${t.value}"]`);n&&n.focus({preventScroll:true})}else lay()});
site.addEventListener('change',async e=>{const t=e.target;if(t.id!=='tw-up')return;for(const f of[...t.files].slice(0,6-ui.form.photos.length)){const u=await shrink(f,900).catch(()=>0);if(u)ui.form.photos.push(u);else ui.err='One of those files could not be opened. Please try a JPG or PNG.'}redraw()});
site.addEventListener('submit',e=>{e.preventDefault();const x=T.check(S,ui.form);if(x){const er=site.querySelector('#tw-err');er.textContent=x[1];const i=site.querySelector(`[data-f="${x[0]}"]`);if(i){i.scrollIntoView({block:'center'});i.focus({preventScroll:true})}return}ui.sent=true;ui.err='';paint('top');const h=site.querySelector('#tw-done');h&&h.focus({preventScroll:true})});
function view1(i){const x=S.sec.gallery.items[i];if(!x)return;see.innerHTML=`<img src="${esc(x.src)}" alt="${esc(x.n)}"><div class="t"><div>${has(x.n)?`<b>${esc(x.n)}</b>`:''}${esc(x.c||'')}</div><div class="b">${T.shown(S,'order')?'<button type="button" class="tw-b" data-like><span>Order Something Like This</span></button>':''}<button type="button" class="x" data-x>Close</button></div></div>`;see.showModal();
 see.onclick=async e=>{if(e.target===see||e.target.closest('[data-x]'))return see.close();if(e.target.closest('[data-like]')){see.close();const n=has(x.n)?`Something like ${x.n}, please.`:'Something like this photo, please.';ui.form.details=n+(ui.form.details&&!/^Something like/.test(ui.form.details)?'\n'+ui.form.details:'');if(S.sec.order.photos!==false&&ui.form.photos.length<6)try{ui.form.photos.push(await shrink(await(await fetch(x.src)).blob(),900))}catch{}nav('order')}}}
/* ---------- photos stay on this device, made smaller ---------- */
function shrink(f,max,png){return new Promise((ok,no)=>{const u=URL.createObjectURL(f),i=new Image();i.onload=()=>{const k=Math.min(1,max/Math.max(i.naturalWidth,i.naturalHeight)),c=document.createElement('canvas');c.width=Math.max(1,i.naturalWidth*k);c.height=Math.max(1,i.naturalHeight*k);c.getContext('2d').drawImage(i,0,0,c.width,c.height);URL.revokeObjectURL(u);ok(c.toDataURL(png?'image/png':'image/jpeg',.82))};i.onerror=()=>{URL.revokeObjectURL(u);no()};i.src=u})}
/* ---------- editing ---------- */
const snap=()=>JSON.stringify(S);
function touch(){if(mark===null){mark=snap()}clearTimeout(tmr);tmr=setTimeout(settle,700)}
function settle(){clearTimeout(tmr);if(mark!==null&&mark!==snap()){back.push(mark);if(back.length>30)back.shift();fwd=[]}mark=null;keep();bar()}
function keep(){try{localStorage.setItem(KEY,snap());$('#saved').textContent='Saved on this device'}catch{$('#saved').textContent='Too many photos to save here'}}
function edit(fn,re){settle();mark=snap();fn();settle();redraw();re!==0&&side()}
function step(from,to){settle();if(!from.length)return;to.push(snap());S=JSON.parse(from.pop());keep();bar();redraw();side()}
function bar(){$('#undo').disabled=!back.length;$('#redo').disabled=!fwd.length}
const ST={on:'Showing',off:'Off',blank:'Hidden, Nothing Added Yet'};
let gid=0;const lab=(l,h,x)=>`<label class="fd"><span>${l}</span>${x}${h?`<small>${esc(h)}</small>`:''}</label>`;
function field(base,[k,l,kind,a,b,c]){const p=base+'.'+k,v=k?get(p):'',id='e-'+p.replace(/\./g,'-');
 if(kind==='text'||kind==='num')return lab(l,kind==='text'&&k!=='n'&&!base.match(/\.\d+$/)?a:'',`<input id="${id}" data-b="${p}" ${kind==='num'?'type="number" min="0" step="any" inputmode="decimal"':'type="text"'} value="${esc(v)}" placeholder="${esc(k==='title'?(DEF[base.split('.')[1]]||S.biz.name||'Your business name'):base.match(/\.\d+$/)?a||'':'')}">`);
 if(kind==='area')return lab(l,a,`<textarea id="${id}" data-b="${p}" rows="3">${esc(v)}</textarea>`);
 if(kind==='cat')return lab(l,'',`<input id="${id}" data-b="${p}" type="text" value="${esc(v)}" list="cats">`);
 if(kind==='check')return`<label class="ck2"><input type="checkbox" id="${id}" data-b="${p}"${v===false||(!v&&k==='star')?'':' checked'}><span>${l}</span></label>`;
 if(kind==='photo')return`<div class="fd"><span>${l}</span><div class="pc">${has(v)?`<img src="${esc(v)}" alt="">`:'<i></i>'}<label class="bt">${has(v)?'Change Photo':'Add a Photo'}<input type="file" id="${id}" accept="image/*" data-ph="${p}"></label>${has(v)?`<button type="button" class="bt" data-clr="${p}">Remove</button>`:''}</div>${a&&base.split('.').length<3?`<small>${esc(a)}</small>`:''}</div>`;
 if(kind==='note')return`<p class="nt2">${a}</p>`;
 if(kind==='days')return`<div class="fd"><span>${l}</span><div class="dy">${['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map((d,i)=>`<label><input type="checkbox" id="${id}-${i}" data-in="${p}" value="${i}"${v.includes(i)?' checked':''}><span>${d}</span></label>`).join('')}</div></div>`;
 if(kind==='allergy')return`<div class="fd"><span>${l}</span><div class="dy al">${['Wheat','Eggs','Milk','Tree Nuts','Peanuts','Soy','Sesame','Fish','Shellfish'].map((d,i)=>`<label><input type="checkbox" id="${id}-${i}" data-in="${p}" value="${d}"${v.includes(d)?' checked':''}><span>${d}</span></label>`).join('')}</div></div>`;
 if(kind==='dates'){const L=String(v).split(/[\s,]+/).filter(Boolean).sort();return`<div class="fd"><span>${l}</span><div class="ch2">${L.map(x=>`<button type="button" data-undate="${x}" aria-label="Open ${x} again">${new Date(x+'T12:00').toLocaleDateString('en-US',{month:'short',day:'numeric'})} ×</button>`).join('')||'<em>None yet</em>'}</div><div class="pc"><input type="date" id="newfull" min="${T.iso(T.day(0))}" aria-label="Date you’re booked"><button type="button" class="bt" data-addfull>Add Date</button></div></div>`}
 if(kind==='reviews'){const L=S.sec.reviews.items;return`<p class="nt2">Reviews come from customers after their order. You choose which ones show, and the words can’t be changed or added by hand, so every review on your site is real.</p>${L.map((r,i)=>`<label class="rv2"><input type="checkbox" id="e-rv-${i}" data-b="sec.reviews.items.${i}.show"${r.show!==false?' checked':''}><span>${esc(r.body)}<small>${esc([r.name,r.cake].filter(has).join(', '))}</small></span></label>`).join('')||'<p class="nt2">No reviews yet. This section stays hidden until your first one arrives.</p>'}`}
 if(kind==='biz')return`<p class="nt2">Your phone, email, hours, service area and social links live in one place and show here and in the footer.</p><button type="button" class="bt" data-tab="business">Open Business Info</button>`;
 if(kind==='list'){const L=v,f=a;return`<div class="ls2"><h3>${l}</h3>${L.map((x,i)=>{const t=x[f.find(y=>y[2]==='text')[0]];return`<details data-dk="${p}.${i}"${opened.has(p+'.'+i)?' open':''}><summary>${has(x.src)?`<img src="${esc(x.src)}" alt="">`:''}<span>${esc(has(t)?t:'New')}</span>${x.star?'<em>Favorite</em>':''}</summary>${f.map(y=>field(`${p}.${i}`,y)).join('')}<div class="mv"><button type="button" class="bt" data-mv="${p}" data-i="${i}" data-d="-1"${i?'':' disabled'}>Move Up</button><button type="button" class="bt" data-mv="${p}" data-i="${i}" data-d="1"${i<L.length-1?'':' disabled'}>Move Down</button><button type="button" class="bt del" data-del="${p}" data-i="${i}">Delete</button></div></details>`}).join('')}${c&&L.length>=c?'':`<button type="button" class="bt add" data-add="${p}" data-k="${f.map(y=>y[0]).join()}">${b}</button>`}</div>`}
 return''}
const opened=new Set();
function side(){const y=panel.scrollTop,was=panel.dataset.k,now=tab+open;panel.dataset.k=now;
 document.querySelectorAll('[role=tab]').forEach(b=>b.setAttribute('aria-selected',b.dataset.tab===tab));
 let h='';
 if(tab==='sections'&&open){const st=T.status(S,open);h=`<button type="button" class="bk" data-close>All Sections</button><div class="sh"><h2>${SEC[open].n}</h2>${sw2(open)}</div><p class="st ${st}">${ST[st]}</p>${F[open].map(f=>field('sec.'+open,f)).join('')}`}
 else if(tab==='sections'){h=`<p class="nt2">Turn any section on or off. Anything you leave blank hides itself, so visitors never see an empty space.</p>${PAGES.map(([p,n])=>{const L=S.order.filter(k=>SEC[k].p===p);return`<div class="pg"><h2>${n}</h2>${L.map((k,i)=>`<div class="rw"><button type="button" class="nm2" data-open="${k}"><b>${SEC[k].n}</b><small class="st ${T.status(S,k)}">${ST[T.status(S,k)]}</small></button>${L.length>1?`<button type="button" class="ar" data-ord="${k}" data-d="-1" aria-label="Move ${SEC[k].n} up"${i?'':' disabled'}>↑</button><button type="button" class="ar" data-ord="${k}" data-d="1" aria-label="Move ${SEC[k].n} down"${i<L.length-1?'':' disabled'}>↓</button>`:''}${sw2(k)}</div>`).join('')}</div>`}).join('')}`}
 else if(tab==='brand'){const B=S.brand,C=T.colors(B);h=`<h2>Logo</h2>${logoBox()}<h2>Colors</h2><div class="sets">${SETS.map((x,i)=>`<button type="button" data-set="${i}" aria-label="${x[0]} colors">${x.slice(1).map(c=>`<i style="background:${c}"></i>`).join('')}<span>${x[0]}</span></button>`).join('')}</div>${[['main','Main Color'],['second','Button Color'],['soft','Soft Color'],['paper','Background']].map(([k,l])=>`<label class="cl2"><input type="color" id="e-c-${k}" data-b="brand.${k}" value="${esc(B[k])}"><span>${l}</span></label>`).join('')}<p class="nt2">Words switch between light and dark on their own, so they stay readable on any color you pick.</p><h2>Fonts</h2>${[['hfont','Titles',HF],['font','Reading',BF],['script','Small Handwritten Accent',SF]].map(([k,l,L])=>lab(l,'',`<select id="e-${k}" data-b="brand.${k}">${L.map(x=>`<option${x===B[k]?' selected':''}>${x}</option>`).join('')}</select><b class="smp" style="font:${k==='font'?400:700} ${k==='script'?30:22}px/1.2 '${B[k]}'">${k==='font'?'Easy to read at any size':esc(S.biz.name||'Your Business Name')}</b>`)).join('')}<h2>Corners</h2><div class="dy">${[[0,'Square'],[2,'Crisp'],[8,'Soft']].map(([v,l])=>`<label><input type="radio" name="cor" id="e-cor-${v}" data-cor="${v}"${+B.corner===v?' checked':''}><span>${l}</span></label>`).join('')}</div>`}
 else{const B=S.biz,t=(k,l,ty,hint)=>lab(l,hint,`<input id="e-biz-${k}" data-b="biz.${k}" type="${ty||'text'}" value="${esc(B[k])}">`);h=`<p class="nt2">Type these once. They show in the header, footer, contact page and order form.</p>${t('name','Business Name')}${t('tagline','Short Tagline','text','Shows in your footer.')}${t('phone','Phone','tel')}${t('email','Email','email')}${t('area','Service Area')}<h2>Hours</h2>${field('biz',['hours','Days and Times','list',[['d','Days','text','Tuesday to Friday'],['h','Times','text','9:00 AM to 4:00 PM']],'Add Hours'])}<h2>Social Links</h2>${T.SOC.map(([k,n])=>lab(n,'',`<input id="e-soc-${k}" data-b="biz.social.${k}" type="text" value="${esc(B.social[k]||'')}" placeholder="Your name or link">`)).join('')}<h2>Your Plan</h2><div class="dy">${[['orders','Studio + Orders'],['business','Business']].map(([v,l])=>`<label><input type="radio" name="plan" id="e-plan-${v}" data-plan="${v}"${S.plan===v?' checked':''}><span>${l}</span></label>`).join('')}</div><p class="nt2">${S.plan==='orders'?'This plan includes one small Dream Cake Builder line at the bottom.':'Your plan shows your brand only. No Dream Cake Builder line.'} On the real site your plan sets this; here you can switch to see both.</p>`}
 panel.innerHTML=h+`<datalist id="cats">${[...new Set(S.sec.gallery.items.map(x=>x.c).filter(has))].map(c=>`<option value="${esc(c)}">`).join('')}</datalist>`;panel.scrollTop=was===now?y:0}
const sw2=k=>`<label class="sw"><input type="checkbox" id="on-${k}" data-on="${k}"${S.on[k]!==false?' checked':''}><i></i><span class="vh">Show ${SEC[k].n}</span></label>`;
const logoBox=()=>`<div class="pc">${has(S.biz.logo)?`<img src="${esc(S.biz.logo)}" alt="Your logo" class="lg">`:'<i></i>'}<label class="bt">${has(S.biz.logo)?'Change Logo':'Add Your Logo'}<input type="file" id="e-logo" accept="image/*" data-ph="biz.logo"></label>${has(S.biz.logo)?'<button type="button" class="bt" data-clr="biz.logo">Remove</button>':''}</div><p class="nt2">Without a logo, your initials fill the header tile.</p>`;
const stat=()=>{if(open){const e=panel.querySelector('.st'),x=T.status(S,open);if(e){e.className='st '+x;e.textContent=ST[x]}}};
panel.addEventListener('input',e=>{const t=e.target,p=t.dataset.b;if(!p||t.tagName==='SELECT')return;touch();put(p,t.type==='checkbox'?t.checked:t.value);if(t.type!=='checkbox'&&t.type!=='color'){const d=t.closest('details'),s=d&&d.querySelector('summary span');if(s&&/\.(n|q|d)$/.test(p)&&t===d.querySelector('input[type=text]'))s.textContent=t.value||'New'}stat();clearTimeout(panel.t);panel.t=setTimeout(redraw,90)});
panel.addEventListener('change',async e=>{const t=e.target,d=t.dataset;
 if(d.on)return edit(()=>{S.on[d.on]=t.checked},(show(d.on,t.checked),1)),document.getElementById('on-'+d.on).focus({preventScroll:true});
 if(d.b&&t.tagName==='SELECT')return edit(()=>put(d.b,t.value));
 if(/^sec\.sizes\.items\.\d+\.n$/.test(d.b||'')){const q=d.b.replace(/n$/,'s'),I=(t.value.match(/\d+/g)||[]).map(Number);if(!has(get(q))&&/^[\d"”″\s+]+$/.test(t.value)&&I.length&&I.every(i=>PARTY[i]))edit(()=>put(q,I.reduce((a,i)=>a+PARTY[i],0)));return}
 if(d.cor!=null)return edit(()=>{S.brand.corner=+d.cor});if(d.plan)return edit(()=>{S.plan=d.plan}),stage.scrollTo({top:1e6});
 if(d.in)return edit(()=>{const v=d.in==='sec.dates.closed'?+t.value:t.value,L=get(d.in).filter(x=>x!==v);if(t.checked)L.push(v);put(d.in,L)},0),stat();
 if(d.ph&&t.files[0]){try{const u=await shrink(t.files[0],d.ph==='biz.logo'?420:1100,d.ph==='biz.logo');edit(()=>put(d.ph,u))}catch{toast('That file could not be opened. Try a JPG or PNG.')}}});
function show(k,on){if(on||page===SEC[k].p)setTimeout(()=>{if(T.shown(S,k)){page=SEC[k].p;paint(k)}})}
panel.addEventListener('toggle',e=>{const k=e.target.dataset.dk;if(k)opened[e.target.open?'add':'delete'](k)},true);
panel.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.open){open=d.open;side();if(T.shown(S,open)){page=SEC[open].p;paint(open)}return}
 if('close' in d){open='';side();return}if(d.tab){tab=d.tab;side();return}
 if(d.ord)return edit(()=>{const L=S.order.filter(k=>SEC[k].p===SEC[d.ord].p),j=L[L.indexOf(d.ord)+ +d.d],a=S.order.indexOf(d.ord),c=S.order.indexOf(j);[S.order[a],S.order[c]]=[S.order[c],S.order[a]]});
 if(d.add)return opened.add(`${d.add}.${get(d.add).length}`),edit(()=>get(d.add).push(Object.fromEntries(d.k.split(',').map(k=>[k,k==='star'?false:'']))));
 if(d.del)return opened.clear(),edit(()=>get(d.del).splice(+d.i,1)),toast('Deleted. Tap Undo to bring it back.');
 if(d.mv)return opened.clear(),opened.add(`${d.mv}.${+d.i+ +d.d}`),edit(()=>{const L=get(d.mv),i=+d.i,j=i+ +d.d;[L[i],L[j]]=[L[j],L[i]]});
 if(d.clr)return edit(()=>put(d.clr,''));
 if(d.set)return edit(()=>{const x=SETS[+d.set];Object.assign(S.brand,{main:x[1],second:x[2],soft:x[3],paper:x[4]})});
 if('addfull' in d){const v=$('#newfull').value;if(v)edit(()=>{const L=new Set(String(S.sec.dates.full).split(/[\s,]+/).filter(Boolean));L.add(v);S.sec.dates.full=[...L].sort().join(', ')});return}
 if(d.undate)return edit(()=>{S.sec.dates.full=S.sec.dates.full.split(/[\s,]+/).filter(x=>x&&x!==d.undate).join(', ')})});
function toast(t){const e=$('#toast');e.textContent=t;e.hidden=false;clearTimeout(e.t);e.t=setTimeout(()=>{e.hidden=true},3500)}
/* ---------- check before publishing ---------- */
function checkup(){settle();const g={on:[],blank:[],off:[]};S.order.forEach(k=>g[T.status(S,k)].push(k));const B=S.biz,todo=[!has(B.name)&&['Add your business name','business'],!has(B.email)&&!has(B.phone)&&['Add a phone or email, so customers can reach you','business'],!has(B.logo)&&['Add your logo, or keep your initials','brand'],S.sample&&['This is the sample shop. Sample words, photos and reviews never go live.','']].filter(Boolean);
 const L=(t,a,x)=>a.length?`<h3>${t}</h3><p>${x}</p><ul>${a.map(k=>`<li><button type="button" class="bt" data-ck="${k}">${SEC[k].n}</button></li>`).join('')}</ul>`:'';
 $('#chk').innerHTML=`<h2>Check My Site</h2>${todo.length?`<h3>Worth a Look</h3><ul class="td">${todo.map(([t,k])=>`<li>${t}${k?` <button type="button" class="bt" data-tb="${k}">Open</button>`:''}</li>`).join('')}</ul>`:''}${L('Showing',g.on,'Visitors see these.')}${L('Hidden, Nothing Added Yet',g.blank,'Visitors see no gap. Tap one to fill it in.')}${L('Turned Off',g.off,'Your words are kept for later.')}<button type="button" class="bt pri" data-x>Done</button>`;$('#chk').showModal()}
$('#chk').addEventListener('click',e=>{const b=e.target.closest('button');if(e.target===$('#chk')||b&&'x' in b.dataset)return $('#chk').close();if(b){$('#chk').close();setView('edit');if(b.dataset.tb){tab=b.dataset.tb}else{tab='sections';open=b.dataset.ck}side();pane('panel')}});
/* ---------- views ---------- */
function pane(p){document.body.dataset.pane=p;fit()}
function setView(v){view=v;document.body.dataset.view=v;document.querySelectorAll('[data-view-to]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.viewTo===v));if(v!=='plan'){fit();stage.scrollTo({top:0})}}
document.querySelector('.app').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.viewTo){const h={edit:'edit',site:'customer',plan:'plan'}[d.viewTo];if(location.hash==='#'+h)setView(d.viewTo);else location.hash=h}
 if(b.role==='tab'||b.getAttribute('role')==='tab'){tab=d.tab;open='';side()}
 if(d.mode){mode=d.mode;document.querySelectorAll('[data-mode]').forEach(x=>x.setAttribute('aria-pressed',x===b));fit();stage.scrollTo({top:0})}
 if(d.pane){pane(d.pane);document.querySelectorAll('[data-pane]').forEach(x=>x.tagName==='BUTTON'&&x.setAttribute('aria-pressed',x===b))}
 if(b.id==='undo')step(back,fwd);if(b.id==='redo')step(fwd,back);if(b.id==='check')checkup();
 if(b.id==='blank'||b.id==='sample'){opened.clear();edit(()=>{S=b.id==='blank'?D.blank():D.sample()},0);ui.form=form0();ui.pick={};ui.sent=false;page='home';open='';tab=b.id==='blank'?'business':'sections';side();paint('top');toast(b.id==='blank'?'Blank site. Start with your business name. Undo brings the sample back.':'Sample shop loaded. Undo brings yours back.')}});
const route=()=>setView({'#customer':'site','#plan':'plan'}[location.hash]||'edit');addEventListener('hashchange',route);
/* ---------- start ---------- */
function start(d){let x=d&&d.S;if(!x)try{x=JSON.parse(localStorage.getItem(KEY))}catch{}if(x&&x.v===1&&x.sec){const b=D.blank();S={...b,...x,sec:Object.fromEntries(Object.keys(b.sec).map(k=>[k,{...b.sec[k],...x.sec[k]}]))}}if(d&&d.form)ui.form={...form0(),...d.form};if(d&&d.page)page=d.page;
 if(matchMedia('(min-width:1200px)').matches)mode='desk';document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===mode));side();paint();bar();route()}
window.claude?.hot?.snapshot?.(()=>({S,form:ui.form,page}));
window.claude?.hot?.ready?window.claude.hot.ready(start):start(window.claude?.hot?.data??{});
}
