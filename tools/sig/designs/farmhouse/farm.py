# Approved Farmhouse pictures (Dec 21). Run here with a mock/ folder holding the three fonts and the photos: straw=strawberry-sheet, lemon=lemon-grove, orange=orange-blossom, peas=sweet-pea, slice=strawberry-slice, box=boxing-up, party=kitchen-party, garden-party (all in assets/stock).
M='mock'
FL=[("Vanilla Bean","Light and fluffy, with real vanilla bean"),("Chocolate Fudge","Rich, dark and moist"),("Strawberry Cream","Fresh berries, whipped cream"),("Lemon Sunshine","Lemon curd in every layer"),("Red Velvet","A hint of cocoa, cream cheese frosting"),("Cookies & Cream","Crushed cookies, all the way through")]
ST=[("Tell me about the day","The date, how many people, and any pictures you love."),("I’ll send you a price","A design and a quote, with nothing to pay yet."),("Save your spot","A deposit holds the date. Then I bake.")]
FAQ=["How far ahead should I order?","How much do custom cakes cost?","Do you deliver?","Can you match a photo I found?"]
AB=["I started baking for my kids’ birthdays and never stopped. Today I make custom cakes for families all over town, from first birthdays to fiftieth anniversaries.","Every cake is baked from scratch with real butter, and every design starts with your story."]
B='''@font-face{font-family:CD;src:url(cd.woff2)}@font-face{font-family:CT;src:url(ct.woff2)}@font-face{font-family:HG;font-weight:100 900;src:url(hg.woff2)}
:root{--b:#1F3C6E;--w:#FFFDF8;--r:#BE2F2A}
.fl,.tw{--towel:repeating-linear-gradient(90deg,#F7F5EF 0 var(--k),#5F7FB0 var(--k) calc(var(--k)*1.5),#F7F5EF calc(var(--k)*1.5) calc(var(--k)*1.9),#1F3C6E calc(var(--k)*1.9) calc(var(--k)*3.1),#F7F5EF calc(var(--k)*3.1) calc(var(--k)*3.5),#5F7FB0 calc(var(--k)*3.5) calc(var(--k)*4))}h1,h2,h3,.rv .d,p{text-wrap:balance}*{box-sizing:border-box;margin:0}html{overflow-x:clip}body{background:var(--w);color:var(--b);font:400 17px/1.6 CT;-webkit-font-smoothing:antialiased}img{display:block;width:100%;height:100%;object-fit:cover}
h1,h2,h3,.d{font-family:CD;font-weight:400;line-height:1.04;letter-spacing:-.015em}.g{font-family:HG;font-weight:600}.btn{font:650 17px/1 HG;display:inline-block;padding:20px 28px;border-radius:6px;background:var(--b);color:#fff;white-space:nowrap}.btn.i{background:#fff;color:var(--b)}u{font:600 16px HG;text-underline-offset:5px}
.f{font:600 15px HG;border:1.5px solid #1F3C6E66;border-radius:6px;background:#fff;color:var(--b);padding:17px 16px}.two{display:grid;grid-template-columns:1fr 1fr;gap:12px}
'''
pg=lambda c,b:f'<!DOCTYPE html><meta charset=utf-8><meta name=viewport content="width=device-width"><style>{B}{c}</style>{b}'
fig=lambda i,n,c,s='',p='50% 60%':f'<figure style="{s}"><div class=im><img src={i}.webp style="object-position:{p}"></div><figcaption><span class=d>{n}</span><span class=g>{c}</span></figcaption></figure>'
rows=''.join(f'<div class=fr><div class=d>{a}</div><div>{b}</div></div>' for a,b in FL)
# computer
C='''
.nav{display:flex;justify-content:space-between;padding:26px 48px 0;font:600 16px HG}.nav div{display:flex;gap:34px}.nm{font-size:210px;line-height:.95;text-align:center;letter-spacing:-.035em;padding:6px 0 34px;white-space:nowrap}
.hero{height:680px;position:relative}.pan{position:absolute;left:48px;bottom:-90px;width:560px;background:var(--b);color:#fff;padding:52px 48px}.pan h1{font-size:66px}.pan p{font-size:18px;margin:20px 0 30px;color:#E3EAF6}
.gal{padding:210px 48px 130px}.gal h2{font-size:92px;width:640px;position:absolute;right:48px;margin-top:-150px;text-align:right}.gr{display:grid;grid-template-columns:7fr 5fr;gap:56px 32px;grid-auto-rows:830px}figure{display:flex;flex-direction:column}.im{overflow:hidden;flex:1;min-height:0}figcaption{display:flex;justify-content:space-between;align-items:baseline;padding-top:14px}figcaption .d{font-size:34px}figcaption .g{font-size:15px}
.fl{--k:26px;background:var(--towel);padding:96px 0;display:flex;justify-content:center}.pap{background:var(--w);width:1120px;display:grid;grid-template-columns:430px 1fr}.pap .t{padding:60px 64px}.pap h2{font-size:76px;margin-bottom:26px}.fr{border-top:1.5px solid #1F3C6E33;padding:14px 0;font-size:16px;line-height:1.4}.fr .d{font-size:31px}
.ab{display:grid;grid-template-columns:1fr 1fr}.ab .ph{height:860px}.ab .t{padding:0 110px;align-self:center}.ab h2{font-size:120px;margin-bottom:34px}.ab p{font-size:20px;margin-bottom:20px}
.how{background:var(--b);color:#fff;padding:120px 48px}.how h2{font-size:92px;margin-bottom:70px}.how .g3{display:grid;grid-template-columns:repeat(3,1fr);gap:48px}.how .n{font-size:190px;line-height:.8;color:#A9C0E6}.how h3{font-size:42px;margin:34px 0 12px}.how p{font-size:18px;max-width:330px;color:#E3EAF6}
.rv{padding:140px 48px;text-align:center}.rv .d{font-size:78px;max-width:1120px;margin:0 auto 32px;line-height:1.1}
.or{display:grid;grid-template-columns:1fr 1fr}.or .ph{height:820px}.or .t{padding:0 100px;align-self:center}.or h2{font-size:84px;margin-bottom:18px}.or .f{margin-top:12px}.or .btn{margin-top:20px;width:100%;text-align:center}
.q{padding:130px 48px;display:grid;grid-template-columns:5fr 7fr}.q h2{font-size:84px}.q div div{font:400 32px/1.2 CD;border-top:1.5px solid #1F3C6E55;padding:24px 0;display:flex;justify-content:space-between}
.tw{--k:16px;height:70px;background:var(--towel)}.ft{background:var(--b);color:#fff;padding:70px 48px 44px;text-align:center}.ft .d{font-size:150px;letter-spacing:-.03em}.ft .g{display:flex;justify-content:space-between;margin-top:48px;font-size:16px}
'''
desk=f'''<div class=nav><div><span>Cakes</span><span>Flavors</span><span>About</span></div><div><span>Questions</span><span>Request a Cake</span></div></div><div class="nm d">Sugar & Bloom</div>
<div class=hero><img src=straw.webp style="object-position:50% 40%"><div class=pan><h1>From my kitchen<br>to your table</h1><p>Birthday, wedding and just-because cakes, baked from scratch with real butter.</p><span class="btn i">Request a Cake</span></div></div>
<div class=gal><h2>Lately in the kitchen</h2><div class=gr>
{fig('lemon','Lemon Grove','Birthday')}{fig('garden-party','Garden Party','Wedding','padding-top:110px')}{fig('orange','Orange Blossom','Birthday')}{fig('peas','Sweet Pea','Wedding')}</div><div style="text-align:center;padding-top:64px"><u>See All 12 Cakes</u></div></div>
<div class=fl><div class=pap><img src=slice.webp><div class=t><h2>What’s baking</h2>{rows}<div style="padding-top:22px"><u>All Flavors and Fillings</u></div></div></div></div>
<div class=ab><div class=t><h2>Hi, I’m Maya</h2>{''.join(f'<p>{x}</p>' for x in AB)}<u>Read My Story</u></div><div class=ph><img src=box.webp></div></div>
<div class=how><h2>How to order a cake</h2><div class=g3>{''.join(f'<div><div class="n d">{i+1}</div><h3>{a}</h3><p>{b}</p></div>' for i,(a,b) in enumerate(ST))}</div></div>
<div class=rv><div class=d>“This is where your happy customers’ reviews show up, collected after each order.”</div><span class=g>Sample Review, Birthday Cake</span></div>
<div class=or><div class=ph><img src=party.webp></div><div class=t><h2>When’s the party?</h2><p style="margin-bottom:14px">Send me the date and I’ll tell you if it’s open.</p><div class=two><div class=f>First Name</div><div class=f>Last Name</div></div><div class=f>Event Date</div><span class=btn>Request a Cake</span></div></div>
<div class=q><h2>Good questions</h2><div>{''.join(f'<div>{x}<span>+</span></div>' for x in FAQ)}</div></div>
<div class=tw></div><div class=ft><div class=d>Sugar & Bloom</div><div class=g><span>© 2026 Sugar & Bloom Cakery</span><span>Cakes &nbsp; &nbsp; Flavors &nbsp; &nbsp; About &nbsp; &nbsp; Request a Cake</span></div></div>'''
# phone
P='''
.t0{display:flex;justify-content:space-between;padding:18px 20px 0;font:600 16px HG}.nm{font-size:57px;text-align:center;padding:12px 0 20px;letter-spacing:-.02em;white-space:nowrap}.pan{background:var(--b);color:#fff;padding:32px 20px 28px}.pan h1{font-size:46px}.pan p{margin:14px 0 26px;color:#E3EAF6}.btn{display:block;text-align:center}
.gal{padding:64px 0 60px}.gal h2{font-size:56px;padding:0 20px 26px}figcaption{display:flex;justify-content:space-between;align-items:baseline;padding:11px 20px 34px}figcaption .d{font-size:32px}figcaption .g{font-size:14px}.pr{display:grid;grid-template-columns:1fr 1fr;gap:10px}.pr .im{height:270px}.pr figcaption{padding:9px 0 34px 20px}.pr figure+figure figcaption{padding-left:4px}.pr .d{font-size:24px}.pr .g{display:none}
.fl{--k:13px;background:var(--towel);padding:44px 26px}.pap{background:var(--w)}.pap>img{height:330px;object-position:50% 62%}.pap .t{padding:30px 22px 28px;text-align:center}.pap h2{font-size:50px;margin-bottom:20px}.fr{padding:13px 0;font-size:15px;line-height:1.4;border-top:1.5px solid #1F3C6E2b}.fr .d{font-size:30px}
.ab h2{font-size:74px;padding:60px 20px 26px}.ab .ph{height:470px}.ab p{padding:0 20px;margin-top:22px;font-size:18px}
.how{background:var(--b);color:#fff;padding:62px 20px 40px;margin-top:62px}.how h2{font-size:54px;margin-bottom:34px}.how .s{border-top:1.5px solid #ffffff40;padding:26px 0;display:grid;grid-template-columns:84px 1fr}.how .n{font-size:104px;line-height:.8;color:#A9C0E6}.how h3{font-size:31px;margin-bottom:6px}.how p{color:#E3EAF6;font-size:16px}
.rv{padding:70px 20px}.rv .d{font-size:41px;line-height:1.12;margin-bottom:22px}
.or .ph{height:440px}.or .t{background:var(--w);margin:-64px 14px 0;position:relative;padding:30px 20px 0}.or h2{font-size:54px;margin-bottom:12px}.or .f{margin-top:12px}.or .btn{margin-top:14px}
.q{padding:70px 20px}.q h2{font-size:52px;margin-bottom:22px}.q div{font:400 26px/1.2 CD;border-top:1.5px solid #1F3C6E55;padding:19px 0;display:flex;justify-content:space-between;gap:12px}
.tw{--k:10px;height:46px;background:var(--towel)}.ft{background:var(--b);color:#fff;padding:44px 20px 40px;text-align:center}.ft .d{font-size:56px;margin-bottom:26px}.ft .g{font-size:16px;line-height:2.3}
'''
ph=f'''<div class=t0><span>Cakes</span><span>Menu</span></div><div class="nm d">Sugar & Bloom</div><img src=straw.webp style="height:372px;object-position:58% 50%"><div class=pan><h1>From my kitchen to your table</h1><p>Birthday, wedding and just-because cakes, baked from scratch with real butter.</p><span class="btn i">Request a Cake</span></div>
<div class=gal><h2>Lately in the kitchen</h2><style>.big .im{{height:500px}}</style><div class=big>{fig('lemon','Lemon Grove','Birthday')}</div><div class=pr>{fig('garden-party','Garden Party','')}{fig('orange','Orange Blossom','')}</div><div class=big>{fig('peas','Sweet Pea','Wedding')}</div><div style="text-align:center"><u>See All 12 Cakes</u></div></div>
<div class=fl><div class=pap><img src=slice.webp><div class=t><h2>What’s baking</h2>{rows}<div style="padding-top:16px"><u>All Flavors and Fillings</u></div></div></div></div>
<div class=ab><h2>Hi, I’m Maya</h2><div class=ph><img src=box.webp></div>{''.join(f'<p>{x}</p>' for x in AB)}<p><u>Read My Story</u></p></div>
<div class=how><h2>How to order a cake</h2>{''.join(f'<div class=s><div class="n d">{i+1}</div><div><h3>{a}</h3><p>{b}</p></div></div>' for i,(a,b) in enumerate(ST))}</div>
<div class=rv><div class=d>“This is where your happy customers’ reviews show up, collected after each order.”</div><span class=g>Sample Review, Birthday Cake</span></div>
<div class=or><div class=ph><img src=party.webp style="object-position:50% 40%"></div><div class=t><h2>When’s the party?</h2><p>Send me the date and I’ll tell you if it’s open.</p><div class=two><div class=f>First Name</div><div class=f>Last Name</div></div><div class=f>Event Date</div><span class=btn>Request a Cake</span></div></div>
<div class=q><h2>Good questions</h2>{''.join(f'<div>{x}<span>+</span></div>' for x in FAQ)}</div>
<div class=tw></div><div class=ft><div class=d>Sugar & Bloom</div><div class=g>Cakes<br>Flavors<br>About<br>© 2026 Sugar & Bloom Cakery</div></div>'''
open(M+'/desk.html','w').write(pg(C,desk));open(M+'/phone.html','w').write(pg(P,ph))
