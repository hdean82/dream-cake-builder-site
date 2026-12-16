from base import *
O='dreamcakebuilder.com · Orders'; W='dreamcakebuilder.com · Your Website'; END='dreamcakebuilder.com'
char=lambda f,h: f'<img src="{f}.svg" style="height:{h}px">'
hb=lambda *a: '<div class="hb full">'+''.join(a)+'</div>'
X=lambda x,e='': f'<div style="flex:1;{e}">{x}</div>'
# timer
poly='<svg width="1080" height="300" viewBox="0 0 1080 300" style="margin-left:-70px;max-width:none"><path d="M0 160 L60 160 80 150 100 168 130 158 190 160 210 152 236 166 300 160 340 158 372 168 400 150 430 60 456 250 480 30 506 270 530 20 558 262 580 70 604 240 630 10 660 280 686 50 712 230 740 90 764 220 790 40 820 262 850 110 880 200 910 130 940 178 970 152 1000 165 1080 160" fill="none" stroke="#d21f34" stroke-width="8" stroke-linejoin="round"/></svg>'
st=lambda t: f'<div style="border:10px solid #d21f34;color:#d21f34;font:900 84px/1 Montserrat;padding:18px 30px;transform:rotate(-5deg)">{t}</div>'
deck('timer','body{background:#efe6d2;background-image:linear-gradient(#c9b98c55 2px,#0000 2px),linear-gradient(90deg,#c9b98c55 2px,#0000 2px);background-size:40px 40px;color:#2a1b1b}.k{font:400 32px Elite;letter-spacing:.05em}.rows>div{background:#fffaf0;padding:17px 28px}.rows b{font:400 36px Elite;color:#d21f34;width:130px}',[
 K('Lie detector test / Subject: a cake artist')+T('&ldquo;It&rsquo;ll only<br>take an hour.&rdquo;',114)+poly+st('NICE TRY'),
 T('The full<br>confession',100)+R([[f'<b>{a}</b>',f'<span>{b}</span>'] for a,b in [('9:00','Bake the layers.'),('10:40','Mix &ldquo;dusty rose.&rdquo;'),('11:30','Mix it again. Less dusty.'),('1:15','Answer one quick DM.'),('2:05','Answer fourteen more.'),('4:30','Pipe the border. Scrape it. Pipe it.'),('6:15','&ldquo;Almost done.&rdquo;')]]),
 T('The machine<br>doesn&rsquo;t lie.',108)+ui('u_clock.png',940,O)+P('Tap <b>Start Timer</b> on the order. Stop it when you take a break. The time adds up, and so does what your time was worth.')+SMP.format('order'),
 T('Now put that<br>in your price.',112)+P('Time a few cakes and What Should I Charge? offers your real average hours. Not the hopeful ones.','font-size:46px')+hb(char('piper',380),X(P('&ldquo;I believed you.&rdquo;','font:400 50px/1.2 Elite')+P('Piper, our AI helper','font-size:32px;margin-top:12px')))+B('#d21f34','#fff')],
 ['The confession →','The evidence →','The sentence →',END],
 T('&ldquo;It&rsquo;ll only<br>take an hour.&rdquo;',120)+poly.replace('margin-left:-70px;','')+st('NICE TRY')+ui('u_clock.png',940,O))
# vending
sl=lambda c,e,t: f'<div style="background:#fff4df;color:#2b1714;border:6px solid #2b1714;border-radius:16px;text-align:center;padding:20px 8px 14px"><div style="font:96px/1.1 \'Noto Color Emoji\'">{e}</div><div style="font:800 31px/1.15 \'DM Sans\';margin:12px 0 10px">{t}</div><div style="background:#16121a;color:#8dffb0;font:400 32px Mono;padding:4px 0">{c}</div></div>'
deck('vending','body{background:#e8402f;color:#fff}.t{font:400 130px/1 Abril;letter-spacing:0}.led{background:#16121a;color:#8dffb0;font:400 42px/1.2 Mono;padding:22px 30px;border-radius:12px}',[
 T('Website<br>Snacks',190)+'<div class="led full" style="font-size:60px;text-align:center;padding:40px">PRESS A BUTTON.<br>GET A NEW SECTION.</div>'+hb(char('piper',330),X(P('Crumpled dollars welcome.','font:400 58px/1.15 Abril;color:#ffe08a'))),
 T('Today&rsquo;s menu',110)+'<div class="full" style="display:grid;grid-template-columns:repeat(3,1fr);gap:24px">'+sl('A1','⏳','Holiday Countdown')+sl('A2','🎬','Video')+sl('A3','🏷️','Special Offer')+sl('B1','👣','How It Works Steps')+sl('B2','🧑‍🍳','Meet the Team')+sl('B3','💌','Your Own Words')+'</div>'+P('Nothing gets stuck. Nobody kicks the machine.','font-size:44px'),
 T('The real<br>machine',120)+ui('x_add.png',940,W)+P('Pick a section, fill it in, and move things around until your home page feels right.'),
 '<div class="led" style="font-size:90px">THUNK.</div>'+T('Your home page<br>just got better.',104)+P('Build your own cake website while you run your orders. Same place, same login.','font-size:46px')+B('#ffe08a','#4a1a12')],
 ['See the menu →','Pick one →','Thunk →',END],
 T('Website<br>Snacks',180)+'<div class="led" style="font-size:52px">PRESS A BUTTON. GET A NEW SECTION.</div>'+ui('x_add.png',940,W))
stars='<svg style="position:absolute;inset:0;z-index:-1" width="1080" height="1920">'+''.join(f'<circle cx="{(i*397)%1080}" cy="{(i*631)%1920}" r="{1+i%3}" fill="#fff" opacity="{.3+(i%5)/8}"/>' for i in range(130))+'</svg>'
# dot
deck('dot','body{background:linear-gradient(#0b1033,#27206a 70%,#56308a);color:#fff;z-index:0}.k{font:400 34px Mono;color:#7df0c8}.g{color:#7df0c8}.rows>div{background:#ffffff14;color:#fff;font:400 40px/1.2 Mono;padding:26px 30px}.rows em{color:#7df0c8}.rows .no{color:#ff7a8a}',[
 stars+K('Mission Control // Quote 1042')+T('Houston,<br>we have<br><span class="g">no deposit.</span>',150)+hb(X(P('This is why we do a countdown.','font-size:46px')),char('dot',430)),
 stars+K('Final systems check')+T('Go or no go?',112)+R([['<span>Cake design</span>','<em>GO</em>'],['<span>Guest of honor</span>','<em>GO</em>'],['<span>Delivery address</span>','<em class="no">&ldquo;near the church&rdquo;</em>'],['<span>Allergies</span>','<em class="no">nobody asked</em>'],['<span>Deposit</span>','<em class="no">drifting in space</em>']]),
 stars+T('Dot caught it<br>on the launch pad.',94)+ui('v_dot.png',940,O)+P('Dot&rsquo;s Ready Check looks over your quote before you send it and lists what&rsquo;s missing. She flags it. You fix it.')+SMP.format('quote'),
 stars+T('Cleared<br>for launch.',150)+hb(char('dot',400),X(P('Dot is our AI detail checker. She has never once enjoyed the view.','font-size:44px')))+B('#7df0c8','#0b1033')],
 ['Systems check →','Meet Dot →','Liftoff →',END],
 stars+T('Houston,<br>we have<br><span class="g">no deposit.</span>',140)+ui('v_dot.png',940,O)+char('dot',300))
# contract
bb=lambda t,r=0,fs=58,c='#fff',a='flex-start': f'<div style="align-self:{a};background:{c};color:#23203a;border-radius:40px 40px 40px 8px;padding:26px 42px;font:600 {fs}px/1.1 \'DM Sans\',\'Noto Color Emoji\';transform:rotate({r}deg);box-shadow:0 14px 24px -14px #0007">{t}</div>'
deck('contract','body{background:#5b5bd6;color:#fff}.y{color:#ffe14d}',[
 T('Things that are<br><span class="y">not a contract</span>',112)+bb('👍',-4,130)+bb('omg YES',2,64,'#d9d8ff','flex-end')+bb('&ldquo;we talked about it&rdquo;',-2,58)+bb('❤️ Loved your message',2,52,'#d9d8ff','flex-end')+bb('k',-3,64),
 T('Six months later',96)+bb('Quick question! We moved the wedding.',-1,50)+bb('To where?',1,50,'#d9d8ff','flex-end')+bb('A boat 🛥️',-1,60)+bb('The cake is four tiers.',1,50,'#d9d8ff','flex-end')+bb('You said that was fine 👍',-1,54)+P('You said no such thing. Can you prove it?','font-size:46px;color:#ffe14d'),
 T('<span class="y">This</span> is a contract.',86)+f'<div class="ui c" style="width:800px"><img src="u_sign.png"></div>'+'<span style="font:500 26px \'DM Sans\';opacity:.8">Sample customer shown.</span>',
 T('Signed. Saved.<br><span class="y">Settled.</span>',116)+R([['<span>Pick a contract. The names, dates and deposit fill in.</span>'],['<span>They sign with a finger, before they pay online.</span>'],['<span>You both keep a signed copy. It can&rsquo;t be changed.</span>']])+P('The boat is still a whole other conversation.','font-size:38px')+B('#ffe14d','#2b2970')],
 ['What happened next →','The fix →','What you get →',END],
 T('A thumbs up<br>is not a<br><span class="y">contract.</span>',130)+bb('👍',-4,100,'#fff','center')+f'<div class="ui" style="width:720px;height:600px"><img src="u_sign.png" style="margin-top:-280px"></div>')
# vanilla
pf=lambda e,n,m,b,bg,w=940: f'<div style="width:{w}px;background:#fff;border-radius:34px;overflow:hidden;box-shadow:0 30px 50px -26px #7a1f2bcc;color:#3a1420;align-self:center"><div style="height:{380 if w>500 else 190}px;background:{bg};display:flex;align-items:center;justify-content:center;font:{250 if w>500 else 120}px \'Noto Color Emoji\'">{e}</div><div style="padding:{34 if w>500 else 20}px {44 if w>500 else 26}px"><div style="font:900 {76 if w>500 else 44}px/1 Montserrat">{n}</div><div style="font:700 {34 if w>500 else 25}px \'DM Sans\';color:#d8324a;margin:10px 0">{m}</div><div style="font:500 {44 if w>500 else 30}px/1.3 \'DM Sans\'">{b}</div></div></div>'
deck('vanilla','body{background:#ffd9cf;color:#3a1420}.r{color:#d8324a}',[
 T('Vanilla has a<br><span class="r">dating profile.</span>',116)+pf('🍰','Vanilla','0 miles from your mixer','Soft. Reliable. Great with your parents. Looking for: a birthday in March.','linear-gradient(#ffe9a8,#ffc9b8)',860),
 T('Also single',100)+'<div class="full" style="display:grid;grid-template-columns:1fr 1fr;gap:26px">'+pf('🍫','Chocolate','Online now','Deep. Intense. Will ruin your white shirt.','#d9b8a0',457)+pf('🍓','Strawberry','Very outdoorsy','Real berries. Cries at weddings.','#ffc2cf',457)+pf('🍋','Lemon','Brunch only','Bright. A little zingy. Has opinions.','#fff0a0',457)+pf('🥕','Carrot','It&rsquo;s complicated','&ldquo;I am technically a vegetable.&rdquo;','#ffd2a6',457)+'</div>',
 T('Give them all<br>a <span class="r">good line.</span>',112)+ui('x_flav.png',940,W)+P('Every flavor on your website gets its own description. Stuck? Penny, our AI writer, takes the first pass. You fix it.'),
 T('It&rsquo;s a<br><span class="r">match!</span>',190)+hb('<div style="font:190px \'Noto Color Emoji\'">🍰💘🎂</div>')+P('Vanilla and a birthday in March. We always knew.','font-size:50px')+B('#d8324a','#fff')],
 ['Who else is single? →','Write their bios →','Swipe right →',END],
 T('Vanilla has a<br><span class="r">dating profile.</span>',112)+pf('🍰','Vanilla','0 miles from your mixer','Soft. Reliable. Great with your parents.','linear-gradient(#ffe9a8,#ffc9b8)',640)+ui('x_flav.png',800,W,270))
# penny
nt=lambda t,r,s=78,w=940,x='': f'<div class="c" style="width:{w}px;background:#fff repeating-linear-gradient(#0000 0 61px,#a9c8e8 61px 64px);color:#20304f;padding:34px 44px;transform:rotate({r}deg);box-shadow:0 20px 34px -18px #0009;font:400 {s}px/1.2 Marker;{x}">{t}</div>'
deck('penny','body{background:#ffd93b;color:#22201a}',[
 T('What you want<br>to send:',116)+nt('hi. it is me.<br>the cake lady.<br><span style="color:#c4162d;font-size:150px">PAY ME.</span>',-3,90)+P('Nobody went to cake school for this part.','font-size:46px'),
 T('Drafts 1 to 4',104)+nt('<s>No rush at all!! (please rush)</s>',-1.5,50)+nt('<s>Sorry to bother you about my own money</s>',1,50)+nt('<s>Per my last cake</s>',-1,50)+nt('<s>I know where your party is</s>',1.5,50)+P('Delete. Delete. Delete. Absolutely delete.','font-size:44px'),
 T('Tell Penny<br>instead.',116)+ui('v_penbox.png',940,O)+P('Say what you mean. Penny, our AI writing helper, turns it into an email with that order&rsquo;s details in it.')+P('You read it. You change it. You send it.','font-weight:800'),
 T('Same feelings.<br>Better manners.',106)+'<div class="full" style="background:#fff;border-radius:18px;padding:36px 42px;font:500 40px/1.4 \'DM Sans\';box-shadow:0 20px 34px -20px #0008">Hi Marisol! Your cake is coming up and I can&rsquo;t wait for you to see it. Your balance is due Friday, and you can pay right from your link. Thank you!<div style="font-size:26px;opacity:.65;margin-top:16px">Made-up example.</div></div>'+hb(char('penny',280),X('<div style="display:inline-block">'+B('#22201a','#ffd93b')+'</div>'))],
 ['Read the drafts →','There is a better way →','The nice version →',END],
 T('You hate<br>this part.',140)+nt('hi. it is me.<br>the cake lady.<br><span style="color:#c4162d">PAY ME.</span>',-3,84,860)+ui('v_penbox.png',920,O))
# tasting
rows=[('10:00','VANILLA BEAN','BOARDING','#8dffb0'),('10:30','LEMON CURD','ON TIME','#8dffb0'),('11:00','RED VELVET','FINAL CALL','#ffd23f'),('11:30','&ldquo;JUST A SLIVER&rdquo;','DELAYED','#ff6b5e'),('12:00','SECOND LUNCH','ON TIME','#8dffb0')]
bd='<div class="full" style="background:#0b0c0e;border-radius:18px;overflow:hidden;box-shadow:0 24px 40px -18px #0009"><div style="font:400 38px Mono;color:#fff;padding:22px 28px;letter-spacing:.14em">DEPARTURES / FORK GATE</div>'+''.join(f'<div style="display:grid;grid-template-columns:160px 1fr 250px;gap:14px;border-bottom:4px solid #000;padding:27px 28px;background:linear-gradient(#23262b 49%,#16181c 51%);font:400 46px Mono;color:#ffe9a8;white-space:nowrap"><span>{a}</span><span>{b}</span><span style="color:{d};text-align:right">{c}</span></div>' for a,b,c,d in rows)+'</div>'
deck('tasting','body{background:#ffd23f;color:#16181c}.m{font:400 36px/1.3 Mono}',[
 T('Now boarding:<br>cake tasting.',124)+bd+'<div class="m">PLEASE KEEP YOUR FORK IN THE UPRIGHT POSITION</div>',
 T('Safety briefing',108)+R([['<b>1</b>','<span>Put your own frosting on before helping others.</span>'],['<b>2</b>','<span>The nearest napkin may be behind you.</span>'],['<b>3</b>','<span>Emergency exits are for people who say &ldquo;I don&rsquo;t like cake.&rdquo;</span>'],['<b>4</b>','<span>Grandma has been upgraded.</span>']],'gap:24px'),
 hb(X(T('Booking<br>is open.',84)+P('Set your days and hours, then share one link.','margin-top:40px')+P('Customers pick an open time for a tasting or a design talk.','margin-top:28px')+P('No &ldquo;does 3 work?&rdquo; for nine texts.','margin-top:28px;font-weight:800')),ph('r_book.png',470,1060)),
 T('You have<br>arrived at<br>&ldquo;yes.&rdquo;',150)+P('They tasted. They cried a little. Tap Start a Quote and their details come along.','font-size:46px')+'<div class="m">THANK YOU FOR FLYING WITH BUTTERCREAM.</div>'+B('#16181c','#ffd23f')],
 ['Safety briefing →','Check in →','Now landing →',END],
 T('Now boarding:<br>cake tasting.',120)+bd+P('One link. They pick the time.','font-size:54px'))
# bouncer
rope='<svg width="1080" height="230" viewBox="0 800 1080 230" style="margin-left:-70px;max-width:none"><path d="M58 830 Q300 985 540 830 Q780 985 1022 830" fill="none" stroke="#c4213f" stroke-width="30"/><g fill="#e6b65a" stroke="#8d6420" stroke-width="3"><rect x="46" y="830" width="24" height="190"/><rect x="528" y="830" width="24" height="190"/><rect x="1010" y="830" width="24" height="190"/><circle cx="58" cy="824" r="24"/><circle cx="540" cy="824" r="24"/><circle cx="1022" cy="824" r="24"/></g></svg>'
deck('bouncer','body{background:radial-gradient(circle at 50% 0,#5a1c53,#1a1020 70%);color:#fff}.t{font-family:Lime;font-weight:400;letter-spacing:0;color:#ffd58a;text-shadow:0 0 22px #ff8f5a88}.rows>div{background:#ffffff14;color:#fff}.rows em{color:#ff8aa0}',[
 T('Sorry.<br>List&rsquo;s full.',170)+P('The cookie boxes have a bouncer now.','font-size:54px')+rope,
 T('Heard at<br>the rope',110)+R([['<span>&ldquo;I&rsquo;m with the baker.&rdquo;</span>','<em>No.</em>'],['<span>&ldquo;I only need two dozen.&rdquo;</span>','<em>No.</em>'],['<span>&ldquo;It&rsquo;s for a baby.&rdquo;</span>','<em>Cute. No.</em>'],['<span>&ldquo;I&rsquo;m your Aunt Linda.&rdquo;</span>','<em>Hi, Linda. No.</em>'],['<span>&ldquo;What if I bring wine?&rdquo;</span>','<em>...Go on.</em>']]),
 T('House rules',110)+ui('x_pre.png',940,W)+P('Set your last order day and how many orders you can stand. Your website stops taking pre-orders when it fills up.'),
 T('At order 40,<br>it stops.',124)+P('And you get to sleep the night before Valentine&rsquo;s Day. Imagine.','font-size:50px')+rope+B('#ffd58a','#3a1236')],
 ['Who&rsquo;s outside? →','The rules →','Closing time →',END],
 T('Sorry.<br>List&rsquo;s full.',160)+P('The cookie boxes have a bouncer now.','font-size:50px')+ui('x_pre.png',920,W))
# allergy
sus=lambda e,n,q: f'<div style="display:flex;align-items:center;gap:30px;background:#fff;border-radius:18px;padding:18px 32px;width:100%"><span style="font:100px/1.1 \'Noto Color Emoji\'">{e}</span><div style="flex:1"><div style="font:400 42px Mono">{n}</div><div style="font:600 37px/1.2 \'DM Sans\';margin-top:4px">{q}</div></div></div>'
deck('allergy','body{background:#dfe6ea;background-image:repeating-linear-gradient(#0000 0 117px,#b7c4cc 117px 120px);color:#15181b}.r{color:#d8202f}',[
 T('It&rsquo;s always the<br><span class="r">strawberries.</span>',118)+'<div class="c" style="font:430px/1.1 \'Noto Color Emoji\'">🍓</div>'+P('&ldquo;Oh, did I not mention that?&rdquo;<br>(Texted during pickup.)','font-size:48px'),
 T('The lineup',112)+sus('🥛','SUSPECT NO. 1','Whole. Claims to be 2%.')+sus('🥜','SUSPECT NO. 2','Says he was never in the kitchen.')+sus('🥚','SUSPECT NO. 3','Cracked in under a minute.')+sus('🍓','SUSPECT NO. 4','Had seeds. Had motive.'),
 T('Put it on<br>the record.',116)+ui('v_all.png',940,O)+P('Mark it on the order once, and it goes on the cake card, too.')+SMP.format('order'),
 T('You still<br>double-check.',122)+P('Ask your customer. Read your labels. The note is there so nobody has to remember it at 5 AM.','font-size:48px')+P('You&rsquo;re the pro. We just write it down.','font-weight:800;font-size:48px')+B('#d8202f','#fff')],
 ['See the lineup →','The record →','One more thing →',END],
 T('It&rsquo;s always the<br><span class="r">strawberries.</span>',112)+'<div style="font:330px/1.1 \'Noto Color Emoji\'">🍓</div>'+ui('v_all.png',940,O))
if __name__=='__main__':
    K1=['timer','vending','dot','contract','vanilla']; K2=['penny','tasting','bouncer','allergy']
    render(K1+K2); sheet(K1,'sh2.png'); sheet(K2,'sh3.png')
