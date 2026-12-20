"""Draws the pictures for Dream Cake Builder's own emails (Dec 20, owner picked Full Brand Redo).
header-1120.png: pink sprinkle band, the 3D mascot (forward), pink frosting drips into the cream card.
foot-1120.png: a thin sprinkle strip for the footer. Run: python3 tools/email/build.py"""
import cairocffi as cairo, random, math, io
from PIL import Image
W=1120; CREAM=(1,250/255,249/255); PINK=(249/255,214/255,231/255); PINK2=(244/255,190/255,216/255)
SPR=[(0xf7,0x7f,0xbd),(0xff,0xd4,0x58),(0x77,0xd8,0xcf),(0xb7,0x98,0xe6),(0xff,0xad,0x7d),(0x6f,0xb6,0xef),(0xff,0xff,0xff)]
def sprinkles(ctx,x0,y0,w,h,n,seed,avoid=None,scale=1):
    r=random.Random(seed); placed=[]
    for _ in range(n*6):
        if len(placed)>=n: break
        x=x0+r.random()*w; y=y0+r.random()*h
        if avoid and avoid(x,y): continue
        if any((x-a)**2+(y-b)**2<(34*scale)**2 for a,b in placed): continue
        placed.append((x,y)); c=r.choice(SPR); ctx.save(); ctx.translate(x,y); ctx.rotate(r.random()*math.pi)
        L=(16+r.random()*8)*scale; T=6.5*scale
        ctx.set_source_rgba(0,0,0,.06); ctx.set_line_width(T); ctx.set_line_cap(cairo.LINE_CAP_ROUND); ctx.move_to(-L/2+1.5,1.5); ctx.line_to(L/2+1.5,1.5); ctx.stroke()
        ctx.set_source_rgb(*[v/255 for v in c]); ctx.move_to(-L/2,0); ctx.line_to(L/2,0); ctx.stroke(); ctx.restore()
def drips(ctx,top,seed,col,depth=54):
    r=random.Random(seed); ctx.set_source_rgb(*col); ctx.move_to(0,0); ctx.line_to(0,top)
    x=0
    while x<W:
        w=r.uniform(70,130); d=r.uniform(depth*.35,depth); x2=min(W,x+w)
        m=(x+x2)/2; rad=min(18,(x2-x)/4)
        ctx.curve_to(x+(x2-x)*.18,top,m-rad*1.6,top+d*.15,m-rad,top+d-rad)
        ctx.arc_negative(m,top+d-rad,rad,math.pi,0) if False else ctx.arc_negative(m,top+d-rad,rad,math.pi,0)
        ctx.curve_to(m+rad*1.6,top+d*.15,x2-(x2-x)*.18,top,x2,top)
        x=x2
    ctx.line_to(W,0); ctx.close_path(); ctx.fill()
def header():
    H=430; s=cairo.ImageSurface(cairo.FORMAT_RGB24,W,H); c=cairo.Context(s)
    c.set_source_rgb(*CREAM); c.paint()
    g=cairo.LinearGradient(0,0,W,340); g.add_color_stop_rgb(0,*PINK); g.add_color_stop_rgb(.55,250/255,222/255,236/255); g.add_color_stop_rgb(1,236/255,228/255,250/255)
    c.set_source(g); c.rectangle(0,0,W,340); c.fill()
    cx,cy,R=W/2,175,150
    sprinkles(c,20,16,W-40,300,46,7,avoid=lambda x,y:(x-cx)**2+(y-cy)**2<(R+24)**2)
    # soft glow behind the mascot
    rg=cairo.RadialGradient(cx,cy,10,cx,cy,R+20); rg.add_color_stop_rgba(0,1,1,1,.9); rg.add_color_stop_rgba(1,1,1,1,0); c.set_source(rg); c.arc(cx,cy,R+20,0,2*math.pi); c.fill()
    m=Image.open('tools/mascot/mascot.webp').convert('RGBA'); m.thumbnail((300,300),Image.LANCZOS)
    b=io.BytesIO(); m.save(b,'PNG'); b.seek(0); ms=cairo.ImageSurface.create_from_png(b)
    c.set_source_surface(ms,cx-ms.get_width()/2,cy-ms.get_height()/2+4); c.paint()
    # pink frosting drips into the cream card
    c.save(); c.rectangle(0,330,W,H-330); c.clip(); c.restore()
    g2=cairo.LinearGradient(0,330,0,420); g2.add_color_stop_rgb(0,*PINK2); g2.add_color_stop_rgb(1,236/255,170/255,203/255)
    c.set_source(g2); r=random.Random(3); c.move_to(0,330); x=0
    while x<W:
        w=r.uniform(64,120); d=r.uniform(22,70); x2=min(W,x+w); m2=(x+x2)/2; rad=min(15,(x2-x)/4.2)
        c.curve_to(x+(x2-x)*.22,330,m2-rad,330+d*.25,m2-rad,330+d-rad)
        c.arc_negative(m2,330+d-rad,rad,math.pi,0)
        c.curve_to(m2+rad,330+d*.25,x2-(x2-x)*.22,330,x2,330); x=x2
    c.line_to(W,330); c.close_path(); c.fill()
    # a band of the same pink above the drips so they join the header
    c.set_source(g2); c.rectangle(0,322,W,9); c.fill()
    # little shine on each drip
    s.write_to_png('assets/email/header-1120.png')
def foot():
    H=44; s=cairo.ImageSurface(cairo.FORMAT_RGB24,W,H); c=cairo.Context(s); c.set_source_rgb(*CREAM); c.paint()
    sprinkles(c,30,8,W-60,H-16,30,11,scale=.8); s.write_to_png('assets/email/foot-1120.png')
import os; os.makedirs('assets/email',exist_ok=True); header(); foot()
for f in ['header-1120.png','foot-1120.png']:
    im=Image.open('assets/email/'+f).convert('RGB'); im.save('assets/email/'+f,optimize=False); print(f,im.size,os.path.getsize('assets/email/'+f))
