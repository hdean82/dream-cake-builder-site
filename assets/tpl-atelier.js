/* Atelier look (Split Atelier, approved Dec 26). site.html loads it for bakers who pick it; ?look= and &stock=1 previews are the Test Client only.
   It takes the whole page over, so none of the website's usual styles or buttons come through. */
window.DCBAtelier=async D=>{
 let gal=(D.stock?[]:D.gallery||[]).slice(0,96);if(D.stock)D.hero='';const paths=[D.logo,D.hero,D.aboutImg,...gal.map(g=>g.thumb||g.path)].filter(Boolean),urls={};
 if(paths.length){try{const r=await fetch(D.sb+'/storage/v1/object/sign/shop-files',{method:'POST',headers:D.headers,body:JSON.stringify({expiresIn:86400,paths})});(r.ok?await r.json():[]).forEach(x=>{if(x.signedURL&&x.path)urls[x.path]=D.sb+'/storage/v1'+x.signedURL})}catch(e){}}
 D.logo=urls[D.logo]||'';D.aboutImg=D.stock?'':urls[D.aboutImg]||'';
 const html=await (await fetch('/assets/atelier/look.html?v=7')).text();
 gal=gal.map(g=>({title:g.title,cat:g.cat||g.event||'',url:urls[g.thumb||g.path]})).filter(g=>g.url);
 /* Empty picture slots get our Eleven photos (owner, Dec 26). They are always marked as samples, never passed off as this baker's cakes. */
 const S='/assets/atelier/stock/',hero=urls[D.hero]||'',sampleHero=!hero&&!D.noStock,sampleGal=!gal.length&&!D.noGallery;
 if(sampleGal)gal=['Weddings','Garden Parties','Dinner Parties','Celebrations','Weddings','Anniversaries'].map((c,i)=>({url:S+'cake-0'+(i+1)+'.webp',cat:c}));
 window.DCB_ATELIER=Object.assign({},D,{hero:hero||(D.noStock?'':S+'hero-cake.webp'),sampleHero,sampleGal,gallery:gal});
 document.querySelectorAll('style,link[rel=stylesheet]').forEach(x=>x.remove());
 document.documentElement.removeAttribute('class');document.documentElement.removeAttribute('style');
 document.head.insertAdjacentHTML('beforeend','<meta name="color-scheme" content="only light"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,400..700;1,9..40,400..700&family=Fraunces:ital,opsz,wght@0,9..144,400..600;1,9..144,400..600&family=JetBrains+Mono:wght@400;500;600&display=swap">');
 const add=(tag,a)=>new Promise(ok=>{const e=Object.assign(document.createElement(tag),a);e.onload=ok;e.onerror=ok;document.head.append(e)});
 await add('link',{rel:'stylesheet',href:'/assets/atelier/look.css?v=18'});
 document.body.removeAttribute('style');document.body.className='sa-body sa-loading';document.body.innerHTML=html;scrollTo(0,0);
 await add('link',{rel:'stylesheet',href:'/assets/atelier/cal.css?v=2'});
 await add('script',{src:'/assets/dcb-daycal.js?v=2'});
 await add('script',{src:'/assets/atelier/look.js?v=16'});
 document.body.classList.remove('sa-loading');
 await add('script',{src:'/assets/dcb-notes.js?v=3'});window.DCBNotes&&window.DCBNotes(D,'sa',{start:['.sa-hero-lead'],area:['#sa-estimate-ledger','beforeend'],delivery:['#sa-estimate-ledger','beforeend'],flavors:['#sa-flavors-heading','afterend','#sa-estimate-ledger','beforeend'],reply:['.sa-foot-where','afterend','#sa-site-footer .sa-container','beforeend']},'.sa-hero-showcase');
 await add('link',{rel:'stylesheet',href:'/assets/atelier/box.css?v=3'});
 await add('script',{src:'/assets/atelier/box.js?v=3'});
};
