from playwright.sync_api import sync_playwright
import json
O='/home/claude/soc9/'
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=b.new_page(viewport={'width':700,'height':1700},device_scale_factor=2)
    pg.route('**/*supabase*/**',lambda r:r.abort())
    pg.goto('http://localhost:8099/shop-cap.html',wait_until='domcontentloaded'); pg.wait_for_timeout(3000)
    def ev(c):
        try: return pg.evaluate("c=>window.__e(c)",c)
        except Exception as e: print('ERR',str(e)[:300])
    def box(html,w,name,op=False):
        ev("(()=>{const o=document.getElementById('capbox');o&&o.remove();const d=document.createElement('div');d.id='capbox';d.style.cssText='position:absolute;left:0;top:0;width:%dpx;padding:0;background:#fffafc;z-index:99999';d.innerHTML=%s;document.body.append(d);if(%s)d.querySelectorAll('details').forEach(x=>x.open=true)})()"%(w,html,'true' if op else 'false'))
        pg.wait_for_timeout(600); pg.locator('#capbox').screenshot(path=O+name+'.png',timeout=5000)
    ev("S.settings.biz='Sugar & Bloom Cakery';S.settings.dotAI=false;CLOUD.state='off'")
    ev("""draft=Object.assign(blankOrder(),{id:'demo2',no:1225,kind:'Quote',customer:'S. Claus',first:'S.',last:'Claus',email:'santa@example.com',phone:'(555) 010-1225',time:'',date:'2026-12-25',deposit:0,handoff:'Delivered',studio:{name:'x'},items:[{id:'i1',typeId:S.types[0].id,typeName:'Cakes',qty:1,price:265,opts:{},tiers:[{opts:{Sizes:S.types[0].groups[0].items[2],Shapes:'Round',Flavors:'Vanilla'},notes:''}],notes:''}]})""")
    print(ev("JSON.stringify(readyList(draft))")); box('readyCard(draft)',560,'u_santa',True)
    ev("""draft=Object.assign(blankOrder(),{id:'demo3',no:1088,kind:'Order',status:'Confirmed',customer:'Dana Whitfield',first:'Dana',last:'Whitfield',date:'2026-12-24',time:'10:00',handoff:'Pickup',items:[{id:'i1',typeId:S.types[0].id,typeName:'Cakes',qty:1,price:265,opts:{},tiers:[2,0].map(s=>({opts:{Sizes:S.types[0].groups[0].items[s],Shapes:'Round',Flavors:'Vanilla'},notes:''})),notes:''}]});S.orders=[draft]""")
    box('jobHtml(draft)',560,'r_job')
    for i in range(pg.locator('#capbox input[type=checkbox]').count()): pg.locator('#capbox input[type=checkbox]').nth(i).click()
    pg.wait_for_timeout(400); pg.locator('#capbox').screenshot(path=O+'r_job2.png')
    ev("document.getElementById('capbox').remove();S.orders=[];draft=null;route='calendar';calBlockKind='holiday';S.settings.daysOff=['2026-12-24','2026-12-25','2026-12-26'];S.settings.offInfo={'2026-12-24':{kind:'holiday',note:'Wearing pajamas'},'2026-12-25':{kind:'holiday',note:'Wearing pajamas'},'2026-12-26':{kind:'holiday',note:'Wearing pajamas'}};render()"); pg.wait_for_timeout(500)
    try:
        pg.get_by_text('Block Off Days',exact=False).first.click(timeout=3000); pg.wait_for_timeout(600)
        print(pg.locator('.calblk').count()); pg.locator('.calblk').first.screenshot(path=O+'u_block.png',timeout=4000)
    except Exception as e: print('blk',str(e)[:200])
    ev("route='tools';render();Object.assign(TOOL.oh,{ingr:45,hours:8,rate:25,rent:0,util:60,ins:30,soft:20,other:0,margin:20});TOOL.wz={tiers:'6, 8',shape:'round',kind:'p',step:'6'};render()"); pg.wait_for_timeout(600)
    pg.locator('.card',has=pg.locator('.wsc-pp')).first.screenshot(path=O+'u_price.png')
    b.close()
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=b.new_page(viewport={'width':560,'height':1400},device_scale_factor=2); er=[]
    pg.on('pageerror',lambda e:er.append(str(e)[:200]))
    doc={'kind':'quote','no':1042,'biz':'Sugar & Bloom Cakery','customer':'Marisol Vega','first':'Marisol','last':'Vega','date':'2027-01-16','items':[],'rows':[],'lines':[],'total':'$265.00','dep':'$132.50','bal':'$265.00','images':[],'addons':[],'contract':{'n':'Standard Order Contract','h':'## Changes\nAsk for changes in writing.','key':'k'},'look':{},'terms':'','notes':''}
    q={'doc':doc,'status':'sent','needs_contract':True,'words':'x','expired':False,'responder_name':None}
    def rt(r):
        h={'access-control-allow-origin':'*','access-control-allow-headers':'*'}
        r.fulfill(status=200,content_type='application/json',headers=h,body=json.dumps(q) if 'shop_quote_view' in r.request.url else 'null')
    pg.route('**/*supabase*/**',rt)
    src=open('/home/claude/srv/quote.html').read(); import re; print(re.findall(r'const token=.{0,160}',src)[:1])
    pg.goto('http://localhost:8099/quote.html?t=11111111-1111-4111-8111-111111111111#11111111-1111-4111-8111-111111111111',wait_until='domcontentloaded'); pg.wait_for_timeout(2500); print(er)
    pad=pg.locator('#sigPad')
    if pad.count():
        pad.scroll_into_view_if_needed(); bb=pad.bounding_box(); x,y,w,h=bb['x']+40,bb['y']+bb['height']*.6,bb['width']-120,bb['height']*.35
        import math; pg.mouse.move(x,y); pg.mouse.down()
        for i in range(90):
            t=i/89; pg.mouse.move(x+w*t+14*math.sin(t*40),y-h*abs(math.sin(t*17))*(1-.5*t)+6*math.cos(t*31))
        pg.mouse.up(); pg.wait_for_timeout(300); pg.locator('#ans').screenshot(path=O+'u_sign.png')
    else: pg.screenshot(path=O+'u_sign.png')
    b.close()
