const B=require('./booth');const want=process.argv.slice(2);
const DC="const DC=(type,layout,count,x={})=>({id:Math.random().toString(36).slice(2),type,layout,count,size:100,rot:0,y:0,...x});";
const MSG=(t,tier,c,f='script',x='')=>`d.message={...d.message,text:${JSON.stringify(t)},tier:${tier},color:'${c}',font:'${f}'${x}};`;
const J={
 // look 1
 a_open:['',"d.tiers=[{...d.tiers[0],d:8,h:5,color:'#ffffff',finish:'fondant'}];",{}],
 a_fin:['fig','',{}],
 a_rose:['rose',DC+"d.tiers[0].decor=[DC('mx_coral_garden_rose','cascade',3,{size:190,rot:338}),DC('sprig','cascade',4,{color:'#8fa597',rot:350,size:130})];d.tiers[1].decor=[DC('mx_coral_garden_rose','cascade',2,{size:175,rot:20}),DC('sprig','cascade',3,{color:'#8fa597',rot:30,size:120})];d.tiers[2].decor=[DC('mx_coral_garden_rose','cluster',3,{size:165}),DC('sprig','crown',5,{color:'#8fa597'})];",{},'mx_coral_garden_rose'],
 a_frost:['sage',"d.tiers[0].color='#8fb0c4';d.tiers[0].texture='knife';d.tiers[0].decor=d.tiers[0].decor.filter(x=>x.type!=='dragees');d.boardColor='#8fb0c4'",{}],
 a_deco:['space','',{}],
 a_send:['butterfly',"d.tiers[0].decor=d.tiers[0].decor.filter(x=>!/./.test(x.type));"+MSG('Happy Birthday Nora',0,'#5b3f8c','alexbrush'),{}],
 // look 2
 b_open:['',"d.tiers=[{...d.tiers[0],d:8,h:5,color:'#ffffff',finish:'fondant'}];d.board='gold'",{}],
 b_fin:['deco','',{}],
 b_rose:['rose',DC+"d.board='gold';d.tiers.forEach(t=>t.color='#fbf7f1');d.tiers[0].decor=[DC('m_b5_728','cascade',3,{size:190,rot:338}),DC('sprig','cascade',4,{color:'#8fa597',rot:350,size:130})];d.tiers[1].decor=[DC('m_b5_728','cascade',2,{size:175,rot:20}),DC('sprig','cascade',3,{color:'#8fa597',rot:30,size:120})];d.tiers[2].decor=[DC('m_b5_728','cluster',3,{size:165}),DC('sprig','crown',5,{color:'#8fa597'})];",{},'m_b5_728'],
 b_frost:['tealcascade',"d.tiers[0].color='#f0cf6b';d.tiers[0].dripColor='#fbf7f1';d.tiers[0].decor.forEach(x=>{x.color='#e9b93a'});d.board='gold'",{}],
 b_deco:['chocberry','',{}],
 b_send:['st_golddrip',"d.board='wood';d.tiers.forEach(t=>t.decor.forEach(x=>{if(x.type==='roses')x.color='#fbf7f1';if(x.type==='mx_peony_blush')x.type='mx_white_garden_rose'}))",{}],
 b_s1:['st_redvelvet','',{w:900,h:900}],b_s2:['sage','',{w:900,h:900}],b_s3:['sig_teal','',{w:900,h:900}],b_s4:['raceday','',{w:900,h:900}],b_s5:['hex','',{w:900,h:900}],
};
const strip={
 1:"d.tiers.forEach(t=>{Object.assign(t,{color:'#fbf8f2',texture:'smooth',drip:false,goldLeaf:false,print:'none',stencil:null,ombre:false,top:'none',bottom:'none',side:'none',bows:false,decor:[]})});d.message.text='';",
 2:"d.tiers.forEach(t=>{Object.assign(t,{top:'none',bottom:'none',side:'none',bows:false,decor:[]})});d.message.text='';",
 3:"d.tiers.forEach(t=>{t.decor=[]});d.message.text='';",4:"d.message.text='';"};
const ST={ // look 3, five stages each, same camera
 c_fiesta:['fiesta',"d.tiers[1].decor=d.tiers[1].decor.filter(x=>x.layout==='cluster');"+MSG('Feliz 50',1,'#b3203f','lobster')],
 c_teal:['sig_teal',''],
 c_rose:['rustic',DC+"d.tiers[0].color='#b7c6a0';d.tiers[0].decor=[DC('mx_white_garden_rose','cascade',3,{size:210,rot:335}),DC('mx_olive_branch','cascade',2,{size:190,rot:10})];d.tiers[1].decor=[DC('mx_white_garden_rose','cluster',2,{size:190}),DC('sprig','crown',5,{color:'#8fa597'})];"+MSG('June & Theo',1,'#4f6b3c','alexbrush')],
 c_mer:['mermaid',""],
 c_dino:['dino',"d.tiers[0].decor=d.tiers[0].decor.filter(x=>x.type!=='fleaves');"+MSG('Leo is 4',0,'#23502f','fredoka')],
 c_race:['raceday',"d.tiers[0].decor=d.tiers[0].decor.filter(x=>x.type!=='stars');"+MSG('Go Marcus',0,'#ffffff','pacifico')]};
(async()=>{const {b,p}=await B.open();
for(const k in J){if(want.length&&!want.includes(k))continue;const [key,mod,o,sel]=J[k];await p.set(key,mod);let q=o;if(sel){const r0=await p.shot('tmp',{w:500,h:500});const c=r0.items.filter(i=>i.key.includes(sel)||(i.dc!=null)).sort((a,b)=>b.z-a.z);const f=await p.evaluate(s=>__t.ITEMS.map((it,i)=>{const t=__t.design.tiers[it.tier],d=t&&(t.decor||[]).find(x=>x.id===it.dc);return d?d.type:''}),sel);const cc=r0.items.filter(i=>f[i.i]===sel&&(process.env.TIER?i.tier==process.env.TIER:1)).sort((a,b)=>b.z-a.z);console.log(k,cc.length,JSON.stringify(cc[0]));if(cc[0])q={...o,sel:cc[0].i}}
 const r=await p.shot(k,q);console.log(k,r.cake.map(Math.round).join(),r.tiers.length,q.sel)}
for(const k in ST){if(want.length&&!want.includes(k))continue;const [key,mod]=ST[k];await p.set(key,mod);{let q={};const r0=await p.shot('tmp',{w:400,h:400});if(k==='c_rose'){const f=await p.evaluate(()=>__t.ITEMS.map(it=>{const t=__t.design.tiers[it.tier],d=t&&(t.decor||[]).find(x=>x.id===it.dc);return d?d.type:''}));const c=r0.items.filter(i=>f[i.i]==='mx_white_garden_rose'&&i.tier===0).sort((a,b)=>b.z-a.z);q={sel:c[0].i}}await p.shot(k+'5',q)}for(const n of [4,3,2,1]){await p.set(key,mod+strip[n]);const r=await p.shot(k+n,{lock:1});}console.log(k)}
await b.close()})().catch(e=>{console.log(e);process.exit(1)})
