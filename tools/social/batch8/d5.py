from d4 import *
import d4
# new set (Dec 16): 5 rebuilt + 5 new. Same 4 slides + Story as d4.
Kf=lambda x,e='': f'<div class="k" style="{e}">{x}</div>'
C='.g{color:#7df0c8}.r{color:#ff5a6e}.k{opacity:.85}'
sp='<div style="height:{}px"></div>'
def s1(t,p,h=520,k=''):
    return '<div>'+(Kf(k) if k else '')+T(t,112)+P(p,'margin-top:18px;font-size:46px')+'</div>'+sp.format(h)+A('m0',h,'right:-20px;bottom:-30px')
def lab(title,rows,foot,fs=40):
    r=''.join(f'<div style="display:flex;justify-content:space-between;border-bottom:3px solid #111;padding:9px 0;font:700 {fs}px Montserrat"><span>{a}</span><span>{b}</span></div>' for a,b in rows)
    return f'<div class="full" style="background:#fff;color:#111;border:7px solid #111;padding:22px 32px;text-align:left"><div style="font:900 84px/1 Montserrat;border-bottom:14px solid #111;padding-bottom:6px">{title}</div>{r}<div style="font:500 28px DM Sans;padding-top:10px">{foot}</div></div>'
def card(rom,name,q,sub):
    return f'<div class="full" style="background:#f5e9c8;color:#2a1250;border:8px double #b8892b;border-radius:22px;padding:40px 36px;text-align:center"><div style="font:700 36px Montserrat;letter-spacing:.2em">{rom}</div><div style="font:400 84px/1 Limelight,Abril;margin:14px 0">{name}</div><div style="font:600 46px/1.25 DM Sans">{q}</div><div style="font:800 44px Montserrat;margin-top:16px;color:#a4264f">{sub}</div></div>'
# 1 case
deck('case','body{background:#1d1614;color:#f6efe4}.y{color:#ffe08a}'+C,[
 s1('The Case of the<br>Missing Deposit','She said she would send it tonight. It was not tonight.',500,'Cake Files · Episode 1'),
 T('Statement of<br>the client',100)+old('Mon: &ldquo;Sending it tonight!&rdquo;<br>Tue: &ldquo;Omg I totally forgot.&rdquo;<br>Fri: &ldquo;Can I do half of the half?&rdquo;<br>Sat: ████████',52)+P('Nobody is guilty. Everybody was almost out $320.')+A('m0',330,'right:-20px;bottom:-30px'),
 cmp('Exhibit A','&ldquo;I&rsquo;ll send it tonight!&rdquo; (Tuesday. Of some month.)','p_pay_unpaid.png',O,'Every order shows what is paid, what is due and by when. $0.00 paid is hard to argue with.',None,'order'),
 fin('Case closed.','Record the deposit and the date is booked. No deposit, no mystery.','h_desk','#ffe08a','#4a2f1e','m0',130)],
 ['Open the file →','The statement →','The evidence →','dreamcakebuilder.com'],
 T('The Case of the<br>Missing Deposit',110)+P('She said she would send it tonight.','font-size:48px'))
# 2 forecast
fc=[('MON ⛅','Calm. Suspiciously calm.','2 DMs'),('TUE ⛈️','Scattered &ldquo;do you do fondant&rdquo;','9 DMs'),('WED 🌪️','Pinterest boards touch down','16 DMs'),('THU 🌨️','Powdered sugar, 3 inches','11 DMs'),('FRI ⛈️','Severe &ldquo;actually, can it be blue&rdquo;','23 DMs')]
deck('forecast','body{background:linear-gradient(#2a7fe0,#7fc3ff);color:#fff}.y{color:#ffe08a}'+C,[
 s1('90% chance of<br>&ldquo;quick question.&rdquo;','Cake week outlook, with a chance of Pinterest.',520,'Cake Weather · Channel 4'),
 T('Your 5-day<br>forecast',100)+R([[f'<b>{a}</b>',f'<span>{b}</span>',f'<em>{c}</em>'] for a,b,c in fc])+P('Ok, 6 days. Cake weeks are long.'),
 cmp('See it coming.','A sticky note, a fridge calendar and pure vibes.','s_cal.png','dreamcakebuilder.com · Calendar','Every booked order lands on your calendar with a heart. Print the month, or export it to your own calendar.',None,'orders'),
 fin('Clear skies.<br>Clean counters.','Highs in the 350s. Oven only.','h_desk','#ffe08a','#0b2a55','m0',120)],
 ['Check the radar →','The week →','The radar →','dreamcakebuilder.com'],
 T('90% chance of<br>&ldquo;quick question.&rdquo;',104)+P('Cake Weather, Channel 4','font-size:46px'))
# 3 glowup
deck('glowup','body{background:#ffd3e6;color:#3a1230}.y{color:#c12c7e}'+C.replace('opacity:.85','opacity:1'),[
 s1('I got some<br><span class="y">work done.</span>','Don&rsquo;t make it weird.',620,''),
 T('Same baker.<br><span class="y">New dimension.</span>',100)+P('Our mascot used to be a sticker. Now she has a back, a shadow and an attitude. She will not stop talking about it.','font-size:46px')+A('m0',560,'right:-10px;bottom:-30px')+sp.format(480),
 cmp('Flat is for fondant.','&ldquo;Trust me, the back is nice.&rdquo; (You, holding a flat picture.)','h_studio.png','dreamcakebuilder.com/studio','Design it in 3D and spin it around. Your client sees the back, too.',None,None),
 fin('Come see<br>her at home.','She lives on the home page. Go say hi.','h_desk','#c12c7e','#fff','m0',130)],
 ['Swipe →','Swipe →','Swipe →','dreamcakebuilder.com'],
 T('I got some<br><span class="y">work done.</span>',130)+P('Don&rsquo;t make it weird.','font-size:50px'))
# 4 label
deck('label','body{background:#15bba6;color:#fff}.y{color:#ffe08a}'+C,[
 T('Please read<br>the label first.',104)+lab('Order Facts',[('Texts','47'),('Total Patience','0g'),('Saturated DMs','31g'),('Times We Changed One Thing','9x'),('Deposit','&ldquo;soon&rdquo;')],'*Not a significant source of sleep.',38)+A('m0',400,'right:-20px;bottom:-30px')+sp.format(330),
 T('New recipe.',112)+P('Now made with one link.','font-size:48px')+lab('Order Facts',[('Links Sent','1'),('Texts About the Link','0'),('Buttons','2')],'Serving size: 1 happy client.',44)+A('m0',400,'right:-20px;bottom:-30px')+sp.format(250),
 cmp('Ingredients','47 texts, a screenshot of a screenshot and a deposit &ldquo;soon.&rdquo;','u_sign.png','dreamcakebuilder.com · Your Quote','Your client opens one link, signs with a finger and pays online.',590,'customer',525),
 fin('Best before your<br>next &ldquo;quick question.&rdquo;','May contain fewer texts and traces of free time.','h_desk','#ffe14d','#0b3d37','m0',100)],
 ['Read the label →','New recipe →','Ingredients →','dreamcakebuilder.com'],
 T('Order Facts',150)+P('Contains: fewer texts.<br>May contain: free time.','font-size:50px'))
# 5 tarot
tc=lambda r,t: f'<div style="width:270px;height:410px;border:6px double #b8892b;border-radius:18px;background:#34165f;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#f5e9c8;font:700 26px Montserrat;gap:8px;text-align:center">{r}<img src="m0.png" style="height:260px">{t}</div>'
deck('tarot','body{background:#241046;color:#f5e9c8}.y{color:#ffd95a}'+C,[
 T('Your cake week,<br>according<br>to the cards.',104)+'<div class="full" style="display:flex;justify-content:space-between;align-items:flex-end">'+tc('I','The Vague Client')+tc('II','The Last Minute')+tc('III','The Deposit')+'</div>'+P('The mascot has shuffled. The mascot sees all your DMs.','font-size:42px'),
 card('I','The Vague Client','&ldquo;Just something simple.&rdquo;','It will not be simple.')+P('Next card: The Tower. (It is the pickup list.)','font-size:42px')+A('m0',330,'right:-20px;bottom:-30px')+sp.format(150),
 cmp('The Tower','A stack of sticky notes and one fridge magnet.','s_orders.png','dreamcakebuilder.com · Orders','Orders sort into Requests, Booked, Unpaid and more. The cards can only guess.',None,'orders',0,70),
 fin('The Sun','You sit down. You eat the cake scraps. Nobody is typing.','h_desk','#ffd95a','#2a1250','m0',130)],
 ['Swipe for your fate →','Next card →','The Tower →','dreamcakebuilder.com'],
 T('Your cake week,<br>according<br>to the cards.',104)+P('We are so sorry.','font-size:48px'))
# new 1 midnight
deck('midnight','body{background:#0f1c44;color:#fff}.y{color:#ffe08a}'+C,[
 s1('Your website is<br>busiest <span class="y">after dinner.</span>','Everyone is on the couch, on a phone, with big dreams and no deposit.',480,''),
 T('Who is up?',110)+R([[f'<b>{a}</b>',f'<span>{b}</span>'] for a,b in [('7:48 PM','Window shops wedding cakes, in pajamas.'),('8:30 PM','&ldquo;Do you do dinosaur cakes?&rdquo;'),('9:15 PM','Picks blue. Closes the tab.')]])+P('Sample times. Your shoppers will vary.','font-size:34px'),
 cmp('The Busiest Times','Refreshing your DMs to see who was up. Everyone was up.','a_time.png',W,'See when people visit, where they come from and who sends a request. You get the numbers in the morning.',None,'numbers'),
 fin('Good morning.','Coffee first. Numbers second. Nobody needs a reply at midnight.','h_desk','#ffe08a','#0f1c44','m0',130)],
 ['Who is up? →','The list →','The numbers →','dreamcakebuilder.com'],
 T('Your website is<br>busiest <span class="y">after dinner.</span>',112)+P('Sample numbers. Real couch dwellers.','font-size:44px'))
# new 2 pocket
deck('pocket','body{background:#ffe9a8;color:#3a2a10}.y{color:#c12c7e}'+C.replace('opacity:.85','opacity:1'),[
 s1('Your cake business<br>fits in <span class="y">your pocket.</span>','Tuesday, 4:10 PM. Parking lot. One hand on a box of cupcakes.',520,''),
 T('The office is<br><span class="y">wherever</span><br>you are.',112)+P('The pantry. The car. The one corner of the house with Wi-Fi. Wherever the cake is.','font-size:46px')+A('m0',520,'right:-20px;bottom:-30px')+sp.format(420),
 cmp2('Right here.','Editing your price list from the one corner of the house with Wi-Fi.','h_phone.png','Orders, quotes and your website all work on a phone, too.'),
 fin('Wi-Fi<br>not included.','But the sprinkles are.','h_desk','#c12c7e','#fff','m0',130)],
 ['Your pocket →','The office →','Right here →','dreamcakebuilder.com'],
 T('Your cake business<br>fits in <span class="y">your pocket.</span>',108)+P('Parking lot office. Cupcakes in one hand.','font-size:46px'))
# new 3 pickup parade
deck('parade','body{background:#7a1630;color:#fff}.y{color:#ffe08a}'+C,[
 s1('The pickup<br><span class="y">parade.</span>','Six cakes. Six times. One stranger who is definitely early.',500,''),
 T('Memorized',110)+old('Thu 9: Tess (the lemon one)<br>Wed 1: Dana (nut-free!!)<br>Tue 10: Sam?? Sam.<br>Fri 2: someone named Jordan',48)+P('Written on the back<br>of a receipt. Which is<br>now in the cake.','font-size:44px')+A('m0',330,'right:-20px;bottom:-30px'),
 cmp('The real parade','Memorizing six pickup times and a stranger&rsquo;s name.','s_list.png','dreamcakebuilder.com · Calendar','Date, time, pickup or delivery and the cake, one line each.',None,'orders'),
 fin('Line up.<br>Single file.','Pickup at 9. Sign says &ldquo;please be early.&rdquo; Nobody reads the sign.','h_desk','#ffe08a','#7a1630','m0',120)],
 ['Line up →','The notes →','The list →','dreamcakebuilder.com'],
 T('The pickup<br><span class="y">parade.</span>',130)+P('Six cakes. Six times.','font-size:50px'))
# new 4 today
deck('today','body{background:#d9efe2;color:#12392b}.y{color:#c12c7e}'+C.replace('opacity:.85','opacity:1'),[
 s1('What do I do<br><span class="y">first?</span>','Every cake artist, every morning, staring into the fridge for answers.',520,''),
 T('The old<br>morning',112)+old('9:02 Check DMs<br>9:04 Panic<br>9:05 Coffee<br>9:06 Panic, with coffee',52)+P('This is not a plan.<br>This is a hobby.','font-size:44px')+A('m0',330,'right:-20px;bottom:-30px'),
 cmp('The Today page','Staring into the fridge for answers.','s_prep.png','dreamcakebuilder.com · Today','Prep Due lists each step for each order. Tick it off as you go. (Overdue shows in red, so yes, it will talk to you.)',None,'orders'),
 fin('Good morning.','Open Today. Do the first thing. Then the second thing.','h_desk','#12392b','#fff','m0',130)],
 ['First things first →','The old morning →','Today →','dreamcakebuilder.com'],
 T('What do I do<br><span class="y">first?</span>',120)+P('Open Today.','font-size:50px'))
# new 5 customers
deck('brenda','body{background:#ffd3e6;color:#3a1230}.y{color:#c12c7e}'+C.replace('opacity:.85','opacity:1'),[
 s1('Wait.<br>Who is <span class="y">Brenda?</span>','&ldquo;She wants the same cake as last time.&rdquo; (Which cake? Which time?)',500,''),
 T('The old way<br>to remember',104)+old('Brenda: nut allergy?<br>or was that Brendan?<br>Pink? Blue? Both??',54)+P('Your brain has 40 tabs open. Let us close some.','font-size:44px')+A('m0',330,'right:-20px;bottom:-30px'),
 cmp('Your customers<br>fill in by themselves.','&ldquo;Same as last time!&rdquo; &ldquo;Which time?&rdquo; &ldquo;The good one!&rdquo;','s_cust.png','dreamcakebuilder.com · Customers','Each quote or order you save adds the customer, with their allergies, past orders and what they have paid. Sample customer shown.',None,None),
 fin('Brenda has<br>a file now.','She likes lemon. She is allergic to nuts. She will be back.','h_desk','#c12c7e','#fff','m0',130)],
 ['Who? →','The old way →','The file →','dreamcakebuilder.com'],
 T('Wait.<br>Who is <span class="y">Brenda?</span>',120)+P('Customers fill in by themselves.','font-size:46px'))
K5=['case','forecast','glowup','label','tarot','midnight','pocket','parade','today','brenda']
if __name__=='__main__':
    import sys
    ks=sys.argv[1:] or K5; render(ks)
    for i in range(0,len(ks),5): sheet(ks[i:i+5],f'q{i//5+1}.png')
