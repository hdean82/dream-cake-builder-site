import os,re
from PIL import Image
F={'Elite':'special-elite','Brush':'caveat-brush','Abril':'abril-fatface','PF':'playfair-display','Lime':'limelight','Mono':'share-tech-mono','Marker':'permanent-marker'}
ff=''
for n,k in F.items():
    for w in ('400','700','900'):
        for st in ('normal','italic'):
            f=f'node_modules/@fontsource/{k}/files/{k}-latin-{w}-{st}.woff2'
            if os.path.exists(f): ff+=f"@font-face{{font-family:{n};font-weight:{w};font-style:{st};src:url({f})}}"
BASE=ff+'''*{box-sizing:border-box;margin:0}body{position:relative;overflow:hidden;width:1080px;font-family:"DM Sans"}main{position:absolute;left:70px;right:70px;display:flex;flex-direction:column;justify-content:space-between;align-items:flex-start;text-wrap:balance}main>*{flex:none;max-width:100%}
img{display:block}.t{font:900 108px/.98 Montserrat;letter-spacing:-.035em}.s{font:600 42px/1.3 "DM Sans"}.k{font:700 28px/1.2 Montserrat;letter-spacing:.13em;text-transform:uppercase}.c{text-align:center;align-self:center}.full{width:100%}
.ui{border-radius:18px;overflow:hidden;box-shadow:0 34px 60px -26px #000a;background:#fffafc}.ui img{width:100%}.ui .u{height:46px;background:#f4e6ee;font:600 21px/46px "DM Sans";color:#7b4a66;padding:0 22px}
.ph{border:13px solid #1c0f18;border-radius:54px;overflow:hidden;background:#fff;box-shadow:0 34px 60px -26px #000a}.ph img{width:100%}
.rows{width:100%;display:flex;flex-direction:column;gap:16px}.rows>div{display:flex;gap:26px;align-items:center;background:#fff;color:#231a1e;border-radius:16px;padding:22px 30px;font:600 38px/1.2 "DM Sans"}.rows b{font-weight:800;flex:none}.rows span{flex:1}.rows em{font-style:normal;font-weight:800;flex:none}
.logo{position:absolute;left:70px;bottom:52px;background:#fff;padding:10px 18px;border-radius:10px}.logo img{height:52px}.ft{position:absolute;right:70px;bottom:70px;font:700 31px Montserrat}.beta{font:800 40px Montserrat;padding:20px 32px;border-radius:12px}
main>.rows{flex:1 1 auto;margin:44px 0 30px}main>.rows>div{flex:1}
.hb{display:flex;align-items:center;gap:34px}'''
D={}
MP={}
def ui(i,w=940,url='dreamcakebuilder.com',h=None,rot=0): return f'<div class="ui c" style="width:{w}px;transform:rotate({rot}deg)"><div class="u">{url}</div><div style="{f"height:{h}px;overflow:hidden" if h else ""}"><img src="{i}"></div></div>'
def ph(i,w=420,h=830): return f'<div class="ph" style="width:{w}px;height:{h}px"><img src="{i}"></div>'
def T(x,z=108,e=''): return f'<div class="t" style="font-size:{z}px;{e}">{x}</div>'
def P(x,e=''): return f'<div class="s" style="{e}">{x}</div>'
def K(x,e=''): return f'<div class="k" style="{e}">{x}</div>'
def R(L,e=''): return '<div class="rows" style="'+e+'">'+''.join('<div>'+''.join(x)+'</div>' for x in L)+'</div>'
def B(bg,fg): return f'<div class="beta" style="background:{bg};color:{fg}">Join the Beta</div>'
SMP='<span style="font:500 26px \'DM Sans\';opacity:.75">Sample {} shown.</span>'
def deck(k,css,slides,feet,story): D[k]=(css,slides,feet,story)
def render(keys=None,q=93):
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--allow-file-access-from-files'])
        pgs={h:b.new_page(viewport={'width':1080,'height':h}) for h in (1350,1920)}
        for k in keys or D:
            css,sl,feet,st=D[k]
            for i,h in enumerate(sl+[st]):
                last=i==len(sl); H=1920 if last else 1350
                body=f'<main style="top:200px;bottom:290px;align-items:center;text-align:center">{h}<div style="display:flex;align-items:center;gap:34px;text-align:left"><img src="{MP.get(k,'m0')}.png" style="height:270px"><div style="font:800 46px/1.25 Montserrat">Join the beta at<br>dreamcakebuilder.com</div></div></main>' if last else f'<main style="top:70px;bottom:170px">{h}</main><div class="logo"><img src="logo.png"></div><div class="ft">{feet[i]}</div>'
                open('_s.html','w').write(f'<!doctype html><meta charset="utf-8"><style>{BASE}{css}body{{height:{H}px}}</style><body>{body}</body>')
                g=pgs[H]; g.goto('file://'+os.getcwd()+'/_s.html'); g.evaluate('document.fonts.ready'); g.wait_for_timeout(120)
                o=g.evaluate("""()=>{const m=document.querySelector('main'),K=[...m.children].filter(e=>getComputedStyle(e).position!=='absolute'),H=m.clientHeight;let z=1;const need=()=>K.reduce((a,e)=>a+(e.classList.contains('rows')?[...e.children].reduce((x,c)=>x+Math.max(84,c.scrollHeight)*1+14,0):e.getBoundingClientRect().height),0)+24*(K.length-1);while(need()>H&&z>.6){z-=.02;K.forEach(e=>e.style.zoom=z)}const W=K.map((e,i)=>[i,e.getBoundingClientRect(),e.scrollWidth-e.clientWidth]).filter(([i,r,x])=>r.right>1075||r.left<5||x>6).map(x=>'wide'+x[0]);return (z<.9?'zoom'+z.toFixed(2)+' ':'')+W.join()}""")
                n=f'{k}-{"story" if last else i+1}'
                if o: print('CHECK',n,o)
                g.screenshot(path=f'out/{n}.jpg',type='jpeg',quality=q)
        b.close()
def sheet(keys,name):
    c=Image.new('RGB',(5*440,len(keys)*560),'#ddd')
    for r,k in enumerate(keys):
        for i in range(4): c.paste(Image.open(f'out/{k}-{i+1}.jpg').resize((430,538)),(i*440,r*560))
        c.paste(Image.open(f'out/{k}-story.jpg').resize((302,538)),(4*440+60,r*560))
    c.save(name)
