from playwright.sync_api import sync_playwright
B='http://localhost:8123'; O='/home/claude/c/'
with sync_playwright() as p:
    br=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    def page(w,hh,sc=2):
        c=br.new_context(viewport={'width':w,'height':hh},device_scale_factor=sc,service_workers='block')
        def h(r):
            u=r.request.url
            if '/shop.html' in u: r.fulfill(content_type='text/html',body=open('/home/claude/dream-cake-builder-site/shop.html').read().replace('let CALF={q:','window.__ev=c=>eval(c);let CALF={q:',1))
            elif 'localhost:8123' in u or 'fonts.g' in u: r.continue_()
            else: r.abort()
        c.route('**/*',h); g=c.new_page(); g.on('pageerror',lambda e:print('ERR',str(e)[:160])); return g
    SEED="""(()=>{S.settings.biz='Sugar & Bloom Cakery';S.settings.autoSend=false;const y=new Date().getFullYear()+1,cake=ptype((S.types.find(t=>t.tiers)||{}).id);
      const mk=(n,d,title,price,paid,st)=>{const o={...blankOrder(),id:uid(),no:S.settings.nextNo++,customer:n,kind:'Order',status:st||'Confirmed',date:d,time:'14:00',eventId:(S.events[0]||{}).id,items:[{id:uid(),typeId:cake&&cake.id,typeName:title,qty:1,price,cost:'',tax:S.settings.defaultTax,opts:{},notes:''}]};o.payments=paid?[{id:uid(),amount:paid,date:isoD(new Date()),method:'Cash'}]:[];S.orders.push(o);return o};
      const t=isoD(new Date()),D=n=>t.slice(0,8)+n;
      window.OX=mk('Maya Thompson',D('19'),'3-Tier Peony Cake',640,320);mk('Jordan Ellis',D('18'),'Unicorn Cake',185,185);mk('Priya Nair',D('19'),'Lemon Drip Cake',120,60);mk('Sam Ortiz',D('22'),'Cloud Cupcakes',72,72);mk('Dana Whitlock',D('23'),'Gingerbread Cake',210,105);mk('Rosa Kim',D('23'),'Cookie Box',64,64);mk('Tess Monroe',D('31'),'Midnight Cake',260,130);save();render()})()"""
    S2=SEED.replace("save();render()})()","S.settings.maxDay=2;window.OY=mk('Maya Thompson',(new Date().getFullYear()+1)+'-01-16','3-Tier Peony Cake',640,320);save();render()})()")
    H="()=>document.querySelectorAll('.pph-btn,.pph-hi,#qfab,.dcb-fb,#toast,.toast,.cloudchip').forEach(e=>e.style.setProperty('display','none','important'))"
    g=page(1280,900); g.goto(B+'/shop.html#today'); g.wait_for_timeout(2500); g.evaluate('c=>window.__ev(c)',S2); g.wait_for_timeout(3500); g.evaluate('c=>window.__ev(c)',"go('calendar')"); g.wait_for_timeout(900); g.evaluate(H); g.locator('.cgrid').screenshot(path=O+'calfull.png')
    g=page(390,844,3); g.goto(B+'/shop.html#today'); g.wait_for_timeout(2500); g.evaluate('c=>window.__ev(c)',S2); g.wait_for_timeout(3500)
    g.evaluate("()=>{const b=document.createElement('button');b.dataset.a='openOrder';b.dataset.id=OY.id;document.getElementById('main').appendChild(b);b.click()}"); g.wait_for_timeout(900)
    g.evaluate("()=>{const b=[...document.querySelectorAll('.jbar .jbtn')].find(b=>b.textContent.trim().startsWith('Payments'));b&&b.click()}"); g.wait_for_timeout(700); g.evaluate(H)
    g.locator('#main .card:visible',has_text='Deposit to Book').first.screenshot(path=O+'pay.png')
    g.evaluate('c=>window.__ev(c)',"go('production')"); g.wait_for_timeout(700)
    for _ in range(5):
        if g.evaluate("/Jan 16/.test(document.getElementById('main').innerText)"): break
        g.locator('#main button:has-text("Next")').first.click(); g.wait_for_timeout(500)
    g.evaluate(H); g.wait_for_timeout(300); g.screenshot(path=O+'prod2.png')
    g=page(390,844,3); g.goto(B+'/index.html'); g.wait_for_timeout(2500); g.evaluate(H); g.screenshot(path=O+'home2.png')
    g=page(390,600,3); g.goto(B+'/request.html?shop=demo'); g.wait_for_timeout(2500); g.evaluate("()=>{const v={first:'Emma',last:'Rivers'};const i=document.querySelectorAll('#rf input[type=text],#rf input[type=email],#rf input[type=tel]');['Emma','Rivers','emma@example.com','(555) 201-3344'].forEach((x,k)=>{if(i[k]){i[k].value=x;i[k].dispatchEvent(new Event('input',{bubbles:true}))}});[...document.querySelectorAll('button')].find(b=>/Next/.test(b.textContent)).click()}"); g.wait_for_timeout(900); g.screenshot(path=O+'form2.png',full_page=True)
