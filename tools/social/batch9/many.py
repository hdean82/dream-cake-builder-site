from fix import *
import sys,glob,traceback
D='-2026-12-16.jpg';N='-2026-12-17b.jpg'
A=['c23-'+k for k in 'vending dot vanilla tasting bouncer allergy price visitors books aboutme ruffles xsanta xnight xmerry contract penny import'.split()]+['c24-'+k for k in 'midnight case pocket forecast label parade today brenda glowup tarot'.split()]
for k in A:
    try:
        im=load(k+'-4'+D)
        try: im=sitefix(im)
        except Exception as e: print('no home screen',k)
        bx=button(im);im=retext(im,bx,'14 Days Free','Join the Beta',center=True);save(im,k+'-4'+N)
    except Exception as e: print('FAIL 4',k,repr(e)[:150])
for k in A+['c25-team']:
    try: save(story(k+'-story'+D),k+'-story'+N)
    except Exception as e: print('FAIL story',k,repr(e)[:150])
def sheet(fs,cols,w,h,out):
    r=(len(fs)+cols-1)//cols;o=Image.new('RGB',(cols*w,r*h),'white')
    for i,f in enumerate(fs): o.paste(Image.open(O+f).convert('RGB').resize((w-6,h-6)),((i%cols)*w,(i//cols)*h))
    o.save(out)
sheet([k+'-4'+N for k in A if os.path.exists(O+k+'-4'+N)],7,370,462,'m4.png')
def crop(f): return Image.open(O+f).crop((0,1150,1080,1650)).resize((400,185))
L=[k+'-story'+N for k in A+['c25-team'] if os.path.exists(O+k+'-story'+N)]
o=Image.new('RGB',(5*406,6*191),'white')
for i,f in enumerate(L): o.paste(crop(f),((i%5)*406,(i//5)*191))
o.save('ms.png')
