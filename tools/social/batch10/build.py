"""The 13 paused carousels in the Violet and Timeless look (Dec 23): same jokes, new screens, drawn piping bags, no Studio.
Run in a work folder that holds the pictures from shots.js and node_modules/@fontsource (montserrat, dm-sans, playfair-display ...):
  python3 <repo>/tools/social/batch10/build.py [names]   -> out/<name>-1..4.jpg and -story.jpg"""
import os,sys,re
H=os.path.dirname(os.path.abspath(__file__));R=os.path.join(H,'../../..')
sys.path[:0]=[H+'/../batch7',H+'/../batch8',H+'/../auto']
from PIL import Image
os.makedirs('out',exist_ok=True)
Image.open(H+'/../batch7/poses/m0.webp').save('m0.png')
for n in 'piper dot penny rosie'.split(): open(n+'.svg','w').write(open(f'{R}/assets/friends/{n}-still.svg').read())
import base,d2,d4,d5,eggs
from d4 import *
from d2 import nt
V='#6d4bb5'
for n,k,ws in (('Montserrat','montserrat',(600,700,800,900)),('DM Sans','dm-sans',(400,500,600,700,800)),('Playfair','playfair-display',(500,600))):
    for w in ws:
        f=f'node_modules/@fontsource/{k}/files/{k}-latin-{w}-normal.woff2'
        assert os.path.exists(f),f
        base.BASE=f'@font-face{{font-family:"{n}";font-weight:{w};src:url({f})}}'+base.BASE
base.BASE+='''.ui img[src="s_year.png"]{padding:16px 24px 12px;background:#fff}.ui .u{background:#f1edf8;color:#4b3680}.logo{display:flex;align-items:center;gap:12px;background:#fff;color:#1d1a24;font:600 33px/1 Playfair;padding:9px 20px 9px 14px}.logo img{height:54px}'''
A=lambda h,pos: f'<img src="m0.png" style="position:absolute;{pos};height:{h}px;max-width:none;z-index:5;filter:drop-shadow(0 18px 20px #0005)">'
# captions that changed with the new screens
def sl(k,i,f):
    c,s,ft,st=D[k];s=list(s);s[i]=f(s[i]);D[k]=(c,s,ft,st)
def new3(k,*a,**kw): sl(k,2,lambda _:d4.cmp(*a,**kw))
new3('forecast','See it coming.','A sticky note, a fridge calendar and pure vibes.','s_cal.png','dreamcakebuilder.com · Calendar','Every booked order lands on your calendar with a dot. Print the month, or export it to your own calendar.',None,'orders')
new3('parade','The real parade','Memorizing six pickup times and a stranger&rsquo;s name.','s_list.png','dreamcakebuilder.com · Today','Every cake going out today, in time order, with what is still owed.',None,'orders')
new3('brenda','Your customers<br>fill in by themselves.','&ldquo;Same as last time!&rdquo; &ldquo;Which time?&rdquo;','s_cust.png','dreamcakebuilder.com · Customers','Each quote or order you save adds the customer, with their allergies, past orders and what they have paid.',None,'customer')
new3('tarot','The Tower','A stack of sticky notes and one fridge magnet.','s_orders.png','dreamcakebuilder.com · Orders','Orders sort into Requests, Quotes, Booked and Done. The cards can only guess.',690,'orders',268,70)
new3('label','Ingredients','47 texts, a screenshot of a screenshot and a deposit &ldquo;soon.&rdquo;','u_sign.png','dreamcakebuilder.com · Your Quote','Your client opens one link, signs with a finger and pays online.',None,'customer')
new3('contract','<span class="y">This</span> is a contract.','&ldquo;Lol ok sounds good 👍&rdquo;','u_sign.png','dreamcakebuilder.com · Your Quote','They sign with a finger, before they pay online. Thumbs don&rsquo;t count.',None,'customer')
new3('import','Bring it all in.','Copy. Paste. Copy. Paste. Cry. Paste.','c_import.png',O,'Bring in an Excel or CSV file. We match the columns we can. You check them, then tap Import. Tina stays behind.',640,'file')
D['eggs']=(D['eggs'][0],D['eggs'][1],['Swipe →']*3+['Orders › Shopping'],D['eggs'][3])
P4='<div style="display:flex;justify-content:space-between;align-items:flex-end" class="full">'+''.join(f'<img src="{n}.svg" style="height:{h}px">' for n,h in (('piper',330),('dot',290),('rosie',330),('penny',330)))+'</div>'
deck('team','body{background:#5a3aa3;color:#fff}.y{color:#ffe08a}',[
 T('Meet the team.<br><span class="y">They are all<br>piping bags.</span>',116)+P4+'<div class="full" style="height:300px;display:flex;align-items:center">'+P('Four AI helpers. One is<br>still in training. None<br>of them eats the scraps.','font-size:44px')+'</div>'+A(330,'right:-20px;bottom:-30px'),
 d4.cmp('Dot checks<br>the details','Finding out at pickup that nobody got the delivery address.','v_dot.png',O,'Dot looks over a quote for missing pieces, like a delivery address or an allergy note. You make the call.',None,'quote'),
 d4.cmp('Penny writes<br>the words','Staring at an empty About page since March.','v_penny.png',W,'Penny writes your tagline, welcome and Meet the Artist from what is already on your site. Nothing changes until you tap Use.'),
 fin('Piper talks.<br>Rosie is still<br>in training.','Her decorating ideas are coming soon. They are AI helpers, so you stay the artist.','h_desk','#ffe08a','#3a2470','m0',96)],
 ['Meet the team →','Dot →','Penny →','dreamcakebuilder.com'],
 T('Meet the team.<br><span class="y">They are all<br>piping bags.</span>',116)+P4+P('Swipe the post to meet them.','font-size:46px'))
note=lambda x: f'<div style="background:#fff59d;color:#2c2333;width:760px;padding:34px 40px;font:400 54px/1.35 Marker;transform:rotate(-1.5deg);box-shadow:0 20px 30px -18px #0008">{x}</div>'
deck('remind','body{background:#fbf7f0;color:#241c33}.g{color:#6d4bb5}',[
 T('Her birthday cake<br>is <span class="g">back next month.</span><br>Did you remember?',92)+P('It is ok. It happens to every cake artist.','font-size:46px')+'<div style="height:640px"></div>'+A(680,'right:-20px;bottom:-30px'),
 T('Last February:<br>&ldquo;Unicorn, please.&rdquo;',100)+note('Feb 4: Mia cake!!<br>Notes app: <s>somewhere</s><br>Texts: 412 since then<br>Brain: 🙂')+P('A year later you remember the unicorn. You do not remember her mother&rsquo;s last name.','font-size:44px;max-width:560px')+A(420,'right:-20px;bottom:-30px')+'<div style="height:70px"></div>',
 T('Remind Me<br>Next Year',88)+'<div class="full" style="display:flex;flex-direction:column;gap:18px;align-items:flex-start">'+OLD+old('mia bday?? feb?? her mom... Brenda?',46)+'</div><div class="full" style="display:flex;flex-direction:column;gap:18px;align-items:flex-start">'+NEW+ui('s_year.png',940,'dreamcakebuilder.com · Today')+ui('s_note.png',940,'The note, already written')+'</div>'+P('About 4 weeks ahead. Read it, send it, or skip it.','font-size:37px')+SMP.format('customer'),
 fin('One tap.<br><span class="g">Every birthday.</span>','Mia turns 6. You look like a genius. We will not tell.','h_desk',V,'#fff','m0',130)],
 ['Swipe →','Last year →','The fix →','dreamcakebuilder.com'],
 T('Her birthday cake<br>is <span class="g">back next month.</span><br>Did you remember?',92)+ui('s_year.png',900,'dreamcakebuilder.com · Today')+P('Your Today page did. Sample customer shown.','font-size:42px'))
c_,s_,f_,st_=D['contract'];D['contract']=(c_,s_,f_,st_.replace('width:720px;height:600px','width:720px').replace(' style="margin-top:-280px"',''))  # u_sign.png is now only the signing part
KEYS=dict(pocket='c24',forecast='c24',label='c24',parade='c24',today='c24',brenda='c24',team='c25',tarot='c24',contract='c23',penny='c23',**{'import':'c23'},eggs='auto',remind='c27')
def recolor(h,k=''):
    if k in('team','contract','tarot'): h=h.replace('background:#c12c7e;color:#fff;font:800 28px','background:#fff;color:#4b3680;font:800 28px')  # violet on violet can't be read
    return h.replace('#c12c7e',V)
def render(keys):
    import json,subprocess;os.makedirs('pages',exist_ok=True);L=[]
    for k in keys:
        css,s,feet,st=D[k]
        for i,h in enumerate(s+[st]):
            last=i==len(s);HH=1920 if last else 1350
            if last:
                plain='class="ui' not in h and 'class="ph' not in h and k!='team'
                foot=f'<div style="font:800 46px/1.25 Montserrat">14 days free at<br>dreamcakebuilder.com</div>'
                m=lambda z:f'<img src="m0.png" style="height:{z}px;filter:drop-shadow(0 18px 20px #0005)">'
                body=f'<main style="top:200px;bottom:290px;align-items:center;text-align:center">{h}'+(m(700)+foot if plain else f'<div style="display:flex;align-items:center;gap:34px;text-align:left">{m(300)}{foot}</div>')+'</main>'
            else: body=f'<main style="top:70px;bottom:170px">{h}</main><div class="logo"><img src="m0.png">Dream Cake Builder</div><div class="ft">{feet[i]}</div>'
            n=f'{k}-{"story" if last else i+1}';L.append(n)
            open(f'pages/{n}.html','w').write(recolor(f'<!doctype html><meta charset="utf-8"><base href="../"><style>{base.BASE}{css}body{{height:{HH}px}}</style><body>{body}</body>',k))
    json.dump(L,open('pages.json','w'));subprocess.run(['node',H+'/snap.js','pages.json'],check=True)
if __name__=='__main__': render(sys.argv[1:] or list(KEYS))
