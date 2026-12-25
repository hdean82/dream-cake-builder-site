/* Classic website as a Curated Cake Exhibition (Dec 25): the things visitors can play with. A hero frame with a plaque that changes the cake, an exhibition
   placard for every photo, size pedestals, a tasting flight, steps that open, a review spotlight, numbered questions and a size hint on the date plate.
   Used by site.html for this template only (styles: assets/tpl-exhibit.css, all under html.cx). Every word about the bakery is the artist's own data;
   the pairing ideas and tips are general ones and never say the artist said so. */
(function(){
'use strict';
const up=v=>String(v||'').trim();
// Everyday flavor pairings, used only to point at fillings the artist already offers.
const PAIR=[[/cookie|oreo/,/vanilla|chocolate|cream cheese|ganache/],[/red velvet/,/cream cheese|vanilla|chocolate/],[/funfetti|confetti|birthday|sprinkle/,/vanilla|strawberry|raspberry/],
 [/champagne|pink/,/strawberry|raspberry|vanilla/],[/lemon|citrus|orange|lime/,/lemon|raspberry|blueberry|vanilla|cream cheese/],[/strawberr|berry|raspberr/,/vanilla|strawberry|raspberry|cream cheese|lemon/],
 [/chocolate|fudge|devil|cocoa/,/caramel|ganache|raspberry|peanut|chocolate|mocha/],[/carrot|spice|pumpkin|apple|gingerbread/,/cream cheese|caramel|maple|cinnamon/],[/banana/,/caramel|chocolate|peanut|cream cheese/],
 [/coconut/,/pineapple|lemon|lime|chocolate|coconut/],[/almond|amaretto|cherry/,/cherry|raspberry|almond|vanilla/],[/coffee|mocha|espresso|latte/,/chocolate|caramel|mocha|coffee/],
 [/caramel|butterscotch/,/caramel|chocolate|vanilla/],[/marble/,/chocolate|vanilla|ganache/],[/vanilla|white|butter/,/strawberry|raspberry|lemon/]];
const good=s=>s<=16?'A small get-together':s<=30?'A birthday party':s<=50?'A shower or a big party':'A wedding or large event';
window.DCBExhibit=function(x){
 const{esc,linkTx,WD,MK,money,href,C,FP,FD,form}=x;
 const orderUrl=q=>x.showForm?href(Object.assign({v:'order'},q)):x.reqUrl+Object.entries(q).filter(e=>e[1]).map(([k,v])=>`&${k}=${encodeURIComponent(v)}`).join('');
 const sizes=(MK?[]:x.serv).map(s=>({n:String(s.n).replace(/["“”]/g,'″').replace(/\s*\+\s*/g,'+'),s:+s.s})).filter(s=>s.s>0).sort((a,b)=>a.s-b.s);
 let SL=[];

 // The hero frame and its brass plaque. L: the featured cakes, the main photo first.
 const hero=(L,me)=>{SL=L.map(p=>({path:p.path||p.thumb,title:up(p.title),cat:up(p.cat||p.event),note:up(p.note)}));const a=SL[0],many=SL.length>1;
  return `<div class="fw cx-fw"><button type="button" class="cm-fr cx-hfr" data-hero="${esc(a.path)}" data-ht="${esc(a.title||me)}" data-hc="${esc(a.cat)}" data-hn="${esc(a.note)}" aria-label="View the framed photo larger">${SL.map((p,i)=>`<span class="cx-sl${i?'':' on'}"><img${i?'':` data-cover="${esc(p.path)}"`} alt="${esc((p.title||WD('Cake'))+' by '+me)}" decoding="async" style="visibility:hidden"></span>`).join('')}</button>${many||a.title?`<div class="cm-pl cx-plq">${many?'<button type="button" class="cx-ar" data-cx-step="-1" aria-label="Previous cake">‹</button>':''}<p aria-live="polite"><b>${esc(a.title||WD('Custom Cake'))}</b><span>${esc(a.cat)}</span></p>${many?`<button type="button" class="cx-ar" data-cx-step="1" aria-label="Next cake">›</button><div class="cx-dots" role="group" aria-label="Featured cakes">${SL.map((p,i)=>`<button type="button" data-cx-dot="${i}" aria-label="${esc(p.title||'Photo '+(i+1))}"${i?'':' aria-current="true"'}><i></i></button>`).join('')}</div>`:''}</div>`:''}</div>`};

 // Size pedestals: L rows carry the drawn cake (art). The callout card moves under the picked one on phones.
 const pedestals=(L,mx,go,h)=>`<section class="cm-sz cx-sz" data-ek="plan" style="--m:${mx}"><h2>${h||'Choose <span>Your Size</span>'}</h2><div class="l">${L.map((p,i)=>`<div class="r" style="--i:${i}">${p.art}<div class="pn"><b${p.n.length>13?' class="xl"':p.n.length>9?' class="lg"':''}>${esc(p.n).replace(/\+/g,'+<wbr>')}</b>${p.s?`<span>Serves ${p.s}</span>`:''}</div><button type="button" class="cx-pick" data-cx-size="${i}" aria-pressed="${!i}" aria-label="${esc(p.n)}${p.s?', serves '+p.s:''}"></button></div>`).join('')}</div>
  <div class="cx-call" aria-live="polite">${L.map((p,i)=>`<div class="cx-one"${i?' hidden':''}><h3>${esc(p.n)}</h3><dl>${p.s?`<div><dt>Servings</dt><dd>${p.s}</dd></div><div><dt>Good Size For</dt><dd>${good(p.s)}</dd></div>`:''}${p.p?`<div><dt>Starting Price</dt><dd>From ${money(p.p)}</dd></div>`:''}</dl>${x.S.accepting?`<a class="btn" href="${esc(orderUrl({guests:p.s?String(p.s):'',slice:`the ${p.n} size`}))}">Request This Size</a>`:''}</div>`).join('')}</div>${go}</section><div class="cm-st" aria-hidden="true"></div>`;

 // The How Much Cake page: up to five of the artist's round sizes on their pedestals, drawn top tier first.
 const sizePage=()=>{const Z=(MK?[]:x.serv).map(v=>{const n=String(v.n).replace(/["“”]/g,'″').replace(/\s*\+\s*/g,'+'),d=n.replace(/\b(round|cakes?|tiers?|inch(es)?|in)\b\.?/gi,'″').replace(/[\s-]/g,'').replace(/″+/g,'″').split('+').map(t=>/^\d{1,2}″?$/.test(t)?parseFloat(t):0);
    return d.length<=4&&d.every(k=>k>=4&&k<=16)&&(n.includes('″')||d.length>1)?{n,d,s:+v.s,p:FP?+v.p||0:0}:null}).filter(Boolean).sort((a,b)=>a.s-b.s);
  if(Z.length<2)return '';
  const L=Z.length>5?[0,1,2,3,4].map(i=>Z[Math.round(i*(Z.length-1)/4)]):Z,mx=Math.max(8,...L.flatMap(z=>z.d));
  return pedestals(L.map(z=>({...z,art:`<span class="ck" aria-hidden="true" style="--h:${(z.d.length*4.1+.08*z.d[z.d.length-1]+.055*z.d[0]).toFixed(2)};--w:${Math.max(...z.d)}">${[...z.d].reverse().map((k,i)=>`<img src="/assets/classic/t${k}.webp" alt="" style="--x:${k};--y:${(i*4.1+.0787*(z.d[z.d.length-1]-k)).toFixed(2)}">`).join('')}</span>`})),mx,'')};

 // Tasting flight: cake flavors on the left, fillings on the right.
 const flight=(more,head)=>{if(MK)return '';const flav=x.flav,no=/fill|frost|icing|cream|ganache|glaze|cover|cupcake|cookie|pops?\b|macaron|donut|brownie|treat|drip|topping/i,
   ck=flav.find(g=>/^(cakes?)?[\s:·-]*flavou?rs?$|^cakes?$/i.test(up(g.t))&&!no.test(g.t))||flav.find(g=>/cake|flavou?r|sponge/i.test(g.t)&&!no.test(g.t)),fl=flav.find(g=>g!==ck&&/fill/i.test(g.t)&&!/cupcake|cookie|pops?\b|macaron|donut/i.test(g.t));
  if(!ck)return '';
  const price=(g,n)=>+((g.p&&typeof g.p==='object'&&g.p[n])||0),per=g=>g.u==='tier'?' per tier':g.u==='dozen'?' per dozen':'';
  const list=(g,part)=>`<div class="cx-col"><h3>${esc(g.t)}</h3><ul>${g.items.map((n,i)=>{const p=price(g,n);return `<li><button type="button" data-cx-${part}="${esc(n)}" aria-pressed="${part==='c'&&!i}"><span>${esc(n)}</span>${p>0?`<small class="cx-prem">${FP?`+${money(p)} extra${per(g)}`:'Premium'}</small>`:''}<small class="cx-rec" hidden>Classic Pairing</small></button></li>`}).join('')}</ul></div>`;
  const rest=flav.filter(g=>g!==ck&&g!==fl);
  return `<section class="cm-ma cx-fl" data-ek="flavors"><div class="cx-fh"><p class="cx-eye">The Tasting Flight</p><h2>${head||(fl?'Flavors and Fillings':'Flavors')}</h2><p>Pick a cake flavor${fl?' to see which fillings usually go with it, then pick your filling':''}.</p></div>
   <div class="cx-menu${fl?'':' one'}">${list(ck,'c')}${fl?list(fl,'f'):''}</div>
   <div class="cx-note" aria-live="polite"><p class="cx-combo"></p><div class="cx-say"></div>${x.S.accepting?`<a class="btn cx-go" href="${esc(orderUrl({}))}">Request This Flavor</a>`:''}</div>
   ${rest.map(g=>`<div class="cx-rest"><h3>${esc(g.t)}</h3><p>${g.items.map(n=>esc(n)+(price(g,n)>0?` <small>(${FP?`+${money(price(g,n))} extra${per(g)}`:'Premium'})</small>`:'')).join(', ')}</p></div>`).join('')}${more||''}</section>`};

 // Steps open for a tip and the timing. Timing lines only come from the artist's own settings.
 const stepInfo=s=>{const t=(s.n+' '+s.r).toLowerCase(),nd=Math.trunc(+form.minDays||0),n=up(s.n).toLowerCase(),is=re=>re.test(n),care=(C.know&&Array.isArray(C.know.care)?C.know.care:[]).filter(c=>c&&up(c.b)).slice(0,2);
  const kind=is(/pick|pickup|deliver|celebrat|enjoy|collect/)?'get':is(/book|deposit|pay|reserve|secure|hold/)?'book':is(/quote|price|estimate|review|approve/)?'quote':is(/idea|request|send|tell|form|order|ask|reach|contact|choose|pick/)?'ask':
   /pick ?up|deliver/.test(t)?'get':/deposit/.test(t)?'book':/quote/.test(t)?'quote':'';
  if(kind==='ask')return{tip:'Have your date, guest count and a picture or two ready.',time:nd>0?`This bakery asks for ${nd} day${nd===1?'':'s'} of notice.`:''};
  if(kind==='quote')return{tip:'Check the date, size and flavors before you say yes, and mention any allergy.',time:''};
  if(kind==='book')return{tip:'Read the payment details before you pay, and keep your receipt.',time:x.payLines.filter(l=>!/due/i.test(l)).join(' ')};
  if(kind==='get')return{tip:care.length?care.map(c=>up(c.b)).join(' '):'Clear a flat spot in the car for the box, and make room for it at home.',time:x.payLines.filter(l=>/due/i.test(l)).join(' ')};
  return null};
 const steps=(b,its,title,tx,go)=>`<section class="cm-mp cx-mp" data-ek="${esc(b.id)}"><h2>${title}</h2>${tx}<ol class="n${its.length}">${its.map((s,i)=>{const o=stepInfo(s);return `<li class="c${i%4}"><b>${i+1}. ${esc(s.n||'')}</b>${s.r?`<span>${esc(s.r)}</span>`:''}${o?`<button type="button" class="cx-more" aria-expanded="false" aria-controls="cxS${esc(b.id)}${i}">Tips and Timing</button><div class="cx-tip" id="cxS${esc(b.id)}${i}" hidden><p><em>Tip</em>${esc(o.tip)}</p>${o.time?`<p><em>Timing</em>${esc(o.time)}</p>`:''}</div>`:''}</li>`}).join('')}</ol>${go}</section>`;

 // One review at a time.
 const spot=(all,head)=>{const R=x.revs.filter(r=>up(r.body)).slice(0,12);if(!R.length)return '';
  return `<div class="cx-spot">${head?`<h2>${head}</h2>`:''}<div class="cx-stack" aria-live="polite">${R.map((r,i)=>{const n=Math.min(5,Math.max(0,Math.round(+r.rating||0)));return `<figure class="cx-rv${i?'':' on'}${r.body.length>160?' lg':''}">${r.cake?`<p class="cx-badge">${esc(r.cake)}</p>`:''}${n?`<div class="cx-stars" role="img" aria-label="${n} out of 5 stars">${'★'.repeat(n)}${'☆'.repeat(5-n)}</div>`:''}<blockquote><p>“${esc(r.body)}”</p></blockquote><figcaption>${esc(r.name||'')}</figcaption></figure>`}).join('')}</div>${R.length>1?`<div class="cx-nav"><button type="button" data-cx-rv="-1" aria-label="Previous review">‹ Prev</button><span class="cx-ct">1 of ${R.length}</span><button type="button" data-cx-rv="1" aria-label="Next review">Next ›</button></div>`:''}${all?`<a class="cm-ln" href="${href({v:'reviews'})}">Read All Reviews</a>`:''}</div>`};

 // Numbered questions: answers sit beside them on computers and fold open on phones.
 let qn=0;
 const faqRows=L=>`<div class="cx-qs">${L.map(f=>{const i=++qn;return `<div class="cx-q"><h3><button type="button" aria-expanded="false" aria-controls="cxA${i}"><i aria-hidden="true">${i}</i><span>${esc(f.q)}</span></button></h3><div class="cx-a" id="cxA${i}">${linkTx(up(f.a)).replace(/\n+/g,'<br>')}</div></div>`}).join('')}</div>`;
 const faqHome=(Q,total)=>Q.length?`<section class="cm-qa cx-qa" data-ek="faq"><h2>Common Questions</h2><div>${faqRows(Q)}${total>Q.length?`<a class="cm-ln" href="${href({v:'faq'})}">All ${total} Questions</a>`:''}</div></section>`:'';
 const faqPage=list=>[...new Set(list.map(f=>f.g||''))].map((g,i,a)=>`<div class="cx-qa">${g&&a.length>1?`<h2>${esc(g)}</h2>`:''}${faqRows(list.filter(f=>(f.g||'')===g))}</div>`).join('');

 // Under the date plate: the size that fits the guest count, from the artist's own serving list.
 const fit=g=>{if(!g||!sizes.length)return null;const s=sizes.find(z=>z.s>=g);return s?{text:`Suggested size for ${g} guests: ${s.n}, serves ${s.s}.`,slice:`the ${s.n} size`}:{text:`${g} guests is more than one cake on the list. Send your guest count and ask about sizes.`,slice:''}};

 // The words under a photo in the placard.
 const placard=(t,c,n)=>`<span class="cx-eye">Exhibition Placard</span><b>${esc(up(t)||WD('Custom Cake'))}</b>${up(c)?`<small>${esc(c)}</small>`:''}${up(n)?`<em>${esc(n)}</em>`:''}`;

 function run(y){
  const root=document.querySelector('#app main');if(!root)return;
  const q=s=>root.querySelector(s),all=s=>[...root.querySelectorAll(s)],urls=y.urls;

  // Hero plaque
  const fr=q('.cx-hfr');let at=0,seq=0;
  const show=async i=>{const n=SL.length,k=(i+n)%n,p=SL[k],me=++seq,slides=[...fr.children],img=slides[k].querySelector('img');at=k;
   all('[data-cx-dot]').forEach((d,j)=>j===k?d.setAttribute('aria-current','true'):d.removeAttribute('aria-current'));
   const b=q('.cx-plq p b'),c=q('.cx-plq p span');b.textContent=p.title||WD('Custom Cake');c.textContent=p.cat;
   await y.sign([p.path]);if(me!==seq||!urls[p.path])return;
   const on=()=>{if(me!==seq)return;img.style.visibility='';slides.forEach((s,j)=>s.classList.toggle('on',j===k));Object.assign(fr.dataset,{hero:p.path,ht:p.title,hc:p.cat,hn:p.note})};
   if(!img.getAttribute('src'))img.src=urls[p.path];if(img.complete&&img.naturalWidth)on();else img.onload=on};
  if(fr){let t=null;fr.parentNode.addEventListener('touchstart',e=>{t=e.touches.length===1?[e.touches[0].clientX,e.touches[0].clientY]:null},{passive:true});
   fr.parentNode.addEventListener('touchend',e=>{if(!t||SL.length<2)return;const c=e.changedTouches[0],dx=c.clientX-t[0],dy=c.clientY-t[1];t=null;if(Math.abs(dx)>45&&Math.abs(dx)>1.5*Math.abs(dy))show(at+(dx<0?1:-1))},{passive:true})}

  // Size callout: beside the picked pedestal on phones, under the row on computers.
  const mq=matchMedia('(max-width:860px)');
  const place=()=>all('.cx-sz').forEach(s=>{const c=s.querySelector('.cx-call'),r=s.querySelector('.cx-pick[aria-pressed=true]').parentNode;if(mq.matches)r.after(c);else s.querySelector('.l').after(c)});
  place();mq.addEventListener&&mq.addEventListener('change',place);
  const pick=b=>{const s=b.closest('.cx-sz'),i=+b.dataset.cxSize;s.querySelectorAll('.cx-pick').forEach(o=>o.setAttribute('aria-pressed',String(o===b)));s.querySelectorAll('.cx-one').forEach((o,j)=>o.hidden=j!==i);place()};

  // Tasting flight
  let cake=q('[data-cx-c]'),fill=null;
  const taste=()=>{if(!cake)return;const c=cake.dataset.cxC,f=fill?fill.dataset.cxF:'',sec=cake.closest('.cx-fl'),hit=(PAIR.find(p=>p[0].test(c.toLowerCase()))||[])[1],rec=[];
   sec.querySelectorAll('[data-cx-f]').forEach(b=>{const on=!!hit&&hit.test(b.dataset.cxF.toLowerCase())&&!/^(no |none)/i.test(b.dataset.cxF);b.classList.toggle('rec',on);b.querySelector('.cx-rec').hidden=!on;if(on)rec.push(b.dataset.cxF)});
   const none=/^(no |none)/i.test(f),combo=c+(/cake/i.test(c)?'':' cake')+(f?none?', '+f.toLowerCase():' with '+f+(/filling/i.test(f)?'':' filling'):'');
   sec.querySelector('.cx-combo').textContent=combo;
   sec.querySelector('.cx-say').innerHTML=[c,f].map(n=>n&&FD[n]?`<p><b>${esc(n)}:</b> ${esc(FD[n])}</p>`:'').join('')+(rec.length?`<p>Classic pairings for ${esc(c)}: ${rec.map(esc).join(', ')}. Pick any filling you like.</p>`:'');
   const a=sec.querySelector('.cx-go');if(a){a.textContent=f?'Request This Pairing':'Request This Flavor';let t=combo;if(t.length>80)t=t.replace(/ filling$/,'');a.href=orderUrl({slice:t.slice(0,80)})}};
  taste();

  // Review spotlight
  const turn=b=>{const s=b.closest('.cx-spot'),R=[...s.querySelectorAll('.cx-rv')],i=(R.findIndex(r=>r.classList.contains('on'))+(+b.dataset.cxRv)+R.length)%R.length;R.forEach((r,j)=>r.classList.toggle('on',j===i));s.querySelector('.cx-ct').textContent=`${i+1} of ${R.length}`};

  // Questions
  const qb=all('.cx-q button');
  const lay=()=>qb.forEach(b=>{const row=b.closest('.cx-q');if(mq.matches)b.setAttribute('aria-expanded',String(row.classList.contains('open')));else b.setAttribute('aria-expanded','true')});
  lay();mq.addEventListener&&mq.addEventListener('change',lay);
  const ask=b=>{const row=b.closest('.cx-q');if(mq.matches)row.classList.toggle('open');else qb.forEach(o=>o.closest('.cx-q').classList.toggle('cur',o===b));lay()};

  // Date plate
  const form2=q('#cmD'),g=q('#cmGuests');
  if(form2&&g&&sizes.length){const p=document.createElement('p');p.className='cx-fit';p.setAttribute('role','status');form2.after(p);
   const tell=()=>{const r=fit(+g.value.replace(/\D/g,'')||0);p.textContent=r?r.text:'';if(r&&r.slice)form2.dataset.slice=r.slice;else delete form2.dataset.slice};g.addEventListener('input',tell);tell()}

  root.addEventListener('click',e=>{const t=s=>e.target.closest(s);let b;
   if(b=t('[data-cx-step]'))show(at+(+b.dataset.cxStep));
   else if(b=t('[data-cx-dot]'))show(+b.dataset.cxDot);
   else if(b=t('[data-cx-size]'))pick(b);
   else if(b=t('[data-cx-c]')){all('[data-cx-c]').forEach(o=>o.setAttribute('aria-pressed',String(o===b)));cake=b;taste()}
   else if(b=t('[data-cx-f]')){const off=fill===b;fill=off?null:b;all('[data-cx-f]').forEach(o=>o.setAttribute('aria-pressed',String(o===fill)));taste()}
   else if(b=t('[data-cx-rv]'))turn(b);
   else if(b=t('.cx-q button'))ask(b);
   else if((b=t('.cx-mp li'))&&!t('a')){const m=b.querySelector('.cx-more');if(m){const o=m.getAttribute('aria-expanded')!=='true';m.setAttribute('aria-expanded',String(o));document.getElementById(m.getAttribute('aria-controls')).hidden=!o;b.classList.toggle('open',o)}}});
 }
 return{hero,pedestals,sizePage,flight,steps,spot,faqHome,faqPage,placard,run};
};
})();
