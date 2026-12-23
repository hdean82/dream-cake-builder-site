/* The little cut-open cake on quotes and invoices (owner's pick, Dec 23): slim tiers, plain white frosting outside, a slice out so each tier shows its flavor.
   One copy for shop.html (preview and print) and quote.html (customer page). DCBCake.html(title, blocks, esc): blocks = [{h:'4" Tier', l:['Cake Flavor: Fiesta', ...]}], top tier first.
   DCBCake.plan(title, blocks) gives the drawing and words to the PDF maker (attach.ts in the email functions imports this same file).
   Gives back '' when there is nothing to draw, and the page shows its plain rows. Sizes are in em, so it follows the page's text size. */
(function(){
const DOTS=['#e8488a','#f09a1a','#2f9fd0','#4fb35c','#8b5cd6'],CREAM='#f8e6b6';
// first match wins; k: what is sprinkled through the cake
const CAKE=[[/fiesta|funfetti|confetti|birthday|sprinkle|rainbow/,CREAM,DOTS],[/red velvet/,'#a93238'],[/chocolate chip|chip/,CREAM,['#5b3426']],[/cookies? (and|&|n)|oreo/,'#f1eae0',['#3b2f2f','#5a4b4a']],[/marble/,CREAM,['#7b4b39','#8d5a45']],[/white chocolate/,'#faf0d6'],[/choc|devil|brownie|fudge|cocoa|mocha/,'#7b4b39'],[/pink|strawberr/,'#f4b3bf'],[/raspberr|cherr/,'#eb93a8'],[/blueberr/,'#f3e6d2',['#5a63a8','#7480c4']],[/poppy/,'#fbe796',['#4a4450']],[/lemon/,'#fbe58a'],[/lime|matcha|pistachio/,'#cfe0a4'],[/orange|mango|peach|apricot/,'#fbcf8d'],[/ube|taro|lavender/,'#c3a5da'],[/carrot|spice|pumpkin|ginger|cinnamon|snickerdoodle/,'#cf955c'],[/coffee|espresso|caramel|toffee|butterscotch|maple|pecan|hazelnut|peanut/,'#dcb07a'],[/almond|coconut|white|champagne|wedding/,'#fdf3d8']];
const FILL=[[/white chocolate/,'#fffdf6'],[/cookies? (and|&|n)|oreo/,'#cfc6c2'],[/peanut/,'#d6a566'],[/choc|ganache|fudge|nutella|mocha|hazelnut/,'#4e2c20'],[/strawberr/,'#e8647e'],[/raspberr|cherr/,'#c93a5e'],[/blueberr|blackberr/,'#6a5fae'],[/lemon|pineapple/,'#f7d34f'],[/orange|mango|peach|apricot|guava|passion/,'#f6a24c'],[/caramel|dulce|toffee|butterscotch|coffee/,'#c98435'],[/custard|bavarian|pastry/,'#fbe9a6'],[/lime|pistachio|matcha/,'#a9cc7a']];
const pick=(L,v)=>L.find(x=>x[0].test(String(v||'').toLowerCase())),n1=v=>+v.toFixed(1),part=(b,rx)=>{const l=b.l.find(x=>{const k=x.indexOf(': ');return k>0&&rx.test(x.slice(0,k))});return l?l.slice(l.indexOf(': ')+2):''};
const FL=b=>[/flavou?r/i,/^cakes?$/i].map(rx=>b.l.findIndex(x=>{const k=x.indexOf(': ');return k>0&&rx.test(x.slice(0,k))&&!/fill|frost|icing/i.test(x.slice(0,k))})).find(i=>i>=0)??-1,flavorOf=b=>{const i=FL(b);return i<0?'':b.l[i].slice(b.l[i].indexOf(': ')+2)},fillOf=b=>part(b,/fill/i);
function draw(T,h,round,lead){const n=T.length,num=T.map(b=>parseFloat(b.h)),ok=num.every(x=>x>0),lo=Math.min(...num),hi=Math.max(...num),W=T.map((b,i)=>ok&&hi>lo?30+(num[i]-lo)*Math.min(6.5,34/(hi-lo)):30+i*Math.min(13,34/Math.max(1,n-1))),mw=Math.max(...W),cx=mw/2+3,k=round?.2:0,y0=mw&&round?W[0]*k/2+2:3,vw=mw+6+(lead?20:0),A1=.5,A2=1.98;let seed=9;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
 const base=y0+n*h,P=(rx,a,y)=>[n1(cx+rx*Math.cos(a)),n1(y+rx*k*Math.sin(a))];
 let s=''; // no stand or plate (owner, Dec 23)
 for(let i=n-1;i>=0;i--){const rx=W[i]/2,ry=rx*k,t=n1(y0+i*h),b=n1(t+h),E=(f,x,y)=>round?`A${n1(rx)} ${n1(ry)} 0 0 ${f} ${x} ${y}`:`L${x} ${y}`, /* plain lines for square: the PDF maker can't draw a flat curve */
  [ax,at]=P(rx,A1,t),[bx,bt]=P(rx,A2,t),ab=n1(at+h),bb=n1(bt+h),L=n1(cx-rx),R=n1(cx+rx),c=n1(cx),O='stroke="#b9aebb" stroke-width=".9" stroke-linejoin="round"',fl=flavorOf(T[i]),C=pick(CAKE,fl)||[0,CREAM],F=(pick(FILL,fillOf(T[i]))||[0,'#fffefb'])[1];
  // outside, left of the slice and right of it
  s+=`<path d="M${L} ${t}V${b}${E(0,bx,bb)}V${bt}${E(1,L,t)}Z" fill="#ffffff" ${O}/><path d="M${R} ${t}V${b}${E(1,ax,ab)}V${at}${E(0,R,t)}Z" fill="#f0edf1" ${O}/>`;
  // the two cut faces: cake, two lines of filling, frosting on the edge and on top
  for(const[px,pt,dark]of[[bx,bt,0],[ax,at,1]]){const q=(u,v)=>`${n1(cx+(px-cx)*u)} ${n1(t+(pt-t)*u+h*v)}`,band=(u,v0,v1,f)=>`<path d="M${q(0,v0)}L${q(u,v0)}L${q(u,v1)}L${q(0,v1)}Z" fill="${f}"/>`;
   s+=band(1,0,1,'#ffffff')+band(.93,.1,1,C[1]);if(C[2]){const m=Math.max(5,Math.round(Math.abs(px-cx)*h/42));for(let j=0;j<m;j++){const[x,y]=q(.06+rnd()*.8,.16+rnd()*.78).split(' ');s+=`<circle cx="${x}" cy="${y}" r="1.15" fill="${C[2][j%C[2].length]}"/>`}}
   s+=band(.93,.36,.44,F)+band(.93,.66,.74,F);if(dark&&round)s+=`<path d="M${q(0,0)}L${q(1,0)}L${q(1,1)}L${q(0,1)}Z" fill="#3a2f3c" opacity=".07"/>`;if(round)s+=`<path d="M${q(0,0)}L${q(1,0)}L${q(1,1)}L${q(0,1)}Z" fill="none" stroke="#b9aebb" stroke-width=".7" stroke-linejoin="round"/>`}
  if(round)s+=`<path d="M${c} ${t}L${ax} ${at}A${n1(rx)} ${n1(ry)} 0 1 0 ${bx} ${bt}Z" fill="#ffffff" ${O}/>`;
  // one simple row of pearls at the foot of the tier
  const m=Math.round(W[i]/4.6);for(let j=0;j<m;j++){const a=Math.PI*(j+.5)/m;if(a>A1-.06&&a<A2+.06)continue;const[x,y]=P(rx,a,b);s+=`<circle cx="${x}" cy="${n1(y-1.2)}" r="1.9" fill="#fff" stroke="#c2b8c4" stroke-width=".6"/>`}
  if(lead)s+=`<path d="M${n1(R+4)} ${n1(t+h/2+1)}H${n1(vw)}" stroke="#cbb7cb"/>`}
 const vh=n1(base+mw/2*k+3);return{svg:`<svg class="ckd-p" viewBox="0 0 ${n1(vw)} ${vh}" style="width:${n1(vw/1.4)/10}em;height:${n1(vh/1.4)/10}em" aria-hidden="true">${s}</svg>`,y0,vh,vw}}
const say=l=>{const k=l.indexOf(': '),a=k>0?l.slice(0,k):'',v=k>0?l.slice(k+2):l;return /^fillings?$/i.test(a)?(/fill|^none$|^no /i.test(v)?v:v+' filling'):l};
function css(){if(document.getElementById('ckd-css'))return;const e=document.createElement('style');e.id='ckd-css';e.textContent='.ckd{display:flex;gap:.7em;align-items:center;padding:.3em 0 .1em;font-size:14px;line-height:1.35;break-inside:avoid;color:#2f1a2a}.ckd-ln{gap:.4em}.ckd-p{flex:none;display:block}.ckd-t{flex:1;min-width:0}.ckd b{font-weight:600}.ckd span{display:block;color:#6b5566}.ckd-ln .ckd-t{position:relative;align-self:stretch}.ckd-ln .ckd-t>div{position:absolute;left:0;right:0;transform:translateY(-50%);line-height:1.15}.ckd-st .ckd-t>div+div{margin-top:.45em}';document.head.appendChild(e)}
// what to draw and say: every tier always gets its own size and flavor (owner likes the detail). fits = short lines beside each tier, else a plain list
function plan(title,T){if(!T||T.length<2||T.length>8||!T.some(flavorOf))return null;
 const round=!/square|rectang|sheet|heart|hexagon|octagon|oval|petal|number|letter/i.test(title+' '+T.flatMap(b=>b.l.filter(x=>/^shape: /i.test(x))).join(' ')),size=T.every(b=>/^\d.* Tier$/.test(b.h)),nm=b=>size?b.h.slice(0,-5):b.h+':',rest=b=>{const i=FL(b);return b.l.filter((x,j)=>j!==i).map(say)};
 const R=T.map(b=>({a:flavorOf(b)?nm(b)+' '+flavorOf(b):b.h,r:rest(b)})),fits=R.every(x=>x.a.length<=26&&x.r.join(', ').length<=28),h=R.some(x=>x.r.length)?34:27;return{fits,h,d:draw(T,h,round,fits),rows:R}}
function html(title,T,esc){const P=plan(title,T);if(!P)return'';css();const{d,h,fits,rows}=P,sp=L=>L.map(x=>`<span>${esc(x)}</span>`).join('');
 return`<div class="ckd ${fits?'ckd-ln':'ckd-st'}">${d.svg}<div class="ckd-t">${rows.map((x,i)=>`<div${fits?` style="top:${n1((d.y0+(i+.5)*h+1)/1.4)/10}em"`:''}><b>${esc(x.a)}</b>${sp(fits?(x.r.length?[x.r.join(', ')]:[]):x.r)}</div>`).join('')}</div></div>`}
globalThis.DCBCake={html,plan};
})();
