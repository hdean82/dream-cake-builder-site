import random
random.seed(7)
def sprinkles(n,w,h):
    cols=['#ff7ab8','#ffd84d','#7fd6c2','#b79cf0','#ff9fc9']
    return ''.join(f'<i style="left:{random.randint(0,w)}px;top:{random.randint(0,h)}px;background:{random.choice(cols)};transform:rotate({random.randint(0,179)}deg)"></i>' for _ in range(n))
CSS='''*{box-sizing:border-box}html,body{margin:0}body{overflow:hidden;position:relative;font-family:"DM Sans",Arial,sans-serif;color:#2a1620;background:linear-gradient(160deg,#fff1f6,#fde0ec 60%,#f5e8fb)}
i{position:absolute;width:34px;height:10px;border-radius:5px;opacity:.75}.a{position:absolute}
.tag{display:inline-block;background:#c2297b;color:#fff;font:800 24px Montserrat,Arial;letter-spacing:.14em;padding:10px 18px}
h1{margin:0;font:900 84px/0.98 Montserrat,Arial;letter-spacing:-.015em}h1 em{font-style:normal;color:#d02a84}
.shot{background:#fff;box-shadow:0 22px 44px -18px #5a1a3a99;border:2px solid #f3cadb}.shot img{display:block;width:100%}
.bar{height:34px;background:#f6e6ee;font:600 15px Montserrat,Arial;color:#8a5a70;display:flex;align-items:center;padding:0 14px}
.foot{font:800 26px Montserrat,Arial;letter-spacing:.04em;color:#8c1d58}
.sub{font:600 30px/1.3 "DM Sans",Arial}'''
def shot(w,img,extra=''): return f'<div class="shot" style="width:{w}px;{extra}"><div class="bar">dreamcakebuilder.com · Bakery Books · Reports</div><img src="{img}"></div>'
feed=f'''<!doctype html><meta charset="utf-8"><style>{CSS}body{{width:1080px;height:1080px}}</style><body>{sprinkles(26,1080,1080)}
<div class="a" style="left:60px;top:48px"><span class="tag">BAKERY BOOKS</span></div>
<div class="a" style="left:60px;top:116px;width:960px"><h1>Your accountant<br>will ask for <em>this.</em></h1></div>
<div class="a" style="left:60px;top:330px;width:930px" ><div class="sub" style="width:900px">Bakery Books has a Year-End Checklist for receipts, mileage, bills and tax categories, then one download for your tax pro.</div></div>
<div class="a" style="left:60px;top:470px">{shot(880,'ye.png','transform:rotate(-1.2deg)')}</div>
<div class="a" style="left:60px;bottom:96px;font:600 22px 'DM Sans',Arial;color:#5a3a4a">Not tax advice. Your accountant has the final word.</div><div class="a foot" style="left:60px;bottom:34px">dreamcakebuilder.com</div><img class="a" src="logo.png" style="right:60px;bottom:24px;height:70px"></body>'''
story=f'''<!doctype html><meta charset="utf-8"><style>{CSS}body{{width:1080px;height:1920px}}h1{{font-size:104px}}</style><body>{sprinkles(46,1080,1920)}
<div class="a" style="left:70px;top:150px"><span class="tag" style="font-size:28px">BAKERY BOOKS</span></div>
<div class="a" style="left:70px;top:236px;width:940px"><h1>Year-end,<br><em>sorted.</em></h1></div>
<div class="a sub" style="left:70px;top:520px;width:900px;font-size:38px">A checklist of what is left, then one package for your accountant.</div>
<div class="a" style="left:70px;top:660px">{shot(940,'ye.png','transform:rotate(-1deg)')}</div>
<div class="a" style="left:70px;top:1290px">{shot(940,'dl.png','transform:rotate(1deg)')}</div>
<div class="a" style="left:70px;top:1660px;font:600 26px 'DM Sans',Arial;color:#5a3a4a">Not tax advice. Your accountant has the final word.</div>
<div class="a foot" style="left:70px;top:1750px;font-size:32px">dreamcakebuilder.com</div><img class="a" src="logo.png" style="right:70px;top:1740px;height:90px"></body>'''
open('feed.html','w').write(feed);open('story.html','w').write(story)
