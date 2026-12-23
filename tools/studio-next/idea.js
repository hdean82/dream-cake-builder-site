/* The Cake Idea: the words (typed on the welcome, below, or here), then a picture of the cake (made in Gemini), then send it or have Piper build it in 3D.
   Pictures come from the cake-idea function when it is on; until then the artist copies the words into Gemini and adds the picture here.
   Building uses the Studio's own Ask Piper window (cake-from-photo), so nothing about how a cake is built lives here. */
(()=>{if(window.DCS_VIEWER||document.documentElement.matches('.viewer,.client')||/[?&]attach=1/.test(location.search))return;
const $=s=>W.querySelector(s),KEY='dcs-idea',OPEN='dcs-idea-open',JOB='dcs-idea-job',PLAN='dcs-idea-plan',TIERS='dcs-idea-tiers',FIN='dcs-idea-finish',keep=(k,v)=>{try{v?sessionStorage.setItem(k,v):sessionStorage.removeItem(k)}catch{}},kept=k=>{try{return sessionStorage.getItem(k)||''}catch{return''}},FN='https://gcorvodfcxhumesttwvj.supabase.co/functions/v1/cake-idea';
const BAND='AI Design Idea  •  Your Real Cake Will Be Handmade Just for You';
const msg=ai=>'Here is an idea for your cake! '+(ai?'It is a picture made with AI, and your real cake will be handmade just for you. ':'')+'What do you love, and what would you change?';
const forGemini=w=>`Make one photorealistic picture of a custom cake that a cake artist could really make by hand.
${insp?'\nI am attaching a picture for inspiration. Make a new cake in the same style and colors, not a copy of it.\n':''}${w?`
What the customer said: "${w}"`:''}

Design it around what they told you, with one clear idea from it as the main decoration. ${kept(TIERS)?'Exactly '+kept(TIERS)+(kept(TIERS)==='1'?' tier':' tiers'):'One to three tiers'}, stacked straight, each covered in ${kept(FIN).toLowerCase()||'buttercream or fondant'}. Three to five exact colors. Six kinds of decoration at most, each one something an experienced cake artist can make by hand from fondant, gum paste, buttercream or sugar. Nothing floating, glowing or lifelike. Spell any name exactly as they wrote it, and add no other words, logos or watermarks. No people in the picture.

Show the whole cake from the front, slightly above, on a plain round cake board with a little space on every side. Behind and under it is one plain, smooth, empty backdrop in very light warm gray, a touch darker than white frosting. Tall picture, 3:4.`;
/* the two things Piper always wants to know; the same answers show on the welcome and in The Cake Idea */
const picks=()=>`<div class="nik"><label>How Many Tiers?<select data-k="${TIERS}"><option value="">Piper Picks</option>${[1,2,3,4,5].map(n=>`<option value="${n}">${n} ${n>1?'Tiers':'Tier'}</option>`).join('')}</select></label><label>Frosting<select data-k="${FIN}"><option value="">Piper Picks</option><option>Buttercream</option><option>Fondant</option></select></label></div>`;
const pickSync=w=>w.querySelectorAll('.nik select').forEach(s=>{s.value=kept(s.dataset.k);s.onchange=()=>keep(s.dataset.k,s.value)});
/* while the welcome or this window is open the page behind stays still, and the first-time tour waits (build.py) */
const hold=v=>document.documentElement.classList.toggle('ni',v);
const trap=(w,shut)=>w.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Escape')shut();if(e.key==='Tab'){const f=[...w.querySelectorAll('button,textarea,select,input')].filter(x=>!x.disabled&&x.offsetParent),a=f[0],z=f[f.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}}});
let W=null,pic=null,insp=null,plan=null,copied=false,out=null,ready=false,quota=null,busy=false,back=null,run=0,undo=[],shelf=[];
const toast=t=>window.__nx?window.__nx.toast(t):say(t),words=()=>$('#niW').value.trim();
const say=(t,bad)=>{const m=$('#niMsg');m.textContent=t||'';m.classList.toggle('bad',!!bad)};
/* messages show next to the button that was tapped */
const at=fix=>{const m=$('#niMsg'),h=fix?$('#niFix'):$('.ni2');if(m.parentNode!==h)h.append(m)};
const session=async()=>window.DCBAuth?await DCBAuth.session().catch(()=>null):null;
async function ask(body){const se=await session();if(!se)throw new Error('Sign in to make a picture.');
 const r=await fetch(FN,{method:'POST',headers:{Authorization:'Bearer '+se.access_token,'Content-Type':'application/json'},body:JSON.stringify(body)}),j=await r.json().catch(()=>({}));
 if(j.limit!=null)quota={kind:j.kind,limit:j.limit,left:j.left};if(!r.ok)throw new Error(j.error||'The picture could not be made. Try again in a minute.');return j}
async function copy(t,ok){try{await navigator.clipboard.writeText(t);toast(ok)}catch{const a=document.createElement('textarea');a.value=t;W.appendChild(a);a.select();let y=false;try{y=document.execCommand('copy')}catch{}a.remove();toast(y?ok:'Copying is blocked in this browser. Press and hold the words to copy them.')}}
const load=src=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>no(new Error('That picture could not be opened. Try a JPG or PNG.'));i.src=src});
/* Our cake mascot, faint and repeated behind the cake like the Studio's own backdrop, on every picture made here (owner, Dec 23).
   It is drawn only where the plain backdrop is: that is found by walking in from the edges of the picture until the color changes, so nothing lands on the cake.
   When the backdrop is not plain, the pattern stays near the edges, away from the cake. */
async function paper(x,im,w,h){const m=await load('/assets/app/mascot-320.webp'),cv=(a,b)=>{const c=document.createElement('canvas');c.width=a;c.height=b;return c};
 const sw=Math.min(420,w),sh=Math.round(sw*h/w),n=sw*sh,s=cv(sw,sh),g=s.getContext('2d',{willReadFrequently:true});g.imageSmoothingQuality='high';g.drawImage(im,0,0,sw,sh);
 const d=g.getImageData(0,0,sw,sh),p=d.data,N=6;
 /* a real backdrop has soft light and shade, so its color is a smooth surface, first worked out from the edges, then again from everything that matched */
 const F=(x,y)=>{x=x/sw*2-1;y=y/sh*2-1;return[1,x,y,x*x,y*y,x*y]};
 const fit=use=>[0,1,2].map(c=>{const M=Array.from({length:N},()=>new Float64Array(N+1));for(let y=0;y<sh;y+=2)for(let X=0;X<sw;X+=2){const j=y*sw+X;if(!use(X,y,j))continue;const v=F(X,y),z=p[j*4+c];for(let r=0;r<N;r++){for(let k=0;k<N;k++)M[r][k]+=v[r]*v[k];M[r][N]+=v[r]*z}}
  for(let r=0;r<N;r++){M[r][r]+=.01;for(let k=0;k<N;k++)if(k!==r){const q=M[k][r]/M[r][r];for(let e=r;e<=N;e++)M[k][e]-=q*M[r][e]}}return M.map((r,i)=>r[N]/r[i])});
 const flood=B=>{const on=new Uint8Array(n),q=new Int32Array(n);let a=0,z=0;
  const add=j=>{if(on[j])return;const v=F(j%sw,j/sw|0),e=B.map((b,c)=>p[j*4+c]-b.reduce((t,x,i)=>t+x*v[i],0)),L=e[0]*.3+e[1]*.59+e[2]*.11;if(L<11&&L>-45&&Math.abs(e[0]-e[1])<11&&Math.abs(e[2]-e[1])<11){on[j]=1;q[z++]=j}};
  for(let i=0;i<sw;i++)add(i);for(let y=0;y<sh;y++){add(y*sw);add(y*sw+sw-1)}
  while(a<z){const j=q[a++],i=j*4,cx=j%sw,step=k=>{const e=k*4;if(Math.abs(p[e]-p[i])+Math.abs(p[e+1]-p[i+1])+Math.abs(p[e+2]-p[i+2])<13)add(k)};if(cx)step(j-1);if(cx<sw-1)step(j+1);if(j>=sw)step(j-sw);if(j<n-sw)step(j+sw)}return[on,z]};
 let[on,z]=flood(fit((x,y)=>x<sw*.07||x>sw*.93||y<sh*.08));if(z>n*.2)[on,z]=flood(fit((x,y,j)=>on[j]));
 let top=0;for(let i=0;i<sw;i++)top+=on[i];const plain=top>sw*.9&&z>n*.25&&z<n*.92;
 /* the cake is the biggest thing that is not backdrop. White frosting can look just like the backdrop, so nothing between the cake's left and right edge ever gets the pattern, and everything outside does */
 const id=new Int32Array(n),q=new Int32Array(n);let big=0,best=0,k=0;for(let j=0;j<n;j++){if(on[j]||id[j])continue;let a=0,e=0;id[j]=++k;q[e++]=j;while(a<e){const i=q[a++],cx=i%sw,go=m=>{if(!on[m]&&!id[m]){id[m]=k;q[e++]=m}};if(cx)go(i-1);if(cx<sw-1)go(i+1);if(i>=sw)go(i-sw);if(i<n-sw)go(i+sw)}if(e>best){best=e;big=k}}
 const near=Math.max(12,n*.0004),size=new Int32Array(k+1);for(let j=0;j<n;j++)size[id[j]]++;
 /* a board's rim can come loose from the cake: any good sized piece that reaches past the cake's middle on both sides belongs to it */
 const x0=new Int32Array(k+1).fill(sw),x1=new Int32Array(k+1).fill(-1);for(let j=0;j<n;j++){const o=id[j],X=j%sw;if(o){if(X<x0[o])x0[o]=X;if(X>x1[o])x1[o]=X}}
 const mid=(x0[big]+x1[big])/2,ours=new Uint8Array(k+1);for(let o=1;o<=k;o++)ours[o]=o===big||(size[o]>best*.01&&x0[o]<mid&&x1[o]>mid)?1:0;
 const box=[];for(let y=0;y<sh;y++){let l=-1,r=-1;for(let i=0;i<sw;i++)if(ours[id[y*sw+i]]){if(l<0)l=i;r=i}box.push([l,r])}
 /* a white board can look just like a light backdrop, with only its front rim showing. It is a circle seen from the side, so its back edge is worked out from the front one */
 const ys=box.map((b,y)=>b[0]<0?-1:y).filter(y=>y>=0),lo=ys[ys.length-1],hi=ys[0];let wy=-1,ww=0;for(let y=Math.round(lo-(lo-hi)*.45);y<=lo;y++)if(box[y]&&box[y][0]>=0&&box[y][1]-box[y][0]>=ww){ww=box[y][1]-box[y][0];wy=y}
 if(wy>=0){const A=ww/2,C=(box[wy][0]+box[wy][1])/2,R=Math.min(lo-wy+3,A*.45);for(let y=Math.max(0,Math.ceil(wy-R));y<wy;y++){const e=A*Math.sqrt(1-((wy-y)/R)**2),b=box[y],l=Math.round(C-e),r=Math.round(C+e);if(b[0]<0){b[0]=l;b[1]=r}else{b[0]=Math.min(b[0],l);b[1]=Math.max(b[1],r)}}}
 for(let y=0;y<sh;y++){let l=sw,r=-1;for(let v=-3;v<4;v++){const b=box[y+v];if(b&&b[0]>=0){l=Math.min(l,b[0]-2);r=Math.max(r,b[1]+2)}}for(let i=0;i<sw;i++){const j=y*sw+i,o=id[j];p[j*4+3]=(i>=l&&i<=r)||(o&&!ours[o]&&size[o]>near)?0:255}}
 const c=cv(w,h),t=c.getContext('2d'),sz=w*.125,ar=m.naturalHeight/m.naturalWidth,gx=sz*1.75,gy=sz*ar*1.55,K=sw/w;
 /* every mascot is whole. One that would be cut by the cake, a shadow or something beside it moves over a little, and if there is no room it is left out */
 const pts=[],ms=Math.ceil(Math.hypot(sz,sz*ar)*K)+2,mc=cv(ms,ms),mg=mc.getContext('2d',{willReadFrequently:true});mg.translate(ms/2,ms/2);mg.rotate(-.18);mg.drawImage(m,-sz*K/2,-sz*ar*K/2,sz*K,sz*ar*K);{const a=mg.getImageData(0,0,ms,ms).data;for(let y=0;y<ms;y++)for(let X=0;X<ms;X++)if(a[(y*ms+X)*4+3]>60)pts.push([X-ms/2,y-ms/2])}
 const fade=(X,y)=>Math.max(0,Math.min(1,(Math.hypot(X/sw-.5,y/sh-.52)-.34)/.22));
 const room=(X,y)=>{X*=K;y*=K;let cut=0,seen=0,lo=1;for(const[a,b]of pts){const px=Math.round(X+a),py=Math.round(y+b);if(px<0||py<0||px>=sw||py>=sh)continue;seen++;if(plain){if(!p[(py*sw+px)*4+3]&&++cut>pts.length*.012)return 0}else{lo=Math.min(lo,fade(px,py));if(!lo)return 0}}return seen?plain?1:Math.min(1,lo*1.8):0};
 const spots=[],wait=[];for(let row=0,y=sz*.35;y<h+sz;row++,y+=gy)for(let X=(row%2?gx/2:0);X<w+sz;X+=gx){const a=room(X,y);if(a)spots.push([X,y,a]);else if(plain)wait.push([X,y])}
 const near2=[];for(let dy=-2;dy<=2;dy++)for(let dx=-12;dx<=12;dx++)near2.push([dx*gx*.045,dy*gy*.09]);near2.sort((a,b)=>Math.hypot(...a)-Math.hypot(...b));
 for(const[X,y]of wait)for(const[dx,dy]of near2){const u=X+dx,v=y+dy;if(u<sz*.3||u>w-sz*.3||spots.some(q=>Math.abs(q[0]-u)<sz*1.12&&Math.abs(q[1]-v)<sz*ar*1.08))continue;if(room(u,v)){spots.push([u,v,1]);break}}
 for(const[X,y,a]of spots){t.save();t.globalAlpha=a;t.translate(X,y);t.rotate(-.18);t.drawImage(m,-sz/2,-sz*ar/2,sz,sz*ar);t.restore()}
 if(plain){t.globalCompositeOperation='destination-in';t.imageSmoothingQuality='high';g.putImageData(d,0,0);t.drawImage(s,0,0,w,h)}
 x.save();x.globalAlpha=.16;x.drawImage(c,0,0);x.restore();return plain}
/* The AI note goes on pictures made here. A picture the artist adds may be their own cake or Studio design (owner, Dec 23), so they say if it was made with AI. */
const isAI=()=>!!pic&&(pic.made||$('#niAI').checked);
/* the bar at the bottom: the AI note, and our name under it on pictures made here only (owner, Dec 23) */
function bar(x,w,h,ours){const b=Math.round(h*(ours?.074:.046)),u=h*.046,line=(t,y,z,g,c)=>{x.fillStyle=c;do{x.font=`${g} ${z}px "Source Sans 3",sans-serif`;z-=.5}while(x.measureText(t).width>w*.94&&z>6);x.fillText(t,w/2,y)};
 x.fillStyle='#221d29d9';x.fillRect(0,h-b,w,b);x.textAlign='center';x.textBaseline='middle';line(BAND,ours?h-b*.65:h-b/2+1,u*.46,600,'#fff');if(ours)line('Made With Dream Cake Builder',h-b*.27,u*.4,400,'#fffffff0')}
/* the copy the customer gets: our mascot pattern on the backdrop and a plain note that it was made with AI. No artist logo, on purpose (owner, Dec 23) */
async function stamp(){const my=++run;out=null;paint();if(!pic)return;const im=await load(pic.url),k=Math.min(1,1600/Math.max(im.naturalWidth,im.naturalHeight)),w=Math.round(im.naturalWidth*k),h=Math.round(im.naturalHeight*k),c=document.createElement('canvas');c.width=w;c.height=h;
 const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,w,h);x.drawImage(im,0,0,w,h);if(pic.made)try{pic.plain=await paper(x,im,w,h)}catch{}
 if(isAI())bar(x,w,h,pic.made)
 const bl=await new Promise(r=>c.toBlob(r,'image/jpeg',.92));if(my!==run)return;out=new File([bl],'cake-idea.jpg',{type:'image/jpeg'});const v=$('#niPic');if(v.src.startsWith('blob:'))URL.revokeObjectURL(v.src);v.src=URL.createObjectURL(out);paint()}
/* how many pictures are left on this plan (cake-idea sends it); site admins see no count */
const gone=()=>!!quota&&quota.left<1,leftSay=()=>{const q=quota;if(!ready||!q||q.kind==='admin')return'';const t=q.kind==='trial';return q.left<1?(t?`You have used all ${q.limit} cake pictures in your free trial. Pick a plan to make more.`:`You have used all ${q.limit} cake pictures for this month. More on the 1st.`)+' You can still copy the words for Gemini or add a picture.':`${q.left} of ${q.limit} cake pictures left ${t?'in your free trial':'this month'}.`};
function paint(){const has=!!pic,fix=has&&pic.made&&ready,sh=has&&out&&navigator.canShare&&navigator.canShare({files:[out]});W.classList.toggle('has',has);W.classList.toggle('plan',!!plan||fix);$('#niFix').hidden=!fix;$('#niFixGo').disabled=$('#niFixW').disabled=!!busy||gone();$('#niLeft').textContent=leftSay();$('#niFixGo').textContent=busy==='fix'?'Changing It…':'Make the Change';$('#niUndo').hidden=!undo.length||!!busy;
 $('#niMake').hidden=!ready||gone()&&busy!==true;$('#niMake').textContent=busy===true?'Making the Picture…':has&&!pic.made&&insp?'Make a New Cake Like This':has?'Make a Different Cake':'Make the Picture';$('#niMake').disabled=!!busy;
 $('#niCopy').className=ready&&!gone()?'lk':'bt';$('#niSend').textContent=sh?'Send the Picture':'Save the Picture';$('#niSend').disabled=$('#niBuild').disabled=$('#niQuote').disabled=!out||!!busy;shelfPaint();$('#niText').hidden=!has;$('#niAIl').hidden=!has||pic.made;$('#niDrop').hidden=!insp||!ready||!!busy;
 $('#niHow').hidden=ready&&gone();if(ready)$('#niHow').textContent=insp?'Piper studies your picture and designs a new cake like it, one you can really make. Type any changes in the box above, such as sage green or no flowers.':'Piper turns their words into a cake you can really make, then Gemini paints it. You can also use a picture you already have.'}
/* the inspiration picture, small enough to send */
async function small(f,m=1024,q=.85){const u=URL.createObjectURL(f);try{const i=await load(u),k=Math.min(1,m/Math.max(i.naturalWidth,i.naturalHeight)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(i.naturalWidth*k));c.height=Math.max(1,Math.round(i.naturalHeight*k));const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(i,0,0,c.width,c.height);return c.toDataURL('image/jpeg',q).split(',')[1]}finally{URL.revokeObjectURL(u)}}
/* the finished picture as it is, so a change starts from the very same one */
const same=f=>f.type==='image/jpeg'&&f.size<950000?new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result.split(',')[1]);r.onerror=()=>no(new Error('That picture could not be opened.'));r.readAsDataURL(f)}):small(f,1200,.9);
/* every picture made here stays in a row under the big one, so a second try never throws the first away. The newest 8, gone when the page closes */
function shelve(){if(!pic||!pic.made||shelf.some(x=>x.file===pic.file))return;shelf.push({file:pic.file,plan,url:URL.createObjectURL(pic.file)});while(shelf.length>8)URL.revokeObjectURL(shelf.shift().url);shelfPaint()}
function shelfPaint(){const d=$('#niShelf');d.hidden=shelf.length<2;if(d.hidden){d.innerHTML='';return}d.innerHTML='<h2>Your Pictures</h2><div>'+shelf.map((x,i)=>`<button type="button" data-i="${i}" aria-pressed="${!!pic&&pic.file===x.file}" aria-label="Picture ${i+1}${x.plan&&x.plan.title?', '+E(x.plan.title):''}"${busy?' disabled':''}><img src="${x.url}" alt=""></button>`).join('')+'</div>'}
async function shelfPick(i){const x=shelf[i];if(!x||busy||pic&&pic.file===x.file)return;undo=[];say('');setPlan(x.plan);await setPic(x.file,true);shelfPaint()}
/* Put It on a Quote: the same hand-off the Studio uses for a 3D cake (takeStudioHandoff in shop.html), with no 3D code because there is no 3D cake yet */
async function toQuote(){if(!out||busy)return;const b=$('#niQuote');b.disabled=true;try{
 const im=await load(pic.url&&$('#niPic').src),k=Math.min(1,1100/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement('canvas');c.width=Math.round(im.naturalWidth*k);c.height=Math.round(im.naturalHeight*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);
 const p=pic.made&&plan||{},w=words(),list=(h,a)=>a&&a.length?h+'\n'+a.map(t=>'- '+t).join('\n'):'',title=p.title||'Cake Idea';
 const h={v:1,at:Date.now(),sid:'',name:title,rev:'Picture',code:'',img:c.toDataURL('image/jpeg',.84),servings:'',tiers:p.tiers||0,client:'',date:'',allergens:'',flavors:[],price:0,lines:[],
  summary:['Cake idea: '+title,[p.tiers?p.tiers+(p.tiers>1?' tiers':' tier'):'',p.sizes,p.finish].filter(Boolean).join(', '),list('How to make it:',p.how),list('Ask the customer:',p.guessed),w?'What the customer said:\n'+w:''].filter(Boolean).join('\n\n')};
 try{localStorage.setItem('dcs-shop-handoff',JSON.stringify(h))}catch{say('This browser is out of space. Save the picture, then add it to the quote yourself.',1);return}
 keep(OPEN,'');location.href='/shop.html?from=studio#new-order'}catch(e){say(e.message,1)}finally{b.disabled=false}}
/* what Piper decided: tiers, frosting, how to make the hard parts, and what to ask the customer */
const asked=()=>[insp?'like':'',words(),kept(TIERS),kept(FIN)].join('|');
function setPlan(p){plan=p||null;keep(PLAN,plan?JSON.stringify(plan):'');const d=$('#niPlan'),li=a=>`<ul>${a.map(t=>`<li>${E(t)}</li>`).join('')}</ul>`;d.hidden=!plan;if(!plan)return;
 d.innerHTML=`<h3>Piper's Plan: ${E(p.title||'Your Cake')}</h3><p class="nif">${[p.tiers?p.tiers+(p.tiers>1?' Tiers':' Tier'):'',p.sizes,p.finish,p.level?p.level+' Skill Level':''].filter(Boolean).map(t=>`<span>${E(t)}</span>`).join('')}</p>${p.how.length?`<h4>How to Make It</h4>${li(p.how)}`:''}${p.guessed.length?`<h4>Ask Your Customer</h4>${li(p.guessed)}`:''}`}
async function setPic(f,made){if(!f)return;if(!/^image\//.test(f.type)){say('That is not a picture. Try a JPG or PNG.',1);return}const old=pic,was=insp;if(!made){insp=f;undo=[];at(0)}pic={file:f,url:URL.createObjectURL(f),made:!!made};$('#niAI').checked=false;say('');try{await stamp();if(old)URL.revokeObjectURL(old.url);if(!made)setPlan(null);$('figure').scrollIntoView({block:'nearest',behavior:'smooth'})}catch(e){URL.revokeObjectURL(pic.url);pic=old;insp=was;say(e.message,1);if(old)stamp().catch(()=>{});else paint()}}
/* id: a picture already started (and paid for) before the page was reloaded */
/* change: only that part of the finished picture is changed; the one before it is kept for Undo */
async function make(id,change){if(busy)return;if(!id&&gone()){paint();return}const w=words(),was=change?{file:pic.file,plan}:null;at(change);if(!id&&!change&&!insp&&w.length<8){say('Type what the customer told you first.',1);$('#niW').focus();return}
 busy=change?'fix':true;paint();say(id?'Getting your picture.':change?'Piper is reading your change.':insp?'Piper is studying your picture and designing a new cake.':'Piper is designing the cake.');
 try{let j={status:'working'},miss=0;if(!id){const k=asked(),c=await ask(change?{action:'edit',change,photo:await same(pic.file),plan}:{action:'create',words:w,tiers:+kept(TIERS)||0,finish:kept(FIN),...(insp?{photo:await small(insp)}:{})}),p=c.plan;id=c.id;keep(JOB,id);const o=plan||{},hist=change?{design:o.design||o.prompt||'',changes:[...(o.changes||[]),change].slice(-8)}:{};setPlan(p&&Array.isArray(p.how)&&Array.isArray(p.guessed)?{...p,asked:change?'':k,...hist}:change?{...o,...hist}:null)}say(change?'Gemini is changing the picture. It can take a minute.':'Gemini is making the picture. It takes about a minute.');const t0=Date.now();
  /* phones drop the connection when you switch apps, so a few missed checks are fine */
  while(j.status==='working'){if(Date.now()-t0>240000)throw new Error('The picture is taking too long. Try again in a minute.');await new Promise(r=>setTimeout(r,5000));try{j=await ask({action:'poll',id});miss=0}catch(e){if(++miss>3)throw e}}
  if(!j.image)throw new Error('The picture did not come out. Try again.');const bl=await (await fetch(j.image)).blob();busy=false;if(was){undo.push(was);undo=undo.slice(-8);$('#niFixW').value=''}else undo=[];await setPic(new File([bl],'cake.jpg',{type:bl.type||'image/jpeg'}),true);shelve();if(was)say('Done. If you liked it better before, tap Undo.')}catch(e){if(was)setPlan(was.plan);say(e.message,1)}keep(JOB,'');busy=false;paint()}
async function send(){if(!out)return;if(navigator.canShare&&navigator.canShare({files:[out]})){try{await navigator.share({files:[out],text:msg(isAI())})}catch(e){if(e.name!=='AbortError')toast('Sharing did not open. Press and hold the picture to save it.')}return}
 const a=document.createElement('a');a.href=URL.createObjectURL(out);a.download=out.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);toast('Picture saved. Copy the message to go with it.')}
/* hand the plain picture (no logo, no note) and the words to Ask Piper, then let her review screen take over */
function build(){if(!pic)return;if(!window.__nx){say('The Studio is still warming up. Try again in a moment.');return}close();window.__nx.keepFirst(handOver)}
function handOver(){document.getElementById('aiBtn').click();const f=document.getElementById('aiPhoto'),r=document.getElementById('aiReq'),go=document.getElementById('aiGo');
 try{const d=new DataTransfer();d.items.add(pic.file);f.files=d.files}catch{toast('This browser can not hand the picture over. Add it with Add Cake Photo.');return}
 f.dispatchEvent(new Event('change',{bubbles:true}));const p=pic.made&&plan;r.value=words()||p?'Build the cake in the picture.'+(p?` It has ${p.tiers||'the same'} tier${p.tiers===1?'':'s'}${p.finish?', covered in '+p.finish.toLowerCase():''}.`:'')+(words()?' What the customer said, for the name and the occasion only: '+words():''):'';
 /* the design Piper wrote for this very picture, so she builds from what she knows, not from a guess */
 window.__nxDesign=p?{name:pic.file.name,size:pic.file.size,text:[p.title,p.sizes?'Tier widths, top to bottom: '+p.sizes:'',p.finish,String(p.design||p.prompt||'').replace(/^Photorealistic.*?ready for a customer\. /,'').replace(/ Every surface looks like real[^]*$/,'').slice(0,1900),(p.changes||[]).length?'Changed after that, in this order: '+p.changes.map(c=>'"'+c+'"').join(', '):'',(p.how||[]).join(' ')].filter(Boolean).join('\n').slice(0,3400)}:null;go.click()}
function close(){W.hidden=true;hold(false);keep(OPEN,'');back&&back.focus&&back.focus()}
function make1(){W=document.createElement('div');W.id='nxIdea';W.hidden=true;W.setAttribute('role','dialog');W.setAttribute('aria-modal','true');W.setAttribute('aria-labelledby','niH');
 W.innerHTML=`<div class="nib"><div class="nih"><h1 id="niH">The Cake Idea</h1><button type="button" class="nix" aria-label="Close">✕</button></div>
<div class="nig"><section class="ni1"><h2><label for="niW">What Is the Cake For?</label></h2><textarea id="niW" rows="5" maxlength="900" placeholder="My daughter is graduating with a nursing degree and she needs a cake. Her name is Lauren."></textarea><p>You can paste a customer's message. Leave out phone numbers and addresses.</p>${picks()}</section>
<section class="ni2"><h2>Get the Picture</h2><div class="nir"><button type="button" class="bt" id="niMake" hidden>Make the Picture</button><button type="button" class="bt" id="niCopy">Copy for Gemini</button><label class="lk" id="niAdd">Add a Picture<input type="file" id="niF" accept="image/*"></label><button type="button" class="lk" id="niDrop" hidden>Remove My Picture</button></div><p id="niHow">Paste it into Gemini, save the picture you like, then add it here.</p><p id="niLeft"></p><p id="niMsg" role="status"></p></section>
<div class="nia"><section id="niFix" hidden><h2><label for="niFixW">Change This Cake</label></h2><textarea id="niFixW" rows="2" maxlength="400" placeholder="Take the daisies off."></textarea><p>Say what to add, take off or recolor. The rest of the picture is kept. Each change counts as one picture.</p><div class="nir"><button type="button" class="bt" id="niFixGo">Make the Change</button><button type="button" class="lk" id="niUndo" hidden>Undo</button></div></section>
<section id="niPlan" hidden></section></div>
<div class="nif2"><figure><img id="niPic" alt="The cake idea"><span>The cake picture shows here</span></figure><div id="niShelf" hidden></div></div>
<section class="ni3" id="niNext"><h2>Then Pick One</h2><div class="nip"><div><h3>Put It on a Quote</h3><p>Starts a quote with this picture on it. Piper's sizes, tips and questions go in your private notes.</p><button type="button" class="bt" id="niQuote" disabled>Start the Quote</button></div><div><h3>Send It</h3><p>They see the idea and tell you what to change.</p><label class="nic" id="niAIl" hidden><input type="checkbox" id="niAI">This Picture Was Made With AI</label><span class="nir"><button type="button" class="bt o" id="niSend" disabled>Send the Picture</button><button type="button" class="lk" id="niText" hidden>Copy a Message</button></span></div><div><h3>Build It in 3D</h3><p>Piper, our AI helper, rebuilds it here so you get sizes and servings. Carved and sculpted cakes come out simpler.</p><button type="button" class="bt o" id="niBuild" disabled>Build It</button></div></div></section></div></div>`;
 document.body.appendChild(W);$('.nix').onclick=close;$('#niMake').onclick=()=>make();$('#niFixGo').onclick=()=>{const c=$('#niFixW').value.trim();if(c.length<3){at(1);say('Type what to change first.',1);$('#niFixW').focus();return}make(null,c)};$('#niUndo').onclick=()=>{const u=undo.pop();if(!u||busy)return;at(1);setPlan(u.plan);setPic(u.file,true)};$('#niSend').onclick=send;$('#niQuote').onclick=toQuote;$('#niShelf').onclick=e=>{const b=e.target.closest('[data-i]');if(b)shelfPick(+b.dataset.i)};$('#niBuild').onclick=build;$('#niText').onclick=()=>copy(msg(isAI()),'Message copied.');
 $('#niCopy').onclick=()=>{const w=words();if(w.length<8&&!insp){say('Type what the customer told you first.',1);$('#niW').focus();return}say('');copied=true;copy(plan&&plan.prompt&&plan.asked===asked()?plan.prompt:forGemini(w),'Copied. Paste it into Gemini.')};
 $('#niF').onchange=e=>{const f=e.target.files[0];e.target.value='';const c=copied;copied=false;if(c&&f)insp=null;setPic(f,c)};$('#niDrop').onclick=()=>{insp=null;if(pic&&!pic.made){run++;URL.revokeObjectURL(pic.url);pic=out=null}say('');paint();$('#niW').focus()};$('#niAI').onchange=()=>stamp().catch(()=>{});
 $('#niW').oninput=e=>keep(KEY,e.target.value);$('#niW').value=kept(KEY);if(kept(JOB))try{const p=JSON.parse(kept(PLAN)||'null');if(p)setPlan(p)}catch{}
 trap(W,close)}
/* go: Create It was tapped, so the picture starts by itself when pictures are on */
window.__nxIdea=async(t,f,go)=>{if(!W)make1();back=document.activeElement;W.hidden=false;hold(true);keep(OPEN,'1');if(t!=null){$('#niW').value=t;keep(KEY,t)}if(go&&!busy){if(pic)URL.revokeObjectURL(pic.url);pic=out=insp=null;undo=[];copied=false;setPlan(null);run++}pickSync(W);paint();$('.nix').focus();if(f)setPic(f);
 if(!ready){try{ready=!!(await ask({action:'status'})).ready}catch{}if(ready)paint()}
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
<textarea id="nhW" rows="2" maxlength="900" aria-labelledby="nhH" placeholder="Who is it for? What do they love? Any colors?"></textarea>${picks()}<p id="nhMsg" role="status"></p><div class="nir"><button type="button" class="bt" id="nhGo">Create It</button><label class="lk">I Have a Picture<input type="file" id="nhF" accept="image/*"></label></div></section>
<section><h2>Or Try One of These</h2><div class="nhi">${L.map(([a,b],i)=>`<button type="button" data-i="${i}"><b>${E(a)}</b><span>${E(b)}</span></button>`).join('')}</div></section></div>
<div class="nhs"><span>Or</span><button type="button" class="lk" data-s="theme">A Theme</button><button type="button" class="lk" data-s="box">Cake Box</button><button type="button" class="lk" data-s="blank">Blank Cake</button></div></div>`;
 document.body.appendChild(Y);hold(true);pickSync(Y);const y=s=>Y.querySelector(s),t=y('#nhW'),msg=m=>{y('#nhMsg').textContent=m};t.value=kept(KEY);
 t.oninput=()=>{keep(KEY,t.value);msg('')};y('#nhSkip').onclick=bye;trap(Y,bye);
 y('#nhGo').onclick=()=>{const w=t.value.trim();if(w.length<8){msg('Tell me a little about the cake first, or tap an idea.');t.focus();return}bye();window.__nxIdea(w,null,true)};
 y('#nhF').onchange=e=>{const f=e.target.files[0],w=t.value.trim();if(!f)return;bye();window.__nxIdea(w,f)};
 y('.nhi').onclick=e=>{const b=e.target.closest('[data-i]');if(!b)return;t.value=L[+b.dataset.i][1];keep(KEY,t.value);msg('Change any of the words to make it yours.');Y.querySelectorAll('[data-i]').forEach(x=>x.classList.toggle('on',x===b));Y.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})};
 y('.nhs').onclick=e=>{const b=e.target.closest('[data-s]');if(!b)return;const k=b.dataset.s;bye();whenReady(()=>{if(k==='theme')document.getElementById('themesBtn').click();else if(k==='box')document.getElementById('designsBtn').click();else{if(openCake())document.getElementById('newBtn').click();window.__nxGo(0)}})};
 y('#nhH').tabIndex=-1;y('#nhH').focus({preventScroll:true})}
window.__nxHi=hi;
/* links that open something of their own (a theme, a request, a piece, or a cake sent over from Orders) go straight there; back from the Gemini app after a reload, the idea is still open */
const sent=(()=>{try{return!!(localStorage.getItem('dcs-open-code')||localStorage.getItem('dcs-new-design'))}catch{return false}})();
if(!window.__nxNoHi&&!sent&&!/^#tab=/.test(location.hash)&&!document.documentElement.matches('.no3d')&&!/[?&](theme|request|piece|review|view|shot|code|edit-themes)\b/.test(location.search)){if(kept(OPEN))window.__nxIdea();else hi()}
})();
