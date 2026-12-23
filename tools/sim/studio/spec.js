/* Builds one of Piper's answers without asking her (free), and takes pictures of it: node spec.js pillow.json /tmp/out.jpg gives out-0.jpg (front) and out-1.jpg.
   pillow.json is a pillow cake with fringe, a raised lattice, a quilted sleep mask and a jeweled board. THEME=<key> opens a theme instead, VIEWS=[[turn,height],...] picks the sides. */
const fs=require('fs'),path=require('path'),os=require('os');const src=process.env.SRC||path.join(__dirname,'../../../studio.html');
const tmp=path.join(os.tmpdir(),'spec-'+process.pid+'.html');fs.writeFileSync(tmp,fs.readFileSync(src,'utf8').replace("function finishGroup()","window.__ai={aiToTheme,aiFinish,snapThumb,fitCake,frontRad};function finishGroup()"));process.env.HTML=tmp;
const L=require('./lib'),[spec,out]=process.argv.slice(2);
(async()=>{setTimeout(()=>{console.log('too slow');process.exit(1)},100000).unref();const{b,p}=await L.open(1200,900,{});
const r=await p.evaluate(async j=>{const a=typeof j==='string'?null:__ai.aiToTheme(j,'');if(a)try{__ai.aiFinish(a)}catch(e){}
 __nx.applyTheme(a?{key:'ai_photo',name:'x',tag:'Piper Draft',blurb:'',character:false,keepText:true,d:a.d}:__nx.THEMES.find(t=>t.key===j));
 return JSON.stringify(a&&a.d.tiers.map(t=>({d:t.d,h:t.h,prof:t.prof,sten:t.stencil,n:(t.decor||[]).length})))},process.env.THEME||JSON.parse(fs.readFileSync(spec)));
console.log(r);await p.waitForTimeout(+process.env.WAIT||5000);
const shots=await p.evaluate(yaws=>{const T=__t.T;window.__thumbFit=true;return yaws.map(([yaw,el])=>{__t.cake.rotation.y=__ai.frontRad()+yaw*Math.PI/180;const dir=new T.Vector3(0,el,1).normalize(),f=__ai.fitCake(dir,__t.cake.rotation.y);__t.ctl.target.copy(f.tgt);__t.cam.position.copy(f.tgt.clone().add(dir.clone().multiplyScalar(f.dist)));__t.cam.updateMatrixWorld();__t.ctl.update();return __ai.snapThumb(900,900,.9)})},JSON.parse(process.env.VIEWS||'[[0,0.25],[-32,0.35]]'));
shots.forEach((s,i)=>fs.writeFileSync(out.replace('.jpg','-'+i+'.jpg'),Buffer.from(s.split(',')[1],'base64')));console.log('errors',JSON.stringify(p.errs.slice(0,3)));fs.unlinkSync(tmp);await b.close();process.exit(0)})().catch(e=>{console.log('FAIL',e.stack.slice(0,500));try{fs.unlinkSync(tmp)}catch{}process.exit(1)});
