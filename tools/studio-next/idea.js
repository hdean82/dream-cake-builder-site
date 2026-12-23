/* The Cake Idea: the words (typed on the welcome, below, or here), then a picture of the cake (made in Gemini), then send it or have Piper build it in 3D.
   Pictures come from the cake-idea function when it is on; until then the artist copies the words into Gemini and adds the picture here.
   Building uses the Studio's own Ask Piper window (cake-from-photo), so nothing about how a cake is built lives here. */
(()=>{if(window.DCS_VIEWER||document.documentElement.matches('.viewer,.client'))return;
const $=s=>W.querySelector(s),KEY='dcs-idea',OPEN='dcs-idea-open',JOB='dcs-idea-job',keep=(k,v)=>{try{v?sessionStorage.setItem(k,v):sessionStorage.removeItem(k)}catch{}},kept=k=>{try{return sessionStorage.getItem(k)||''}catch{return''}},FN='https://gcorvodfcxhumesttwvj.supabase.co/functions/v1/cake-idea';
const BAND='AI-GENERATED DESIGN  •  REAL-LIFE RESULTS WILL DIFFER';
const MSG='Here is an idea for your cake! It is a picture made with AI, so the real cake will look a little different. What do you love, and what would you change?';
const forGemini=w=>`Make one photorealistic picture of a custom cake that a cake artist could really make by hand.

What the customer said: "${w}"

Design it around what they told you. One to three tiers with clear, simple shapes. Six main decorations at most, each one a simple shape made of fondant, buttercream or sugar. Spell any name exactly as they wrote it, and add no other words, logos or watermarks. No people in the picture.

Show the whole cake from the front, slightly above, on a plain round cake board, in a bright bakery kitchen softly blurred behind. Tall picture, 3:4.`;
/* while the welcome or this window is open the page behind stays still, and the first-time tour waits (build.py) */
const hold=v=>document.documentElement.classList.toggle('ni',v);
const trap=(w,shut)=>w.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Escape')shut();if(e.key==='Tab'){const f=[...w.querySelectorAll('button,textarea,input')].filter(x=>!x.disabled&&x.offsetParent),a=f[0],z=f[f.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}}});
let W=null,pic=null,out=null,ready=false,busy=false,back=null,run=0;
const toast=t=>window.__nx?window.__nx.toast(t):say(t),words=()=>$('#niW').value.trim();
const say=(t,bad)=>{const m=$('#niMsg');m.textContent=t||'';m.classList.toggle('bad',!!bad)};
const session=async()=>window.DCBAuth?await DCBAuth.session().catch(()=>null):null;
async function ask(body){const se=await session();if(!se)throw new Error('Sign in to make a picture.');
 const r=await fetch(FN,{method:'POST',headers:{Authorization:'Bearer '+se.access_token,'Content-Type':'application/json'},body:JSON.stringify(body)}),j=await r.json().catch(()=>({}));
 if(!r.ok)throw new Error(j.error||'The picture could not be made. Try again in a minute.');return j}
async function copy(t,ok){try{await navigator.clipboard.writeText(t);toast(ok)}catch{const a=document.createElement('textarea');a.value=t;W.appendChild(a);a.select();let y=false;try{y=document.execCommand('copy')}catch{}a.remove();toast(y?ok:'Copying is blocked in this browser. Press and hold the words to copy them.')}}
const load=src=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>no(new Error('That picture could not be opened. Try a JPG or PNG.'));i.src=src});
/* the copy the customer gets: the artist's own logo (when the Studio has one) and a plain note that it was made with AI */
async function stamp(){const my=++run;out=null;paint();if(!pic)return;const im=await load(pic.url),k=Math.min(1,1600/Math.max(im.naturalWidth,im.naturalHeight)),w=Math.round(im.naturalWidth*k),h=Math.round(im.naturalHeight*k),c=document.createElement('canvas');c.width=w;c.height=h;
 const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,w,h);x.drawImage(im,0,0,w,h);
 if($('#niStamp').checked){const src=window.__nx&&window.__nx.logo&&window.__nx.logo();
  if(src){try{const l=await load(src),r=w*.085,cx=w-r*1.25,cy=r*1.25,f=r*1.36/Math.max(l.naturalWidth,l.naturalHeight);x.fillStyle='#ffffffd9';x.beginPath();x.arc(cx,cy,r,0,7);x.fill();x.drawImage(l,cx-l.naturalWidth*f/2,cy-l.naturalHeight*f/2,l.naturalWidth*f,l.naturalHeight*f)}catch{}}
  const b=Math.round(h*.046);x.fillStyle='#221d29d9';x.fillRect(0,h-b,w,b);let s=b*.46;x.textAlign='center';x.textBaseline='middle';x.fillStyle='#fff';do{x.font=`600 ${s}px "Source Sans 3",sans-serif`;s-=.5}while(x.measureText(BAND).width>w*.94&&s>6);x.fillText(BAND,w/2,h-b/2+1)}
 const bl=await new Promise(r=>c.toBlob(r,'image/jpeg',.92));if(my!==run)return;out=new File([bl],'cake-idea.jpg',{type:'image/jpeg'});const v=$('#niPic');if(v.src.startsWith('blob:'))URL.revokeObjectURL(v.src);v.src=URL.createObjectURL(out);paint()}
function paint(){const has=!!pic,sh=has&&out&&navigator.canShare&&navigator.canShare({files:[out]});W.classList.toggle('has',has);
 $('#niMake').hidden=!ready;$('#niMake').textContent=busy?'Making the Picture…':has?'Make Another Picture':'Make the Picture';$('#niMake').disabled=busy;
 $('#niCopy').className=ready?'lk':'bt';$('#niSend').textContent=sh?'Send the Picture':'Save the Picture';$('#niSend').disabled=$('#niBuild').disabled=!out||busy;$('#niText').hidden=!has}
async function setPic(f){if(!f)return;if(!/^image\//.test(f.type)){say('That is not a picture. Try a JPG or PNG.',1);return}const old=pic;pic={file:f,url:URL.createObjectURL(f)};say('');try{await stamp();if(old)URL.revokeObjectURL(old.url);$('#niNext').scrollIntoView({block:'nearest',behavior:'smooth'})}catch(e){URL.revokeObjectURL(pic.url);pic=old;say(e.message,1);if(old)stamp().catch(()=>{});else paint()}}
/* id: a picture already started (and paid for) before the page was reloaded */
async function make(id){if(busy)return;const w=words();if(!id&&w.length<8){say('Type what the customer told you first.',1);$('#niW').focus();return}
 busy=true;paint();say('Gemini is making the picture. It takes about a minute.');
 try{let j={status:'working'},miss=0;if(!id){id=(await ask({action:'create',words:w})).id;keep(JOB,id)}const t0=Date.now();
  /* phones drop the connection when you switch apps, so a few missed checks are fine */
  while(j.status==='working'){if(Date.now()-t0>240000)throw new Error('The picture is taking too long. Try again in a minute.');await new Promise(r=>setTimeout(r,5000));try{j=await ask({action:'poll',id});miss=0}catch(e){if(++miss>3)throw e}}
  if(!j.image)throw new Error('The picture did not come out. Try again.');const bl=await (await fetch(j.image)).blob();busy=false;await setPic(new File([bl],'cake.jpg',{type:bl.type||'image/jpeg'}))}catch(e){say(e.message,1)}keep(JOB,'');busy=false;paint()}
async function send(){if(!out)return;if(navigator.canShare&&navigator.canShare({files:[out]})){try{await navigator.share({files:[out],text:MSG})}catch(e){if(e.name!=='AbortError')toast('Sharing did not open. Press and hold the picture to save it.')}return}
 const a=document.createElement('a');a.href=URL.createObjectURL(out);a.download=out.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);toast('Picture saved. Copy the message to go with it.')}
/* hand the plain picture (no logo, no note) and the words to Ask Piper, then let her review screen take over */
function build(){if(!pic)return;if(!window.__nx){say('The Studio is still warming up. Try again in a moment.');return}close();window.__nx.keepFirst(handOver)}
function handOver(){document.getElementById('aiBtn').click();const f=document.getElementById('aiPhoto'),r=document.getElementById('aiReq'),go=document.getElementById('aiGo');
 try{const d=new DataTransfer();d.items.add(pic.file);f.files=d.files}catch{toast('This browser can not hand the picture over. Add it with Add Cake Photo.');return}
 f.dispatchEvent(new Event('change',{bubbles:true}));r.value=words()?'Build the cake in the picture. What the customer said, for the name and the occasion only: '+words():'';go.click()}
function close(){W.hidden=true;hold(false);keep(OPEN,'');back&&back.focus&&back.focus()}
function make1(){W=document.createElement('div');W.id='nxIdea';W.hidden=true;W.setAttribute('role','dialog');W.setAttribute('aria-modal','true');W.setAttribute('aria-labelledby','niH');
 W.innerHTML=`<div class="nib"><div class="nih"><h1 id="niH">The Cake Idea</h1><button type="button" class="nix" aria-label="Close">✕</button></div>
<div class="nig"><section class="ni1"><h2><label for="niW">What Is the Cake For?</label></h2><textarea id="niW" rows="5" maxlength="900" placeholder="My daughter is graduating with a nursing degree and she needs a cake. Her name is Lauren."></textarea><p>You can paste a customer's message. Leave out phone numbers and addresses.</p></section>
<section class="ni2"><h2>Get the Picture</h2><div class="nir"><button type="button" class="bt" id="niMake" hidden>Make the Picture</button><button type="button" class="bt" id="niCopy">Copy for Gemini</button><label class="lk" id="niAdd">Add a Picture<input type="file" id="niF" accept="image/*"></label></div><p id="niHow">Paste it into Gemini, save the picture you like, then add it here.</p><p id="niMsg" role="status"></p></section>
<figure><img id="niPic" alt="The cake idea"><span>The cake picture shows here</span></figure>
<section class="ni3" id="niNext"><h2>Then Pick One</h2><div class="nip"><div><h3>Send It</h3><p>They see the idea and tell you what to change.</p><label class="nic"><input type="checkbox" id="niStamp" checked>Add my logo and the AI note</label><button type="button" class="bt" id="niSend" disabled>Send the Picture</button><button type="button" class="lk" id="niText" hidden>Copy a Message</button></div><div><h3>Build It in 3D</h3><p>Piper, our AI helper, rebuilds it here so you get sizes and servings. Carved and sculpted cakes come out simpler.</p><button type="button" class="bt" id="niBuild" disabled>Build It</button></div></div></section></div></div>`;
 document.body.appendChild(W);$('.nix').onclick=close;$('#niMake').onclick=()=>make();$('#niSend').onclick=send;$('#niBuild').onclick=build;$('#niText').onclick=()=>copy(MSG,'Message copied.');
 $('#niCopy').onclick=()=>{const w=words();if(w.length<8){say('Type what the customer told you first.',1);$('#niW').focus();return}say('');copy(forGemini(w),'Copied. Paste it into Gemini.')};
 $('#niF').onchange=e=>{const f=e.target.files[0];e.target.value='';setPic(f)};$('#niStamp').onchange=()=>stamp().catch(()=>{});
 $('#niW').oninput=e=>keep(KEY,e.target.value);$('#niW').value=kept(KEY);
 trap(W,close)}
/* go: Create It was tapped, so the picture starts by itself when pictures are on */
window.__nxIdea=async(t,f,go)=>{if(!W)make1();back=document.activeElement;W.hidden=false;hold(true);keep(OPEN,'1');if(t!=null){$('#niW').value=t;keep(KEY,t)}if(go&&!busy&&pic){URL.revokeObjectURL(pic.url);pic=out=null;run++}paint();$('.nix').focus();if(f)setPic(f);
 if(!ready){try{ready=!!(await ask({action:'status'})).ready}catch{}if(ready){$('#niHow').textContent='Gemini makes it from their words. You can also use a picture you already have.';paint()}}
 if(ready&&!busy&&!f){const j=kept(JOB);if(go)make();else if(j&&!pic)make(j)}};
/* The welcome: what the Studio asks when you come in. It covers the loading screen, so the words can be typed while the cake warms up. */
const season=()=>{const d=new Date(),m=d.getMonth(),n=d.getDate();
 if(m===11&&n<26)return['Christmas','A Christmas cake with holly, gold stars and snowy white frosting.'];if(m===11||m===0&&n<8)return["New Year's","A New Year's party in black and gold, with stars all over."];
 return[['Winter','A snowy winter cake in white and silver with sugar snowflakes.'],["Valentine's Day","A Valentine's cake in deep red with roses and little hearts."],['Spring','A spring cake with daisies and butterflies in soft yellow.'],['Easter','An Easter cake with a bunny, tulips and pastel stripes.'],["Mother's Day","A Mother's Day cake with peonies in blush and ivory."],["Father's Day","My dad loves golf. A Father's Day cake in green and navy."],['Fourth of July','A Fourth of July cake with stars in red, white and blue.'],['Back to School','A back to school cake with pencils, an apple and a chalkboard.'],['Fall','A fall cake with leaves and pumpkins in burnt orange and cream.'],['Halloween','A Halloween cake with bats, a full moon and purple frosting.'],['Thanksgiving','A Thanksgiving cake with wheat, figs and warm cream frosting.']][m]};
const IDEAS=()=>[season(),['Graduation','My daughter is graduating with a nursing degree. Her name is Lauren.'],['Wedding','A garden wedding for 80 guests. White frosting, sage greenery and a little gold.'],['First Birthday','Noah is turning one. Woodland animals in soft green and brown.'],['Baby Shower','A baby shower with clouds, stars and a sleepy moon in pale blue and cream.'],['Retirement','My dad Frank is retiring. He loves fishing, his old red truck and navy blue.']];
const E=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let Y=null;const whenReady=f=>{const t0=Date.now(),t=setInterval(()=>{if(window.__nx&&window.__nxGo&&!document.getElementById('loading')){clearInterval(t);f()}else if(Date.now()-t0>90000)clearInterval(t)},80)};
/* a cake is open when anything on it differs from the plain one the Studio starts with */
const openCake=()=>{let d=null;try{d=window.__nx?window.__nx.design:JSON.parse(localStorage.getItem('dcs-autosave'))}catch{}if(!d||!Array.isArray(d.tiers))return false;
 return(d.name&&d.name!=='Untitled Cake')||d.tiers.length>1||!!(d.message&&d.message.text)||(d.tiers[0].decor||[]).length>0};
function bye(){if(!Y)return;Y.remove();Y=null;hold(false)}
function hi(){if(Y)return;const L=IDEAS(),was=openCake();Y=document.createElement('div');Y.id='nxHi';Y.setAttribute('role','dialog');Y.setAttribute('aria-modal','true');Y.setAttribute('aria-labelledby','nhH');
 Y.innerHTML=`<div class="nib"><div class="nih"><span class="nhl">Dream Cake Builder</span><button type="button" class="lk" id="nhSkip">${was?'Back to My Cake':'Skip'}</button></div>
<div class="nhg"><section><h1 id="nhH">Is There an Inspiration You'd Like to Create?</h1><p class="nhp"><img src="/assets/friends/piper.svg?v=2" alt="" width="22" height="32"><span>I'm Piper, your AI helper. Tell me about it in a sentence or two.</span></p>
<textarea id="nhW" rows="2" maxlength="900" aria-labelledby="nhH" placeholder="Who is it for? What do they love? Any colors?"></textarea><p id="nhMsg" role="status"></p><div class="nir"><button type="button" class="bt" id="nhGo">Create It</button><label class="lk">I Have a Picture<input type="file" id="nhF" accept="image/*"></label></div></section>
<section><h2>Or Try One of These</h2><div class="nhi">${L.map(([a,b],i)=>`<button type="button" data-i="${i}"><b>${E(a)}</b><span>${E(b)}</span></button>`).join('')}</div></section></div>
<div class="nhs"><span>Or</span><button type="button" class="lk" data-s="theme">A Theme</button><button type="button" class="lk" data-s="box">Cake Box</button><button type="button" class="lk" data-s="blank">Blank Cake</button></div></div>`;
 document.body.appendChild(Y);hold(true);const y=s=>Y.querySelector(s),t=y('#nhW'),msg=m=>{y('#nhMsg').textContent=m};t.value=kept(KEY);
 t.oninput=()=>{keep(KEY,t.value);msg('')};y('#nhSkip').onclick=bye;trap(Y,bye);
 y('#nhGo').onclick=()=>{const w=t.value.trim();if(w.length<8){msg('Tell me a little about the cake first, or tap an idea.');t.focus();return}bye();window.__nxIdea(w,null,true)};
 y('#nhF').onchange=e=>{const f=e.target.files[0],w=t.value.trim();if(!f)return;bye();window.__nxIdea(w,f)};
 y('.nhi').onclick=e=>{const b=e.target.closest('[data-i]');if(!b)return;t.value=L[+b.dataset.i][1];keep(KEY,t.value);msg('Change any of the words to make it yours.');Y.querySelectorAll('[data-i]').forEach(x=>x.classList.toggle('on',x===b));Y.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})};
 y('.nhs').onclick=e=>{const b=e.target.closest('[data-s]');if(!b)return;const k=b.dataset.s;bye();whenReady(()=>{if(k==='theme')document.getElementById('themesBtn').click();else if(k==='box')document.getElementById('designsBtn').click();else{if(openCake())document.getElementById('newBtn').click();window.__nxGo(0)}})};
 y('#nhH').tabIndex=-1;y('#nhH').focus({preventScroll:true})}
window.__nxHi=hi;
/* links that open something of their own (a theme, a request, a piece) go straight there; back from the Gemini app after a reload, the idea is still open */
if(!window.__nxNoHi&&!document.documentElement.matches('.no3d')&&!/[?&](theme|request|piece|review|view|shot|code)=/.test(location.search)){if(kept(OPEN))window.__nxIdea();else hi()}
})();
