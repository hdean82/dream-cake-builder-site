// Re-cuts Nuts, Ghosted and Fridge Retired with the violet screens, keeping each reel's own sound:
//   node reels.js <folder with shots.js pictures and node_modules/@fontsource> [seconds: only take stills]
const {chromium}=require('playwright'),{spawn,execFileSync}=require('child_process'),fs=require('fs'),path=require('path');
const D=process.argv[2],R=path.join(__dirname,'../../..'),still=process.argv.slice(3).map(Number);
const ff=[['Montserrat','montserrat',[700,800,900]],['DM Sans','dm-sans',[400,500,600,700]]].map(([n,k,w])=>w.map(x=>`@font-face{font-family:"${n}";font-weight:${x};src:url(node_modules/@fontsource/${k}/files/${k}-latin-${x}-normal.woff2)}`).join('')).join('');
process.chdir(D);
let py=fs.readFileSync(R+'/tools/social/reels/mk_batch2.py','utf8');fs.writeFileSync('_mk.py',py);execFileSync('python3',['_mk.py']);
fs.writeFileSync('lib.js',fs.readFileSync(R+'/tools/social/reels/lib.js','utf8').replace('#f4e6ee','#f1edf8').replace('#7b4a66','#4b3680').replace('font:900 100px/1 Montserrat','font:900 88px/1 Montserrat'));
for(const n of ['u_n1','u_n2','u_h1','u_b3'])execFileSync('python3',['-c',`from PIL import Image;Image.open('${n}.png').convert('RGB').save('${n}.jpg',quality=94)`]);
const N={nuts:'dot-allergy',ghost:'ghosted',bake:'bake-sheet'};
(async()=>{const b=await chromium.launch({args:['--allow-file-access-from-files']});await Promise.all(Object.keys(N).map(async n=>{
 let h=fs.readFileSync(n+'.html','utf8').replace('<style>','<style>'+ff).replace('y:440,w:720','y:465,w:720').replace('with a box to tick when it\\u2019s done. (Sample orders.)','with boxes to tick on paper. (Sample orders.)');
 if(n==='bake'&&!h.includes('tick on paper'))throw Error('bake words');fs.writeFileSync(n+'.html',h);
 const g=await b.newPage({viewport:{width:1080,height:1920}});g.on('pageerror',e=>console.log(n,e.message));await g.goto('file://'+process.cwd()+'/'+n+'.html');await g.evaluate(()=>document.fonts.ready);await g.waitForTimeout(600);
 if(still.length){for(const t of still){await g.evaluate(t=>setT(t),t);await g.screenshot({path:`st_${n}_${t}.jpg`,type:'jpeg',quality:85})}return}
 const T=await g.evaluate('TOTAL'),old=`${R}/assets/social/reel-${N[n]}-2026-12-20.mp4`,out=`out/reel-${N[n]}.mp4`;
 const f=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','-','-i',old,'-map','0:v','-map','1:a','-c:v','libx264','-crf','18','-preset','veryfast','-pix_fmt','yuv420p','-color_range','tv','-vf','scale=in_range=pc:out_range=tv','-c:a','copy','-movflags','+faststart',out],{stdio:['pipe','inherit','inherit']});
 const done=new Promise((r,j)=>f.on('close',c=>c?j(Error('ffmpeg '+c)):r()));
 for(let i=0;i<Math.round(T*30);i++){await g.evaluate(t=>setT(t),i/30);if(!f.stdin.write(await g.screenshot({type:'jpeg',quality:92})))await new Promise(r=>f.stdin.once('drain',r))}
 f.stdin.end();await done;console.log(n,T)}));await b.close()})()
