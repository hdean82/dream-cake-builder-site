# Builds the site's Piper and Friends SVGs. Run: python3 tools/piper/build.py (from the repo root).
# Since Dec 25 the friends are the owner's picture: picture.py (run at the end of this file) writes over the drawn files.
import os,re,math
H=os.path.dirname(os.path.abspath(__file__)); g={}; exec(open(os.path.join(H,'base.py')).read(),g)
bag2,face2,tipxy,T,shadow,spark,heart,defs3d,frdefs,C=[g[k] for k in "bag2 face2 tipxy T shadow spark heart defs3d frdefs C".split()]
OUT=os.path.join(H,'..','..','assets')
def odollop(cx,b,s=1.15,cls=''):
    SD="#dba6b8"; GW='url(#gfr_white)'; L=[(b,15,5.6),(b-5.8*s,11,5),(b-11*s,7.2,4.2)]; o=f'<g class="{cls}">'
    for k,(y,rx,ry) in enumerate(L):
        o+=f'<g class="ly l{k}">'+(f'<ellipse cx="{cx+1*s}" cy="{L[k-1][0]-3.4*s}" rx="{(rx-.4)*s}" ry="{2.4*s}" fill="{SD}" opacity=".5" filter="url(#soft1)"/>' if k else '')
        o+=f'<ellipse cx="{cx}" cy="{y}" rx="{rx*s}" ry="{ry*s}" fill="{GW}" stroke="{SD}" stroke-width="1.3"/><ellipse cx="{cx-rx*s*.4}" cy="{y-ry*s*.28}" rx="{rx*s*.34}" ry="{ry*s*.24}" fill="#fff" filter="url(#soft1)"/><path d="M{cx-rx*s*.8} {y-ry*s*.1}q{rx*s*.05} {-ry*s*.45} {rx*s*.3} {-ry*s*.62}" stroke="#fff" stroke-width="1.8" fill="none" stroke-linecap="round"/></g>'
    yt=b-12.6*s
    return o+'<g class="ly pk">'+f'<path d="M{cx-5*s} {yt}q{5*s} {-4.8*s} {5*s} {-9*s}q0 {4.2*s} {5*s} {9*s}q{-5*s} {2.4*s} {-10*s} 0z" fill="{GW}" stroke="{SD}" stroke-width="1.3" stroke-linejoin="round"/></g></g>'
ROT=12; tx,_=tipxy(ROT); DX=tx+22
def piper(anim=False,uid='p'):
    b=bag2(ROT,'pink','open',uid=uid,top='fan')
    if anim:
        fr=-ROT*.6; f1=face2(60,52,'open',rot=fr); f2=face2(60,52,'wink',rot=fr); assert f1 in b
        b=b.replace(f1,f'<g class="f1">{f1}</g><g class="f2">{f2}</g>')
    return f'<ellipse class="shadow" cx="84" cy="155" rx="34" ry="5.6" fill="#4b103d" opacity=".22" filter="url(#soft2)"/>'+odollop(DX,150,cls='swirl')+f'<g class="rise"><g class="all"><g class="bag">{T(b,20,22)}</g></g></g>'
def svg(vb,body,label,style=''): return f'<svg viewBox="{vb}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="{label}">'+(f'<style>{style}</style>' if style else '')+defs3d()+frdefs()+body+'</svg>'
TX=DX-2  # tip x on the page
CSS=f'''.all{{animation:hop 3.2s ease-in-out infinite;transform-origin:{TX}px 134px}}.bag{{animation:squeeze 3.2s ease-in-out infinite;transform-origin:{TX}px 134px}}.rise{{animation:rise 9s ease-in-out infinite}}.ly{{transform-box:fill-box;transform-origin:50% 100%}}.l0{{animation:l0 9s ease-out infinite}}.l1{{animation:l1 9s ease-out infinite}}.l2{{animation:l2 9s ease-out infinite}}.pk{{animation:pk 9s ease-out infinite}}.shadow{{animation:shade 3.2s ease-in-out infinite;transform-origin:84px 155px}}.f2{{opacity:0;animation:wink 9s steps(1) infinite}}.f1{{animation:nowink 9s steps(1) infinite}}.pop{{animation:pop 9s ease-out infinite;transform-box:fill-box;transform-origin:center;opacity:0}}.pop2{{animation-delay:.4s}}
@keyframes hop{{0%,100%{{transform:translateY(0) rotate(0)}}28%{{transform:translateY(-2.4px) rotate(-5deg)}}52%{{transform:translateY(0) rotate(3deg)}}74%{{transform:translateY(-1px) rotate(0)}}}}
@keyframes squeeze{{0%,100%{{transform:scale(1,1)}}46%{{transform:scale(.94,1.035)}}60%{{transform:scale(1.035,.97)}}}}
@keyframes rise{{0%,5%{{transform:translate(0,10px)}}9%{{transform:translate(-3px,9px)}}13%{{transform:translate(3px,7.4px)}}17%{{transform:translate(-2.6px,5.8px)}}21%{{transform:translate(2.6px,4.2px)}}25%{{transform:translate(-2px,2.6px)}}29%{{transform:translate(2px,1.2px)}}34%,92%{{transform:translate(0,0)}}97%,100%{{transform:translate(0,10px)}}}}
@keyframes l0{{0%,6%{{opacity:0;transform:scale(.2)}}13%,93%{{opacity:1;transform:scale(1)}}97%,100%{{opacity:0;transform:scale(1)}}}}@keyframes l1{{0%,14%{{opacity:0;transform:scale(.2)}}21%,93%{{opacity:1;transform:scale(1)}}97%,100%{{opacity:0;transform:scale(1)}}}}@keyframes l2{{0%,22%{{opacity:0;transform:scale(.2)}}29%,93%{{opacity:1;transform:scale(1)}}97%,100%{{opacity:0;transform:scale(1)}}}}@keyframes pk{{0%,30%{{opacity:0;transform:scale(.2)}}35%,93%{{opacity:1;transform:scale(1)}}97%,100%{{opacity:0;transform:scale(1)}}}}
@keyframes shade{{0%,100%{{transform:scaleX(1)}}28%{{transform:scaleX(.9)}}}}
@keyframes wink{{0%,40%{{opacity:0}}41%,52%{{opacity:1}}53%,70%{{opacity:0}}71%,78%{{opacity:1}}79%,100%{{opacity:0}}}}@keyframes nowink{{0%,40%{{opacity:1}}41%,52%{{opacity:0}}53%,70%{{opacity:1}}71%,78%{{opacity:0}}79%,100%{{opacity:1}}}}
@keyframes pop{{0%,36%{{opacity:0;transform:translateY(4px) scale(.4)}}41%{{opacity:1;transform:translateY(-2px) scale(1.1)}}52%{{opacity:1;transform:translateY(-6px) scale(1)}}60%,100%{{opacity:0;transform:translateY(-10px) scale(.9)}}}}
@media (prefers-reduced-motion:reduce){{*{{animation:none!important}}.f2{{opacity:0}}}}'''
VB="18 14 127.8 152"   # 116:138 like the old files, so every width/height on the site still fits
hearts=f'<g class="pop">{heart(128,30,.62,"#f47fb0")}</g><g class="pop pop2">{heart(138,50,.42,"#e0348a")}</g>'
open(f'{OUT}/piper.svg','w').write(svg(VB,piper(),"Piper, a smiling pink piping bag"))
open(f'{OUT}/piper-wave.svg','w').write(svg(VB,piper(True)+hearts,"Piper, a smiling pink piping bag",CSS))
# close-up for the round help button: just her face and shoulders, so she reads at 50px
def badge():
    b=bag2(ROT,'pink','open',uid='pb',top='fan'); fr=-ROT*.6; f1=face2(60,52,'open',rot=fr); f2=face2(60,52,'wink',rot=fr)
    b=b.replace(f1,f'<g class="f1">{f1}</g><g class="f2">{f2}</g>')
    css='.all{animation:bb 2.8s ease-in-out infinite;transform-origin:82px 120px}.f2{opacity:0;animation:wink 5.6s steps(1) infinite}.f1{animation:nowink 5.6s steps(1) infinite}@keyframes bb{0%,100%{transform:translateY(1.5px) rotate(-3deg)}50%{transform:translateY(-2.5px) rotate(4deg)}}@keyframes wink{0%,68%{opacity:0}70%,84%{opacity:1}86%,100%{opacity:0}}@keyframes nowink{0%,68%{opacity:1}70%,84%{opacity:0}86%,100%{opacity:1}}@media (prefers-reduced-motion:reduce){*{animation:none!important}.f2{opacity:0}}'
    return svg("36 14 92 92",f'<g class="all">{T(b,20,22)}</g>',"Piper, a smiling pink piping bag",css)
open(f'{OUT}/piper-badge.svg','w').write(badge())
# Dot pipes ONE big glossy pink dot and stays on it, like Piper on her dollop (owner's pick, Dec 11)
def bigdot(cx,b,r,c="#ff9dc0"):
    mix=g['_mix']; st=mix(c,"#4b103d",.32)
    d=f'M{cx-r} {b-r*.42}C{cx-r} {b-r*1.25} {cx-r*.35} {b-r*1.5} {cx-r*.06} {b-r*1.62}Q{cx+r*.08} {b-r*1.86} {cx+r*.02} {b-r*1.6}C{cx+r*.4} {b-r*1.5} {cx+r} {b-r*1.25} {cx+r} {b-r*.42}C{cx+r} {b+r*.12} {cx-r} {b+r*.12} {cx-r} {b-r*.42}Z'
    return f'<defs><radialGradient id="gbigdot" cx=".34" cy=".26" r=".9"><stop offset="0" stop-color="{mix(c,"#ffffff",.85)}"/><stop offset=".4" stop-color="{mix(c,"#ffffff",.3)}"/><stop offset=".8" stop-color="{c}"/><stop offset="1" stop-color="{mix(c,"#4b103d",.25)}"/></radialGradient></defs><ellipse cx="{cx+1.5}" cy="{b}" rx="{r*1.15}" ry="{r*.28}" fill="#4b103d" opacity=".24" filter="url(#soft1)"/><path d="{d}" fill="url(#gbigdot)" stroke="{st}" stroke-width="1.2" stroke-linejoin="round"/><ellipse cx="{cx-r*.38}" cy="{b-r*1.1}" rx="{r*.3}" ry="{r*.2}" fill="#fff" opacity=".95" transform="rotate(-28 {cx-r*.38} {b-r*1.1})"/><circle cx="{cx-r*.62}" cy="{b-r*.7}" r="{r*.07}" fill="#fff"/>'
C['Dot']=shadow(84,155,32)+bigdot(85,152,12)+T(bag2(-10,'mint','wink',inner=g['dots'],uid='dot',tip=g['TIP']['round']),38,51.6,.68)
# Rosie leans the other way from Piper (owner, Dec 11: the two must not lean the same way)
_rx=tipxy(-13)[0]*.94+22
C['Rosie']=g['sprinkles']([(136,158,-20),(40,160,40)],.8)+shadow(84,154,42)+g['rose'](_rx,144,1.25)+spark(150,44,.8,"#f9a8c9")+T(bag2(-13,'lav','joy',tip=g['TIP']['petal'],uid='ro'),22,26,.94)
BOB='.b{animation:bob 3.4s ease-in-out infinite}@keyframes bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-2.5px)}}@media (prefers-reduced-motion:reduce){*{animation:none!important}}'
# the whole crew in one picture, each one piping (owner, Dec 11: animated like Piper on the home page)
def friend(sh,item,bag,tip,delay,write=False):
    it=item if write else f'<g class="fi" style="animation-delay:{delay}s">{item}</g>'
    return sh+it+f'<g class="{"fs" if write else "fr"}" style="animation-delay:{delay}s"><g class="fh" style="transform-origin:{tip[0]:.1f}px {tip[1]:.1f}px;animation-delay:{delay}s">{bag}</g></g>'
PR=20; _pt=tipxy(PR); PX=78.4-_pt[0]*.94  # Penny leans right (owner, Dec 11: not the same way as Rosie); her tip stays at the start of the line
# Penny's lettering is drawn along its own line (a mask that uncovers it), she slides along as she writes, then the heart pops
def pennyline(x=74,y=150,s=1):
    full=g['script'](x,y,s); k=full.rindex('<path d="M%s '%(x+52*s)); rope,hrt=full[:k],full[k:]
    d=f'M{x} {y}c{8*s} {-18*s} {14*s} {-18*s} {10*s} {-2*s}c{-3*s} {10*s} {8*s} {4*s} {12*s} {-6*s}c{4*s} {-10*s} {10*s} {-6*s} {6*s} {4*s}c{-2*s} {6*s} {8*s} {4*s} {14*s} {-4*s}'
    return f'<defs><mask id="pmask" maskUnits="userSpaceOnUse" x="{x-14}" y="{y-34}" width="90" height="50"><path class="pw" d="{d}" pathLength="100" fill="none" stroke="#fff" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/></mask></defs><g class="fo"><g mask="url(#pmask)">{rope}</g><g class="ph">{hrt}</g></g>'
FR=dict(
 Dot=(shadow(84,155,32),bigdot(85,152,12),T(bag2(-10,'mint','wink',inner=g['dots'],uid='dotc',tip=g['TIP']['round']),38,51.6,.68),(85,139),-6),
 Rosie=(g['sprinkles']([(136,158,-20),(40,160,40)],.8)+shadow(84,154,42)+spark(150,44,.8,"#f9a8c9"),g['rose'](_rx,144,1.25),T(bag2(-13,'lav','joy',tip=g['TIP']['petal'],uid='roc'),22,26,.94),(_rx,tipxy(-13)[1]*.94+26),-3),
 Penny=(g['sprinkles']([(30,158,30),(44,150,-40)],.8)+shadow(80,154,44),pennyline(),T(bag2(PR,'yellow','happy',over=g['glasses'](-PR*.6),tip=g['TIP']['write'],brows=False,uid='pec'),PX,22,.94),(_pt[0]*.94+PX,_pt[1]*.94+22),-1.5))
C['Penny']=FR['Penny'][0]+g['script'](74,150,1)+T(bag2(PR,'yellow','happy',over=g['glasses'](-PR*.6),tip=g['TIP']['write'],brows=False,uid='pe'),PX,22,.94)
FCSS=""".fr{animation:frise 9s ease-in-out infinite}.fh{animation:fhop 3.2s ease-in-out infinite}.fi{transform-box:fill-box;transform-origin:50% 100%;animation:fgrow 9s ease-out infinite}.fs{animation:fslide 9s ease-in-out infinite}.pw{stroke-dasharray:100;animation:pwrite 9s linear infinite;animation-delay:-1.5s}.fo{animation:pfade 9s linear infinite;animation-delay:-1.5s}.ph{transform-box:fill-box;transform-origin:center;animation:pheart 9s ease-out infinite;animation-delay:-1.5s}
@keyframes frise{0%,5%{transform:translate(0,8px)}10%{transform:translate(-2.5px,7px)}16%{transform:translate(2.5px,5.4px)}22%{transform:translate(-2px,3.6px)}28%{transform:translate(2px,1.8px)}34%,92%{transform:translate(0,0)}97%,100%{transform:translate(0,8px)}}
@keyframes fgrow{0%,6%{opacity:0;transform:scale(.15)}34%,93%{opacity:1;transform:scale(1)}97%,100%{opacity:0;transform:scale(1)}}
@keyframes fwrite{0%,6%{opacity:0;transform:scaleX(.05)}9%{opacity:1}34%,93%{opacity:1;transform:scaleX(1)}97%,100%{opacity:0;transform:scaleX(1)}}
@keyframes fslide{0%,6%{transform:translate(0,1px)}13%{transform:translate(9px,-2px)}20%{transform:translate(19px,1px)}27%{transform:translate(29px,-2px)}34%,93%{transform:translate(38px,0)}98%,100%{transform:translate(0,1px)}}
@keyframes pwrite{0%,6%{stroke-dashoffset:100}34%,100%{stroke-dashoffset:0}}@keyframes pfade{0%,93%{opacity:1}97%,100%{opacity:0}}
@keyframes pheart{0%,34%{opacity:0;transform:scale(.2)}39%{opacity:1;transform:scale(1.4)}44%,100%{opacity:1;transform:scale(1)}}
@keyframes fhop{0%,100%{transform:rotate(0)}30%{transform:rotate(-4deg)}60%{transform:rotate(3deg)}}"""
_RM='@media (prefers-reduced-motion:reduce){*{animation:none!important}.f2{opacity:0}}'
crew='<ellipse cx="330" cy="157" rx="310" ry="8" fill="#4b103d" opacity=".1" filter="url(#soft2)"/>'+T(friend(*FR['Dot']),-26,0)+T(piper(True,uid='pc')+hearts,118,0)+T(friend(*FR['Rosie']),290,0)+T(friend(*FR['Penny'],write=True),446,0)
open(f'{OUT}/piper-friends.svg','w').write(svg("-10 -16 664 184",crew,"Piper and her friends Dot, Rosie and Penny, four smiling piping bags",CSS.replace(_RM,'')+FCSS+_RM))
# Each friend pipes HER OWN bag color (owner, Dec 21) in the drawn look (owner, Dec 23: "go back to the old piping bags", not the 3D ones).
import colorsys
def tint(s,hue,light=1.0,sat=1.0):
    """turns the pinks of a piece of frosting into another color; whites stay white"""
    def one(m):
        h=m[1]; r,gg,b=(int(h[k:k+2],16)/255 for k in(0,2,4)); H,L,S=colorsys.rgb_to_hls(r,gg,b)
        if S<.08 or L>.985: return m[0]
        L=min(1,L*light); return '#'+''.join('%02x'%round(v*255) for v in colorsys.hls_to_rgb(hue/360,L,min(1,S*sat)))
    return re.sub(r'#([0-9a-fA-F]{6})',one,s)
def own(item,hue,light,sat,tag):
    """an item with its own copies of the gradients it uses, all in the friend's color"""
    d=''
    for k in sorted(set(re.findall(r'url\(#(g\w+)\)',item))):
        m=re.search(r'<(linear|radial)Gradient id="%s".*?</\1Gradient>'%k,defs3d()+frdefs(),re.S)
        if m: d+=tint(m[0],hue,light,sat).replace('id="%s"'%k,'id="%s%s"'%(k,tag)); item=item.replace('url(#%s)'%k,'url(#%s%s)'%(k,tag))
    return '<defs>'+d+'</defs>'+tint(item,hue,light,sat)
MY=dict(Dot=lambda:bigdot(85,152,12,"#7fdcbf"),Rosie=lambda:own(FR['Rosie'][1],262,1.06,.75,'L'),Penny=lambda:own(pennyline(),44,1.02,1.0,'Y'))
VBS=dict(Piper="33 14 100 146",Dot="44 45 78 115",Rosie="28 14 98 148",Penny="56 14 122 148")
for n,lab in(("Dot","Dot, a tiny mint piping bag with a round tip"),("Rosie","Rosie, a lavender piping bag with a petal tip"),("Penny","Penny, a yellow piping bag with glasses and a writing tip")):
    # <name>.svg pipes on her own (still for people who turn motion off); <name>-still.svg never moves
    sh={'Dot':shadow(84,155,30),'Rosie':shadow(84,154,33),'Penny':shadow(95,154,31)}[n]; f=(sh,MY[n]())+FR[n][2:]
    open(f'{OUT}/friends/{n.lower()}-still.svg','w').write(svg(VBS[n],f[0]+f[1]+f[2],lab))
    open(f'{OUT}/friends/{n.lower()}.svg','w').write(svg(VBS[n],friend(*f,write=(n=="Penny")),lab,FCSS+_RM))
open(f'{OUT}/friends/piper.svg','w').write(svg(VBS['Piper'],piper(True),"Piper, a smiling pink piping bag",CSS))
open(f'{OUT}/friends/piper-still.svg','w').write(svg(VBS['Piper'],piper(),"Piper, a smiling pink piping bag"))
print({f:os.path.getsize(f'{OUT}/{f}') for f in('piper.svg','piper-wave.svg','piper-friends.svg','friends/dot.svg','friends/rosie.svg','friends/penny.svg')})
exec(open(os.path.join(H,'picture.py')).read())
