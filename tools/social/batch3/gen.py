BASE='''<!doctype html><meta charset="utf-8"><style>*{box-sizing:border-box;margin:0;padding:0}html,body{width:1080px;height:%(H)spx;overflow:hidden}body{position:relative;%(BG)s}
.stage{position:absolute;left:0;top:%(TOP)spx;width:1080px;height:1080px}.abs{position:absolute}
.logo{position:absolute;background:#fffaf6;border-radius:10px;padding:8px 12px;box-shadow:0 2px 0 rgba(0,0,0,.12)}.logo img{height:38px;display:block}
.st{position:absolute;left:0;width:1080px;text-align:center}
%(CSS)s</style><body>%(STORY)s<div class="stage">%(BODY)s</div></body>'''
P={}
# 1 boarding pass: the 60-second tour
P['tour']=dict(BG="background:linear-gradient(#8fd0ff,#e9f6ff 70%);font-family:'DM Sans',sans-serif;color:#14233b",
CSS=""".cl{position:absolute;background:#fff;border-radius:99px;opacity:.85}.cl:before,.cl:after{content:"";position:absolute;background:#fff;border-radius:50%}
.cl:before{width:55%;height:170%;left:14%;top:-80%}.cl:after{width:40%;height:120%;right:14%;top:-50%}
.tk{position:absolute;left:44px;top:70px;width:992px;height:440px;background:#fff;border-radius:26px;box-shadow:0 26px 50px #14233b33;transform:rotate(-2deg);overflow:hidden}
.tk .hd{height:84px;background:#e0348a;color:#fff;display:flex;align-items:center;justify-content:space-between;padding:0 34px;font:900 34px Montserrat,sans-serif;letter-spacing:.08em;text-transform:uppercase}
.tk .hd span{font:700 22px 'DM Sans',sans-serif;letter-spacing:.2em}
.tk .perf{position:absolute;left:716px;top:84px;bottom:0;border-left:5px dashed #c9d6e6}
.ap{font:900 80px/1 Montserrat,sans-serif;letter-spacing:-.02em}.ap small{display:block;font:700 22px 'DM Sans',sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#6c7f99;margin-top:6px}
.f{font:700 17px 'DM Sans',sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#6c7f99}.f b{display:block;font:800 29px Montserrat,sans-serif;letter-spacing:0;text-transform:none;color:#14233b;margin-top:4px}
.bc{position:absolute;right:30px;bottom:28px;width:230px;height:92px;background:repeating-linear-gradient(90deg,#14233b 0 5px,#fff 5px 9px,#14233b 9px 11px,#fff 11px 18px,#14233b 18px 26px,#fff 26px 30px)}
.ph{position:absolute;border-radius:34px;border:10px solid #14233b;overflow:hidden;box-shadow:0 26px 44px #14233b55;background:#fff}.ph img{display:block;width:100%}
.h{font:900 70px/.98 Montserrat,sans-serif;letter-spacing:-.02em;text-transform:uppercase}.h em{font-style:normal;color:#e0348a}""",
BODY="""<div class="cl" style="left:-60px;top:600px;width:330px;height:80px"></div><div class="cl" style="right:-50px;top:30px;width:260px;height:60px"></div><div class="cl" style="left:420px;top:1000px;width:300px;height:70px"></div>
<div class="tk"><div class="hd">Piper Air<span>Boarding Pass</span></div><div class="perf"></div>
<div class="abs" style="left:38px;top:120px;display:flex;align-items:center;gap:24px"><div class="ap">LOST<small>Where is that button</small></div><div style="font:900 70px Montserrat;color:#e0348a">&#9992;</div><div class="ap">GOT IT<small>Oh, there it is</small></div></div>
<div class="abs" style="left:40px;top:290px;display:flex;gap:44px"><div class="f">Passenger<b>You, Cake Artist</b></div><div class="f">Flight<b>DCB 60</b></div><div class="f">Flight Time<b>60 seconds</b></div></div>
<div class="abs" style="left:40px;top:366px;display:flex;gap:44px"><div class="f">Captain<b>Piper, AI Helper</b></div><div class="f">Gate<b>Any Page</b></div><div class="f">Seat<b>Couch</b></div></div>
<div class="abs" style="left:748px;top:108px"><div class="f">Bags<b>1 Piping Bag</b></div><div class="f" style="margin-top:16px">Snacks<b>Bring Cake</b></div></div><div class="bc"></div></div>
<div class="ph" style="left:610px;top:520px;width:410px;transform:rotate(3deg)"><img src="tour_c.png"></div>
<div class="abs" style="left:56px;top:560px;width:530px"><div class="h" style="font-size:62px">The <em>60-second</em> tour is now boarding.</div><p style="font:600 27px/1.3 'DM Sans',sans-serif;margin-top:18px">Piper, our AI helper, walks you through Dream Cake Builder in four quick stops. No layovers.</p></div>
<img class="abs" src="piper.svg" style="left:56px;bottom:24px;width:96px"><div class="logo" style="left:170px;bottom:40px"><img src="logo.png"></div>""",
ST1="<div class='st' style='top:200px;font:900 88px/1 Montserrat,sans-serif;letter-spacing:-.02em;text-transform:uppercase;color:#14233b'>Now boarding:<br><span style=\"color:#e0348a\">Flight DCB 60</span></div>",
ST2="<div class='st' style='top:1580px;font:700 38px/1.25 \"DM Sans\",sans-serif;color:#14233b'>Tap Piper on any page for the tour.<br>dreamcakebuilder.com</div>")
# 2 diner guest check: Do It for Me
P['order']=dict(BG="background-color:#7fd6c2;background-image:linear-gradient(45deg,#ffffff2e 25%,transparent 25% 75%,#ffffff2e 75%),linear-gradient(45deg,#ffffff2e 25%,transparent 25% 75%,#ffffff2e 75%);background-size:120px 120px;background-position:0 0,60px 60px;font-family:'Courier Prime','Courier 10 Pitch',Courier,monospace;color:#23312e",
CSS=""".ck{position:absolute;left:50px;top:56px;width:470px;height:930px;background:#fffef6;box-shadow:0 22px 40px #0f3a3244;transform:rotate(-3deg);padding:26px 30px;background-image:linear-gradient(#b7e3d8 2px,transparent 2px);background-size:100% 62px;background-position:0 196px}
.ck h3{font:400 60px/1 Anton,sans-serif;letter-spacing:.06em;color:#d8324c;text-align:center;text-transform:uppercase}
.ck .meta{display:flex;justify-content:space-between;font:700 21px 'Courier Prime',monospace;margin-top:14px;border-top:3px solid #d8324c;border-bottom:3px solid #d8324c;padding:10px 0;text-transform:uppercase}
.ln{font:700 30px/62px 'Courier Prime',monospace;white-space:nowrap}.ln i{font-style:normal;color:#d8324c}
.stamp{position:absolute;font:400 66px/1 Anton,sans-serif;letter-spacing:.06em;color:#d8324c;border:8px solid #d8324c;border-radius:14px;padding:10px 22px;transform:rotate(-12deg);opacity:.86;text-transform:uppercase}
.shot{position:absolute;background:#fff;padding:12px;border-radius:14px;box-shadow:0 22px 40px #0f3a3255}.shot img{display:block;width:100%;border-radius:6px}
.h{font:400 92px/.95 Anton,sans-serif;text-transform:uppercase;color:#23312e}.h em{font-style:normal;color:#d8324c}""",
BODY="""<div class="ck"><h3>Guest Check</h3><div class="meta"><span>Table: Studio</span><span>Server: Piper</span></div>
<div style="margin-top:22px"><div class="ln">1 <i>x</i> Pink top tier</div><div class="ln">5 <i>x</i> Sugar roses, on top</div><div class="ln">1 <i>x</i> Pearl border,</div><div class="ln">&nbsp;&nbsp;&nbsp;&nbsp;bottom tier</div><div class="ln">&nbsp;</div><div class="ln">Typing ...... free</div><div class="ln">Clicking around ... 0</div><div class="ln">&nbsp;</div><div class="ln">TOTAL: <i>1 tap</i></div><div class="ln" style="font-size:23px">Server is an AI helper.</div><div class="ln" style="font-size:23px">Tips accepted in sprinkles.</div></div></div>
<div class="stamp" style="left:300px;top:930px;font-size:54px">Order up!</div>
<div class="abs h" style="left:560px;top:60px">Say it.<br><em>She does it.</em></div>
<div class="shot" style="left:548px;top:300px;width:490px;transform:rotate(2deg)"><img src="doit_c.png"><div style="font:700 21px 'Courier Prime',monospace;text-align:center;padding-top:10px">What came out of the kitchen</div></div>
<div class="abs" style="left:560px;top:668px;width:470px;font:700 28px/1.32 'DM Sans',sans-serif">Tell Piper, our AI helper, what to change. Tap Do It for Me. The cake updates in the Studio, and Undo takes it back.</div>
<img class="abs" src="piper.svg" style="right:56px;bottom:30px;width:130px"><div class="logo" style="left:560px;bottom:44px"><img src="logo.png"></div>""",
ST1="<div class='st' style='top:200px;font:400 110px/1 Anton,sans-serif;text-transform:uppercase;color:#23312e'>Say it. <span style=\"color:#d8324c\">She does it.</span></div><div class='st' style='top:335px;font:700 30px \"DM Sans\",sans-serif;color:#23312e'>Piper, our AI helper, takes your cake order. Literally.</div>",
ST2="<div class='st' style='top:1590px;font:700 38px \"DM Sans\",sans-serif;color:#23312e'>dreamcakebuilder.com</div>")
# 3 cassette: no hold music
P['hold']=dict(BG="background:#2b1140;background-image:radial-gradient(#ffffff14 2px,transparent 2px);background-size:34px 34px;font-family:Montserrat,sans-serif;color:#fff",
CSS=""".cs{position:absolute;left:60px;top:330px;width:640px;height:410px;background:#f3ead7;border-radius:26px;box-shadow:0 26px 0 #00000055,inset 0 0 0 6px #d9cdb2;transform:rotate(-4deg)}
.cs .lb{position:absolute;left:34px;right:34px;top:30px;height:250px;background:#fff;border-radius:14px;border:4px solid #2b1140;overflow:hidden}
.cs .lb:before{content:"";position:absolute;left:0;right:0;top:0;height:74px;background:repeating-linear-gradient(#ff5fa8 0 18px,#ffd84d 18px 36px,#6fd3c1 36px 54px,#b79cff 54px 74px)}
.cs .ttl{position:absolute;left:20px;right:20px;top:84px;font:700 italic 44px/1 'Crimson Text',serif;color:#2b1140;text-align:center}
.cs .win{position:absolute;left:150px;right:150px;top:150px;height:84px;background:#2b1140;border-radius:42px;display:flex;justify-content:space-between;align-items:center;padding:0 16px}
.cs .win b{width:58px;height:58px;border-radius:50%;background:#f3ead7;border:10px dashed #2b1140;display:block}
.cs .bt{position:absolute;left:150px;right:150px;bottom:0;height:86px;background:#d9cdb2;border-radius:18px 18px 0 0}
.cs .sd{position:absolute;left:44px;bottom:98px;font:800 20px Montserrat;color:#2b1140;letter-spacing:.14em}
.h{font:900 84px/.95 Montserrat,sans-serif;letter-spacing:-.02em;text-transform:uppercase}.h em{font-style:normal;color:#ffd84d}
.tr{font:700 29px/1.5 'DM Sans',sans-serif;color:#f6dcff}.tr b{color:#ff8cc4}
.ph{position:absolute;border-radius:30px;border:9px solid #fff;overflow:hidden;box-shadow:0 26px 44px #000000aa;background:#fff}.ph img{display:block;width:100%}""",
BODY="""<div class="abs h" style="left:56px;top:50px;width:980px">Hold music,<br><em>the greatest hits.</em></div>
<div class="cs"><div class="lb"><div class="ttl">Hold Music, Vol. 0</div><div class="win"><b></b><b></b></div></div><div class="sd">SIDE A &middot; 0:00</div><div class="bt"></div></div>
<div class="abs tr" style="left:60px;top:800px;width:640px"><b>Track 1:</b> (none)<br><b>Track 2:</b> (still none)<br><b>Bonus track:</b> Piper, our AI helper, answering your how-to question on the spot.</div>
<div class="ph" style="left:730px;top:300px;width:300px;transform:rotate(4deg)"><img src="help_c.png"></div>
<div class="abs" style="left:730px;top:740px;width:310px;font:900 40px/1.05 Montserrat;text-transform:uppercase;color:#ffd84d">60+ answers.<br>0 minutes<br>on hold.</div>
<img class="abs" src="piper.svg" style="right:60px;bottom:26px;width:120px"><div class="logo" style="left:60px;bottom:40px"><img src="logo.png"></div>""",
ST1="<div class='st' style='top:205px;font:900 84px/1 Montserrat,sans-serif;letter-spacing:-.02em;text-transform:uppercase;color:#fff'>Hold music?<br><span style=\"color:#ffd84d\">Never heard of it.</span></div>",
ST2="<div class='st' style='top:1585px;font:700 36px/1.3 \"DM Sans\",sans-serif;color:#f6dcff'>Ask Piper, our AI helper, on any page.<br>dreamcakebuilder.com</div>")
# 4 work update: Piper is a piping bag now
P['newjob']=dict(BG="background:#e9eef4;font-family:Inter,'DM Sans',sans-serif;color:#1b2430",
CSS=""".pc{position:absolute;left:60px;top:54px;width:960px;background:#fff;border-radius:22px;box-shadow:0 18px 40px #1b243022;padding:30px 34px 22px}
.av{width:118px;height:118px;border-radius:50%;background:#ffe3f0;display:grid;place-items:center;flex:none;border:4px solid #e0348a}.av img{width:78px}
.nm{font:800 38px Inter,sans-serif}.rl{font:500 24px Inter,sans-serif;color:#5d6b7c;margin-top:4px}
.tx{font:500 33px/1.34 Inter,sans-serif;margin-top:22px}.tx b{font-weight:800}
.em{margin-top:20px;border-radius:14px;overflow:hidden;border:2px solid #dfe5ec}.em img{display:block;width:100%}
.rx{display:flex;justify-content:space-between;font:500 23px Inter;color:#5d6b7c;margin-top:16px;padding-bottom:14px;border-bottom:2px solid #e3e8ee}
.cm{display:flex;gap:14px;margin-top:16px;align-items:flex-start}.cm .a{width:54px;height:54px;border-radius:50%;display:grid;place-items:center;font-size:30px;flex:none}
.cm .b{background:#f1f4f8;border-radius:4px 16px 16px 16px;padding:10px 16px;font:500 25px/1.3 Inter}.cm .b b{display:block;font-weight:800;font-size:22px}""",
BODY="""<div class="pc"><div style="display:flex;gap:22px;align-items:center"><div class="av"><img src="piper.svg"></div><div><div class="nm">Piper</div><div class="rl">AI Helper at Dream Cake Builder &middot; 0 arms, 60+ answers</div><div class="rl" style="font-size:20px">Just now</div></div></div>
<div class="tx">&#127881; I'm happy to share that I'm starting a new position as <b>Piping Bag</b> at Dream Cake Builder!<br><span style="color:#5d6b7c;font-size:27px">Previously: three-tier cake (2 days). It was a lot of layers.</span></div>
<div class="em"><img src="meet_c.png"></div>
<div class="rx"><span>&#128079;&#127874;&#10084;&#65039; Whisk, Offset Spatula and 61 others</span><span>3 comments</span></div>
<div class="cm"><div class="a" style="background:#ffe9b8">&#129348;</div><div class="b"><b>Spatula</b>Congrats! Always knew you had it in the bag.</div></div>
<div class="cm"><div class="a" style="background:#d9f3ea">&#127856;</div><div class="b"><b>The Old Cake Costume</b>No hard feelings. I'm in storage.</div></div></div>
<div class="logo" style="right:60px;bottom:30px"><img src="logo.png"></div><div class="abs" style="left:64px;bottom:40px;font:700 25px Inter;color:#5d6b7c">Same helper. New look. Still an AI.</div>""",
ST1="<div class='st' style='top:215px;font:800 80px/1.02 Inter,sans-serif;letter-spacing:-.03em;color:#1b2430'>Career update:<br><span style=\"color:#e0348a\">she's a piping bag now.</span></div>",
ST2="<div class='st' style='top:1590px;font:700 36px Inter,sans-serif;color:#1b2430'>Meet Piper at dreamcakebuilder.com</div>")
# 5 GPS: Piper takes you there
P['gps']=dict(BG="background:#efe9dc;font-family:'DM Sans',sans-serif;color:#17202b",
CSS=""".rd{position:absolute;background:#fff;box-shadow:0 0 0 5px #d9d0bd}.pk{position:absolute;background:#cfe8c4;border-radius:40px}.wt{position:absolute;background:#bfe0f3;border-radius:60px}
.rt{position:absolute;background:#e0348a;border-radius:12px}
.bn{position:absolute;left:40px;right:40px;top:40px;background:#1c7c54;color:#fff;border-radius:26px;padding:24px 30px;display:flex;gap:26px;align-items:center;box-shadow:0 14px 30px #0d3b2955}
.bn .ar{font:900 110px/1 Montserrat;width:120px;text-align:center}.bn small{display:block;font:700 26px 'DM Sans';opacity:.85;letter-spacing:.04em}.bn b{display:block;font:900 56px/1.02 Montserrat,sans-serif;letter-spacing:-.01em;margin-top:4px}
.shot{position:absolute;background:#fff;padding:10px;border-radius:20px;box-shadow:0 26px 44px #17202b55}.shot img{display:block;width:100%;border-radius:12px}
.pin{position:absolute;width:86px;height:86px;background:#e0348a;border-radius:50% 50% 50% 0;transform:rotate(-45deg);box-shadow:0 10px 18px #17202b55;border:6px solid #fff}.pin:after{content:"";position:absolute;inset:20px;background:#fff;border-radius:50%}
.arr{position:absolute;left:40px;right:40px;bottom:36px;background:#fff;border-radius:26px;padding:22px 28px;box-shadow:0 14px 30px #17202b33;display:flex;gap:22px;align-items:center}
.arr h4{font:900 46px/1 Montserrat,sans-serif;letter-spacing:-.01em}.arr p{font:600 25px/1.3 'DM Sans';margin-top:8px;color:#44505e}""",
BODY="""<div class="pk" style="left:-40px;top:300px;width:300px;height:240px"></div><div class="wt" style="right:-60px;top:640px;width:330px;height:200px"></div><div class="pk" style="right:120px;top:260px;width:200px;height:130px"></div>
<div class="rd" style="left:0;top:560px;width:1080px;height:34px"></div><div class="rd" style="left:170px;top:0;width:34px;height:1080px"></div><div class="rd" style="left:0;top:880px;width:1080px;height:26px;transform:rotate(-8deg)"></div><div class="rd" style="left:820px;top:0;width:30px;height:1080px;transform:rotate(6deg)"></div>
<div class="rt" style="left:176px;top:566px;width:22px;height:420px"></div><div class="rt" style="left:176px;top:566px;width:330px;height:22px"></div>
<div class="bn"><div class="ar">&#8625;</div><div><small>IN 0 FEET</small><b>Open the Decor tab</b></div></div>
<div class="shot" style="left:300px;top:262px;width:730px;transform:rotate(1.5deg)"><img src="decor_c.png"></div><div class="pin" style="left:392px;top:216px"></div>
<div class="arr"><img src="piper.svg" style="width:104px"><div><h4>You have arrived.</h4><p>Ask Piper, our AI helper, where something is. She answers, then a button takes you right to it. Recalculating: never.</p></div><div class="logo" style="position:static;flex:none"><img src="logo.png" style="height:30px"></div></div>""",
ST1="<div class='st' style='top:205px;font:900 86px/1 Montserrat,sans-serif;letter-spacing:-.02em;text-transform:uppercase;color:#17202b'>Lost in the menus?<br><span style=\"color:#1c7c54\">Piper navigates.</span></div>",
ST2="<div class='st' style='top:1590px;font:700 36px \"DM Sans\",sans-serif;color:#17202b'>dreamcakebuilder.com</div>")
for k,v in P.items():
    open('p_%s.html'%k,'w').write(BASE%dict(H=1080,TOP=0,BG=v['BG'],CSS=v['CSS'],BODY=v['BODY'],STORY=''))
    open('s_%s.html'%k,'w').write(BASE%dict(H=1920,TOP=440,BG=v['BG'],CSS=v['CSS'],BODY=v['BODY'],STORY=v['ST1']+v['ST2']))
