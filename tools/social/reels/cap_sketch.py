import math,sys
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    g=b.new_page(viewport={'width':430,'height':860},device_scale_factor=2)
    er=[];g.on('pageerror',lambda e:er.append(str(e)))
    g.route('**/dcb-trial.js*',lambda r:r.fulfill(status=200,content_type='application/javascript',body=''))
    g.add_init_script("localStorage.setItem('dcs-tour','1');localStorage.setItem('pph-hi','1');localStorage.setItem('dcb-try-opened','1');localStorage.setItem('dcs-sketch-tip','1');localStorage.setItem('dcs-sketch',JSON.stringify({b:'star',c:'#e8579a'}));const _pn=performance.now.bind(performance);performance.now=()=>_pn()/12;")
    g.goto('http://localhost:8765/studio.html',wait_until='load'); g.wait_for_timeout(8000)
    g.add_style_tag(content='.pph-btn,#blankHint,.dcb-bug,.pph-bub{display:none!important}')
    g.evaluate("document.querySelector('#sketchBtn').click()"); g.wait_for_timeout(5000)
    g.screenshot(path='k1.png')

    def stroke(pts):
        g.mouse.move(*pts[0]); g.mouse.down()
        for q in pts[1:]: g.mouse.move(*q,steps=1)
        g.mouse.up(); g.wait_for_timeout(600)
    # swags across the side
    sw=[]
    for i in range(5):
        x0=95+i*50
        for k in range(7):
            t=k/6; sw.append((x0+50*t, 392+22*math.sin(math.pi*t)))
    stroke(sw); g.screenshot(path='k2.png')
    # dots at swag points
    # heart in middle
    hp=[]
    for k in range(25):
        a=2*math.pi*k/24; X=16*math.sin(a)**3; Y=13*math.cos(a)-5*math.cos(2*a)-2*math.cos(3*a)-math.cos(4*a)
        hp.append((215+X*1.6, 465-Y*1.6))
    stroke(hp); g.screenshot(path='k3.png')
    # second wave lower
    w=[(90+k*13.5, 520+6*math.sin(k/1.2)) for k in range(20)]
    stroke(w); g.screenshot(path='k4.png')
    print(er[:3])
    b.close()
