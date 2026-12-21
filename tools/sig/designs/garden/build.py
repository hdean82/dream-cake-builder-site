# Painted Garden: phone and computer pages drawn on their own. python3 build.py && node shot.js
S='../../../../assets/stock/'
base='''<!DOCTYPE html><meta charset=utf-8><meta name=viewport content="width=device-width"><link rel=stylesheet href="https://fonts.googleapis.com/css2?family=Rosarivo:ital@0;1&family=Figtree:wght@400;500;600&display=block"><style>
:root{--g:#41553d;--d:#22351f;--i:#fffdf7;--b:#f8d9d3;--s:#d9e7ea;--y:#fbefc4;--l:#d5dfc6}
*{box-sizing:border-box;margin:0}body{font:400 17px/1.5 Figtree;color:var(--g);background:var(--i);overflow-x:clip;-webkit-font-smoothing:antialiased}
section,footer{position:relative}h1,h2,h3,.r{font-family:Rosarivo;font-weight:400;letter-spacing:-.022em;line-height:1.08;text-wrap:balance}p{text-wrap:pretty}
img{display:block}.ph{object-fit:cover;border-radius:4px;position:absolute}.a{position:absolute}u{text-underline-offset:5px;font-weight:600}
.bt{height:56px;border-radius:6px;background:var(--b);color:var(--g);display:flex;align-items:center;justify-content:center;font:400 19px Rosarivo;padding:0 30px;white-space:nowrap}
.bt.k{background:var(--g);color:var(--i)}
.cap{position:absolute;font:400 20px/1.2 Rosarivo;white-space:nowrap}
.pet path{stroke:var(--i);stroke-width:3}.mk{position:relative;background:var(--i);border-radius:5px;color:var(--g)}
.mk:after{content:'';position:absolute;left:var(--x,50%);top:100%;width:13px;margin-left:-6px;height:var(--st);background:linear-gradient(90deg,#b98f63,#d9b58a 55%,#b98f63)}
.in{height:54px;border-radius:6px;background:var(--i);color:#5c6b57;display:flex;align-items:center;padding:0 16px;font-size:17px;justify-content:space-between}
@@</style>'''
import math
COL=[('Pink','#f3a9b4'),('Yellow','#f7dc84'),('White','#f4efe4'),('Green','#a9c08f'),('Lilac','#c6b3dd'),('Chocolate','#7a4f3a')]
def flower(w,on):
    o=''
    for i,(n,c) in enumerate(COL):
        k=i*60; big=1.1 if i==on else 1
        o+=f'<g transform="rotate({k}) scale({big})"><path d="M0 -34C-52 -62 -66 -128 -34 -160C-20 -172 -8 -166 0 -156C8 -166 20 -172 34 -160C66 -128 52 -62 0 -34Z" fill="{c}"/><path d="M0 -34C-52 -62 -66 -128 -34 -160C-20 -172 -8 -166 0 -156C8 -166 20 -172 34 -160C66 -128 52 -62 0 -34Z" fill="url(#pg)" style="stroke:none"/><path d="M0 -44V-92M-9 -52C-22 -74 -30 -92 -32 -116M9 -52C22 -74 30 -92 32 -116" fill=none style="stroke:#41553d;stroke-opacity:.16;stroke-width:1.4;stroke-linecap:round"/></g>'
    for i,(n,c) in enumerate(COL):
        a=math.radians(i*60-90);r=122 if i==on else 112
        o+=f'<text x="{r*math.cos(a):.0f}" y="{r*math.sin(a)+6:.0f}" text-anchor="middle" font-family="Rosarivo" font-size="{19 if i==on else 16}" fill="{"#fffdf7" if n=="Chocolate" else "#41553d"}">{n}</text>'
    return f'<svg class=pet width={w} viewBox="-185 -185 370 370"><defs><radialGradient id=pg gradientUnits=userSpaceOnUse cx=0 cy=0 r=175><stop offset=.15 stop-color="#5a3b2a" stop-opacity=.34 /><stop offset=.55 stop-color="#5a3b2a" stop-opacity=0 /><stop offset=.8 stop-color="#fff" stop-opacity=0 /><stop offset=1 stop-color="#fff" stop-opacity=.4 /></radialGradient></defs>{o}<circle r=36 fill="#f0c24b" stroke="#fffdf7" stroke-width=4 /></svg>'
FL=[('Vanilla Bean','Light and fluffy'),('Chocolate Fudge','Rich, dark and moist'),('Strawberry Cream','Fresh berries'),('Lemon Sunshine','Lemon in every layer'),('Red Velvet','A hint of cocoa'),('Blueberry','With lemon curd')]
Q=[('How far ahead?','Two to four weeks for most cakes. A few months for weddings.'),('Do you deliver?','Yes, in town, for a small fee. Or pick it up.'),('What does it cost?','Cakes start at $75. You see your exact price before you pay.'),('How do I save my date?','Approve your quote and pay the deposit.')]
R='“This is where your happy customers’ words show up.”'
arr='<svg width=20 height=20 viewBox="0 0 20 20" fill=none stroke=currentColor stroke-width=1.6><rect x=2.5 y=4 width=15 height=13 rx=2 /><path d="M2.5 8h15M6.5 2v4M13.5 2v4"/></svg>'

# ---------- phone ----------
P='''
.hero{height:844px;overflow:hidden}.col{padding:72px 24px 80px;text-align:center}.col h2,.path h2,.bed h2,.mks h2{font-size:42px}
.wr{height:600px;background:var(--s);overflow:hidden;text-align:center}.path{height:2110px;overflow:hidden}.bed{background:var(--b);padding:68px 0 0;text-align:center}
.row{display:grid;grid-template-columns:repeat(3,1fr);height:236px;position:relative;padding:0 10px}.row div{position:relative;overflow:hidden}.row img{position:absolute;bottom:0;left:50%;transform:translateX(-50%);height:var(--h)}
.gr{background:var(--g);color:var(--i);display:grid;grid-template-columns:repeat(3,1fr);padding:15px 10px 17px;font:400 17px/1.15 Rosarivo;position:relative}
.me{height:826px;overflow:hidden}.mks{background:var(--y);padding:70px 24px 0;--st:54px}.mks .mk{padding:20px 22px 21px;margin-bottom:18px}.mks .mk:after{display:none}.post{position:absolute;top:-26px;bottom:-80px;width:15px;border-radius:4px 4px 0 0;background:linear-gradient(90deg,#b98f63,#d9b58a 55%,#b98f63)}.mks h3{font-size:25px;margin-bottom:7px}
.end{background:var(--d);color:var(--i);padding:76px 24px 0;overflow:hidden}
'''
def bed(a,b,hs):
    r=''.join(f'<div style="--h:{h}px"><img src=img/f{i}.webp></div>' for i,h in zip(range(a,b),hs))
    return f'<div class=row>{r}</div><div class=gr>'+''.join(f'<span>{FL[i][0].replace(" ","<br>")}</span>' for i in range(a,b))+'</div>'
VG=[('strawberry-bows','Strawberry Bows',.13),('sweet-pea','Sweet Pea',.25),('lemon-grove','Lemon Grove',.39),('sweet-pea-swags','Sweet Pea Swags',.55),('pastel-cupcakes','Seven Swirls',.735),('thatched-cottage','The Cottage',.855)]
phone=base.replace('@@',P)+f'''
<section class=hero><div class=a style="left:24px;right:24px;top:22px;display:flex;justify-content:space-between;font:17px Rosarivo"><span>Cakes</span><span>Menu</span></div>
<h1 class=a style="left:0;right:0;top:70px;font-size:50px;line-height:1.06;text-align:center">Sugar &amp; Bloom<br>Cakery</h1><img class=ph src=img/white.webp style="left:52px;top:206px;width:286px;height:430px">
<div class=a style="left:0;right:0;bottom:0;height:151px;background:var(--g)"></div><img class=a src=img/garden.webp style="left:-36px;width:462px;bottom:150px">
<div class=a style="left:0;right:0;bottom:98px;text-align:center;color:var(--i);font:19px/1.3 Rosarivo">Cakes with real pressed flowers</div><div class="a bt" style="left:24px;right:24px;bottom:26px">Request a Cake</div></section>
<section class=col><h2>What color is<br>the party?</h2><div style="margin:26px -10px 22px;display:grid;place-items:center">{flower(352,1)}</div>
<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;text-align:left">{''.join(f'<div><img src={S}{k}.webp style="width:100%;height:208px;object-fit:cover;border-radius:4px;object-position:50% 60%"><div class=r style="font-size:19px;margin-top:10px">{t}</div></div>' for k,t in [('lemon-grove','Lemon Grove'),('bunny-meadow','Bunny Meadow')])}</div><p style="margin-top:24px"><u>See 4 Yellow Cakes</u></p></section>
<section class=wr><img class=a src=img/wreath.webp style="left:-24px;top:24px;width:438px;height:552px"><div class=a style="left:76px;right:76px;top:50%;transform:translateY(-50%)"><p class=r style="font-size:28px;line-height:1.2">{R}</p><p style="margin-top:16px;font-size:16px">Sample Review<br>Wedding Cake</p></div></section>
<section class=path><h2 class=a style="left:24px;top:62px">Fresh cut</h2>
{''.join(f'<img class=ph src={S}{k}.webp style="left:{0 if i%2==0 else 196}px;top:{int(130+f*1800-128)}px;width:194px;height:256px;border-radius:0"><div class=cap style="{"left:9px;letter-spacing:-.03em" if i==0 else "left:14px" if i%2==0 else "right:14px"};top:{int(130+f*1800+(-158 if i==1 else 136))}px;font-size:19px">{t.replace(" ","<br>",1) if i==0 else t}</div>' for i,(k,t,f) in enumerate(VG))}<img class=a src=img/vine.webp style="left:-99px;top:130px;width:600px;height:1800px;max-width:none">
<div class="a bt k" style="left:24px;right:24px;bottom:64px">See All 12 Cakes</div></section>
<section class=bed><h2>Pick a flavor</h2><p style="margin:12px 24px 10px">Every one is baked from scratch.</p>{bed(0,3,[212,190,222])}{bed(3,6,[196,222,204])}<div style="background:var(--g);color:var(--i);padding:8px 24px 40px"><u>All Flavors and Fillings</u></div></section>
<section class=me><img class=ph src=img/maker.webp style="inset:0;width:100%;height:520px;border-radius:0;object-position:50% 60%"><div class=a style="left:0;right:0;top:500px;bottom:0;background:var(--l)"></div><img class=a src=img/garden.webp style="left:-8px;width:406px;top:232px;transform:scaleX(-1)">
<div class=a style="left:24px;right:24px;top:540px"><h2 style="font-size:42px">I’m Maya</h2><p style="margin:14px 0 18px;font-size:18px">I started baking for my kids’ birthdays and never stopped. Today I make cakes for families all over town, and every design starts with your story.</p><u>Read My Story</u></div></section>
<section class=mks><h2 style="margin-bottom:52px">Good to know</h2><div style="position:relative"><i class=post style="left:52px"></i><i class=post style="right:52px"></i>{''.join(f'<div class=mk style="--x:{x}%;--bx:-{x*5}px"><h3>{q}</h3><p>{a}</p></div>' for x,(q,a) in zip((26,72,34,66),Q))}</div><div style="height:196px;margin:0 -24px;position:relative;overflow:hidden"><img src=img/hedge.webp class=a style="left:-190px;width:640px;max-width:none;bottom:0"></div></section>
<footer class=end><h2 style="font-size:50px">Let’s grow<br>a cake</h2><p style="margin:16px 0 22px;font-size:18px">Pick your date and tell me about the cake.</p><div class=in>Event date {arr}</div><div class=bt style="margin:12px 0 0">Request a Cake</div>
<div style="height:330px;position:relative"><img class=a src=img/garden.webp style="left:-60px;width:462px;bottom:0;filter:brightness(.62) saturate(.85) hue-rotate(-8deg)"></div>
<div style="margin:0 -24px;background:#16240f;padding:24px 24px 30px;position:relative;font-size:16px;line-height:2.1"><div class=r style="font-size:27px;margin-bottom:8px">Sugar &amp; Bloom</div><div style="display:grid;grid-template-columns:1fr 1fr"><span>Cakes</span><span>Flavors &amp; Prices</span><span>About</span><span>Reviews</span></div></div></footer>'''

# ---------- computer ----------
C='''
h2{font-size:64px}.hero{height:900px;overflow:hidden}.nav{position:absolute;z-index:3;left:56px;right:56px;top:28px;display:flex;justify-content:space-between;align-items:center;font:18px Rosarivo}
.fig{position:absolute}.fig .r{font-size:22px;margin-top:12px}
.bed{background:var(--b);height:790px;overflow:hidden}.bed .f{position:absolute;bottom:92px;transform:translateX(-50%)}.bed .n{position:absolute;bottom:22px;width:210px;margin-left:-105px;text-align:center;color:var(--i)}
.mks{background:var(--y);overflow:hidden;height:620px;--x:50%}.mks .mk{position:absolute;width:290px;padding:24px 26px 26px}.mks h3{font-size:26px;margin-bottom:8px}
'''
hs=[470,410,500,430,486,420]
mk=[(56,230,150),(402,150,238),(748,250,120),(1094,170,200)]
desk=base.replace('@@',C)+f'''
<section class=hero><div class=nav><span style="display:flex;gap:34px"><span>Cakes</span><span>Flavors</span><span>About</span></span><span class=bt style="height:48px;background:var(--g);color:var(--i);font-size:17px;padding:0 22px">Request a Cake</span></div>
<img class=ph src=img/wide.webp style="left:560px;top:0;width:880px;height:760px;border-radius:0;object-position:42% 40%"><div class=a style="left:560px;top:0;width:880px;height:130px;background:linear-gradient(#fffdf7cc,#fffdf700)"></div>
<h1 class=a style="left:56px;top:138px;font-size:112px;line-height:1.13">Sugar<br>&amp; Bloom</h1><p class="a r" style="left:60px;top:418px;font-size:27px;line-height:1.3">Cakes with real<br>pressed flowers</p>
<div class=a style="left:0;right:0;bottom:0;height:56px;background:var(--g)"></div><img class=a src=img/hedge.webp style="left:0;width:1440px;bottom:55px"></section>
<section style="height:780px"><div class=a style="left:56px;top:96px">{flower(590,1)}</div><div class=a style="left:744px;top:120px;right:56px"><h2>What color is<br>the party?</h2><div style="display:flex;gap:20px;margin-top:40px">{''.join(f'<div style="width:{w}px"><img src={S}{k}.webp style="width:100%;height:340px;object-fit:cover;border-radius:4px;object-position:50% 60%"><div class=r style="font-size:21px;margin-top:12px">{t}</div></div>' for k,t,w in [('lemon-grove','Lemon Grove',330),('bunny-meadow','Bunny Meadow',270)])}</div></div></section>
<section style="height:760px;background:var(--s);overflow:hidden"><img class=a src=img/wreath.webp style="left:50%;top:50%;width:600px;height:880px;transform:translate(-50%,-50%) rotate(90deg)"><div class=a style="left:50%;top:50%;width:540px;transform:translate(-50%,-50%);text-align:center"><p class=r style="font-size:44px;line-height:1.16">{R}</p><p style="margin-top:20px">Sample Review, Wedding Cake</p></div></section>
<section style="height:1090px;overflow:hidden"><h2 class=a style="left:56px;top:84px">Fresh cut</h2><u class=a style="right:56px;top:118px;font-size:18px">See All 12 Cakes</u>
{''.join((lambda x,up:f'<img class=ph src={S}{k}.webp style="left:{x-125}px;top:{284 if up else 650}px;width:250px;height:330px"><div class=cap style="left:{x-125}px;width:250px;text-align:center;font-size:22px;top:{246 if up else 992}px">{t}</div>')(int(1440*(1-f)),i%2==0) for i,(k,t,f) in enumerate(VG))}<img class=a src=img/vine.webp style="left:50%;top:632px;width:500px;height:1500px;transform:translate(-50%,-50%) rotate(90deg)"></section>
<section class=bed><h2 class=a style="left:56px;top:76px">Pick a flavor</h2><p class=a style="right:56px;top:112px;font-size:18px"><u>All Flavors and Fillings</u></p><div class=a style="left:0;right:0;bottom:0;height:94px;background:var(--g)"></div>
{''.join(f'<img class=f src=img/f{i}.webp style="left:{130+i*236}px;height:{hs[i]}px"><div class=n style="left:{130+i*236}px"><div class=r style="font-size:21px">{FL[i][0]}</div><div style="font-size:16px">{FL[i][1]}</div></div>' for i in range(6))}</section>
<section style="height:800px;background:var(--l);overflow:hidden"><img class=ph src=img/maker.webp style="right:0;top:0;width:700px;height:800px;border-radius:0;object-position:50% 62%"><div class=a style="left:56px;top:130px;width:560px"><h2 style="font-size:88px">I’m Maya</h2><p style="font-size:21px;margin:26px 0 24px;width:500px">I started baking for my kids’ birthdays and never stopped. Today I make cakes for families all over town, and every design starts with your story.</p><u style="font-size:18px">Read My Story</u></div><img class=a src=img/hedge.webp style="left:0;width:1100px;bottom:-60px;clip-path:inset(0 360px 0 0)"></section>
<section class=mks><h2 class=a style="left:56px;top:60px;font-size:60px">Good to know</h2>{''.join(f'<div class=mk style="left:{x}px;top:{y}px;--st:{k+60}px"><h3>{q}</h3><p>{a}</p></div>' for (x,y,k),(q,a) in zip(mk,Q))}<div class=a style="left:0;right:0;bottom:0;height:60px;background:var(--g)"></div></section>
<footer style="height:720px;background:var(--d);color:var(--i);overflow:hidden"><h2 class=a style="left:0;right:0;top:92px;text-align:center;font-size:92px">Let’s grow a cake</h2><div class=a style="left:50%;top:232px;width:600px;margin-left:-300px;z-index:2;display:flex;gap:12px"><div class=in style="flex:1">Event date {arr}</div><div class=bt>Request a Cake</div></div>
<img class=a src=img/hedge.webp style="left:0;width:1440px;bottom:0;transform:scaleX(-1);filter:brightness(.62) saturate(.85) hue-rotate(-8deg)">
<div class=a style="left:0;right:0;bottom:0;height:72px;background:#16240f;padding:0 56px;display:flex;justify-content:space-between;align-items:center"><span class=r style="font-size:24px">Sugar &amp; Bloom</span><span style="display:flex;gap:30px;font-size:16px"><span>Cakes</span><span>Flavors &amp; Prices</span><span>About</span><span>Reviews</span></span></div></footer>'''
open('phone.html','w').write(phone);open('desk.html','w').write(desk)
