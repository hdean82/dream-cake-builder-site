const B=require('./booth');const want=process.argv.slice(2);
const DC="const DC=(type,layout,count,x={})=>({id:Math.random().toString(36).slice(2),type,layout,count,size:100,rot:0,y:0,...x});";
const T3="d.tiers=[[8,4],[6,4],[4,4]].map(([w,h])=>({...d.tiers[0],d:w,h,color:'#fffdf8',finish:'fondant',top:'none',bottom:'none',side:'none',decor:[]}));d.boardColor='#fffdf8';";
const J={
 a_frost:['sage',"d.tiers.forEach(t=>t.decor.forEach(x=>{if(/anemone/.test(x.type))x.type='mx_white_garden_rose'}));d.tiers[0].color='#efcf7c';d.tiers[0].texture='knife';d.tiers[0].decor=d.tiers[0].decor.filter(x=>x.type!=='dragees');d.boardColor='#efcf7c'"],
 a_deco:['chocberry',''],
 a_size:['',T3],
 a_pipe:['',DC+"d.tiers=[[9,5],[6,4.5]].map(([w,h],i)=>({...d.tiers[0],d:w,h,color:'#b9c7a4',finish:'buttercream',texture:'smooth',top:'shells',bottom:'shells',topScale:1.15,bottomScale:1.35,side:i?'none':'swags',pipe:'#fffaf0',topColor:'#fffaf0',bottomColor:'#fffaf0',accent:'#fffaf0',decor:i?[DC('mx_white_garden_rose','cluster',3,{size:150}),DC('sprig','crown',5,{color:'#7f9470'})]:[]}));d.boardColor='#fffaf0'"],
 a_write:['',DC+"d.tiers=[[9,5.5],[6,4]].map(([w,h],i)=>({...d.tiers[0],d:w,h,color:'#fbf3e4',finish:'buttercream',texture:'smooth',top:'none',bottom:'pearls',pipe:'#fffaf0',decor:i?[DC('citrus','cluster',4,{size:150}),DC('sprig','crown',5,{color:'#7f9470'})]:[]}));d.message={...d.message,text:'Happy 40th, Ruth',tier:0,color:'#5a3322',font:'alexbrush'}"]};
const TI=['shells','rshells','pearls','kisses','stars','rosettes','rope','ruffle','scrolls','leaves','zigzag','dflowers'];
const D=['m_b5_32','m_rocket','m_dino3','m_monstera','macarons','mx_strawberry_whole','figs','citrus','mx_choc_strawberry','mx_white_garden_rose','mx_burgundy_dahlia','mx_white_anemone','mx_coral_garden_rose','butterflies','mx_olive_branch','mx_spiral_candles','mx_sparkler_candle','berries','goldleaf','ranunculus','blackberries','spheres','meringues','cherries'];
const C={roses:'#e98a4c',macarons:'#c9d8a5',spheres:'#d4ae5a',butterflies:'#f6c453'};
(async()=>{const {b,p}=await B.open();const go=k=>!want.length||want.some(w=>k.startsWith(w));
for(const k in J)if(go(k)){await p.set(J[k][0],J[k][1]);const r=await p.shot(k,{w:1500,h:1500});console.log(k,r.cake.map(Math.round).join(),r.tiers.length)}
for(const t of TI)if(go('p_'+t)){await p.set('',`d.tiers=[{...d.tiers[0],d:8,h:4,color:'#c39a78',finish:'buttercream',top:'${t}',topScale:1.25,topColor:'#fffdf6',pipe:'#fffdf6',bottom:'none'}]`);await p.shot('p_'+t,{w:1200,h:1200,el:9});console.log('p',t)}
for(const k of D)if(go('d_'+k)){await p.set('',`d.tiers=[{...d.tiers[0],d:8,h:5,decor:[{id:'q1',type:'${k}',layout:'cluster',count:1,size:160,rot:0,y:0,${C[k]?`color:'${C[k]}'`:''}}]}]`);try{const r=await p.shot('d_'+k,{w:600,h:600,only:1,el:24,fill:.9});console.log(k,r.items.length)}catch(e){console.log(k,'FAIL',e.message.slice(0,90))}}
await b.close()})().catch(e=>{console.log(e);process.exit(1)})
