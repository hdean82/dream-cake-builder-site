# Cuts the painted rooms into the pictures the live template uses (assets/dollhouse). Usage: python3 live.py RAW_FOLDER
import sys,os;from PIL import Image,ImageDraw,ImageFilter,ImageChops
R=sys.argv[1]+'/';O=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../../assets/dollhouse/')
o=lambda n,m='RGB':Image.open(R+n+'.png').convert(m)
def sv(a,n,q=82):a.save(O+n+'.webp',quality=q,method=6)
def hole(a,boxes,g):
  # the painted mirrors become openings, so the artist's photo stands behind the frame, the sofa and the chandelier
  a=a.convert('RGBA');p=a.load()
  for b in boxes:
    for y in range(b[1],b[3]):
      for x in range(b[0],b[2]):
        k=max(abs(i-j) for i,j in zip(p[x,y],g))
        if k<34:p[x,y]=p[x,y][:3]+(max(0,(k-18)*16),)
  return a
sv(hole(o('atticd'),((450,685,680,1035),(808,655,1112,1088),(1238,685,1468,1035)),(165,161,159)),'attic-wide')
d=o('doll');g=d.getpixel((487,900));print('mirror',g)
sv(hole(d,((335,665,640,1148),),g).crop((0,0,960,1306)),'attic-tall')
sv(d.crop((60,1304,900,1364)),'beam',84)
for n,m in(('dining','dining'),('parlor','parlor'),('work','work'),('staird','stairs-wide'),('stairp','stairs-tall'),('doord','door-wide'),('doorp','door-tall')):sv(o(n),m)
k=o('kitchen');sv(k.crop((0,20,1120,190)),'bead',84);sv(k.crop((0,690,1120,1360)),'counter');sv(k.crop((0,208,1120,306)),'shelf',84)
sv(o('work').crop((0,40,1120,600)),'stripe',70)
def tile(a,n):
  w,h=a.size;t=Image.new('RGB',(2*w,2*h));f=a.transpose(0);t.paste(a,(0,0));t.paste(f,(w,0));t.paste(a.transpose(1),(0,h));t.paste(f.transpose(1),(w,h));sv(t.resize((w,h)),n,80)
tile(o('stairp').crop((60,80,900,900)),'sprig-tall');tile(o('staird').crop((20,10,880,460)),'sprig')
tile(o('dining').crop((0,0,1120,620)),'damask')
n=o('staird').crop((0,0,385,1000));t=Image.new('RGB',(770,1000));t.paste(n,(0,0));t.paste(n.transpose(0),(385,0));sv(t,'nook')
c=o('cakes','RGBA')
for i,(x,y) in enumerate(((0,470),(550,1040),(1080,1600))):
  t=c.crop((x,0,y,1000));t=t.crop(t.getbbox());sv(t.resize((t.width*3//5,t.height*3//5)),f'cake{i+1}')
# one clear jar, and the shape of its frosting (tinted per flavor by the page)
j=o('jar','RGBA');al=j.getchannel('A');m=Image.new('L',j.size,0);ImageDraw.Draw(m).rounded_rectangle((58,330,740,950),60,fill=255);m=m.filter(ImageFilter.GaussianBlur(5))
t=Image.new('L',j.size,0);l=j.convert('L').point(lambda v:max(0,min(255,(v-205)*8)));t.paste(l.crop((110,255,700,335)),(110,255));m=ImageChops.lighter(m,t.filter(ImageFilter.GaussianBlur(3)));ImageDraw.Draw(m).rectangle((130,452,672,771),fill=0);m=ImageChops.multiply(m,al)
z=(37,0,766,1000);sv(j.crop(z).resize((365,500)),'jar',86);w=Image.new('RGBA',j.size,(255,255,255,0));w.putalpha(m);sv(w.crop(z).resize((365,500)),'jar-fill',80)
f=Image.open(os.path.dirname(os.path.abspath(__file__))+'/img/frame.webp');f.save(O+'frame.webp',quality=92)
