from base import *
import base
import d1,d2,d3
from d2 import O,W,hb,X,char,END,rope,stars
from d3 import ic,pap,mast,aw,sky,N
from d1 import stand,tabs
fw=lambda p,h: h if p=='m0' else round(h*.9)  # always facing forward (owner, Dec 16)
A=lambda p,h,pos,z=5: f'<img src="m0.png" style="position:absolute;{pos};height:{fw(p,h)}px;max-width:none;z-index:{z};filter:drop-shadow(0 18px 20px #0005)">'
M=lambda p,h: f'<img src="m0.png" style="height:{fw(p,h)}px;filter:drop-shadow(0 18px 20px #0005)">'
tag=lambda t,c: f'<div style="background:{c};color:#fff;font:800 28px Montserrat;letter-spacing:.06em;padding:12px 20px;border-radius:8px">{t}</div>'
OLD=tag('✕ &nbsp;THE OLD WAY','#5b4a55'); NEW=tag('✓ &nbsp;ON DREAM CAKE BUILDER','#c12c7e')
old=lambda t,fs=50: f'<div class="full" style="background:#fffdf3;color:#3a2f3a;font:400 {fs}px/1.22 Marker,\'Noto Color Emoji\';padding:28px 36px;border-radius:6px;transform:rotate(-.8deg);box-shadow:0 16px 28px -16px #0009">{t}</div>'
def cmp(t,o,img,url,cap,h=None,s=None,y=0,z=88):
    u=ui(img,940,url,h)
    if y: u=u.replace(f'<img src="{img}"',f'<img style="margin-top:-{y}px" src="{img}"')
    return (T(t,z) if t else '')+f'<div class="full" style="display:flex;flex-direction:column;gap:18px;align-items:flex-start">{OLD}{old(o)}</div><div class="full" style="display:flex;flex-direction:column;gap:18px;align-items:flex-start">{NEW}{u}</div>'+P(cap,'font-size:37px')+(SMP.format(s) if s else '')
def cmp2(t,o,phone,cap,s=None): return T(t,88)+hb(f'<div style="width:420px;display:flex;flex-direction:column;gap:20px;align-items:flex-start">{OLD}{old(o,44)}<div style="height:26px"></div>{NEW}'+P(cap,'font-size:37px')+(SMP.format(s) if s else '')+'</div>',ph(phone,470,920)).replace('gap:34px','gap:50px')
def fin(t,p,shot,bg,fg,pose='m0',z=116,url=None):
    url=url or {'h_desk':'dreamcakebuilder.com','h_demo':'A demo website made on dreamcakebuilder.com','h_studio':'dreamcakebuilder.com/studio'}[shot]
    return T(t,z)+P(p,'font-size:44px')+ui(shot+'.png',940,url,400)+'<div class="full" style="height:250px;position:relative"><div style="position:absolute;left:0;bottom:30px">'+B(bg,fg)+'</div>'+A(pose,470,'right:0;bottom:-40px')+'</div>'
def put(k,one,three,four,pose='m0'):
    css,s,f,st=D[k]; D[k]=(css,[one,s[1],three,four],f,st); MP[k]='m0'
def one(k): return D[k][1][0]
put('rentals',one('rentals').replace('height:1100px','height:1080px').replace('align-self:center;padding:36px 60px','align-self:flex-start;padding:36px 50px')+A('mT',410,'right:-30px;top:265px'),
 cmp('We put out an alert.','&ldquo;Hi! Random question. Do you still have my stand?&rdquo; (sent 4 times)','u_rent.png',O,'Item, due date and deposit, right on the order. Red means overdue. (So does crying.)',410,'order',160),
 fin('FOUND.','Cake stands belong with their families.','h_desk','#ffe08a','#4a2f1e','mL',170),'mT')
D['rentals'][1][3]  # (kept simple)
put('twoam',one('twoam').replace('It is about your website. It cannot wait until morning.','It is about your website.<br>It cannot wait<br>until morning.')+A('mT',420,'right:-40px;bottom:-30px'),
 T('Your customers<br>saw <span class="g">nothing.</span>',100)+f'<div class="full" style="display:flex;flex-direction:column;gap:18px;align-items:flex-start">{OLD}{old("Breaking your whole website live, in front of everybody, at 2 AM.")}</div><div class="full" style="display:flex;flex-direction:column;gap:18px;align-items:flex-start">{NEW}<div class="ui" style="width:940px"><img src="x_bar.png"></div></div>'+P('Your live website stays put until you tap <b>Save to My Website</b>. The sprinkle page stays between us.'),
 fin('At breakfast','Still love it? Save. What were you thinking? Discard. We will never speak of the sprinkle page.','h_demo','#ff5a4d','#fff','m0',120),'mT')
put('timer',one('timer')+A('mR',440,'right:-20px;bottom:-30px'),
 cmp('The machine doesn&rsquo;t lie.','&ldquo;Uhh... a few hours?&rdquo;','u_clock.png',O,'Tap <b>Start Timer</b>, stop it for breaks, and see what your time was worth. Sit down first.',None,'order'),
 fin('Now put that<br>in your price.','Time a few cakes and What Should I Charge? offers your real average hours. Not the hopeful ones.','h_desk','#d21f34','#fff','mR',108),'mR')
put('vending',T('Website<br>Snacks',190)+'<div class="led full" style="font-size:60px;text-align:center;padding:40px">PRESS A BUTTON.<br>GET A NEW SECTION.</div>'+hb(M('mW',470),X(P('Crumpled dollars welcome.','font:400 66px/1.15 Abril;color:#ffe08a'))),
 cmp('The real machine','One page. One blurry photo. &ldquo;DM to order.&rdquo;','x_add.png',W,'Pick a section, fill it in, move it around. No exact change needed.',430),
 fin('Thunk.<br>Better website.','Build it where you run your orders. Nobody has to kick the machine.','h_demo','#ffe08a','#4a1a12','m0',112),'mW')
put('dot',stars+K('Mission Control // Quote 1042')+T('Houston,<br>we have<br><span class="g">no deposit.</span>',150)+hb(M('mT',420),X(P('This is why we do a countdown.','font-size:42px')),char('dot',250)).replace('gap:34px','gap:10px'),
 stars+cmp('Dot caught it.','Remembering the deposit in the shower. On Thursday. The party is Friday.','v_dot.png',O,'Dot&rsquo;s Ready Check looks over your quote before you send it. She flags it. You fix it.',None,'quote'),
 stars+fin('Cleared<br>for launch.','Dot is our AI detail checker. She has never once enjoyed the view.','h_desk','#7df0c8','#0b1033','mL',130),'mT')
put('contract',one('contract').replace('<div style="align-self:flex-end;background:#d9d8ff;color:#23203a;border-radius:40px 40px 40px 8px;padding:26px 42px;font:600 52px','<div style="align-self:flex-start;background:#d9d8ff;color:#23203a;border-radius:40px 40px 40px 8px;padding:26px 42px;font:600 46px').rsplit('<div style="align-self',1)[0]+A('mL',345,'right:-10px;bottom:-40px'),
 cmp('<span class="y">This</span> is a contract.','&ldquo;Lol ok sounds good 👍&rdquo;','u_sign.png','dreamcakebuilder.com · Your Quote','They sign with a finger, before they pay online. Thumbs don&rsquo;t count.',590,'customer',525),
 fin('Signed. Saved.<br><span class="y">Settled.</span>','You both keep a signed copy. The boat is still a whole other conversation.','h_desk','#ffe14d','#2b2970','m0',112),'mL')
put('vanilla',one('vanilla')+A('mL',390,'right:-30px;top:270px'),
 cmp('Give them all a <span class="r">good line.</span>','Flavors: vanilla, choc, straw, other','x_flav.png',W,'Every flavor gets its own bio. Penny, our AI writer, takes the first pass. No fish photos.',430,None,0,74),
 fin('It&rsquo;s a <span class="r">match!</span>','Vanilla and a birthday in March. We always knew.','h_demo','#d8324a','#fff','mW',130),'mW')
from d3 import nt
put('penny',T('What you want<br>to send:',116)+nt('hi. it is me.<br>the cake lady.<br><span style="color:#c4162d;font-size:150px">PAY ME.</span>',-3,90)+P('Nobody went to cake<br>school for this part.','font-size:46px')+'<div></div>'+A('mR',430,'right:-30px;bottom:-40px'),
 cmp('Tell Penny instead.','Typing it. Deleting it. Typing it. Going to bed.','v_penbox.png',O,'Say what you mean. Penny, our AI writing helper, turns it into an email with that order&rsquo;s details. You read it. You send it.'),
 fin('Same feelings.<br>Better manners.','&ldquo;Hi Marisol! Your balance is due Friday, and you can pay right from your link.&rdquo; (Made-up example.)','h_desk','#22201a','#ffd93b','m0',102),'mR')
import re
bd4=d2.bd; i=bd4.rindex('<div style="display:grid'); bd4=bd4[:i].replace('padding:27px 28px','padding:21px 28px')+'</div>'
put('tasting',T('Now boarding:<br>cake tasting.',124)+bd4+'<div class="m" style="width:520px;font-size:40px">PLEASE KEEP YOUR FORK IN THE UPRIGHT POSITION</div>'+A('mW',285,'right:0;bottom:-40px'),
 cmp2('Booking is open.','&ldquo;Does 3 work?&rdquo; &ldquo;4?&rdquo; &ldquo;Next Thursday?&rdquo; &ldquo;Who is this?&rdquo;','r_book.png','Set your days and hours and share one link. They pick an open time. You pick a cute apron.','page'),
 fin('You have arrived<br>at &ldquo;yes.&rdquo;','They tasted. They cried a little. Start a Quote brings their details along.','h_desk','#16181c','#ffd23f','mT',104),'mW')
put('bouncer',T('Sorry.<br>List&rsquo;s full.',170)+P('The cookie boxes<br>have a bouncer now.','font-size:54px')+'<div style="height:300px"></div>'+A('m0',450,'left:245px;bottom:15px',2)+'<div style="position:absolute;left:0;bottom:-20px;z-index:3">'+rope+'</div>',
 cmp('House rules','&ldquo;Closed!!&rdquo; &ldquo;Ok one more.&rdquo; &ldquo;Ok FINE, two more.&rdquo;','x_pre.png',W,'Set your last day and your limit. When it&rsquo;s full, your website says no so you don&rsquo;t have to.',430),
 fin('At order 40,<br>it stops.','And you sleep the night before Valentine&rsquo;s Day. Imagine.','h_demo','#ffd58a','#3a1236','mR',120),'m0')
put('allergy',T('It&rsquo;s always the<br><span class="r">strawberries.</span>',118)+hb('<div style="font:330px/1.1 \'Noto Color Emoji\'">🍓</div>',M('mL',560)).replace('gap:34px','gap:10px')+P('&ldquo;Oh, did I not mention that?&rdquo;<br>(Texted during pickup.)','font-size:48px'),
 cmp('Put it on the record.','It&rsquo;s in a text. From March. Maybe. Scroll up.','v_all.png',O,'Mark it on the order once, and it goes on the cake card, too. No scrolling to March.',None,'order',0,80),
 fin('You still<br>double-check.','You&rsquo;re the pro. We just keep the notes. Even the strawberry ones.','h_desk','#d8202f','#fff','m0',116),'mL')
put('price',T('Congratulations!',112)+P('You charged $150. The cake cost you $250.50. You paid them to take it.','font-size:48px;color:#ffe08a')+d3.chk('Your customer','$100.50','One hundred and change. Ouch.','&ldquo;but it&rsquo;s just a cake&rdquo;','You, again')+'<div class="full" style="height:200px;display:flex;align-items:flex-end">'+P('Sample numbers.<br>Yours will be different.','font-size:30px;opacity:.8')+'</div>'+A('mT',350,'right:-10px;bottom:-40px'),
 cmp('One honest price.','Pick a number. Panic. Take $40 off.','u_price.png','dreamcakebuilder.com · Baker&rsquo;s Tools','Five quick questions, and it does the math out loud.',462,None),
 fin('Pay yourself.','In this sample: your 8 hours, plus $62.63 the business keeps. Buy yourself a butter.','h_desk','#ffe08a','#0a4a39','mW',130),'mT')
put('visitors',N('Who&rsquo;s been<br>window shopping?',-2,'','font-size:88px;line-height:1;padding:46px 50px')+ui('a_fun.png',920,W,None,1.2)+'<div class="full" style="height:400px;position:relative">'+A('mR',400,'left:0;bottom:-5px')+N('Somebody REALLY likes the wedding cakes.',2.5,'yl','font-size:58px;width:500px;position:absolute;right:0;top:20px')+'<div style="position:absolute;right:0;bottom:10px">'+SMP.format('numbers').replace('numbers shown','numbers shown')+'</div></div>',
 cmp('The evidence','&ldquo;I think my cousin looked at it?&rdquo;','a_src.png',W,'See where they come from, when they visit and who sends a request. Your cousin will be so proud.',385,'numbers'),
 fin('Case solved.','No trench coat needed.','h_demo','#c4162d','#fff','mT',140),'mR')
D['visitors'][3]
put('beta','<div class="full" style="border:8px solid #23180f;padding:50px 46px;height:1090px;display:flex;flex-direction:column;justify-content:space-between;text-align:center;background:#fffaf0">'+T('HELP<br>WANTED',160)+'<div style="border-top:5px solid #23180f;border-bottom:5px solid #23180f;padding:22px 0;font:400 78px Abril">Bossy cake artists</div>'+hb(X('<div class="e" style="text-align:left;font-size:42px">We build it. You tell us what&rsquo;s wrong with it.<br><br><span class="r">Frosting on shirt preferred.</span></div>'),M('mW',440))+'</div>',
 cmp2('The job','Yelling at your laptop. Nobody hears you.','h_beta.png','Use it on real cakes. Tell us what&rsquo;s wrong. Watch it get fixed.'),
 fin('You&rsquo;re hired.','Free during the beta. A founding price for life. Bring your own snacks.','h_desk','#c3172c','#fff','m0',136),'mW')
put('import',T('We found your<br>order list.<br><span class="y">All 7 of them.</span>',112)+'<div class="full" style="display:flex;justify-content:space-between">'+''.join(ic(n,130) for n in ['orders.xlsx','orders_FINAL.xlsx','DO NOT DELETE .xlsx'])+'</div>'+hb(M('mL',440),X(P('The seventh one is worse.','font-size:60px'))),
 cmp('Bring it all in.','Copy. Paste. Copy. Paste. Cry. Paste.','c_import.png',O,'Bring in an Excel or CSV file. We match the columns we can. You check them, then tap Import. Tina stays behind.',None,'file'),
 fin('One list.<br><span class="y">Just the one.</span>','You may now delete the others. (You won&rsquo;t. We know.)','h_desk','#fff3a8','#12454f','mR',120),'mL')
put('aboutme',one('aboutme')+A('mR',350,'right:-45px;top:395px'),
 cmp('Penny did the reading.','Hi I&rsquo;m a baker and I love cake so yeah','x_write.png',W,'Penny, our AI writer, drafts your website words. Change anything, then tap Use. She won&rsquo;t cry.',None,None,0,78),
 fin('Grade: A','Fridge-worthy. It sounds like you because you fixed it. The dog stayed in.','h_demo','#ffd95a','#2f3b8f','m0',150),'mR')
put('ruffles',mast+K('Late edition · Fondant desk')+T('RUFFLES<br>CHANGE<br><span class="r">DIRECTION</span>',150)+P('They used to go around the cake. They now also go <b>up and down.</b> The editors regret nothing.','font-size:50px')+A('mL',320,'right:-40px;top:250px'),
 cmp('','&ldquo;Imagine it&rsquo;s ruffly. No, like, MORE ruffly.&rdquo; (waving your hands)','ruf.png','dreamcakebuilder.com/studio','Show them in 3D instead, the whole tier or just one side. Rest your arms.',650,None,40),
 fin('Sideways or<br>up-and-down?','Vote in the comments. Then try both in 3D before you roll a thing.','h_studio','#231a1e','#f6efe4','mT',112),'mL')
put('books',one('books')+A('mR',470,'right:-30px;bottom:-40px'),
 cmp('Feed them to Piper.','A shoebox. Labeled &ldquo;taxes??&rdquo;','v_rec.png','dreamcakebuilder.com · Bakery Books','Snap a photo. Piper, our AI helper, fills in the boxes. You check it, then tap Add. The shoebox can retire.',440,'receipt',0,80),
 fin('Dinner is served.','Tonight: crumpled butter receipt, with a report for your tax person.','h_desk','#ffe0a3','#7d1a2b','mT',100),'mR')
put('xsanta',T('Santa wants<br>a cake.<br><span class="y">Dot has<br>questions.</span>',150)+hb(char('xdot',330),X(P('#1225<br>S.Claus','font:400 40px/1.35 Mono;white-space:nowrap')),M('mL',440)).replace('gap:34px','gap:6px'),
 cmp('Dot&rsquo;s report','&ldquo;Just leave it on the roof, I&rsquo;ll see it.&rdquo;','u_santa.png',O,'Dot, our AI detail checker, looks over your quote before you send it. She does not care who you know.',None,'quote'),
 fin('Quote, <span class="y">revised</span>','Chimney delivery: extra. Reindeer: carrots only. Cookies: not a deposit.','h_desk','#ffe08a','#7d0a1c','m0',112),'mL')
put('xnight',one('xnight').replace('font-size:190px','font-size:158px')+A('mL',450,'right:-30px;bottom:60px'),
 sky+cmp('Six little boxes.','Lying awake. &ldquo;Did I box the topper?&rdquo;','c_job.png','dreamcakebuilder.com · Job Sheet','The whole cake on one page. Yes, you boxed the topper. Go to sleep.',None,'order'),
 sky+fin('And to all<br>a <span class="y">good night.</span>','You earned the couch. And the good scraps.','h_desk','#ffe9a8','#14244f','m0',130),'mL')
fr='<div class="full" style="display:flex;justify-content:space-between;align-items:flex-end">'+char('xdot',190)+char('xpiper',260)+M('m0',400)+char('xpenny',240)+'</div>'
put('xmerry',aw+'<div></div>'+T('Sorry,<br>We&rsquo;re Merry',136)+P('The kitchen is closed. The stretchy pants are on.','font-size:50px')+fr,
 cmp('We blocked the day.','Answering DMs under the table at dinner.','u_block.png','dreamcakebuilder.com · Calendar','Block the days you want, and your order form stops offering them. Pajamas count as a reason.',None,'calendar',0,80),
 fin('Merry<br>Christmas','From all of us. Go eat something you didn&rsquo;t make.','h_desk','#ffe08a','#0b4a3a','mT',130),'m0')
# stories: no second character beside her
for k in D:
    css,s,f,st=D[k]; st=re.sub(r'<img src="x?dot\.svg"[^>]*>','',st)
    if k=='xmerry': st=st.replace(d3.fr,'')
    if k=='import': st=re.sub(r'<div style="display:flex;gap:20px;justify-content:center">.*?</div></div></div>','',st,flags=re.S)
    if k=='beta': st=st.replace('font-size:230px','font-size:180px')
    D[k]=(css,s,f,st)
K=['rentals','twoam','timer','vending','dot','contract','vanilla','penny','tasting','bouncer','allergy','price','visitors','beta','import','aboutme','ruffles','books','xsanta','xnight','xmerry']
if __name__=='__main__':
    import sys
    ks=sys.argv[1:] or K; render(ks)
    for i in range(0,len(ks),5): sheet(ks[i:i+5],f'n{i//5+1}.png')
