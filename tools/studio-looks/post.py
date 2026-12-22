import json,glob,os
import numpy as np
from PIL import Image,ImageFilter
M={}
for f in sorted(glob.glob('cakes/*.json')):
    k=os.path.basename(f)[:-5]
    if k[:2] in('t_','tm'):continue
    j=json.load(open(f));im=Image.open(f'cakes/{k}.png').convert('RGBA');W,H=im.size;x0,y0,x1,y1=j['cake'];w,h=x1-x0,y1-y0
    a=np.array(im).astype(float)
    if k[0]=='x':
        t=j['tiers'][0];cx=(t['front'][0]);s=(t['top'][2]-t['top'][0])*.36;cy=(t['top'][3]+t['bot'][3])/2-10
        c=im.crop((int(cx-s),int(cy-s),int(cx+s),int(cy+s))).convert('RGB').resize((300,300));c.save(f'img/{k}.jpg',quality=90);continue
    if k[0]=='d':
        a[...,3][a[...,3]<170]=0;im=Image.fromarray(a.astype('uint8'));b=im.getchannel('A').crop((int(max(0,x0-3)),int(max(0,y0-3)),int(x1+3),int(y1+3))).getbbox()
        im=im.crop((int(max(0,x0-3)),int(max(0,y0-3)),int(x1+3),int(y1+3)));b=im.getbbox();im=im.crop(b);im.save(f'img/{k}.png');M[k]={'w':im.width,'h':im.height};continue
    yy,xx=np.mgrid[0:H,0:W];X1=min(W,x1+w*.30);Y1=min(H,y1+h*.06);X0=max(0,x0-w*.05);Y0=max(0,y0-h*.03)
    fr=np.clip((X1-xx)/(X1-x1+1),0,1);fb=np.clip((Y1-yy)/(Y1-y1+1),0,1);fl=np.clip((xx-X0)/(x0-X0+1),0,1);ft=np.clip((yy-Y0)/(y0-Y0+1),0,1)
    m=fr*fr*(3-2*fr)*fb*fl*ft;a[...,3]*=np.where((xx>x1)|(yy>y1)|(xx<x0)|(yy<y0),m,1)
    # soften shadow
    im=Image.fromarray(a.clip(0,255).astype('uint8')).crop((int(X0),int(Y0),int(X1),int(Y1)));im.save(f'img/{k}.png')
    ox,oy=int(X0),int(Y0);sh=lambda b:[b[0]-ox,b[1]-oy,b[2]-ox,b[3]-oy]
    M[k]={'w':im.width,'h':im.height,'cake':sh(j['cake']),'tiers':[{'top':sh(t['top']),'bot':sh(t['bot'])} for t in j['tiers']],'items':[{'k':i['key'],'t':i['tier'],'z':i['z'],'b':sh(i['b'])} for i in j['items']]}
    if os.path.exists(f'cakes/{k}_mask.png'):
        mk=Image.open(f'cakes/{k}_mask.png').convert('L').crop((ox,oy,int(X1),int(Y1))).point(lambda v:255 if v>40 else 0)
        o=np.array(mk.filter(ImageFilter.MaxFilter(15)).filter(ImageFilter.GaussianBlur(1.2))).astype(float)-np.array(mk.filter(ImageFilter.MaxFilter(7)))
        out=np.zeros((mk.height,mk.width,4),'uint8');out[...,:3]=255;out[...,3]=o.clip(0,255);Image.fromarray(out).save(f'img/{k}_line.png')
        bb=mk.getbbox();M[k]['sel']=list(bb)
open('img/meta.js','w').write('window.M='+json.dumps(M)+';')
print(len(M))
