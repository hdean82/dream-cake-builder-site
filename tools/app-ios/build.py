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

if OUT.exists(): shutil.rmtree(OUT)
OUT.mkdir(); (OUT/'studio.html').write_text(s,encoding='utf8')
for n in('index.html','app.css','app.js','api.js'): shutil.copy(SRC/n,OUT)
shutil.copytree(SRC/'fonts',OUT/'fonts'); shutil.copytree(SRC/'img',OUT/'img')
left=sorted(set(re.findall(r'#6d4bb5|#6d4aff|109\s*,\s*75\s*,\s*181',re.search(r'<style id="nxcss">.*?</style>',s,re.S).group(0),re.I)))
print('Built www/. Violet left in the Studio screens:',left or 'none')
