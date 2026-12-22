import os,sys
from concurrent.futures import ProcessPoolExecutor
from PIL import Image,ImageDraw,ImageFont
Image.MAX_IMAGE_PIXELS=None
ALL='boutique classic editorial soft modern whimsy rustic minimal luxe pastel garden coastal retro parisian bubblegum cocoa berry citrus marble vintage gingham candy atelier midnight farmhouse painted patisserie whipped dollhouse teacake tilework'.split()
V='home gallery flavors guides about reviews faq servings dates order'.split()
os.makedirs('sheets',exist_ok=True);F=ImageFont.load_default(22)
def load(t,v,w):
    p=f'shots/{t}_{v}_{w}.jpg'
    return Image.open(p).convert('RGB') if os.path.exists(p) else None
def cols(im,h,n,gap=14):   # cut a tall page into columns read left to right
    parts=[im.crop((0,y,im.width,min(im.height,y+h))) for y in range(0,im.height,h)]
    out=[]
    for i in range(0,len(parts),n):
        g=parts[i:i+n];s=Image.new('RGB',(len(g)*(im.width+gap),max(p.height for p in g)),'#888')
        for j,p in enumerate(g): s.paste(p,(j*(im.width+gap),0))
        out.append(s)
    return out
def one(t):
    im=load(t,'home',390)
    if im:
        for i,s in enumerate(cols(im,1400,4)): s.save(f'sheets/{t}_phone_{i+1}.jpg',quality=82)
    im=load(t,'home',1280)
    if im:
        for i,s in enumerate(cols(im,1700,2)): s.resize((int(s.width*.72),int(s.height*.72)),Image.LANCZOS).save(f'sheets/{t}_computer_{i+1}.jpg',quality=82)
    # inner pages: top 1500 of phone, top 1500 of computer
    for w,sc,h,n in((390,.8,1500,5),(1280,.42,1700,3)):
        vs=V[1:];tiles=[]
        for v in vs:
            im=load(t,v,w)
            if not im: continue
            im=im.crop((0,0,im.width,min(h,im.height))).resize((int(w*sc),int(min(h,im.height)*sc)),Image.LANCZOS);c=Image.new('RGB',(im.width+10,int(h*sc)+30),'#888');c.paste(im,(0,30));ImageDraw.Draw(c).text((6,2),v,fill='white',font=F);tiles.append(c)
        rows=[tiles[i:i+n] for i in range(0,len(tiles),n)]
        if rows:
            s=Image.new('RGB',(n*tiles[0].width,len(rows)*tiles[0].height),'#888')
            for y,r in enumerate(rows):
                for x,c in enumerate(r): s.paste(c,(x*c.width,y*c.height))
            s.save(f"sheets/{t}_inner_{'phone' if w==390 else 'computer'}.jpg",quality=82)
def wall(a):
    v,w,sc,h,n,name=a;tl=[]
    for t in ALL:
        im=load(t,v,w)
        if not im: continue
        im=im.crop((0,0,w,min(h,im.height))).resize((int(w*sc),int(min(h,im.height)*sc)),Image.LANCZOS);c=Image.new('RGB',(im.width+8,int(h*sc)+28),'#666');c.paste(im,(0,28));ImageDraw.Draw(c).text((4,1),t,fill='white',font=F);tl.append(c)
    per=n*(1 if h>3000 else 2)
    for k in range(0,len(tl),per):
        g=tl[k:k+per];r=(len(g)+n-1)//n;s=Image.new('RGB',(n*g[0].width,r*g[0].height),'#666')
        for i,c in enumerate(g): s.paste(c,((i%n)*c.width,(i//n)*c.height))
        s.save(f'sheets/WALL_{name}_{k//per+1}.jpg',quality=82)
if __name__=='__main__':
    with ProcessPoolExecutor(4) as x:
        list(x.map(one,ALL));list(x.map(wall,[('home',390,.62,844,7,'phone_first'),('home',1280,.36,900,4,'computer_first'),('home',390,.4,6500,10,'phone_full'),('home',1280,.2,6500,7,'computer_full'),('gallery',1280,.36,1400,4,'gallery_computer'),('order',390,.55,1100,7,'order_phone'),('about',1280,.3,1000,5,'about_computer')]))
    print(len(os.listdir('sheets')))
