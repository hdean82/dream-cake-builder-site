// Pass 8A: the order form's allergy choices, on the practice bakery's real form. Reads only, sends nothing. OUT
const L=require('../pass6g/lib.cjs'),O=(process.argv[2]||'/tmp/pass8a')+'/';
(async()=>{const U=await L.start(),b=await L.launch();for(const w of[375,1280]){const p=await L.page(b,w,800);await p.goto(U+'request.html?shop=dcb-test-client');await p.waitForSelector('#rf',{timeout:25000});await p.waitForTimeout(1200);
 // the choices sit on the Your Cake step; show just that box
 await p.evaluate(()=>{for(let e=document.querySelector('.algbox');e&&e.id!=='rf';e=e.parentElement){e.hidden=false;e.style.setProperty('display','block','important')}});
 const t=await p.evaluate(()=>[...document.querySelectorAll('.algbox .qmulti label')].map(e=>e.textContent.trim()));console.log(w,t.includes('Soy-Free')&&!t.includes('Soy')?'ok  ':'BAD ',t.join(', '),'errs',p.errs);
 await p.locator('.algbox').first().scrollIntoViewIfNeeded({timeout:3000}).catch(()=>{});await p.screenshot({path:O+'form-'+w+'.png'});
 await p.goto(U+'site.html?shop=dcb-test-client');await p.waitForTimeout(2500);console.log(w,'about double period:',await p.evaluate(()=>/Co\.\./.test(document.body.textContent)),(await p.evaluate(()=>(document.body.textContent.match(/baker behind.{0,30}/)||[''])[0])))}
await b.close();L.stop()})();
