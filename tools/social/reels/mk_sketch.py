ff=''
for n,k in {'Marker':'permanent-marker','Brush':'caveat-brush'}.items():
    ff+=f"@font-face{{font-family:{n};src:url(node_modules/@fontsource/{k}/files/{k}-latin-400-normal.woff2)}}"
css='background:linear-gradient(#ff8fc0,#e0478f);color:#fff'
T='font:900 112px/1 Montserrat;letter-spacing:-.035em'
js=r'''
const T='%T%';
const bub=(h,y,t,o,c='#fff',right=0,fs=60)=>add({h:`<div style="display:flex;justify-content:${right?'flex-end':'flex-start'}"><div style="background:${c};color:#3a1830;border-radius:46px 46px ${right?'10px 46px':'46px 10px'};padding:28px 46px;font:600 ${fs}px/1.18 'DM Sans','Noto Color Emoji';box-shadow:0 18px 30px -16px #0008;max-width:860px">${h}</div></div>`,y,in:t,out:o,fx:'pop',snd:'pop',s:`transform-origin:${right?'90%':'10%'} 60%`});
add({h:'The cake brief:',y:240,in:-1,out:5.2,fx:'fade',s:T});
bub('can you do something cute?',450,.5,5.2);
bub('swirly. but not TOO swirly',700,1.5,5.2);
bub('I’ll know it when I see it 🤷‍♀️',900,2.6,5.2,'#fff',0,58);
mascot(640,1180,330,-1,5.2,[3.3]);
add({h:'Very helpful.<br>Thank you.',x:70,y:1300,w:560,in:3.7,out:5.2,fx:'up',snd:'thunk',s:'font:800 66px/1.1 Montserrat'});
add({h:'Your sketch:',y:240,in:5.4,out:8.9,fx:'up',snd:'whoosh',s:T});
add({h:`<div style="background:#fffdf6;border-radius:8px;box-shadow:0 30px 46px -20px #0008;height:780px;position:relative;transform:rotate(-2deg)"><svg width="940" height="780" viewBox="0 0 940 780"><path id="nap" d="M300 620 L300 330 Q470 300 640 330 L640 620 Z M300 420 Q340 460 380 420 Q420 460 460 420 Q500 460 540 420 Q580 460 640 420 M330 330 C380 180 560 180 610 330" fill="none" stroke="#3a3550" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/></svg><div id="napw" style="position:absolute;left:60px;top:640px;font:400 60px Marker;color:#c4162d;opacity:0">swirly?? (cake)</div></div>`,y:470,in:5.5,out:8.9,fx:'fade'});
add({h:'“It looks like a hat.”',y:1330,in:7.3,out:8.9,fx:'slam',snd:'thunk',s:'font:800 76px Montserrat'});
for(let k=0;k<14;k++)SFX.push([5.9+k*.09,'key']);
add({h:'So sketch it<br>on the cake.',y:215,in:9.1,out:15.6,fx:'up',snd:'whoosh',s:T.replace('112','96')});
const ph=add({h:ui(`<img src="u_k1.jpg" style="position:absolute;left:0;top:0;width:860px"><img id="i2" src="u_k2.jpg" style="position:absolute;left:0;top:0;width:860px;opacity:0"><img id="i3" src="u_k3.jpg" style="position:absolute;left:0;top:0;width:860px;opacity:0"><img id="i4" src="u_k4.jpg" style="position:absolute;left:0;top:0;width:860px;opacity:0">`,860,1300,700,'dreamcakebuilder.com · Studio · Sketch'),x:190,y:460,w:700,in:9.2,out:15.6,fx:'up'});
SFX.push([10.6,'scribble'],[12,'scribble'],[13.3,'scribble']);
add({h:'Star Tip piping comes out raised, in 3D. Draw with a pen, a finger or a mouse.',y:1590,in:11,out:15.6,fx:'fade',s:'font:600 40px/1.3 "DM Sans"'});
window.tick=t=>{const p=C((t-5.8)/1.3);document.getElementById('nap').style.strokeDashoffset=1-p;document.getElementById('napw').style.opacity=C((t-6.9)/.3);
 [['i2',10.6],['i3',12],['i4',13.3]].forEach(([id,a])=>document.getElementById(id).style.opacity=C((t-a)/.5))};
end(15.8,'Swirly.<br>Not too swirly.','Now they can actually see it.','#fff','#c12c7e');TOTAL=18.8;setT(0)
'''.replace('%T%',T)
open('sketch.html','w').write(f'''<!doctype html><meta charset="utf-8"><style>{ff}*{{box-sizing:border-box;margin:0}}body{{width:1080px;height:1920px;overflow:hidden}}#st{{position:absolute;inset:0;overflow:hidden;{css}}}img{{display:block}}</style><div id="st"></div><script src="lib.js"></script><script>{js}</script>''')
