// Piper's exact spots (try-out page only): where a flat piece sits on a tier's side as the photo shows it.
// across: -1 left edge, 0 middle, 1 right edge, seen from the front. up: 0 bottom edge, 1 top edge. inches: how wide this copy is.
const aiN=(v,a,b)=>v!=null&&v!==''&&Number.isFinite(+v)?Math.max(a,Math.min(b,+v)):null;
function aiBox(R){const bb=new T.Box3();piperParts(null,null,'side',{recipe:R}).forEach(([,g])=>{g.computeBoundingBox();bb.union(g.boundingBox)});return bb}
function aiSpot(x,s,t){const old=x.spot||{},u=aiN(s.across,-.92,.92)??old.across??0,v=aiN(s.up,0,1)??old.up??.5,h=+t.h||4,inch=aiN(s.inches,.3,(+t.d||8)*.8);let half=(x.aiIn||1)/2,mid=0;
 if(x.recipe){const b=aiBox(x.recipe),W=b.max.x-b.min.x,H=b.max.y-b.min.y;if(!(W>.02&&H>.02))return x;if(inch)x.size=Math.round(inch/W*100);x.size=Math.max(10,Math.min(x.size||100,Math.round((h-.25)/H*100)));half=H*x.size/200;mid=(b.max.y+b.min.y)/2*x.size/100}
 /* a piece rests above the ball border, not behind it */const bead=t.aiBead&&AI_BEAD[t.bottom]?AI_BEAD[t.bottom]*(t.bottomScale||1)*Math.max(.75,Math.min(1.25,t.d/9)):0,lo=half+Math.max(.14,bead*.95),hi=h-half-.08,yc=lo<hi?Math.max(lo,Math.min(hi,v*h)):h/2;x.layout='band';x.count=1;x.center=false;x.rot=Math.round(90-Math.asin(u)*180/PI);x.y=+(yc-h/2-mid).toFixed(2);x.spot={across:+u.toFixed(2),up:+v.toFixed(2)};return x}
// Figures look at the viewer, wherever they stand (a centered one used to face the right side of the cake).
const aiFigure=k=>{const D=DECOR[k];return!!D&&!D.faceFront&&(D.model||DECOR_CATS.some(c=>(c.key==='studiochars'||c.key==='animals')&&c.items.includes(k)))};
const aiFlat=()=>design.tiers.some(t=>(t.decor||[]).some(x=>x.spot||(x.recipe&&x.layout==='band')));
// The picture Piper checks: straight on and the whole cake, on any screen.
function aiShot(){const v=aiView();goView(aiFlat()?'front':v,true);try{const dir=cam.position.clone().sub(ctl.target).normalize();window.__thumbFit=true;const f=fitCake(dir,cake.rotation.y);if(f){ctl.target.copy(f.tgt);cam.position.copy(f.tgt.clone().add(dir.multiplyScalar(f.dist)));cam.updateMatrixWorld();ctl.update()}}catch(e){console.error(e)}finally{window.__thumbFit=false}const s=snapThumb(960,720,.85);goView(v,true);return s}

// Marbled fondant for Piper's own pieces: two colors folded together. The picture is drawn once per pair of colors.
const AI_MARB={};function aiMarbTex(a,b){const k=a+b;if(AI_MARB[k])return AI_MARB[k];const N=256,cv=document.createElement('canvas');cv.width=cv.height=N;const x=cv.getContext('2d'),im=x.createImageData(N,N),D=im.data,rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),A=rgb(a),B=rgb(b),W=A.map((v,i)=>(v+B[i])/2*.35+255*.65),S=Math.sin,sm=(e,f,v)=>{v=Math.max(0,Math.min(1,(v-e)/(f-e)));return v*v*(3-2*v)};
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const u=i/N*6.2832,v=j/N*6.2832,p=u+1.1*S(v+.6)+.5*S(2*v+u+1.9),q=v+.9*S(u+2.2)+.4*S(2*u-v),w=S(2*q+.8*p+.7*S(p*2+1))*.75+.25*S(3*p-q+2),m=sm(-.05,.4,w),l=sm(.62,.8,S(3*q+p*1.3+2.4)),o=(j*N+i)*4;for(let c=0;c<3;c++){const z=A[c]+(B[c]-A[c])*m;D[o+c]=z+(W[c]-z)*l*.75}D[o+3]=255}
 x.putImageData(im,0,0);const t=new T.CanvasTexture(cv);t.wrapS=t.wrapT=T.MirroredRepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return AI_MARB[k]=t}
const aiMarbMat=(p,o)=>mkMat('ppmarb|'+p.color+p.marble+p.finish,()=>{const m=dmat(p.color,o).clone();m.color.set('#ffffff');m.map=aiMarbTex(p.color,p.marble);return m});
// Lay the marbling flat across the piece as you face it, shifted a little on each copy so no two match.
function aiMarbUV(g,dc){const P=g.attributes.position,U=new Float32Array(P.count*2),k=((dc&&dc.seed)||0)%97/97;for(let i=0;i<P.count;i++){U[i*2]=P.getX(i)/2.4+k*3.1;U[i*2+1]=(P.getY(i)+P.getZ(i)*.4)/2.4+k*5.3}g.setAttribute('uv',new T.Float32BufferAttribute(U,2));return g}

// Everything Piper measured goes where she measured it: letters, and each star, dot or cut-out with its own spot.
const AI_BEAD={pearls:.22,dpearls:.2};
function aiPlace(o,t){const src=(Array.isArray(t.decor)?t.decor:[]).filter(x=>DECOR[x?.type]).slice(0,12),out=[];o.decor.forEach((x,i)=>{const z=src[i]||{},D=DECOR[x.type]||{};if(x.type==='sideletters'){aiWord(x,z,o);out.push(x);return}
  const sp=(Array.isArray(z.spots)?z.spots:[]).filter(q=>q&&aiN(q.across,-1,1)!=null).slice(0,16);if(sp.length&&D.side==='face'&&(D.layouts||[]).includes('band')&&!D.lashes&&x.where!=='board')sp.forEach(q=>{const c={...x,id:Math.random().toString(36).slice(2,8),seed:Math.floor(Math.random()*1e6),aiIn:aiN(q.inches,.2,4)||x.aiIn||.6};out.push(aiSpot(c,q,o))});else out.push(x);
  if(aiFigure(x.type)){const v=AI_HEX(z.visor),w=AI_HEX(z.trim);if(v)x.visor=v;if(w)x.trim=w}});o.decor=out;
 for(const e of['top','bottom']){const b=aiN(t[e+'Bead'],.08,1.2),k=AI_BEAD[o[e]];if(b&&k){o[e+'Scale']=+Math.max(.5,Math.min(3.2,b/(k*Math.max(.75,Math.min(1.25,o.d/9))))).toFixed(2);o.aiBead=1}}}
// A word is measured by its width, one or two big characters by their height.
function aiWord(x,z,o){const n=String(x.text||'').trim().length,w=aiN(z.inches,.4,10),W=n>2?Math.min(w||o.d*.6,o.d*.82):w;x.puff=1;x.aiIn=n>2?W*.8:(w||2);const at={across:z.across??0,up:z.up??.5},full=x.aiIn;if(n>2)x.aiIn=W/n*1.7;aiSpot(x,at,o);x.aiIn=full;return x}
// A name made of thick cut-out letters is letters, not handwriting, however she filed it.
function aiLetters(j,tiers){const m=String(j.message||'').trim(),i=Math.max(0,Math.min(tiers.length-1,Math.round(+j.messageTier)||0)),t=tiers[i];if(!m||!t)return;if((t.decor||[]).some(x=>x.type==='sideletters')){if(t.decor.some(x=>x.type==='sideletters'&&String(x.text||'').toLowerCase()===m.toLowerCase()))j.message='';return}
 const said=[...(j.look||[]),...(j.understood||[])].filter(l=>String(l).toLowerCase().includes(m.toLowerCase())).join(' ');if(m.length>16||j.messageStyle==='piped'||!(j.messageStyle==='letters'||(/\b(raised|cut.?outs?|block|chunky|bubble|puffy|rounded|solid|fondant (letters?|name))\b/i.test(said)&&!/\b(script|cursive|handwrit|piped)\b/i.test(said))))return;
 const x=DC('sideletters','band',1,{color:AI_HEX(j.messageColor)||'#e8478f',text:m});t.decor=[...(t.decor||[]),aiWord(x,{across:j.messageAcross,up:j.messageUp,inches:j.messageInches},t)];j.message=''}
// One border between two tiers is the upper tier's, not a second row on the rim below.
function aiOneBorder(j,tiers){tiers.forEach((t,i)=>{const u=tiers[i+1];if(u&&t.top!=='none'&&t.top===u.bottom&&/(top edge|top rim|edge|rim)[^.]{0,30}where the (upper|top|next|second) tier (sits|meets|rests)|between the (two )?tiers/i.test(String((j.look||[])[i]||'')))t.top='none'})}
// Her double-check may resize pieces, but two that were apart stay apart.
function aiApart(t,was){const L=(t.decor||[]).filter(x=>x.spot&&x.recipe).map(x=>{const b=aiBox(x.recipe),k=(x.size||100)/100,a=(90-(x.rot||0))*PI/180;return{x,w:b.max.x-b.min.x,h:b.max.y-b.min.y,px:a*t.d/2,py:(x.y||0)+(b.max.y+b.min.y)/2*k,s0:was.get(x.id)||x.size||100}});
 for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j],D=Math.hypot(a.px-b.px,a.py-b.py),r=q=>Math.max(q.w,q.h)/2*(q.x.size||100)/100,need=(r(a)+r(b))*.98;if(D<need&&D>.1){const k=Math.max(.6,D/need);for(const q of[a,b])if((q.x.size||100)>q.s0*k)q.x.size=Math.round((q.x.size||100)*k)}}}
