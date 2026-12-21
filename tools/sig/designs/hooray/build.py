import math
def poly(n,a,b):
    p=[]
    for i in range(240):
        t=2*math.pi*i/240; r=a+b*abs(math.cos(n*t/2))**.75
        p.append(f"{50+r*math.sin(t):.1f}% {50-r*math.cos(t):.1f}%")
    return "polygon("+",".join(p)+")"
BASE='''@font-face{font-family:B;src:url(b.woff2)}@font-face{font-family:F;font-weight:500;src:url(f500.woff2)}@font-face{font-family:F;font-weight:700;src:url(f700.woff2)}
:root{--pink:#F98FBC;--red:#D9230F;--rroom:#E8371F;--yel:#FDD239;--sky:#87CBFC;--grn:#2E9C55;--ink:#4A0817;--wht:#fff}
*{box-sizing:border-box;margin:0}body{font:500 18px/1.5 F;color:var(--ink);background:var(--pink);-webkit-font-smoothing:antialiased}
img{display:block;width:100%;height:100%;object-fit:cover}h1,h2,h3,.b{font-family:B;font-weight:400;line-height:.92;letter-spacing:-.01em}
.btn{display:inline-block;font-family:F;background:var(--ink);color:#fff;font-weight:700;border-radius:10px;padding:17px 26px;font-size:18px;white-space:nowrap}
.fl{clip-path:POLY}.ci{border-radius:50%%;overflow:hidden}.ar{border-radius:999px 999px 0 0;overflow:hidden}
.num{position:relative;display:inline-block;color:var(--c)}.num svg{position:absolute;left:50%%;transform:translateX(-50%%);bottom:86%%;width:.2em;height:.36em}
'''.replace('%%','%').replace('POLY',poly(8,42.5,7.5))
FLAME='<svg viewBox="0 0 40 72"><path d="M20 72V46" stroke="#4A0817" stroke-width="5"/><path d="M20 2c4 12 14 18 14 31a14 14 0 0 1-28 0C6 22 17 16 20 2z" fill="#FF8A1E"/><path d="M20 22c2 6 7 9 7 15a7 7 0 0 1-14 0c0-6 5-9 7-15z" fill="#FFF1A8"/></svg>'
FL=[("Vanilla Bean","#FFF3D0","#4A0817"),("Chocolate Fudge","#5B2A17","#fff"),("Strawberry Cream","#FF8FB4","#4A0817"),("Lemon Sunshine","#FFF07A","#4A0817"),("Red Velvet","#C41E22","#fff"),("Funfetti","#87CBFC","#4A0817"),("Pink Champagne","#FFC9D6","#4A0817"),("Cookies & Cream","#3B3438","#fff")]
STEPS=[("Tell Me the Idea","Your date, your guest count, and the weirdest version of the cake you want."),("Get a Quote","I reply with a design and a price."),("Save the Date","A deposit holds your spot. Then I bake.")]
page=lambda css,body,w:f'<!DOCTYPE html><html><head><meta charset=utf-8><meta name=viewport content="width=device-width"><title>Hooray</title><style>{BASE}{css}</style></head><body>{body}</body></html>'

# ---------------- computer
D='''
.top{display:flex;align-items:center;padding:22px 40px 0;gap:38px}.top .n{font:400 30px B;color:var(--red);margin-right:auto}.top a{font-weight:700;font-size:17px}.top .btn{padding:13px 20px;font-size:16px}
h1{color:var(--red);font-size:219px;white-space:nowrap;text-align:center;line-height:.86;margin:26px 0 0}
.line{display:flex;align-items:flex-end;justify-content:space-between;padding:0 40px;height:470px;margin-top:0}
.line>div{flex:none}.floor{background:var(--red);color:#fff;display:flex;align-items:center;gap:40px;padding:26px 40px}.floor p{font-size:21px;line-height:1.4;max-width:760px;margin-right:auto}.floor .btn{background:var(--yel);color:var(--ink)}.floor u{font-weight:700;text-underline-offset:5px}
.wall{display:grid;grid-template-columns:repeat(4,360px);grid-auto-rows:360px}
.wall>div{position:relative;overflow:hidden}.tag{position:absolute;left:0;bottom:0;background:#fff;font:400 24px/1 B;padding:13px 18px 14px;border-radius:0 14px 0 0}
.cat{padding:28px;display:flex;flex-direction:column;justify-content:space-between}.cat h3{font-size:66px}.cat span{font-weight:700}
.fla{background:#FED63F;position:relative;height:860px;overflow:hidden}.fla .ph{position:absolute;left:-60px;bottom:0;width:900px;height:600px;-webkit-mask:linear-gradient(#0000,#000 14%),linear-gradient(90deg,#000 82%,#0000);-webkit-mask-composite:source-in}
.fla h2{position:absolute;left:40px;top:44px;font-size:140px;color:var(--red)}.dot{position:absolute;border-radius:50%;display:grid;place-items:center;text-align:center;font:400 27px/1 B;padding:20px}
.me{background:var(--sky);height:800px;position:relative;overflow:hidden}.me .ph{position:absolute;right:40px;bottom:0;width:640px;height:800px;-webkit-mask:linear-gradient(90deg,#0000,#000 12%,#000 88%,#0000)}
.me h2{position:absolute;left:40px;top:80px;font-size:190px;color:var(--ink)}.me p{position:absolute;left:46px;top:500px;width:560px;font-size:21px}
.how{display:grid;grid-template-columns:repeat(3,1fr)}.how>div{padding:150px 40px 48px}.how .num{font:400 400px/.74 B;margin-bottom:46px}.how h3{font-size:46px;margin-bottom:14px}.how p{font-size:20px;max-width:340px}
.rev{background:var(--pink);padding:120px 40px;text-align:center}.rev p{font:400 74px/1.02 B;color:var(--red);max-width:1240px;margin:0 auto 34px}
.ord{background:var(--grn);display:grid;grid-template-columns:1fr 640px;gap:40px;padding:90px 40px;align-items:center}.ord h2{font-size:150px;color:#fff}.form{background:#fff;border-radius:28px;padding:40px}
.fld{font-weight:700;font-size:16px;margin-bottom:18px}.fld i{display:block;height:54px;border:1.5px solid #4A081755;border-radius:10px;margin-top:7px;font:500 17px/52px F;padding:0 16px;color:#4A0817aa}.two{display:grid;grid-template-columns:1fr 1fr;gap:16px}
.foot{background:var(--red);color:var(--pink);overflow:hidden}.foot .r{display:flex;gap:36px;padding:40px 40px 0;font-weight:700;color:#fff}.foot .r span:first-child{margin-right:auto;font-weight:500}.foot .b{font-size:202px;white-space:nowrap;text-align:center;line-height:.9;padding:26px 0 34px}
'''
pos=[(770,70,250),(1010,40,210),(1205,110,225),(850,330,215),(1070,270,240),(1235,390,190),(905,560,230),(1130,540,250)]
order=[0,1,2,3,4,5,6,7]
dots=''.join(f'<div class=dot style="left:{x}px;top:{y}px;width:{s}px;height:{s}px;background:{c};color:{t}">{n}</div>' for (x,y,s),(n,c,t) in zip(pos,FL))
hc=[("--yel","--red"),("--sky","--ink"),("--red","--yel")]
how=''.join(f'<div style="background:var({b});{"color:#fff" if b=="--red" else ""}"><div class=num style="--c:var({c})">{i+1}{FLAME}</div><h3>{t}</h3><p>{p}</p></div>' for i,((t,p),(b,c)) in enumerate(zip(STEPS,hc)))
desk=f'''<div class=top><span class=n>Sugar & Bloom</span><a>Cakes</a><a>Flavors</a><a>About</a><span class=btn>Request a Cake</span></div>
<h1>Hooray, cake!</h1>
<div class=line><div class=ar style="width:250px;height:440px"><img src=wonky.png></div><div class=ci style="width:240px;height:240px"><img src=burger.png></div><div class=fl style="width:384px;height:384px;background:#E8371F"><img src=monster.png style="transform:scale(.88)"></div><div style="width:196px;height:245px;border-radius:26px 26px 0 0;overflow:hidden"><img src=heart.png></div><div class=ar style="width:190px;height:350px"><img src=kitchen.png style="object-position:52% 50%"></div></div>
<div class=floor><p>Birthday cakes, wedding cakes, and cakes shaped like whatever your kid is obsessed with this week.</p><u>See the Cakes</u><span class=btn>Request a Cake</span></div>
<div class=wall>
<div style="grid-area:1/1/3/3"><img src=monster.png><span class=tag>Three-Eyed Gus</span></div>
<div class=cat style="background:var(--sky)"><h3>Kids’ Cakes</h3><span>3 Photos →</span></div>
<div style="grid-area:1/4/3/5"><img src=wonky.png><span class=tag>The Leaning Cherry</span></div>
<div style="grid-area:2/3"><img src=kitchen.png style="object-position:50% 45%"><span class=tag>Garden Party</span></div>
<div class=cat style="grid-area:3/1;background:var(--yel);color:var(--red)"><h3>Shaped Like Things</h3><span>4 Photos →</span></div>
<div style="grid-area:3/2"><img src=burger.png><span class=tag>The Cheeseburger</span></div>
<div style="grid-area:3/3/4/5"><img src=red.png style="object-position:50% 0"><span class=tag>Big Red</span></div>
<div style="grid-area:4/1"><img src=heart.png style="object-position:50% 45%"><span class=tag>Cherry Heart</span></div>
<div class=cat style="grid-area:4/2;background:var(--red);color:var(--pink)"><h3>Birth-day Cakes</h3><span>6 Photos →</span></div>
<div class=cat style="grid-area:4/3/5/5;background:#fff;color:var(--red)"><h3 style="font-size:138px">See All 14</h3><span>The Whole Gallery →</span></div>
</div>
<div class=fla><div class=ph><img src=slice.png></div><h2>What’s<br>Inside?</h2>{dots}</div>
<div class=me><div class=ph><img src=baker.png></div><h2>Hi, I’m<br>Maya.</h2><p>I started baking for my kids’ birthdays and never stopped. Now I make custom cakes for families all over town, from first birthdays to fiftieth anniversaries.<br><br><b><u style="text-underline-offset:5px">Read My Story</u></b></p></div>
<div class=how>{how}</div>
<div class=rev><p>“Your happy customers’ words go here, nice and loud.”</p><b>Sample Review · Kids’ Cake</b></div>
<div class=ord><h2>When’s the party?</h2><div class=form><div class=two><div class=fld>First Name<i></i></div><div class=fld>Last Name<i></i></div></div><div class=two><div class=fld>Party Date<i>Pick a date</i></div><div class=fld>How Many People?<i>25</i></div></div><div class=fld>What Are We Making?<i>A cheeseburger. Obviously.</i></div><span class=btn style="display:block;text-align:center">Next</span></div></div>
<div class=foot><div class=r><span>Custom cakes, made to order in Your Town</span><span>Cakes</span><span>Flavors</span><span>Policies</span><span>Contact</span></div><div class=b>Sugar & Bloom</div></div>'''
desk=desk.replace("Birth-day","Birthday")
D+='.cat h3{overflow-wrap:break-word}'
open('mock/desk.html','w').write(page(D,desk,1440))

# ---------------- phone
P='''
body{padding-bottom:0;font-size:17px;overflow-x:hidden}
.top{display:flex;justify-content:space-between;align-items:center;padding:16px 18px 0;font:400 23px B;color:var(--red)}.top b{font:700 16px F;color:var(--ink)}
.hero{height:760px;position:relative;overflow:hidden}.hero h1{color:var(--red);position:absolute;white-space:nowrap}
.hero .a{font-size:99px;left:14px;top:22px}.hero .c{font-size:106px;left:14px;top:540px}
.hero .fl{position:absolute;left:-8px;top:118px;width:406px;height:406px;background:#E8371F}.hero .fl img{transform:scale(.88)}.hero .ci{position:absolute;left:286px;top:550px;width:88px;height:88px}
.hero .btn{position:absolute;left:18px;right:18px;bottom:22px;text-align:center;background:var(--red)}
.say{background:var(--red);color:#fff;font:400 33px/1.08 B;padding:44px 20px 84px}
.card{position:relative;border-radius:38px 38px 0 0;margin-top:-40px;overflow:hidden;padding:26px 20px 0}.card h2{font-size:64px}.card h2.lg{font-size:55px}.card .k{font-weight:700;display:flex;justify-content:space-between;margin-bottom:12px}
.card .ph{margin:0 -20px;-webkit-mask:linear-gradient(#0000,#000 12%)}
.cats{background:#fff;border-radius:38px 38px 0 0;margin-top:-40px;position:relative;padding:44px 16px 90px;display:grid;grid-template-columns:1fr 1fr;gap:12px}.cats div{height:173px;display:grid;place-items:center;text-align:center;font:400 27px/.98 B}
.fla{background:#FED63F;border-radius:38px 38px 0 0;margin-top:-40px;position:relative;padding:44px 0 40px;overflow:hidden}.fla h2{font-size:92px;color:var(--red);padding:0 18px}.fla .ph{height:290px;-webkit-mask:linear-gradient(#0000,#000 10%,#000 92%,#0000);margin-top:-6px}
.dots{position:relative;height:712px}.dot{position:absolute;border-radius:50%;display:grid;place-items:center;text-align:center;font:400 25px/1 B;padding:14px}
.me{background:var(--sky);position:relative}.me .ph{height:488px;-webkit-mask:linear-gradient(#0000,#000 8%,#000 84%,#0000)}.bub{position:relative;background:#fff;margin:-70px 16px 0;border-radius:28px;padding:28px 22px}.bub:before{content:"";position:absolute;top:-26px;left:172px;border:14px solid #0000;border-bottom:18px solid #fff;border-top:0;top:-17px}.bub h2{font-size:62px;color:var(--red);margin-bottom:14px}
.how{background:var(--sky);padding:96px 18px 70px}.st{display:grid;grid-template-columns:150px 1fr;align-items:end;margin-bottom:92px}.st:nth-child(even){grid-template-columns:1fr 150px}.st:nth-child(even) .num{order:2;justify-self:end}.st:last-child{margin-bottom:0}.st .num{font:400 230px/.74 B;padding-bottom:.02em}.st h3{font-size:36px;margin-bottom:8px}
.rev{padding:70px 20px;text-align:center}.rev p{font:400 48px/1 B;color:var(--red);margin-bottom:22px}
.ord{background:var(--grn);border-radius:38px 38px 0 0;padding:46px 16px 60px}.ord h2{font-size:82px;color:#fff;margin:0 4px 26px}.form{background:#fff;border-radius:26px;padding:24px 18px}
.fld{font-weight:700;font-size:15px;margin-bottom:16px}.fld i{display:block;height:50px;border:1.5px solid #4A081755;border-radius:10px;margin-top:6px;font:500 16px/47px F;padding:0 14px;color:#4A0817aa}.two{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.foot{background:var(--red);color:#fff;padding:44px 0 100px;overflow:hidden}.foot .b{color:var(--pink);font-size:98px;line-height:.95;padding:0 14px 34px;white-space:nowrap}.foot .g{display:grid;grid-template-columns:1fr 1fr 1fr;padding:0 18px;font-weight:700;row-gap:14px}
.bar{position:fixed;left:0;right:0;bottom:0;background:var(--yel);color:var(--ink);display:flex;justify-content:space-between;align-items:center;padding:10px 12px 10px 18px;font:400 21px B;z-index:9}.bar .btn{padding:13px 18px;font-size:16px}
'''
pp=[(8,6,190),(192,34,178),(26,192,176),(196,208,196),(4,366,196),(204,402,176),(24,556,172),(190,570,190)]
pd=''.join(f'<div class=dot style="left:{x}px;top:{y*.92:.0f}px;width:{s}px;height:{s}px;background:{c};color:{t}">{n}</div>' for (x,y,s),(n,c,t) in zip(pp,FL))
card=lambda bg,fg,kind,name,img,h,pos='50% 50%',ex='':f'<div class=card style="background:{bg};color:{fg}"><div class=k><span>{kind}</span></div><h2 class={'lg' if max(map(len,name.split()))>10 else 'x'}>{name}</h2><div class=ph style="height:{h}px;{ex}"><img src={img}.png style="object-position:{pos}"></div></div>'
cards=card('#FED43F','var(--red)','Birthday','The Leaning Cherry','wonky',560,'50% 100%')+card('#87CBFC','var(--ink)','Shaped Like Things','The Cheese-burger'.replace('Cheese-burger','Cheeseburger'),'burger',430)+card('#309F57','#fff','Birthday','Cherry Heart','heart',500)+card('#fff','var(--red)','Wedding','Garden Party','kitchen',500,'50% 50%','margin:18px -20px 0;-webkit-mask:none;border-radius:200px 200px 0 0;overflow:hidden')+card('#F98DBB','var(--red)','Birthday','Big Red','red',330)
sc=['--red','#fff','--red']
st=''.join(f'<div class=st><div class=num style="--c:{c if c[0]=="#" else "var("+c+")"}">{i+1}{FLAME}</div><div><h3>{t}</h3><p>{p}</p></div></div>' for i,((t,p),c) in enumerate(zip(STEPS,sc)))
ph=f'''<div class=top><span>Sugar & Bloom</span><b>Menu</b></div>
<div class=hero><h1 class=a>Hooray,</h1><div class=fl><img src=monster.png></div><h1 class=c>cake!</h1><div class=ci><img src=burger.png></div><span class=btn>Request a Cake</span></div>
<div class=say>Birthday cakes, wedding cakes, and cakes shaped like whatever your kid is obsessed with this week.</div>
{cards}
<div class=cats><div style="background:var(--sky);border-radius:90px 90px 0 0">Kids’<br>Cakes</div><div style="background:var(--yel);border-radius:50%;color:var(--red)">Birthday<br>Cakes</div><div class=fl style="background:var(--red);color:#fff;font-size:24px">Shaped<br>Like<br>Things</div><div style="background:var(--grn);color:#fff;border-radius:26px">See<br>All 14</div></div>
<div class=fla><h2>What’s<br>Inside?</h2><div class=ph><img src=slice.png></div><div class=dots>{pd}</div></div>
<div class=me><div class=ph><img src=baker.png></div><div class=bub><h2>Hi, I’m Maya.</h2><p>I started baking for my kids’ birthdays and never stopped. Now I make custom cakes for families all over town.</p></div></div>
<div class=how>{st}</div>
<div class=rev><p>“Your happy customers’ words go here, nice and loud.”</p><b>Sample Review · Kids’ Cake</b></div>
<div class=ord><h2>When’s the party?</h2><div class=form><div class=two><div class=fld>First Name<i></i></div><div class=fld>Last Name<i></i></div></div><div class=fld>Party Date<i>Pick a date</i></div><div class=fld>What Are We Making?<i>A cheeseburger. Obviously.</i></div><span class=btn style="display:block;text-align:center">Next</span></div></div>
<div class=foot><div class=b>Sugar<br>& Bloom</div><div class=g><span>Cakes</span><span>Flavors</span><span>About</span><span>Policies</span><span>Contact</span></div></div>
<div class=bar><span>Got a date?</span><span class=btn>Request a Cake</span></div>'''
open('mock/phone.html','w').write(page(P,ph,390))
