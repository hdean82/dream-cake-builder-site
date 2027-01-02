"""Builds the Dream Cake Studio app's own files into www/ (never committed, never on the website).
   python3 tools/app-ios/build.py
What goes in: the app's screens (src/) and the real Studio (studio-old.html + tools/studio-next), dressed in Blush Rose glass.
The website's own studio.html is never touched: the Studio is built in a temporary folder."""
import colorsys,json,pathlib,re,shutil,subprocess,sys,tempfile
HERE=pathlib.Path(__file__).resolve().parent; ROOT=HERE.parent.parent; SRC=HERE/'src'; OUT=HERE/'www'
rd=lambda p:p.read_text(encoding='utf8')

# ---- violet to blush rose, in the Studio's own screens only (never the cake colors, which live in the scripts)
def rose(r,g,b):
    h,l,s=colorsys.rgb_to_hls(r/255,g/255,b/255); H=h*360
    if not(178<=H<=320) or s<.1 or l<.2: return None
    if l>.9 and s<.35: return None                    # the pearl background and its soft grays stay
    if H<235 and not(l>.75 and s>.45): return None    # slate grays stay; only the pale rainbow rims turn rose
    if s<.16: return None
    if .42<l<.76 and s>.4 or l<=.42 and s>.3: return (0x8f,0x3a,0x54)   # picked words and rings: one rose, dark enough to read on white
    return tuple(round(x*255) for x in colorsys.hls_to_rgb(343/360,l,min(s,.62 if l>.6 else .38)))
def dress(css):
    def hx(m):
        v=m.group(2); t=rose(*(int(v[i:i+2],16) for i in(0,2,4)))
        return m.group(0) if t is None else m.group(1)+'%02x%02x%02x'%t
    def rg(m):
        t=rose(*(float(x) for x in m.group(2,3,4)))
        return m.group(0) if t is None else m.group(1)+','.join(map(str,t))+m.group(5)
    css=re.sub(r'(#|%23)([0-9a-fA-F]{6})(?![0-9a-fA-F])',hx,css)
    return re.sub(r'(rgba?\(\s*)([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(\s*[,)])',rg,css)

with tempfile.TemporaryDirectory() as t:
    T=pathlib.Path(t); (T/'tools').mkdir(); shutil.copytree(ROOT/'tools/studio-next',T/'tools/studio-next'); shutil.copy(ROOT/'studio-old.html',T)
    for n in('skin.css','idea.css'):
        p=T/'tools/studio-next'/n; p.write_text(dress(rd(p)),encoding='utf8')
    # an iPad gets the panel beside the cake (approved pictures), like a computer: only here, the website keeps its own sizes
    p=T/'tools/studio-next/skin.js'; j=rd(p)
    for x,y in(("PHQ=matchMedia('(max-width:820px) and (orientation:portrait),(max-width:820px) and (min-height:561px)')","PHQ=matchMedia('(max-width:699px) and (orientation:portrait),(max-width:699px) and (min-height:561px)')"),("PCQ=matchMedia('(min-width:821px) and (min-height:561px)')","PCQ=matchMedia('(min-width:700px) and (min-height:561px)')")):
        assert j.count(x)==1,x[:40]; j=j.replace(x,y)
    p.write_text(j,encoding='utf8')
    subprocess.run([sys.executable,str(T/'tools/studio-next/build.py')],check=True,stdout=subprocess.DEVNULL)
    s=rd(T/'studio.html')
def sw(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
# website-only pieces: the site menu, the sign-up door, Canva, the Home Screen helper
for n in('dcb-install','dcb-site','dcb-canva','dcb-trial','friend-fx'):
    s,k=re.subn(r'<script[^>]*src="/?assets/'+n+r'\.js[^"]*"[^>]*></script>','',s); assert k==1,(n,k)
# the app asks the Studio for its cakes through this small door
sw("window.__nx={BOARDS,","window.__nx={app:{list:()=>savedList(),save:q=>boxSave(q),pull:()=>cbPull(),saved:()=>CB.on,dirty:()=>unsavedWork(),get max(){return BOX_MAX},unpick:()=>selectItem(null),fresh:()=>newSid(),clean:d=>noCustomer(d),"
   "del:n=>{const l=savedList(),i=l.findIndex(z=>z.name===n);if(i<0)return false;const g=l.splice(i,1)[0];store.set('dcs-designs',l);cbDelete(g);return true}},BOARDS,")
s=s.replace('max-width:820px','max-width:699px').replace('max-width: 820px','max-width: 699px').replace('min-width:821px','min-width:700px').replace('min-width: 821px','min-width: 700px')
i=s.rindex('</body>')
s=s[:i]+'<style id="appcss">\n'+rd(SRC/'studio-app.css')+'</style>\n<script>\n'+rd(SRC/'studio-app.js')+'</script>\n'+s[i:]
s=s.replace('<head>','<head>\n<script>window.DCS_APP=1</script>',1)

# Save Photo: the iPad gave back a blank picture when a very large one was reloaded, so the cake is copied straight from the 3D view
sw("async function noteBar(src){const im=new Image();await new Promise((ok,no)=>{im.onload=ok;im.onerror=no;im.src=src});const w=im.naturalWidth,h=im.naturalHeight,","async function noteBar(src,cv){const im=cv||new Image();if(!cv)await new Promise((ok,no)=>{im.onload=ok;im.onerror=no;im.src=src});const w=cv?cv.width:im.naturalWidth,h=cv?cv.height:im.naturalHeight,")
sw("render();guides.forEach(o=>o.visible=true);{const u=R.domElement.toDataURL('image/png');$('#photoImg').src=u;$('#photoSave').disabled=true;noteBar(u)","render();let cp=document.createElement('canvas');cp.width=R.domElement.width;cp.height=R.domElement.height;cp.getContext('2d').drawImage(R.domElement,0,0);cp=window.__appCrop(cp);guides.forEach(o=>o.visible=true);{const u=cp.toDataURL('image/jpeg',.9);$('#photoImg').src=u;$('#photoSave').disabled=true;noteBar(u,cp)")
# iPad: the side panel gives back the room the clock takes
sw("innerHeight-180","innerHeight-180-(window.DCS_CUST?78:0)-(parseFloat(getComputedStyle(H).getPropertyValue('--up'))||0)")
# customers (studio.html?customer=1): the same Studio with no Piper, prices, baker tools or uploads, and a hand-picked set of decorations
sw("const cats=()=>{const top=","const CUST9=!!window.DCS_CUST,CUS9=()=>{if(CUS9.s)return CUS9.s;const S=new Set(['candles','numcandle','nametop','bunting','butterflies','goldleaf','sprinkles','macarons']);['fruit','flowers','piped','sweets','sparkle','choc','m_bows'].forEach(k=>{const c=N.DECOR_CATS.find(x=>x.key===k);if(c)c.items.filter(i=>N.DECOR[i]&&!N.DECOR[i].hidden&&!N.dead(i)).slice(0,36).forEach(i=>S.add(i))});[...PICKS,'mx_white_garden_rose','mx_coral_garden_rose','mx_burgundy_dahlia','mx_white_anemone','mx_olive_branch','blackberries','roses','mx_peony_blush','strawberries'].map(dk).forEach(k=>k&&S.add(k));return CUS9.s=S};const cats=()=>{if(CUST9)return[['','Popular'],['_recent','Used Lately'],['flowers','Flowers'],['fruit','Fruit'],['sweets','Sweets'],['sparkle','Sprinkles'],['choc','Chocolate'],['m_bows','Ribbons'],['piped','Piped']];const top=")
sw("const allDecs=()=>","const allDecs=()=>CUST9?CUS9().size:")
sw("const decList=()=>{","const decList=()=>CUST9?decList9().filter(k=>CUS9().has(k)):decList9(),decList9=()=>{")
sw("'Nothing by that name. Try one word, like rose or gold, or have Piper, our AI helper, make it.'","CUST9?'Nothing by that name. Try one word, like rose or gold.':'Nothing by that name. Try one word, like rose or gold, or have Piper, our AI helper, make it.'")
sw("function keepFirst(go){if(window.DCB_LOOK||","function keepFirst(go){if(window.DCS_CUST||window.DCB_LOOK||")
sw("window.__nx={app:{","window.__nx={app:{free:n=>{LOOK_FREE=n;window.__lookLeft=n},")
sw("ins.bottom=low9(hide)+look","ins.bottom=low9(hide)+(CUST9&&hide?66:0)+look"); sw(":{top:88+(strip?30:0),bottom:104+look",":{top:88+(strip?30:0),bottom:104+(CUST9?66:0)+look")
sw("const hide=shut&&c!=='deep';","const hide=shut&&c!=='deep'||CUST9&&c==='start';")
# nothing but our own code runs in the app: the 3D unpacker ships inside it instead of coming from another site
k=len(re.findall(r'https://unpkg\.com/three@0\.163\.0/examples/jsm/libs/draco/gltf/',s)); assert k,'draco'
s=s.replace('https://unpkg.com/three@0.163.0/examples/jsm/libs/draco/gltf/','/draco/')
# the Studio sits in a frame, where a phone does not tell it about the notch: the app passes the numbers in
s=re.sub(r'env\(\s*safe-area-inset-(top|right|bottom|left)\s*(?:,\s*[^()]*)?\)',r'var(--safe-\1,0px)',s)
s=s.replace('<script>window.DCS_APP=1</script>',"<script>window.DCS_APP=1;try{localStorage.setItem('dcs-tour','1')}catch(e){};if(/[?&]customer=1/.test(location.search)){window.DCS_CUST=window.DCS_GUEST=1;document.documentElement.classList.add('guest','dcscust');try{window.DCB_LOOK=parent.DCSApp.look()?1:0}catch(e){}window.DCBTrial={ask(){try{parent.DCSApp.full()}catch(e){}}}}window.__safe=()=>{try{const s=parent.DCSApp.safe();for(const k in s)document.documentElement.style.setProperty('--safe-'+k,s[k]+'px');document.documentElement.style.setProperty('--up',Math.max(0,s.top-8)+'px')}catch(e){}};__safe();addEventListener('resize',__safe)</script>",1)

if OUT.exists(): shutil.rmtree(OUT)
OUT.mkdir(); (OUT/'studio.html').write_text(s,encoding='utf8')
for n in('index.html','app.css','api.js'): shutil.copy(SRC/n,OUT)
a=rd(SRC/'app.js'); assert a.count('/*CUSTOMER*/')==1; (OUT/'app.js').write_text(a.replace('/*CUSTOMER*/',rd(SRC/'customer.js')),encoding='utf8')
if {'--customers','--demo','--demo-baker'}&set(sys.argv):
    # the customer side is built but our server is not ready for it: only test and demo builds show it
    i=rd(OUT/'index.html'); (OUT/'index.html').write_text(i.replace('<script src="api.js">','<script>window.DCS_CUSTOMERS=1</script>\n<script src="api.js">'),encoding='utf8')
shutil.copytree(SRC/'fonts',OUT/'fonts'); shutil.copytree(SRC/'img',OUT/'img')
shutil.copytree(SRC/'draco',OUT/'draco')
# every script and style the app can ask for ships inside it; pictures and 3D pieces come from our site once and stay on the phone (StudioViewController.swift)
def ship(rel):
    f=ROOT/'assets'/rel
    if f.is_file() and not(OUT/'assets'/rel).exists():
        (OUT/'assets'/rel).parent.mkdir(parents=True,exist_ok=True); shutil.copy(f,OUT/'assets'/rel)
        if f.suffix in('.js','.css'):
            for m in re.findall(r"""['"(]/?(?:\./)?(?:assets/)?([\w./-]+\.(?:js|css|woff2))""",rd(f)): ship(m)
for m in set(re.findall(r'/?assets/([\w./-]+\.(?:js|css|json|woff2))',s)): ship(m)
ship('dcb-auth.js')
if '--demo' in sys.argv or '--demo-baker' in sys.argv:
    # a pretend account that walks itself through the screens, for pictures on the cloud Mac. Never in a real build
    i=rd(OUT/'index.html'); (OUT/'index.html').write_text(i.replace('<script src="api.js">',('<script>window.DCS_BAKER=1</script>\n' if '--demo-baker' in sys.argv else '')+'<script src="demo.js"></script>\n<script src="api.js">'),encoding='utf8'); shutil.copy(SRC/'demo.js',OUT); print('*** DEMO BUILD, NOT FOR THE APP STORE ***')
if '--web' in sys.argv:
    # the private try-out copy on our website (folder app-preview on main): python3 build.py --customers --web, then copy www/ without assets/
    shutil.copy(SRC/'try.js',OUT); shutil.rmtree(OUT/'assets')
    i=rd(OUT/'index.html').replace('<head>','<head>\n<script src="try.js"></script>',1).replace('<script src="api.js"></script>','<script src="api.js"></script>\n<script>DCS_TRY(API)</script>')
    i=i.replace('<title>','<meta name="robots" content="noindex,nofollow">\n<meta name="apple-mobile-web-app-capable" content="yes">\n<meta name="mobile-web-app-capable" content="yes">\n<meta name="apple-mobile-web-app-title" content="Dream Cake Studio">\n<link rel="apple-touch-icon" href="icon.png">\n<title>',1)
    (OUT/'index.html').write_text(i,encoding='utf8')
    z=rd(OUT/'studio.html'); assert z.count("'/draco/")==1,z.count("'/draco/"); z=re.sub(r'((?:href|src)=")(?=(?:assets|lilac)/)',r'\1/',z); z=z.replace("'/draco/","'draco/").replace('<head>','<head>\n<script src="try.js"></script>',1); (OUT/'studio.html').write_text(z,encoding='utf8')
    from PIL import Image
    Image.open(HERE/'ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png').convert('RGB').resize((180,180),Image.LANCZOS).save(OUT/'icon.png')
print('In the app:',round(sum(f.stat().st_size for f in OUT.rglob('*') if f.is_file())/1e6,1),'MB')
left=sorted(set(re.findall(r'#6d4bb5|#6d4aff|109\s*,\s*75\s*,\s*181',re.search(r'<style id="nxcss">.*?</style>',s,re.S).group(0),re.I)))
print('Built www/. Violet left in the Studio screens:',left or 'none')
