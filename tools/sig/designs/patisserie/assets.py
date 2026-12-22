# Writes the live art in assets/patisserie from img/. For each flavor picture (cake, cup, mac): <k>.webp has the frosting in near-white,
# <k>-m.webp is the frosting mask the site fills with the flavor's color (multiply), <k>-s.webp sprinkles, <k>-c.webp cookie crumbs.
from PIL import Image,ImageDraw,ImageFilter
import numpy as np,random,math,shutil,os
D=os.path.dirname(os.path.abspath(__file__))+'/img/';O=os.path.dirname(os.path.abspath(__file__))+'/../../../../assets/patisserie/'
def sm(f): return np.asarray(Image.fromarray((f*255).astype('uint8')).filter(ImageFilter.MedianFilter(7)).filter(ImageFilter.GaussianBlur(1)))/255.
def make(k,im,mask,ref,area):
    b=np.asarray(im).astype(float);m=mask[...,None]
    w=b.copy();w[...,:3]=np.clip(b[...,:3].mean(-1,keepdims=True)*255/ref,0,255)*m+b[...,:3]*(1-m)
    Image.fromarray(w.astype('uint8')).save(O+k+'.webp',quality=84)
    a=np.zeros(b.shape,'uint8');a[...,:3]=255;a[...,3]=(mask*255).astype('uint8');Image.fromarray(a).save(O+k+'-m.webp',quality=80)
    N=im.width
    for s,cnt in(('s',330),('c',420)):
        random.seed(4);o=Image.new('RGBA',(N*2,N*2));d=ImageDraw.Draw(o);n=0;t=0
        while n<cnt and t<9000:
            t+=1;x,y=random.uniform(0,N-1),random.uniform(0,N-1)
            if not area(x,y) or mask[int(y),int(x)]<.9: continue
            n+=1;q=N/760;X,Y=x*2,y*2
            if s=='s':
                g=random.uniform(0,math.pi);dx,dy=13*q*math.cos(g),13*q*math.sin(g);d.line((X-dx,Y-dy,X+dx,Y+dy),fill=random.choice(['#e8557f','#f6c22f','#45b3d6','#62bd6b','#f08a3c','#9a6fd0']),width=round(11*q))
            else:
                r=random.choice([3,4,5,8,11])*q;d.polygon([(X+r*math.cos(u)*random.uniform(.7,1.3),Y+r*math.sin(u)*random.uniform(.7,1.3)) for u in(0,1.2,2.4,3.7,5)],fill='#3b302e')
        v=np.asarray(o.resize((N,N),1)).astype(float);v[...,:3]*=np.clip(b[...,:3].mean(-1,keepdims=True)/ref,0,1.05);v[...,3]*=mask
        Image.fromarray(np.clip(v,0,255).astype('uint8')).save(O+f'{k}-{s}.webp',quality=82)
Z=640
c=Image.open(D+'c-base.webp').convert('RGBA').resize((Z,Z),3);fr=Image.open(D+'c-frosting.webp').convert('RGBA').resize((Z,Z),3)
ca=np.asarray(c)[...,3]/255.;cm=np.minimum(np.asarray(fr)[...,3]/255./np.maximum(ca,.01),1)*(ca>0)
def cakeA(x,y):
    x*=760/Z;y*=760/Z;u=(x-381)/274
    if ((x-381)/190)**2+((y-180)/62)**2<1: return True
    if abs(u)>.985: return False
    k=1-math.sqrt(1-u*u);return 306-105*k<y<530-95*k
make('cake',c,cm*ca,212,cakeA)
u=Image.open(D+'u-base.webp').convert('RGBA').resize((Z,Z),3);b=np.asarray(u).astype(float);ch=b[...,0]-b[...,2];yy=np.arange(Z)[:,None]/Z;xx=np.arange(Z)[None]/Z
# the swirl: everything above the sponge line (the warm crumb and the paper liner keep their own color)
P=[(0,110),(82,108),(90,152),(150,137),(170,152),(210,177),(232,194),(280,198),(350,184),(400,174),(450,192),(550,196),(590,168),(620,152),(690,152),(715,122),(800,90)]
line=np.interp(np.arange(Z),[130+a*.4875 for a,_ in P],[210+q*.4875 for _,q in P]);um=sm((b[...,3]>0)&(np.arange(Z)[:,None]<line[None])&((ch<40)|(yy<.4)))
make('cup',u,um*(b[...,3]/255),232,lambda x,y:True)
m=Image.open(D+'m-base.webp').convert('RGBA');M=Image.new('RGBA',(720,720));M.paste(m,(0,30));M=M.resize((Z,Z),3);b=np.asarray(M).astype(float);ch=b[...,0]-b[...,2]
X=[40,100,200,270,400,520,620,700,760]
up=np.interp(np.arange(Z),[a*.8 for a in X],[230+q*.8 for q in(88,118,148,165,175,165,148,122,92)]);lo=np.interp(np.arange(Z),[a*.8 for a in(40,100,200,300,400,500,600,700,760)],[230+q*.8 for q in(165,208,245,268,275,268,250,222,170)])
Y=np.arange(Z)[:,None];mm=sm((b[...,3]>0)&((Y<up[None])|(Y>lo[None])));make('mac',M,mm*(b[...,3]/255),216,lambda x,y:y<Z*.33)
for n,w,q in(('shop-phone',None,82),('shop-desk',None,82),('door',None,82),('awning',None,82),('book',1400,80),('box',1000,82)):
    i=Image.open(D+n+'.webp').convert('RGBA')
    if w and i.width>w:i=i.resize((w,round(i.height*w/i.width)),3)
    i.save(O+n+'.webp',quality=q)
shutil.copy(D+'stone.svg',O+'stone.svg')
