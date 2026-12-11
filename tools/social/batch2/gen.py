BASE='''<!doctype html><meta charset="utf-8"><style>*{box-sizing:border-box;margin:0;padding:0}html,body{width:1080px;height:%(H)spx;overflow:hidden}body{position:relative;%(BG)s}
.stage{position:absolute;left:0;top:%(TOP)spx;width:1080px;height:1080px}.abs{position:absolute}
.logo{position:absolute;background:#fffaf6;border-radius:10px;padding:9px 14px;box-shadow:0 2px 0 rgba(0,0,0,.12)}.logo img{height:44px;display:block}
.st{position:absolute;left:0;width:1080px;text-align:center}
%(CSS)s</style><body>%(STORY)s<div class="stage">%(BODY)s</div></body>'''
P={}
# A advice column
P['advice']=dict(BG="background:#efe8d8;background-image:radial-gradient(#0000000a 1px,transparent 1px);background-size:6px 6px;font-family:'Crimson Text',Cardo,serif;color:#1c1a17",
CSS=""".mast{font:700 78px/1 'Cardo',serif;letter-spacing:.02em;text-align:center;border-top:6px double #1c1a17;border-bottom:6px double #1c1a17;padding:14px 0 10px}
.sub{font:600 21px/1 'DM Sans',sans-serif;letter-spacing:.22em;text-transform:uppercase;text-align:center;margin-top:12px}
.dear{font:700 italic 74px/1 'Crimson Text',serif}.let{font:400 37px/1.3 'Crimson Text',serif}.sig{font:italic 600 33px 'Crimson Text',serif;margin-top:14px}
.rep{font:700 22px 'DM Sans',sans-serif;letter-spacing:.2em;text-transform:uppercase;color:#b3246f}
.shot{border-radius:22px;overflow:hidden;box-shadow:0 22px 40px #1c1a1744,0 0 0 2px #1c1a17}.shot img{display:block;width:100%}
.tape{position:absolute;width:150px;height:44px;background:#f6c6dbcc;transform:rotate(-6deg)}""",
BODY="""<div class="abs" style="left:56px;right:56px;top:44px"><div class="mast">The Daily Crumb</div><div class="sub">Advice for the Frosting-Stained &middot; Est. This Week</div></div>
<div class="abs" style="left:60px;top:250px;width:420px"><div class="dear">Dear Piper,</div><p class="let" style="margin-top:18px">My client just texted: &ldquo;Can I get it by Friday?&rdquo;</p><p class="let" style="margin-top:14px">It is Wednesday. I have opinions, and a price for them.</p><p class="sig">Sleepless in Sprinkles</p>
<div style="display:flex;gap:18px;align-items:center;margin-top:60px"><img src="piper.svg" style="width:150px"><div><div class="rep">Piper Replies</div><div style="font:400 30px/1.25 'Crimson Text',serif;margin-top:6px">She's our AI helper, and she lives on every page.</div></div></div></div>
<div class="abs shot" style="left:520px;top:262px;width:500px;transform:rotate(2deg)"><img src="chat.png"></div><div class="tape" style="left:700px;top:240px"></div>
<div class="logo" style="left:60px;bottom:40px"><img src="logo.png"></div><div class="abs" style="left:330px;bottom:52px;font:700 24px 'DM Sans',sans-serif">dreamcakebuilder.com</div>""",
ST1="<div class='st' style='top:210px;font:700 italic 80px/1 \"Crimson Text\",serif;color:#1c1a17'>Got a cake question?</div><div class='st' style='top:310px;font:600 26px \"DM Sans\",sans-serif;letter-spacing:.2em;text-transform:uppercase;color:#b3246f'>Our AI helper writes back</div>",
ST2="<div class='st' style='top:1590px;font:700 40px/1.2 \"Crimson Text\",serif;color:#1c1a17'>Tap the little piping bag on any page.</div>")
# B spot the difference
P['spot']=dict(BG="background:#ffd84d;font-family:'DM Sans',sans-serif;color:#1d2a44",
CSS=""".h{font:400 104px/.92 'Anton',sans-serif;letter-spacing:.01em;color:#1d2a44;text-transform:uppercase}.h em{font-style:normal;color:#e0247f}
.fr{background:#fff;padding:12px 12px 54px;border-radius:10px;box-shadow:0 14px 0 #1d2a4422,0 0 0 5px #1d2a44;position:absolute}.fr img{display:block;width:100%;height:540px;object-fit:cover;border-radius:4px}
.fr span{position:absolute;left:0;right:0;bottom:12px;text-align:center;font:400 30px 'Anton',sans-serif;letter-spacing:.04em;text-transform:uppercase}
.stk{position:absolute;background:#e0247f;color:#fff;font:400 26px 'Anton',sans-serif;letter-spacing:.05em;padding:10px 16px;border-radius:50%;width:124px;height:124px;display:grid;place-items:center;text-align:center;line-height:1;transform:rotate(-12deg);box-shadow:0 0 0 5px #fff}
.ck{font:700 27px/1.25 'DM Sans',sans-serif}.ck b{color:#0b8f5f}""",
BODY="""<div class="abs h" style="left:56px;top:44px">Spot the<br><em>Difference</em></div>
<div class="abs" style="left:560px;top:62px;width:470px;font:600 28px/1.3 'DM Sans',sans-serif">Left: a real cake photo. Right: what Piper, our AI helper, built from it. First try. Nobody touched it.</div>
<div class="fr" style="left:80px;top:280px;width:400px;transform:rotate(-2deg)"><img src="photo.jpg" style="object-position:50% 12%"><span>The Photo</span><div class="stk" style="left:-4px;top:-8px;width:150px;height:150px;font-size:30px">Real<br>Cake</div></div>
<div class="fr" style="left:590px;top:280px;width:400px;transform:rotate(2deg)"><img src="draft.jpg"><span>Piper's First Draft</span></div>
<div class="abs ck" style="left:60px;top:915px;width:660px"><b>&#10004;</b> 4 tiers &nbsp; <b>&#10004;</b> lace band &nbsp; <b>&#10004;</b> topper<br><b>&#10004;</b> ruffles (she ran them sideways. You fix that part.)</div>
<img class="abs" src="piper.svg" style="right:250px;bottom:36px;width:120px"><div class="logo" style="right:40px;bottom:40px;padding:7px 10px"><img src="logo.png" style="height:34px"></div>""",
ST1="<div class='st' style='top:200px;font:400 96px/1 Anton,sans-serif;text-transform:uppercase;color:#1d2a44'>Photo in. <span style=\"color:#e0247f\">Cake out.</span></div><div class='st' style='top:320px;font:700 30px \"DM Sans\",sans-serif;color:#1d2a44'>Well. A 3D head start out.</div>",
ST2="<div class='st' style='top:1600px;font:700 36px \"DM Sans\",sans-serif;color:#1d2a44'>dreamcakebuilder.com</div>")
# C recipe card
P['recipe']=dict(BG="background-color:#fff;background-image:linear-gradient(90deg,#e23b4a55 50%,transparent 50%),linear-gradient(#e23b4a55 50%,transparent 50%);background-size:90px 90px;font-family:'Courier Prime','Courier 10 Pitch',Courier,monospace;color:#2a2320",
CSS=""".card{position:absolute;left:70px;top:70px;width:940px;height:940px;background:#fffdf5;border-radius:14px;box-shadow:0 26px 50px #0000003d;transform:rotate(-1.5deg);background-image:linear-gradient(#9cc7e6 2px,transparent 2px);background-size:100% 52px;background-position:0 196px}
.card:before{content:"";position:absolute;left:0;right:0;top:150px;height:3px;background:#e23b4a}
.t{font:700 30px 'DM Sans',sans-serif;letter-spacing:.22em;text-transform:uppercase;color:#e23b4a}
.n{font:700 italic 66px/1 'Lora',serif;color:#2a2320}
.l{font:700 28px/52px 'Courier 10 Pitch',Courier,monospace}.l b{color:#b3246f}
.clip{position:absolute;right:60px;top:552px;width:520px;transform:rotate(3deg);border-radius:14px;overflow:hidden;box-shadow:0 14px 28px #00000033,0 0 0 2px #2a232022}.clip img{display:block;width:100%}
.pc{position:absolute;right:300px;top:516px;width:44px;height:96px;border:6px solid #9aa3ad;border-radius:22px;border-bottom-color:transparent;transform:rotate(8deg)}""",
BODY="""<div class="card"><div class="abs" style="left:54px;top:34px"><div class="t" style="letter-spacing:.14em">Recipe &middot; From the Kitchen of Piper</div><div class="n" style="margin-top:14px">One Calm Friday</div></div>
<div class="abs l" style="left:54px;top:170px;width:840px">YOU NEED: <b>1</b> screenshot, <b>1</b> tap, <b>0</b> panic<br>1. Open the Studio. Find Piper, the piping bag.<br>2. Hand Piper the photo.<br>3. She builds a 3D head start.<br>4. You finish the details.<br>5. Client says yes.<br>6. Bake.<br><br><br><br><br><br>SERVES: every cake artist<br>NOTE: Piper is our AI helper. Taste as you go.</div>
<div class="clip"><img src="tip.png"></div><div class="pc"></div>
<img class="abs" src="piper.svg" style="right:60px;top:36px;width:104px"></div>
<div class="logo" style="left:96px;bottom:30px"><img src="logo.png"></div>""",
ST1="<div class='st' style='top:215px'><span style=\"background:#fffdf5;padding:14px 26px;border-radius:12px;font:700 italic 70px Lora,serif;color:#2a2320;box-shadow:0 10px 24px #0003\">Tonight's special</span></div>",
ST2="<div class='st' style='top:1590px'><span style=\"background:#fffdf5;padding:12px 22px;border-radius:12px;font:700 34px 'DM Sans',sans-serif;color:#e23b4a;box-shadow:0 10px 24px #0003\">dreamcakebuilder.com</span></div>")
# D arcade
P['arcade']=dict(BG="background:#140a2e;background-image:linear-gradient(#ff4fa31f 2px,transparent 2px),linear-gradient(90deg,#39e6ff14 2px,transparent 2px);background-size:54px 54px;font-family:'Anonymous Pro',monospace;color:#fff",
CSS=""".h{font:400 118px/.9 'Anton',sans-serif;letter-spacing:.02em;color:#ff4fa3;text-shadow:5px 5px 0 #39e6ff,0 0 34px #ff4fa388;text-transform:uppercase}
.s{font:700 30px/1.25 'Anonymous Pro',monospace;color:#39e6ff;letter-spacing:.04em;text-transform:uppercase}
.crt{position:absolute;left:56px;top:330px;width:968px;border-radius:26px;padding:14px;background:#2a1a55;box-shadow:0 0 0 4px #39e6ff,0 0 60px #39e6ff55}.crt img{display:block;width:100%;border-radius:14px}
.crt:after{content:"";position:absolute;inset:14px;border-radius:14px;background:repeating-linear-gradient(#0000 0 3px,#0000001a 3px 4px);pointer-events:none}
.tag{position:absolute;background:#ffe14d;color:#140a2e;font:400 30px 'Anton',sans-serif;letter-spacing:.04em;padding:8px 16px;border-radius:8px;text-transform:uppercase;box-shadow:4px 4px 0 #ff4fa3}
.sc{font:700 28px 'Anonymous Pro',monospace;letter-spacing:.06em;text-transform:uppercase}.sc b{color:#ffe14d}""",
BODY="""<div class="abs h" style="left:56px;top:40px">Press Start</div><div class="abs s" style="left:60px;top:176px;width:960px">Stuck? Tap the little piping bag. That's Piper, our AI helper. She answers how-to questions on the spot.</div>
<div class="crt"><img src="studio_c.png"></div>
<div class="tag" style="left:372px;top:742px;transform:rotate(-4deg)">&#8601; She lives here</div>
<div class="abs sc" style="left:60px;top:900px">Player 1: <b>You</b> &nbsp;&nbsp; Player 2: <b>Piper</b><br>High Score: <b>49 answers</b> &nbsp;&nbsp; Lives: <b>unlimited</b></div>
<div class="logo" style="right:44px;bottom:38px;padding:7px 10px"><img src="logo.png" style="height:36px"></div>""",
ST1="<div class='st' style='top:205px;font:400 100px/1 Anton,sans-serif;color:#ffe14d;text-shadow:5px 5px 0 #ff4fa3;text-transform:uppercase'>New Player<br>Has Joined</div>",
ST2="<div class='st' style='top:1590px;font:700 38px \"Anonymous Pro\",monospace;color:#39e6ff;letter-spacing:.08em'>DREAMCAKEBUILDER.COM</div>")
# E trading card
P['card']=dict(BG="background:linear-gradient(135deg,#ffd1e8,#d9d0ff 45%,#c8f1ff);font-family:'Montserrat',sans-serif;color:#2b1140",
CSS=""".tc{position:absolute;left:130px;top:46px;width:700px;height:988px;border-radius:34px;padding:16px;background:linear-gradient(135deg,#ff8ec7,#ffd76a 25%,#8ef0c9 50%,#7fc4ff 75%,#c79bff);box-shadow:0 30px 60px #2b114055;transform:rotate(-2deg)}
.in{position:relative;width:100%;height:100%;border-radius:22px;background:#fff8fb;overflow:hidden}
.nm{font:900 58px/1 'Montserrat',sans-serif;letter-spacing:-.02em}.ty{font:800 19px 'Montserrat',sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#b3246f}
.art{position:absolute;left:26px;right:26px;top:112px;height:360px;border-radius:16px;background:radial-gradient(circle at 50% 40%,#fff,#ffd9ea 70%,#f9bcd8);border:3px solid #2b1140;display:grid;place-items:center}
.row{display:flex;justify-content:space-between;align-items:center;font:700 28px 'Montserrat',sans-serif;padding:11px 0;border-bottom:2px dashed #2b114033}.row b{font:900 28px 'Montserrat',sans-serif;color:#b3246f}
.mv{font:600 25px/1.35 'Montserrat',sans-serif}.mv b{font-weight:900}
.hp{position:absolute;right:26px;top:26px;font:900 30px 'Montserrat',sans-serif;color:#b3246f}
.side{position:absolute;font:900 34px/1.05 'Montserrat',sans-serif;color:#2b1140;text-transform:uppercase}""",
BODY="""<div class="tc"><div class="in"><div class="abs" style="left:26px;top:22px"><div class="nm">Piper</div><div class="ty" style="margin-top:6px">AI Helper &middot; Piping Bag &middot; Beta</div></div><div class="hp">LVL 49</div>
<div class="art"><img src="piper.svg" style="width:300px"></div>
<div class="abs" style="left:30px;right:30px;top:486px"><div class="row"><span>Answers Known</span><b>49</b></div><div class="row"><span>Arms</span><b>0</b></div><div class="row"><span>Sleep Needed</span><b>None</b></div><div class="row"><span>Sprinkles</span><b>Yes</b></div>
<p class="mv" style="margin-top:14px"><b>Special Move:</b> reads a cake photo and builds a 3D head start.</p><p class="mv" style="margin-top:8px"><b>Weakness:</b> hand-sculpted cakes. She admits it.</p></div>
<div class="abs" style="left:30px;bottom:18px;font:700 16px 'Montserrat',sans-serif;letter-spacing:.08em;color:#2b114099">001/001 &middot; DREAMCAKEBUILDER.COM/HELP</div></div></div>

<div class="abs" style="right:30px;top:120px;width:200px;font:900 36px/1.05 Montserrat,sans-serif;text-transform:uppercase;color:#2b1140">New<br>helper<br>card<br>just<br>dropped.</div><div class="abs" style="right:30px;top:420px;width:200px;border-radius:14px;overflow:hidden;box-shadow:0 10px 24px #2b114044;transform:rotate(5deg);border:3px solid #2b1140"><img src="help_c.png" style="display:block;width:100%"></div>
<div class="logo" style="right:22px;bottom:34px;padding:6px 8px"><img src="logo.png" style="height:26px"></div>""",
ST1="<div class='st' style='top:215px;font:900 78px/1 Montserrat,sans-serif;color:#2b1140;letter-spacing:-.02em'>New helper card<br>just dropped.</div>",
ST2="<div class='st' style='top:1600px;font:800 36px Montserrat,sans-serif;color:#b3246f'>dreamcakebuilder.com</div>")
for k,v in P.items():
    open('p_%s.html'%k,'w').write(BASE%dict(H=1080,TOP=0,BG=v['BG'],CSS=v['CSS'],BODY=v['BODY'],STORY=''))
    open('s_%s.html'%k,'w').write(BASE%dict(H=1920,TOP=440,BG=v['BG'],CSS=v['CSS'],BODY=v['BODY'],STORY=v['ST1']+v['ST2']))
