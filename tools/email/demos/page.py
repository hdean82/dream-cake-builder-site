"""Makes /email-demos (private, noindex) and its pictures. Run: python3 tools/email/demos/page.py <folder shots.js wrote to>"""
import sys,pathlib
from PIL import Image
R=pathlib.Path(__file__).resolve().parents[3]; IN=pathlib.Path(sys.argv[1]); O=R/'assets/email/demos/shots'; O.mkdir(exist_ok=True)
D=[('letter','The Letter','A note from you to them, with no boxes and no button, just a link. It feels the most personal.'),
('ticket','The Order Ticket','Reads like a cake order: what they get, $0.00 due today, a tear line, then boxes to tick.'),
('big14','The Big 14','One giant number says it all. Everything else is small and airy, so it is the fastest to read.'),
('firstday','The First Day','Numbered steps beside a real Orders screen, so they see what they are getting.'),
('magazine','The Magazine Page','Your name across the top, one of your cakes, then short articles in columns.'),
('twoweeks','The Two Weeks','Their 14 free days as a planner, with something to try written on the first five.')]
K=[('phone','Phone',1),('phone-dark','Phone, Dark Mode',1),('desk','Computer',0),('desk-dark','Computer, Dark Mode',0),('phone-backup','Phone, Gmail Fonts',1)]
out=''
for i,(k,n,d) in enumerate(D,1):
    f=''
    for s,l,ph in K:
        m=Image.open(IN/f'{i}-{k}-{s}.jpg').convert('RGB'); w=700 if ph else 1140; m=m.resize((w,round(m.height*w/m.width)),Image.LANCZOS); m.save(O/f'{i}-{k}-{s}.jpg',quality=80,optimize=True,progressive=True)
        f+=f'<figure class="{"p" if ph else "c"}"><figcaption>{l}</figcaption><a href="/assets/email/demos/shots/{i}-{k}-{s}.jpg"><img src="/assets/email/demos/shots/{i}-{k}-{s}.jpg" width="{m.width}" height="{m.height}" alt="{n} on a {l.lower()}" {"" if i==1 else "loading=lazy"}></a></figure>'
    out+=f'<section id="{k}"><div class="t"><i>{i}</i><div><h2>{n}</h2><p>{d}</p></div></div><div class="s" tabindex="0" role="region" aria-label="Pictures of {n}">{f}</div></section>\n'
nav=''.join(f'<a href="#{k}">{i}. {n}</a>' for i,(k,n,_) in enumerate(D,1))
(R/'email-demos.html').write_text(f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Email Demos · Dream Cake Builder</title>
<!-- Private: the closed gate keeps others out. Built by tools/email/demos/page.py, don't edit by hand. -->
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@500&family=Source+Sans+3:wght@400;600&display=swap">
<style>:root{{color-scheme:light dark;--bg:light-dark(#fff,#17131f);--ink:light-dark(#221d29,#f5f1fb);--mut:light-dark(#5d5766,#c3bbd0);--line:light-dark(#ddd7e5,#423a51);--vi:light-dark(#6d4bb5,#c6b2f4)}}
*{{box-sizing:border-box}}body{{margin:0;background:var(--bg);color:var(--ink);font:18px/1.55 'Source Sans 3',Arial,sans-serif;font-variant-numeric:lining-nums}}
header,.t{{padding:0 clamp(20px,5vw,64px)}}header{{padding-top:28px;padding-bottom:34px}}.b{{display:flex;align-items:center;gap:12px;font:500 24px/1 'Playfair Display',Georgia,serif;margin-bottom:38px}}
h1,h2,i{{font:500 clamp(38px,6vw,58px)/1.08 'Playfair Display',Georgia,serif;margin:0;letter-spacing:-.01em}}h2{{font-size:clamp(30px,4vw,40px)}}p{{margin:12px 0 0;max-width:60ch;color:var(--mut)}}
nav{{display:flex;flex-wrap:wrap;gap:4px 24px;margin-top:22px}}nav a{{color:var(--vi);font-weight:600;padding:8px 0;text-underline-offset:4px}}
section{{border-top:1px solid var(--line);padding:38px 0 46px}}.t{{display:flex;gap:22px}}i{{color:var(--vi);font-size:clamp(44px,6vw,64px);line-height:.9;font-variant-numeric:lining-nums}}
.s{{display:flex;align-items:flex-start;gap:24px;overflow-x:auto;padding:26px clamp(20px,5vw,64px) 14px;scroll-snap-type:x proximity;scroll-padding:0 clamp(20px,5vw,64px)}}figure{{margin:0;flex:none;scroll-snap-align:start}}.p{{width:min(350px,82vw)}}.c{{width:min(570px,88vw)}}
figcaption{{font-size:17px;font-weight:600;padding-bottom:9px}}figure img{{display:block;width:100%;height:auto;outline:1px solid var(--line)}}:focus-visible{{outline:3px solid #3b74e0;outline-offset:3px}}</style></head>
<body><header><div class="b"><img src="/assets/email/demos/mascot.png" width="50" height="50" alt="">Dream Cake Builder</div><h1>Pick an Email Look</h1><p>Six looks for the same free trial welcome email. Slide each row sideways for the phone, the computer and dark mode, and tap a picture to make it bigger. These are only demos, and nothing has been sent.</p><nav aria-label="The six looks">{nav}</nav></header>
<main>{out}</main></body></html>''',encoding='utf8')
