import os
from PIL import Image
g=open('../soc8/gen.py').read(); exec(g.split("P['website']=")[0]); tail=g.split("for k,(bg,fg,font,hook,art) in P.items():")[1]
def crop(a,b,box):
    im=Image.open(a).convert('RGB'); w,h=im.size; im.crop((int(box[0]*w),int(box[1]*h),int(box[2]*w),int(box[3]*h))).save(b)
crop('u_rent.png','c_rent.png',(0,.265,1,.70)); crop('u_clock.png','c_clock.png',(0,0,1,.83))
crop('u_import.png','c_import.png',(0,0,1,.385)); crop('r_job2.png','c_job.png',(0,.485,1,1)); crop('u_block.png','c_block.png',(0,.72,1,1))
crop('r_book.png','c_book.png',(0,0,1,.86)); crop('u_sign.png','c_sign.png',(0,.135,1,.965)); crop('u_price.png','c_price.png',(0,0,1,.79)); crop('u_santa.png','c_santa.png',(0,0,1,.975))
DM="'DM Sans'"
# 1 timer
P['timer']=('#efe6d2','#2a1b1b','Elite','How long did that cake take?',f'''<div class="art" style="background:#efe6d2;background-image:linear-gradient(#c9b98c55 2px,#0000 2px),linear-gradient(90deg,#c9b98c55 2px,#0000 2px);background-size:40px 40px;color:#2a1b1b">
<div class="abs" style="left:60px;top:54px;font:400 27px Elite;letter-spacing:.08em">LIE DETECTOR TEST &nbsp;/&nbsp; SUBJECT: A CAKE ARTIST</div>
<div class="abs" style="left:60px;top:106px;width:980px;font:900 92px/.98 Montserrat;letter-spacing:-.03em">&ldquo;It&rsquo;ll only take<br>an hour.&rdquo;</div>
<svg class="abs" style="left:0;top:310px" width="1080" height="290"><path d="M0 160 L60 160 80 150 100 168 130 158 190 160 210 152 236 166 300 160 340 158 372 168 400 150 430 60 456 250 480 30 506 270 530 20 558 262 580 70 604 240 630 10 660 280 686 50 712 230 740 90 764 220 790 40 820 262 850 110 880 200 910 130 940 178 970 152 1000 165 1080 160" fill="none" stroke="#d21f34" stroke-width="6" stroke-linejoin="round"/></svg>
<div class="abs" style="right:60px;top:322px;border:8px solid #d21f34;color:#d21f34;background:#efe6d2dd;font:900 62px/1 Montserrat;padding:14px 24px;transform:rotate(-8deg);letter-spacing:.04em">NICE TRY</div>
{ui('c_clock.png','left:60px;top:620px',960)}
<div class="abs" style="left:60px;top:862px;width:620px;font:500 31px/1.34 {DM}">Tap <b>Start Timer</b> on the order. Stop it for breaks. Now you know what your time on that cake was worth. <span style="color:#7a6a55;font-size:24px">(Sample order.)</span></div>{lg2('right:60px;bottom:64px')}</div>''')
# 2 rentals
tabs=''.join(f'<div style="flex:1 1 0;min-width:0;border-left:3px dashed #8a7c66;height:118px;display:flex;align-items:center;justify-content:center"><span style="transform:rotate(-90deg);white-space:nowrap;font:400 19px Elite">IT IS MINE</span></div>' for _ in range(10))
stand='''<svg width="360" height="250" viewBox="0 0 360 250"><ellipse cx="180" cy="62" rx="164" ry="32" fill="#f7c9dc" stroke="#2b1b18" stroke-width="6"/><path d="M18 66 Q28 92 48 80 Q62 104 84 90 Q100 112 124 97 Q142 116 164 101 Q180 118 198 101 Q220 116 238 97 Q262 112 278 90 Q300 104 314 80 Q334 92 342 66" fill="#fff" stroke="#2b1b18" stroke-width="6" stroke-linejoin="round"/><path d="M164 108 Q170 160 148 196 L212 196 Q190 160 196 108" fill="#f7c9dc" stroke="#2b1b18" stroke-width="6"/><ellipse cx="180" cy="208" rx="86" ry="20" fill="#f7c9dc" stroke="#2b1b18" stroke-width="6"/><ellipse cx="180" cy="56" rx="120" ry="16" fill="#fff6" /></svg>'''
P['rentals']=('#6d4a33','#fff','Elite','Have you seen this cake stand?',f'''<div class="art" style="background:#7b563c;background-image:repeating-linear-gradient(93deg,#0000 0 34px,#00000020 34px 37px,#ffffff0d 37px 70px);color:#2b1b18">
<div class="abs" style="left:78px;top:44px;width:924px;height:992px;background:#fbf4e1;box-shadow:0 26px 44px -18px #000b;transform:rotate(-.8deg)"></div>
<div class="abs" style="left:78px;width:924px;top:66px;text-align:center;font:900 168px/1 Abril;color:#c3172c;letter-spacing:.02em">MISSING</div>
<div class="abs" style="left:120px;top:262px;width:400px;height:280px;border:5px solid #2b1b18;background:#e9f3f0;display:flex;align-items:center;justify-content:center">{stand}</div>
<div class="abs" style="left:550px;top:258px;width:420px;font:400 31px/1.36 Elite"><b>Name:</b> The Good Cake Stand<br><b>Last seen:</b> under three tiers at a wedding<br><b>Answers to:</b> &ldquo;Oh, was that YOURS?&rdquo;<br><b>Reward:</b> scraps</div>
{ui('c_rent.png','left:120px;top:574px;border:2px solid #e8c3d2',840)}
<div class="abs" style="left:120px;top:800px;width:560px;font:700 28px/1.28 {DM}">Add it to the order with a due date. We&rsquo;ll show you when it&rsquo;s late. You keep the list. Stands keep their families.</div>{lg2('right:118px;top:808px')}
<div class="abs" style="left:86px;top:912px;width:908px;display:flex;border-top:3px dashed #8a7c66;transform:rotate(-.8deg)">{tabs}</div></div>''')
# 3 price
P['price']=('#0d5c46','#fff','Abril','You paid them to take the cake.',f'''<div class="art" style="background:radial-gradient(circle at 50% 20%,#178563,#0a4a39 75%);color:#fff">
<div class="abs" style="left:0;right:0;top:60px;text-align:center;font:400 92px/1.02 Abril">Congratulations!</div><div class="abs" style="left:0;right:0;top:172px;text-align:center;font:700 40px {DM};color:#ffe08a">You charged $150. You paid them to take the cake.</div>
<div class="abs" style="left:70px;top:262px;width:940px;height:318px;background:#eaf7dd;background-image:repeating-linear-gradient(45deg,#c9e7b755 0 4px,#0000 4px 14px);border:6px double #2d6b3f;transform:rotate(-2deg);box-shadow:0 26px 40px -18px #000a;color:#1c3a26">
<div class="abs" style="left:34px;top:24px;font:700 26px Montserrat;letter-spacing:.1em">BANK OF BEING TOO NICE</div><div class="abs" style="right:34px;top:26px;font:400 27px Elite">No. 0000001</div>
<div class="abs" style="left:34px;top:92px;font:500 23px {DM}">PAY TO</div><div class="abs" style="left:126px;top:70px;font:400 52px Marker">Your customer</div><div class="abs" style="left:126px;top:134px;width:470px;border-top:3px solid #2d6b3f"></div>
<div class="abs" style="right:34px;top:72px;border:4px solid #2d6b3f;background:#fff;font:900 54px/1 Montserrat;padding:12px 18px">$100.50</div>
<div class="abs" style="left:34px;top:166px;font:400 34px Marker">One hundred dollars and fifty cents. Ouch.</div>
<div class="abs" style="left:34px;bottom:30px;font:500 23px {DM}">MEMO <span style="font:400 33px Marker;margin-left:14px">&ldquo;but it&rsquo;s just a cake&rdquo;</span></div><div class="abs" style="right:40px;bottom:34px;font:400 46px Brush;color:#274fa8;border-bottom:3px solid #2d6b3f;padding:0 18px">You, again</div></div>
{ui('c_price.png','left:60px;top:622px',690)}
<div class="abs" style="left:776px;top:630px;width:270px;font:700 30px/1.3 {DM}">Answer 5 quick questions. See what that cake really costs you, and a price that pays you.</div><div class="abs" style="left:776px;top:884px;width:260px;font:500 22px/1.3 {DM};color:#cfeedd">Sample numbers. Yours will be different.</div>{lg2('right:44px;bottom:44px;padding:10px 12px')}</div>''')
# 4 contract
bub=lambda t,x,y,r,fs=48,c='#fff',k='#23203a': f'<div class="abs" style="left:{x}px;top:{y}px;background:{c};color:{k};border-radius:30px 30px 30px 6px;padding:20px 30px;font:500 {fs}px/1.1 {DM},\'Noto Color Emoji\';transform:rotate({r}deg);box-shadow:0 12px 20px -12px #0006">{t}</div>'
P['contract']=('#5b5bd6','#fff','Marker','A thumbs up is not a contract.',f'''<div class="art" style="background:#5b5bd6;color:#fff">
<div class="abs" style="left:56px;top:50px;width:980px;font:900 84px/1 Montserrat;letter-spacing:-.03em">Things that are<br><span style="color:#ffe14d">not a contract:</span></div>
{bub("👍",60,268,-4,84)}{bub("omg YES",60,424,2)}{bub("k",314,320,5,60)}{bub("“we talked about it”",60,534,-2,40)}{bub("❤️ Loved your message",60,638,2,36,'#d9d8ff')}{bub("🤙 (a pinky)",60,738,-2,44)}
<div class="abs" style="left:524px;top:250px;font:400 56px/1 Marker;color:#ffe14d;transform:rotate(-2deg)">This is. ↓</div>
{ui('c_sign.png','left:520px;top:330px',510)}
<div class="abs" style="left:60px;bottom:50px;width:620px;font:700 31px/1.28 {DM}">Pick a contract. The names, dates and deposit fill in. Your customer reads it and signs with a finger.</div>{lg2('right:50px;bottom:60px')}</div>''')
# 5 tastings
rows=[('10:00','VANILLA BEAN','BOARDING','#8dffb0'),('10:30','LEMON CURD','ON TIME','#8dffb0'),('11:00','RED VELVET','FINAL CALL','#ffd23f'),('11:30','&ldquo;JUST A SLIVER&rdquo;','DELAYED','#ff6b5e'),('12:00','SECOND LUNCH','ON TIME','#8dffb0')]
bd=''.join(f'<div style="display:grid;grid-template-columns:112px 1fr 176px;gap:12px;align-items:center;border-bottom:3px solid #000;padding:17px 18px;background:linear-gradient(#23262b 49%,#16181c 51%);font:400 31px ShareMono;color:#ffe9a8;white-space:nowrap"><span>{a}</span><span>{b}</span><span style="color:{d};text-align:right">{c}</span></div>' for a,b,c,d in rows)
P['tasting']=('#16181c','#ffd23f','ShareMono','Now boarding: cake tasting.',f'''<div class="art" style="background:#ffd23f;color:#16181c">
<div class="abs" style="left:56px;top:48px;width:980px;font:900 100px/.95 Montserrat;letter-spacing:-.03em">Now boarding:<br>cake tasting.</div>
<div class="abs" style="left:56px;top:290px;width:614px;background:#0b0c0e;border-radius:12px;overflow:hidden;box-shadow:0 24px 36px -18px #0009"><div style="font:400 27px ShareMono;color:#fff;padding:16px 18px;letter-spacing:.16em;background:#0b0c0e">DEPARTURES &nbsp;FORK GATE</div>{bd}</div>
{ph('c_book.png','right:56px;top:258px',318,630)}
<div class="abs" style="left:56px;top:748px;width:600px;font:700 33px/1.3 {DM}">Set your days and hours, then share one link. Customers pick an open time for a tasting or a design talk. No &ldquo;does 3 work?&rdquo; for nine texts.</div>
<div class="abs" style="left:56px;bottom:48px;white-space:nowrap;font:400 23px ShareMono">PLEASE KEEP YOUR FORK IN THE UPRIGHT POSITION</div>{lg2('right:78px;bottom:48px')}</div>''')
# 6 import
ic=lambda n,x,y: f'<div class="abs" style="left:{x}px;top:{y}px;width:196px;text-align:center"><svg width="72" height="84" viewBox="0 0 72 84"><path d="M6 4h42l18 18v58H6z" fill="#fff" stroke="#1c5b3a" stroke-width="4"/><path d="M48 4v18h18" fill="#cdebd9" stroke="#1c5b3a" stroke-width="4"/><path d="M16 36h40M16 48h40M16 60h40M30 32v36M44 32v36" stroke="#2f9e62" stroke-width="4"/></svg><div style="font:700 20px/1.15 {DM};margin-top:4px;color:#fff;text-shadow:0 1px 3px #0008">{n}</div></div>'
P['import']=('#1f7a8c','#fff','Brush','Which spreadsheet is the real one?',f'''<div class="art" style="background:linear-gradient(#58b7c9,#1f7a8c);color:#fff">
<div class="abs" style="left:56px;top:46px;width:980px;white-space:nowrap;font:900 72px/1.06 Montserrat;letter-spacing:-.03em">We found your order list.<br><span style="color:#fff3a8">All seven of them.</span></div>
{ic('orders.xlsx',46,310)}{ic('orders_new.xlsx',46,460)}{ic('orders_new2.xlsx',46,610)}{ic('orders_FINAL.xlsx',236,372)}{ic('orders_FINAL_<wbr>final.xlsx',236,520)}{ic('DO NOT DELETE .xlsx',236,690)}{ic('orders_FINAL_<wbr>final_v7_<wbr>USE_THIS_ONE<wbr>.xlsx',46,760)}
{ui('c_import.png','left:456px;top:290px',574)}
<div class="abs" style="left:462px;top:728px;width:566px;font:700 31px/1.3 {DM}">Bring in customers, past orders, recipes and your menu from an Excel or CSV file. It matches the columns it can. You check them, then tap Import.</div>
<div class="abs" style="left:262px;bottom:52px;width:420px;font:400 38px/1.05 Brush;color:#fff3a8">No judgment. Okay, a little.</div>{lg2('right:50px;bottom:48px')}</div>''')
import random; random.seed(4)
stars=''.join(f'<circle cx="{random.randint(0,1080)}" cy="{random.randint(0,620)}" r="{random.choice([2,2,3,4])}" fill="#fff" opacity="{random.choice([.4,.7,1])}"/>' for _ in range(70))
pts=[(random.randint(0,1080),random.randint(0,760)) for _ in range(170)]
stars=''.join(f'<circle cx="{x}" cy="{y}" r="{random.choice([2,2,3,4])}" fill="#fff" opacity="{random.choice([.4,.7,1])}"/>' for x,y in pts if not (x<690 and y>30))
# 7 night before
P['xnight']=('#10204a','#fff','PF','’Twas the night before pickup',f'''<div class="art" style="background:linear-gradient(#0c1838,#2a4684 75%,#e9f0fb 75.2%);color:#fff"><svg class="abs" style="left:0;top:0" width="1080" height="1080">{stars}<circle cx="930" cy="150" r="76" fill="#fff3c4"/><circle cx="900" cy="132" r="68" fill="#12214a"/></svg>
<div class="abs" style="left:60px;top:56px;width:820px;font:italic 900 88px/.98 PF">&rsquo;Twas the night<br>before pickup</div>
<div class="abs" style="left:62px;top:262px;width:500px;font:400 37px/1.42 PF">and all through the shop,<br>every box had been ticked,<br>and the mixer could stop.<br><br>The cake had been tucked<br>in the fridge with great care,<br>and there was, somehow,<br>buttercream in your hair.</div>
{ui('c_job.png','right:46px;top:330px;transform:rotate(1.5deg)',480)}
<img src="xpiper.svg" class="abs" style="left:70px;bottom:40px;height:270px"><img src="xpenny.svg" class="abs" style="left:290px;bottom:34px;height:240px">
<div class="abs" style="left:560px;top:838px;width:470px;font:700 28px/1.3 {DM};color:#14244f">The Job Sheet. Six little boxes between you and your pajamas.</div>{lg2('right:60px;bottom:44px')}</div>''')
# 8 Santa quote
nt=lambda t,y,r,c='#fff6bf': f'<div class="abs" style="right:48px;top:{y}px;width:330px;background:{c};color:#2a1a1a;font:400 35px/1.06 Brush;padding:15px 18px;transform:rotate({r}deg);box-shadow:0 10px 16px -10px #000a">{t}</div>'
P['xsanta']=('#b3122b','#fff','PF','Santa asked for a quote.',f'''<div class="art" style="background:#b3122b;background-image:radial-gradient(#ffffff2e 5px,#0000 6px);background-size:74px 74px;color:#fff">
<div class="abs" style="left:56px;top:50px;width:980px;font:900 92px/1 PF">Santa wants a cake.<br><i style="color:#ffe08a">Dot has questions.</i></div>
<div class="abs" style="left:56px;top:270px;font:400 30px ShareMono;background:#7d0a1c;padding:12px 18px">QUOTE #1225 &nbsp;/&nbsp; S. CLAUS &nbsp;/&nbsp; DUE DEC 25</div>
{ui('c_santa.png','left:56px;top:356px',640)}
{nt('&ldquo;Sometime overnight&rdquo; is not a time.',366,2)}{nt('&ldquo;Down the chimney&rdquo; is not an address.',488,-2,'#d8f5e4')}{nt('Cookies are not a deposit.',610,1.5)}{nt('Reindeer: carrots only.',724,-2,'#d8f5e4')}
<img src="xdot.svg" class="abs" style="left:30px;bottom:30px;height:360px"><div class="abs" style="left:300px;top:770px;width:380px;font:700 30px/1.3 {DM}">Dot, our AI detail checker, looks over every quote before you send it. She has no idea who he is.</div>{lg2('right:56px;bottom:56px')}</div>''')
# 9 merry
row=''.join(f'<img src="{f}" style="height:{h}px">' for f,h in(('xdot.svg',230),('xpiper.svg',310),('xrosie.svg',280),('xpenny.svg',280)))
P['xmerry']=('#0b4a3a','#fff','Lime','The kitchen is closed.',f'''<div class="art" style="background:#0b4a3a;color:#fff"><div class="abs" style="left:0;right:0;top:0;height:64px;background:repeating-linear-gradient(90deg,#c9182f 0 90px,#fff 90px 180px);border-radius:0 0 18px 18px"></div>
<div class="abs" style="left:0;right:0;top:108px;text-align:center;font:400 92px/1.1 Lime;color:#ffe08a;text-shadow:0 0 26px #ffb84d99">Sorry, We&rsquo;re Merry</div>
<div class="abs" style="left:0;right:0;top:240px;text-align:center;font:700 37px {DM}">The kitchen is closed. The stretchy pants are on.</div>
<div class="abs" style="left:100px;width:880px;top:318px;display:flex;justify-content:space-between;align-items:flex-end;height:310px">{row}</div>
<div class="abs" style="left:0;right:0;bottom:0;height:450px;background:#f7fbff;border-radius:50% 50% 0 0/60px 60px 0 0"></div>
{ui('c_block.png','left:110px;top:694px;border:3px solid #c9182f',860)}
<div class="abs" style="left:110px;top:878px;width:560px;font:700 31px/1.3 {DM};color:#12372d">Block the days and your order form stops offering them. Merry Christmas from Piper, our AI helper, and friends.</div>{lg2('right:110px;bottom:68px')}</div>''')
exec("for k,(bg,fg,font,hook,art) in P.items():"+tail)
K=list(P)
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--allow-file-access-from-files'])
    for a in ('p_','s_'):
        for k in K:
            pg=b.new_page(viewport={'width':1080,'height':1080 if a=='p_' else 1920}); pg.goto('file:///home/claude/soc9/'+a+k+'.html'); pg.evaluate('document.fonts.ready'); pg.wait_for_timeout(350); pg.screenshot(path=a+k+'.png'); pg.close()
    b.close()
for n,ks in (('sheet1',K[:6]),('sheet2',K[6:])):
    c=Image.new('RGB',(2400,1600 if len(ks)>3 else 800),'#fff')
    for i,k in enumerate(ks): c.paste(Image.open(f'p_{k}.png').convert('RGB').resize((790,790)),((i%3)*800,(i//3)*800))
    c.save(n+'.png')
d=Image.new('RGB',(2520,500),'#fff')
for i,k in enumerate(K): d.paste(Image.open(f's_{k}.png').convert('RGB').resize((275,489)),(i*280,0))
d.save('sheet_s.png')
