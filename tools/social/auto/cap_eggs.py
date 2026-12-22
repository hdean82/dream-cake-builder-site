from playwright.sync_api import sync_playwright
O='/home/claude/soc26/'
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=b.new_page(viewport={'width':430,'height':1500},device_scale_factor=2); er=[]
    pg.on('pageerror',lambda e:er.append(str(e)[:200]))
    pg.route('**/*supabase*/**',lambda r:r.abort())
    pg.goto('http://localhost:8099/shop-cap.html',wait_until='domcontentloaded'); pg.wait_for_timeout(3000)
    ev=lambda c: pg.evaluate("c=>window.__e(c)",c)
    ev("S.settings.biz='Sugar & Bloom Cakery';S.settings.dotAI=false;CLOUD.state='off'")
    ev("""(()=>{const add=(n,sz,u,pr,oh,lo)=>{const g={id:uid(),name:n,size:sz,unit:u,price:pr,onHand:oh,low:lo};S.ingredients.push(g);return g.id};
    S.ingredients=[];S.recipes=[];
    const r={id:uid(),name:'Vanilla Butter Cake',category:'Cakes',yield:'two 8-inch layers',servings:24,lines:[
     {ingId:add('Cake Flour',2,'lb',4.5,1,''),amount:.75,unit:'lb'},{ingId:add('Granulated Sugar',4,'lb',3.6,6,''),amount:.9,unit:'lb'},
     {ingId:add('Unsalted Butter',1,'lb',5,0,''),amount:.5,unit:'lb'},{ingId:add('Eggs',12,'each',4,3,6),amount:4,unit:'each'},
     {ingId:add('Whole Milk',16,'cup',4.2,0,''),amount:1,unit:'cup'},{ingId:add('Vanilla Extract',12,'tsp',7,40,''),amount:2,unit:'tsp'}]};
    const f={id:uid(),name:'Vanilla Buttercream',category:'Frosting',lines:[{ingId:add('Powdered Sugar',2,'lb',3.2,0,''),amount:2,unit:'lb'},{ingId:S.ingredients[2].id,amount:1,unit:'lb'}]};
    S.recipes.push(r,f);
    const d=k=>{const x=new Date();x.setDate(x.getDate()+k);return x.toISOString().slice(0,10)};
    const mk=(no,first,last,day,b)=>({...blankOrder(),id:uid(),no,kind:'Order',status:'Confirmed',customer:first+' '+last,first,last,date:d(day),time:'10:00',handoff:'Pickup',items:[{id:uid(),typeId:S.types[0].id,typeName:'Cakes',qty:1,price:120,opts:{},recipes:[{id:r.id,batches:b},{id:f.id,batches:1}],notes:''}]});
    S.orders=[mk(1088,'Dana','Whitfield',2,2),mk(1091,'Marisol','Vega',4,1.5),mk(1094,'Jordan','Price',5,1)];
    route='shopping';render()})()""")
    pg.wait_for_timeout(800); print(er)
    ev("document.querySelector('details.shhave').open=true")
    pg.wait_for_timeout(300)
    t=pg.locator('main h1').bounding_box(); e=pg.locator('details.shhave').bounding_box()
    pg.screenshot(path=O+'shop_list.png',clip={'x':0,'y':t['y']-14,'width':430,'height':e['y']+e['height']-t['y']+30})
    b.close()
