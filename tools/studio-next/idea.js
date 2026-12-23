/* A Customer's Idea: the customer's words, then a picture of the cake (made in Gemini), then send it or have Piper build it in 3D.
   Pictures come from the cake-idea function when it is on; until then the artist copies the words into Gemini and adds the picture here.
   Building uses the Studio's own Ask Piper window (cake-from-photo), so nothing about how a cake is built lives here. */
(()=>{if(window.DCS_VIEWER||document.documentElement.matches('.viewer,.client'))return;
const $=s=>W.querySelector(s),KEY='dcs-idea',FN='https://gcorvodfcxhumesttwvj.supabase.co/functions/v1/cake-idea';
const BAND='AI-GENERATED DESIGN  •  REAL-LIFE RESULTS WILL DIFFER';
const MSG='Here is an idea for your cake! It is a picture made with AI, so the real cake will look a little different. What do you love, and what would you change?';
const forGemini=w=>`Make one photorealistic picture of a custom cake that a cake artist could really make by hand.

What the customer said: "${w}"

Design it around what they told you. One to three tiers with clear, simple shapes. Six main decorations at most, each one a simple shape made of fondant, buttercream or sugar. Spell any name exactly as they wrote it, and add no other words, logos or watermarks. No people in the picture.

Show the whole cake from the front, slightly above, on a plain round cake board, in a bright bakery kitchen softly blurred behind. Tall picture, 3:4.`;
let W=null,pic=null,out=null,ready=false,busy=false,back=null,run=0;
const toast=t=>window.__nx.toast(t),words=()=>$('#niW').value.trim();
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
 if($('#niStamp').checked){const src=window.__nx.logo&&window.__nx.logo();
  if(src){try{const l=await load(src),r=w*.085,cx=w-r*1.25,cy=r*1.25,f=r*1.36/Math.max(l.naturalWidth,l.naturalHeight);x.fillStyle='#ffffffd9';x.beginPath();x.arc(cx,cy,r,0,7);x.fill();x.drawImage(l,cx-l.naturalWidth*f/2,cy-l.naturalHeight*f/2,l.naturalWidth*f,l.naturalHeight*f)}catch{}}
  const b=Math.round(h*.046);x.fillStyle='#221d29d9';x.fillRect(0,h-b,w,b);let s=b*.46;x.textAlign='center';x.textBaseline='middle';x.fillStyle='#fff';do{x.font=`600 ${s}px "Source Sans 3",sans-serif`;s-=.5}while(x.measureText(BAND).width>w*.94&&s>6);x.fillText(BAND,w/2,h-b/2+1)}
 const bl=await new Promise(r=>c.toBlob(r,'image/jpeg',.92));if(my!==run)return;out=new File([bl],'cake-idea.jpg',{type:'image/jpeg'});const v=$('#niPic');if(v.src.startsWith('blob:'))URL.revokeObjectURL(v.src);v.src=URL.createObjectURL(out);paint()}
function paint(){const has=!!pic,sh=has&&out&&navigator.canShare&&navigator.canShare({files:[out]});W.classList.toggle('has',has);
 $('#niMake').hidden=!ready;$('#niMake').textContent=busy?'Making the Picture…':has?'Make Another Picture':'Make the Picture';$('#niMake').disabled=busy;
 $('#niCopy').className=ready?'lk':'bt';$('#niSend').textContent=sh?'Send the Picture':'Save the Picture';$('#niSend').disabled=$('#niBuild').disabled=!out||busy;$('#niText').hidden=!has}
async function setPic(f){if(!f)return;if(!/^image\//.test(f.type)){say('That is not a picture. Try a JPG or PNG.',1);return}const old=pic;pic={file:f,url:URL.createObjectURL(f)};say('');try{await stamp();if(old)URL.revokeObjectURL(old.url);$('#niNext').scrollIntoView({block:'nearest',behavior:'smooth'})}catch(e){URL.revokeObjectURL(pic.url);pic=old;say(e.message,1);if(old)stamp().catch(()=>{});else paint()}}
async function make(){const w=words();if(w.length<8){say('Type what the customer told you first.',1);$('#niW').focus();return}
 busy=true;paint();say('Gemini is making the picture. It takes about a minute.');
 try{let j=await ask({action:'create',words:w});const id=j.id,t0=Date.now();while(j.status==='working'){if(Date.now()-t0>240000)throw new Error('The picture is taking too long. Try again in a minute.');await new Promise(r=>setTimeout(r,5000));j=await ask({action:'poll',id})}
  if(!j.image)throw new Error('The picture did not come out. Try again.');const bl=await (await fetch(j.image)).blob();busy=false;await setPic(new File([bl],'cake.jpg',{type:bl.type||'image/jpeg'}))}catch(e){say(e.message,1)}busy=false;paint()}
async function send(){if(!out)return;if(navigator.canShare&&navigator.canShare({files:[out]})){try{await navigator.share({files:[out],text:MSG})}catch(e){if(e.name!=='AbortError')toast('Sharing did not open. Press and hold the picture to save it.')}return}
 const a=document.createElement('a');a.href=URL.createObjectURL(out);a.download=out.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);toast('Picture saved. Copy the message to go with it.')}
/* hand the plain picture (no logo, no note) and the words to Ask Piper, then let her review screen take over */
function build(){if(!pic)return;document.getElementById('aiBtn').click();const f=document.getElementById('aiPhoto'),r=document.getElementById('aiReq'),go=document.getElementById('aiGo');
 try{const d=new DataTransfer();d.items.add(pic.file);f.files=d.files}catch{toast('This browser can not hand the picture over. Add it with Add Cake Photo.');close();return}
 f.dispatchEvent(new Event('change',{bubbles:true}));r.value=words()?'Build the cake in the picture. What the customer said, for the name and the occasion only: '+words():'';close();go.click()}
function close(){W.hidden=true;document.documentElement.classList.remove('ni');back&&back.focus&&back.focus()}
function make1(){W=document.createElement('div');W.id='nxIdea';W.hidden=true;W.setAttribute('role','dialog');W.setAttribute('aria-modal','true');W.setAttribute('aria-labelledby','niH');
 W.innerHTML=`<div class="nib"><div class="nih"><h1 id="niH">A Customer's Idea</h1><button type="button" class="nix" aria-label="Close">✕</button></div>
<div class="nig"><section class="ni1"><h2><label for="niW">What Did They Say?</label></h2><textarea id="niW" rows="5" maxlength="900" placeholder="My daughter is graduating with a nursing degree and she needs a cake. Her name is Lauren."></textarea><p>Paste their message. Leave out phone numbers and addresses.</p></section>
<section class="ni2"><h2>Get the Picture</h2><div class="nir"><button type="button" class="bt" id="niMake" hidden>Make the Picture</button><button type="button" class="bt" id="niCopy">Copy for Gemini</button><label class="lk" id="niAdd">Add a Picture<input type="file" id="niF" accept="image/*"></label></div><p id="niHow">Paste it into Gemini, save the picture you like, then add it here.</p><p id="niMsg" role="status"></p></section>
<figure><img id="niPic" alt="The cake idea"><span>The cake picture shows here</span></figure>
<section class="ni3" id="niNext"><h2>Then Pick One</h2><div class="nip"><div><h3>Send It</h3><p>They see the idea and tell you what to change.</p><label class="nic"><input type="checkbox" id="niStamp" checked>Add my logo and the AI note</label><button type="button" class="bt" id="niSend" disabled>Send the Picture</button><button type="button" class="lk" id="niText" hidden>Copy a Message</button></div><div><h3>Build It in 3D</h3><p>Piper, our AI helper, rebuilds it here so you get sizes and servings. Carved and sculpted cakes come out simpler.</p><button type="button" class="bt" id="niBuild" disabled>Build It</button></div></div></section></div></div>`;
 document.body.appendChild(W);$('.nix').onclick=close;$('#niMake').onclick=make;$('#niSend').onclick=send;$('#niBuild').onclick=build;$('#niText').onclick=()=>copy(MSG,'Message copied.');
 $('#niCopy').onclick=()=>{const w=words();if(w.length<8){say('Type what the customer told you first.',1);$('#niW').focus();return}say('');copy(forGemini(w),'Copied. Paste it into Gemini.')};
 $('#niF').onchange=e=>{const f=e.target.files[0];e.target.value='';setPic(f)};$('#niStamp').onchange=()=>stamp().catch(()=>{});
 $('#niW').oninput=e=>{try{sessionStorage.setItem(KEY,e.target.value)}catch{}};try{$('#niW').value=sessionStorage.getItem(KEY)||''}catch{}
 W.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Escape')close();if(e.key==='Tab'){const f=[...W.querySelectorAll('button,textarea,input')].filter(x=>!x.disabled&&x.offsetParent),a=f[0],z=f[f.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}}})}
window.__nxIdea=async()=>{if(!W)make1();back=document.activeElement;W.hidden=false;document.documentElement.classList.add('ni');paint();$('.nix').focus();
 if(!ready){try{ready=!!(await ask({action:'status'})).ready}catch{}if(ready){$('#niHow').textContent='Gemini makes it from their words. You can also use a picture you already have.';paint()}}}})();
