import re,json,runpy,glob,os
from PIL import Image
old=json.loads(open('img/meta.js').read()[len('window.M='):].rstrip().rstrip(';'))
os.makedirs('pp',exist_ok=True)
for f in glob.glob('cakes/p_*'): os.replace(f,'pp/'+os.path.basename(f))
runpy.run_path('post.py')
new=json.loads(open('img/meta.js').read()[len('window.M='):-1]);old.update(new)
open('img/meta.js','w').write('window.M='+json.dumps(old)+';')
for f in glob.glob('pp/p_*.json'):
    k=os.path.basename(f)[:-5];j=json.load(open(f));t=j['tiers'][0];im=Image.open(f'pp/{k}.png').convert('RGBA')
    bg=Image.new('RGBA',im.size,(243,236,224,255));bg.alpha_composite(im)
    cx=t['front'][0];cy=t['top'][3];s=(t['top'][2]-t['top'][0])*.15
    bg.crop((int(cx-s),int(cy-s*.56),int(cx+s),int(cy+s*.56))).convert('RGB').resize((400,224),Image.LANCZOS).save(f'img/{k}.jpg',quality=90)
# contact sheet
fs=sorted(glob.glob('img/a_pipe.png')+glob.glob('img/a_frost.png')+glob.glob('img/a_deco.png')+glob.glob('img/p_*.jpg')+[f'img/{k}.png' for k in new if k[0]=='d'])
sh=Image.new('RGB',(7*230,((len(fs)+6)//7)*230),(250,240,232))
for i,f in enumerate(fs):
    m=Image.open(f).convert('RGBA');m.thumbnail((220,220));sh.paste(m,(i%7*230+5,i//7*230+5),m)
sh.save('contact.png');print(len(fs),[os.path.basename(f) for f in fs])
