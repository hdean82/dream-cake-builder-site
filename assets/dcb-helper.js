/* The helper's screen (kitchen, counter, delivery) and the no-login driver link. The database sends each role only its own fields. */
(function(){
const SB='https://gcorvodfcxhumesttwvj.supabase.co',KEY='sb_publishable_6ruYyVr__8c65Az5WCsiaA_jD9AcOgb',A=window.DCBAuth;
const $=id=>document.getElementById(id),app=$('app'),dlg=$('dlg');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=n=>'$'+(+n||0).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
const time=t=>{if(!t)return'';const[h,m]=String(t).split(':').map(Number);return((h%12)||12)+':'+String(m||0).padStart(2,'0')+(h<12?' AM':' PM')};
const day=d=>new Date(d+'T12:00').toLocaleDateString('en-US',{weekday:'long',month:'short',day:'numeric'});
const Q=new URLSearchParams(location.search),code=Q.get('code')||'',drive=Q.get('drive')||'';
const ROLE={kitchen:'Kitchen and Decorating',counter:'Counter Pickup',driver:'Delivery Driver'};
let V=null,BIZ='',ME=[],MINE=false,LOCAL=[];
let tt;function toast(m){let t=document.querySelector('.toast');if(!t){t=document.createElement('div');t.className='toast';t.setAttribute('role','status');document.body.appendChild(t)}t.textContent=m;t.hidden=false;clearTimeout(tt);tt=setTimeout(()=>t.hidden=true,3500)}
const rpc=async(name,body)=>{const r=await fetch(SB+'/rest/v1/rpc/'+name,{method:'POST',headers:{apikey:KEY,'Content-Type':'application/json'},body:JSON.stringify(body)});const j=await r.json().catch(()=>null);if(!r.ok)throw new Error((j&&j.message)||'Error');return j};
const fn=body=>fetch(SB+'/functions/v1/shop-staff',{method:'POST',headers:{'Content-Type':'application/json',apikey:KEY},body:JSON.stringify(body)}).then(r=>r.json()).catch(()=>({ok:false}));
const card=(h,p)=>{app.innerHTML=`<h1>${h}</h1>${p}`};

function signIn(email,msg){card('Helper Sign In',`<p class="mut">Use the email your bakery invited.</p><form id="sf"><div class="field"><label for="se">Email</label><input type="email" id="se" autocomplete="email" value="${esc(email||'')}"></div><div class="field"><label for="sp">Password</label><input type="password" id="sp" autocomplete="current-password"></div><p class="err" id="sm">${esc(msg||'')}</p><button class="btn go" type="submit">Sign In</button></form><p class="mut"><a href="/account?next=/helper">Forgot your password?</a></p>`);
 $('sf').onsubmit=async e=>{e.preventDefault();const b=e.target.querySelector('button');b.disabled=true;try{await A.signInWithPassword($('se').value.trim(),$('sp').value);await start()}catch(x){$('sm').textContent=/invalid/i.test(x.message||'')?'That email and password don’t match.':'Couldn’t sign in. Please try again.';b.disabled=false}}}
function setup(c){card(`Welcome, ${esc(c.name.split(' ')[0])}`,`<p>${esc(c.business)} added you as a helper. Choose a password to finish.</p><form id="pf"><div class="field"><label>Email</label><input type="email" value="${esc(c.email)}" disabled></div><div class="field"><label for="p1">New Password</label><input type="password" id="p1" autocomplete="new-password"></div><div class="field"><label for="p2">Type It Again</label><input type="password" id="p2" autocomplete="new-password"></div><p class="err" id="pm"></p><button class="btn go" type="submit">Save and Sign In</button></form>`);
 $('pf').onsubmit=async e=>{e.preventDefault();const m=$('pm'),b=e.target.querySelector('button'),p=$('p1').value;if(p.length<8){m.textContent='Use at least 8 characters.';return}if(p!==$('p2').value){m.textContent='The two passwords don’t match.';return}b.disabled=true;const r=await fn({action:'setup',code,password:p});if(!r.ok){m.textContent=r.error||'Couldn’t save your password.';b.disabled=false;return}try{await A.signInWithPassword(r.email,p);history.replaceState(null,'',location.pathname);await start()}catch{signIn(r.email)}}}

async function start(){
 if(drive){await load();return}
 const s=await A.session();
 if(!s){if(code){const c=await fn({action:'check',code});if(c.ok&&c.needs_password)return setup(c);return signIn(c.email||'',c.ok?'':c.error)}return signIn('')}
 $('outBtn').hidden=!!drive;
 try{ME=await A.rpc('shop_staff_me')}catch{ME=[]}
 if(!ME.length)return card('No Bakery Yet',`<p>This account isn’t set up as a helper. Ask the bakery owner to invite <b>${esc((s.user||{}).email||'this email')}</b>.</p><p class="mut">Bakery owner? Open <a href="/shop">Orders</a> instead.</p>`);
 let pick='';try{pick=localStorage.getItem('dcb-helper-biz')||''}catch{}
 const me=ME.find(x=>x.business_id===pick)||ME[0];BIZ=me.business_id;
 if(me.plan_ok===false)return card('Helper Logins Are Paused',`<p>${esc(me.business)}’s plan doesn’t include helper logins right now.</p>`);
 await load();
}
async function load(){
 try{V=drive?await rpc('shop_driver_view',{p_token:drive}):await A.rpc('shop_helper_view',{p_business:BIZ})}catch(e){
  if(/not staff|plan needed/i.test(String(e.detail||e.message)))return card('Your Helper Login Is Off','<p>Ask the bakery owner, then refresh this page.</p>');
  if(V){toast('No connection. Showing the last update.');return}return card('Couldn’t Load','<p>Check your connection, then refresh.</p>')}
 if(!V){card('This Link Has Ended','<p>Driver links work for one day. Ask the bakery for a new one.</p>');return}
 draw();
}
const pending=()=>[...(V.pending||[]),...LOCAL];
const statusOf=o=>pending().reduce((s,e)=>e.kind==='status'&&e.order===o.id?e.v:s,o.status);
const dropped=o=>o.dropped||pending().some(e=>e.kind==='drop'&&e.order===o.id);
const prepped=(o,id)=>pending().reduce((v,e)=>e.kind==='prep'&&e.order===o.id&&e.item===id?!!e.done:v,!!(o.prep||{})[id]);
const head=(o,extra)=>`<div class="top"><b>${esc(o.time?time(o.time)+' · ':'')}${esc(o.customer||'Customer')}</b><span>#${esc(o.no)}</span></div>${o.event?`<p class="mut">${esc(o.event)}</p>`:''}${o.assigned?`<span class="tag">Assigned to ${esc(o.assigned)}</span>`:''}${extra||''}${(o.allergens||[]).length?`<div class="alrg">⚠ Allergy: ${esc(o.allergens.join(', '))}</div>`:''}`;
const wr=i=>i.writing?`<small class="wr">Writing on the Cake: <b>${esc(i.writing)}</b></small>`:'';
const items=o=>(o.items||[]).map(i=>`<div class="item"><b>${i.qty>1?esc(i.qty)+' × ':''}${esc(i.name)}</b>${wr(i)}${(i.detail||[]).map(d=>`<small>${esc(d)}</small>`).join('')}</div>`).join('');
const tel=(n,l)=>n?`<a class="btn" href="tel:${esc(String(n).replace(/[^+\d]/g,''))}">${esc(l)}</a>`:'';

function kitchenCard(o){return `<div class="ord">${head(o,statusOf(o)==='Ready'?'<span class="tag ok">Ready</span>':'')}
 ${(o.items||[]).map(i=>{const on=prepped(o,i.id);return `<label class="tick${on?' done':''}"><input type="checkbox" data-prep="${esc(o.id)}|${esc(i.id)}"${on?' checked':''}><span class="item" style="margin:0"><b>${i.qty>1?esc(i.qty)+' × ':''}${esc(i.name)}</b>${wr(i)}${(i.detail||[]).map(d=>`<small>${esc(d)}</small>`).join('')}</span></label>`}).join('')}
 ${o.notes?`<p><b>Order notes:</b> ${esc(o.notes)}</p>`:''}${o.kitchen?`<p><b>Kitchen notes:</b> ${esc(o.kitchen)}</p>`:''}
 ${(o.pics||[]).length?`<div class="pics">${o.pics.map((p,n)=>`<a data-pic="${esc(p)}" target="_blank" rel="noopener"><img data-pic="${esc(p)}" alt="Inspiration photo ${n+1}"></a>`).join('')}</div>`:''}</div>`}
function counterCard(o){const s=statusOf(o),due=(+o.bal||0)>0.005;return `<div class="ord">${head(o,`${due?`<span class="tag due">Balance Due ${money(o.bal)}</span>`:o.paid?'<span class="tag ok">Paid in Full</span>':''}${s==='Completed'?'<span class="tag ok">Picked Up</span>':s==='Ready'?'<span class="tag ok">Ready</span>':''}`)}${items(o)}
 <div class="row">${s!=='Completed'?`${s!=='Ready'?`<button class="btn" data-st="${esc(o.id)}|Ready">Mark Ready</button>`:''}<button class="btn go" data-st="${esc(o.id)}|Completed">Picked Up</button>`:''}${tel(o.phone,'Call Customer')}</div></div>`}
function driverCard(o){const c=o.contact||{};return `<div class="ord">${head(o,dropped(o)?'<span class="tag ok">✓ Signed For</span>':'')}
 <p><b>${esc(o.address||'No address on file')}</b></p>${o.place?`<p class="mut">${esc(o.place)}</p>`:''}${o.load?`<p><b>Load-in:</b> ${esc(o.load)}</p>`:''}${o.gate?`<p><b>Gate or door code:</b> ${esc(o.gate)}</p>`:''}${o.arrive?`<p><b>Arrival notes:</b> ${esc(o.arrive)}</p>`:''}${items(o)}
 <div class="row">${o.address?`<a class="btn" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(o.address)}">Directions</a>`:''}${tel(o.phone,'Call Customer')}${tel(c.phone,c.name?'Call '+c.name:'Call Day-of Contact')}${dropped(o)?'':`<button class="btn go" data-drop="${esc(o.id)}">Drop-Off Sign-Off</button>`}</div></div>`}

function draw(){const r=V.role,all=V.orders||[],name=drive?'':((ME.find(x=>x.business_id===BIZ)||{}).name||''),mine=all.filter(o=>o.assigned&&o.assigned.toLowerCase()===name.toLowerCase());
 $('hb').textContent=V.business||'Bakery';$('hs').textContent=drive?`Delivery Route · ${day(V.today)}`:`${name} · ${ROLE[r]||''}`;
 const list=MINE?mine:all,by={};list.forEach(o=>(by[o.date]=by[o.date]||[]).push(o));
 let h=`<h1>${r==='kitchen'?'To Bake and Decorate':r==='counter'?'Today’s Pickups':'Delivery Route'}</h1>`;
 if(mine.length&&mine.length<all.length)h+=`<div class="seg noprint"><button class="btn${MINE?'':' on'}" data-mine="0">All</button><button class="btn${MINE?' on':''}" data-mine="1">Mine</button></div>`;
 if(!list.length)h+=`<p class="mut">${r==='counter'?'No pickups today.':r==='driver'?'No deliveries today or tomorrow.':'Nothing to make right now.'}</p>`;
 else h+=Object.keys(by).sort().map(d=>`<h2>${d===V.today?'Today, ':''}${day(d)}</h2>${by[d].map(r==='kitchen'?kitchenCard:r==='counter'?counterCard:driverCard).join('')}`).join('');
 h+=`<div class="row noprint">${r==='kitchen'&&list.length?'<button class="btn" data-print="1">Print Job Sheets</button>':''}<button class="btn" data-again="1">Refresh</button></div>${V.at?`<p class="mut noprint">Updated by the bakery ${esc(new Date(V.at).toLocaleString('en-US',{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'}))}</p>`:''}`;
 app.innerHTML=h;sign()}
const SG={};
async function sign(){const els=[...app.querySelectorAll('[data-pic]')],need=[...new Set(els.map(e=>e.dataset.pic).filter(p=>!SG[p]))];
 if(need.length)try{const se=await A.session();const r=await fetch(SB+'/storage/v1/object/sign/shop-files',{method:'POST',headers:{apikey:KEY,Authorization:'Bearer '+se.access_token,'Content-Type':'application/json'},body:JSON.stringify({expiresIn:3600,paths:need})});(await r.json()||[]).forEach(x=>{if(x.signedURL&&x.path)SG[x.path]=SB+'/storage/v1'+x.signedURL})}catch{}
 els.forEach(e=>{const u=SG[e.dataset.pic];if(u)e[e.tagName==='IMG'?'src':'href']=u})}
async function act(kind,payload){const e={kind,order:payload.order,item:payload.item,done:payload.done,v:payload.v};LOCAL.push(e);draw();
 try{if(drive)await rpc('shop_driver_drop',{p_token:drive,p_payload:payload});else await A.rpc('shop_helper_act',{p_business:BIZ,p_kind:kind,p_payload:payload});return true}catch{LOCAL=LOCAL.filter(x=>x!==e);draw();toast('That didn’t save. Check your connection and try again.');return false}}

function dropForm(o){dlg.innerHTML=`<h1 style="margin-top:0">Drop-Off Sign-Off</h1><p class="mut">${esc(o.customer)} · #${esc(o.no)}. The person receiving the cake signs here.</p><div class="two"><div class="field"><label for="df">First Name</label><input type="text" id="df" maxlength="40" autocomplete="off"></div><div class="field"><label for="dl">Last Name</label><input type="text" id="dl" maxlength="40" autocomplete="off"></div></div><div class="field"><label>Signature</label><canvas id="dc" width="600" height="220"></canvas></div><div class="field"><label for="dp">Photo of the Cake</label><input type="file" id="dp" accept="image/*" capture="environment"></div><p class="err" id="de"></p><div class="row"><button class="btn" data-x="close">Cancel</button><button class="btn" data-x="clear">Clear Signature</button><button class="btn go" data-x="save" data-id="${esc(o.id)}">Save Sign-Off</button></div>`;
 dlg.showModal();const c=$('dc'),g=c.getContext('2d');g.lineWidth=3;g.lineCap='round';g.strokeStyle='#241a33';let on=false;c.ink=0;
 const at=e=>{const r=c.getBoundingClientRect();return[(e.clientX-r.left)*c.width/r.width,(e.clientY-r.top)*c.height/r.height]};
 c.onpointerdown=e=>{on=true;c.setPointerCapture(e.pointerId);g.beginPath();g.moveTo(...at(e))};c.onpointermove=e=>{if(!on)return;g.lineTo(...at(e));g.stroke();c.ink++};c.onpointerup=c.onpointercancel=()=>{on=false}}
const shrink=f=>new Promise(res=>{const u=URL.createObjectURL(f),i=new Image();i.onload=()=>{const k=Math.min(1,900/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=i.width*k;c.height=i.height*k;c.getContext('2d').drawImage(i,0,0,c.width,c.height);URL.revokeObjectURL(u);res(c.toDataURL('image/jpeg',.7))};i.onerror=()=>res('');i.src=u});

document.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.mine!=null){MINE=d.mine==='1';draw()}
 else if(d.print)window.print();
 else if(d.again){LOCAL=[];await load();toast('Up to date')}
 else if(d.st){const[id,v]=d.st.split('|'),o=V.orders.find(x=>x.id===id);if(v==='Completed'&&(+o.bal||0)>0.005&&!confirm(`${o.customer} still owes ${money(o.bal)}. Has it been collected? Tap OK to mark Picked Up.`))return;if(await act('status',{order:id,v}))toast(v==='Ready'?'Marked Ready':'Marked Picked Up')}
 else if(d.drop)dropForm(V.orders.find(x=>x.id===d.drop));
 else if(d.x==='close')dlg.close();
 else if(d.x==='clear'){const c=$('dc');c.getContext('2d').clearRect(0,0,c.width,c.height);c.ink=0}
 else if(d.x==='save'){const first=$('df').value.trim(),last=$('dl').value.trim(),c=$('dc');if(!first||!last){$('de').textContent='Add their First Name and Last Name.';return}if(c.ink<5){$('de').textContent='Ask them to sign in the box.';return}const f=$('dp').files[0];if(!f){$('de').textContent='Take a photo of the cake first.';return}b.disabled=true;
  const photo=await shrink(f);if(await act('drop',{order:d.id,first,last,sig:c.toDataURL('image/png'),photo:photo.length<450000?photo:'',at:new Date().toISOString()})){dlg.close();toast('Signed and saved')}else b.disabled=false}
});
document.addEventListener('change',e=>{const t=e.target;if(t.dataset.prep){const[order,item]=t.dataset.prep.split('|');act('prep',{order,item,done:t.checked})}});
$('outBtn').onclick=async()=>{await A.signOut();location.href='/helper'};
setInterval(()=>{if(V&&!document.hidden&&!dlg.open){LOCAL=[];load()}},60000);
start();
})();
