// The Studio's Find box: baker words must reach the right tool, and "bow" must not answer with rainbows.
const t=require('fs').readFileSync(__dirname+'/../../studio.html','utf8'),cut=(a,b)=>{const i=t.indexOf(a),j=t.indexOf(b,i);if(i<0||j<0)throw Error('Missing in studio.html: '+a);return t.slice(i,j)};
const src=cut('const toolBtn=','function toolGo(')+cut('const fWords=','const toolFind=');
const {TOOLS,fScore,fRank}=new Function('design',src+';return{TOOLS,fScore,fRank}')({});
const find=q=>fRank(TOOLS,x=>{const s=fScore(x[1],q);return Math.max(s>=3?s+.5:s,fScore(x[3],q))}).map(x=>x[0]);
const bad=[];for(const[q,k]of Object.entries({drip:'drip',writing:'writing','happy birthday':'writing',ombre:'ombre',stencil:'stencil',glitter:'glitter','polka dot':'pattern',lambeth:'piping','edible image':'edible',candles:'candles','gold leaf':'gold',servings:'servings',lace:'lace'}))if(find(q)[0]!==k)bad.push(q+' -> '+find(q)[0]);
const r=fRank(['Rainbow Cloud','Pink Bow','Bowling Pin'],x=>fScore(x,'bow'));if(r[0]!=='Pink Bow'||r.includes('Rainbow Cloud'))bad.push('bow -> '+r);
for(const tab of ['write','msg','frost'])if(!t.includes('data-tab="'+tab+'"'))bad.push('tab '+tab+' is gone');
if(bad.length){console.error('Studio search: '+bad.join('; '));process.exit(1)}console.log('studio find ok');
