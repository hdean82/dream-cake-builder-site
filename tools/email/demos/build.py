"""Six demo looks for our own emails (owner, Dec 23: demos first, nothing real changes until she picks).
Same words in all six (W below, from trialEmail/inviteEmail in tools/edge-functions/beta/index.ts, five of its seven steps).
Run: python3 tools/email/demos/build.py   then: node tools/email/demos/shots.js   Nothing here is sent or imported by a function."""
import pathlib
H=pathlib.Path(__file__).parent; OUT=H/'out'; OUT.mkdir(exist_ok=True)
S='https://www.dreamcakebuilder.com'; I=S+'/assets/email/demos/'; GO=S+'/beta?code=SAMPLE'
SERIF="'Playfair Display',Georgia,'Times New Roman',serif"; SANS="'Source Sans 3',Arial,Helvetica,sans-serif"; LET="Georgia,'Times New Roman',serif"
INK,MUT,LINE,VIO,SOFT='#221d29','#5d5766','#ddd7e5','#6d4bb5','#f2effa'
W=dict(hi='Welcome, Ruby',free='Your 14 days free start now.',card='No card needed.',
 use='Use everything: orders and quotes, your calendar, recipes, Bakery Books and your own website.',
 plan='We&rsquo;ll email you before day 14 so you can pick a plan.',btn='Create Your Password',
 how='That button takes you to choose a password for this email address. Then you&rsquo;re signed in and can open Orders right away. Next time, sign in from the Account page.',
 first='Good First Things to Try',
 fb='Give Feedback is in the menu, and we read everything. While you&rsquo;re getting started, keep your own copy of important order details.',
 studio='Cake Design Studio, Coming Soon.',
 you='This link is just for you, so please don&rsquo;t share it. Questions? Reply to this email.')
T=[('Bring What You Already Have','Import your customers, past orders, menu and recipes from a spreadsheet. You can undo it.'),
 ('Take a Cake Request','Share your order form link, then send a practice request.'),
 ('Turn It Into a Quote and an Order','Add the cake, flavors and price, then save it as an order.'),
 ('Send the Quote Link','See what your client sees.'),
 ('Run a Busy Week','Use the Calendar and the Bake Sheet to plan baking and pickups.')]
CSS="""@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,500;1,500&family=Source+Sans+3:wght@400;600&display=swap');
:root{color-scheme:light dark;supported-color-schemes:light dark}body{margin:0;padding:0;font-variant-numeric:lining-nums}img{border:0;display:block}
@media(max-width:620px){.out{padding:22px 20px 30px!important}.stack{display:block!important;width:auto!important;padding-left:0!important;padding-right:0!important;box-sizing:border-box}.gap{padding-top:26px!important}.hide{display:none!important}.show{display:block!important}.full{width:100%!important;height:auto!important}%s}
@media(prefers-color-scheme:dark){.bg{background:#17131f!important}.ink{color:#f5f1fb!important}.mut{color:#c3bbd0!important}.ln{border-color:#423a51!important}.hard{border-color:#f5f1fb!important}.vi{color:#c6b2f4!important}.soft{background:#251e35!important}.btn{background:#7a57c6!important}}"""
t=lambda a='',s='':f'<table role="presentation" cellpadding="0" cellspacing="0" border="0" {a} style="border-collapse:collapse;{s}">'
def p(x,c='ink',s=''):
    col={'ink':INK,'mut':MUT,'vi':VIO}[c]; return f'<p class="{c}" style="margin:0 0 14px;font-family:{SANS};font-size:17px;line-height:1.55;color:{col};{s}">{x}</p>'
def h(x,z,s='',tag='h1',cls=''):
    return f'<{tag} class="ink {cls}" style="margin:0;font-family:{SERIF};font-weight:500;font-size:{z}px;line-height:1.1;letter-spacing:-.01em;color:{INK};{s}">{x}</{tag}>'
def btn(full=False,s=''):
    return t('width="100%"' if full else '',s)+f'<tr><td class="btn" bgcolor="{VIO}" align="center" style="background:{VIO};border-radius:6px"><a href="{GO}" style="display:block;padding:15px 26px;font-family:{SANS};font-size:18px;line-height:22px;font-weight:600;color:#ffffff;text-decoration:none">{W["btn"]}</a></td></tr></table>'
def name(px=50,z=24):
    return t()+f'<tr><td width="{px+12}" valign="middle"><a href="{S}"><img src="{I}mascot.png" width="{px}" height="{px}" alt=""></a></td><td valign="middle"><a href="{S}" class="ink" style="font-family:{SERIF};font-size:{z}px;line-height:1.1;font-weight:500;color:{INK};text-decoration:none">Dream Cake Builder</a></td></tr></table>'
def foot(line=True,studio=True,you=None):
    a=lambda u,x:f'<a href="{u}" class="mut" style="color:{MUT};text-decoration:underline;text-underline-offset:3px">{x}</a>'
    b=f'border-top:1px solid {LINE};padding-top:18px;' if line else ''
    st=f'<b class="ink" style="color:{INK};font-weight:600">{W["studio"]}</b><br>' if studio else ''
    return f'<div class="ln mut" style="{b}margin-top:28px;font-family:{SANS};font-size:15px;line-height:1.65;color:{MUT}">{st}{W["you"] if you is None else you}{"" if you=="" else "<br>"}{a(S,"Home")} &nbsp; {a(S+"/help","Help")} &nbsp; {a("https://www.instagram.com/dreamcakebuilder","Instagram")} &nbsp; {a("https://www.tiktok.com/@dreamcakebuilder","TikTok")}<br>Dream Cake Builder, 2055 E Brooks Rd, Unit #5100, Memphis, TN 38116</div>'
def page(body,w=600,m='',pad='34px 40px 44px'):
    return f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light dark"><meta name="supported-color-schemes" content="light dark"><title>Your 14 Days Free Start Now</title><style>{CSS.replace('%s',m)}</style></head>
<body class="bg" bgcolor="#ffffff" style="background:#ffffff;-webkit-text-size-adjust:100%"><div style="display:none;max-height:0;overflow:hidden">{W['card']} Create your password and open Orders.</div>
{t('width="100%" class="bg" bgcolor="#ffffff"','background:#ffffff')}<tr><td class="out" align="left" style="padding:{pad}">
<!--[if mso]><table role="presentation" width="{w}"><tr><td><![endif]--><div style="max-width:{w}px">{body}</div><!--[if mso]></td></tr></table><![endif]-->
</td></tr></table></body></html>'''

# 1. The Letter: reads like a note from a person. No button block, no sections, one narrow column.
def letter():
    q=lambda x,s='':f'<p class="ink" style="margin:0 0 20px;font-family:{LET};font-size:18px;line-height:1.65;color:{INK};{s}">{x}</p>'
    steps=''.join(q(f'<b>{a}.</b> {b}','margin-bottom:14px') for a,b in T)
    return page(name(46,22)+f'<div class="mut" style="padding:34px 0 26px;font-family:{LET};font-size:16px;color:{MUT}">Wednesday, December 23</div>'
     +q(W['hi']+',','font-size:24px')+q(f'{W["free"]} {W["card"]} {W["use"]}')
     +f'<p style="margin:4px 0 26px"><a href="{GO}" class="vi" style="font-family:{LET};font-size:23px;line-height:1.4;color:{VIO};text-decoration:underline;text-decoration-thickness:1px;text-underline-offset:7px">{W["btn"]}</a></p>'
     +q(W['how'].replace('That button','That link'))+q(W['first']+':','margin-bottom:14px')+steps+q(W['plan']+' '+W['fb'],'padding-top:6px')
     +f'<p class="ink" style="margin:26px 0 2px;font-family:{SERIF};font-style:italic;font-size:36px;line-height:1.1;color:{INK}">Heather</p>'+q('Dream Cake Builder','font-size:16px')+q('P.S. '+W['studio'],'margin:0')+foot(studio=False),530)

# 2. The Order Ticket: one ruled sheet read like a cake order, a tear line, then boxes to tick.
def ticket():
    def row(a,b,s='',c='mut'): return f'<tr><td class="ln ink" style="border-top:1px solid {LINE};padding:11px 0;font-family:{SANS};font-size:17px;color:{INK};{s}">{a}</td><td class="ln {c}" align="right" style="border-top:1px solid {LINE};padding:11px 0;font-family:{SANS};font-size:17px;color:{MUT if c=="mut" else INK};{s}">{b}</td></tr>'
    r=''.join(row(x,'Included') for x in ['Orders and Quotes','Your Calendar','Recipes','Bakery Books','Your Own Website'])
    top=t('width="100%"')+f'<tr><td class="stack" valign="bottom" style="padding-bottom:20px">{name(54,25)}</td><td class="stack mut" valign="bottom" align="left" width="180" style="padding-bottom:20px;font-family:{SANS};font-size:16px;line-height:1.5;color:{MUT}">Free Trial Order<br>December 23, 2026</td></tr></table>'
    head=t('width="100%"')+f'<tr><td class="hard" style="border-top:3px solid {INK};padding:22px 0 18px">{h(W["hi"],38)}<div style="height:12px;line-height:12px">&nbsp;</div>{p(W["free"]+" Use everything:","ink","margin:0")}</td></tr></table>'
    tot=f'<tr><td class="hard ink" valign="bottom" style="border-top:1px solid {INK};padding:16px 0 20px;font-family:{SERIF};font-size:24px;color:{INK}">Due Today</td><td class="hard ink" align="right" valign="bottom" style="border-top:1px solid {INK};padding:16px 0 20px;font-family:{SERIF};font-size:40px;line-height:1;color:{INK}">$0.00</td></tr>'
    box=lambda a,b:f'<tr><td class="ln" width="42" valign="top" style="border-top:1px solid {LINE};padding:15px 0">{t()}<tr><td class="vb" width="20" height="20" style="width:20px;height:20px;border:2px solid {VIO};border-radius:3px;font-size:1px;line-height:1px">&nbsp;</td></tr></table></td><td class="ln" style="border-top:1px solid {LINE};padding:12px 0">{p(f"<b style=font-weight:600>{a}</b><br><span class=mut style=color:{MUT}>{b}</span>","ink","margin:0")}</td></tr>'
    return page(top+head+t('width="100%"')+r+row('Card','None Needed')+tot+'</table>'+btn(True)+'<div style="height:18px;line-height:18px">&nbsp;</div>'+p(W['how'],'mut')+p(W['plan'],'mut','margin:0')
     +f'<div class="ln" style="border-top:2px dashed #b9afc8;margin:32px 0 26px;font-size:1px;line-height:1px">&nbsp;</div>'+h(W['first'],27,'padding-bottom:16px','h2')
     +t('width="100%"')+''.join(box(*x) for x in T)+'</table>'+f'<div class="ln" style="border-top:1px solid {LINE};padding-top:18px">{p(W["fb"],"mut","margin:0")}</div>'+foot(),560)

# 3. The Big 14: one giant number does the talking, everything else stays small and airy.
def big():
    two=lambda a,b:f'<tr><td class="stack" width="50%" valign="top" style="padding:0 22px 26px 0">{a}</td><td class="stack" width="50%" valign="top" style="padding:0 0 26px 22px">{b}</td></tr>'
    it=lambda i:p(f'<b style="font-weight:600">{T[i][0]}</b><br><span class="mut" style="color:{MUT}">{T[i][1]}</span>','ink','margin:0')
    # the 14 is a picture, because Georgia (the backup font) hangs its 4 below the line; pictures off shows 14 in type
    hero=t()+f'<tr><td valign="bottom" class="stack vi" style="font-family:{SERIF};font-weight:500;font-size:150px;line-height:1;color:{VIO};padding:40px 30px 0 0"><img class="n14" src="{I}14.png" width="262" alt="14" style="width:262px;height:auto"></td><td valign="bottom" class="stack" style="padding:22px 0 0">{h("Days Free<br>Start Now",56,"line-height:1.06",cls="h14")}</td></tr></table>'
    return page(name()+hero+'<div style="height:30px;line-height:30px">&nbsp;</div>'+p(f'{W["hi"]}. {W["card"]} {W["use"]}','ink','font-size:20px;margin-bottom:24px;max-width:540px')+btn()
     +'<div style="height:44px;line-height:44px">&nbsp;</div>'+h(W['first'],27,'padding-bottom:20px','h2')+t('width="100%"')+two(it(0),it(1))+two(it(2),it(3))
     +two(it(4),p('<b style="font-weight:600">Before Day 14</b><br><span class="mut" style="color:'+MUT+'">'+W['plan']+'</span>','ink','margin:0'))+'</table>'+p(W['how'],'mut')+p(W['fb'],'mut','margin:0')+foot(),620,
     '.n14{width:250px!important}.h14{font-size:52px!important}')

# 4. The First Day: numbered steps run down beside a real Orders screen.
def day():
    n=lambda i,a,b:f'<tr><td width="46" valign="top" class="vi" style="font-family:{SERIF};font-size:34px;line-height:1;color:{VIO};padding:0 0 24px">{i}</td><td valign="top" style="padding:3px 0 24px">{p(f"<b style=font-weight:600>{a}</b><br><span class=mut style=color:{MUT}>{b}</span>","ink","margin:0")}</td></tr>'
    left=h(W['first'],27,'padding-bottom:22px','h2')+t('width="100%"')+''.join(n(i+1,*x) for i,x in enumerate(T))+'</table>'
    head=t('width="100%"')+f'<tr><td class="ln" style="border-bottom:1px solid {LINE};padding-bottom:18px">{name()}</td></tr></table>'
    return page(head+'<div style="height:30px;line-height:30px">&nbsp;</div>'+h(W['hi'],46,'padding-bottom:14px')+p(f'{W["free"]} {W["card"]} {W["use"]}','ink','font-size:19px;margin-bottom:22px;max-width:520px')+btn()
     +'<div style="height:14px;line-height:14px">&nbsp;</div>'+p(W['how'],'mut','max-width:560px;margin-bottom:34px')
     +t('width="100%" dir="rtl"')+f'<tr><td class="stack" dir="ltr" width="272" valign="top" style="padding-left:34px"><img class="scr" src="{I}screen.png" width="272" alt="The Today page in Orders, with sample orders" style="width:272px;height:auto"></td><td class="stack gap" dir="ltr" valign="top">{left}</td></tr></table>'
     +f'<div class="ln" style="border-top:1px solid {LINE};padding-top:20px">{p(W["plan"]+" "+W["fb"],"mut","margin:0")}</div>'+foot(),640,'.scr{width:300px!important}')

# 5. The Magazine Page: a masthead, one tall cake photo, a drop cap and short articles under rules.
def mag():
    art=lambda i:f'<div class="hard" style="border-top:1px solid {INK};padding:12px 0 24px">{h(T[i][0],21,"padding-bottom:6px;line-height:1.2","h3")}{p(T[i][1],"mut","margin:0")}</div>'
    mast=t('width="100%"')+f'<tr><td class="hard" style="border-bottom:3px solid {INK};padding-bottom:14px">{t()}<tr><td class="mw" width="80" valign="middle"><img class="mm" src="{I}mascot.png" width="68" height="68" alt=""></td><td valign="middle"><a href="{S}" class="ink mt" style="font-family:{SERIF};font-size:54px;line-height:1;letter-spacing:-.02em;font-weight:500;color:{INK};text-decoration:none">Dream Cake Builder</a></td></tr></table></td></tr><tr><td class="hard mut" style="border-bottom:1px solid {INK};padding:9px 0;font-family:{SANS};font-size:15px;color:{MUT}">Wednesday, December 23 &nbsp;/&nbsp; Your Free Trial</td></tr></table>'
    lead=t('width="100%"')+f'<tr><td class="stack" width="340" valign="top" style="padding:24px 0 0"><img class="full" src="{I}peony.jpg" width="340" alt="A five tier white wedding cake with a cascade of peonies" style="width:340px;height:auto"><div class="mut" style="padding-top:8px;font-family:{SANS};font-size:15px;line-height:1.4;color:{MUT}">Heather, who built Dream, made this cake.</div></td><td class="stack" valign="top" style="padding:24px 0 0 30px">{h(W["hi"].replace(", ",",<br class=hide> "),46,"padding-bottom:16px;line-height:1.04")}{p(W["free"]+" "+W["card"],"ink","font-size:21px;line-height:1.4;margin-bottom:22px")}{btn()}<div style="height:18px;line-height:18px">&nbsp;</div>{p(W["how"],"mut","margin:0")}</td></tr></table>'
    cap=f'<p class="ink" style="margin:30px 0 32px;font-family:{SERIF};font-size:23px;line-height:1.45;color:{INK}"><span class="vi" style="float:left;font-size:80px;line-height:66px;padding:4px 6px 0 0;color:{VIO}">U</span>{W["use"][1:]} {W["plan"]}</p>'
    grid=t('width="100%"')+f'<tr><td class="stack" width="50%" valign="top" style="padding-right:15px">{art(0)}{art(1)}</td><td class="stack" width="50%" valign="top" style="padding-left:15px">{art(2)}{art(3)}</td></tr></table>'+art(4)
    return page(mast+lead+cap+h(W['first'],32,'padding-bottom:16px','h2')+grid+p(W['fb'],'mut','margin:0')+foot(),660,'.mt{font-size:30px!important}.mm{width:54px!important;height:54px!important}.mw{width:64px!important}')

# 6. The Two Weeks: the 14 free days drawn as a planner, with the first things already written in.
def weeks():
    D=[('Wed','23'),('Thu','24'),('Fri','25'),('Sat','26'),('Sun','27'),('Mon','28'),('Tue','29'),('Wed','30'),('Thu','31'),('Fri','Jan 1'),('Sat','2'),('Sun','3'),('Mon','4'),('Tue','5')]
    on={0:'Import',1:'Request',2:'Quote',3:'Send',4:'Plan',13:'Day 14'}
    def cell(i):
        w,d=D[i]; a=i==0; c='#ffffff' if a else INK; big=d.replace('Jan ','')
        k="btn ln" if a else ('soft ln' if i in on else 'ln')
        return f'<td class="cell {k}" width="14.28%" valign="top" style="border:1px solid {LINE};padding:9px 4px 10px 9px;background:{VIO if a else SOFT if i in on else "transparent"}"><div class="wd {"" if a else "mut"}" style="font-family:{SANS};font-size:15px;line-height:1.2;color:{c if a else MUT}">{w}</div><div class="{"" if a else "ink"}" style="font-family:{SERIF};font-size:27px;line-height:1.25;color:{c}">{big}</div><div class="hide {"" if a else "vi"}" style="font-family:{SANS};font-size:15px;line-height:1.2;font-weight:600;color:{c if a else VIO}">{on.get(i,"&nbsp;")}</div></td>'
    grid=t('width="100%"','table-layout:fixed')+'<tr>'+''.join(cell(i) for i in range(7))+'</tr><tr>'+''.join(cell(i) for i in range(7,14))+'</tr></table>'
    ag=lambda d,a,b:f'<tr><td class="ln ink" width="104" valign="top" style="border-top:1px solid {LINE};padding:15px 0;font-family:{SERIF};font-size:19px;line-height:1.35;color:{INK}">{d}</td><td class="ln" valign="top" style="border-top:1px solid {LINE};padding:14px 0">{p(f"<b style=font-weight:600>{a}</b><br><span class=mut style=color:{MUT}>{b}</span>","ink","margin:0")}</td></tr>'
    days=['Wed 23','Thu 24','Fri 25','Sat 26','Sun 27']
    top=t('width="100%"')+f'<tr><td valign="bottom">{name(44,21)}<div style="height:30px;line-height:30px">&nbsp;</div>{h(W["hi"],44)}</td><td class="dot" width="104" valign="bottom" align="right"><img src="{I}dot.png" width="92" alt="" style="width:92px;height:auto"></td></tr></table>'
    return page(top+'<div style="height:16px;line-height:16px">&nbsp;</div>'+p(f'{W["free"]} {W["card"]} {W["use"]}','ink','font-size:19px;margin-bottom:24px')+grid
     +'<div style="height:26px;line-height:26px">&nbsp;</div>'+t('width="100%"')+f'<tr><td class="stack" width="262" valign="top">{btn()}</td><td class="stack gap" valign="top" style="padding-left:20px">{p(W["how"],"mut","margin:0")}</td></tr></table>'
     +h(W['first'],27,'padding:36px 0 16px','h2')+t('width="100%"')+''.join(ag(days[i],*T[i]) for i in range(5))+ag('Tue 5','Day 14',W['plan'])+'</table>'
     +f'<div class="ln" style="border-top:1px solid {LINE};padding-top:18px">{p(W["fb"],"mut","margin:0")}</div>'+foot(),640,'.cell{padding:7px 2px 8px 6px!important}.dot{width:80px!important}')

# THE FIRST DAY on our other emails (owner picked it Dec 23). Words are the live ones; names and the code are samples.
def fd(title,rest,z=46,**k):
    return page(t('width="100%"')+f'<tr><td class="ln" style="border-bottom:1px solid {LINE};padding-bottom:18px">{name()}</td></tr></table><div style="height:30px;line-height:30px">&nbsp;</div>'+h(title,z,'padding-bottom:14px')+rest+foot(studio=False,**k),640,'.scr{width:300px!important}')
def b2(href,label): return btn().replace(GO,href).replace(W['btn'],label)
def code():
    return fd('Your Sign-In Code',p('Type this code on the sign-in page. It works once and expires soon.','ink','font-size:19px;margin-bottom:24px')
     +f'<div class="vi" style="font-family:{SANS};font-size:62px;line-height:1.05;letter-spacing:.1em;font-weight:600;color:{VIO};padding:0 0 28px">482913</div>'
     +p('On this same device? You can tap the button instead.','ink','margin-bottom:16px')+b2(S+'/account','Sign Me In')
     +f'<div class="ln" style="border-top:1px solid {LINE};margin-top:32px;padding-top:20px">'+p('Didn&rsquo;t ask for this? You can ignore this email. Never share this code with anyone, including someone saying they&rsquo;re from Dream Cake Builder.','mut','margin:0')+'</div>',you='Questions? Reply to this email.')
def request():
    R=[('From','Pearl Sample<br>pearl@example.com<br>(555) 201-3344'),('Date','1/9/2027, Birthday'),('Servings','24'),('Flavor','Strawberry'),('Photos','2 attached')]
    row=lambda a,b:f'<tr><td class="ln mut" width="130" valign="top" style="border-top:1px solid {LINE};padding:13px 0;font-family:{SANS};font-size:17px;line-height:1.5;color:{MUT}">{a}</td><td class="ln ink" valign="top" style="border-top:1px solid {LINE};padding:13px 0;font-family:{SANS};font-size:18px;line-height:1.5;font-weight:600;color:{INK}">{b}</td></tr>'
    return fd('New Cake Request From Pearl Sample',p('&ldquo;A cow cake with pink bows, please. She turns one!&rdquo;','ink','font-size:19px;margin-bottom:22px')+b2(S+'/shop','See the Request')
     +'<div style="height:30px;line-height:30px">&nbsp;</div>'+t('width="100%"')+''.join(row(*x) for x in R)+'</table>',you='Turn these emails off in Orders, under Business Settings, Notifications.')
def ending():
    left=(h('4 Days Left, Ruby',46,'padding-bottom:14px')+p('Your free trial ends in 4 days. Pick a plan any time before then so nothing pauses.','ink','font-size:19px;margin-bottom:22px')+b2(S+'/pricing','Choose My Plan')
     +'<div style="height:26px;line-height:26px">&nbsp;</div>'+p('Your cakes, orders and customers stay exactly as they are, and you keep the rest of your free days.')+p('Not sure which plan fits? The pricing page shows what each one includes.','mut','margin:0'))
    return page(t('width="100%"')+f'<tr><td class="ln" style="border-bottom:1px solid {LINE};padding-bottom:18px">{name()}</td></tr></table><div style="height:30px;line-height:30px">&nbsp;</div>'
     +t('width="100%"')+f'<tr><td class="stack" valign="top">{left}</td><td class="stack gap" width="242" valign="top" style="padding-left:34px"><img class="scr" src="{I}screen.png" width="242" alt="The Today page in Orders, with sample orders" style="width:242px;height:auto"></td></tr></table>'+foot(studio=False,you='Questions? Just reply to this email.'),640,'.scr{width:300px!important}')
for i,(n,f) in enumerate([('letter',letter),('ticket',ticket),('big14',big),('firstday',day),('magazine',mag),('twoweeks',weeks),('code',code),('request',request),('ending',ending)],1):
    s=f(); (OUT/f'{i}-{n}.html').write_text(s,encoding='utf8'); print(i,n,len(s)//1024,'KB')
