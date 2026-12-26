/* Atelier look: a second artist website design, PREVIEW ONLY. site.html loads it for the Test Client with ?look=atelier and nowhere else.
   Every word about the baker comes from their own account. Empty things are left out: no sample reviews, no dietary tags, no phone number.
   No prices yet, and no coverings or frosting question. Requests go through the normal order form. */
(()=>{
window.DCBAtelier=async D=>{
 const $=(s,r=document)=>r.querySelector(s),esc=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const gal=(D.gallery||[]).slice(0,6),paths=[D.hero,...gal.map(g=>g.thumb||g.path)].filter(Boolean),urls={};
 if(paths.length){try{const r=await fetch(D.sb+'/storage/v1/object/sign/shop-files',{method:'POST',headers:D.headers,body:JSON.stringify({expiresIn:86400,paths})});(r.ok?await r.json():[]).forEach(x=>{if(x.signedURL&&x.path)urls[x.path]=D.sb+'/storage/v1'+x.signedURL})}catch(e){}}
 /* tiers come from the baker's own serving sizes, always written top tier first */
 const sv=n=>{const x=(D.serv||[]).find(s=>String(s.n).replace(/\s/g,'')===n);return x?+x.s:0};
 const builds=[['One Tier',['6"']],['Two Tiers',['4"','6"']],['Three Tiers',['4"','6"','8"']]].map(([label,t])=>({label,dims:t.join('+'),serves:t.every(sv)?t.reduce((a,n)=>a+sv(n),0):0}));
 const groups=(D.flav||[]).filter(g=>g.u!=='dozen').slice(0,3),pick={build:1,fl:{},fin:''},num=['One','Two','Three'];
 const lead=D.minDays>0?D.minDays:7,min=new Date();min.setDate(min.getDate()+lead);
 const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
 const about=String(D.about||'').split(/\n\s*\n/).filter(Boolean).slice(0,3),hero=urls[D.hero];
 const head=(k,t)=>`<p class="k">${k}</p><h2>${t}</h2>`;
 document.head.insertAdjacentHTML('beforeend','<meta name="color-scheme" content="only light">');
 document.documentElement.className='atl';document.documentElement.removeAttribute('style');
 document.body.className='';document.body.removeAttribute('style');
 document.body.innerHTML=`
<header class="top"><span class="mark">${esc(D.name)}</span><a class="btn small" href="#build">Design Your Cake</a></header>
<section class="hero"><div class="wrap">
 <div>${D.area?`<p class="k">${esc(D.area)}</p>`:''}<h1>${esc(D.tagline||'Cakes Made to Order')}</h1>${D.intro?`<p class="lead">${esc(D.intro)}</p>`:''}
 <p class="acts"><a class="btn" href="#build">Design Your Cake</a>${gal.length?'<a class="btn line" href="#work">See Our Work</a>':''}</p></div>
 ${hero?`<div class="arch"><img src="${esc(hero)}" alt="A cake by ${esc(D.name)}"></div>`:''}
</div></section>
<section id="build" class="sec soft"><div class="wrap narrow">
 ${head('Build Your Request','Design Your Cake')}
 <h3><span></span> Choose Your Tiers</h3><div class="opts" id="tiers">${builds.map((b,i)=>`<button type="button" data-b="${i}" aria-pressed="${i===pick.build}"><b>${b.label}</b><em>${esc(b.dims)}</em>${b.serves?`<small>Serves about ${b.serves}</small>`:''}</button>`).join('')}</div>
 ${groups.length?`<h3><span></span> Choose Your Flavors</h3>${groups.map((g,i)=>`<fieldset><legend>${esc(g.t)}</legend><div class="chips">${g.items.map(x=>`<button type="button" data-g="${i}" data-v="${esc(x)}" aria-pressed="false">${esc(x)}</button>`).join('')}</div></fieldset>`).join('')}`:''}
 <h3><span></span> Choose a Finish</h3><div class="chips">${['Buttercream','Rosettes','Fondant','Drip'].map(x=>`<button type="button" data-fin="${x}" aria-pressed="false">${x}</button>`).join('')}</div>
 <h3><span></span> Allergies or Dietary Needs</h3><label for="alg">Anything We Should Know?</label><textarea id="alg" rows="3" maxlength="320" placeholder="Leave blank if none"></textarea>
 <h3><span></span> Pick Your Date</h3><label for="when">Event Date</label><input type="date" id="when" min="${iso(min)}"><p class="hint">Please ask at least ${lead} days ahead.</p><p class="err" id="werr" role="alert" hidden></p>
 <div class="sum"><p class="k">Your Cake</p><p id="sum" aria-live="polite"></p>${D.delivery?'<p class="hint">Delivery is quoted separately.</p>':''}
 <a class="btn wide" id="go">Continue to Your Request</a><p class="hint">Add your name and contact details on the next step. No payment is taken here.</p></div>
</div></section>
${gal.length?`<section id="work" class="sec"><div class="wrap">${head('Portfolio','Recent Cakes')}<div class="grid">${gal.map(g=>urls[g.thumb||g.path]?`<figure><img src="${esc(urls[g.thumb||g.path])}" alt="${esc(g.title||'Cake')}" loading="lazy">${g.title?`<figcaption>${esc(g.title)}</figcaption>`:''}</figure>`:'').join('')}</div></div></section>`:''}
${about.length?`<section class="sec soft"><div class="wrap narrow">${head('The Studio','About '+esc(D.name))}${about.map(p=>`<p>${esc(p)}</p>`).join('')}</div></section>`:''}
${(D.reviews||[]).length?`<section class="sec"><div class="wrap">${head('Kind Words','Reviews')}<div class="revs">${D.reviews.slice(0,6).map(r=>`<blockquote>${r.body?`<p>“${esc(r.body)}”</p>`:''}<footer>${esc(r.name)}${r.cake?' · '+esc(r.cake):''}</footer></blockquote>`).join('')}</div></div></section>`:''}
${(D.faq||[]).length?`<section class="sec soft"><div class="wrap narrow">${head('Good to Know','Questions')}${D.faq.map(f=>`<details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join('')}</div></section>`:''}
<footer class="foot"><span class="mark">${esc(D.name)}</span><a class="btn line" href="${esc(D.reqUrl)}">Send a Request</a></footer>`;
 document.querySelectorAll('#build h3 span').forEach((x,i)=>x.textContent='0'+(i+1));
 const draw=()=>{const b=builds[pick.build],fl=groups.map((g,i)=>pick.fl[i]).filter(Boolean),when=$('#when').value,late=when&&when<iso(min),full=when&&(D.full||[]).includes(when);
  $('#sum').textContent=`${b.label} · ${b.dims}${b.serves?' · serves about '+b.serves:''}${pick.fin?' · '+pick.fin+' finish':''}${fl.length?' · '+fl.join(', '):''}`;
  $('#werr').hidden=!(late||full);$('#werr').textContent=late?`That date is too soon. Please choose one at least ${lead} days out.`:full?'That date is fully booked. The request form can add you to the waitlist.':'';
  const u=new URL(D.reqUrl,location.href);u.searchParams.set('slice',`a ${num[pick.build].toLowerCase()}-tier cake (${b.dims}${b.serves?', serves about '+b.serves:''})${pick.fin?', '+pick.fin.toLowerCase()+' finish':''}${fl.length?', with '+fl.join(', '):''}`);
  const al=$('#alg').value.trim();if(al)u.hash=new URLSearchParams({allergy:al});if(when&&!late)u.searchParams.set('date',when);$('#go').href=u.href};
 document.body.addEventListener('click',e=>{const t=e.target.closest('[data-b]'),f=e.target.closest('[data-g]');
  if(t){pick.build=+t.dataset.b;document.querySelectorAll('[data-b]').forEach(x=>x.setAttribute('aria-pressed',x===t));draw()}
  const n=e.target.closest('[data-fin]');if(n){const on=n.getAttribute('aria-pressed')!=='true';document.querySelectorAll('[data-fin]').forEach(x=>x.setAttribute('aria-pressed','false'));n.setAttribute('aria-pressed',on);pick.fin=on?n.dataset.fin:'';draw()}
  if(f){const on=f.getAttribute('aria-pressed')!=='true';document.querySelectorAll(`[data-g="${f.dataset.g}"]`).forEach(x=>x.setAttribute('aria-pressed','false'));f.setAttribute('aria-pressed',on);pick.fl[f.dataset.g]=on?f.dataset.v:'';draw()}});
 $('#when').addEventListener('change',draw);$('#alg').addEventListener('input',draw);draw();
};
})();
