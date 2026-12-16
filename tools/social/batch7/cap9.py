from playwright.sync_api import sync_playwright
import json
O='/home/claude/soc9/'
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=b.new_page(viewport={'width':760,'height':1500},device_scale_factor=2)
    pg.route('**/*supabase*/**',lambda r:r.abort())
    pg.goto('http://localhost:8099/shop-cap.html',wait_until='domcontentloaded'); pg.wait_for_timeout(3000)
    def ev(c):
        try: return pg.evaluate("c=>window.__e(c)",c)
        except Exception as e: print('ERR',str(e)[:300])
    def box(html,w,name):
        ev("(()=>{const o=document.getElementById('capbox');o&&o.remove();const d=document.createElement('div');d.id='capbox';d.style.cssText='position:absolute;left:0;top:0;width:%dpx;padding:0;background:#fffafc;z-index:99999';d.innerHTML=%s;document.body.append(d)})()"%(w,html))
        pg.wait_for_timeout(700)
        try: pg.locator('#capbox').screenshot(path=O+name+'.png',timeout=5000)
        except Exception as e: print(name,str(e)[:150])
    ev("S.settings.biz='Sugar & Bloom Cakery';S.settings.dotAI=false;CLOUD.state='off'")
    ev("draft=Object.assign(blankOrder(),{id:'demo1',no:1042,kind:'Order',customer:'Marisol Vega',first:'Marisol',last:'Vega',email:'m@example.com',date:'2026-12-12',time:'14:00',handoff:'Pickup'})")
    print(ev("[typeof clkCard,typeof rentCard,typeof wscHtml,typeof vTastings,typeof jobHtml,typeof blockCard].join()"))
    ev("draft.rentals=[{id:'a',t:'Cake Stand',dep:40,due:'2026-12-13',back:''},{id:'b',t:'Pillars',dep:15,due:'2026-12-13',back:'2026-12-13'}];draft.clock={ms:9.25*36e5}")
    ev("window.__R=[]")
    for f in ['rentCard','rentHtml','rentBox','clkCard','clkHtml','clkBox']:
        r=ev("typeof %s"%f); 
        if r=='function': print('fn',f)
    pg.goto('http://localhost:8099/shop-cap.html#tools',wait_until='domcontentloaded'); pg.wait_for_timeout(2500)
    ev("S.settings.biz='Sugar & Bloom Cakery'")
    ev("route='tools';render()"); ev("Object.assign(TOOL.oh,{ingr:34,hours:7,rate:20,rent:0,util:60,ins:30,soft:20,other:0,margin:15});TOOL.wz={tiers:'6, 8',shape:'round',kind:'p',step:'6'};render()"); pg.wait_for_timeout(600)
    print(ev("JSON.stringify(TOOL.oh)")); pg.screenshot(path=O+'r_tools.png')
    b.close()
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    info={'business':'Sugar & Bloom Cakery','today':'2027-01-04','now':'08:00','lead':2,'ahead':60,'kinds':{'t':{'name':'Cake Tasting','mins':30,'fee':25,'note':'Taste up to 4 flavors and talk through your design.'},'c':{'name':'Design Consultation','mins':30,'fee':0,'note':''}},'days':{'4':{'on':True,'f':'17:00','t':'19:00'},'6':{'on':True,'f':'10:00','t':'13:00'}},'off':[],'taken':[],'look':{}}
    pg=b.new_page(viewport={'width':390,'height':900},device_scale_factor=2)
    pg.route('**/rpc/shop_book_info',lambda r:r.fulfill(status=200,content_type='application/json',body=json.dumps(info),headers={'access-control-allow-origin':'*','access-control-allow-headers':'*'}))
    pg.goto('http://localhost:8099/book.html?shop=sugar-and-bloom',wait_until='domcontentloaded'); pg.wait_for_timeout(1500)
    for s in ['[data-k=t]','[data-d="2027-01-09"]','[data-t="10:30"]']:
        try: pg.click(s,timeout=3000)
        except Exception as e: print(s,str(e)[:100])
    pg.evaluate('scrollTo(0,0)'); pg.wait_for_timeout(400); pg.screenshot(path=O+'r_book.png')
    b.close()
