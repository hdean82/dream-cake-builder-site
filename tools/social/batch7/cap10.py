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
    def box(html,w,name):
        ev("(()=>{const o=document.getElementById('capbox');o&&o.remove();const d=document.createElement('div');d.id='capbox';d.style.cssText='position:absolute;left:0;top:0;width:%dpx;padding:0;background:#fffafc;z-index:99999';d.innerHTML=%s;document.body.append(d)})()"%(w,html))
        pg.wait_for_timeout(600)
        try: pg.locator('#capbox').screenshot(path=O+name+'.png',timeout=5000)
        except Exception as e: print(name,str(e)[:150])
    ev("S.settings.biz='Sugar & Bloom Cakery';S.settings.dotAI=false;CLOUD.state='off'")
    ev("draft=Object.assign(blankOrder(),{id:'demo1',no:1042,kind:'Order',customer:'Marisol Vega',first:'Marisol',last:'Vega',email:'m@example.com',date:'2026-12-12',time:'14:00',handoff:'Pickup',rentals:[{id:'a',t:'Cake Stand',dep:40,due:'2026-12-14',back:''},{id:'b',t:'Pillars',dep:15,due:'2026-12-14',back:'2026-12-13'}],clock:{ms:9.25*36e5}})")
    box('rentHtml(draft)',560,'u_rent'); box('clkHtml(draft)',560,'u_clock')
    # santa quote through Dot's check
    ev("""draft=Object.assign(blankOrder(),{id:'demo2',no:1225,kind:'Quote',customer:'S. Claus',first:'S.',last:'Claus',email:'santa@example.com',phone:'',time:'',date:'2026-12-25',deposit:0,handoff:'Delivered',studio:{name:'x'},items:[{id:'i1',typeId:S.types[0].id,typeName:'Cakes',qty:1,price:265,opts:{},tiers:[0].map(s=>({opts:{Sizes:S.types[0].groups[0].items[2],Shapes:'Round',Flavors:'Vanilla'},notes:''})),notes:''}]})""")
    box('readyCard(draft)',560,'u_santa')
    # import
    ev("""openImport('orders');IMP.file='orders_FINAL_final_v7_USE_THIS_ONE.xlsx';IMP.sheets=[[['Order #','Customer','Phone','Due Date','What They Want','Total','Paid'],['101','Dana Whitfield','555-0110','1/16/2027','6+8 vanilla, pink','$185','$95'],['102','Priya Nair','555-0122','1/23/2027','Sheet cake','$120','120'],['103','Theo Brandt','555-0199','2/6/2027','Cupcakes x24','$72','0']]];impSetup();renderImport()""")
    pg.wait_for_timeout(500)
    try: pg.locator('#dialog').screenshot(path=O+'u_import.png',timeout=4000)
    except Exception as e: print(str(e)[:100])
    ev("closeM()")
    ev("document.getElementById('capbox').remove();route='calendar';S.settings.daysOff=['2026-12-24','2026-12-25','2026-12-26'];S.settings.offInfo={'2026-12-24':{kind:'holiday',note:''},'2026-12-25':{kind:'holiday',note:'Wearing pajamas. Not typing.'},'2026-12-26':{kind:'holiday',note:''}};render()")
    pg.wait_for_timeout(600); pg.screenshot(path=O+'r_cal.png',full_page=True)
    # job sheet
    ev("""S.orders=[];draft=Object.assign(blankOrder(),{id:'demo3',no:1088,kind:'Order',status:'Confirmed',customer:'Dana Whitfield',first:'Dana',last:'Whitfield',date:'2026-12-24',time:'10:00',handoff:'Pickup',items:[{id:'i1',typeId:S.types[0].id,typeName:'Cakes',qty:1,price:265,opts:{},tiers:[0,2].map(s=>({opts:{Sizes:S.types[0].groups[0].items[s],Shapes:'Round',Flavors:'Vanilla'},notes:''})),notes:''}]})""")
    box('jobHtml(draft)',700,'r_job')
    # contract area
    ev("route='tools';render();Object.assign(TOOL.oh,{ingr:34,hours:7,rate:20,rent:0,util:60,ins:30,soft:20,other:0,margin:15});TOOL.wz={tiers:'6, 8',shape:'round',kind:'p',step:'6'};render()")
    ev("document.getElementById('capbox')&&document.getElementById('capbox').remove()"); pg.wait_for_timeout(500)
    c=pg.locator('.card',has=pg.locator('.wsc-pp')).first; c.screenshot(path=O+'u_price.png')
    b.close()
