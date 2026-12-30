/* Nocturne Bakehouse: an artist website design (Template 5), Pro only, released Dec 26.
   It takes the whole page over, so no other design's styles come through. Every class and id starts with nb-.
   Layouts: Velvet Split (flagship, ?nv=split), Spotlight Carousel (?nv=spotlight) and Evening Ledger (?nv=ledger). */
window.DCBNocturne=async D=>{
 let gal=(D.stock?[]:D.gallery||[]).slice(0,24);if(D.stock){D.hero='';D.aboutImg=''}const paths=[D.logo,D.hero,D.aboutImg,...gal.map(g=>g.thumb||g.path)].filter(Boolean),urls={};
 if(paths.length){try{const r=await fetch(D.sb+'/storage/v1/object/sign/shop-files',{method:'POST',headers:D.headers,body:JSON.stringify({expiresIn:86400,paths})});(r.ok?await r.json():[]).forEach(x=>{if(x.signedURL&&x.path)urls[x.path]=D.sb+'/storage/v1'+x.signedURL})}catch(e){}}
 gal=gal.map(g=>({title:g.title,url:urls[g.thumb||g.path],tag:g.cat||g.event||''})).filter(g=>g.url);
 window.DCB_NOCTURNE=Object.assign({},D,{gallery:gal,hero:urls[D.hero]||'',aboutImg:urls[D.aboutImg]||'',logo:urls[D.logo]||''});
 document.querySelectorAll('style,link[rel=stylesheet]').forEach(x=>x.remove());
 document.documentElement.removeAttribute('class');document.documentElement.removeAttribute('style');
 document.head.insertAdjacentHTML('beforeend','<meta name="color-scheme" content="only light"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@600;700&family=Manrope:wght@400;500;700&display=swap">');
 const add=(tag,a)=>new Promise(ok=>{const e=Object.assign(document.createElement(tag),a);e.onload=ok;e.onerror=ok;document.head.append(e)});
 await add('link',{rel:'stylesheet',href:'/assets/nocturne/look.css?v=9'});
 document.body.removeAttribute('style');document.body.className='nb-body';document.body.innerHTML='';scrollTo(0,0);
 await add('link',{rel:'stylesheet',href:'/assets/nocturne/cal.css?v=2'});
 await add('script',{src:'/assets/dcb-daycal.js?v=2'});
 await add('script',{src:'/assets/nocturne/look.js?v=15'});
 await add('script',{src:'/assets/dcb-notes.js?v=3'});window.DCBNotes&&window.DCBNotes(D,'nb',{start:['.nb-hero-words','beforeend'],area:['#nb-request .nb-sheet','beforeend'],delivery:['#nb-request .nb-sheet','beforeend'],flavors:['#nb-menu .nb-lead','afterend','#nb-request .nb-sheet','beforeend'],reply:['.nb-foot-name']},'.nb-frame, figure.nb-photo');
 await add('link',{rel:'stylesheet',href:'/assets/nocturne/box.css?v=3'});
 await add('script',{src:'/assets/nocturne/box.js?v=2'});
};
