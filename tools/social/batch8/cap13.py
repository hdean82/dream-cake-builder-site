from playwright.sync_api import sync_playwright
O='/home/claude/soc10/'
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=b.new_page(viewport={'width':1100,'height':1500},device_scale_factor=2)
    pg.route('**/*supabase*/**',lambda r:r.abort())
    pg.goto('http://localhost:8099/shop-cap.html',wait_until='domcontentloaded'); pg.wait_for_timeout(3000)
    ev=lambda c: pg.evaluate("c=>window.__e(c)",c)
    ev("S.settings.biz='Sugar & Bloom Cakery';CLOUD.state='off'")
    ev("""(()=>{const mk=(n,nm,f,l,d,t,pr,st)=>Object.assign(blankOrder(),{id:'d'+n,no:n,kind:'Order',status:st,customer:nm,first:f,last:l,date:d,time:t,handoff:'Pickup',items:[{id:'i1',typeId:S.types[0].id,typeName:'Cakes',qty:1,price:pr,opts:{},tiers:[2,0].map(s=>({opts:{Sizes:S.types[0].groups[0].items[s],Shapes:'Round',Flavors:'Vanilla'},notes:''})),notes:''}]});S.orders=[mk(1101,'Jordan Ellis','Jordan','Ellis','2026-12-18','14:00',180,'Confirmed'),mk(1102,'Maya Thompson','Maya','Thompson','2026-12-19','11:00',240,'Confirmed'),mk(1103,'Sam Ortiz','Sam','Ortiz','2026-12-22','10:00',150,'Confirmed'),mk(1104,'Dana Whitlock','Dana','Whitlock','2026-12-23','13:00',320,'Confirmed'),mk(1105,'Tess Monroe','Tess','Monroe','2026-12-24','09:00',210,'Confirmed')];route='orders';render()})()""")
    pg.wait_for_timeout(800); pg.screenshot(path=O+'_orders_full.png')
    ev("route='today';render()"); pg.wait_for_timeout(800); pg.screenshot(path=O+'_today_full.png'); ev("route='customers';render()"); pg.wait_for_timeout(800); pg.screenshot(path=O+'_cust_full.png')
    b.close()
