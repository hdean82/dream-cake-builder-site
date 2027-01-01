"""Builds studio.html, the real Studio since Dec 23 (Look 1, The Labeled Cake).
It is studio-old.html (the engine, tools and saving, and the old screens at /studio-old) plus the files in this folder.
Run it again after any change to studio-old.html or to this folder:  python3 tools/studio-next/build.py
  --check   only says whether studio.html is up to date (check-names.py runs this before every publish)
  --old     puts the old Studio back at /studio; run it again without --old to bring the new one back
Every swap below must match exactly once, so a change in studio-old.html that breaks one stops the build."""
import pathlib,re,sys
HERE=pathlib.Path(__file__).parent; ROOT=HERE.parent.parent
rd=lambda p:p.read_text(encoding='utf8')
s=OLD=rd(ROOT/'studio-old.html')
def sw(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
sw('<!-- The Studio\'s engine and its old screens. /studio is BUILT','<!-- BUILT, never edit by hand: the engine is studio-old.html, the screens are in tools/studio-next. /studio is BUILT')
sw('<meta name="theme-color" content="#c12c7e">','<meta name="theme-color" content="#6d4bb5">\n<meta name="color-scheme" content="only light">')
# the page's own cream behind the cake (saved pictures keep the scene and the logo)
sw("x.fillStyle=p.bg;x.fillRect(0,0,w,h);\n if(!(SKETCH","x.fillStyle=p.bg;x.fillRect(0,0,w,h);\n if(!(window.__nxBg&&window.__nxBg(x,w,h))&&!(SKETCH")
# a phone held sideways opens like an upright one: the cake and the buttons first (Pass 9A)
sw("var PHOLD=(()=>{try{return matchMedia('(max-width:820px) and (orientation:portrait),(max-width:820px) and (min-height:561px)')","var PHOLD=(()=>{try{return matchMedia('(max-width:820px) and (orientation:portrait),(max-width:820px) and (min-height:561px),(orientation:landscape) and (max-height:560px)')")
# room for the words around the cake
sw("if(window.__thumbFit){topPx=botPx=Math.round(h*.07)}","const NXI=!window.__thumbFit&&window.__nxInsets;if(NXI){topPx=NXI.top;botPx=NXI.bottom;rightPx=NXI.right}if(window.__thumbFit){topPx=botPx=Math.round(h*.07)}")
sw("xL=-1+2*Math.min(rightPx,12)/wv","xL=-1+2*(NXI?NXI.left:Math.min(rightPx,12))/wv")
sw("hr=Math.max(.3,(yTop-yBot)/2)","hr=Math.max(NXI?.14:.3,(yTop-yBot)/2)")
sw("wr=Math.max(.4,(xR-xL)/2)","wr=Math.max(.2,(xR-xL)/2)")
# phones (Pass 12 and 13): the whole cake, its board and its stand fill the free space and are never under a card
sw("m=.93,LM=","m=NXI&&document.documentElement.classList.contains('nxsl')?.97:.93,LM=")
# a tap beside the cake, a second finger that only zooms, and a word when the cake is rebuilt or a theme is picked
sw("if(!hit||grouping)return;tapPart(hit.object.userData)","if(!hit&&!grouping&&e.pointerType!=='mouse'&&window.__nxMiss)window.__nxMiss();if(!hit||grouping)return;tapPart(hit.object.userData)")
sw("const turnEnd=()=>{","R.domElement.addEventListener('pointerdown',e=>{if(!e.isPrimary&&document.documentElement.classList.contains('nxsl'))turnX=null});\nconst turnEnd=()=>{")
sw("try{updateStudioBar()}catch{}try{if(!thumbJob)evictMats()","try{if(!thumbJob)window.__nxBuilt&&window.__nxBuilt()}catch{}try{updateStudioBar()}catch{}try{if(!thumbJob)evictMats()")
sw("toast(th.name+' loaded. Make it yours!')}","toast(th.name+' loaded. Make it yours!');window.__nxPicked&&window.__nxPicked()}")
# saved to an iPhone's Home Screen: the Studio opens with no Safari bars, and the cake's own backdrop runs up behind the clock. iPhones only, so an iPad keeps its bar
sw('<meta name="apple-mobile-web-app-capable" content="yes">','<meta name="apple-mobile-web-app-capable" content="yes">\n<script>if(/iPhone|iPod/.test(navigator.userAgent))document.write(\'<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">\')</script>')
# the cake sits right on its board on the table now: a phone draws shadows darker than a computer does, so there they are lighter and softer (Pass 14)
sw("(sc.preset==='moody'?1:.85);applyShine()}","(sc.preset==='moody'?1:groundK());softFloor();applyShine()}")
sw("contact.material.opacity=D.scene.table2===true?1:(D.scene.preset==='moody'?1:.85)}","contact.material.opacity=D.scene.table2===true?1:(D.scene.preset==='moody'?1:groundK());softFloor()}")
# phones: with All Tiers on, a color, effect or piping change goes on every tier inside the same step, so one Undo takes it back (Pass 15)
sw("n0=design.tiers.length;mutator(design);if(look","n0=design.tiers.length;const all9=window.__nxAll&&window.__nxAll();mutator(design);if(all9)all9(design);if(look")
# tell the new screens when something changed or the cake moved
sw("const moved=ctl.update();","const moved=ctl.update();window.__nxFrame&&window.__nxFrame();")
sw("try{tierPopSync()}catch(e){console.error(e)}try{updateFrontBtn()}catch(e){}}","try{tierPopSync()}catch(e){console.error(e)}try{updateFrontBtn()}catch(e){}window.__nxDraw&&window.__nxDraw()}")
sw("function tapSync(){const b=document.getElementById('tapEdit');if(!b)return;","function tapSync(){window.__nxDraw&&window.__nxDraw();const b=document.getElementById('tapEdit');if(!b)return;")
# adding a decoration, taken word for word from its tile
i=s.index("b.onclick=()=>{RECENT.push('decor',k)"); j=s.index("Drag to move.',2100)};",i)+len("Drag to move.',2100)};")
add=s[i:j].replace("b.onclick=()=>{","",1)[:-2]
add="const newId=()=>Math.random().toString(36).slice(2,8);"+add.replace("setTimeout(()=>highlightParts","window.__nxNew=id;(window.__nxNews||(window.__nxNews={}))[id]=performance.now();setTimeout(()=>highlightParts",1)
# the price and margin strip (owner, Dec 24): her cost per serving is one more box in her own quote, never printed on it
sw("const RATES0={pps:6,","const RATES0={cost:0,pps:6,")
sw("""['dep','Deposit (%)']].map(([k,l])=>'<label>'+l+'<input type="number" min="0" step="any" data-rate="'+k+'" value="'+R[k]+'"></label>')""","""['dep','Deposit (%)'],...(window.__nxOn?[['cost','My cost per serving ($), only you see it']]:[])].map(([k,l])=>'<label>'+l+'<input type="number" min="0" step="any" data-rate="'+k+'" value="'+(k==='cost'&&!R[k]?'':R[k])+'"></label>')""")
sw("store.set('dcs-rates',R);","store.set('dcs-rates',R);window.__nxDraw&&window.__nxDraw();")
bridge="""window.__nx={BOARDS,wordsFace:()=>wordsFace(),decSize:(dc,t)=>decSize(dc,t),/* glide to the best fit from the side you are looking at */glide:mine=>{/* mine: only if she has not zoomed or turned it herself */if(mine&&!autoFit)return;/* already turning to the words: end that turn in the new fit, never stop it half way (Pass 11C) */const W=tween&&tween.words&&tween,r=W?W.r1:cake.rotation.y,off=W?W.p1.clone().sub(W.t1):cam.position.clone().sub(ctl.target),f=fitCake(off,r);if(!f)return;autoFit=autoFit||'three';tween={t0:ctl.target.clone(),p0:cam.position.clone(),t1:f.tgt.clone(),p1:f.tgt.clone().add(off.normalize().multiplyScalar(f.dist)),words:!!W,r0:cake.rotation.y,r1:r,l0:LENS,l1:f.lens,f:0};invalidate()},get design(){return design},get sel(){return sel},set sel(v){sel=v},get SELI(){return SELI},get SELM(){return SELM},get SELG(){return SELG},get GP(){return GROUP_PICK},get TAP(){return TAP},get ITEMS(){return ITEMS},get tierShapes(){return tierShapes},get boardR(){return boardR},get boardTopY(){return boardTopY},get totalH(){return totalH},
T,cam,ctl,cake,view,tierMeshes,FROSTING,PIPING,BORDERS,SIDES,TEXTURES,TEX_POP,FAM_OF,IMGTEX,TEX_THUMB,SHAPES,MSG_FONTS,DECOR,THEMES,DECOR_CATS,LAYOUTS,
commit:(f,o)=>commit(f,o),undo:()=>$('#undo').click(),selectItem:i=>selectItem(i),nudge:a=>nudge(a),adjOf:(d,i)=>adjOf(d,i),tapSpot:t=>tapSpot(t),tapShow:t=>tapShow(t),tapName:t=>tapName(t),clearTap:()=>{TAP=null;tapSync()},
renderPanels:()=>renderPanels(),updateUndo:()=>updateUndo(),panels:()=>freePanels(),showTab:n=>showTab(n),toolGo:k=>toolGo(k),goSection:(a,b)=>goSection(a,b),finFind:q=>{TEX_Q=q;renderPanels();goSection('Patterns')},texClear:()=>{if(TEX_Q){TEX_Q='';renderPanels()}},goView:(k,i)=>goView(k,i),/* fit the whole cake again from the side you are looking at */showAll:()=>{if(autoFit||!lastView)return goView(autoFit||'three',true);const f=fitCake(cam.position.clone().sub(ctl.target),cake.rotation.y);if(!f)return goView('three',true);tween=null;setLens(f.lens);const dr=cam.position.clone().sub(ctl.target).normalize();ctl.target.copy(f.tgt);cam.position.copy(f.tgt).add(dr.multiplyScalar(f.dist));ctl.update()},makeBackground:()=>makeBackground(),applyScene:()=>applyScene(),render:()=>render(),resize:()=>resize(),
decIcon:k=>decIcon(k),decName:k=>decName(k),decFam:k=>decFam(k),decorFind:q=>decorFind(q),dead:k=>deadModel(k),fixedThumb:t=>fixedThumb(t),applyTheme:t=>applyTheme(t),keepFirst:f=>keepFirst(f),addTiers:f=>addTiersSafely(f),itemCenter:i=>itemCenter(i),screenOf:(x,y,z)=>screenOf(x,y,z),surfaceAt:(e,t,b)=>surfaceAt(e,t,b),servings:t=>servings(t),summary:()=>{openModal('#sumModal');renderSummary()},quote:()=>quoteLines(design).sum,cost:()=>+getRates().cost||0,busy:()=>!!thumbJob||!!window.__thumbFit,dimT:t=>dimT(t),tierNo:i=>tierNo(i),tierSay:i=>tierSay(i),findDraw:()=>findDraw(),toast:(m,t)=>toast(m,t),msgStart:(d,w)=>msgStart(d,w),topGallery:()=>openTopGallery(),makeTopper:()=>tgOpenDecor(),tour:()=>startTour(),snap:()=>snap(),
look:()=>lookOk(),type:v=>{if(!msgTry(v,true))return false;hist.push(snap());if(hist.length>80)hist.shift();fut.length=0;const w=design.message.text;design.message.text=v;msgStart(design,w);store.set('dcs-autosave',design);afterChange(true);wordsFace();return true},retype:v=>{if(!msgTry(v))return false;design.message.text=v;store.set('dcs-autosave',design);afterChange(true);wordsFace();return true},
quiet:f=>{f(design);store.set('dcs-autosave',design);afterChange(true)},
wordsOf:dc=>wordsOf(dc),setWords:(dc,v)=>setWords(dc,v),addDecor:k=>{const d=DECOR[k];if(!d)return;const nm=decName(k);"""+add+"""}};
"""
sw("function finishGroup()",bridge+"function finishGroup()")
# the tour points at the new screens
a=s.index("  ['.tab[data-tab=\"start\"]|.startbar'"); b=s.index(" ];\n let i=0;const ring",a)
old=s[a:b]
new="""  ['#nxPanel','Pick a Starting Point','Start with the blank cake, a finished theme, one of your saved cakes, or a photo. Piper, our AI helper, builds a start from the photo.',()=>window.__nxGo(0,'start')],
  ['#nxFoot','Four Tabs, Any Order','Tiers, Colors, Piping, Decorations and Writing. Tap one to open its tools. Close them with the X to see just the cake.',()=>window.__nxGo(1)],
  ['#view|main','Tap the Cake','Tap a tier, a border or a decoration and its tool opens. Drag to turn the cake, pinch or scroll to zoom. Drag a picked piece to move it.',()=>window.__nxGo(3)],
  ['#nxMenuBtn','Everything Else','Save, Cake Box, photos, views, layers and help are in this menu. Type what you need to find any tool.'],
  ['#nxShow','Share With Your Customer','Send a link they can turn in 3D, make it an order, or print the preview. To see this again, pick Take the Tour in the menu.',()=>window.__nxGo(5)]
"""
s=s[:a]+"...(window.__nxOn&&window.__nxOn()?[\n"+new+"  ]:[\n"+old+"  ])\n"+s[b:]
sw("<style>\n","<link rel=\"stylesheet\" href=\"https://fonts.googleapis.com/css2?family=Playfair+Display:wght@500&family=Source+Sans+3:wght@400;500;600;700&display=swap\">\n<style>\n",1) if s.count("<style>\n")==1 else None
if 'Source+Sans+3' not in s: s=s.replace("</head>","<link rel=\"stylesheet\" href=\"https://fonts.googleapis.com/css2?family=Playfair+Display:wght@500&family=Source+Sans+3:wght@400;500;600;700&display=swap\">\n</head>",1)
assert 'Source+Sans+3' in s
# Piper's own pieces go through aiCustom (piper.js): up to 40 on a cake (keep.js), and big ones such as a blanket or sleep mask
a0="  (Array.isArray(t.custom)?t.custom:[]).slice(0,3).forEach(cu=>{const R=aiRecipe(cu);"
i0=s.index(a0);i1=s.index("AI_NUM(cu.count,1,8,1),ex))});\n",i0)+len("AI_NUM(cu.count,1,8,1),ex))});\n");assert s.count(a0)==1 and i1-i0<2500,i1-i0
s=s[:i0]+"  aiOwn(t,o);aiShiny(o,String((j.look||[])[i]||''));\n"+s[i1:]
# marbled fondant on Piper's own pieces: a part may carry "marble", its second color
sw("finish:['matte','shiny','metal'].includes(p.finish)?p.finish:'matte',w:N(","finish:['matte','shiny','metal'].includes(p.finish)?p.finish:'matte',...(/^#?[0-9a-f]{6}$/i.test(String(p.marble||''))&&p.finish!=='metal'?{marble:'#'+String(p.marble).replace('#','').toLowerCase()}:{}),w:N(")
sw("const k=p.color+'|'+p.finish;if(!by.has(k))","const k=p.color+'|'+p.finish+'|'+(p.marble||'');if(!by.has(k))")
sw(".map(({p,g})=>[dmat(p.color,p.finish==='metal'?{r:.28,metal:.85,cc:.5}:p.finish==='shiny'?{r:.2,cc:.8}:{r:.6}),mg(g)])",".map(({p,g})=>{const o=p.finish==='metal'?{r:.28,metal:.85,cc:.5}:p.finish==='shiny'?{r:.2,cc:.8}:{r:.6};return p.marble?[aiMarbMat(p,o),aiMarbUV(mg(g),dc)]:[dmat(p.color,o),mg(g)]})")
# Piper's exact spots, figures that face the front, and a whole-cake picture for her double-check (piper.js)
# new building blocks: soft panels, pleated fringe, raised patterns, gold balls, board trim, whole-pillow tiers
sw("const PIPER_SHAPES=['sphere',",rd(HERE/'parts.js')+rd(HERE/'pieces.js')+rd(HERE/'more.js')+rd(HERE/'figures.js')+rd(HERE/'shine.js')+rd(HERE/'keep.js')+rd(HERE/'names.js')+"const PIPER_SHAPES=['panel','bow','sphere',")
sw("grass:'Piped Grass'};","grass:'Piped Grass',fringe:'Pleated Fringe',cap:'Smooth Fondant Cap',jflowers:'Jeweled Flower Trim',droplace:'Long-Drop Lace'};")
sw("const BORDER_ICONS={","const BORDER_ICONS={droplace:ic('<path d=\"M2 4h44\"/>'+[4,16,28,40].map(x=>'<path d=\"M'+x+' 5v9\"/><ellipse cx=\"'+x+'\" cy=\"17\" rx=\"2.2\" ry=\"4.5\"/>').join('')+[10,22,34].map(x=>'<path d=\"M'+(x-4)+' 5a4 5 0 0 0 8 0\"/>').join('')),jflowers:ic('<g>'+[8,24,40].map(x=>[0,1,2,3,4,5].map(k=>'<circle cx=\"'+(x+4.6*Math.cos(k*Math.PI/3)).toFixed(1)+'\" cy=\"'+(12+4.6*Math.sin(k*Math.PI/3)).toFixed(1)+'\" r=\"2.2\"/>').join('')+'<circle cx=\"'+x+'\" cy=\"12\" r=\"2.6\"/>').join('')+'</g>'),cap:ic('<path d=\"M4 5h40v9q-5 4-10 1t-10 1-10-1-10 1z\"/>'),fringe:ic('<path d=\"M4 6h40M7 6v12M12 6v12M17 6v12M22 6v12M27 6v12M32 6v12M37 6v12M42 6v12\"/>'),")
sw("   else if(type==='grass')grassRing(","   else if(type==='cap'){if(top)capBand({R_at,add,mat,Rr,s,yTop:y+h,A0:0,AS:2*PI})}\n   else if(type==='fringe')fringeRing({R_at,add,mat,Rr,yy,s,top,yTop:y+h,A0:AR?PI/2+(AR.center||0)*PI/180-AR.span*PI/360:0,AS:AR?AR.span*PI/180:2*PI});\n   else if(type==='jflowers')jewelRing({R_at,add,color:(top?t.topColor:t.bottomColor)||t.pipe||'#d4ae5a',yy:top?yy:y,s,top,yTop:y+h,inArc});\n   else if(type==='droplace')dropLace({R_at,add,color:(top?t.topColor:t.bottomColor)||t.pipe||'#d4ae5a',s,top,y0:y,yTop:y+h,both:t.top==='droplace'&&t.bottom==='droplace',inArc});\n   else if(type==='grass')grassRing(")
sw("if(t.top!=='none'&&(!next||exposedTop>.6))","if(t.top!=='none'&&(!next||exposedTop>.6||t.top==='fringe'||t.top==='cap'||t.top==='jflowers'||t.top==='droplace'))")
sw("reps=Math.max(2,Math.round(circ/tile)),H=","reps=ST.pattern==='harlequin'&&ST.color2?2*Math.max(1,Math.round(circ/tile/2)):Math.max(2,Math.round(circ/tile)),H=")
sw("vreps=H/(circ/reps),seam=PI/2+PI+(ST.seam||0)*PI/180;","vreps=ST.pattern==='harlequin'&&ST.color2?Math.max(1,Math.round(H/(circ/reps)/(ST.tall||1))):H/(circ/reps)/(ST.pattern==='harlequin'&&ST.tall||1),seam=PI/2+PI+(ST.seam||0)*PI/180;if(ST.pattern==='harlequin'&&ST.color2){harlequinTwo(ST,ctx,reps,vreps,yb,H);return}")
sw("add(fm,g,'stencil')}add(mat,g,'stencil');","add(fm,g,'stencil')}if(AIR)airColors(g,AIR,r);add(ST.raise?raisedMat(col,ST.pattern,ST.img,tex,AIR):mat,g,'stencil');if(ST.raise)for(let k=1;k<=5;k++){const g2=g.clone(),A=g2.attributes.position;for(let i=0;i<A.count;i++){const x=A.getX(i),z=A.getZ(i),l=Math.hypot(x,z)||1,q=1+k*.011/l;A.setX(i,x*q);A.setZ(i,z*q)}add(raisedMat(col,ST.pattern,ST.img,tex,AIR),g2,'stencil')}if(ST.studs&&ST.pattern==='harlequin'&&SPAN===2*PI)harlequinStuds(ST,ctx,reps,vreps,yb,H);")
sw("   posSlider(p,'Pattern size',ST.size||1.6,","   p.appendChild(toggle('Raised, like cut fondant',!!ST.raise,v=>setS('raise',v)));if(ST.pattern==='harlequin')p.appendChild(toggle('Gold balls where the diamonds meet',!!ST.studs,v=>setS('studs',v?'#d4ae5a':null)));if(ST.pattern==='harlequin'){p.appendChild(toggle('Two diamond colors',!!ST.color2,v=>setS('color2',v?'#7fdcd2':null)));if(ST.color2)p.appendChild(swatches(['#7fdcd2','#9a7cc8','#f29bb4','#9fc0d6','#f4d35e','#d4ae5a','#b3122d','#2f2a2c','#fbf7f1'],ST.color2,v=>setS('color2',v)));posSlider(p,'Diamond height',ST.tall||1,.6,2.6,.1,v=>(+v).toFixed(1)+'x',v=>{(design.tiers[sel].stencil||{}).tall=Math.round(v*10)/10})}\n   posSlider(p,'Pattern size',ST.size||1.6,")
sw(" if(standH){cake.children.forEach(o=>{o.position.y+=standH});"," {const bt=boardTrimMesh(D,boardR,boardZ,bh);if(bt)cake.add(bt);boardTopMeshes(D,boardR,boardZ,bh,reach).forEach(o=>cake.add(o))}\n if(standH){cake.children.forEach(o=>{o.position.y+=standH});")
sw(" mini('Stand');p.appendChild("," boardTopControls(p,mini);\n mini('Edge Trim');p.appendChild(seg(BOARD_TRIMS,(design.boardTrim||{}).style||'none',v=>commit(d=>{if(v==='none')delete d.boardTrim;else d.boardTrim={color:'#d4ae5a',...(d.boardTrim||{}),style:v}})));if(design.boardTrim)p.appendChild(swatches(['#d4ae5a','#c9ccd2','#d9a08a','#fbf7f1','#f29bb4','#b3122d','#9fc0d6','#9db59a','#8f6fc0','#1f2a44','#2f2a2c'],design.boardTrim.color,v=>commit(d=>{d.boardTrim={...d.boardTrim,color:v}})));\n mini('Stand');p.appendChild(")
sw("boardTint:'Board Color',","boardTint:'Board Color',boardTrim:'Board Edge Trim',boardTop:'Board Top',")
sw("boardTopY=bh+standH;","boardTopY=bh+standH+boardLift(D);")
sw("if(t.prof)P.push(({half:'dome shape',","if(t.prof)P.push(({cushionBase:'lower half of a pillow',cushionTop:'upper half of a pillow',half:'dome shape',")
sw("if(t.prof)P.push({half:'Dome',pillow:'Pillow Sides',bucket:'Bucket Shape',roundSack:'Sack Shape'}[t.prof]||'Shaped Sides');","if(t.prof)P.push(PROF_NAMES[t.prof]||'Shaped Sides');")
# a panel makes several materials, may be big, and may lean back or lie over the edge of a tier
sw("const by=new Map();for(const p of R.parts){const k=p.color","const by=new Map(),panels=R.parts.filter(p=>p.shape==='panel'||p.shape==='bow').flatMap(p=>{try{return p.shape==='bow'?ppBow(p,dc):ppPanel(p)}catch(e){console.error(e);return[]}});for(const p of R.parts){if(p.shape==='panel'||p.shape==='bow')continue;const k=p.color")
sw("// A piece pressed on the side wall is a flat fondant cut-out","out.push(...panels);if(R.lean||R.turn)aiLean(R,out);\n // A piece pressed on the side wall is a flat fondant cut-out")
sw("if(dc&&dc.layout==='band'&&out.length){const bb","if(dc&&dc.layout==='band'&&out.length&&!R.big){const bb")
sw("for(const p of raw.parts.slice(0,16)){","const big=!!raw.big||raw.parts.some(p=>p&&p.shape==='panel'),M=big?10:4,XZ=big?6:3;for(const p of raw.parts.slice(0,60)){")
sw("w:N(p.w,.05,4,.5),h:N(p.h,.05,4,.5),d:N(p.d,.05,4,N(p.w,.05,4,.5)),x:N(p.x,-3,3,0),y:N(p.y,0,5,.25),z:N(p.z,-3,3,0),","w:N(p.w,.05,M,.5),h:N(p.h,.05,M,.5),d:N(p.d,.05,M,N(p.w,.05,M,.5)),x:N(p.x,-XZ,XZ,0),y:N(p.y,0,big?9:5,.25),z:N(p.z,-XZ,XZ,0),")
sw("const L=parts[parts.length-1];if(p.shape==='ribbon'","const L=parts[parts.length-1];if(p.shape==='panel')aiPanel(p,L);if(p.shape==='ribbon'")
sw(".map(a=>[N(a[0],-4,4,0),N(a[1],0,5,0),N(a[2],-4,4,0)])",".map(a=>[N(a[0],-XZ-1,XZ+1,0),N(a[1],0,big?9:5,0),N(a[2],-XZ-1,XZ+1,0)])")
sw("const top=piperH({parts});if(top>PIPER_MAXH){const k=PIPER_MAXH/top;","const top=piperH({parts}),MH=big?9:PIPER_MAXH;if(top>MH){const k=MH/top;")
sw("const top=piperH({parts}),MH","panelLift(parts);const top=piperH({parts}),MH")
sw(".slice(0,40),parts}:null}",".slice(0,40),parts,...(big?{big:1}:{}),...(N(raw.lean,-20,80,0)?{lean:N(raw.lean,-20,80,0)}:{}),...(N(raw.turn,-180,180,0)?{turn:N(raw.turn,-180,180,0)}:{})}:null}")
sw("aiRecipe({name:x.recipe.name,parts:f.parts})","aiRecipe({...x.recipe,parts:f.parts,...(f.lean!=null?{lean:f.lean}:{}),...(f.turn!=null?{turn:f.turn}:{})})")
# tiers: whole-pillow shapes, low tiers, lattice size, gold balls, raised patterns, board trim
sw("h:AI_NUM(t.h,3,7,4.2)}","h:AI_NUM(t.h,1.5,9,4.2)}")
sw("AI_PROF=['half','pillow',","AI_PROF=['cushionBase','cushionTop','half','pillow',")
sw("color:AI_HEX(st.color)||AI_HEX(t.pipe)||'#d4ae5a'};","color:AI_HEX(st.color)||AI_HEX(t.pipe)||'#d4ae5a',...(aiN(st.repeat,.1,6)?{size:aiTile(st.pattern,aiN(st.repeat,.1,6))}:{}),...(st.raised===true?{raise:true}:{}),...(st.pattern==='harlequin'&&AI_HEX(st.balls)?{studs:AI_HEX(st.balls)}:{}),...(st.pattern==='harlequin'&&AI_HEX(st.color2)?{color2:AI_HEX(st.color2)}:{}),...(st.pattern==='harlequin'&&aiN(st.tall,.6,2.6)?{tall:aiN(st.tall,.6,2.6)}:{})};")
sw("if(tiers[i].d>=tiers[i-1].d)tiers[i].d=","if(tiers[i].d>=tiers[i-1].d&&!tiers[i].lid&&!(tiers[i].prof==='cushionTop'&&tiers[i-1].prof==='cushionBase'))tiers[i].d=")
sw("boardColor:AI_HEX(j.boardColor)||'#fbf7f1',topper:'none',message:{text:String(j.message","boardColor:AI_HEX(j.boardColor)||'#fbf7f1',...aiBoard(j),...(bsz?{boardSize:bsz}:{}),topper:'none',message:{text:String(j.message")
sw("pillow = soft bulging sides,","pillow = soft bulging sides, cushionBase = the lower half of one big pillow (opens out up to the seam), cushionTop = the upper half of a pillow (rounds in from the seam to a smaller top),")
sw("let AI_CUSTOM=0;const AI_SIDE=",rd(HERE/'piper.js')+"let AI_CUSTOM=0;const AI_SIDE=")
sw("function aiToTheme(j,req){AI_CUSTOM=0;","function aiToTheme(j,req){AI_CUSTOM=0;aiBlankBrands(j);")
sw("...(+x.inches>0?{aiIn:Math.max(.2,Math.min(10,+x.inches))}:{})})});","...(+x.inches>0?{aiIn:Math.max(.2,Math.min(10,+x.inches))}:{})})});aiPlace(o,t);")
sw(" if(!tiers.length)throw new Error('empty');\n"," if(!tiers.length)throw new Error('empty');aiLids(j,tiers);aiLetters(j,tiers);aiJewels(j,tiers);aiOneBorder(j,tiers);aiStrands(j,tiers);aiSprays(j,tiers);const bsz=aiBoardSpots({tiers});\n")
# a plain helmet and one-color suit for the astronaut, when that is what the photo shows
sw("function animalParts(kind,c){","function animalParts(kind,c,dc){const PV=dc&&dc.visor,TR=dc&&dc.trim;")
sw("make:(q,c)=>animalParts(k,c||col)","make:(q,c,mode,dc)=>animalParts(k,c||col,dc)")
sw("SUIT=c,NV='#2f3f6b',OR='#e8762c'","SUIT=c,NV='#2f3f6b',OR=TR||'#e8762c'")
sw("kind==='astro'){","kind==='astro'&&PV){const S=c,W=TR||c,yH=1.06,R=0.23;sph(S,R,0,yH,0);{const r=new T.TorusGeometry(R*.76,.028,12,40);r.translate(0,yH,R*.6);put(S,r)}sph(PV,R*.8,0,yH,R*.34,1,1,1);for(const s of[-1,1]){sph(S,.06,s*R,yH,0,.55,1,1);sph(S,0.0792,s*0.1476,0.7305,0,1,.95,.95);sph(S,0.066,s*0.2016,0.5705,.03,.95,2,1);sph(W,0.05676,s*0.216,0.3905,.06,1,1.15,1);sph(S,0.094,s*0.092,0.254,0,.98,2,1);sph(W,.088,s*0.1,.06,.045,1,.68,1.45)}{const r=new T.TorusGeometry(0.115,.034,12,32);r.rotateX(PI/2);r.translate(0,0.8346,0);put(S,r)}sph(S,0.18,0,0.6,0,1,1.45,0.82);HY=yH;HR=R}\n else if(kind==='astro'){")
# words: more letters, more lines, every lettering, an outline, a curve, and lying on the board along its edge
sw("sp:3.8,side:'face',sink:0,embed:-.01,roll:0,faceFront:true,nameText:'Letters or a name (up to 16)',textDef:'ABC',textMax:16,fontPick:true,fontDef:'baloo',make:sideLetterParts}","sp:3.8,side:'face',sink:0,embed:-.01,roll:0,spin:0,tilt:[0,0],faceFront:true,nameText:'Your words (up to 80 letters)',textDef:'ABC',textMax:80,fontPick:true,fontDef:'baloo',make:wordParts}")
sw("const SS=S*(aj?.s||1),FC=dc.face","const SS=S*(aj?.s||1),WB=!side&&dc.type==='sideletters'&&(dc.where==='board'||aj?.at?.m==='b'),FC=WB&&dc.curve==null&&design.boardShape!=='square'?null:dc.face")
sw("parts=trimStem(def.make(q,c,side?'side':'top',dc),dc,def);","parts=trimStem(def.make(q,c,side?'side':'top',WB&&design.boardShape!=='square'?{...dc,_d:d/SS}:dc),dc,def);")
sw("    if(dc.type==='sideletters')posSlider(b,'Turn letters',","    if(dc.type==='sideletters'){b.appendChild(el('<p class=\"hint\">Type | to start a new line, like Happy|Birthday.</p>'));label(b,'Thickness');b.appendChild(seg(WORD_THICK,dc.thick||'raised',v=>set('thick',v)));b.appendChild(toggle('Shiny metal',!!dc.metal,v=>set('metal',v)));b.appendChild(toggle('Outline behind the letters',!!dc.outline,v=>set('outline',v?'#fbf7f1':null)));if(dc.outline)b.appendChild(swatches(['#fbf7f1','#2f2a2c','#d4ae5a','#b3122d','#f29bb4','#3f6fb0','#f2c230','#5f9e45'],dc.outline,v=>set('outline',v)));b.appendChild(toggle('Lay it on the board',dc.where==='board',v=>set('where',v?'board':null)));posSlider(b,'Curve',dc.curve||0,-180,180,5,v=>Math.round(v)+'°',v=>{gref().curve=Math.round(v)})}\n    if(dc.type==='sideletters')posSlider(b,'Turn letters',")
# she looks again only when something on her numbered list was not built, and a second time only when the match is under 85
sw("...(+x.inches>0?{aiIn:Math.max(.2,Math.min(10,+x.inches))}:{})})});","...(x.n!=null?{iv:x.n}:{}),...(+x.inches>0?{aiIn:Math.max(.2,Math.min(10,+x.inches))}:{})})});")
# Dec 23, Step 5: metal keeps its shade, coins, drop lace, pressed quilt, tight curls, plain bags, loose pearls on their spots (more.js)
sw("if(f.metal){m.roughnessMap=null;m.envMapIntensity=1.9;m.emissive=new T.Color(t.color).multiplyScalar(.14)}","if(f.metal)trueMetal(m,t.color,om);")
# the studded quilts mixed their color as light, not as paint, so every shade came out far too dark (rose gold read brown)
sw("LF_CACHE[k]=t;const hx=h=>{const c=new T.Color(h);return","LF_CACHE[k]=t;const hx=h=>{const c=new T.Color(h);if(sh===2)c.convertLinearToSRGB();return")
sw("quiltstitch:{h:'/assets","quiltline:{h:'/assets/tex/paint_quiltline_h.webp',d:0.04,c:'/assets/tex/paint_quiltline_c.webp',n:'/assets/tex/paint_quiltline_n.webp',tint:true,tile:9},quiltstitch:{h:'/assets")
sw("quiltstitch:'Stitched Diamond Quilt',","quiltstitch:'Stitched Diamond Quilt',quiltline:'Pressed Diamond Lines',")
sw('"quiltleather", "quiltsquare", "painttufted"]','"quiltleather", "quiltsquare", "quiltline", "painttufted"]')
sw(" else if(lay==='band'){const yy=y+h*.5+(dc.y||0);for(let k=0;k<n;k++){const a=k/n*2*PI+rot;put("," else if(lay==='band'&&def.coin&&dc.rows)coinRows(dc,put,{r,y,h,S,rot});\n else if(lay==='band'){const yy=y+h*.5+(dc.y||0);for(let k=0;k<n;k++){const a=k/n*2*PI+rot;put(")
sw("sizes=Array.from({length:n},()=>def.radius(q)*S)","sizes=Array.from({length:n},()=>def.radius(dc.spray&&dc.layout===dc.sprayLay?()=>.5:q)*S)")
sw("let sk=0;const keep=rr=>{const key='d:'+dc.id+':'+(sk++),aj=TADJ[key];","let sk=0;const keep=rr=>{const key='d:'+dc.id+':'+(sk++),aj=sprayAdj(dc,sk-1,TADJ[key]);")
sw("sizes.forEach((rr,k)=>{let ok=false;\n   if(lay==='cluster')","sizes.forEach((rr,k)=>{let ok=false;\n   if(dc.spray&&lay===dc.sprayLay&&dc.spray[k]){sidePt(0,y,rr);ok=true}\n   else if(lay==='cluster')")
sw("return!!D&&!D.faceFront&&(D.model||","return!!D&&!D.faceFront&&(isFig(D)||")
sw("...(d.model||(!sideDef&&ADD_WHERE","...(isFig(d)||(!sideDef&&ADD_WHERE",2)
sw("SIDES[t.side]","sideName(t)",5)
# Step 6: look-alikes are told apart by words, and pieces that repeat are counted once in every list and note
sw("fRank(A,k=>fScore(DECOR[k].label,q))","fRank(A,k=>Math.max(fScore(DECOR[k].label,q),figSays(k)?fScore(DECOR[k].label+' '+figSays(k),q)-.5:0))")
sw("  (t.decor||[]).forEach(dc=>{const def=DECOR[dc.type];if(!def)return;row.k=dc.type;const hid=Object.entries(t.adj||{}).filter(([k,v])=>k.startsWith('d:'+dc.id+':')&&v?.hide&&!v.del).length;","  sameItems(t.decor,rowMark).forEach(({dc,count,all})=>{const def=DECOR[dc.type],ids=new Set(all.map(x=>x.id));row.k=dc.type;const hid=Object.entries(t.adj||{}).filter(([k,v])=>ids.has(k.split(':')[1])&&k[0]==='d'&&v?.hide&&!v.del).length;")
sw("(dc.count>1?dc.count+' · ':'')+((dc.where||dc.center)?whereText(dc)","(count>1?howMany(dc,count)+' · ':'')+((dc.where||dc.center)?whereText(dc)",2)
sw("highlightParts(['deco'+dc.id],i,1500)},60)},{on:!dc.off,toggle:()=>commit(D=>{const x=D.tiers[i].decor.find(z=>z.id===dc.id);if(x)x.off=!x.off})}","highlightParts(all.map(x=>'deco'+x.id),i,1500)},60)},{on:!dc.off,toggle:()=>commit(D=>{const v=!dc.off;D.tiers[i].decor.forEach(z=>{if(ids.has(z.id))z.off=v})})}")
sw("Object.keys(A).forEach(k=>{if(k.startsWith('d:'+dc.id+':')&&A[k]&&!A[k].del)delete A[k].hide})","Object.keys(A).forEach(k=>{if(k[0]==='d'&&ids.has(k.split(':')[1])&&A[k]&&!A[k].del)delete A[k].hide})")
sw(" (t.decor||[]).forEach(dc=>{const def=DECOR[dc.type];if(!def)return;L.push(['Decorations',"," sameItems(t.decor,rowMark).forEach(({dc,count})=>{const def=DECOR[dc.type];L.push(['Decorations',")
sw("'Decorations: '+((D.tiers[0].decor||[]).filter(d=>DECOR[d.type]).map(d=>d.count+' '+decName(d.type)).join(', ')||'none')","'Decorations: '+(itemWords(D.tiers[0].decor).join(', ')||'none')")
sw("(t.decor||[]).filter(dc=>DECOR[dc.type]).map(dc=>'; '+dc.count+' '+decName(dc.type)+","sameItems(t.decor,sumMark).map(({dc,count})=>'; '+howMany(dc,count)+' '+pieceName(dc)+")
sw("design.tiers[0].decor.filter(d=>DECOR[d.type]).map(d=>d.count+' '+decName(d.type)).join(' · ')","itemWords(design.tiers[0].decor).join(' · ')")
sw("const dec=(t.decor||[]).filter(dc=>DECOR[dc.type]).map(dc=>dc.count+' '+decName(dc.type));lines.push(","const dec=itemWords(t.decor);lines.push(")
sw("D.tiers[0].decor.filter(d=>DECOR[d.type]).map(d=>decName(d.type)).join(', ')","itemWords(D.tiers[0].decor).join(', ')")
sw("(t.decor||[]).forEach(dc=>DECOR[dc.type]&&parts.push(decName(dc.type)+(dc.nonEdible?' (non-edible)':'')))","parts.push(...itemWords(t.decor,dc=>dc.nonEdible?' (non-edible)':''))")
sw("const dec=(t.decor||[]).filter(dc=>DECOR[dc.type]).map(dc=>dc.count+' '+decName(dc.type)+(dc.nonEdible?' (NON-EDIBLE, remove before serving)':''));","const dec=itemWords(t.decor,dc=>dc.nonEdible?' (NON-EDIBLE, remove before serving)':'');")
sw("(t.decor||[]).map(x=>x.count+' '+(x.recipe?x.recipe.name+' (made by Piper)':decName(x.type)))","itemWords(t.decor,x=>x.recipe?' (made by Piper)':'')")
sw("und=(spec.understood||[]).map(x=>plain(x).slice(0,90)).slice(0,8),um=(spec.unmatched||[]).map(x=>String(x).slice(0,100)).slice(0,6),ap=(spec.approximated||[]).map(x=>plain(x).slice(0,110)).slice(0,5)","und=sameLines((spec.understood||[]).map(x=>plain(x).slice(0,90))).slice(0,20),um=sameLines((spec.unmatched||[]).map(x=>String(x).slice(0,100)),1).slice(0,60),ap=sameLines((spec.approximated||[]).map(x=>plain(x).slice(0,110))).slice(0,20)")
sw("const und=(plan.understood||[]).map(x=>String(x).slice(0,80)).slice(0,8),um=(plan.unmatched||[]).map(x=>String(x).slice(0,80)).slice(0,6);","const und=sameLines((plan.understood||[]).map(x=>String(x).slice(0,80))).slice(0,8),um=sameLines((plan.unmatched||[]).map(x=>String(x).slice(0,80)),1).slice(0,60);")
sw("const nm=u.split(':')[0].trim(),","const nm=u.split(':')[0].replace(/ × \\d+$/,'').trim(),")
sw("const ut=(spec.unmatchedTier||[])[ui];","const ut=(spec.unmatchedTier||[])[lineFrom(spec.unmatched,u)];")
sw("const um=(plan.unmatched||[]).map(x=>String(x).slice(0,80)).slice(0,6);","const um=sameLines((plan.unmatched||[]).map(x=>String(x).slice(0,80)),1).slice(0,60);")
sw("const dec=Object.entries(DECOR).filter(([k,v])=>!v.model&&!v.hidden)","const dec=Object.entries(DECOR).filter(([k,v])=>!isFig(v)&&!v.hidden)",2)
sw("decor:dec,models:mods}}","decor:dec,models:aiFigs()}}")
sw("if(photo&&spec.sculpted!==true)aiSelfCheck(photo);","if(photo)aiCheckAndLearn(photo);")
# she can read pictures up to 2576 on the long side, so the whole photo goes at 2000 and the close-up of the middle at 1600 (about a penny more a build)
sw("Math.min(1,1280/Math.max(im.naturalWidth,im.naturalHeight))","Math.min(1,2000/Math.max(im.naturalWidth,im.naturalHeight))")
sw("k=Math.min(1,1280/Math.max(cw,ch))","k=Math.min(1,1600/Math.max(cw,ch))")
sw("n++}});rm.forEach(([t,x])=>{t.decor=","n++}});n+=aiCheckMore(fx,d,round);rm.forEach(([t,x])=>{t.decor=")
sw("color:t.color,texture:TEXTURES[t.texture]||t.texture,print:t.print&&","color:t.color,shape:(SHAPES[t.shape||'round']||'')+(t.prof?', '+(PROF_NAMES[t.prof]||''):''),pattern:t.stencil?(STENCILS[t.stencil.pattern]||'')+', one shape about '+((t.stencil.size||1.6)/(STEN_ACROSS[t.stencil.pattern]||1)).toFixed(1)+' inches wide':undefined,texture:TEXTURES[t.texture]||t.texture,print:t.print&&")
sw("parts:x.recipe?x.recipe.parts:undefined","parts:x.recipe?x.recipe.parts:undefined,big:x.recipe&&x.recipe.big?true:undefined,lean:x.recipe&&x.recipe.lean||undefined,turn:x.recipe&&x.recipe.turn||undefined")
# a blanket keeps its place over the edge of the tier instead of being pushed out in front of it
sw("g.rotateY((dc.lean||0)*PI/180)});backZ(parts);const roll=","g.rotateY((dc.lean||0)*PI/180)});if(!(dc.recipe&&dc.recipe.parts.some(p=>p.fold)))backZ(parts);const roll=(dc.recipe&&dc.recipe.big?0:1)*",2)
# words on a curved wall wait for their font: a shape made before the font arrived is never reused
sw("ck=JSON.stringify([dc,aj||null,","ck=JSON.stringify([MODEL_GEN,dc,aj||null,")
# lace around both edges of a tier
sw("try{buildLace(t,{r,h,y,R_at,add})}","try{for(const ps of t.lace.pos==='ends'?['top','bottom']:[t.lace.pos])buildLace(t.lace.pos===ps?t:{...t,lace:{...t.lace,pos:ps}},{r,h,y,R_at,add})}")
sw("pos:['top','bottom','middle','full'].includes(lc.pos)","pos:['top','bottom','middle','full','ends'].includes(lc.pos)")
sw("{top:'Top',middle:'Middle',bottom:'Bottom'}","{top:'Top',middle:'Middle',bottom:'Bottom',ends:'Top and Bottom'}")
sw("{top:', Top Edge',bottom:', Bottom Edge',","{ends:', Top and Bottom Edge',top:', Top Edge',bottom:', Bottom Edge',")
# her double-check: measured borders keep their size, a second look never undoes the first, pieces stay apart
sw("let n=0;\n   commit(d=>{(Array.isArray(fx.tiers)","let n=0;const was=new Map();design.tiers.forEach(t=>(t.decor||[]).forEach(x=>was.set(x.id,x.size||100)));\n   commit(d=>{(Array.isArray(fx.tiers)")
sw("if(t[e]&&t[e]!=='none'&&SZ[f[e+'Size']]&&","if(t[e]&&t[e]!=='none'&&!t.aiBead&&!(round&&f[e+'Size']==='normal')&&SZ[f[e+'Size']]&&")
sw("rm.forEach(([t,x])=>{t.decor=t.decor.filter(y=>y!==x)})},{rebuild:true});","rm.forEach(([t,x])=>{t.decor=t.decor.filter(y=>y!==x)});d.tiers.forEach(t=>{aiApart(t,was);figStand(d,t)});const z=aiBoardSpots(d);if(z>(d.boardSize||0))d.boardSize=z},{rebuild:true});")
sw("if(x.type==='chocdirt')x.center=true;","if(x.type==='chocdirt')x.center=true;if(aiFigure(x.type)&&x.yaw==null)x.yaw=0;")
sw("try{goView(aiView(),true)}catch(e){}await new Promise(r=>setTimeout(r,400));const shot=snapThumb(960,720,.85).split(',')[1];","await new Promise(r=>setTimeout(r,400));aiLearnBase();const shot=aiShot().split(',')[1];")
sw("where:x.recipe&&x.layout==='band'?'pressed","at:x.spot||undefined,where:(x.recipe||x.spot)&&x.layout==='band'?'pressed")
sw("piperSizeCap(x);if(f.place in AI_SIDE&&x.recipe","piperSizeCap(x);if(x.spot){if([f.across,f.up,f.size].some(v=>v!=null)||Array.isArray(f.parts)){aiSpot(x,f,t);n++}}else if(f.place in AI_SIDE&&x.recipe")
sw("body:JSON.stringify({action:'check',image:b64","body:JSON.stringify({action:'check',pieces:6,...aiMissAsk(round),image:b64")
sw(".some(x=>DECOR[x.type]?.lashes))?'front':'three'",".some(x=>DECOR[x.type]?.lashes))||aiFlat()?'front':'three'")
# full screen is for looking: a tap never picks a piece (double-tap still zooms in)
sw("if(window.DCS_REVIEW||window.DCS_VIEWER)return;const rc=new T.Raycaster(),b=R.domElement","if(window.DCS_REVIEW||window.DCS_VIEWER||document.documentElement.classList.contains('nxfull'))return;const rc=new T.Raycaster(),b=R.domElement")
# after a build the cake opens on Decorations, facing you, with no width dots to brush by accident
sw("setTimeout(()=>{try{goView(aiView())}catch{}},400);m.classList.remove('on')}}","setTimeout(()=>{try{window.__nxGo&&window.__nxGo(3);goView(aiView())}catch{}},400);m.classList.remove('on')}}")
# ask Piper for up to 6 (cake-from-photo keeps 3 for the live Studio), and let her double-check see all of them
sw("{action:'build',request:SKT+req,","{action:'build',pieces:6,...(()=>{const k=window.__nxDesign,f=$('#aiPhoto')?.files?.[0];return k&&f&&k.name===f.name&&k.size===f.size?{design:k.text}:{}})(),request:SKT+req,")
sw("alternatives:alt&&alt.length?alt:undefined}})}))).slice(0,9000)","alternatives:alt&&alt.length?alt:undefined}})})))")
sw("const draft=JSON.stringify(design.tiers.map(","const draft=aiDraftFit(design.tiers.map(")
# the first-time tour waits for the welcome and the idea window (html.ni)
sw("if(document.querySelector('.modal.on,.rotcard,.tour')){setTimeout(go,1500);return}","if(document.querySelector('.modal.on,.rotcard,.tour,html.ni')){setTimeout(go,1500);return}")
sw("const maybeTour=()=>{if(!tourOff()","const maybeTour=()=>{if(document.documentElement.matches('.ni')){setTimeout(maybeTour,1500);return}if(!tourOff()")
# Dec 23: figures keep their count and their place, the count is of what is really drawn, and the owner's note is on every preview and printout (figures.js)
sw("if(D&&D.model){const k=ms.indexOf(x);x.layout='cluster';","if(isFig(D)&&(x.iv!=null||x.put!=null))figKeep(x);else if(D&&D.model){const k=ms.indexOf(x);x.layout='cluster';")
sw("aiFace(x,b.d)})})}\nasync function aiCropArt","aiFace(x,b.d)});figStand(b.d,t)})}\nasync function aiCropArt")
sw("if(ext>.02)todo.push([ti,dc.id,dc.aiIn/ext])","if(ext>.02)todo.push([ti,dc.id,dc.aiIn/ext,Math.max(x1-x0,z1-z0)])")
sw("todo.forEach(([ti,id,k])=>{const g=","todo.forEach(([ti,id,k,w])=>{const g=")
sw("if(k>1.18||k<.85)g.size=Math.max(25,Math.min(600,Math.round((g.size||100)*Math.max(.4,Math.min(5,k)))))})}","const s0=g.size||100;if(k>1.18||k<.85)g.size=Math.max(25,Math.min(600,Math.round(s0*Math.max(.4,Math.min(5,k)))));if(g.put!=null&&w){const b=figBox(g);if(b){g.fw=b[0];g.fd=b[1]}else{g.fw=+(w*g.size/s0||w).toFixed(2);delete g.fd}}});d.tiers.forEach(t=>figStand(d,t))}")
sw("n+=aiCheckMore(fx,d,round);","figPlace(fx,d);n+=aiCheckMore(fx,d,round,rm);")
sw("x.fillText('Custom Design Concept Sketch',82,by+45)","wrapText(x,DISCLAIMER,W-164).forEach((l,k)=>x.fillText(l,82,by+45+k*19))")
sw("{const by=H-96;x.fillStyle='#fbf3f5';x.beginPath();x.roundRect(60,by,W-120,58,12)","{const by=H-108;x.fillStyle='#fbf3f5';x.beginPath();x.roundRect(60,by,W-120,78,12)")
sw('<small class="rb-disc">Custom Design Concept Sketch</small>','<small class="rb-disc">${DISCLAIMER}</small>')
sw("$('#photoImg').src=R.domElement.toDataURL('image/png');openModal('#photoModal')","{const u=R.domElement.toDataURL('image/png');$('#photoImg').src=u;$('#photoSave').disabled=true;noteBar(u).then(v=>{$('#photoImg').src=v}).catch(e=>console.error('note',e)).finally(()=>{$('#photoSave').disabled=false});openModal('#photoModal')}")
sw(" pages.push(cv.toDataURL('image/jpeg',.92));const blob=jpegToPDF(pages,W,H);"," gap(20);if(y>H-170)next();wrap(DISCLAIMER,24,false,'#7a6c64');pages.push(cv.toDataURL('image/jpeg',.92));const blob=jpegToPDF(pages,W,H);")
sw(" await saveFile(((D.name||'cake')+' quote')"," y+=10;wrap(DISCLAIMER,24,false,'#7a6c64');await saveFile(((D.name||'cake')+' quote')")
# making a proof looks from the top last: the artist's own view comes back, and stays
sw("async function makeProof(){const camP=","async function makeProof(){const af=autoFit,lv=lastView,camP=")
sw("ctl.update();spin=wasSpin;showSizes=sz;$$('[data-view]')","ctl.update();autoFit=af;lastView=lv;spin=wasSpin;showSizes=sz;$$('[data-view]')")
# Dec 23: strands of pearls, sprays that cross tiers, figures with their own colors, pattern sizes, ruffle bands, lids (pieces.js)
sw(" if(Array.isArray(dc.fixedTop)){const [x,z]=dc.fixedTop;"," if(def.strand)return placeStrand(dc,ctx,TADJ);\n if(Array.isArray(dc.fixedTop)){const [x,z]=dc.fixedTop;")
sw(" const put=(a,yy,d)=>{const key='d:'+dc.id+':'+(itemN++),aj=TADJ[key];"," const put=(a,yy,d)=>{const key='d:'+dc.id+':'+(itemN++),aj=sprayAdj(dc,itemN-1,TADJ[key]);")
sw("const sh=dc.boardRing?0:seatRigid(","const sh=dc.boardRing||aj?.free?0:seatRigid(")
sw("ctx.nr,ctx.BY,ctx.BR,ctx.R0,design.character,design.cakeType,design.themeKey,ROUND_PLACED","ctx.nr,ctx.BY,ctx.BR,ctx.R0,design.character,design.cakeType,design.themeKey,DECOR[dc.type]?.strand?design.tiers.slice(0,ctx.i).map(x=>({...x,decor:0,adj:0})):0,ROUND_PLACED")
sw("return e.pieces[pi].map(([m,g])=>[c?tintMat(m,c):m,g.clone()])}return e.parts.map(([m,g],pi)=>{const pc=","if(wantsAuto(dc))return autoTint('m_'+k+'|'+pi,e.pieces[pi],c);return e.pieces[pi].map(([m,g])=>[c?tintMat(m,c):m,g.clone()])}if(wantsAuto(dc))return autoTint('m_'+k,e.parts,c);return e.parts.map(([m,g],pi)=>{const pc=",2)
sw("const out=e.parts.map(([m,g])=>[o.tint?mkMat('mxt|'","const out=!o.tint&&wantsAuto(dc)?autoTint(id,e.parts,c):e.parts.map(([m,g])=>[o.tint?mkMat('mxt|'")
sw("diamond:{rows:150,segs:400,make:(r,h,q)=>{const Nd=Math.max(8,Math.round(2*PI*r/.75));return(a,yy)=>{const ui=a/(2*PI)*Nd,vi=yy/.75;return .06*(","diamond:{rows:150,segs:400,make:(r,h,q,t)=>{const zz=.75*(t&&t.quiltSize||100)/100,Nd=Math.max(t&&t.quiltSize?4:8,Math.round(2*PI*r/zz)),dd=.06*Math.min(1.5,Math.sqrt(zz/.75));return(a,yy)=>{const ui=a/(2*PI)*Nd,vi=yy/zz;return dd*(")
sw("t.printColors,t.finish,t.texture,R,H,seed,LITE])","t.printColors,t.finish,t.texture,R,H,seed,LITE,...(t.printSize&&t.printSize!==100?[t.printSize]:[])])")
sw("  x.setTransform(W/C,0,0,-hh/H,0,hh);\n  try{drawPrint(x,t.print,C,H,","  const PZ=t.print==='bands'||t.print==='cookie'?1:Math.max(.3,Math.min(5,(t.printSize||100)/100));x.setTransform(W/C*PZ,0,0,-hh/H*PZ,0,hh);\n  try{drawPrint(x,t.print,C/PZ,H/PZ,")
sw("Math.max(8,Math.round(C/.75)),cu=C/N,cs=Array","Math.max(4,Math.round(C/.75)),cu=C/N,cs=Array")
sw("if(kind==='stripesH'){const rows=Math.max(3,Math.round(H/.6))","if(kind==='stripesH'){const rows=Math.max(1,Math.round(H/.6))")
sw("}else if(t.print&&t.print!=='none'){p.appendChild(el('<p class=\"plabel\">Pattern color</p>'));","}else if(t.print&&t.print!=='none'){if(CANVAS_PRINTS.has(t.print)&&t.print!=='cookie'){p.appendChild(el('<p class=\"plabel\">Pattern Size</p>'));p.appendChild(slider('Pattern Size',t.printSize||100,30,500,10,v=>Math.round(v)+'%',v=>setT('printSize',Math.round(v))))}p.appendChild(el('<p class=\"plabel\">Pattern color</p>'));")
sw(" if(t.texture==='rosettes'){p.appendChild(el('<p class=\"plabel\">Piping tip</p>'));"," if(t.texture==='diamond'){p.appendChild(el('<p class=\"plabel\">Diamond Size</p>'));p.appendChild(slider('Diamond Size',t.quiltSize||100,50,400,10,v=>Math.round(v)+'%',v=>setT('quiltSize',Math.round(v))))}\n if(t.texture==='rosettes'){p.appendChild(el('<p class=\"plabel\">Piping tip</p>'));")
sw("function fFrill(G,q,a,y0,Rw,ps,up){","function fFrill(G,q,a,y0,Rw,ps,up,nu=30,nv=7){")
sw("base=nrm.clone().multiplyScalar(Rw+.005).setY(y0),sp=1.15+q()*.35;\n G.push(fSheet(30,7,","base=nrm.clone().multiplyScalar(Rw+.005).setY(y0),sp=1.15+q()*.35;\n G.push(fSheet(nu,nv,")
sw(" else if(t.side==='ffrills'){const n="," else if(t.side==='ffrills'&&(t.sidePack||t.sideCurl||t.sideFrom||t.sideTo!=null))frillBand(t,{...C,y:yS},G,q);\n else if(t.side==='ffrills'){const n=")
sw("if(t.side==='fruffles'){const rows=Math.max(2,","if(t.side==='fruffles'&&(t.sideFrom||t.sideTo!=null)){const f=Math.min(.9,t.sideFrom||0),e=Math.max(f+.1,Math.min(1,t.sideTo??1)),{sideFrom,sideTo,...t2}=t;return fondantSide(t2,{...C,y:y+h*f,h:h*(e-f)})}\n if(t.side==='fruffles'){const rows=Math.max(2,")
sw("b.appendChild(slider('Size',Math.round((t.sideScale??1)*100),50,160,5,pc,sizeSet('sideScale')));","b.appendChild(slider('Size',Math.round((t.sideScale??1)*100),t.side==='ffrills'?30:50,160,5,pc,sizeSet('sideScale')));if((t.side==='ffrills'&&t.sideLay!=='cascade')||t.side==='fruffles'){label(b,'Starts At');b.appendChild(slider('Starts At',Math.round((t.sideFrom||0)*100),0,80,5,v=>v?Math.round(v)+'% up':'Bottom Edge',v=>setT('sideFrom',v/100)));label(b,'Ends At');b.appendChild(slider('Ends At',Math.round((t.sideTo??1)*100),20,100,5,v=>v<100?Math.round(v)+'% up':'Top Edge',v=>setT('sideTo',v/100)));if(t.side==='ffrills'){b.appendChild(toggle('Tight Curls',!!t.sideCurl,v=>commit(D=>{const x=D.tiers[sel];x.sideCurl=v?1:0;if(v&&!x.sideScale)x.sideScale=.45})));if(!t.sideCurl)b.appendChild(toggle('Pack Them Close',!!t.sidePack,v=>setT('sidePack',v?1:0)))}}")
sw("const servings=t=>design.cakeType==='number'?","const servings=t=>t.lid?0:design.cakeType==='number'?")
sw("(D.name?' \"'+custName(D.name)+'\"':'')+' ('+D.tiers.length+' tier'+(D.tiers.length>1?'s':'')","(D.name?' \"'+custName(D.name)+'\"':'')+' ('+tierCount(D)+' tier'+(tierCount(D)>1?'s':'')")
sw("lines.push(tierSay(i)+': '+dimT(t)","lines.push(tierSay(i)+(t.lid?' (the lid)':'')+': '+dimT(t)")
sw("x.fillText(D.tiers.length+' tier'+(D.tiers.length>1?'s':'')+' · '+hgt","x.fillText(tierCount(D)+' tier'+(tierCount(D)>1?'s':'')+' · '+hgt")
sw("slices')+'). Tiers: '+D.tiers.length+'. Height: '","slices')+'). Tiers: '+tierCount(D)+(tierCount(D)<D.tiers.length?' and a lid':'')+'. Height: '")
sw(" const dow=D.tiers.slice(0,-1).reduce((n,t)=>n+(t.d>=10?4:3),0);wrap('Cake Boards: '+D.tiers.length+' (one per tier)."," const dow=D.tiers.filter(t=>!t.lid).slice(0,-1).reduce((n,t)=>n+(t.d>=10?4:3),0);wrap('Cake Boards: '+tierCount(D)+' (one per tier).")
sw("sec('What Piper Saw',true,tiers.length+' tier'+(tiers.length>1?'s':'')","sec('What Piper Saw',true,tierCount({tiers})+' tier'+(tierCount({tiers})>1?'s':'')")
# words on a blank plaque, the strand's own sliders, and low lids keep their height
sw("b=>{if(dc.recipe&&dc.type==='piperpiece'&&!dc.saved)ppSaveRow(b,dc);","b=>{panelWords(b,dc);strandTools(b,dc,set);coinTools(b,dc,set);if(dc.recipe&&dc.type==='piperpiece'&&!dc.saved)ppSaveRow(b,dc);")
sw("slider('Height',t.h,design.themeKey==='sig_moneybag'?.75:2.5,9,.01,v=>v+'\"',v=>setT('h',v)));","slider('Height',t.h,design.themeKey==='sig_moneybag'?.75:t.lid?.5:2.5,9,.01,v=>v+'\"',v=>setT('h',v)));if(sel>0&&(t.lid||t.h<=3))p.appendChild(toggle('This Tier Is a Lid',!!t.lid,v=>setT('lid',v)));")
sw("if(Number.isFinite(+f.count)&&f.count!=null){x.count=","if(Number.isFinite(+f.count)&&f.count!=null&&!x.spray&&!x.pts){x.count=")
# names you can read on a heart (names.js)
sw("&&f.size!=null&&!x.aiFit){x.size=Math.max(25,","&&f.size!=null&&!x.aiFit&&!(aiIsWord(x)&&x.spot)){x.size=Math.max(25,")
# every part of a piece bends along the same stretch of wall, so words never sink into their plaque where a heart curves in
sw("function conformSide(g,a,yy,emb,R_at){","function conformSide(g,a,yy,emb,R_at,wide){")
sw("let xmax=0,ymin=1e9,ymax=-1e9;for(let i=0;i<p.count;i++){xmax=Math.max(xmax,Math.abs(p.getX(i)));const y=p.getY(i)","let xmax=wide||0,ymin=1e9,ymax=-1e9;for(let i=0;i<p.count;i++){xmax=Math.max(xmax,Math.abs(p.getX(i)));const y=p.getY(i)")
sw("const gs=ck?confCached(ck,parts,g=>conformSide(g,a,yy,emb,R_at)):parts.map(([m,g])=>conformSide(g,a,yy,emb,R_at));","const wd=(design.tiers[i]||{}).shape==='heart'||(design.tiers[i]||{}).shape==='petal'?partsWide(parts):0,gs=ck?confCached(ck,parts,g=>conformSide(g,a,yy,emb,R_at,wd)):parts.map(([m,g])=>conformSide(g,a,yy,emb,R_at,wd));")
sw("{const Rw=R_at(a,yy),emb=","if((design.tiers[i]||{}).shape==='heart')a=heartSide(a,dc,def,aj,parts,r);{const Rw=R_at(a,yy),emb=")
sw("if(shp)for(let k=0;k<gp.count;k++){const x=gp.getX(k),yv=gp.getY(k),z=gp.getZ(k),ang=Math.atan2(z,x),rr=","const hp=shp&&t.shape==='heart'?heartPiped(gp,-((M.rot||0)+(design.front||0))*PI/180,arc,r,Math.min(1,widest()/W),t):null;if(shp)for(let k=0;k<gp.count;k++){const x=gp.getX(k),z=gp.getZ(k),[ang,yv]=hp?hp(k):[Math.atan2(z,x),gp.getY(k)],rr=")
sw("d.tiers.forEach(t=>figStand(d,t))},{rebuild:true});return todo.length","d.tiers.forEach(t=>figStand(d,t));const bz=aiBoardSpots(d);if(bz>(d.boardSize||0))d.boardSize=bz},{rebuild:true});return todo.length")
sw("piperSizeCap(x);if(x.spot){if([f.across","piperSizeCap(x);if(f.where==='board'&&aiIsWord(x)&&x.where!=='board'){x.where='board';x.aiW={one:false,w:+x.aiIn||undefined,...(d.boardShape==='square'?{sq:1}:{})};aiWordPut(x,t);aiSquareWords(d,d.tiers);n++}if(x.spot){if([f.across")
# a black board is black: the white glow that softens a pale board turned a dark one gray
sw("clearcoat:.3,clearcoatRoughness:.2,sheen:.3,sheenColor:new T.Color(1,1,1)}))}","...(boardDark(tint)?{clearcoat:.12,clearcoatRoughness:.4,sheen:0,roughness:.6}:{clearcoat:.3,clearcoatRoughness:.2,sheen:.3,sheenColor:new T.Color(1,1,1)})}))}",2)
# metal keeps its shade on every piece, not only on tiers: one step where each material is made (Dec 23)
sw("if(!matCache.has(key))matCache.set(key,make());","if(!matCache.has(key))matCache.set(key,trueShade(make(),key));")
# the finish Piper names is the finish that is built: watercolor was turned into brush strokes whenever its color was not very pale (Dec 23)
sw("if(TEXTURES[t.texture])o.texture=t.texture;","{const k=aiTexKey(t.texture);if(k)o.texture=k}")
sw("  if(o.texture==='paintwater'&&col&&aiDark(col)){o.texture='paintbrush';o.texDepth=25}\n","")
i0=s.index("  if(o.texture==='paintwater'&&col){const cc="); s=s[:i0]+"  if(o.texture==='paintwater'&&col)aiWater(o,col,AI_HEX(t.ombreColor),AI_HEX(t.pipe));"+s[s.index("\n",i0):]
sw("if(oc&&oc!==col){o.ombre=true","if(oc&&oc!==col&&o.texture!=='paintwater'&&(t.stencil||{}).pattern!=='tropical'){o.ombre=true")
i0=s.index("t.color=c;n++;if(t.texture==='paintwater'&&aiDark(c))"); i1=s.index("const pp=AI_HEX(f.pipe)",i0); s=s[:i0]+"const c0=t.color;t.color=c;n++;if(t.texture==='paintwater')aiWater(t,c,null,null,c0)}"+s[i1:]
# a figure Piper could not place leaves its spot empty: close ones from the library are only offered, never put on by themselves (owner, Dec 23)
i0=s.index("on:!spec.libPicks.some(p=>p.on)&&"); i1=s.index(".test(low)})}else{keepU.push(u);keepT.push(ut[ui])}});",i0); s=s[:i0]+"on:false})}keepU.push(u);keepT.push(ut[ui])});"+s[i1+len(".test(low)})}else{keepU.push(u);keepT.push(ut[ui])}});"):]
sw("sec('Figures From Your 3D Library',true,cnt(),'cube');h.appendChild(el('<p class=\"hint\">Tick the ones you want and pick a model for each.</p>'));","sec('Close Matches in Your 3D Library',true,cnt(),'cube');h.appendChild(el('<p class=\"hint\">Piper left these spots empty, because none of these is the same thing. Tick one only if you want it there.</p>'));")
# one or two flowers lie on the cake: only a real pile lifts its middle, so none hangs in the air (Dec 23)
sw("top+(def.pile?(1-rr/Math.max(spread,1e-3))*S*def.pile:0)","top+(def.pile&&n>2?(1-rr/Math.max(spread,1e-3))*S*def.pile:0)")
# watercolor in Piper's own shade: its painter takes colors a step too dark, which the hand-made themes are tuned to (Dec 23)
sw("I.water?marbTex(t.color,t.wcB||'#cbbfe0',.85,I.c,rx,ry,t.wcC===null?null:(t.wcC||'#c9dbef'),OF)","I.water?marbTex(waterHex(t,t.color),waterHex(t,t.wcB||'#cbbfe0'),.85,I.c,rx,ry,t.wcC===null?null:waterHex(t,t.wcC||'#c9dbef'),OF)")
sw("IMGTEX[t.texture].water?'|'+t.wcB+","IMGTEX[t.texture].water?(t.wcTrue?'|true':'')+'|'+t.wcB+")
# tropical leaves, and stencils airbrushed in up to three soft colors (Dec 23)
sw("const STENCILS={safari:","const STENCILS={tropical:'Tropical Leaf & Palm Veins',safari:")
sw("STEN_TEX.get(key);const S=256,c=","STEN_TEX.get(key);const S=pat==='tropical'?1024:256,c=")
sw(" else if(pat==='florentine'){x.lineCap"," else if(pat==='tropical')tropicalTile(x,S);\n else if(pat==='florentine'){x.lineCap")
sw("tile=Math.max(.6,ST.size||1.6)","tile=Math.max(.6,stenSize(ST))")
sw("const col=ST.color||'#fbf7f1',tex=stencilTex(","const AIR=stenAir(ST),col=ST.color||'#fbf7f1',tex=stencilTex(")
sw("SF=ST.finish||(METALS[col]?'metallic':'matte'),SM=SF==='metallic'||SF==='mirror',key='sten|'","SF=ST.finish||((AIR||[col]).every(c=>METALS[c])?'metallic':'matte'),SM=SF==='metallic'||SF==='mirror',key='sten|'")
sw("'|'+(ST.img||'')+'|'+SF,mat=","'|'+(ST.img||'')+'|'+SF+(AIR?'|air':''),mat=")
sw("depthWrite:true});return METALS[col]?m:warm(m,1.05)});","depthWrite:true});if(AIR){m.color.set('#ffffff');m.vertexColors=true;m.userData.shade=1;if(SM)m.metalness=.55;return warm(m,1.05)}return METALS[col]?m:warm(m,1.05)});")
sw("rows=closeDiamond?105:12,pos=[]","rows=closeDiamond?105:AIR?Math.max(12,Math.ceil(H*8)):12,pos=[]")
sw("if(k==='pattern'&&['harlequin','checker'].includes(v)&&!prev.fill)","if(k==='pattern'&&v==='tropical'&&!prev.color2)Object.assign(d.tiers[sel].stencil,{color:'#b5cf4a',color2:'#e3a6cf',color3:'#3fc1c9'});if(k==='pattern'&&v!=='tropical'&&prev.pattern==='tropical')for(const q of['color2','color3','size'])delete d.tiers[sel].stencil[q];if(k==='pattern'&&['harlequin','checker'].includes(v)&&!prev.fill)")
sw("   p.appendChild(toggle('Raised, like cut fondant',","   if(ST.pattern!=='harlequin'){const PAL=['#b5cf4a','#e3a6cf','#3fc1c9','#f4d35e','#f28a3a','#9a7cc8','#d4ae5a','#fbf7f1'];p.appendChild(toggle('Airbrush More Colors',!!(ST.color2||ST.color3),v=>commit(d=>{const s=d.tiers[sel].stencil;if(v)Object.assign(s,{color2:'#e3a6cf',color3:'#3fc1c9'});else{delete s.color2;delete s.color3}})));if(ST.color2||ST.color3){for(const[k,l]of[['color2','Second Color'],['color3','Third Color']]){p.appendChild(el('<p class=\"plabel\">'+l+'</p>'));p.appendChild(swatches(PAL,ST[k]||'',v=>setS(k,v)))}p.appendChild(el('<p class=\"hint\">The colors melt into each other across the pattern, like an airbrush. The lines stay the color of your cake.</p>'))}}\n   p.appendChild(toggle('Raised, like cut fondant',")
sw("posSlider(p,'Pattern size',ST.size||1.6,","posSlider(p,'Pattern size',stenSize(ST),")
sw("reps=Math.max(2,Math.round(circ/(ST.size||1.6)));","reps=Math.max(2,Math.round(circ/stenSize(ST)));")
sw("const AI_STEN=['damask',","const AI_STEN=['tropical','damask',")
sw("...(st.pattern==='harlequin'&&AI_HEX(st.color2)?{color2:AI_HEX(st.color2)}:{}),","...(AI_HEX(st.color2)?{color2:AI_HEX(st.color2)}:{}),...(st.pattern!=='harlequin'&&AI_HEX(st.color3)?{color3:AI_HEX(st.color3)}:{}),...(st.pattern==='scales'&&AI_HEX(st.color2)?{colors:[st.color,st.color2,st.color3].map(AI_HEX).filter(Boolean),mode:'mix'}:{}),")
sw("((t.stencil.size||1.6)/(STEN_ACROSS[t.stencil.pattern]||1)).toFixed(1)+' inches wide'","(stenSize(t.stencil)/(STEN_ACROSS[t.stencil.pattern]||1)).toFixed(1)+' inches wide, in '+[t.stencil.color,t.stencil.color2,t.stencil.color3].filter(Boolean).join(' and ')")
sw("'wcB','wcC','wcSeed','tzA'","'wcB','wcC','wcTrue','wcSeed','tzA'")
sw("bt.onclick=()=>{const bb=aiWithPicks(b,spec);","bt.onclick=()=>{const bb=aiWithPicks(b,spec),left=aiTicked(spec,um);")
sw("'Built from a cake photo')+(um.length?'\\n\\nNot matched: '+um.join('; '):'')","'Built from a cake photo')+(left.length?'\\n\\nNot matched: '+left.join('; '):'')")

# Dec 23, after the owner's gold and black cake (shine.js): sparkle, bright gold, bow tails, scalloped plaques, two-color numbers, forgotten pieces, swaps in both looks
sw("m.userData.finish=f;return warm(m,f.metal?.5:1.15)})}","m.userData.finish=f;tierShine(m,t);return sugarGlints(warm(m,f.metal?.5:1.15))})}")
sw("finish:['matte','shiny','metal'].includes(p.finish)?p.finish:'matte',","finish:partFin(p.finish),")
sw("&&p.finish!=='metal'?{marble:","&&partFin(p.finish)!=='metal'?{marble:")
sw("if(p.shape==='panel')aiPanel(p,L);","if(p.shape==='panel')aiPanel(p,L);if(p.shape==='bow')aiBowPart(p,L);")
sw("const o=p.finish==='metal'?{r:.28,metal:.85,cc:.5}:p.finish==='shiny'?{r:.2,cc:.8}:{r:.6};return p.marble?[aiMarbMat(p,o),aiMarbUV(mg(g),dc)]:[dmat(p.color,o),mg(g)]","return p.marble?[aiMarbMat(p,p.finish==='shiny'?{r:.2,cc:.8}:{r:.6}),aiMarbUV(mg(g),dc)]:[partMat(p,{r:.6}),mg(g)]")
sw("const mat=st==='foil'?dmat(c,{r:.2,metal:.55,cc:1,ccr:.05,sh:.3}):st==='glitter'?glitMat(c):dm.wax(c),H=1.9","const c2=dc&&dc.color2,mat=numMat(c,st,c2),H=1.9")
sw("const parts=[[mat,mg(gl.map(o=>o.g))]],wk=[],fl=[];","const parts=c2?numBands(gl,dc,mat,numMat(c2,st,1),H):[[mat,mg(gl.map(o=>o.g))]],wk=[],fl=[];")
sw("gl.forEach(o=>{const cx=o.cx+off,tp=o.top;","if(!dc||dc.wick!==false)gl.forEach(o=>{const cx=o.cx+off,tp=o.top;")
sw("parts.push([dm.wick(),mg(wk)]);if(fl.length)","if(wk.length)parts.push([dm.wick(),mg(wk)]);if(fl.length)")
sw("    if(dc.type==='candles'||dc.type==='numcandle')b.appendChild(","    if(dc.type==='numcandle')numTwoUI(b,dc,set);if(dc.type==='piperpiece')pieceUI(b,dc);\n    if(dc.type==='candles'||dc.type==='numcandle')b.appendChild(")
sw("function aiToTheme(j,req){AI_CUSTOM=0;aiBlankBrands(j);","function aiToTheme(j,req){AI_CUSTOM=0;aiBlankBrands(j);aiOnBoard(j);aiFill(j);aiRoom(j);")
sw(".filter(x=>DECOR[x?.type]).slice(0,12).map(x=>{","@@")
sw("o.decor=(Array.isArray(t.decor)?t.decor:[])@@","o.decor=aiKept(t).map(x=>{")
sw(" return{name:String(j.name||'Photo Cake')"," aiLongMsg(j,d);return{name:String(j.name||'Photo Cake')")
sw("(Array.isArray(fx.decor)?fx.decor:[]).slice(0,12).forEach(f=>{const t=d.tiers[f&&f.tier],x=t&&(t.decor||[])[f.index];if(!x)return;if(f.remove","(Array.isArray(fx.decor)?fx.decor:[]).slice(0,60).forEach(f=>{const t=d.tiers[f&&f.tier],x=t&&(t.decor||[])[f.index];if(!x)return;if(f.remove")
sw("if(DECO_CACHE.size>160)","if(DECO_CACHE.size>Math.max(160,design.tiers.reduce((n,t)=>n+(t.decor||[]).length,40)))",2)
sw(" {const ck=(aiLast()||{}).check;"," {const L=(spec.cut||[]).map(c=>c.thing);if(L.length)list(sec('Still to Add',true,L.length+' to add yourself','plus'),L)}\n {const ck=(aiLast()||{}).check;")
sw("...(x.type==='mane'&&!","...(x.type==='numcandle'?aiNumber(x):{}),...((x.type==='dragees'||x.type==='spheres')&&aiGoldish(x.color)?{color:aiGold(x.color)}:{}),...(x.type==='mane'&&!")
sw("  return newTier(o.d,o.h,{texture:'smooth',...o});","  if(o.color&&shinyTier(o))o.color=aiBright(o.color);return newTier(o.d,o.h,{texture:'smooth',...o});")
sw("(Array.isArray(fx.tiers)?fx.tiers:[]).slice(0,8).forEach(f=>{const t=d.tiers[f&&f.tier];if(!t)return;const c=AI_HEX(f.color);","(Array.isArray(fx.tiers)?fx.tiers:[]).slice(0,8).forEach(f=>{const t=d.tiers[f&&f.tier];if(!t)return;let c=AI_HEX(f.color);if(c&&shinyTier(t))c=aiBright(c);")
sw("if(x.recipe&&Array.isArray(f.parts)){const R=aiRecipe({...x.recipe,parts:f.parts,","if(x.type==='numcandle'&&(f.color2||f.pattern||f.style||f.candle===false)){const o=aiNumber({color2:x.color2,pattern:x.two,...f});delete o.color;Object.assign(x,o);n++}if(x.recipe&&Array.isArray(f.parts)){const R=aiRecipe({...x.recipe,parts:aiSaid({parts:f.parts},x.recipe.name).parts,")
sw("color:x.color||undefined,size:x.size||100","color:x.color||undefined,words:x.type==='numcandle'||x.type==='nametop'?x.text:undefined,color2:x.color2||undefined,style:x.type==='numcandle'?x.style||undefined:undefined,size:x.size||100")
sw("aiLearnBase();const shot=","aiLearnBase();if(round)AI_MISS=aiMissing((AI_LAST||{}).spec,design,await aiDrawn())||[];if(!same())return;const shot=")
sw("textures:Object.entries(TEXTURES).map(([k,v])=>lab(k,v)).join('; ')","textures:Object.entries(TEXTURES).map(([k,v])=>lab(k,k==='paintsequin2'?'loose sequins all over':v)).join('; ')")
# a calm loading screen: Piper small, the website's colors. In the head, so she never shows big first
sw('<img src="/assets/friends/piper.svg?v=2" alt="" width="95" height="138"></div><span>Preheating','<img src="/assets/friends/piper.svg?v=2" alt="" width="27" height="40"></div><span>Preheating')
s=s.replace("</head>","<style>html body .loading{position:fixed;inset:0;z-index:60;background:#fff;gap:10px;font:400 18px 'Source Sans 3',system-ui,sans-serif}html body .loading span{color:#625c6b;animation:none}html body .loading .ldstuck button{background:#6d4bb5!important;border-radius:6px!important;font-size:17px!important}\n"+rd(HERE/'idea.css')+"</style>\n</head>",1)
# the welcome runs before the heavy 3D code, so it is up while the cake warms up
sw('<script src="assets/dcb-auth.js"></script>','<script id="nxidea">\n'+rd(HERE/'idea.js')+'</script>\n<script src="assets/dcb-auth.js"></script>')
k=s.rindex("</body>")
# the client's view (attach, review links) wears the site's glass (assets/pearl-glass.css)
s=s[:k]+"<link rel=\"stylesheet\" href=\"/assets/pearl-glass.css?v=3\">\n"+s[k:]; k+=len('<link rel="stylesheet" href="/assets/pearl-glass.css?v=3">\n')
s=s[:k]+"<style id=\"nxcss\">\n"+rd(HERE/'skin.css')+"</style>\n<script id=\"nxjs\">\n"+rd(HERE/'skin.js')+"</script>\n"+s[k:]
# a page with a typing slip in its code never opens, so it is never written (Dec 23)
import re,shutil,subprocess,tempfile
if shutil.which('node'):
    for i,m in enumerate(re.finditer(r'<script([^>]*)>(.*?)</script>',s,re.S)):
        if ' src=' in m[1] or 'json' in m[1] or 'importmap' in m[1] or not m[2].strip(): continue
        with tempfile.NamedTemporaryFile('w',suffix='.mjs' if 'module' in m[1] else '.cjs',encoding='utf8') as f:
            f.write(m[2]); f.flush(); r=subprocess.run(['node','--check',f.name],capture_output=True,text=True)
        if r.returncode: print('NOT WRITTEN: the page has a typing slip in script',i+1,'\n',next((x for x in r.stderr.splitlines() if 'Error' in x),'')); sys.exit(1)
else: print('node is missing, so the page was not checked for typing slips')
out=ROOT/'studio.html'
if '--check' in sys.argv:
    now=rd(out)
    if now==OLD: print('OLD STUDIO is at /studio on purpose (--old)'); sys.exit(0)
    print('studio.html is up to date' if now==s else 'studio.html is NOT what tools/studio-next/build.py makes: run it'); sys.exit(0 if now==s else 1)
if '--old' in sys.argv: s=OLD
out.write_text(s,encoding='utf8',newline='\n')
print('studio.html',len(s)//1024,'KB','(the OLD Studio)' if '--old' in sys.argv else '')
