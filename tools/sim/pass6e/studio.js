/* Pass 6E, signed out: dragging a decoration, writing a Piped Message (both boxes) and dragging a tier's width each use one of the 3 free changes, and wiping the words to write new ones uses another.
   python3 -m http.server 8765 in the repo folder, then: node tools/sim/pass6e/studio.js 1280 900 (and 390 844) [picture folder] */
const fs=require('fs'),os=require('os'),path=require('path'),root=path.join(__dirname,'../../..'),tmp=path.join(os.tmpdir(),'studio6e.html');
fs.writeFileSync(tmp,fs.readFileSync(root+'/studio.html','utf8').replace("function lookTry()","window.__free=n=>n===undefined?LOOK_FREE:(LOOK_FREE=n);function lookTry()"));process.env.HTML=tmp;
const L=require('../studio/lib'),[W,H]=process.argv.slice(2).map(Number),OUT=process.argv[4],ph=W<=820;let bad=0;const ok=(n,v,x='')=>{if(!v)bad++;console.log(v?'ok  ':'BAD ',n,v?'':JSON.stringify(x))};
(async()=>{const{b,p}=await L.open(W,H,{look:true}),w=t=>p.waitForTimeout(t),ev=(f,a)=>p.evaluate(f,a),free=n=>ev(n=>window.__free(n),n),card=()=>ev(()=>!!document.querySelector('.dcb-pvx')),shut=()=>ev(()=>{const x=document.querySelector('.dcb-pvx [data-keep]');x&&x.click()}),text=()=>ev(()=>__t.design.message.text),pic=n=>OUT&&p.screenshot({path:`${OUT}/${W}-${n}.png`});
const go=async n=>{await ev(n=>window.__nxGo(n),n);await w(1500)},blur=async()=>{await ev(()=>document.activeElement&&document.activeElement.blur());await w(900)};
const type=async(sel,t)=>{await p.click(sel);await p.fill(sel,'');await p.type(sel,t,{delay:25});await w(1200)};
await w(4000);ok('starts with 3 free changes',await free()===3,await free());
// the main box
await go(4);await p.click('#nxText');for(const c of 'Happy Birthday Emma'){await p.keyboard.type(c);await w(60);if(c===' ')await w(700)}await w(1200);
ok('one message, typed with pauses, is one change',await free()===2&&await text()==='Happy Birthday Emma',[await free(),await text()]);
await p.keyboard.press('Backspace');await w(600);await p.keyboard.type('y');await w(800);ok('fixing a letter is not another',await free()===2,await free());
await p.fill('#nxText','');await w(700);await p.keyboard.type('Congrats Grad');await w(1200);ok('wiping it for new words is another',await free()===1&&await text()==='Congrats Grad',[await free(),await text()]);
await p.fill('#nxText','Best Wishes');await w(1200);ok('and another',await free()===0&&await text()==='Best Wishes',[await free(),await text()]);
await p.fill('#nxText','Merry Christmas');await w(1200);ok('then the sign-up card, words unchanged',await card()&&await text()==='Best Wishes'&&await p.inputValue('#nxText')==='Best Wishes',[await card(),await text()]);await pic('card');await shut();await blur();
await p.click('#nxText');await p.keyboard.type('X');await w(1200);ok('a new visit asks too',await card()&&await text()==='Best Wishes',await text());await shut();await blur();
// Size and More
await free(3);await go(4);await ev(()=>[...document.querySelectorAll('#nxPanel [data-a]')].find(x=>x.dataset.a==='deep:write:piped message').click());await w(2000);const S='#p-write input[aria-label="Piped Message"]';await pic('size-and-more');
await type(S,'First One Here');ok('Size and More: one message is one change',await free()===2&&await text()==='First One Here',[await free(),await text()]);
await p.fill(S,'Second Words');await w(1000);ok('Size and More: new words are another',await free()===1,await free());await p.press(S,'Enter');await w(1200);ok('Enter adds nothing',await free()===1&&await text()==='Second Words',[await free(),await text()]);
await type(S,'Third Words Now');ok('a new visit is another',await free()===0,await free());await p.fill(S,'Fourth Go At It');await w(2500);ok('Size and More: then the card, words unchanged',await card()&&await text()==='Third Words Now',[await card(),await text()]);await shut();await blur();
await p.fill(S,'Quick');await p.press(S,'Enter');await w(1200);ok('fast typing and Enter asks too',await card()&&await text()==='Third Words Now',[await card(),await text()]);await shut();await blur();
// width
await free(3);await go(0);await w(2500);const dot=()=>ev(()=>{const c=document.querySelector('#nxLines [data-hd="1"]');if(!c)return null;const r=c.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]}),dia=()=>ev(()=>__t.design.tiers[__t.sel].d);
const pull=async dx=>{const a=await dot();if(!a)return false;await p.mouse.move(...a);await p.mouse.down();for(let i=1;i<=6;i++){await p.mouse.move(a[0]+dx*i/6,a[1]);await w(40)}await p.mouse.up();await w(2500);return true};
let d0=await dia();const had=await pull(-40);ok('dragging the width works and is one change',had&&await dia()!==d0&&await free()===2,[had,d0,await dia(),await free()]);await pic('width');
await free(0);d0=await dia();await pull(-30);ok('with none left it asks and the tier stays',await card()&&await dia()===d0,[await card(),d0,await dia()]);await shut();
// a decoration dragged from its picture
await free(3);await go(3);await w(1500);const n=()=>ev(()=>__t.design.tiers.reduce((a,t)=>a+(t.decor||[]).length,0));
const spot=()=>ev(()=>{const b=[...document.querySelectorAll('#nx [data-dec]')].find(x=>{const r=x.getBoundingClientRect();return r.width&&r.top>0&&r.bottom<innerHeight}),r=b.getBoundingClientRect(),v=new __t.T.Box3().setFromObject(__t.cake),c=v.getCenter(new __t.T.Vector3()).project(__t.cam),q=document.querySelector('#view canvas').getBoundingClientRect();return{k:b.dataset.dec,a:[r.left+r.width/2,r.top+r.height/2],b:[q.left+(c.x+1)/2*q.width,q.top+(1-c.y)/2*q.height]}});
const drag=async()=>{const s=await spot();await p.mouse.move(...s.a);await p.mouse.down();for(let i=1;i<=10;i++){await p.mouse.move(s.a[0]+(s.b[0]-s.a[0])*i/10,s.a[1]+(s.b[1]-s.a[1])*i/10);await w(40)}await p.mouse.up();await w(4000);return s};
let n0=await n(),s=await drag();ok('dragging a decoration on works and is one change',await n()===n0+1&&await free()===2,[s,n0,await n(),await free(),await card()]);await pic('decoration');
await free(0);n0=await n();await ev(()=>window.__nxGo(3));await w(1500);await drag();ok('with none left it asks and nothing is added',await card()&&await n()===n0,[await card(),n0,await n()]);await shut();
// a piece already on the cake, moved by hand
await free(3);const mv=async()=>{const i=await ev(()=>{const i=__t.ITEMS.findIndex(x=>x.kind==='deco');window.__nx.selectItem(__t.ITEMS[i]);return i});await w(1500);const at=await ev(i=>{const c=__t.items(i),v=c.c||c,q=window.__nx.screenOf(v.x,v.y,v.z);return q},i);await p.mouse.move(...at);await p.mouse.down();for(let k=1;k<=6;k++){await p.mouse.move(at[0]+k*5,at[1]+k*3);await w(50)}await p.mouse.up();await w(2000)},adj=()=>ev(()=>JSON.stringify(__t.design.tiers.map(t=>t.adj||0)));
let a0=await adj();await mv();ok('moving a piece on the cake is one change',await adj()!==a0&&await free()===2,[a0,await adj(),await free()]);
await free(0);a0=await adj();await mv();ok('with none left it asks and the piece stays',await card()&&await adj()===a0,[await card()]);await shut();
console.log(W,bad?bad+' BAD':'ALL OK','errors',JSON.stringify(p.errs));await b.close();process.exit(bad?1:0)})().catch(e=>{console.log('FAIL',e.stack);process.exit(1)});
