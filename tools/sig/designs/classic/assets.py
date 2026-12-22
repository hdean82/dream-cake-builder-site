# Makes the plain cakes and the floor strip from the two source pictures (pass their folder).
import sys,os
from PIL import Image,ImageDraw,ImageFilter
G=sys.argv[1]+'/';O=os.path.dirname(os.path.abspath(__file__))+'/img/';K=52
src=Image.open(G+'tier-cut.png').convert('RGBA')
def tier(d):
    s=d*K/877;a=src.resize((round(877*s),round(479*s)),Image.LANCZOS);t=round(150*s);b=round(330*s);H=round(4.1*K)
    side=(b-t)+H-round(362*s);m=a.crop((0,t,a.width,b)).resize((a.width,max(4,side)),Image.LANCZOS);o=Image.new('RGBA',(a.width,t+m.height+a.height-b))
    o.paste(a.crop((0,0,a.width,t)),(0,0));o.paste(m,(0,t));o.paste(a.crop((0,b,a.width,a.height)),(0,t+m.height));return o,round(48*s),round(69*s)
def cake(L):
    T=[tier(d) for d in L];W=max(L)*K+60;H=round(len(L)*4.1*K)+T[0][1]+T[-1][2]+26;c=Image.new('RGBA',(W,H));y=H-26-T[-1][2];P=[]
    for (im,t,b) in reversed(T): P.append((im,t,b,y));y-=round(4.1*K)
    for n,(im,t,b,y) in enumerate(P):
        sh=Image.new('RGBA',(W,H));w=im.width;ImageDraw.Draw(sh).ellipse(((W-w)//2-(8 if n==0 else 4),y-b,(W+w)//2+(16 if n==0 else 9),y+b+(8 if n==0 else 5)),fill=(60,48,44,120 if n==0 else 105))
        sh=sh.filter(ImageFilter.GaussianBlur(9 if n==0 else 6))
        if n: # the shadow falls only on the cake below
            sh.putalpha(Image.composite(sh.getchannel('A'),Image.new('L',(W,H)),c.getchannel('A')))
        c=Image.alpha_composite(c,sh);l=Image.new('RGBA',(W,H));l.paste(im,((W-w)//2,y+b-im.height));c=Image.alpha_composite(c,l)
    return c
for L in ([6],[8],[4,6],[6,8],[4,6,8]): c=cake(L);c.save(O+'c'+'-'.join(map(str,L))+'.webp',quality=88);print(L,c.size)
f=Image.open(G+'floor2.png').convert('RGB');y=next(y for y in range(100,600) if f.getpixel((640,y))[2]>120);print('skirting',y,f.size);f.crop((0,y+1,1280,720)).save(O+'step.webp',quality=90)
# The website stacks its own cakes, so it gets one picture per tier size (assets/classic/t4.webp to t16.webp).
W=O+'../../../../../assets/classic/'
for d in range(4,17):
    im,t,b=tier(d);im=im.resize((round(im.width*.7),round(im.height*.7)),Image.LANCZOS);im.save(W+f't{d}.webp',quality=86)
