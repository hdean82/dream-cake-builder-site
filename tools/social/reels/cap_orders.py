import json,datetime
from playwright.sync_api import sync_playwright
d=json.load(open('state.json'))
base=d['orders'][3]; T=d['orders'][0]['items'][0]['typeId']
def mk(id,no,name,email,notes,itemnote,price,**kw):
    o=json.loads(json.dumps(base)); o.update(id=id,no=no,customer=name,email=email,phone='(555) 010-0144',kind='Quote',status='Quote sent',date='2027-01-09',time='14:00',notes=notes,sample=False,issued='2026-12-18',expiryDays=7,payments=[])
    o['items']=[{"id":id+"i","typeId":T,"typeName":"Cakes","qty":1,"price":price,"cost":"","tax":"none","notes":itemnote,"opts":{},"taxRate":0,"taxName":"No Tax"}]
    o.update(kw); return o
a=mk('qnuts1',1005,'Jenna Brooks','jenna@example.com','Please no nuts!! My son is allergic 🙏','2-tier dinosaur birthday cake, chocolate',185)
gq=mk('qghost1',1006,'Tasha Reed','tasha@example.com','','Two-tier floral baby shower cake',240,issued='2026-12-08',expiryDays=5,approval={"status":"approved","at":"2026-12-09T15:00:00Z","name":"Tasha Reed"},deposit=120,date='2027-01-16')
d['orders']+= [a,gq]
d['settings']['bizName']=d['settings'].get('bizName') or ''
st=json.dumps(d)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    c=b.new_context(viewport={'width':430,'height':900},device_scale_factor=2)
    c.add_init_script("if(!sessionStorage.getItem('seeded')){localStorage.setItem('dcs-shop-v1',"+json.dumps(st)+");sessionStorage.setItem('seeded','1')}localStorage.setItem('pph-hi','1');")
    g=c.new_page(); er=[]; g.on('pageerror',lambda e:er.append(str(e)))
    g.route('**/dcb-trial.js*',lambda r:r.fulfill(status=200,content_type='application/javascript',body=''))
    g.add_style_tag
    g.goto('http://localhost:8765/shop.html#order=qnuts1',wait_until='load'); g.wait_for_timeout(5000)
    g.add_style_tag(content='.pph-btn,.dcb-bug,.qa,.fab{display:none!important}')
    g.screenshot(path='n1.png')
    try:
        g.locator('details.readycard summary').first.click(); g.wait_for_timeout(800)
        el=g.locator('details.readycard').first; el.scroll_into_view_if_needed(); g.wait_for_timeout(300)
        g.screenshot(path='n2.png'); el.screenshot(path='n2card.png')
    except Exception as e: print('dot',e)
    g.goto('http://localhost:8765/shop.html#order=qghost1',wait_until='load'); g.wait_for_timeout(6000)
    g.add_style_tag(content='.pph-btn,.dcb-bug,.qa,.fab{display:none!important}')
    g.screenshot(path='h1.png')
    g.goto('http://localhost:8765/shop.html#bake',wait_until='load'); g.wait_for_timeout(4000)
    g.add_style_tag(content='.pph-btn,.dcb-bug,.qa,.fab{display:none!important}')
    g.screenshot(path='b1.png')
    print(er[:4])
    b.close()
