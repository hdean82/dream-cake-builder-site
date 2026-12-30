/* Blush & Buttercream: an artist website design (Template 7), Pro only.
   It takes the whole page over, so no other design's styles come through. Every class and id starts with bb-.
   Layouts: Showcase (default, ?bv=showcase), Gallery First (?bv=gallery) and Separate Pages (?bv=pages). */
window.DCBBlushButtercream=async D=>{
 let gal=(D.stock?[]:D.gallery||[]).slice(0,24);if(D.stock){D.hero='';D.aboutImg=''}const paths=[D.logo,D.hero,D.aboutImg,...gal.map(g=>g.thumb||g.path)].filter(Boolean),urls={};
 if(paths.length){try{const r=await fetch(D.sb+'/storage/v1/object/sign/shop-files',{method:'POST',headers:D.headers,body:JSON.stringify({expiresIn:86400,paths})});(r.ok?await r.json():[]).forEach(x=>{if(x.signedURL&&x.path)urls[x.path]=D.sb+'/storage/v1'+x.signedURL})}catch(e){}}
 gal=gal.map(g=>({title:g.title,url:urls[g.thumb||g.path],tag:g.cat||g.event||'',blur:!!g.blur})).filter(g=>g.url);
 window.DCB_BLUSHBUTTERCREAM=Object.assign({},D,{gallery:gal,hero:urls[D.hero]||'',aboutImg:urls[D.aboutImg]||'',logo:urls[D.logo]||''});
 document.querySelectorAll('style,link[rel=stylesheet]').forEach(x=>x.remove());
 document.documentElement.removeAttribute('class');document.documentElement.removeAttribute('style');
 document.head.insertAdjacentHTML('beforeend','<meta name="color-scheme" content="only light"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@500;600&family=Dancing+Script:wght@600;700&family=Figtree:wght@400;500;600;700&display=swap">');
 const add=(tag,a)=>new Promise(ok=>{const e=Object.assign(document.createElement(tag),a);e.onload=ok;e.onerror=ok;document.head.append(e)});
 await add('link',{rel:'stylesheet',href:'/assets/blushbuttercream/look.css?v=10'});
 document.body.removeAttribute('style');document.body.className='bb-body';document.body.innerHTML='';scrollTo(0,0);
 await add('script',{src:'/assets/blushbuttercream/look.js?v=12'});
};
