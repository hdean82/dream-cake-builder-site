const B=require('./booth');const D=['m_b5_32','m_rocket','m_planet','m_moon','m_b5_309','m_earth','macarons','mx_strawberry_whole','figs','spheres','citrus','mx_choc_strawberry','mx_white_garden_rose','m_dino3','m_monstera','m_b5_211','m_dinoemerge','m_b5_242','roses','peonies','mx_burgundy_dahlia','mx_white_anemone','butterflies','mx_olive_branch','mx_spiral_candles','mx_sparkler_candle','berries','mx_bc_rosette2','goldleaf','ranunculus','m_friendlydino','rory'];
const T=['smooth','knife','rosettes','lines','ruffle','quiltpearl','paintmirror','nakedvanilla','paintlace1','swirl','scallop','pleatsV','paintmarble','combed'];
const C={roses:'#e98a4c',macarons:'#c9d8a5',spheres:'#d4ae5a',peonies:'#f1b9a0',butterflies:'#f6c453'};
(async()=>{const {b,p}=await B.open();
for(const t of T){await p.set('',`d.tiers=[{...d.tiers[0],d:8,h:8,color:'#f4efe4',texture:'${t}',finish:'${t=='smooth'?'fondant':'buttercream'}'}]`);await p.shot('x_'+t,{w:1200,h:1200,el:4})}
for(const k of D){await p.set('',`d.tiers=[{...d.tiers[0],d:8,h:5,decor:[{id:'q1',type:'${k}',layout:'cluster',count:1,size:160,rot:0,y:0,${C[k]?`color:'${C[k]}'`:''}}]}]`);try{const r=await p.shot('d_'+k,{w:600,h:600,only:1,el:24,fill:.9});console.log(k,r.items.length)}catch(e){console.log(k,'FAIL',e.message.slice(0,80))}}
await b.close()})()
