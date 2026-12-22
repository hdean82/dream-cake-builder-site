# Draws the Patisserie Window design: python3 build.py writes phone.html and desk.html; node shot.js photographs them.
import html
ST='../../../../assets/stock/'
FL=[('Vanilla Bean','van','Light and fluffy, with real vanilla bean.'),('Strawberry Cream','str','Fresh strawberry cake with soft cream.'),('Lemon Sunshine','lem',''),('Red Velvet','red',''),('Chocolate Fudge','cho',''),('Funfetti','fun',''),('Pink Champagne','cha',''),('Cookies & Cream','coo','')]
PR=[('6"','Serves 12',75),('8"','Serves 24',110),('4"+6"','Serves 18',165),('6"+8"','Serves 36',245),('4"+6"+8"','Serves 42',340)]
QA=[('How far ahead should I order?','Two to four weeks is perfect for most cakes. Weddings usually book a few months ahead.'),('Do you deliver?',''),('Can you match a photo I found?',''),('How do I save my date?','')]
FP='c' # flavor pictures: c = little cakes (what everyone starts with), m = macarons
e=html.escape
BASE='''<!DOCTYPE html><meta charset=utf-8><meta name=viewport content="width=device-width"><link rel=stylesheet href="https://fonts.googleapis.com/css2?family=Federo&family=Figtree:wght@400;500;600&family=La+Belle+Aurore&display=block"><style>
:root{--g:#1c4435;--gd:#12302a;--r:#a5304f;--c:#fbf5e9;--p:#f5cfd3;--au:#cfa659;--ink:#16382f}
*{box-sizing:border-box;margin:0}body{font-family:Figtree;color:var(--ink);background:var(--c);font-size:17px;line-height:1.5;-webkit-font-smoothing:antialiased;overflow-x:hidden}
h1,h2,h3{font-family:Federo;font-weight:400;line-height:1.05;letter-spacing:-.01em}img{display:block}section,header,footer{position:relative}
.bt{height:56px;border-radius:5px;display:flex;align-items:center;justify-content:center;font-weight:600;font-size:18px}
.gold{color:#efcf8b;text-shadow:0 1px 0 #7d5a1f,0 2px 3px #0008}
.gl{box-shadow:inset 0 14px 26px #0c2119a6,inset 0 0 22px #0c211966;background:linear-gradient(112deg,transparent 12%,#ffffff2e 13%,#ffffff17 25%,transparent 26%,transparent 31%,#ffffff1f 32%,transparent 37%)}
.cd{background:#fffaf0;border-radius:3px;padding:9px 6px 8px;text-align:center;box-shadow:0 5px 9px #3b2a1a59;font-size:14px;line-height:1.25}.cd b{font:400 21px/1.15 Federo;display:block;color:var(--r)}
/* the pastry case */
.case{background:var(--g);border-radius:12px 12px 4px 4px;box-shadow:inset 0 0 0 2px var(--au),0 22px 34px -18px #12302a88;position:relative}
.bays{display:grid;gap:0 4px;background:var(--au);position:relative;overflow:hidden}
.bay{position:relative;min-width:0;display:flex;flex-direction:column}.bay img{width:100%;flex:1;min-height:0;object-fit:cover}
.bay b{height:40px;font:500 15px/38px Figtree;text-align:center;background:linear-gradient(#fffdf7,#f1e4c9 88%,#b98f45 90%);white-space:nowrap}
.bays:after{content:"";position:absolute;inset:0;background:linear-gradient(115deg,transparent 18%,#ffffff33 19%,#ffffff1a 30%,transparent 31%,transparent 60%,#ffffff24 61%,transparent 68%);pointer-events:none}
/* receipt */
.str{background:repeating-linear-gradient(90deg,var(--r) 0 var(--w),#fdf3e2 var(--w) calc(var(--w)*2))}
.rc{background:#fffefb;padding:30px 26px 44px;-webkit-mask:conic-gradient(from -45deg at bottom,#0000,#000 1deg 89deg,#0000 90deg) 50% 100%/16px 100%;font-variant-numeric:tabular-nums}
.rc h2{text-align:center}.rc .ln{display:grid;grid-template-columns:1fr auto 62px;align-items:baseline;padding:11px 0;border-bottom:1px dashed #b9b3a4;font-size:18px}.rc .ln:first-of-type{border-top:1px dashed #b9b3a4}
.rc .ln b{font-weight:600}.rc .ln i{font-style:normal;font-size:15px;color:#4e635b}.rc .ln span:last-child{text-align:right;font-weight:600}.rc p{margin-top:18px;text-align:center;font-size:16px}
/* questions, as shop panels */
.q{color:#f6ecd6;position:relative;border:1.5px solid var(--au);padding:17px 50px 17px 20px;border-radius:3px;box-shadow:inset 0 0 0 5px var(--g),inset 0 0 0 6px #0c2119,0 0 0 4px #163a2d}
.q+.q{margin-top:16px}.q h3{font-size:21px;line-height:1.25}.q p{margin-top:8px;font-size:17px}.q:after{content:"";position:absolute;right:21px;top:23px;width:14px;height:14px;background:linear-gradient(var(--au),var(--au)) center/100% 2px no-repeat,linear-gradient(var(--au),var(--au)) center/2px 100% no-repeat}.q.o:after{background:linear-gradient(var(--au),var(--au)) center/100% 2px no-repeat}
.wall{background:#e6d9c1;background-image:linear-gradient(#cbbb9d 2px,transparent 2px),linear-gradient(90deg,#cbbb9d 2px,transparent 2px),linear-gradient(90deg,#cbbb9d 2px,transparent 2px);background-size:100% 92px,230px 184px,230px 184px;background-position:0 0,0 0,115px 92px;background-image:url(img/stone.svg);background-size:230px 184px}
.st{background:#1b4a86;color:#fff;border:7px solid #2d6e4e;outline:2px solid #12302a55;box-shadow:inset 0 0 0 3px #fff,0 7px 12px #5a48264d;text-align:center;border-radius:3px;position:relative}
.st:before,.st:after{content:"";position:absolute;top:50%;width:9px;height:9px;margin-top:-5px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff,#8d938f 60%,#4d524f);left:9px}.st:after{left:auto;right:9px}
.fld{height:54px;border-radius:5px;background:#fff;display:flex;align-items:center;justify-content:space-between;padding:0 16px;font-size:17px;border:1px solid #b06a79}
.lb{font-weight:600;font-size:16px;margin-bottom:6px;display:block}
footer{background:var(--gd);color:#f3ead6}.aw{background:url(img/awning.webp) 50% 0/auto 100%;height:58px;position:relative}
'''
cal='<svg width=20 height=20 viewBox="0 0 20 20" fill=none stroke=#a5304f stroke-width=1.7><rect x=2.5 y=4 width=15 height=13.5 rx=2 /><path d="M2.5 8.5h15M6.5 2v4M13.5 2v4"/></svg>'
def bay(n,t,s=''): return f'<div class=bay style="{s}"><img src={ST}{n}.webp alt=""><b>{t}</b></div>'
rows=''.join(f'<div class=ln><b>{e(a)}</b><i>{b}</i><span>${p}</span></div>' for a,b,p in PR)
qs=''.join(f'<div class="q{" o" if i==0 else ""}"><h3>{q}</h3>{f"<p>{a}</p>" if i==0 else ""}</div>' for i,(q,a) in enumerate(QA))
receipt=f'<div class=rc><h2>What it costs</h2>{rows}<p>These are starting prices. You get your exact price before you pay anything.</p></div>'
phone=BASE+'''
nav{height:56px;display:flex;justify-content:space-between;align-items:center;padding:0 22px;font-weight:500}
.hero{height:788px;overflow:hidden}.hero>*{position:absolute}.win{left:43px;top:161px;width:305px;height:430px;object-fit:cover;object-position:50% 70%}
.hero h1{left:40px;width:311px;top:66px;font-size:45px;line-height:72px;text-align:center;white-space:nowrap}
.hero .cd{left:214px;top:504px;width:122px}.hero .bt{left:63px;width:264px;top:628px;background:#fff6e2}
h2{font-size:43px}
.s2{padding:64px 14px 72px}.s2 h2,.s2>p{padding:0 8px}.s2>p{margin:10px 0 22px}.case{padding:14px 12px 0}.case .bays{grid-template-columns:1fr 1fr}
.case .k{height:74px;display:flex;align-items:center;justify-content:center;color:#f3dfb2;font-weight:600;font-size:18px}
.s3{background:var(--p);padding:62px 22px 60px;text-align:center}.s3 .big{width:290px;margin:16px auto 14px}.s3 h3{font-size:36px;color:var(--r)}.s3 p{margin:8px auto 26px;max-width:330px}
.mg{display:grid;grid-template-columns:repeat(4,1fr);gap:16px 6px;background:#fff8f3;border-radius:6px;padding:16px 8px 18px;text-align:center;box-shadow:0 10px 18px -10px #a5304f55}
.mg div{font-size:14px;line-height:1.2;font-weight:500}.mg img{width:72px;margin:0 auto 6px}.mg .on{color:var(--r);font-weight:600}.mg .on span{border-bottom:2px solid var(--r)}
.s4{height:745px;overflow:hidden}.s4 .d{position:absolute;left:55px;width:280px;top:42px}.s4 .f{position:absolute;left:98px;top:84px;width:194px;height:410px;object-fit:cover;object-position:66% 40%}
.ab{padding:44px 22px 60px}.ab h2{margin-bottom:14px}
.s5{background:#d9b9a0;background:linear-gradient(#cfe0d8,#bcd3c9);padding:60px 0 58px;overflow:hidden}.s5 h2{padding:0 22px 22px}
.bk{position:relative;height:492px}.bk img{position:absolute;width:738px;height:492px;left:-366px;top:0}.bk div{position:absolute;left:24px;top:52px;width:290px}
.wr{font:400 31px/1.32 'La Belle Aurore';color:#1d3f6e}.sg{font:400 31px/1 'La Belle Aurore';color:var(--r);margin-top:18px}.ck{font-size:15px;margin-top:4px}
.tn{display:flex;justify-content:space-between;padding:4px 22px 0;font-weight:600}
.s6{--w:39px;padding:56px 28px}.rc h2{font-size:36px;margin-bottom:18px}
.s7{background:var(--g);padding:60px 22px 66px}.s7 h2{margin-bottom:26px;color:#f8eed8;font-size:41px}
.s8{padding:58px 30px 64px}.st{padding:24px 24px 26px}.st h2{font-size:38px}.st p{font-size:18px;margin-top:8px}.st.b{width:250px;margin:16px auto 0;padding:13px 20px}.st.b p{margin:0}
.s9{background:#fdf6ee;height:760px;overflow:hidden}.s9 .bx{position:absolute;width:540px;left:-112px;top:164px;filter:drop-shadow(0 16px 16px #7a3b4a4d)}.s9 .in{position:absolute;left:78px;top:486px;width:290px}.s9 h2{font-size:43px;padding:54px 22px 0}
.s9 .bt{background:var(--r);color:#fff;margin-top:12px}
footer .aw{height:46px}footer .in{padding:40px 22px 44px;text-align:center}footer h2{font-size:46px;white-space:nowrap}footer nav{height:auto;justify-content:center;gap:28px;padding:22px 0 0}footer small{display:block;font-size:15px;margin-top:22px;color:#c9d6cc}
</style>'''+f'''<nav><span>Cakes</span><span>Menu</span></nav>
<header class=hero><img class=win src={ST}sweet-pea-swags.webp><div class="gl win"></div><img src=img/shop-phone.webp style="left:0;top:0;width:390px"><h1 class=gold>Sugar &amp; Bloom</h1><div class=cd>Next open date<b>March 13</b></div><div class=bt>Request a Cake</div></header>
<section class=s2><h2>In the case</h2><p>Tap a cake to ask for one like it.</p><div class=case><div class=bays>{bay('lemon-grove','Lemon Grove','height:270px')}{bay('strawberry-bows','Strawberry Bows','height:270px')}{bay('strawberry-sheet','Strawberries for Forty','grid-column:1/3;height:262px')}{bay('orange-blossom','Orange Blossom','height:270px')}{bay('raspberry-heart','Heart for Nana','height:270px')}</div><div class=k>See All 16 Cakes</div></div></section>
<section class=s3><h2>Pick a flavor</h2><img class=big src=img/{FP}-str.webp><h3>Strawberry Cream</h3><p>Fresh strawberry cake with soft cream.</p><div class=mg>{''.join(f'<div class="{"on" if k=="str" else ""}"><img src=img/{FP}-{k}.webp><span>{e(n)}</span></div>' for n,k,_ in FL)}</div></section>
<section class="s4 wall"><img class=f src={ST}piping-bows.webp><div class="f gl" style="opacity:.8"></div><img class=d src=img/door.webp></section>
<section class=ab><h2>Come in, I’m Maya.</h2><p>I started baking for my kids’ birthdays and never stopped. Today I make custom cakes for families all over town, from first birthdays to fiftieth anniversaries.</p></section>
<section class=s5><h2>The guest book</h2><div class=bk><img src=img/book.webp><div><p class=wr>My mother cried when she saw it. Then she had two slices. Then she took the leftovers home and told nobody.</p><p class=sg>Renee P.</p><p class=ck>Birthday cake</p></div></div><div class=tn><span>Page 1 of 3</span><span>Turn the Page</span></div></section>
<section class="s6 str">{receipt}</section>
<section class=s7><h2>Before you order</h2>{qs}</section>
<section class="s8 wall"><div class=st><h2>Oxford, Mississippi</h2><p>Pickup by appointment</p></div><div class="st b"><p>Delivery in town</p></div></section>
<section class=s9><h2>Let’s box one<br>up for you</h2><img class=bx src=img/box.webp><div class=in><span class=lb>Event date</span><div class=fld><span>Pick a date</span>{cal}</div><div class=bt>Request a Cake</div></div></section>
<footer><div class=aw></div><div class=in><h2 class=gold>Sugar &amp; Bloom</h2><nav><span>Cakes</span><span>Flavors</span><span>Prices</span></nav><small>Oxford, Mississippi</small></div></footer>'''
desk=BASE+'''
nav{height:64px;display:flex;align-items:center;gap:38px;padding:0 60px;font-weight:500}nav .bt{height:42px;padding:0 20px;font-size:16px;background:var(--r);color:#fff;margin-left:auto}
.hero{height:920px;overflow:hidden}.hero>*{position:absolute}.w1,.w2{top:171px;width:437px;height:489px;object-fit:cover}.w1{left:99px;object-position:50% 42%}.w2{left:901px}
.sign{left:91px;width:1258px;top:69px;height:66px;display:grid;grid-template-columns:1fr auto 1fr;align-items:center;padding:0 44px;font:400 23px/66px Federo}.sign h1{font-size:54px;line-height:66px}.sign span:last-child{text-align:right}
.hero .cd{left:1196px;top:574px;width:130px}.hero .bt{top:722px;height:54px;width:330px}
h2{font-size:68px}
.s2{padding:96px 60px 104px}.hd{display:flex;align-items:baseline;justify-content:space-between;padding:0 6px 26px}.hd p{font-size:19px}
.case{padding:18px 18px 0}.case .bays{grid-template-columns:1fr 1fr 1.62fr 1fr 1fr;grid-template-rows:330px 330px}.bay b{font-size:16px}.case .k{height:72px;display:flex;align-items:center;justify-content:center;color:#f3dfb2;font-weight:600;font-size:18px}
.s3{background:var(--p);height:820px;overflow:hidden}.s3 .t{position:absolute;left:66px;top:92px;width:520px}.s3 .t h3{font-size:46px;color:var(--r);margin:88px 0 10px}.s3 .t p{font-size:20px;max-width:360px}
.s3 .big{position:absolute;width:530px;left:700px;top:26px}
.ln2{position:absolute;left:0;right:0;bottom:0;height:226px;background:#fff8f3;display:grid;grid-template-columns:repeat(8,1fr);padding:0 50px;text-align:center;font-weight:500;font-size:16px}.ln2 img{width:138px;margin:-28px auto 14px;filter:drop-shadow(0 10px 7px #a5304f33)}.ln2 .on{color:var(--r);font-weight:600}.ln2 .on span{border-bottom:2px solid var(--r);padding-bottom:3px}
.s4{height:900px;display:grid;grid-template-columns:600px 1fr}.s4 .wall{position:relative;overflow:hidden}.s4 .d{position:absolute;left:130px;width:340px;top:47px}.s4 .f{position:absolute;left:182px;top:98px;width:236px;height:496px;object-fit:cover;object-position:66% 40%}
.ab{padding:0 120px 0 96px;align-self:center}.ab h2{font-size:92px;margin-bottom:28px}.ab p{font-size:22px;max-width:560px}
.s5{background:linear-gradient(#cfe0d8,#b7d0c5);height:1010px;overflow:hidden}.s5 h2{text-align:center;padding-top:76px}.s5 .bi{position:absolute;width:1120px;left:160px;top:190px;filter:drop-shadow(0 26px 22px #1230294d)}
.pg{position:absolute;top:290px;width:400px}.wr{font:400 47px/1.3 'La Belle Aurore';color:#1d3f6e}.sg{font:400 40px/1 'La Belle Aurore';color:var(--r);margin-top:24px}.ck{margin-top:8px}
.s6{display:grid;grid-template-columns:660px 1fr}.s6 .str{--w:55px;padding:90px 0 96px}.rc{width:440px;margin:auto;padding:40px 38px 54px;rotate:-1.5deg}.rc h2{font-size:46px;margin-bottom:24px}.rc .ln{font-size:20px;padding:13px 0}
.qa{background:var(--g);padding:90px 84px 90px 80px}.qa h2{color:#f8eed8;font-size:62px;margin-bottom:38px}.q{padding:22px 60px 22px 28px}.q h3{font-size:25px}.q:after{top:31px;right:28px}
.s8{height:860px;overflow:hidden}.s8 .a{position:absolute;left:84px;top:210px;width:500px}.st{padding:34px 34px 38px}.st h2{font-size:52px;white-space:nowrap}.st p{font-size:22px;margin-top:10px}.st.b{width:300px;margin:26px auto 0;padding:16px}.st.b p{margin:0}
.bx{position:absolute;width:700px;left:668px;top:76px;filter:drop-shadow(0 26px 22px #5a48266b)}.in9{position:absolute;left:916px;top:498px;width:410px}.s8 .hb{position:absolute;left:1066px;top:298px;font-size:56px}.in9 .bt{background:var(--r);color:#fff;margin-top:14px}
footer .in{display:flex;align-items:center;justify-content:space-between;padding:52px 66px 58px}footer h2{font-size:60px}footer .l{display:flex;gap:36px;font-weight:500}footer .aw{background-size:1440px auto}
</style>'''+f'''<nav><span>Cakes</span><span>Flavors</span><span>Prices</span><span>Questions</span><span class=bt>Request a Cake</span></nav>
<header class=hero><img class=w1 src={ST}sweet-pea-swags.webp><div class="gl w1"></div><img class=w2 src={ST}pastel-cupcakes.webp><div class="gl w2"></div><img src=img/shop-desk.webp style="left:0;top:0;width:1440px"><div class="sign gold"><span>Wedding Cakes</span><h1>Sugar &amp; Bloom</h1><span>Birthday Cakes</span></div><div class=cd>Next open date<b>March 13</b></div><div class=bt style="left:119px;background:#fff6e2">Request a Cake</div><div class=bt style="left:989px;color:#f3dfb2">See the Cakes</div></header>
<section class=s2><div class=hd><h2>In the case</h2><p>Pick a cake to ask for one like it.</p></div><div class=case><div class=bays>{bay('lemon-grove','Lemon Grove')}{bay('strawberry-bows','Strawberry Bows')}{bay('sweet-pea','Sweet Pea','grid-area:1/3/3/4')}{bay('orange-blossom','Orange Blossom')}{bay('raspberry-heart','Heart for Nana')}{bay('thatched-cottage','The Cottage')}{bay('garden-party','Garden Party')}{bay('white-swan','White Swan')}{bay('blush-lambeth','Blush Lambeth')}</div><div class=k>See All 16 Cakes</div></div></section>
<section class=s3><div class=t><h2>Pick a flavor</h2><h3>Strawberry Cream</h3><p>Fresh strawberry cake with soft cream.</p></div><img class=big src=img/{FP}-str.webp><div class=ln2>{''.join(f'<div class="{"on" if k=="str" else ""}"><img src=img/{FP}-{k}.webp><span>{e(n)}</span></div>' for n,k,_ in FL)}</div></section>
<section class=s4><div class=wall><img class=f src={ST}piping-bows.webp><div class="f gl" style="opacity:.8"></div><img class=d src=img/door.webp></div><div class=ab><h2>Come in,<br>I’m Maya.</h2><p>I started baking for my kids’ birthdays and never stopped. Today I make custom cakes for families all over town, from first birthdays to fiftieth anniversaries.</p></div></section>
<section class=s5><h2>The guest book</h2><img class=bi src=img/book.webp><div class=pg style="left:248px"><p class=wr>My mother cried when she saw it. Then she had two slices. Then she took the leftovers home and told nobody.</p><p class=sg>Renee P.</p><p class=ck>Birthday cake</p></div><div class=pg style="left:788px"><p class=wr>We drove it two hours in July and every petal stayed put. Our guests still bring up the lemon.</p><p class=sg>Tasha and Will</p><p class=ck>Wedding cake</p></div></section>
<section class=s6><div class=str>{receipt}</div><div class=qa><h2>Before you order</h2>{qs}</div></section>
<section class="s8 wall"><div class=a><div class=st><h2>Oxford, Mississippi</h2><p>Pickup by appointment</p></div><div class="st b"><p>Delivery in town</p></div></div><img class=bx src=img/box.webp><h2 class=hb>Let’s box<br>one up<br>for you</h2><div class=in9><span class=lb>Event date</span><div class=fld><span>Pick a date</span>{cal}</div><div class=bt>Request a Cake</div></div></section>
<footer><div class=aw></div><div class=in><h2 class=gold>Sugar &amp; Bloom</h2><div class=l><span>Cakes</span><span>Flavors</span><span>Prices</span><span>Questions</span><span>Oxford, Mississippi</span></div></div></footer>'''
open('phone.html','w').write(phone);open('desk.html','w').write(desk)
