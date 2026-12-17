# Re-films only some scenes over the finished video (Dec 17: the original screen pictures were not saved, so steady frames are cropped from the old video).
import sys,subprocess,os
from PIL import Image
from playwright.sync_api import sync_playwright
V0='/home/claude/dcb/assets/home/one-place-%s.mp4'
ph=sys.argv[1]=='p';n='phone' if ph else 'wide';W,H=(1080,1350) if ph else (1600,900);K=940 if ph else 800;X=70 if ph else 730
Image.open('m0.webp').convert('RGBA').save('m0.png')
s=open('site.html').read()
def r(a,b):
    global s
    assert s.count(a)==1,a[:60];s=s.replace(a,b)
r("ui(im('c_import.png',1240)+im('foot.png',1240,'position:absolute;left:0;top:854px'),1240,1010,D+' · Orders'),ht(1240,1010))","ui(im('c_import.png',1240),1240,956,D+' · Orders'),ht(1240,956))")
r("Your Whole Cake Business<br>in One Sweet Place</div>',Ph?40:150,Ph?170:80","Your Whole'+(Ph?'<br>':' ')+'Cake Business<br>in One Sweet Place</div>',Ph?40:150,Ph?130:80")
r("font-size:78px;white-space:nowrap;","font-size:104px;white-space:nowrap;")
# on phones the import screen is tall, so she stands smaller beside the footer note until the next scene
r("B=Ph?[800,1085,240]","B=Ph?(k=>[860-60*k,1172-87*k,165+75*k])(out(C((t-8.8)/.5))):[190,545,300]") if False else None
s=s.replace("B=Ph?[800,1085,240]:","B=Ph?(k=>[860-60*k,1168-83*k,168+72*k])(out(C((t-8.8)/.5))):")
open('site2.html','w').write(s)
os.replace('raw.png','c_import.png') if os.path.exists('raw.png') else None
def crop(t,w,h,name):
    subprocess.check_call(['ffmpeg','-v','error','-y','-ss',str(t),'-i',V0%n,'-frames:v','1','o.png']);i=Image.open('o.png').convert('RGB');hh=round(h*K/w);top=385 if ph else round((H-(h*K/w+46))/2)
    i.crop((X,top+46,X+K,top+46+hh)).save(name)
crop(11,1440,900,'studio.jpg');crop(25,1920,1180,'h_demo.png')
rng=[(5.0,9.4)]+([(25.7,29)] if ph else [])
new={}
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-sandbox','--allow-file-access-from-files']);g=b.new_page(viewport={'width':W,'height':H});er=[];g.on('pageerror',lambda e:er.append(str(e)))
    g.goto('file://'+os.getcwd()+'/site2.html'+('?p' if ph else ''));g.evaluate('document.fonts.ready');g.wait_for_timeout(900);print(er)
    if len(sys.argv)>2:
        for i,t in enumerate(map(float,sys.argv[2:])):g.evaluate(f'setT({t})');g.screenshot(path=f's_{n}_{i}.png')
        sys.exit()
    d=subprocess.Popen(['ffmpeg','-v','error','-i',V0%n,'-f','rawvideo','-pix_fmt','bgr24','-'],stdout=subprocess.PIPE)
    f=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r','30','-i','-','-c:v','libx264','-crf','22','-preset','slow','-pix_fmt','yuv420p','-vf','scale=in_range=pc:out_range=tv','-color_range','tv','-movflags','+faststart','-an',n+'.mp4'],stdin=subprocess.PIPE)
    import numpy as np,cv2
    for i in range(29*30):
        raw=d.stdout.read(W*H*3)
        if len(raw)<W*H*3:break
        t=i/30
        if any(a<=t<=c for a,c in rng):
            g.evaluate(f'setT({t})');raw=cv2.imdecode(np.frombuffer(g.screenshot(type='jpeg',quality=95),np.uint8),1).tobytes()
        f.stdin.write(raw)
    print(i+1);f.stdin.close();assert f.wait()==0
