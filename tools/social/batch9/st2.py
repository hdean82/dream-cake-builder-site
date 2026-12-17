from fix import *
D='-2026-12-16.jpg';N='-2026-12-17b.jpg'
A=['c23-'+k for k in 'vending dot vanilla tasting bouncer allergy price visitors books aboutme ruffles xsanta xnight xmerry contract penny import'.split()]+['c24-'+k for k in 'midnight case pocket forecast label parade today brenda glowup tarot'.split()]+['c25-team']
def find(im):
    """where dreamcakebuilder.com sits at the bottom of a Story"""
    g=im.crop((330,1300,1080,1720)).convert('L').resize((1500,840))
    for inv in(0,1):
        q=g if not inv else Image.eval(g,lambda v:255-v)
        q.save('/tmp/o.png');t=subprocess.run(['tesseract','/tmp/o.png','-','--psm','11','tsv'],capture_output=True,text=True).stdout
        for l in t.splitlines()[1:]:
            c=l.split('\t')
            if len(c)>11 and 'builder.com' in c[11].lower(): return 330+int(c[6])/2,1300+int(c[7])/2,int(c[8])/2,int(c[9])/2
def story2(n):
    im=load(n);x,y,w,h=find(im);f46=ImageFont.truetype(M8,460);z=w/((f46.getbbox('dreamcakebuilder.com')[2]-f46.getbbox('dreamcakebuilder.com')[0])/10)
    s=46*z;f=ImageFont.truetype(M8,s);bb=f.getbbox('dreamcakebuilder.com');ox=x-bb[0];oy=y-bb[1]-57.5*z   # drawing origin of the line above
    a=np.array(im);j=f.getbbox('Join the beta at')
    # colour: what the address is written in
    r=a[int(y):int(y+h),int(x):int(x+w)].astype(int);edge=a[int(y+h+10),int(x):int(x+w)].astype(int).mean(0);d=np.abs(r-edge).sum(2);col=tuple(int(v) for v in np.median(r[d>d.max()*.9],0))
    m=Image.new('L',im.size,0);ImageDraw.Draw(m).text((ox,oy),'Join the beta at',font=f,fill=255)
    m=cv2.dilate((np.array(m)>10).astype('uint8')*255,np.ones((9,9),np.uint8))
    b=cv2.inpaint(a[:,:,::-1].copy(),m,4,cv2.INPAINT_TELEA)[:,:,::-1]
    im=Image.fromarray(b);ImageDraw.Draw(im).text((ox,oy),'14 days free at',font=f,fill=col);return im
if __name__=='__main__':
    for k in A: 
        try: save(story2(k+'-story'+D),k+'-story'+N)
        except Exception as e: print('FAIL',k,repr(e))
    im=load('c27-remind-story-2026-12-17.jpg')
    im=retext(im,(60,1800,1000,1870),'14 Days Free · dreamcakebuilder.com','Join the Beta · dreamcakebuilder.com');save(im,'c27-remind-story'+N)
    o=Image.new('RGB',(5*500,6*236),'white')
    for i,k in enumerate(A+['c27-remind']):
        q=Image.open(O+k+'-story'+N);c=q.crop((0,1400,1080,1900)) if k=='c27-remind' else q.crop((0,1250,1080,1750));o.paste(c.resize((494,229)),((i%5)*500,(i//5)*236))
    o.save('ms.png')
