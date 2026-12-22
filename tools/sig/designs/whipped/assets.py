"""Makes the whipped cream edges and web-size photos. Usage: assets.py <folder with cream.png wide.png tall.png maker.png>"""
import sys,os
import numpy as np
from PIL import Image
S=sys.argv[1];O=os.path.join(os.path.dirname(os.path.abspath(__file__)),'img')
c=np.asarray(Image.open(S+'/cream.png').convert('RGBA')).astype(float)
a=c[...,3]/254;top=int(np.where((a>.5).sum(1)>12)[0][0])-4
c=c[top:top+420];a=np.clip(a[top:top+420],0,1)
l=c[...,:3].mean(2)/246;l=np.clip(l,0,1)
h=l.shape[0];y=np.arange(h)[:,None]/h
f=np.clip((y-.62)/.3,0,1);f=f*f*(3-2*f)            # melt into the flat page color
for n,rgb,k in(('white',(255,253,251),(.7,1.25,1.05)),('pink',(246,200,219),(.45,1.7,1.0)),('lilac',(228,190,238),(1.1,1.7,.5)),('wine',(92,14,42),(1.6,2.4,2))):
    t=[(l**e)*(1-f)+f for e in k]
    o=np.dstack([np.clip(q*v,0,255) for q,v in zip(t,rgb)]+[np.maximum(a,f)*255]).astype('uint8')
    Image.fromarray(o,'RGBA').resize((2200,round(h*2200/2880)),Image.LANCZOS).save(f'{O}/cream-{n}.webp',quality=86)
for n,w in(('wide',2048),('tall',1152),('maker',832)):
    m=Image.open(f'{S}/{n}.png').convert('RGB');m.resize((w,round(m.height*w/m.width)),Image.LANCZOS).save(f'{O}/{n}.webp',quality=84)
