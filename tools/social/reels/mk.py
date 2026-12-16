import os
ff=''
for n,k in {'Elite':'special-elite','Marker':'permanent-marker','Brush':'caveat-brush'}.items():
    f=f'node_modules/@fontsource/{k}/files/{k}-latin-400-normal.woff2'
    ff+=f"@font-face{{font-family:{n};src:url({f})}}"
def page(n,css,js): open(n+'.html','w').write(f'''<!doctype html><meta charset="utf-8"><style>{ff}*{{box-sizing:border-box;margin:0}}body{{width:1080px;height:1920px;overflow:hidden}}#st{{position:absolute;inset:0;overflow:hidden;{css}}}img{{display:block}}</style><div id="st"></div><script src="lib.js"></script><script>{js}</script>''')
T='font:900 112px/1 Montserrat;letter-spacing:-.035em'
page('contract','background:linear-gradient(#6a69e8,#4a49bd);color:#fff',f'''
const T='{T}';const bub=(h,y,t,o,c='#fff',right=0,fs=62)=>add({{h:`<div style="display:flex;justify-content:${{right?'flex-end':'flex-start'}}"><div style="background:${{c}};color:#23203a;border-radius:46px 46px ${{right?'10px 46px':'46px 10px'}};padding:30px 48px;font:600 ${{fs}}px/1.15 'DM Sans','Noto Color Emoji';box-shadow:0 18px 30px -16px #0008">${{h}}</div></div>`,y,in:t,out:o,fx:'pop',snd:'pop',s:`transform-origin:${{right?'90%':'10%'}} 60%`}});
const nope=(x,y,t,r,w='NOPE')=>add({{h:`<div style="border:9px solid #ff3b54;color:#ff3b54;background:#fffffff0;font:900 66px/1 Montserrat;padding:14px 22px;border-radius:10px">${{w}}</div>`,x,y,w:0,in:t,out:5.5,fx:'slam',r,snd:'thunk',d:.2}});
add({{h:'Things that are<br><span style="color:#ffe14d">not a contract</span>',y:240,in:-1,out:5.5,fx:'fade',s:T}});
bub('👍',540,.7,5.5,'#fff',0,120);nope(330,600,1.2,-8);bub('omg YES',770,1.7,5.5,'#dcdbff',1);nope(370,790,2.2,7);bub('“we talked about it”',960,2.7,5.5);nope(770,975,3.2,-6);bub('❤️ Loved your message',1150,3.7,5.5,'#dcdbff',1,54);nope(70,1165,4.2,8);
mascot(620,1290,300,-1,5.5,[1.2,2.2,3.2,4.2]);
add({{h:'Six months later',y:240,in:5.7,out:9,fx:'up',s:T.replace('112','100')}});
bub('Hiii we moved the wedding!',470,6.1,9);bub('To where?',680,6.9,9,'#dcdbff',1);bub('A boat 🛥️',890,7.6,9,'#fff',0,104);SFX.push([7.65,'honk']);
add({{h:'<span style="color:#ffe14d">This</span> is a contract.',y:235,in:9.2,out:13.4,fx:'up',snd:'whoosh',s:T.replace('112','86')}});
const card=add({{h:ui(`<img src="u_sign.png" style="width:1064px"><div id="cv" style="position:absolute;left:60px;top:660px;width:940px;height:240px;background:#fff"></div><div id="ck" style="position:absolute;left:40px;top:1090px;font:900 42px/1 Montserrat;color:#c12c7e">✓</div><div id="bt" style="position:absolute;left:34px;top:1144px;width:322px;height:86px;border-radius:18px;background:#fff"></div>`,1064,1270,860,'dreamcakebuilder.com · Your Quote'),x:110,y:370,w:860,in:9.3,out:13.4,fx:'up'}});
add({{h:'<div style="border:12px solid #18a86b;color:#18a86b;background:#fffffff2;font:900 108px/1 Montserrat;padding:22px 36px;border-radius:14px">SIGNED</div>',x:330,y:1010,w:0,in:12.1,out:13.4,fx:'slam',r:-9,d:.2,snd:'ding'}});
SFX.push([10,'scribble'],[11.4,'click'],[11.9,'click']);
window.tick=t=>{{const p=C((t-10)/1.2),c=document.getElementById('cv');c.style.left=60+900*p+'px';c.style.width=940-900*p+'px';document.getElementById('ck').style.opacity=t>11.4?1:0;const b=document.getElementById('bt'),k=C(1-Math.abs(t-11.98)/.12);b.style.opacity=.45*k}};
end(13.6,'Thumbs<br>don’t count.','Contracts they sign on their phone.','#ffe14d','#2b2970');TOTAL=16.6;setT(0)''')
page('payme','background:linear-gradient(#ffdf52,#ffcf1f);color:#22201a',f'''
const T='{T}';const P='background:#fff repeating-linear-gradient(#0000 0 81px,#a9c8e8 81px 84px);box-shadow:0 30px 46px -20px #0008;color:#20304f;';
add({{h:'What you want<br>to send:',y:240,in:-1,out:4.3,fx:'fade',s:T}});
const A=['hi. it is me.','the cake lady.','PAY ME.'];add({{h:`<div style="${{P}}height:640px;padding:54px 60px;font:400 88px/1.3 Marker;transform:rotate(-2deg)"><div id="l0" style="height:120px"></div><div id="l1" style="height:130px"></div><div id="l2" style="color:#c4162d;font-size:176px;line-height:1.2"></div></div>`,y:520,in:-1,out:4.3,fx:'fade'}});
mascot(640,1230,330,-1,4.3,[2.6]);add({{h:'Nobody went to<br>cake school for this.',y:1290,in:2.9,out:4.3,fx:'up',s:'font:700 50px/1.25 "DM Sans"',w:560}});
const S=[[.25,1.0],[1.15,1.85],[2.1,2.6]];S.forEach(([a,b],i)=>{{for(let k=0;k<A[i].length;k++)SFX.push([a+(b-a)*k/A[i].length,'key'])}});SFX.push([2.62,'thunk'],[3.65,'zip']);
add({{h:'Also deleted:',y:240,in:4.5,out:8,fx:'up',s:T}});
[['No rush at all!!<br>(please rush)',430,4.7],['Per my last cake',760,5.6],['I know where<br>your party is',1010,6.5]].forEach(([h,y,t],i)=>{{add({{h:`<div style="${{P}}padding:34px 46px;font:400 72px/84px Marker;display:inline-block;position:relative">${{h}}${{(i==1?[50]:[32,67]).map(y=>`<div class="s${{i}}" style="position:absolute;left:24px;top:${{y}}%;height:12px;margin-top:-6px;background:#e0243a;border-radius:8px;width:0"></div>`).join('')}}</div>`,y,in:t,out:8,fx:'pop',r:i%2?1.5:-1.5,snd:'pop',s:'transform-origin:20% 50%'}});SFX.push([t+.5,'zip'])}});
add({{h:'Absolutely deleted.',y:1330,in:7.15,out:8,fx:'slam',snd:'thunk',s:'font:800 60px Montserrat'}});
add({{h:'Tell Penny<br>instead.',y:240,in:8.2,out:14.2,fx:'up',snd:'whoosh',s:T}});
add({{h:ui(`<img src="v_penbox.png" style="width:1184px"><div id="pc" style="position:absolute;left:200px;top:80px;width:830px;height:56px;background:#fff"></div><div id="pb" style="position:absolute;left:1057px;top:71px;width:100px;height:74px;border-radius:16px;background:#c12c7e"></div>`,1184,282,980,'dreamcakebuilder.com · Orders'),x:50,y:510,w:980,in:8.4,out:14.2,fx:'up'}});
for(let k=0;k<22;k++)SFX.push([8.9+k*.05,'key']);SFX.push([10.3,'click'],[10.5,'ding']);
const M='Hi Marisol! Your cake is coming up and I can’t wait for you to see it. Your balance is due Friday, and you can pay right from your link. Thank you! 💛'.split(' ');
add({{h:`<div style="background:#fff;border-radius:26px;padding:42px 48px;height:400px;box-shadow:0 30px 46px -22px #0008;font:500 47px/1.36 'DM Sans','Noto Color Emoji'" id="ms"></div>`,y:850,in:10.5,out:14.2,fx:'pop'}});
add({{h:'Penny is our AI writing helper. You read it, you send it. (Made-up example.)',y:1285,in:11.2,out:14.2,fx:'fade',s:'font:600 35px/1.3 "DM Sans"'}});
window.tick=t=>{{S.forEach(([a,b],i)=>{{let n=Math.round(C((t-a)/(b-a))*A[i].length);if(t>3.65)n=Math.round(A[i].length*(1-C((t-3.65-(2-i)*.12)/.2)));document.getElementById('l'+i).textContent=A[i].slice(0,n)}});[4.7,5.6,6.5].forEach((q,i)=>{{const p=C((t-q-.5)/.18);document.querySelectorAll('.s'+i).forEach(e=>e.style.width=`calc(${{p*100}}% - ${{48*p}}px)`)}});const p=C((t-8.9)/1.1),c=document.getElementById('pc');c.style.left=200+620*p+'px';c.style.width=830-620*p+'px';document.getElementById('pb').style.opacity=.55*C(1-Math.abs(t-10.35)/.13);document.getElementById('ms').textContent=M.slice(0,Math.round(C((t-10.7)/1.7)*M.length)).join(' ')}};
end(14.4,'Same feelings.<br>Better manners.','The awkward email, minus the awkward.','#22201a','#ffd93b');TOTAL=17.4;setT(0)''')
page('sheets','background:linear-gradient(#5dbdd0,#1b6f80);color:#fff',f'''
const T='{T}';const ic=(n,s,fs)=>`<div style="text-align:center"><svg style="display:block;margin:0 auto;filter:drop-shadow(0 12px 14px #0005)" width="${{s}}" viewBox="0 0 72 84"><path d="M6 4h42l18 18v58H6z" fill="#fff" stroke="#1c5b3a" stroke-width="4"/><path d="M48 4v18h18" fill="#cdebd9" stroke="#1c5b3a" stroke-width="4"/><path d="M16 36h40M16 48h40M16 60h40M30 32v36M44 32v36" stroke="#2f9e62" stroke-width="4"/></svg><div style="font:700 ${{fs}}px/1.15 'DM Sans';margin-top:14px;text-shadow:0 2px 5px #0008">${{n}}</div></div>`;
add({{h:'We found your<br>order list.',y:240,in:-1,out:4.7,fx:'fade',s:T}});add({{h:'All 7 of them.',y:475,in:3.5,out:4.7,fx:'slam',snd:'thunk',s:T+';color:#fff3a8'}});
[['orders.xlsx',-1],['orders_new.xlsx',1.15],['orders_new2.xlsx',1.65],['orders_FINAL.xlsx',2.1],['orders_FINAL_<br>final.xlsx',2.5],['DO NOT<br>DELETE.xlsx',2.85]].forEach(([n,t],i)=>add({{h:ic(n,170,35),x:60+(i%3)*325,y:640+Math.floor(i/3)*330,w:310,in:t,out:4.7,fx:'pop',snd:'pop'+(i+1)}}));
mascot(700,1290,270,-1,4.7,[3.5]);add({{h:'It gets worse.',y:1380,in:3.9,out:4.7,fx:'up',w:600,s:'font:700 56px "DM Sans"'}});
add({{h:ic('orders_FINAL_final_v7_<br>USE_THIS_ONE.xlsx',400,62),y:240,in:4.9,out:8.6,fx:'slam',snd:'honk'}});
add({{h:'Last opened:<br>this morning.',y:960,in:5.9,out:8.6,fx:'up',snd:'pop',s:T.replace('112','104')}});add({{h:'By mistake.',y:1180,in:6.9,out:8.6,fx:'slam',snd:'thunk',s:T.replace('112','104')+';color:#fff3a8'}});
add({{h:'Bring it all in.',y:235,in:8.8,out:13,fx:'up',snd:'whoosh',s:T.replace('112','108')}});
add({{h:ui(`<img src="c_import.png" style="width:1240px"><img src="foot.png" style="width:1240px;position:absolute;left:0;bottom:0"><div id="ib" style="position:absolute;left:262px;bottom:34px;width:946px;height:88px;border-radius:18px;background:#fff"></div>`,1240,1010,960,'dreamcakebuilder.com · Orders'),x:60,y:390,w:960,in:8.95,out:13,fx:'up'}});
[['orders.xlsx',-60,900,9.5],['orders_FINAL.xlsx',900,1300,9.75],['orders_new2.xlsx',-40,1450,10],['USE_THIS_ONE.xlsx',880,700,10.25],['DO NOT DELETE.xlsx',420,1560,10.5]].forEach(([n,x,y,t])=>{{add({{h:ic(n,120,28),x,y,w:260,in:t,out:t+.55,fx:'none',f:(e,T2)=>{{const p=C((T2-t)/.6),q=p*p;return`translate(${{(410-x)*q}}px,${{(760-y)*q}}px) scale(${{1.15-.85*q}}) rotate(${{q*40}}deg)`}}}});SFX.push([t+.1,'zip'])}});
add({{h:'Customers, orders, recipes and your menu, from an Excel or CSV file. You check the columns, then tap Import. (Sample file.)',y:1260,in:10.2,out:13,fx:'fade',s:'font:600 42px/1.32 "DM Sans"'}});SFX.push([11.7,'click'],[11.85,'ding']);
window.tick=t=>{{document.getElementById('ib').style.opacity=.5*C(1-Math.abs(t-11.75)/.13)}};
end(13.2,'One list.<br>Just the one.','You may now delete the others.<br>(You won’t. We know.)','#fff3a8','#12454f');TOTAL=16.2;setT(0)''')
