"""Slimmer Piper (owner, Dec 23: "Piper is too fat"). Reshapes the rendered frames, no Blender needed:
a narrower, slightly taller bag and a much gentler squash when she lands. Her tip and frosting stay exactly as they were.
Reads assets/friends/3d/piper_{rest,pipe,idle}.webp, writes piperslim_*.webp beside them (24 px taller, for her hop)."""
from PIL import Image
import numpy as np
from concurrent.futures import ProcessPoolExecutor
D='assets/friends/3d/'; UP=24; NARROW=.80; FACE=.90; TALL=1.05; SOFT=.35
def frames(t):
    im=Image.open(f'{D}piper_{t}.webp'); out=[]
    for f in range(getattr(im,'n_frames',1)):
        im.seek(f); im.load(); out.append((np.array(im.convert('RGBA')).astype(float),im.info.get('duration',0)))
    return out,im.info.get('loop',0)
def ring(a):
    """bottom row and center of the purple ring; top row of the bag"""
    r,g,b,al=[a[...,i] for i in range(4)]
    m=(al>200)&(b>g+55)&(b>r+25)&(b>150)
    rows=np.where(m.sum(1)>30)[0]; y=int(rows.max()); x=np.where(m[y-10:y].any(0))[0].mean()
    top=int(np.where((al>128).sum(1)>3)[0].min()); return y,x,top
def warp(a,H0):
    h,w=a.shape[:2]; yr,xr,top=ring(a); H=yr-top; q=H/H0; q2=1+SOFT*(q-1); vs=TALL*q2/q; hs=(q/q2)**.8 if q<1 else 1
    # where the bag's middle line is at its top (she tilts a little)
    band=a[top:top+int(H*.18),:,3]>128; xt=np.where(band.any(0))[0].mean()
    p=a.copy(); p[...,:3]*=p[...,3:]/255
    o=np.zeros((h+UP,w,4)); Y,X=np.mgrid[0:h+UP,0:w].astype(float); Y-=UP
    sy=np.where(Y<yr,yr-(yr-Y)/vs,Y)
    t=np.clip((yr-sy)/H,0,1); ax=xr+(xt-xr)*t
    e=np.clip(t/.22,0,1); e=e*e*(3-2*e)                     # nothing at the ring, all of it at the bag
    f=np.clip((t-.70)/.15,0,1); f=f*f*(3-2*f); e=e*(1-.55*f)  # the fan narrows less
    HW=82/ (hs if hs<1 else 1)
    lo=np.zeros_like(X); hi=np.full_like(X,HW*2.2); d=np.abs(X-ax)
    def out(v):
        k=np.clip(v/HW,0,1); s=FACE+(NARROW-FACE)*k*k
        return v*(1-e+e*s*hs)
    for _ in range(26):
        mid=(lo+hi)/2; m=out(mid)<d; lo=np.where(m,mid,lo); hi=np.where(m,hi,mid)
    sx=np.where(Y<yr,ax+np.sign(X-ax)*lo,X)
    x0=np.floor(sx).astype(int); y0=np.floor(sy).astype(int); fx=(sx-x0)[...,None]; fy=(sy-y0)[...,None]
    def g(yy,xx):
        ok=(yy>=0)&(yy<h)&(xx>=0)&(xx<w); return p[np.clip(yy,0,h-1),np.clip(xx,0,w-1)]*ok[...,None]
    o=(g(y0,x0)*(1-fx)+g(y0,x0+1)*fx)*(1-fy)+(g(y0+1,x0)*(1-fx)+g(y0+1,x0+1)*fx)*fy
    o[...,:3]=np.where(o[...,3:]>0,o[...,:3]*255/np.maximum(o[...,3:],1e-6),0)
    return Image.fromarray(np.clip(o+.5,0,255).astype('uint8'))
def make(t):
    y,x,top=ring(frames('rest')[0][0][0]); H0=y-top
    fs,loop=frames(t); im=[warp(a,H0) for a,_ in fs]; k=dict(quality=84,method=3)
    if len(im)>1: k.update(save_all=True,append_images=im[1:],duration=[d for _,d in fs],loop=loop)
    im[0].save(f'{D}piperslim_{t}.webp',**k); return t,len(im),im[0].size
if __name__=='__main__':
    with ProcessPoolExecutor(3) as ex:
        for r in ex.map(make,('rest','pipe','idle')): print(*r)
