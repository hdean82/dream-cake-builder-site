import json
ff=''
for n,k in {'Marker':'permanent-marker','Brush':'caveat-brush'}.items():
    ff+=f"@font-face{{font-family:{n};src:url(node_modules/@fontsource/{k}/files/{k}-latin-400-normal.woff2)}}"
T='font:900 112px/1 Montserrat;letter-spacing:-.035em'
COMMON=r'''
const T='%T%';
const bub=(h,y,t,o,c='#fff',right=0,fs=58)=>add({h:`<div style="display:flex;justify-content:${right?'flex-end':'flex-start'}"><div style="background:${c};color:#2c1f33;border-radius:46px 46px ${right?'10px 46px':'46px 10px'};padding:26px 44px;font:600 ${fs}px/1.18 'DM Sans','Noto Color Emoji';box-shadow:0 18px 30px -16px #0008;max-width:880px">${h}</div></div>`,y,in:t,out:o,fx:'pop',snd:'pop',s:`transform-origin:${right?'90%':'10%'} 60%`});
const screens=(imgs,t0,t1,url,swaps)=>{add({h:ui(imgs.map((s,i)=>`<img id="sc${i}" src="${s}" style="position:absolute;left:0;top:0;width:860px;opacity:${i?0:1}">`).join(''),860,1150,720,url),x:180,y:440,w:720,in:t0,out:t1,fx:'up'});window.SW=swaps||[];};
window.tick=t=>{(window.SW||[]).forEach(([i,a])=>{const e=document.getElementById('sc'+i);if(e)e.style.opacity=C((t-a)/.5)});if(window.tick2)tick2(t)};
'''.replace('%T%',T)
def page(n,bg,js):
    open(n+'.html','w').write(f'''<!doctype html><meta charset="utf-8"><style>{ff}*{{box-sizing:border-box;margin:0}}body{{width:1080px;height:1920px;overflow:hidden}}#st{{position:absolute;inset:0;overflow:hidden;background:{bg};color:#fff}}img{{display:block}}</style><div id="st"></div><script src="lib.js"></script><script>{COMMON}{js}</script>''')
cap=lambda t,a,b,y=1600:f"add({{h:{json.dumps(t)},y:{y},in:{a},out:{b},fx:'fade',s:'font:600 40px/1.3 \"DM Sans\"'}});"

# A allergy
page('nuts','linear-gradient(#57c9a7,#1d7f66)',r'''
add({h:'The order notes:',y:240,in:-1,out:5.4,fx:'fade',s:T});
bub('2 tier dino cake pls 🦖',420,.5,5.4);
bub('chocolate!! he loves chocolate',590,1.3,5.4);
bub('oh and no nuts, my son is allergic 🙏',830,2.2,5.4,'#fff',0,50);
add({h:'(Message 4 of 11.)',x:70,y:1100,w:700,in:3,out:5.4,fx:'up',snd:'thunk',s:'font:800 60px Montserrat'});
mascot(660,1220,320,-1,5.4,[3.2]);
add({h:'Your checklist<br>at 1 AM:',y:240,in:5.6,out:9.4,fx:'up',snd:'whoosh',s:T.replace('112','100')});
[['Dinosaur','✓',6],['Chocolate','✓',6.5],['Two tiers','✓',7],['The nut thing','?',7.6]].forEach(([w,m,t],i)=>add({h:`<div style="display:flex;justify-content:space-between;background:#fffdf6;color:#21302b;border-radius:14px;padding:26px 40px;font:400 66px Marker;box-shadow:0 20px 30px -18px #0008"><span>${w}</span><span style="color:${m=='?'?'#d6334f':'#1a9a6c'}">${m}</span></div>`,y:520+i*190,in:t,out:9.4,fx:'pop',snd:'pop'}));
add({h:'Close one.',y:1330,in:8.4,out:9.4,fx:'slam',snd:'thunk',s:'font:900 90px Montserrat'});
add({h:'Dot reads<br>the notes.',y:215,in:9.6,out:16.2,fx:'up',snd:'whoosh',s:T});
screens(['u_n1.jpg','u_n2.jpg'],9.7,16.2,'dreamcakebuilder.com · Orders',[[1,11.6]]);SFX.push([11.6,'ding']);
'''+cap("Dot’s Ready Check spots allergy words typed in your notes and asks you to add the alert before you send. (Made-up example.)",12,16.2)+r'''
end(16.4,'Nuts?<br>Not on Dot’s watch.','Every quote gets a second look.','#fff','#1d7f66');TOTAL=19.4;setT(0)''')

# B ghosted
page('ghost','linear-gradient(#9b8cf0,#5a47c2)',r'''
add({h:'The quote:',y:240,in:-1,out:5.4,fx:'fade',s:T});
bub('YES I love it!! 😍',450,.5,5.4);
bub('Yay! Your deposit holds the date 💕',650,1.4,5.4,'#e3ddff',1,52);
add({h:'Seen · 3 days ago',y:860,in:2.5,out:5.4,fx:'fade',s:'font:600 44px "DM Sans";text-align:right;opacity:.85',x:70,w:940});
add({h:'. . .',y:960,in:3.2,out:5.4,fx:'pop',snd:'pop',s:'font:900 120px Montserrat;text-align:right',x:70,w:940});
mascot(80,1180,320,-1,5.4,[3.6]);
add({h:'Meanwhile:',y:240,in:5.6,out:9.4,fx:'up',snd:'whoosh',s:T});
bub('Is Jan 16 open? 🙏',450,6,9.4);bub('Sorry, I’m booked 😭',650,6.8,9.4,'#e3ddff',1);
add({h:'(You weren’t.)',y:900,in:7.8,out:9.4,fx:'slam',snd:'thunk',s:'font:900 96px Montserrat'});
add({h:'The date<br>comes back.',y:215,in:9.6,out:16.2,fx:'up',snd:'whoosh',s:T});
screens(['u_h1.jpg'],9.7,16.2,'dreamcakebuilder.com · Orders',[]);SFX.push([10.8,'ding']);
'''+cap("A reminder email goes out before the deadline. No payment by then? Orders cancels the quote and frees the date. Reactivate anytime. (Made-up example.)",11,16.2)+r'''
end(16.4,'Ghosted?<br>Gently handled.','Your date, back on the calendar.','#fff','#5a47c2');TOTAL=19.4;setT(0)''')

# C servings
page('serv','linear-gradient(#ffb48a,#e8705a)',r'''
add({h:'11:47 PM:',y:240,in:-1,out:5.4,fx:'fade',s:T});
bub('how much cake for 30 people?',450,.5,5.4);
bub('maybe 12 more come',650,1.4,5.4);
bub('and my aunt eats 2 pieces',850,2.3,5.4);
mascot(660,1180,320,-1,5.4,[3.2]);
add({h:'Cake math,<br>in bed:',y:240,in:5.6,out:9.4,fx:'up',snd:'whoosh',s:T});
add({h:`<div style="background:#fffdf6;color:#2c2333;border-radius:10px;padding:46px 54px;font:400 76px/1.35 Marker;box-shadow:0 30px 46px -20px #0008;transform:rotate(-2deg)">30 + 12 = 42<br>+ aunt = 43??<br>6"+8" = <span style="color:#d6334f">help</span></div>`,y:560,in:6,out:9.4,fx:'pop',snd:'pop'});
add({h:'Your aunt is not a number.',y:1260,in:7.8,out:9.4,fx:'slam',snd:'thunk',s:'font:800 64px Montserrat'});
add({h:'Your website<br>does the math.',y:215,in:9.6,out:16.2,fx:'up',snd:'whoosh',s:T.replace('112','100')});
screens(['u_v3.jpg'],9.7,16.2,'Your Dream website · How Much Cake',[]);SFX.push([10.8,'ding']);
'''+cap("How Much Cake is a page on your Dream Cake Builder website. Customers type their guests and see the sizes that fit. (Demo bakery.)",11,16.2)+r'''
end(16.4,'Cake math?<br>Not tonight.','Your website answers it for you.','#fff','#e8705a');TOTAL=19.4;setT(0)''')

# D bake sheet
page('bake','linear-gradient(#7cc4f0,#2f7fc1)',r'''
add({h:'Your cake week:',y:240,in:-1,out:5.4,fx:'fade',s:T});
[['Maya: peony 3 tier SAT??',-4,460,.5,'#fff59d'],['Jordan lavender (NAME!!)',3,700,1.2,'#ffcce0'],['Priya lemon drip TODAY',-2,940,1.9,'#c8f2d0'],['buy butter. more butter.',4,1180,2.6,'#ffe0b2']].forEach(([w,r,y,t,c])=>add({h:`<div style="background:${c};color:#2c2333;padding:40px 46px;font:400 62px/1.2 Marker;box-shadow:0 24px 34px -18px #0009;width:620px">${w}</div>`,x:r>0?360:80,y,in:t,out:5.4,fx:'pop',snd:'pop',r}));
mascot(700,1400,260,-1,5.4,[3.4]);
add({h:'Where’s the<br>Jordan note?',y:240,in:5.6,out:9.4,fx:'up',snd:'whoosh',s:T});
add({h:'On the fridge.<br>Under a magnet.<br>Behind the other note.',y:620,in:6.3,out:9.4,fx:'fade',s:'font:700 72px/1.3 "DM Sans"'});
add({h:'Under the cat.',y:1100,in:7.9,out:9.4,fx:'slam',snd:'thunk',s:'font:900 96px Montserrat'});
add({h:'One list.<br>Day by day.',y:215,in:9.6,out:16.2,fx:'up',snd:'whoosh',s:T});
screens(['u_b3.jpg'],9.7,16.2,'dreamcakebuilder.com · Bake Sheet',[]);SFX.push([10.8,'click'],[11.2,'ding']);
'''+cap("The Bake Sheet lists every booked cake by day, with a box to tick when it’s done. (Sample orders.)",11,16.2)+r'''
end(16.4,'Fridge:<br>retired.','Every cake, one tidy list.','#fff','#2f7fc1');TOTAL=19.4;setT(0)''')
