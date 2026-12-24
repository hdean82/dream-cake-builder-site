// ---- Figures (owner, Dec 23): as many as Piper counted, where she saw them, and her message counts what is really on the cake.
// x.put: 1 she named the place, 2 the center, 0 she named none. x.fw and x.fd: how wide and how deep one really is, once it is measured (cakes saved before have fw alone: the larger of the two). An "at" with p:1 was set here; the artist's own never is.
function figKeep(x){const ring=x.layout==='crown'&&x.count>2&&x.where!=='board';if(!ring)x.layout='cluster';x.count=Math.max(1,Math.min((DECOR[x.type]||{}).max||24,Math.round(+x.count)||1));delete x.center;if(x.aiIn>0)x.size=Math.round(Math.max(30,Math.min(100,x.aiIn*28)));if(x.put==null)x.put=0;return x}
function figPlace(fx,d){(Array.isArray(fx&&fx.decor)?fx.decor:[]).slice(0,60).forEach(f=>{const t=d.tiers[f&&f.tier],x=t&&(t.decor||[])[f.index];if(!x||x.put==null)return;if(f.place==='center')x.put=2;else if(f.place in AI_PLACE){x.put=1;x.rot=AI_PLACE[f.place]}})}
// How wide and how deep one figure is as it is made, in inches at its size, before it is turned.
function figBox(x){const D=DECOR[x.type];try{const bb=new T.Box3();D.make(rng(x.seed||7),x.color||D.color,'top',x).forEach(([,g])=>{g.computeBoundingBox();bb.union(g.boundingBox);g.dispose()});const S=(x.size??100)/100,w=(bb.max.x-bb.min.x)*S,d=(bb.max.z-bb.min.z)*S;return w>.05&&d>.05?[+w.toFixed(2),+d.toFixed(2)]:null}catch(e){return null}}
// Figures stand apart as boxes, each turned the way it is drawn, so a wide thin one only takes the room it needs.
// reach: how far a box goes from its middle along a line. gap: the room between two boxes, under zero when they overlap.
const figReach=(b,ax,az)=>b.w*Math.abs(b.c*ax-b.s*az)+b.d*Math.abs(b.s*ax+b.c*az);
const figGap=(A,B)=>Math.max(...[A,B].flatMap(q=>[[q.c,-q.s],[q.s,q.c]]).map(([ax,az])=>Math.abs((A.x-B.x)*ax+(A.z-B.z)*az)-figReach(A,ax,az)-figReach(B,ax,az)));
/* Every figure on top of a tier gets a spot of its own next to its neighbors, the ones with a place first. None is ever left out: with no room they stand closer. */
function figStand(d,t){if(d.cakeType==='number')return;const ti=d.tiers.indexOf(t),up=d.tiers[ti+1],key=(x,k)=>'d:'+x.id+':'+k,F=(t.decor||[]).filter(x=>x.put!=null&&x.id&&isFig(DECOR[x.type])&&x.where!=='board'&&x.layout==='cluster');if(!F.length)return;
 const adj=t.adj||{},mine=x=>Array.from({length:Math.max(1,+x.count||1)},(_,k)=>adj[key(x,k)]).some(a=>a&&a.at&&!a.at.p),r=t.d/2,nr=up?up.d/2:0,rz=t.shape==='sheet'?r*SHEET_K:r,flat=t.shape==='sheet'||t.shape==='square',half=x=>Math.max(.2,Math.min(r,(x.fw||(x.aiIn>0?x.aiIn*.62:1.8))/2)),took=[],FD=+d.front||0;
 /* the box of one figure standing at px,pz, a radians around the middle. One with its own facing keeps it wherever it stands; the others turn to face out. */
 const box=(x,px,pz,a,rot)=>{const D=DECOR[x.type],fc=x.face!=null?x.face:D.faceFront?90-FD:null,q=(rot||0)*PI/180+PI/2-a+(fc!=null?a-fc*PI/180:0)+(x.yaw!=null?x.yaw+a-PI/2:0),h=half(x);return{x:px,z:pz,w:x.fd>0?Math.max(.2,Math.min(r,x.fw/2)):h,d:x.fd>0?Math.max(.2,Math.min(r,x.fd/2)):h,c:Math.cos(q),s:Math.sin(q)}},at=(x,px,pz)=>box(x,px,pz,Math.atan2(pz,px));
 const round=h=>({x:0,z:0,w:h,d:h,c:1,s:0});
 const drop=x=>{Object.keys(adj).forEach(k=>{if(k.startsWith('d:'+x.id+':')&&adj[k]&&adj[k].at&&adj[k].at.p){delete adj[k].at;if(!Object.keys(adj[k]).length)delete adj[k]}})};
 F.forEach(x=>{if(mine(x))for(let k=0;k<x.count;k++){const a=adj[key(x,k)];if(a&&a.at&&a.at.m==='t')took.push(box(x,Math.cos(a.at.a)*a.at.d,Math.sin(a.at.a)*a.at.d,a.at.a,a.rot))}});
 const L=F.filter(x=>!mine(x));L.forEach(drop);
 (t.decor||[]).forEach(x=>{if(x.recipe&&x.center&&x.layout==='cluster'&&x.where!=='board'&&!nr){const b=aiBox(x.recipe);took.push(round(Math.min(r*.6,(b.max.x-b.min.x)/2*(x.size||100)/100)))}});
 const open=[45,-45,90,-90,135,-135,180],used=new Set(F.filter(x=>x.put===1).map(x=>((x.rot||0)-FD+540)%360-180));let mid=!nr&&!took.length&&!L.some(x=>x.put===2);
 const ok=b=>{const{x,z}=b,D=Math.hypot(x,z),ux=D?x/D:0,uz=D?z/D:1,e=figReach(b,ux,uz),w=figReach(b,-uz,ux);if(nr&&D<Math.min(nr+e*.8,r-.25))return false;return flat?Math.abs(x)<=r-figReach(b,1,0)*.5&&Math.abs(z)<=rz-figReach(b,0,1)*.5:D<=Math.max(e*.2,r-e*(nr?.35:.6))&&Math.hypot(D,w)<=Math.max(r,w)};
 const spot=(tx,tz,f)=>{let best=null,bs=-1e9;for(let q=0;q<900;q++){const an=q*2.39996,R=Math.sqrt(q)*.17,x=tx+Math.cos(an)*R,z=tz+Math.sin(an)*R,b=at(f,x,z);if(!ok(b))continue;let g=1e9;for(const o of took)g=Math.min(g,figGap(b,o));if(g>=-.02)return[x,z];const s=g-R*.05;if(s>bs){bs=s;best=[x,z]}}return best||[tx,tz]};
 L.sort((a,b)=>(b.put===2)-(a.put===2)||(b.put===1)-(a.put===1)||half(b)*b.count-half(a)*a.count).forEach(x=>{const h=half(x),n=x.count;let c=x.put===2&&!nr;if(x.put===0){if(mid){c=true;mid=false}else{const a=nr&&!used.has(0)?0:open.find(q=>!used.has(q))??0;used.add(a);x.rot=((a+FD+540)%360)-180}}
  delete x.center;if(c&&n===1){x.center=true;took.push(box(x,0,0,0));return}
  const a=PI/2+(c?FD:+x.rot||0)*PI/180,D=c?0:nr?(r+nr)/2:Math.max(0,Math.min(r*.62,r-h*.8)),fx=Math.sin(FD*PI/180),fz=Math.cos(FD*PI/180);
  /* copies stand side by side, each as far along as it is wide that way */const e=figReach(at(x,Math.cos(a)*D,Math.sin(a)*D),nr?-Math.sin(a):fz,nr?Math.cos(a):fx);
  for(let k=0;k<n;k++){const s=(k-(n-1)/2)*e*2.06;let X,Z;if(nr){const b=a-s/Math.max(.6,D);X=Math.cos(b)*D;Z=Math.sin(b)*D}else{X=Math.cos(a)*D+s*fz;Z=Math.sin(a)*D+s*fx}const[px,pz]=spot(X,Z,x);took.push(at(x,px,pz));const K=key(x,k);adj[K]={...(adj[K]||{}),at:{m:'t',a:+Math.atan2(pz,px).toFixed(4),d:+Math.hypot(px,pz).toFixed(3),p:1}}}});
 if(Object.keys(adj).length)t.adj=adj}
/* How many of each figure can really be seen, after its file has loaded (or did not). */
async function aiDrawn(ms=14000){const T0=performance.now(),d0=design.aiBuild;for(;;){const seen=new Set(),M=new Map();cake.children.forEach(o=>{const ia=o.geometry&&o.geometry.attributes&&o.geometry.attributes.iid;if(!ia||(o.userData&&o.userData.hl)||o===selMesh)return;const A=ia.array;let p=-1;for(let i=0;i<A.length;i+=3)if(A[i]!==p)seen.add(p=A[i])});let short=0;
  design.tiers.forEach((t,ti)=>(t.decor||[]).forEach(x=>{if(!isFig(DECOR[x.type]))return;let n=0;ITEMS.forEach((it,i)=>{if(it&&it.kind==='deco'&&it.dc===x.id&&it.tier===ti&&seen.has(i))n++});M.set(x.id,n);if(n<(+x.count||1))short++}));
  if(!short||performance.now()-T0>ms||design.aiBuild!==d0)return M;await new Promise(r=>setTimeout(r,350))}}
const aiNames=L=>{const N=[...new Set(L.map(x=>x.thing).filter(Boolean))],a=N.slice(0,3),m=N.length-a.length;return m>0?a.join(', ')+' and '+m+' more':a.length>1?a.slice(0,-1).join(', ')+' and '+a[a.length-1]:a[0]||'one piece'};
const aiSayMissing=(L,looked)=>'Piper '+(looked?'took a second look and still could not place: ':'placed every piece she could, but not: ')+aiNames(L)+'. You can add '+(L.length>1?'them':'it')+' from Decorations.';
// ---- The note on every preview and printout (the owner's own words, Dec 23).
const DISCLAIMER='Design preview only. Your handmade cake may vary in color and detail. Brand names and characters belong to their owners. We are not affiliated with or endorsed by them.';
window.DCB_NOTE=DISCLAIMER;
/* A saved picture gets it in a slim bar under the cake, so nothing on the cake is covered. */
async function noteBar(src){const im=new Image();await new Promise((ok,no)=>{im.onload=ok;im.onerror=no;im.src=src});const w=im.naturalWidth,h=im.naturalHeight,c=document.createElement('canvas'),x=c.getContext('2d'),sz=Math.max(11,Math.round(Math.min(w,h*1.4)*.0165)),F='500 '+sz+'px Inter, system-ui, sans-serif';x.font=F;const L=wrapText(x,DISCLAIMER,w*.92),b=Math.round(L.length*sz*1.4+sz*1.4);c.width=w;c.height=h+b;x.fillStyle='#fff';x.fillRect(0,0,w,h+b);x.drawImage(im,0,0);x.fillStyle='#4b4453';x.font=F;x.textAlign='center';x.textBaseline='middle';L.forEach((l,i)=>x.fillText(l,w/2,h+sz*.7+sz*1.4*(i+.5)));return c.toDataURL('image/png')}
