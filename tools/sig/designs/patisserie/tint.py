# Colors the little cake for each flavor: python3 tint.py (reads img/c-base.webp and img/c-frosting.webp)
from PIL import Image,ImageDraw,ImageFilter
import numpy as np,random,math
i=Image.open('img/c-base.webp').convert('RGBA');b=np.asarray(i).astype(float);N=i.width
k=(np.asarray(Image.open('img/c-frosting.webp').convert('RGBA'))[...,3]/255.)[...,None];k=np.minimum(k/np.maximum(b[...,3:]/255,.01),1)
def specks(kind):
    random.seed(4);o=Image.new('RGBA',(N*2,N*2));d=ImageDraw.Draw(o)
    for _ in range(430 if kind=='fun' else 520):
        x=random.uniform(112,650);u=(x-381)/274
        if random.random()<.8: y=random.uniform(190,575)+0; ok=abs(u)<.985 and 298-105*(1-math.sqrt(1-min(u*u,1)))*1+8<y<530-95*(1-math.sqrt(1-min(u*u,1)))
        else: y=random.uniform(125,235); ok=((x-381)/190)**2+((y-180)/62)**2<1
        if not ok: continue
        x*=2;y*=2;sq=max(.35,math.sqrt(1-min(u*u,1)))
        if kind=='fun':
            a=random.uniform(0,math.pi);dx,dy=14*math.cos(a)*sq,14*math.sin(a);d.line((x-dx,y-dy,x+dx,y+dy),fill=random.choice(['#e8557f','#f6c22f','#45b3d6','#62bd6b','#f08a3c','#9a6fd0']),width=11)
        else:
            r=random.choice([3,4,5,8,11]);d.polygon([(x+r*sq*math.cos(t)*random.uniform(.7,1.3),y+r*math.sin(t)*random.uniform(.7,1.3)) for t in(0,1.2,2.4,3.7,5)],fill='#3b302e')
    return np.asarray(o.resize((N,N),1)).astype(float)
for n,c in dict(van='fbeecb',str='f2899d',lem='f9df5a',red='b32c38',cho='7a4a34',fun='fdf3df',cha='fbcdbb',coo='f3ede6').items():
    c=np.array([int(c[j:j+2],16) for j in(0,2,4)],float);c=np.broadcast_to(c,(N,N,3))
    if n in('fun','coo'):
        s=specks(n);a=s[...,3:]/255;c=c*(1-a)+s[...,:3]*a
    L=(b[...,:3].mean(-1)/212)[...,None];z=b.copy();z[...,:3]=np.clip(c*L,0,255)*k+b[...,:3]*(1-k)
    Image.fromarray(z.astype('uint8')).save(f'img/c-{n}.webp',quality=90)
