import cv2,numpy as np,subprocess,csv,io,os
from PIL import Image,ImageDraw,ImageFont
S='/home/claude/dcb/assets/social/';O='/home/claude/soc/out/';os.makedirs(O,exist_ok=True)
FD='/home/claude/f/node_modules/@expo-google-fonts/'
M8=FD+'montserrat/800ExtraBold/Montserrat_800ExtraBold.ttf';D6=FD+'dm-sans/600SemiBold/DMSans_600SemiBold.ttf'
home=Image.open('/home/claude/soc/home.png').convert('RGB');beta=Image.open('/home/claude/soc/beta.png').convert('RGB')
def rgb(im): return np.array(im).astype(int)
def ink(a,box,bg=None,thr=60):
    """text box inside a region whose background is flat or a soft gradient"""
    x0,y0,x1,y1=box;r=a[y0:y1,x0:x1]
    b=np.median(np.concatenate([r[:2].reshape(-1,3),r[-2:].reshape(-1,3),r[:,:2].reshape(-1,3),r[:,-2:].reshape(-1,3)]),0)
    d=np.abs(r-b).sum(2);m=d>thr;ys,xs=np.where(m);assert len(xs),box
    col=np.median(r[d>d.max()*.9],0)
    return (x0+xs.min(),y0+ys.min(),x0+xs.max()+1,y0+ys.max()+1),tuple(int(v) for v in col),tuple(int(v) for v in b)
def retext(im,box,new,old,font=M8,center=False,sp=0,thr=60):
    """erase the text found in box and write new at the same size, colour and baseline (size comes from the width of the old words)"""
    a=rgb(im);(x0,y0,x1,y1),col,bg=ink(a,box,thr=thr)
    # clean the background: smooth fill row by row from just outside the text, so gradients stay
    P=6;X0,Y0,X1,Y1=max(x0-P,box[0]),max(y0-P,box[1]),min(x1+P,box[2]),min(y1+P,box[3])
    z=a.copy()
    L=np.median(a[Y0:Y1,max(X0-4,0):X0+1],1);R=np.median(a[Y0:Y1,X1-1:X1+3],1)
    t=np.linspace(0,1,X1-X0)[None,:,None];z[Y0:Y1,X0:X1]=(L[:,None]*(1-t)+R[:,None]*t)
    im=Image.fromarray(z.clip(0,255).astype('uint8'));d=ImageDraw.Draw(im)
    def w(f,s): return sum(f.getlength(c) for c in s)+sp*(len(s)-1) if sp else f.getlength(s)
    s=20.0
    while True:
        f=ImageFont.truetype(font,s);bb=f.getbbox(old)
        ww=(w(f,old) if sp else bb[2]-bb[0])
        if ww>=x1-x0 or s>90:break
        s+=.25
    top=f.getbbox(old)[1]; y=y0-top
    xx=(x0+x1)/2-w(f,new)/2 if center else x0-f.getbbox(old[0])[0]
    if sp:
        for c in new: d.text((xx,y),c,font=f,fill=col);xx+=f.getlength(c)+sp
    else: d.text((xx,y),new,font=f,fill=col)
    return im
def rr(size,r):
    m=Image.new('L',(size[0]*4,size[1]*4),0);ImageDraw.Draw(m).rounded_rectangle([0,0,size[0]*4-1,size[1]*4-1],r*4,fill=255);return m.resize(size,Image.LANCZOS)
# the old site picture: find the pink pill and the nav button, at any scale
def pinkboxes(im,y0,y1):
    a=rgb(im);p=(np.abs(a-np.array([193,44,126])).sum(2)<40).astype('uint8');p[:y0]=0;p[y1:]=0
    p=cv2.morphologyEx(p,cv2.MORPH_CLOSE,np.ones((5,9),np.uint8));n,_,st,_=cv2.connectedComponentsWithStats(p)
    return [tuple(int(v) for v in s[:4]) for s in st[1:] if s[2]>60 and 14<s[3]<40]
def sitefix(im,y0=380,y1=760):
    b=pinkboxes(im,y0,y1);nav=max(b,key=lambda s:s[0]);pill=min(b,key=lambda s:s[0]);assert nav!=pill,b
    for (x,y,w,h),src,r in((nav,(963,11,1089,45),8),(pill,(100,169,406,201),6)):
        c=home.crop([v*2 for v in src]);k=h/(src[3]-src[1]);W=round((src[2]-src[0])*k);
        if src[0]==963 and W<w: W=w
        y-=1;h+=3;W+=2;c=c.resize((W,h),Image.LANCZOS)
        # cover the old one completely, then round the corners against the page behind it
        im.paste(c,(x,y),rr((W,h),max(3,round(r*k))))
    return im
def button(im,y0=1020,y1=1200):
    """the colour button low on the left"""
    a=rgb(im);x=84
    best=None
    for y in range(y0,y1):
        c=a[y,x];run=0
        while x+run<700 and np.abs(a[y,x+run]-c).sum()<24: run+=1
        # inside a button the colour differs from the page at x=50
        if np.abs(c-a[y,50]).sum()>60: best=(y if best is None else best[0],y)
    t,bt=best;c=a[(t+6),120]
    xr=120
    while xr<700 and np.abs(a[t+8,xr]-c).sum()<40: xr+=1
    return (74,t+6,xr-4,bt-5)
def screen(im,ax,ay,shot):
    """swap the picture inside a phone frame; ax,ay is a point inside it"""
    a=rgb(im);dk=lambda p:np.abs(p-np.array([28,15,24])).sum()<40
    def edge(dx,dy):
        x,y=ax,ay;n=0
        while True:
            if all(dk(a[y+dy*i,x+dx*i]) for i in range(6)): return x,y
            x+=dx;y+=dy
    L=edge(-1,0)[0]+1;R=edge(1,0)[0];T=edge(0,-1)[1]+1;B=edge(0,1)[1];W,H=R-L,B-T
    s=shot.resize((W,round(shot.height*W/shot.width)),Image.LANCZOS).crop((0,0,W,H))
    im.paste(s,(L,T),rr((W,H),41));return im
def save(im,n): im.save(O+n,quality=93,subsampling=0)
def load(n): return Image.open(S+n).convert('RGB')
def slide4(n,label='14 Days Free'):
    im=sitefix(load(n));return retext(im,button(im),label,'Join the Beta',center=True)
def story(n):
    return retext(load(n),(398,1432,1060,1494),'14 days free at','Join the beta at')
