/* Botanical Garden: an artist website design (Template 4), Pro only, released Dec 26.
   It takes the whole page over, so none of the other designs' styles or buttons come through. Every class starts with bg-.
   Editions: The Conservatory (flagship, ?wv=conservatory), The Tasting Room (?wv=tasting) and The Glasshouse Pages (?wv=pages). */
window.DCBBotanical=async D=>{
 let gal=(D.stock?[]:D.gallery||[]).slice(0,24);if(D.stock){D.hero='';D.aboutImg=''}const paths=[D.logo,D.hero,D.aboutImg,...gal.map(g=>g.thumb||g.path)].filter(Boolean),urls={};
 if(paths.length){try{const r=await fetch(D.sb+'/storage/v1/object/sign/shop-files',{method:'POST',headers:D.headers,body:JSON.stringify({expiresIn:86400,paths})});(r.ok?await r.json():[]).forEach(x=>{if(x.signedURL&&x.path)urls[x.path]=D.sb+'/storage/v1'+x.signedURL})}catch(e){}}
 D.logo=urls[D.logo]||'';
 gal=gal.map(g=>({title:g.title,url:urls[g.thumb||g.path],tag:g.cat||g.event||'',blur:!!g.blur})).filter(g=>g.url);
 window.DCB_BOTANICAL=Object.assign({},D,{tagline:D.tagline||'Cakes From '+D.name,gallery:gal,hero:urls[D.hero]||'',aboutImg:urls[D.aboutImg]||''});
 document.querySelectorAll('style,link[rel=stylesheet]').forEach(x=>x.remove());
 document.documentElement.removeAttribute('class');document.documentElement.removeAttribute('style');
 document.head.insertAdjacentHTML('beforeend','<meta name="color-scheme" content="only light"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Marcellus&family=Karla:wght@400;500;700&display=swap">');
 const add=(tag,a)=>new Promise(ok=>{const e=Object.assign(document.createElement(tag),a);e.onload=ok;e.onerror=ok;document.head.append(e)});
 await add('link',{rel:'stylesheet',href:'/assets/botanical/look.css?v=21'});
 document.body.removeAttribute('style');document.body.className='bg-body';document.body.innerHTML='';scrollTo(0,0);
 await add('link',{rel:'stylesheet',href:'/assets/botanical/cal.css?v=2'});
 await add('script',{src:'/assets/dcb-daycal.js?v=2'});
 await add('script',{src:'/assets/botanical/look.js?v=19'});
 await add('script',{src:'/assets/dcb-notes.js?v=3'});window.DCBNotes&&window.DCBNotes(D,'bg',{start:['.bg-hero-words, .bg-rail-story','beforeend'],area:['.bg-foot-name'],delivery:['.bg-foot-name'],flavors:['#bg-flavors h2, .bg-flavors h2','afterend','.bg-foot-name','afterend'],reply:['.bg-foot-name']},'.bg-pic');
 await add('link',{rel:'stylesheet',href:'/assets/botanical/box.css?v=3'});
 await add('script',{src:'/assets/botanical/box.js?v=3'});
};
