// ---- Nothing is cut off without a word (owner, Dec 24). Every list Piper sends goes through here. The limits only guard a phone against a runaway answer,
// and whatever still does not fit is named: on the review, in the last message and in the cake's notes. Test: keep.js.
const AI_KINDS=60,AI_OWN=40,AI_LOAD=2700;let AI_CUT=[],AI_PARTS=0,AI_THINGS=new Map();
const aiCalled=x=>{const n=aiNums(x&&x.n)[0],s=x&&x.n!=null&&AI_THINGS.get(n)||(x&&(x.want||x.name||x.thing||(DECOR[x.type]||{}).label||x.type))||'a piece';return aiNoBrand(String(s).replace(/ \((3D|Sculpted)\)/,'').replace(/[<>]/g,'').slice(0,60))[1]};
function aiCut(thing,n){if(!AI_CUT.some(c=>c.thing===thing))AI_CUT.push({thing,...(n!=null?{n:aiNums(n)[0]}:{})})}
const aiMore=(x,left)=>{if(left>0)aiCut(aiCalled(x)+' ('+left+' more)',x.n)};
function aiTop(list,max,say){const L=Array.isArray(list)?list:[];L.slice(max).forEach(x=>{if(x)aiCut(say?say(x):aiCalled(x),x.n)});return L.slice(0,max)}
// The start of a new answer. One more piece for a tier that is already built (base) keeps the list.
function aiRoom(j){if(j.base!=null)return;AI_CUT=[];AI_PARTS=0;AI_THINGS=new Map((Array.isArray(j.inventory)?j.inventory:[]).filter(x=>x&&x.thing).map(x=>[+x.n,String(x.thing)]));const n=(Array.isArray(j.tiers)?j.tiers:[]).length-8;if(n>0)aiCut(n>1?'the top '+n+' tiers':'the top tier')}
// One kind may hold more copies than a decoration can: the rest become a second one, turned so a ring stays even.
function aiSplit(x){const D=DECOR[x.type],max=D.max||40,c=Math.round(+x.count)||0;if(c<=max||D.lashes||D.strand||D.coin||(Array.isArray(x.spots)&&x.spots.length&&(D.side==='face'||D.round)))return[x];
 const lay=(D.layouts||[]).includes(x.layout)?x.layout:D.layout,ring=lay==='band'||lay==='crown';if(max<2||!(ring||lay==='scatter'||lay==='cascade'||D.round||isFig(D))){aiMore(x,c-max);return[x]}
 const k=Math.min(12,Math.ceil(c/max)),n=Math.min(max,Math.ceil(c/k));aiMore(x,c-n*k);return Array.from({length:k},(_,i)=>{const y={...x,count:ring?n:Math.min(max,Math.max(1,Math.floor(c/k)+(i<c%k?1:0)))};if(ring&&!isFig(D)){const r=(+x.rot||(AI_PLACE[x.place]??0))+i*360/(n*k);delete y.place;y.rot=((r+540)%360)-180}return y})}
// The decorations of one tier, always in her order. Past the limit, words and numbers stay first, then figures, then the biggest.
function aiKept(t){const all=Array.isArray(t.decor)?t.decor:[];let L=all.filter(x=>DECOR[x?.type]);all.forEach(x=>{if(x&&!DECOR[x.type])aiCut(aiCalled(x),x.n)});
 if(L.length>AI_KINDS){const p=x=>DECOR[x.type].nameText?0:isFig(DECOR[x.type])?1:2,on=new Set([...L].sort((a,b)=>p(a)-p(b)||(+b.inches||0)-(+a.inches||0)).slice(0,AI_KINDS));L=L.filter(x=>on.has(x)||(aiCut(aiCalled(x),x.n),false))}
 L.forEach(x=>{const D=DECOR[x.type],w=D.nameText&&String(x.text||'').replace(/\s+/g,' ').trim();if(w&&w.length>(D.textMax||40))aiCut('the end of the words “'+w.slice(0,24).trim()+'…”',x.n)});return L.flatMap(aiSplit)}
// Her own handmade pieces: every kind is built, and only a heavy one with very many copies runs out of room.
const aiCopies=R=>Math.min(60,Math.max(AI_PARTS<AI_LOAD?8:2,Math.floor(Math.min(240,Math.max(0,AI_LOAD-AI_PARTS))/R.parts.length)));
function aiOwn(t,o){aiTop(t.custom,AI_OWN).forEach(cu=>{if(!cu)return;if(!aiCustom(cu,o)){aiCut(aiCalled(cu),cu.n);return}const S=(Array.isArray(cu.spots)?cu.spots:[]).filter(z=>z&&aiN(z.across,-1,1)!=null).length;if(!S&&!(cu.places||[]).length)aiMore(cu,(+cu.count||1)-8);if(cu.parts.length>60)aiCut('small parts of '+aiCalled(cu),cu.n)})}
// A long message goes on up to four lines, broken between words.
function aiLongMsg(j,d){const m=String(j.message||'').replace(/\s*[|\r\n]+\s*/g,' ').replace(/\s+/g,' ').trim();if(m.length>40){const W=m.split(' '),want=Math.min(4,Math.max(2,Math.ceil(m.length/28))),L=[''];for(const w of W){const l=L[L.length-1];if(l&&(l+' '+w).length>40||l&&L.length<want&&(l+' '+w).length>m.length/want+3)L.push(w.slice(0,40));else L[L.length-1]=(l?l+' '+w:w).slice(0,40)}
  if(L.length>4)aiCut('the end of the message “'+m.slice(0,24).trim()+'…”');d.message.text=L[0];const e=L.slice(1,4);if(e.length)d.message.extra=e}if(j.base==null)j.cut=AI_CUT.map(c=>({...c}))}
// What is still not on the cake: what she counted and did not build, and what was cut. A cut piece that was added after all is not named.
function aiLeft(spec,d,drawn){const M=aiMissing(spec,d,drawn,1)||[],inv=Array.isArray(spec&&spec.inventory)?spec.inventory:[],have=n=>d.tiers.reduce((a,t)=>a+(t.decor||[]).filter(x=>x.iv!=null&&aiNums(x.iv).includes(n)).reduce((s,x)=>s+(+x.count||1),0),0);
 return[...M,...((spec&&spec.cut)||[]).filter(c=>{if(c.n==null)return true;if(M.some(m=>m.n===c.n))return false;const x=inv.find(v=>+v.n===c.n);return!x||have(c.n)<(+x.count||1)})]}
// The message on the screen goes away, so the whole list also stays in the cake's notes and in Piper's Cake Notes.
function aiKeepLeft(spec,left){const told=aiTold(spec),said=(design.notes||"").toLowerCase(),N=[...new Set(left.filter(x=>x.n==null||!told.has(x.n)).map(x=>x.thing).filter(x=>x&&!said.includes(x.toLowerCase())))];if(AI_LAST){AI_LAST.left=N;const L=store.get('dcs-ai-last');if(L){L.left=N;store.set('dcs-ai-last',L)}}if(N.length&&!/Still to add:/.test(design.notes||'')){design.notes=((design.notes||'')+'\n\nStill to add: '+N.join('; ')).trim();afterChange(false)}}
// The list she checks her work against always reaches her whole: long descriptions go first, never the pieces at the end.
function aiDraftFit(T0,max=14000){const L=JSON.parse(JSON.stringify(T0)),P=L.flatMap(t=>t.pieces||[]),long=()=>JSON.stringify(L).length>max;for(const x of P.filter(x=>x.parts).sort((a,b)=>JSON.stringify(b.parts).length-JSON.stringify(a.parts).length)){if(!long())break;delete x.parts}
 for(const k of['alternatives','tall','at','where','size','centered','color'])if(long())P.forEach(x=>delete x[k]);return JSON.stringify(L).slice(0,max)}
