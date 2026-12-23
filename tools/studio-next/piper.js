// Piper's exact spots (try-out page only): where a flat piece sits on a tier's side as the photo shows it.
// across: -1 left edge, 0 middle, 1 right edge, seen from the front. up: 0 bottom edge, 1 top edge. inches: how wide this copy is.
const aiN=(v,a,b)=>v!=null&&v!==''&&Number.isFinite(+v)?Math.max(a,Math.min(b,+v)):null;
function aiBox(R){const bb=new T.Box3();piperParts(null,null,'side',{recipe:R}).forEach(([,g])=>{g.computeBoundingBox();bb.union(g.boundingBox)});return bb}
function aiSpot(x,s,t){const old=x.spot||{},u=aiN(s.across,-.92,.92)??old.across??0,v=aiN(s.up,0,1)??old.up??.5,h=+t.h||4,inch=aiN(s.inches,.3,(+t.d||8)*.8);let half=(x.aiIn||1)/2,mid=0;
 if(x.recipe){const b=aiBox(x.recipe),W=b.max.x-b.min.x,H=b.max.y-b.min.y;if(!(W>.02&&H>.02))return x;if(inch)x.size=Math.round(inch/W*100);x.size=Math.max(10,Math.min(x.size||100,Math.round((h-.25)/H*100)));half=H*x.size/200;mid=(b.max.y+b.min.y)/2*x.size/100}
 const lo=half+.14,hi=h-half-.08,yc=lo<hi?Math.max(lo,Math.min(hi,v*h)):h/2;x.layout='band';x.count=1;x.center=false;x.rot=Math.round(90-Math.asin(u)*180/PI);x.y=+(yc-h/2-mid).toFixed(2);x.spot={across:+u.toFixed(2),up:+v.toFixed(2)};return x}
// Figures look at the viewer, wherever they stand (a centered one used to face the right side of the cake).
const aiFigure=k=>{const D=DECOR[k];return!!D&&!D.faceFront&&(D.model||DECOR_CATS.some(c=>(c.key==='studiochars'||c.key==='animals')&&c.items.includes(k)))};
const aiFlat=()=>design.tiers.some(t=>(t.decor||[]).some(x=>x.spot||(x.recipe&&x.layout==='band')));
// The picture Piper checks: straight on and the whole cake, on any screen.
function aiShot(){const v=aiView();goView(aiFlat()?'front':v,true);try{const dir=cam.position.clone().sub(ctl.target).normalize();window.__thumbFit=true;const f=fitCake(dir,cake.rotation.y);if(f){ctl.target.copy(f.tgt);cam.position.copy(f.tgt.clone().add(dir.multiplyScalar(f.dist)));cam.updateMatrixWorld();ctl.update()}}catch(e){console.error(e)}finally{window.__thumbFit=false}const s=snapThumb(960,720,.85);goView(v,true);return s}
