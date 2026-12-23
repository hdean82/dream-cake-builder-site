// ---- Jeweled Flower Trim, Pearl Strand, flowers that join into one spray, figures that keep their own colors, and sizes for stripes, quilts and ruffles (Dec 23).
// One jeweled flower: ten beads around a disc with a cut gem in the middle. The board's edge trim uses the same one.
function jewelFlower(w,split){const r=w*.47,a=[];for(let k=0;k<10;k++){const t=k/10*2*PI,s=new T.SphereGeometry(r*.26,8,6);s.scale(1,1,.7);s.translate(Math.cos(t)*r*.74,Math.sin(t)*r*.74,split?r*.12:.03);a.push(s)}const d=new T.CylinderGeometry(r*.72,r*.78,split?r*.2:.05,20);d.rotateX(PI/2);a.push(d);const m=new T.IcosahedronGeometry(r*.46,1).toNonIndexed();m.scale(1,1,.7);m.computeVertexNormals();m.translate(0,0,split?r*.24:.06);if(split)return[mg(a),mg([m])];a.push(m);return mg(a)}
// Flower jewels side by side around a tier, evenly spaced along the wall whatever its shape.
function jewelRing({R_at,add,color,yy,s,top,yTop,inArc}){const w=.62*s,Y=top?yTop-w*.5:yy+w*.5,M=720,S=[0];let q=null;for(let k=0;k<=M;k++){const p=radial(k/M*2*PI).multiplyScalar(R_at(k/M*2*PI,Y));if(q)S.push(S[k-1]+p.distanceTo(q));q=p}const n=Math.max(8,Math.round(S[M]/(w*.98))),[f,g]=jewelFlower(S[M]/n,1),F=[],G=[];let i=0;
 for(let k=0;k<n;k++){const d=S[M]*k/n;while(S[i+1]<d)i++;const a=(i+(d-S[i])/Math.max(1e-6,S[i+1]-S[i]))/M*2*PI;if(!inArc(a))continue;F.push(placeSideRigid(f.clone(),a,Y,0,R_at));G.push(placeSideRigid(g.clone(),a,Y,0,R_at))}
 if(!F.length)return;const c=new T.Color(color),gem='#'+c.clone().lerp(new T.Color('#ffffff'),.62).getHexString();add(dmat(color,{r:.24,metal:.72,cc:.5}),mg(F));add(dmat(gem,{r:.06,metal:.25,cc:1,ccr:.03}),mg(G))}

// Pearls strung on a thread, touching, hanging from point to point. Points are {t: tiers below this one (0 or less), a: degrees around, v: 0 bottom edge to 1 top edge}. Without points it loops around its tier.
DECOR.pearlstrand={label:'Pearl Strand',layouts:['band'],layout:'band',count:1,max:12,color:'#f8f4ec',colors:['#f8f4ec','#fbf7f1','#f3d6dc','#d4ae5a','#c9ccd2','#d9a08a','#2f2a2c','#c9dbef'],sp:1,side:'up',sink:0,embed:0,roll:0,strand:true,make:(q,c)=>{const L=[];for(let k=0;k<=12;k++){const g=new T.SphereGeometry(.09,12,9),u=k/12;g.translate((u-.5)*2,.9-.7*Math.sin(PI*u),.09);L.push(g)}return[[strandMat(c),mg(L)]]}};
function strandMat(c){return METALS[c]?pearlColorMat(c):dmat(c||'#f8f4ec',{r:.2,cc:.9,ccr:.12,sh:.6})}
DECOR_ICONS.pearlstrand=di(Array.from({length:11},(_,k)=>'<circle cx="'+(4+k*3.2).toFixed(1)+'" cy="'+(6+17*Math.sin(Math.PI*k/10)).toFixed(1)+'" r="1.9" fill="#f8f4ec" stroke="#b9a98f" stroke-width=".7"/>').join(''));
{const c=DECOR_CATS.find(x=>x.key==='sparkle');if(c&&!c.items.includes('pearlstrand'))c.items.push('pearlstrand')}
function placeStrand(dc,ctx,ADJ){const{i,r,h,y,add}=ctx,S=(dc.size??100)/100,rows=Math.max(1,Math.min(6,Math.round(dc.rows||1))),rot=(dc.rot||0)*PI/180,dg=PI/180,part='deco'+dc.id,mat=strandMat(dc.color);
 const W=design.tiers.slice(0,i+1).map((t,k)=>k===i?{y,h,R:ctx.R_at}:tierShapes[k]?{y:tierShapes[k].y0,h:tierShapes[k].h,R:tierShapes[k].R_at}:null),tier=Y=>{for(let k=i;k>0;k--)if(W[k]&&Y>=W[k].y-1e-4)return k;return 0},wall=(k,a,Y)=>W[k].R(a,Math.max(W[k].y+.01,Math.min(W[k].y+W[k].h-.01,Y)));
 const loops=[],P=Array.isArray(dc.pts)?dc.pts.map(p=>{const k=Math.max(0,i+(p.t||0)),w=W[k]||W[i];return{a:p.a*dg,Y:w.y+w.h*p.v,rim:p.v>=.97&&k===i}}):null;
 if(P&&P.length>1)loops.push(P);else{const n=Math.max(1,Math.min(12,Math.round(dc.count||1))),wd=Math.min(360/n,dc.wide||(n>2?360/n:110))*dg;for(let k=0;k<n;k++){const c=PI/2+k/n*2*PI,Y=y+h*.9;loops.push([{a:c+wd/2,Y},{a:c-wd/2,Y}])}}
 loops.forEach((pts,L)=>{const key='d:'+dc.id+':'+L,aj=ADJ[key]||{};CUR_ITEM=regItem({tier:i,key,kind:'deco',dc:dc.id,dtype:dc.type});if(aj.hide){CUR_ITEM=-1;return}try{ITEMS[CUR_ITEM].mode='s'}catch(e){}
  let da=rot+(aj.u||0)/r,dY=(dc.y||0)+(aj.v||0);if(aj.at&&aj.at.m==='s'){const A=pts.map(p=>p.a),Y=pts.map(p=>p.Y);da=aj.at.a-(Math.min(...A)+Math.max(...A))/2+(aj.u||0)/r;dY=y+aj.at.h-(Math.min(...Y)+Math.max(...Y))/2+(aj.v||0)}
  const rb=Math.max(.04,(dc.bead||.3)/2*S*(aj.s||1)),G=[];
  /* the strand is pinned up only where a point is higher than both its neighbors; everywhere else it hangs through its points in one soft curve */
  const runs=[];{let R=[pts[0]];for(let s=1;s<pts.length;s++){R.push(pts[s]);if(s===pts.length-1||pts[s].Y>=pts[s-1].Y&&pts[s].Y>=pts[s+1].Y){runs.push(R);R=[pts[s]]}}}
  for(let m=0;m<rows;m++){const Q=[],off=m-(rows-1)/2,put=(a,Y,R)=>{const v=radial(a).multiplyScalar(R);v.y=Y;Q.push(v)};let last=null;
   runs.forEach((K,ri)=>{const A=K[0],B=K[K.length-1],w=Math.abs(B.a-A.a)*r,v=Math.max(...K.map(p=>p.Y))-Math.min(...K.map(p=>p.Y)),two=K.length<3,flat=w/(w+v+.001),sag=(two?(dc.sag!=null?dc.sag:w*.32)*(flat>.25?1:0):0)+m*rb*3*flat,sh=off*rb*2.5*(1-flat)/r,cv=two?null:new T.CatmullRomCurve3(K.map(p=>new V3(p.a*r,p.Y,0)),false,'catmullrom',.75),N=Math.max(24,Math.round((w+v*2+sag)*10));
    for(let k=ri?1:0;k<=N;k++){const u=k/N,c=cv&&cv.getPoint(u),a=(cv?c.x/r:A.a+(B.a-A.a)*u)+da+sh*(two?1:Math.cos(PI*u));let Y=(cv?c.y:A.Y+(B.Y-A.Y)*u)-sag*Math.sin(PI*u)+dY;Y=Math.max(rb*1.05+W[0].y,Math.min(y+h-rb*.2,Y));let t=tier(Y);
     if(!Q.length&&A.rim){put(a,y+h+rb*.9,wall(i,a,y+h)-.5);put(a,y+h+rb*.9,wall(i,a,y+h)-rb*.2)}
     if(last!=null&&t!==last){/* across the step between two tiers */const lo=Math.min(t,last),hi=Math.max(t,last),e=W[hi].y+rb*.95,I=wall(hi,a,e)+rb*.95,O=wall(lo,a,W[hi].y-.05)+rb*.5;if(t<last){put(a,e,I);put(a,e,O)}else{put(a,e,O);put(a,e,I)}}
     last=t;put(a,t>0?Math.max(Y,W[t].y+rb*.95):Y,wall(t,a,Y)+rb*.95)}
    if(ri===runs.length-1&&B.rim){const a=B.a+da-(two?-sh:sh);put(a,y+h+rb*.9,wall(i,a,y+h)-rb*.2);put(a,y+h+rb*.9,wall(i,a,y+h)-.5)}});
   let len=0;const D=[0];for(let k=1;k<Q.length;k++)D.push(len+=Q[k].distanceTo(Q[k-1]));const n=Math.min(420,Math.max(2,Math.round(len/(rb*1.97)))),hi=n*rows<240&&!LITE,base=new T.SphereGeometry(Math.min(rb*1.02,len/n/2*1.02),hi?14:10,hi?10:7);let j=0;
   for(let k=0;k<=n;k++){const d=len*k/n;while(j<D.length-2&&D[j+1]<d)j++;const f=(d-D[j])/Math.max(1e-6,D[j+1]-D[j]),v=Q[j].clone().lerp(Q[j+1],Math.max(0,Math.min(1,f))),g=base.clone();g.translate(v.x,v.y,v.z);G.push(g)}}
  if(G.length)add(mat,mg(G),part);CUR_ITEM=-1})}

// A piece in a spray has its own place: [degrees around, inches up its tier, size, tilt up, inches out from the wall, turn, turn toward the front]. The artist's own moves are added on top.
const sprayAdj=(dc,k,j)=>{const b=dc.spray&&dc.layout===dc.sprayLay&&dc.spray[k];if(!b)return j;j=j||{};const o=j.at;return{...j,at:o||{m:'s',a:(b[0]+(dc.rot||0))*PI/180,h:Math.max(0,b[1]+(dc.y||0))},s:b[2]*(j.s||1),tx:(o?0:b[3])+(j.tx||0),tz:(o?0:b[6]||0)+(j.tz||0),n:(o?0:-b[4])+(j.n||0),rot:(b[5]||0)+(j.rot||0),...(o?{}:{free:1})}};

// Piper asked for a figure in a color. One that is really one color takes it; one with several colors of its own (a red lipstick in a black case) stays as it is made.
const AUTO_TINT=new Map();
const tintKind=(r,g,b)=>{const mx=Math.max(r,g,b),mn=Math.min(r,g,b),s=mx?(mx-mn)/mx:0;if(mx<.09||s<.22)return mx<.3?'dark':mx>.72?'light':'gray';const d=mx-mn,h=60*(mx===r?((g-b)/d+6)%6:mx===g?(b-r)/d+2:(r-g)/d+4);return Math.round(h/30)%12};
const kindNear=(a,b)=>a===b||(typeof a==='number'&&typeof b==='number'?[1,11].includes(Math.abs(a-b)):a==='gray'&&typeof b!=='number'||b==='gray'&&typeof a!=='number');
function mapPixels(m){const im=m.map&&m.map.image;if(!im||!(im.width>0))return null;const c=document.createElement('canvas'),k=Math.min(1,512/Math.max(im.width,im.height));c.width=Math.max(1,Math.round(im.width*k));c.height=Math.max(1,Math.round(im.height*k));const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0,c.width,c.height);return{c,x,d:x.getImageData(0,0,c.width,c.height)}}
function autoTint(key,parts,c){const id=key+'|'+c;let L=AUTO_TINT.get(id);if(L===undefined){L=null;try{const N={},maps=parts.map(([m])=>mapPixels(m)),to=new T.Color(c),add=(r,g,b,w)=>{const t=tintKind(r,g,b),o=N[t]=N[t]||{w:0,l:0};o.w+=w;o.l+=(.3*r+.59*g+.11*b)*w};let all=0;
  parts.forEach(([m,g],i)=>{const P=g.attributes.position,U=g.attributes.uv,V=g.attributes.color,I=g.index,n=(I?I.count:P.count)/3|0,st=Math.max(1,Math.floor(n/3000)),k=m.color?m.color.clone().convertLinearToSRGB():new T.Color(1,1,1),A=new V3(),B=new V3(),C=new V3();
   for(let t=0;t<n;t+=st){const v=[0,1,2].map(j=>I?I.getX(t*3+j):t*3+j);A.fromBufferAttribute(P,v[0]);B.fromBufferAttribute(P,v[1]);C.fromBufferAttribute(P,v[2]);const w=B.sub(A).cross(C.sub(A)).length()*st;let r=k.r,q=k.g,b=k.b;
    if(maps[i]&&U){const M=maps[i],wr=x=>((x%1)+1)%1,u=wr((U.getX(v[0])+U.getX(v[1])+U.getX(v[2]))/3),z=wr((U.getY(v[0])+U.getY(v[1])+U.getY(v[2]))/3),fy=m.map.flipY?1-z:z,o=(Math.min(M.c.height-1,Math.floor(fy*M.c.height))*M.c.width+Math.min(M.c.width-1,Math.floor(u*M.c.width)))*4;r*=M.d.data[o]/255;q*=M.d.data[o+1]/255;b*=M.d.data[o+2]/255}
    else if(V){r*=V.getX(v[0]);q*=V.getY(v[0]);b*=V.getZ(v[0])}add(r,q,b,w);all+=w}});
  const top=Object.keys(N).sort((a,b)=>N[b].w-N[a].w)[0],un=k=>/^\d+$/.test(k)?+k:k,main=un(top),share=Object.keys(N).reduce((s,k)=>s+(kindNear(un(k),main)?N[k].w:0),0)/Math.max(1e-9,all);
  if(share>=.8&&!kindNear(tintKind(...to.clone().convertLinearToSRGB().toArray()),main)||share>=.8&&typeof main==='number'){const mean=Math.max(.05,N[top].l/N[top].w),s=to.clone().convertLinearToSRGB();
   L=parts.map(([m],i)=>{const n=m.clone(),M=maps[i];if(!M){n.color=new T.Color(c);n.needsUpdate=true;return n}const D=M.d.data,k=m.color?m.color.clone().convertLinearToSRGB():new T.Color(1,1,1);for(let o=0;o<D.length;o+=4){const r=D[o]/255*k.r,g=D[o+1]/255*k.g,b=D[o+2]/255*k.b;if(!kindNear(tintKind(r,g,b),main)&&Math.max(r,g,b)>.12){D[o]=r*255;D[o+1]=g*255;D[o+2]=b*255;continue}const l=Math.max(.35,Math.min(1.7,(.3*r+.59*g+.11*b)/mean)),hi=Math.max(0,l-1)*.18;D[o]=Math.min(255,(s.r*Math.min(l,1.25)+hi)*255);D[o+1]=Math.min(255,(s.g*Math.min(l,1.25)+hi)*255);D[o+2]=Math.min(255,(s.b*Math.min(l,1.25)+hi)*255)}
    M.x.putImageData(M.d,0,0);const t=new T.CanvasTexture(M.c);t.colorSpace=m.map.colorSpace;t.flipY=m.map.flipY;t.wrapS=m.map.wrapS;t.wrapT=m.map.wrapT;t.channel=m.map.channel;n.map=t;n.color=new T.Color(1,1,1);n.needsUpdate=true;return n})}}catch(e){console.error('figure color',e);L=null}AUTO_TINT.set(id,L)}
 return parts.map(([m,g],i)=>[L?L[i]:m,g.clone()])}
const wantsAuto=dc=>dc&&dc.autoTint&&dc.color===dc.autoTint&&!dc.partColors;

// Ruffles that fill only part of a tier, at any size: small ones are packed closer.
function frillBand(t,C,G,q){if(t.sideCurl)return curlBand(t,C,G,q);const{y,h,r,R_at,rot}=C,f=Math.max(0,Math.min(.9,t.sideFrom||0)),e=Math.max(f+.1,Math.min(1,t.sideTo??1)),ps=Math.max(.3,Math.min(1.6,t.sideScale??1)),lo=y+h*f+.12,hi=Math.max(lo+.1,y+h*e-.75*ps),n=Math.max(10,Math.min(430,Math.round((t.sideCount||9)*r*h*(e-f)/2.3/Math.pow(ps,1.7)))),up=new V3(0,1,0),small=n>170;
 for(let k=0;k<n;k++){const a=rot+k*2.39996+(q()-.5)*.2,y0=lo+(k+q())/n*(hi-lo);fFrill(G,q,a,y0,R_at(a,Math.min(y0,y+h-.01)),ps*1.12,up,small?16:30,small?4:7)}}
// How many printed shapes or quilt diamonds stand side by side in one repeat, and how wide the Studio draws them, so "8 across the front" comes out as 8.
const QUILT_ACROSS={quiltline:4,quiltpearl:4,quiltgold:4,quiltstitch:4,quiltleather:3,quiltsquare:5,quiltbc:4,quilt1:3},PRINT_WIDE={stripesV:.75,pinstripe:.5,gingham:.6,checker:1.6,dots:.8,chevron:1.1,argyle:1.3};
const tierCount=D=>D.tiers.filter(t=>!t.lid).length;
const boardDark=c=>{const h={h:0,s:0,l:0};try{new T.Color(c).getHSL(h,T.SRGBColorSpace)}catch(e){return false}return h.l<.2};
// Words on a panel, plaque or label. Piper leaves brand names blank, so this is where the customer's own words go.
const panelOf=dc=>dc&&dc.recipe&&Array.isArray(dc.recipe.parts)?dc.recipe.parts.findIndex(p=>p.shape==='panel'&&(p.blank||p.text)):-1;
const wordsOf=dc=>{const k=panelOf(dc),D=DECOR[dc&&dc.type];return k>=0?{v:dc.recipe.parts[k].text||'',max:60}:D&&D.nameText?{v:dc.text!=null?dc.text:D.textDef||'',max:D.textMax||16}:null};
function setWords(dc,t){const v=String(t||'').replace(/[<>{}\\]/g,'').trim().slice(0,(wordsOf(dc)||{}).max||40),k=panelOf(dc);commit(D=>{for(const t of D.tiers){const g=(t.decor||[]).find(z=>z.id===dc.id);if(!g)continue;if(k<0){if(v)g.text=v;continue}const p=g.recipe.parts[k];if(v)p.text=v;else{delete p.text;p.blank=1}}})}
function panelWords(b,dc){if(panelOf(dc)<0)return;const w=b.appendChild(el('<div class="ppsave"><label>Words On It<input maxlength="60" aria-label="Words On It" placeholder="Type Your Text"></label><p class="hint">Use | to start a new line, like Happy|Birthday.</p></div>')),i=w.querySelector('input');i.value=wordsOf(dc).v;i.onchange=()=>setWords(dc,i.value)}
// Turn, drop, strands and pearl size of a strand.
const toolLabel=(b,n)=>b.appendChild(el('<p class="plabel">'+n+'</p>'));
function strandTools(b,dc,set){if(!DECOR[dc.type]?.strand)return;const add=(n,v,a,z,s,f,k)=>{toolLabel(b,n);b.appendChild(slider(n,v,a,z,s,f,x=>set(k,x)))};add('Strands Side by Side',dc.rows||1,1,6,1,v=>Math.round(v),'rows');add('Pearl Size',dc.bead||.3,.1,.9,.05,v=>(+v).toFixed(2)+'"','bead');if(!dc.pts||dc.pts.length<3)add('How Far It Hangs',dc.sag??2,0,8,.25,v=>(+v).toFixed(2)+'"','sag');if(!dc.pts)add('Loop Width',dc.wide||Math.round((dc.count||1)>2?360/dc.count:110),20,170,5,v=>Math.round(v)+'°','wide')}
