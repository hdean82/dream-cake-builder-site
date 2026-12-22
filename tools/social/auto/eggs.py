from base import *
hb=lambda *a: '<div class="hb full">'+''.join(a)+'</div>'
M=lambda h,e='': f'<img src="m0.png" style="height:{h}px;filter:drop-shadow(0 18px 20px #0005);{e}">'
A=lambda h,pos: f'<img src="m0.png" style="position:absolute;{pos};height:{h}px;max-width:none;z-index:5;filter:drop-shadow(0 18px 20px #0005)">'
tag=lambda t,c: f'<div style="background:{c};color:#fff;font:800 28px Montserrat;letter-spacing:.06em;padding:12px 20px;border-radius:8px">{t}</div>'
OLD=tag('✕ &nbsp;THE OLD WAY','#5b4a55'); NEW=tag('✓ &nbsp;ON DREAM CAKE BUILDER','#c12c7e')
sign=lambda n,items: f'<div style="background:#0f5c45;color:#fff;border:8px solid #fff;outline:6px solid #0f5c45;border-radius:14px;padding:22px 40px;text-align:center;align-self:center"><div style="font:900 120px/1 Montserrat">AISLE {n}</div><div style="font:700 34px/1.3 Montserrat;letter-spacing:.12em;opacity:.9">{items}</div></div>'
bub=lambda t,me: f'<div style="align-self:{"flex-end" if me else "flex-start"};max-width:760px;background:{"#2d7cf6" if me else "#e9e6ee"};color:{"#fff" if me else "#231a1e"};border-radius:40px;padding:22px 38px;font:600 46px/1.25 \'DM Sans\'">{t}</div>'
css='body{background:#fff6e8;color:#2a1a22}.g{color:#c12c7e}.y{color:#ffd23f}'
s1=sign(9,'BAKING · EGGS · REGRET')+T('Do I have<br><span class="g">eggs</span> at home?',124)+'<div class="full" style="display:flex;align-items:flex-end;justify-content:space-between">'+P('You, every week,<br>staring at a carton.','font-size:48px;text-align:left')+M(470)+'</div>'
s2=T('Texting yourself<br>from the store:',96)+'<div class="full" style="display:flex;flex-direction:column;gap:18px;background:#fff;border-radius:40px;padding:40px 34px;box-shadow:0 30px 60px -30px #0006">'+bub('do we have eggs',1)+bub('who is &ldquo;we&rdquo;',0)+bub('me. i am we.',1)+'<div style="align-self:flex-end;font:600 30px \'DM Sans\';color:#8a7d86">Delivered. To yourself. Still no answer.</div>'+'</div>'+P('Your phone can&rsquo;t see your fridge. <b>But it can see your orders.</b>','font-size:44px')
cmpL='<div style="width:440px;display:flex;flex-direction:column;gap:20px;align-items:flex-start">'+OLD+'<div style="background:#fffdf3;color:#3a2f3a;font:400 46px/1.25 Marker;padding:28px 30px;border-radius:6px;transform:rotate(-1.5deg);box-shadow:0 16px 28px -16px #0009">eggs??<br>flour (some?)<br>butter LOTS<br>the good vanilla<br><span style="font-size:36px">&larr; do I have this</span></div><div style="height:10px"></div>'+NEW+P('It adds up what your booked cakes need, subtracts what&rsquo;s on your shelf, and folds the rest under <b>Already in Stock</b>.','font-size:34px;text-align:left')+SMP.format('orders and amounts')+'</div>'
s3=T('One list. Real math.',92)+hb(cmpL,ph('shop_list.png',480,786)).replace('gap:34px','gap:44px')
s4=T('You have 3.<br><span class="g">Buy 15.</span>',150)+P('Check things off in the aisle. Or tap <b>Kroger ↗</b> (or your store) to search it online and fill your own cart. Then go bake.','font-size:44px')+'<div class="full" style="height:420px;position:relative"><div style="position:absolute;left:0;bottom:60px">'+B('#c12c7e','#fff')+'</div>'+A(500,'right:-10px;bottom:-40px')+'</div>'
st=T('Do I have<br><span class="g">eggs?</span>',150)+ph('shop_list.png',560,925)+P('Your shopping list knows.','font-size:52px')
deck('eggs',css,[s1,s2,s3,s4],['Swipe →','Swipe →','Swipe →','Kitchen › Shopping'],st)
if __name__=='__main__':
    render(['eggs']); sheet(['eggs'],'sheet.png')
