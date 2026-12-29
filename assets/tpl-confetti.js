/* Confetti Pop artist website design, open to all bakers since Dec 26. site.html loads it when a baker picks it.
   It takes the whole page over, so none of the website's or Atelier's styles or buttons come through. */
window.DCBConfetti=async D=>{
 const every=D.stock?[]:D.gallery||[];let gal=every.slice(0,8);if(D.stock){D.hero='';D.aboutImg=''}const paths=[D.logo,D.hero,D.aboutImg,...every.map(g=>g.thumb||g.path)].filter(Boolean),urls={};
 if(paths.length){try{const r=await fetch(D.sb+'/storage/v1/object/sign/shop-files',{method:'POST',headers:D.headers,body:JSON.stringify({expiresIn:86400,paths})});(r.ok?await r.json():[]).forEach(x=>{if(x.signedURL&&x.path)urls[x.path]=D.sb+'/storage/v1'+x.signedURL})}catch(e){}}
 D.logo=urls[D.logo]||'';
 const html=await (await fetch('/assets/confetti/look.html?v=6')).text();
 const shape=g=>({title:g.title,blur:!!g.blur,url:urls[g.thumb||g.path],cats:[g.cat||g.event].filter(Boolean),line:g.cat||g.event||''});
 const allGal=every.map(shape).filter(g=>g.url);gal=gal.map(shape).filter(g=>g.url);
 /* Empty picture slots get our Eleven photos (owner, Dec 26), always marked as samples, never passed off as this baker's cakes. */
 const S=(f,title,line,cats)=>({url:'/assets/confetti/stock/'+f+'.webp',title,line,cats,sample:true}),hero=urls[D.hero]||'';
 const sampleGal=!gal.length&&!D.noGallery;
 let show=(hero?[{url:hero}]:[]).concat(gal).slice(0,4);
 if(!show.length)show=[S('drip','Confetti Drip Birthday','2-Tier Party Cake',['Birthdays']),S('milestone','Color-Block Milestone','3-Tier Party Showstopper',['Milestones']),S('cherry','Cherry Ribbon Vintage','1-Tier Sweetheart Classic',['Celebrations']),S('citrus','Citrus Swirl Bash','1-Tier Bold Color',['Birthdays'])];
 if(sampleGal)gal=[S('balloons','Rainbow Sprinkle Bash','Birthdays · 2-Tier',['Birthdays','Tiered']),S('milestone','Color-Block 3-Tier','Tiered · Milestone',['Tiered']),S('cupcakes','Swirled Party Cupcakes','Cupcakes & Treats',['Cupcakes & Treats']),S('citrus','Citrus Sunshine 1-Tier','Birthdays',['Birthdays']),S('pops','Confetti Cake Pops','Cupcakes & Treats',['Cupcakes & Treats']),S('berry','Berry Ribbon Double-Tier','Birthdays · Tiered',['Birthdays','Tiered'])];
 window.DCB_CONFETTI=Object.assign({},D,{showcase:show,gallery:gal,allGallery:sampleGal?null:allGal,sampleGal,aboutImg:urls[D.aboutImg]||''});
 document.querySelectorAll('style,link[rel=stylesheet]').forEach(x=>x.remove());
 document.documentElement.removeAttribute('class');document.documentElement.removeAttribute('style');
 document.head.insertAdjacentHTML('beforeend','<meta name="color-scheme" content="only light"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,600;12..96,700;12..96,800&family=Outfit:wght@400;500;600;700&display=swap">');
 const add=(tag,a)=>new Promise(ok=>{const e=Object.assign(document.createElement(tag),a);e.onload=ok;e.onerror=ok;document.head.append(e)});
 await add('link',{rel:'stylesheet',href:'/assets/confetti/look.css?v=20'});
 document.body.removeAttribute('style');document.body.className='cp-body';document.body.innerHTML=html;scrollTo(0,0);
 await add('link',{rel:'stylesheet',href:'/assets/confetti/cal.css?v=2'});
 await add('script',{src:'/assets/dcb-daycal.js?v=2'});
 await add('script',{src:'/assets/confetti/look.js?v=12'});
 await add('script',{src:'/assets/dcb-notes.js?v=3'});window.DCBNotes&&window.DCBNotes(D,'cp',{start:['#cp-lead'],area:['#cp-dsub'],delivery:['#cp-dsub'],flavors:['#cp-groups','beforebegin'],reply:['.cp-foot-where','afterend','footer','beforeend']},'.cp-showcase-card,figure');
 await add('link',{rel:'stylesheet',href:'/assets/confetti/box.css?v=4'});
 await add('script',{src:'/assets/confetti/box.js?v=3'});
};
