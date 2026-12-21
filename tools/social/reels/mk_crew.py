# Meet the Crew Reel (Dec 20). Needs ../aud/{piper,dot,penny,rosie,end}.mp3 (ElevenLabs), site screenshots {piper,dot,penny,rosie}.png and @fontsource fonts in the folder it runs from.
import sys,math,random,subprocess,wave
import numpy as np, cv2
from PIL import Image,ImageDraw,ImageFont,ImageFilter
import os
R=os.path.abspath(os.path.join(os.path.dirname(__file__),'../../..'))+'/'
W,H,FPS=1080,1920,30
F=lambda n,w,s:ImageFont.truetype(f'node_modules/@fontsource/{n}/files/{n}-latin-{w}-normal.woff',s)
INK=(75,16,61); ROSE=(194,44,125)
def load(p):
    r=subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','1','-ar','44100','-f','f32le','-'],capture_output=True,check=True).stdout
    a=np.frombuffer(r,np.float32).copy(); return a*(.11/max(1e-6,np.sqrt(np.mean(a[np.abs(a)>.02]**2))))
def frames(k,h):
    im=Image.open(R+f'assets/friends/3d/{k}_idle.webp'); out=[]
    for i in range(im.n_frames):
        im.seek(i); f=im.convert('RGBA'); out.append(f.resize((round(f.width*h/f.height),h),Image.LANCZOS))
    return out
def bg(c1,c2,seed):
    a=np.linspace(0,1,H)[:,None,None]; g=(np.array(c1)*(1-a)+np.array(c2)*a).repeat(W,1).astype(np.uint8)
    im=Image.fromarray(g).convert('RGBA'); rnd=random.Random(seed)
    for _ in range(90):
        s=Image.new('RGBA',(44,16),(0,0,0,0)); ImageDraw.Draw(s).rounded_rectangle((0,0,43,15),7,fill=rnd.choice([(240,110,170,150),(255,205,90,150),(130,205,215,150),(175,145,230,150),(255,255,255,200)]))
        s=s.rotate(rnd.randrange(180),expand=True,resample=Image.BICUBIC); im.alpha_composite(s,(rnd.randrange(W-60),rnd.randrange(H-60)))
    return im
def shadow(im,box,r=30):
    s=Image.new('RGBA',im.size,(0,0,0,0)); ImageDraw.Draw(s).rounded_rectangle((box[0],box[1]+24,box[2],box[3]+24),r,fill=(75,16,61,90))
    im.alpha_composite(s.filter(ImageFilter.GaussianBlur(28)))
def text(im,y,t,f,fill=INK,cx=W//2): ImageDraw.Draw(im).text((cx,y),t,font=f,fill=fill,anchor='mm')
def card(shot,crop,cw,maxh):
    s=Image.open(shot).convert('RGB').crop((0,crop[0],860,crop[1])); k=cw/860; s=s.resize((cw,round(s.height*k)),Image.LANCZOS)
    if s.height>maxh: s=s.crop((0,0,cw,maxh))
    c=Image.new('RGBA',(cw,s.height+62),(255,250,246,255)); d=ImageDraw.Draw(c)
    for i,col in enumerate([(240,110,140),(250,200,90),(120,200,150)]): d.ellipse((24+i*30,22,42+i*30,40),fill=col)
    d.text((cw//2+30,31),'dreamcakebuilder.com',font=F('dm-sans',700,27),fill=INK,anchor='mm')
    c.paste(s,(0,62)); m=Image.new('L',c.size,0); ImageDraw.Draw(m).rounded_rectangle((0,0,cw-1,c.height-1),30,fill=255); c.putalpha(m); return c
def capimg(words):
    f=F('montserrat',800,52); lines=[[]]
    for w in words:
        if f.getlength(' '.join(lines[-1]+[w]))>860 and lines[-1]: lines.append([])
        lines[-1].append(w)
    wd=max(f.getlength(' '.join(l)) for l in lines)+80; h=len(lines)*68+40
    c=Image.new('RGBA',(int(wd),h),(0,0,0,0)); d=ImageDraw.Draw(c); d.rounded_rectangle((0,0,c.width-1,h-1),28,fill=INK+(242,))
    for i,l in enumerate(lines): d.text((c.width//2,54+i*68),' '.join(l),font=f,fill=(255,255,255),anchor='mm')
    return c
back=lambda p:1+2.9*(p-1)**3+1.9*(p-1)**2
C=lambda x:max(0,min(1,x))
def pop(fr,im,cx,cy,t,d=.35):
    if t<=0: return
    p=C(t/d); s=max(.02,back(p)); i=im if p>=1 else im.resize((max(1,int(im.width*s)),max(1,int(im.height*s))),Image.BILINEAR)
    put(fr,i,cx-i.width//2,cy-i.height//2)
def put(fr,i,x,y):
    x,y=int(x),int(y); x0,y0=max(0,-x),max(0,-y); x1,y1=min(i.width,W-x),min(i.height,H-y)
    if x1>x0 and y1>y0: fr.alpha_composite(i,(x+0,y+0) if (x0==0 and y0==0) else (x+x0,y+y0),(x0,y0,x1,y1))
# captions: (text, start, end) in clip seconds
P=dict(
 piper=[("Hi, I'm Piper!",0,1.75),("Show me a cake photo",1.75,3.0),("and I'll give you a 3D head start.",3.0,5.5),("Five tiers?",5.5,6.8),("*giggles*",6.8,7.65),("Let me stretch first!",7.65,9.3)],
 dot=[("I'm Dot!",0,1.0),("I check your quote before you send it.",1.0,3.3),("No pickup time?",3.3,4.65),("*giggles* Oh, I saw that.",4.65,7.4)],
 penny=[("I'm Penny!",0,1.25),("I help write your customer emails.",1.25,3.4),("Even the awkward",3.4,4.5),("“you still owe me” one.",4.5,6.6)],
 rosie=[("I'm Rosie!",0,1.35),("I've got decorating ideas.",1.35,3.45),("And no, we don't talk about",3.45,5.3),("the leaning tier.",5.3,6.7)])
mascot=Image.open(R+'tools/mascot/mascot.webp').convert('RGBA'); mascot=mascot.crop(mascot.getbbox())
msc=lambda h:mascot.resize((round(mascot.width*h/mascot.height),h),Image.LANCZOS)
SC=[]  # (start,dur,drawfn)
voices=[]; pops=[]
def add(dur,fn): 
    t0=SC[-1][0]+SC[-1][1] if SC else 0; SC.append((t0,dur,fn)); return t0
# intro
def intro():
    b=bg((255,228,240),(249,190,218),1)
    text(b,230,'Meet the Crew',F('fraunces',900,122)); text(b,345,'Behind Your Cakes',F('fraunces',700,76),ROSE)
    text(b,450,'Your AI Helpers at Dream Cake Builder',F('dm-sans',700,40))
    m=msc(640); fs=[frames(k,360) for k in ('piper','dot','penny','rosie')]
    def fn(fr,t):
        fr.paste(b); pop(fr,m,540,900,t+.3)
        for i,(x) in enumerate((150,400,665,930)): pop(fr,fs[i][int(t*14+i*5)%20],x,1450,t-.5-i*.22)
    return fn
add(2.6,intro()); pops+=[.5,.72,.94,1.16]
def friend(key,name,role,c1,c2,shot,crop,h,right,seed):
    a=load(f'../aud/{key}.mp3'); dur=len(a)/44100+.55
    b=bg(c1,c2,seed)
    text(b,185,name,F('fraunces',900,150)); text(b,305,role,F('dm-sans',700,46),ROSE)
    c=card(shot,crop,700,1010); x=60 if right else W-60-c.width; y=380
    shadow(b,(x,y,x+c.width,y+c.height))
    fs=frames(key,h); caps=[(capimg(s.split()),u,v) for s,u,v in P[key]]
    def fn(fr,t):
        fr.paste(b); e=1-(1-C(t/.45))**3
        put(fr,c,x+(1-e)*(-500 if right else 500),y)
        f=fs[int(t*14)%20]; cx=(W-20-f.width//2) if right else 20+f.width//2
        pop(fr,f,cx,y+c.height-f.height//2+70,t-.15)
        for im,u,v in caps:
            if u+.15<=t<v+.15 or (t>=v+.15 and (im is caps[-1][0])): pop(fr,im,540,1590,t-u-.15+.02,.2)
    t0=add(dur,fn); voices.append((t0+.15,a)); pops.append(t0+.02)
friend('piper','Piper','Your AI Helper · 3D Cake From a Photo',(255,232,243),(247,178,213),'piper.png',(0,1180),500,True,2)
friend('dot','Dot','Checks Your Quote Before You Send',(226,249,240),(165,226,205),'dot.png',(30,1270),480,False,3)
friend('penny','Penny','Helps Write Your Customer Emails',(255,247,214),(255,222,140),'penny.png',(20,1440),430,True,4)
friend('rosie','Rosie','Decorating Ideas in the Studio',(241,233,255),(204,184,245),'rosie.png',(0,1180),500,False,5)
def end():
    a=load('../aud/end.mp3'); b=bg((255,228,240),(246,170,208),6)
    text(b,250,'Come Bake With Us!',F('fraunces',900,92))
    btn=Image.new('RGBA',(900,150),(0,0,0,0)); d=ImageDraw.Draw(btn); d.rounded_rectangle((0,0,899,149),24,fill=ROSE); d.text((450,75),'Start Your 14 Days Free',font=F('montserrat',800,58),fill='white',anchor='mm')
    url=capimg(['dreamcakebuilder.com'])
    m=msc(560); fs=[frames(k,340) for k in ('piper','dot','penny','rosie')]
    def fn(fr,t):
        fr.paste(b); pop(fr,m,540,680,t)
        for i,x in enumerate((150,400,665,930)): pop(fr,fs[i][int(t*14+i*5)%20],x,1135,t-.2-i*.12)
        pop(fr,btn,540,1420,t-1.2); pop(fr,url,540,1590,t-2.8)
    t0=add(len(a)/44100+1.3,fn); voices.append((t0+.25,a)); pops.append(t0+1.45)
end()
T=SC[-1][0]+SC[-1][1]
def frame(t):
    fr=Image.new('RGBA',(W,H))
    for s,d,fn in SC:
        if s<=t<s+d+1e-6: fn(fr,t-s); return fr
    SC[-1][2](fr,SC[-1][1]); return fr
if len(sys.argv)>1:
    for t in map(float,sys.argv[1:]): frame(t).convert('RGB').resize((360,640)).save(f'st{t}.jpg')
    sys.exit()
# audio
SR=44100; N=int(T*SR); mix=np.zeros(N+SR)
def tone(f,l,d):
    t=np.arange(int(l*SR))/SR; return (np.sin(2*np.pi*f*t)+.3*np.sin(4*np.pi*f*t))*np.exp(-t/d)*np.minimum(1,t/.005)
def put_a(t,x,g):
    i=int(t*SR); x=x[:len(mix)-i]; mix[i:i+len(x)]+=g*x
duck=np.ones(N+SR)
for t,a in voices: put_a(t,a,1); duck[int(max(0,t-.15)*SR):int(t*SR)+len(a)]=.45
duck=cv2.blur(duck.astype(np.float32).reshape(1,-1),(int(.25*SR)|1,1)).ravel()
music=np.zeros(N+SR); q=60/112; b=0; root=523.25
while b*q<T:
    c=[0,9,5,7][(b//4)%4]; n=(0,3,7) if c==9 else (0,4,7)
    for j,s in ((0,n[0]),(.5,n[2])) if b%2==0 else ((0,n[1]),(.5,n[2])):
        x=tone(root*2**((c+s)/12),.35,.1); i=int((b+j)*q*SR); x=x[:len(music)-i]; music[i:i+len(x)]+=x
    if b%4 in (0,2):
        x=tone(root*2**(c/12)/4,.5,.2); i=int(b*q*SR); x=x[:len(music)-i]; music[i:i+len(x)]+=1.4*x
    b+=1
mix+=music*duck*.04
for t in pops:
    s=np.arange(int(.09*SR))/SR; put_a(t,np.sin(2*np.pi*np.cumsum(350+6000*s)/SR)*np.exp(-s/.04),.09)
y=mix[:N]*np.minimum(1,(T-np.arange(N)/SR)/.4); y=np.tanh(y*1.3); y*=.9/np.abs(y).max()
with wave.open('a.wav','wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y*32767).astype(np.int16).tobytes())
p=subprocess.Popen(['ffmpeg','-y','-v','error','-f','rawvideo','-pix_fmt','rgba','-s','1080x1920','-r','30','-i','-','-i','a.wav','-c:v','libx264','-preset','veryfast','-crf','20','-pix_fmt','yuv420p','-c:a','aac','-b:a','160k','-shortest','-movflags','+faststart','Meet the Crew Reel.mp4'],stdin=subprocess.PIPE)
for i in range(int(T*FPS)): p.stdin.write(frame(i/FPS).tobytes())
p.stdin.close(); assert p.wait()==0; print(T)
