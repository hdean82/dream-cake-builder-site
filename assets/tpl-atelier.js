/* Atelier look: a second artist website design, PREVIEW ONLY. site.html loads this for the Test Client with ?look=atelier and nowhere else.
   It takes the whole page over, so none of the website's usual styles or buttons come through. */
window.DCBAtelier=async D=>{
 const gal=(D.gallery||[]).slice(0,6),paths=[D.hero,...gal.map(g=>g.thumb||g.path)].filter(Boolean),urls={};
 if(paths.length){try{const r=await fetch(D.sb+'/storage/v1/object/sign/shop-files',{method:'POST',headers:D.headers,body:JSON.stringify({expiresIn:86400,paths})});(r.ok?await r.json():[]).forEach(x=>{if(x.signedURL&&x.path)urls[x.path]=D.sb+'/storage/v1'+x.signedURL})}catch(e){}}
 const html=await (await fetch('/assets/atelier/look.html?v=2')).text();
 window.DCB_ATELIER=Object.assign({},D,{hero:urls[D.hero]||'',gallery:gal.map(g=>({title:g.title,url:urls[g.thumb||g.path]}))});
 document.querySelectorAll('style,link[rel=stylesheet]').forEach(x=>x.remove());
 document.documentElement.removeAttribute('class');document.documentElement.removeAttribute('style');
 document.head.insertAdjacentHTML('beforeend','<meta name="color-scheme" content="only light"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,400..700;1,9..40,400..700&family=Fraunces:ital,opsz,wght@0,9..144,400..600;1,9..144,400..600&family=JetBrains+Mono:wght@400;500;600&display=swap">');
 const add=(tag,a)=>new Promise(ok=>{const e=Object.assign(document.createElement(tag),a);e.onload=ok;e.onerror=ok;document.head.append(e)});
 await add('link',{rel:'stylesheet',href:'/assets/atelier/look.css?v=2'});
 document.body.removeAttribute('style');document.body.className='sa-body';document.body.innerHTML=html;scrollTo(0,0);
 await add('script',{src:'/assets/atelier/look.js?v=2'});
};
