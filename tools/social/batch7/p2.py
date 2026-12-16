from playwright.sync_api import sync_playwright
import base64,math
from PIL import Image,ImageDraw
with sync_playwright() as p:
    A=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=A); pg=b.new_page(); 
    pg.goto('http://localhost:8098/m.html'); pg.wait_for_function('()=>window.ok||window.er',timeout=60000); print(pg.evaluate('window.er'))
    for n,y,x,z in [('m0',3,2,0),('mL',-34,4,4),('mR',38,4,-5),('mB',172,4,0),('mT',-14,14,-9),('mW',16,-3,7)]:
        d=pg.evaluate('a=>window.shot(...a)',[math.radians(y),math.radians(x),math.radians(z)]); open(n+'.png','wb').write(base64.b64decode(d.split(',')[1]))
        i=Image.open(n+'.png'); i.crop(i.getbbox()).save(n+'.png')
    b.close()
