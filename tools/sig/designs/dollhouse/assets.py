# Cuts the painted rooms into page parts. Usage: python3 assets.py RAW_FOLDER
import sys;from PIL import Image,ImageDraw,ImageFilter,ImageChops
R=sys.argv[1]+'/'
o=lambda n,m='RGB':Image.open(R+n+'.png').convert(m)
def sv(a,n,q=86):a.save(f'img/{n}.webp',quality=q)
a=o('atticd','RGBA');p=a.load();g=(165,161,159)
for b in((450,685,680,1035),(808,655,1112,1088),(1238,685,1468,1035)):
  for y in range(b[1],b[3]):
    for x in range(b[0],b[2]):
      k=max(abs(i-j) for i,j in zip(p[x,y],g))
      if k<34:p[x,y]=p[x,y][:3]+(max(0,(k-18)*16),)
sv(a,'atticd')
for n in('dining','parlor','work','staird','stairp','doorp','doord','artist'):sv(o(n),n)
k=o('kitchen');sv(k.crop((0,20,1120,190)),'bead');sv(k.crop((0,690,1120,1360)),'counter');sv(k.crop((0,208,1120,306)),'shelf')
sv(o('dining').crop((0,0,1120,700)),'damask');sv(o('work').crop((0,40,1120,600)),'stripe');
def tile(a,n):
  w,h=a.size;t=Image.new('RGB',(2*w,2*h));f=a.transpose(0);t.paste(a,(0,0));t.paste(f,(w,0));t.paste(a.transpose(1),(0,h));t.paste(f.transpose(1),(w,h));sv(t.resize((w,h)),n,90)
tile(o('stairp').crop((60,80,900,900)),'sprig');tile(o('staird').crop((20,10,880,460)),'sprigd')
c=o('cakes','RGBA')
for i,(x,y) in enumerate(((0,470),(550,1040),(1080,1600))):
  t=c.crop((x,0,y,1000));t=t.crop(t.getbbox());print('cake',i,t.size);sv(t.resize((t.width//2,t.height//2)),f'cake{i}')
j=o('jar','RGBA');al=j.getchannel('A');m=Image.new('L',j.size,0);d=ImageDraw.Draw(m)
d.rounded_rectangle((58,330,740,950),60,fill=255);m=m.filter(ImageFilter.GaussianBlur(5))
t=Image.new('L',j.size,0);l=j.convert('L').point(lambda v:max(0,min(255,(v-205)*8)));t.paste(l.crop((110,255,700,335)),(110,255));t=t.filter(ImageFilter.GaussianBlur(3));m=ImageChops.lighter(m,t)
ImageDraw.Draw(m).rectangle((130,452,672,771),fill=0)
C=dict(vanilla='#fbeec9',choc='#8a5a41',straw='#f3a9b4',lemon='#fbe07a',red='#b8364a',almond='#eed7b4',rasp='#d0436f',caramel='#d59a55',cream='#fff8ea',ganache='#5e3727',blush='#f7ccd0',pist='#c4d29a')
for n,h in C.items():
  s=Image.new('RGB',j.size,h);x=Image.composite(ImageChops.multiply(j.convert('RGB'),s),j.convert('RGB'),m).convert('RGBA');x.putalpha(al)
  sv(x.crop((37,0,766,1000)).resize((365,500)),'jar-'+n)
