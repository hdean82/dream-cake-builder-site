import subprocess,numpy as np,math,sys
from PIL import Image,ImageDraw,ImageFont
from fix import M8,S,O
def block(btn,fg,txt,label='14 Days Free'):
    W=940;im=Image.new('RGBA',(W,260),(0,0,0,0));d=ImageDraw.Draw(im)
    f=ImageFont.truetype(M8,54);g=ImageFont.truetype(M8,44)
    w=f.getlength(label)+92;h=H;d.rounded_rectangle([(W-w)/2,0,(W+w)/2,h],16,fill=btn)
    d.text((W/2,h/2),label,font=f,fill=fg,anchor='mm');d.text((W/2,h+26+27),'dreamcakebuilder.com',font=g,fill=txt,anchor='mm');return im
back=lambda p:1+2.9*(p-1)**3+1.9*(p-1)**2
for n,a,btn,fg,txt in(('contract',13.6,'#ffe14d','#2b2970','#fff'),('payme',14.4,'#22201a','#ffd93b','#22201a'),('sheets',13.2,'#fff3a8','#12454f','#fff')):
    src=f'{S}reel-{n}-2026-12-16.mp4';out=f'{O}reel-{n}-2026-12-17b.mp4'
    dec=subprocess.Popen(['ffmpeg','-v','error','-i',src,'-f','rawvideo','-pix_fmt','rgb24','-'],stdout=subprocess.PIPE)
    enc=subprocess.Popen(['ffmpeg','-y','-v','error','-f','rawvideo','-pix_fmt','rgb24','-s','1080x1920','-r','30','-i','-','-i',src,'-map','0:v','-map','1:a','-c:a','copy','-c:v','libx264','-crf','17','-preset','medium','-pix_fmt','yuv420p','-movflags','+faststart',out],stdin=subprocess.PIPE)
    i=0;bg=None;H=118;st=a+.5;bl=block(btn,fg,txt)
    Y0,Y1=1262,1520
    while True:
        r=dec.stdout.read(1080*1920*3)
        if len(r)<1080*1920*3:break
        t=i/30
        if t>=st-1e-6:
            fr=np.frombuffer(r,np.uint8).reshape(1920,1080,3).copy()
            fr[Y0:Y1]=bg
            p=min(1,(t-st)/.34);s=max(.01,back(p));op=min(1,p*3)
            if op>0:
                c=bl.resize((max(1,round(940*s)),max(1,round(260*s))),Image.LANCZOS)
                if op<1: c.putalpha(c.getchannel('A').point(lambda v:int(v*op)))
                cy=1285+(H+26+54)/2;top=round(cy-(H+26+54)/2*s);im=Image.fromarray(fr);im.paste(c,(round(540-470*s),top),c);fr=np.array(im)
            r=fr.tobytes()
        else: bg=np.frombuffer(r,np.uint8).reshape(1920,1080,3)[Y0:Y1].copy()
        enc.stdin.write(r);i+=1
    enc.stdin.close();print(n,i,enc.wait())
