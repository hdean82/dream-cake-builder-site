import st2
from st2 import *
ref=st2.find(load('c23-vending-story'+D));orig=st2.find
def dark(im):
    # dark letters on the cork board: exact box of the address line
    a=rgb(im);m=(a.sum(2)<160);m[:, :415]=0
    rows=np.where(m[1400:1700].sum(1)>20)[0]+1400
    g=np.split(rows,np.where(np.diff(rows)>4)[0]+1);print([(int(q[0]),int(q[-1])) for q in g]);q=g[-1];xs=np.where(m[q[0]:q[-1]+1].sum(0)>2)[0]
    return xs.min(),q[0],xs.max()-xs.min()+1,q[-1]-q[0]+1
for k in('c23-dot','c23-xsanta','c23-visitors'):
    st2.find=dark if k.endswith('visitors') else (lambda im:ref)
    print(k,ref,orig(load(k+'-story'+D)) if 'vis' not in k else '');save(story2(k+'-story'+D),k+'-story'+N)
# phone screenshot with the pink bar
from playwright.sync_api import sync_playwright
srv=subprocess.Popen(['python3','-m','http.server','8126','-d','/home/claude/dcb'],stdout=-3,stderr=-3)
import time;time.sleep(1)
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':390,'height':900},device_scale_factor=3);pg.route('**/*supabase*/**',lambda r:r.abort())
    pg.goto('http://localhost:8126/index.html');pg.wait_for_timeout(2500);pg.add_style_tag(content='body *{--x:1}');pg.evaluate("()=>{[...document.querySelectorAll('body *')].filter(e=>/^New Here\\? Tap Me[^]{0,40}$/.test(e.textContent.trim())).forEach(e=>e.style.setProperty('display','none','important'))}");pg.wait_for_timeout(200);bb=pg.locator('.mbeta').bounding_box();pg.screenshot(path='mb.png',clip=bb);b.close()
srv.kill()
im=load('c24-pocket-3'+D);a=rgb(im);p=np.abs(a-np.array([193,44,126])).sum(2)<45
rows=[y for y in range(280,480) if p[y,540:980].sum()>250];y0,y1=rows[0],rows[-1]+1;xs=np.where(p[y0+3])[0];xs=xs[xs>500];x0,x1=xs.min(),xs.max()+1
print('bar',x0,y0,x1,y1,bb)
im.paste(Image.open('mb.png').convert('RGB').resize((x1-x0,y1-y0),Image.LANCZOS),(int(x0),int(y0)));save(im,'c24-pocket-3'+N)
c=[Image.open(O+f'c23-{k}-story'+N).crop((0,1250,1080,1750)) for k in('dot','xsanta','visitors')]+[im.crop((500,230,1040,480)).resize((1080,500))]
o=Image.new('RGB',(2170,1010))
for i,q in enumerate(c): o.paste(q,((i%2)*1090,(i//2)*510))
o.save('q.png')
