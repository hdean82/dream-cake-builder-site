/* Friend frosting (owner, Dec 16): every big 3D friend pipes its own frosting wherever it appears. */
(function(){
var FX={"piper": "<svg class=\"ffx\" viewBox=\"0 0 100 34\" aria-hidden=\"true\"><defs><linearGradient id=\"gpiper__U\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"0\"><stop offset=\"0\" stop-color=\"#d9559a\"/><stop offset=\".35\" stop-color=\"#ffb3d9\"/><stop offset=\".6\" stop-color=\"#ff8ac5\"/><stop offset=\"1\" stop-color=\"#c93c85\"/></linearGradient></defs><g class=\"fx-pop fx-sw\" style=\"--i:0.0\"><ellipse cx=\"50\" cy=\"27\" rx=\"19\" ry=\"6\" fill=\"url(#gpiper__U)\" stroke=\"#c93c85\" stroke-width=\".7\"/><path d=\"M35.4 22.2 Q33.0 27.0 35.4 32.4\" fill=\"none\" stroke=\"#fff\" stroke-opacity=\".45\" stroke-width=\".9\"/><path d=\"M42.7 22.2 Q41.5 27.0 42.7 32.4\" fill=\"none\" stroke=\"#fff\" stroke-opacity=\".45\" stroke-width=\".9\"/><path d=\"M50.0 22.2 Q50.0 27.0 50.0 32.4\" fill=\"none\" stroke=\"#fff\" stroke-opacity=\".45\" stroke-width=\".9\"/><path d=\"M57.3 22.2 Q58.5 27.0 57.3 32.4\" fill=\"none\" stroke=\"#fff\" stroke-opacity=\".45\" stroke-width=\".9\"/><path d=\"M64.6 22.2 Q67.0 27.0 64.6 32.4\" fill=\"none\" stroke=\"#fff\" stroke-opacity=\".45\" stroke-width=\".9\"/></g><g class=\"fx-pop fx-sw\" style=\"--i:1.4\"><ellipse cx=\"50\" cy=\"21\" rx=\"15\" ry=\"5.5\" fill=\"url(#gpiper__U)\" stroke=\"#c93c85\" stroke-width=\".7\"/><path d=\"M38.5 16.6 Q36.1 21.0 38.5 25.9\" fill=\"none\" stroke=\"#fff\" stroke-opacity=\".45\" stroke-width=\".9\"/><path d=\"M44.2 16.6 Q43.0 21.0 44.2 25.9\" fill=\"none\" stroke=\"#fff\" stroke-opacity=\".45\" stroke-width=\".9\"/><path d=\"M50.0 16.6 Q50.0 21.0 50.0 25.9\" fill=\"none\" stroke=\"#fff\" stroke-opacity=\".45\" stroke-width=\".9\"/><path d=\"M55.8 16.6 Q57.0 21.0 55.8 25.9\" fill=\"none\" stroke=\"#fff\" stroke-opacity=\".45\" stroke-width=\".9\"/><path d=\"M61.5 16.6 Q63.9 21.0 61.5 25.9\" fill=\"none\" stroke=\"#fff\" stroke-opacity=\".45\" stroke-width=\".9\"/></g><g class=\"fx-pop fx-sw\" style=\"--i:2.8\"><ellipse cx=\"50\" cy=\"15.5\" rx=\"11\" ry=\"5\" fill=\"url(#gpiper__U)\" stroke=\"#c93c85\" stroke-width=\".7\"/><path d=\"M41.5 11.5 Q39.1 15.5 41.5 20.0\" fill=\"none\" stroke=\"#fff\" stroke-opacity=\".45\" stroke-width=\".9\"/><path d=\"M45.8 11.5 Q44.6 15.5 45.8 20.0\" fill=\"none\" stroke=\"#fff\" stroke-opacity=\".45\" stroke-width=\".9\"/><path d=\"M50.0 11.5 Q50.0 15.5 50.0 20.0\" fill=\"none\" stroke=\"#fff\" stroke-opacity=\".45\" stroke-width=\".9\"/><path d=\"M54.2 11.5 Q55.4 15.5 54.2 20.0\" fill=\"none\" stroke=\"#fff\" stroke-opacity=\".45\" stroke-width=\".9\"/><path d=\"M58.5 11.5 Q60.9 15.5 58.5 20.0\" fill=\"none\" stroke=\"#fff\" stroke-opacity=\".45\" stroke-width=\".9\"/></g><g class=\"fx-pop fx-sw\" style=\"--i:4.199999999999999\"><ellipse cx=\"50\" cy=\"10.5\" rx=\"7\" ry=\"4.5\" fill=\"url(#gpiper__U)\" stroke=\"#c93c85\" stroke-width=\".7\"/><path d=\"M44.6 6.9 Q42.2 10.5 44.6 14.6\" fill=\"none\" stroke=\"#fff\" stroke-opacity=\".45\" stroke-width=\".9\"/><path d=\"M47.3 6.9 Q46.1 10.5 47.3 14.6\" fill=\"none\" stroke=\"#fff\" stroke-opacity=\".45\" stroke-width=\".9\"/><path d=\"M50.0 6.9 Q50.0 10.5 50.0 14.6\" fill=\"none\" stroke=\"#fff\" stroke-opacity=\".45\" stroke-width=\".9\"/><path d=\"M52.7 6.9 Q53.9 10.5 52.7 14.6\" fill=\"none\" stroke=\"#fff\" stroke-opacity=\".45\" stroke-width=\".9\"/><path d=\"M55.4 6.9 Q57.8 10.5 55.4 14.6\" fill=\"none\" stroke=\"#fff\" stroke-opacity=\".45\" stroke-width=\".9\"/></g><path class=\"fx-pop fx-sw\" style=\"--i:5.6\" d=\"M50 7 Q47 3 50 1 Q53 4 50 7Z\" fill=\"#ff8ac5\" stroke=\"#c93c85\" stroke-width=\".6\"/></svg>", "dot": "<svg class=\"ffx\" viewBox=\"0 0 100 34\" aria-hidden=\"true\" style=\"overflow:visible\"><defs><radialGradient id=\"gdot__U\" cx=\".35\" cy=\".3\" r=\".8\"><stop offset=\"0\" stop-color=\"#fff\"/><stop offset=\".25\" stop-color=\"#2fcf9a\"/><stop offset=\"1\" stop-color=\"#14916b\"/></radialGradient></defs><circle class=\"fx-bb\" style=\"--i:0;--dx:-24px\" cx=\"50\" cy=\"26\" r=\"6.6\" fill=\"url(#gdot__U)\"/><circle class=\"fx-bb\" style=\"--i:1;--dx:-8px\" cx=\"50\" cy=\"26\" r=\"6.6\" fill=\"url(#gdot__U)\"/><circle class=\"fx-bb\" style=\"--i:2;--dx:9px\" cx=\"50\" cy=\"26\" r=\"6.6\" fill=\"url(#gdot__U)\"/><circle class=\"fx-bb\" style=\"--i:3;--dx:25px\" cx=\"50\" cy=\"26\" r=\"6.6\" fill=\"url(#gdot__U)\"/></svg>", "rosie": "<svg class=\"ffx\" viewBox=\"0 0 100 34\" aria-hidden=\"true\" style=\"fill:none\"><path class=\"fx-dr\" pathLength=\"1\" d=\"M70 22 C60 22 58 12 68 12 C78 12 78 24 66 24 C52 24 52 6 70 6 C88 6 88 28 64 28\" style=\"stroke:#6d4fd1;stroke-width:7.5;opacity:1;transform:translateY(1.2px)\"/><path class=\"fx-dr\" pathLength=\"1\" d=\"M70 22 C60 22 58 12 68 12 C78 12 78 24 66 24 C52 24 52 6 70 6 C88 6 88 28 64 28\" style=\"stroke:#a78bfa;stroke-width:6;opacity:1;transform:translateY(0px)\"/><path class=\"fx-dr\" pathLength=\"1\" d=\"M70 22 C60 22 58 12 68 12 C78 12 78 24 66 24 C52 24 52 6 70 6 C88 6 88 28 64 28\" style=\"stroke:#fff;stroke-width:1.8;opacity:0.75;transform:translateY(-1.3px)\"/></svg>", "penny": "<svg class=\"ffx\" viewBox=\"0 0 100 34\" aria-hidden=\"true\" style=\"fill:none\"><path class=\"fx-dr\" pathLength=\"1\" d=\"M10 20 C16 4 22 4 22 16 C22 26 30 26 32 14 C34 6 40 6 40 16 C40 24 46 24 52 12 L54 24 C60 10 66 8 68 16\" style=\"stroke:#a87600;stroke-width:7.5;opacity:1;transform:translateY(1.2px)\"/><path class=\"fx-dr\" pathLength=\"1\" d=\"M10 20 C16 4 22 4 22 16 C22 26 30 26 32 14 C34 6 40 6 40 16 C40 24 46 24 52 12 L54 24 C60 10 66 8 68 16\" style=\"stroke:#e0a800;stroke-width:6;opacity:1;transform:translateY(0px)\"/><path class=\"fx-dr\" pathLength=\"1\" d=\"M10 20 C16 4 22 4 22 16 C22 26 30 26 32 14 C34 6 40 6 40 16 C40 24 46 24 52 12 L54 24 C60 10 66 8 68 16\" style=\"stroke:#fff;stroke-width:1.8;opacity:0.75;transform:translateY(-1.3px)\"/></svg>"};
var n=0,seen=new WeakSet();
var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
function key(src){var m=/friends\/3d\/(piper|dot|rosie|penny)_(still|big)\.webp/.exec(src||'');return m&&m[1]}
/* Real 3D piping (owner, Dec 20): each friend pipes her own frosting once (made in Blender, tools/friends-3d),
   then loops a squish-and-hop on it. Pictures: <k>_pipe.webp (plays once), <k>_idle.webp (loops), <k>_rest.webp (reduced motion).
   META: picture size, the friend's left/top/width inside it at rest, and how long the piping plays. */
var META={"piper":{"w":219,"h":366,"L":35.6,"T":81.8,"W":160,"ms":4399},"dot":{"w":192,"h":388,"L":19.5,"T":77.1,"W":160,"ms":4399},"rosie":{"w":248,"h":411,"L":38.4,"T":81.0,"W":160,"ms":4399},"penny":{"w":320,"h":374,"L":139.0,"T":76.0,"W":160,"ms":4399}};
var AV='?v=2', BASE3='/assets/friends/3d/';
var io=('IntersectionObserver' in window)?new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){io.unobserve(e.target);e.target.__go&&e.target.__go()}})},{rootMargin:'200px'}):null;
function anim(img,k){
  var m=META[k], p=img.parentNode; if(!m||!p)return false;
  if(getComputedStyle(p).position==='static')p.style.position='relative';
  var ar=img.naturalWidth/img.naturalHeight||0.6, bw=img.offsetWidth, bh=img.offsetHeight, cw=Math.min(bw,bh*ar), ch=cw/ar;
  var cl=img.offsetLeft+(bw-cw)/2, ct=img.offsetTop+(bh-ch)/2, s=cw/m.W;
  var w=document.createElement('span'); w.className='ffx-wrap ffx-3d'; w.setAttribute('data-for',k); w.setAttribute('aria-hidden','true');
  w.style.cssText='position:absolute;pointer-events:none;visibility:hidden;left:'+(cl-m.L*s)+'px;top:'+(ct-m.T*s)+'px;width:'+(m.w*s)+'px;height:'+(m.h*s)+'px;z-index:1';
  var a=document.createElement('img'); a.alt=''; a.decoding='async'; a.style.cssText='display:block;width:100%;height:100%;max-width:none';
  w.appendChild(a); p.appendChild(w);
  var below=(ct-m.T*s+m.h*s)-(ct+ch);
  if(below>0&&covers(w,document.body)&&!/absolute|fixed/.test(getComputedStyle(img).position)){
    img.style.marginBottom=((parseFloat(getComputedStyle(img).marginBottom)||0)+below)+'px';
    w.style.left=(img.offsetLeft+(img.offsetWidth-cw)/2-m.L*s)+'px'; w.style.top=(img.offsetTop+(img.offsetHeight-ch)/2-m.T*s)+'px';
  }
  a.onload=function(){ if(w.style.visibility==='hidden'){ w.style.visibility='visible'; img.style.opacity='0';
      if(!reduce)setTimeout(function(){var b=new Image();b.onload=function(){a.src=b.src};b.src=BASE3+k+'_idle.webp'+AV},m.ms);} };
  a.onerror=function(){w.remove()};
  img.__go=function(){a.src=BASE3+k+(reduce?'_rest':'_pipe')+'.webp'+AV};
  if(io)io.observe(img);else img.__go();
  return true;
}
function covers(w,root){
  var r=w.getBoundingClientRect(),T=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),t,g,i,q,L;
  while(t=T.nextNode()){if(!t.textContent.trim()||w.contains(t)||t.parentNode.closest('script,style,header,nav,dialog'))continue;g=document.createRange();g.selectNodeContents(t);L=g.getClientRects();
    for(i=0;i<L.length;i++){q=L[i];if(Math.min(q.right,r.right)-Math.max(q.left,r.left)>3&&Math.min(q.bottom,r.bottom)-Math.max(q.top,r.top)>3)return true}}
  return false}
/* Small friends, Piper's round face and Piper's own chat pieces hop instead (card c1a77cbe: owner rule, animated wherever they appear). */
function hopCss(){ if(document.getElementById('ffx-hop-css'))return; var st=document.createElement('style'); st.id='ffx-hop-css';
  st.textContent='img.ffx-hop{transform-origin:50% 92%;animation:ffxhop 2.8s ease-in-out infinite}@keyframes ffxhop{0%,55%,100%{transform:translateY(0) rotate(0) scale(1,1)}10%{transform:translateY(0) scale(1.06,.94)}22%{transform:translateY(-3px) rotate(-6deg) scale(.97,1.03)}34%{transform:translateY(0) rotate(5deg)}44%{transform:translateY(-1px) rotate(-2deg)}}@media(prefers-reduced-motion:reduce){img.ffx-hop{animation:none}}';
  (document.head||document.documentElement).appendChild(st); }
function hop(img){ hopCss(); img.classList.add('ffx-hop'); }
function add(img){
  if(seen.has(img))return; var src=img.getAttribute('src')||'';
  if(img.classList.contains('ffx-hop')||/friends\/3d\/piper_face\.webp/.test(src)){ seen.add(img); hop(img); return; }
  var k=key(src); if(!k)return;
  var h=img.getBoundingClientRect().height, ah=parseFloat(img.getAttribute('height'))||0; if(!img.complete)return;
  if(h<44){ if(h>0||(ah&&ah<44)){ seen.add(img); hop(img); } return; } seen.add(img);
  var p=img.parentNode; if(!p||p.querySelector&&p.querySelector(':scope>.ffx-wrap[data-for="'+k+'"]'))return;
  if(!/_big\.webp/.test(img.getAttribute('src')||'')&&anim(img,k))return;
  if(getComputedStyle(p).position==='static')p.style.position='relative';
  var ar=img.naturalWidth/img.naturalHeight||0.6, bw=img.offsetWidth, bh=img.offsetHeight, cw=Math.min(bw,bh*ar), ch=cw/ar;
  var w=document.createElement('span'); w.className='ffx-wrap'; w.setAttribute('data-for',k); w.setAttribute('aria-hidden','true');
  var left=img.offsetLeft+(bw-cw)/2, top=img.offsetTop+(bh-ch)/2+ch-2;
  w.style.cssText='position:absolute;pointer-events:none;left:'+left+'px;top:'+top+'px;width:'+cw+'px;height:'+(cw*.34)+'px;z-index:1';
  w.style.setProperty('--d',(Math.random()*1.2).toFixed(2)+'s');
  w.innerHTML=FX[k].replace(/__U/g,'_'+(++n)); p.appendChild(w);
  if(covers(w,document.body)&&!/absolute|fixed/.test(getComputedStyle(img).position)){ // never on top of words (owner, Dec 17): push what comes next down
    img.style.marginBottom=((parseFloat(getComputedStyle(img).marginBottom)||0)+cw*.34)+'px';
    w.style.left=(img.offsetLeft+(img.offsetWidth-cw)/2)+'px'; w.style.top=(img.offsetTop+(img.offsetHeight-ch)/2+ch-2)+'px';
  }
}
function scan(){document.querySelectorAll('img[src*="friends/3d/"]').forEach(function(i){if(i.complete)add(i);else i.addEventListener('load',function(){add(i)},{once:true})})}
if(!reduce||true){ if(document.readyState!=='loading')scan();else document.addEventListener('DOMContentLoaded',scan);
  window.addEventListener('load',scan); try{new MutationObserver(function(){scan()}).observe(document.documentElement,{childList:true,subtree:true})}catch(e){} }
})();
