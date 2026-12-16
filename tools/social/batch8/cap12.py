from playwright.sync_api import sync_playwright
O='/home/claude/soc10/'
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=b.new_page(viewport={'width':700,'height':1700},device_scale_factor=2)
    pg.route('**/*supabase*/**',lambda r:r.abort())
    pg.goto('http://localhost:8099/shop-cap.html',wait_until='domcontentloaded'); pg.wait_for_timeout(3000)
    ev=lambda c: pg.evaluate("c=>window.__e(c)",c)
    def box(html,w,name):
        ev("(()=>{const o=document.getElementById('capbox');o&&o.remove();const d=document.createElement('div');d.id='capbox';d.style.cssText='position:absolute;left:0;top:0;width:%dpx;padding:16px;background:#fffafc;z-index:99999';d.innerHTML=%s;document.body.appendChild(d)})()"%(w,html))
        pg.wait_for_timeout(600); pg.locator('#capbox').screenshot(path=O+name+'.png',timeout=5000)
    ev("S.settings.biz='Sugar & Bloom Cakery';CLOUD.state='off'")
    ev("""draft=Object.assign(blankOrder(),{id:'demo4',no:1090,kind:'Order',status:'Confirmed',customer:'Dana Whitfield',first:'Dana',last:'Whitfield',date:'2026-12-24',time:'10:00',handoff:'Pickup',items:[{id:'i1',typeId:S.types[0].id,typeName:'Cakes',qty:1,price:640,opts:{},tiers:[2,0].map(s=>({opts:{Sizes:S.types[0].groups[0].items[s],Shapes:'Round',Flavors:'Vanilla'},notes:''})),notes:''}]});S.orders=[draft]""")
    box('JSON.stringify(payTop(draft))'.replace('JSON.stringify(','(').replace(')','')+'',600,'p_pay0') if False else None
    html=ev("payTop(draft)")
    box(repr(html).replace("'",'`') if False else "`"+html.replace('`','\\`')+"`",600,'p_pay_unpaid')
    b.close()
