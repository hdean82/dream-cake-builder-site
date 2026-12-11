# Builds the site's Piper and Friends SVGs. Run: python3 tools/piper/build.py (from the repo root).
import os,re,math
H=os.path.dirname(os.path.abspath(__file__)); g={}; exec(open(os.path.join(H,'base.py')).read(),g)
bag2,face2,tipxy,T,shadow,spark,heart,defs3d,frdefs,C=[g[k] for k in "bag2 face2 tipxy T shadow spark heart defs3d frdefs C".split()]
OUT=os.path.join(H,'..','..','assets')
def odollop(cx,b,s=1.15,cls=''):
    SD="#dba6b8"; GW='url(#gfr_white)'; L=[(b,15,5.6),(b-5.8*s,11,5),(b-11*s,7.2,4.2)]; o=f'<g class="{cls}">'
    for k,(y,rx,ry) in enumerate(L):
        o+=f'<ellipse cx="{cx}" cy="{y}" rx="{rx*s}" ry="{ry*s}" fill="{GW}" stroke="{SD}" stroke-width="1.3"/><ellipse cx="{cx-rx*s*.4}" cy="{y-ry*s*.28}" rx="{rx*s*.34}" ry="{ry*s*.24}" fill="#fff" filter="url(#soft1)"/><path d="M{cx-rx*s*.8} {y-ry*s*.1}q{rx*s*.05} {-ry*s*.45} {rx*s*.3} {-ry*s*.62}" stroke="#fff" stroke-width="1.8" fill="none" stroke-linecap="round"/>'
        if k<2: o+=f'<ellipse cx="{cx+1*s}" cy="{y-3.4*s}" rx="{(L[k+1][1]-.4)*s}" ry="{2.4*s}" fill="{SD}" opacity=".5" filter="url(#soft1)"/>'
    yt=b-12.6*s
    return o+f'<path d="M{cx-5*s} {yt}q{5*s} {-4.8*s} {5*s} {-9*s}q0 {4.2*s} {5*s} {9*s}q{-5*s} {2.4*s} {-10*s} 0z" fill="{GW}" stroke="{SD}" stroke-width="1.3" stroke-linejoin="round"/></g>'
ROT=12; tx,_=tipxy(ROT); DX=tx+22
def piper(anim=False,uid='p'):
    b=bag2(ROT,'pink','open',uid=uid,top='fan')
    if anim:
        fr=-ROT*.6; f1=face2(60,52,'open',rot=fr); f2=face2(60,52,'wink',rot=fr); assert f1 in b
        b=b.replace(f1,f'<g class="f1">{f1}</g><g class="f2">{f2}</g>')
    return f'<ellipse class="shadow" cx="84" cy="155" rx="40" ry="5.6" fill="#4b103d" opacity=".22" filter="url(#soft2)"/>'+odollop(DX,150,cls='swirl')+f'<g class="all"><g class="bag">{T(b,20,22)}</g></g>'
def svg(vb,body,label,style=''): return f'<svg viewBox="{vb}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="{label}">'+(f'<style>{style}</style>' if style else '')+defs3d()+frdefs()+body+'</svg>'
TX=DX-2  # tip x on the page
CSS=f'''.all{{animation:hop 3.2s ease-in-out infinite;transform-origin:{TX}px 134px}}.bag{{animation:squeeze 3.2s ease-in-out infinite;transform-origin:{TX}px 134px}}.swirl{{animation:grow 3.2s ease-in-out infinite;transform-origin:{DX}px 156px}}.shadow{{animation:shade 3.2s ease-in-out infinite;transform-origin:84px 155px}}.f2{{opacity:0;animation:wink 6.4s steps(1) infinite}}.f1{{animation:nowink 6.4s steps(1) infinite}}.pop{{animation:pop 3.2s ease-out infinite;transform-box:fill-box;transform-origin:center;opacity:0}}.pop2{{animation-delay:.3s}}
@keyframes hop{{0%,100%{{transform:translateY(0) rotate(0)}}28%{{transform:translateY(-2.4px) rotate(-5deg)}}52%{{transform:translateY(0) rotate(3deg)}}74%{{transform:translateY(-1px) rotate(0)}}}}
@keyframes squeeze{{0%,100%{{transform:scale(1,1)}}46%{{transform:scale(.94,1.035)}}60%{{transform:scale(1.035,.97)}}}}
@keyframes grow{{0%,100%{{transform:scale(.9)}}56%{{transform:scale(1.04)}}}}
@keyframes shade{{0%,100%{{transform:scaleX(1)}}28%{{transform:scaleX(.9)}}}}
@keyframes wink{{0%,68%{{opacity:0}}70%,84%{{opacity:1}}86%,100%{{opacity:0}}}}@keyframes nowink{{0%,68%{{opacity:1}}70%,84%{{opacity:0}}86%,100%{{opacity:1}}}}
@keyframes pop{{0%,40%{{opacity:0;transform:translateY(4px) scale(.4)}}55%{{opacity:1;transform:translateY(-2px) scale(1.1)}}80%{{opacity:1;transform:translateY(-6px) scale(1)}}100%{{opacity:0;transform:translateY(-10px) scale(.9)}}}}
@media (prefers-reduced-motion:reduce){{*{{animation:none!important}}.f2{{opacity:0}}}}'''
VB="28 14 127.8 152"   # 116:138 like the old files, so every width/height on the site still fits
hearts=f'<g class="pop">{heart(142,30,.62,"#f47fb0")}</g><g class="pop pop2">{heart(152,52,.42,"#e0348a")}</g>'
open(f'{OUT}/piper.svg','w').write(svg(VB,piper(),"Piper, a smiling pink piping bag"))
open(f'{OUT}/piper-wave.svg','w').write(svg(VB,piper(True)+hearts,"Piper, a smiling pink piping bag",CSS))
# close-up for the round help button: just her face and shoulders, so she reads at 50px
def badge():
    b=bag2(ROT,'pink','open',uid='pb',top='fan'); fr=-ROT*.6; f1=face2(60,52,'open',rot=fr); f2=face2(60,52,'wink',rot=fr)
    b=b.replace(f1,f'<g class="f1">{f1}</g><g class="f2">{f2}</g>')
    css='.all{animation:bb 2.8s ease-in-out infinite;transform-origin:82px 120px}.f2{opacity:0;animation:wink 5.6s steps(1) infinite}.f1{animation:nowink 5.6s steps(1) infinite}@keyframes bb{0%,100%{transform:translateY(1.5px) rotate(-3deg)}50%{transform:translateY(-2.5px) rotate(4deg)}}@keyframes wink{0%,68%{opacity:0}70%,84%{opacity:1}86%,100%{opacity:0}}@keyframes nowink{0%,68%{opacity:1}70%,84%{opacity:0}86%,100%{opacity:1}}@media (prefers-reduced-motion:reduce){*{animation:none!important}.f2{opacity:0}}'
    return svg("36 14 92 92",f'<g class="all">{T(b,20,22)}</g>',"Piper, a smiling pink piping bag",css)
open(f'{OUT}/piper-badge.svg','w').write(badge())
BOB='.b{animation:bob 3.4s ease-in-out infinite}@keyframes bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-2.5px)}}@media (prefers-reduced-motion:reduce){*{animation:none!important}}'
for n,lab in(("Dot","Dot, a tiny mint piping bag with a round tip"),("Rosie","Rosie, a lavender piping bag with a petal tip"),("Penny","Penny, a yellow piping bag with glasses and a writing tip")):
    open(f'{OUT}/friends/{n.lower()}.svg','w').write(svg("-6 -14 176 178",C[n],lab))
# the whole crew in one picture
crew='<ellipse cx="330" cy="157" rx="310" ry="8" fill="#4b103d" opacity=".1" filter="url(#soft2)"/>'+T(C['Dot'],-26,0)+T(piper(uid='pc'),118,0)+T(C['Rosie'],290,0)+T(C['Penny'],446,0)
open(f'{OUT}/piper-friends.svg','w').write(svg("-10 -16 640 184",crew,"Piper and her friends Dot, Rosie and Penny, four smiling piping bags"))
print({f:os.path.getsize(f'{OUT}/{f}') for f in('piper.svg','piper-wave.svg','piper-friends.svg','friends/dot.svg','friends/rosie.svg','friends/penny.svg')})
