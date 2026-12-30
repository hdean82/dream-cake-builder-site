/* Warm Pantry: an artist website design (Template 3), a Pro design since Dec 26 (Your Website > Website Design).
   It takes the whole page over, so none of the other designs' styles or buttons come through. Every class starts with wp-. */
window.DCBPantry=async D=>{
 let gal=(D.stock?[]:D.gallery||[]).slice(0,96);if(D.stock){D.hero='';D.aboutImg=''}const paths=[D.logo,D.hero,D.aboutImg,...gal.map(g=>g.thumb||g.path)].filter(Boolean),urls={};
 if(paths.length){try{const r=await fetch(D.sb+'/storage/v1/object/sign/shop-files',{method:'POST',headers:D.headers,body:JSON.stringify({expiresIn:86400,paths})});(r.ok?await r.json():[]).forEach(x=>{if(x.signedURL&&x.path)urls[x.path]=D.sb+'/storage/v1'+x.signedURL})}catch(e){}}
 D.logo=urls[D.logo]||'';
 gal=gal.map(g=>({title:g.title,url:urls[g.thumb||g.path],line:g.cat||g.event||''})).filter(g=>g.url);
 window.DCB_PANTRY=Object.assign({},D,{tagline:D.tagline||'Cakes From '+D.name,gallery:gal,hero:urls[D.hero]||'',aboutImg:urls[D.aboutImg]||''});
 document.querySelectorAll('style,link[rel=stylesheet]').forEach(x=>x.remove());
 document.documentElement.removeAttribute('class');document.documentElement.removeAttribute('style');
 document.head.insertAdjacentHTML('beforeend','<meta name="color-scheme" content="only light"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Newsreader:opsz,wght@6..72,400;6..72,500&family=Source+Sans+3:wght@400;600&display=swap">');
 const add=(tag,a)=>new Promise(ok=>{const e=Object.assign(document.createElement(tag),a);e.onload=ok;e.onerror=ok;document.head.append(e)});
 /* Card Deck (flagship) or Cake Steps, as the baker picked; Editorial Scroll is held. */window.WPLayout=null;
 {document.head.insertAdjacentHTML('beforeend','<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bitter:wght@400;600&family=Gloock&family=Young+Serif&display=swap">');await add('link',{rel:'stylesheet',href:'/assets/pantry/variants.css?v=14'})}
 document.body.removeAttribute('style');document.body.className='wp-body';document.body.innerHTML='';scrollTo(0,0);
 await add('script',{src:'/assets/pantry/variants.js?v=15'});
 await add('script',{src:'/assets/pantry/look.js?v=11'});
 await add('script',{src:'/assets/dcb-notes.js?v=3'});window.DCBNotes&&window.DCBNotes(D,'wp',{start:['h1, .edc-card[data-v="home"] .edc-body > :first-child:not(.ed-welcome), .edc-card[data-v="home"] .ed-welcome > :first-child'],area:['.wp-strip-facts','beforeend'],delivery:['.wp-strip-facts','beforeend'],flavors:['.edc-card[data-v="flight"] h2, #ed-flight h2, .eda-page > h2:first-child + p, .eda-page:has(fieldset) > h2','afterend','.wp-strip-facts','beforeend'],reply:['footer','beforeend']},'.ed-pic,figure');
 await add('link',{rel:'stylesheet',href:'/assets/pantry/box.css?v=4'});
 await add('script',{src:'/assets/pantry/box.js?v=3'});
};
