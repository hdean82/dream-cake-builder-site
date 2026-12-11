import os,re
B='/home/claude/dream-cake-builder-site/tools/piper/build.py'
src=open(B).read().replace("OUT=os.path.join(H,'..','..','assets')","OUT='/tmp/soc5/out'")
ns={'__file__':B}; exec(src,ns)
g=ns['g']; real=ns['bag2']; T=ns['T']; shadow=ns['shadow']; tipxy=ns['tipxy']; svg=ns['svg']
HAT='<defs><linearGradient id="ghat" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff6b78"/><stop offset=".5" stop-color="#e0243a"/><stop offset="1" stop-color="#a50f26"/></linearGradient><radialGradient id="gfur" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#dfe3f0"/></radialGradient></defs><path d="M45 23Q49 -9 73 -13Q87 -13 90 3Q80 -5 73 5Q75 14 76 23Q60 15 45 23Z" fill="url(#ghat)" stroke="#8f0d21" stroke-width="1.3" stroke-linejoin="round"/><path d="M52 14Q55 -2 68 -7" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".55"/><circle cx="90" cy="5" r="7" fill="url(#gfur)" stroke="#c4c8d8" stroke-width="1"/><path d="M41 31Q60 22 79 31Q81 26 79 21Q60 12 41 21Q39 26 41 31Z" fill="url(#gfur)" stroke="#c4c8d8" stroke-width="1.1" stroke-linejoin="round"/><path d="M46 24q4-2 8-1M58 21.600q4-.600 8 .400M70 23q3 1 5 3" stroke="#c9cddd" stroke-width="1.1" fill="none" stroke-linecap="round"/>'
def hatbag(*a,**k):
    k['tuft']=False; k['over']=k.get('over','')+HAT; return real(*a,**k)
ns['bag2']=hatbag
VB="-6 -30 176 194"
open('piper.svg','w').write(svg("16 -8 127.8 174",ns['piper'](uid='xp'),"Piper in a Santa hat"))
_rx=ns['_rx']; PR=ns['PR']; PX=ns['PX']
dot=shadow(84,155,32)+ns['bigdot'](85,152,12)+T(hatbag(-10,'mint','wink',inner=g['dots'],uid='xd',tip=g['TIP']['round']),38,51.6,.68)
rosie=shadow(84,154,42)+g['rose'](_rx,144,1.25)+T(hatbag(-13,'lav','joy',tip=g['TIP']['petal'],uid='xr'),22,26,.94)
penny=shadow(80,154,44)+g['script'](74,150,1)+T(hatbag(PR,'yellow','happy',over=g['glasses'](-PR*.6),tip=g['TIP']['write'],brows=False,uid='xy'),PX,22,.94)
for n,b in(('dot',dot),('rosie',rosie),('penny',penny)): open(n+'.svg','w').write(svg(VB,b,n))
