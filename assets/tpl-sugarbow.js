/* Sugarbow Bakery: an artist website design (Template 6), Pro only. It takes the whole page over, so no other design's
   styles or buttons come through. Every class and id starts with sb-.
   Layouts: Boutique Home (?sv=home), Menu Card (?sv=menu) and Patisserie Pages (?sv=pages&view=cakes). */
window.DCBSugarbow=async D=>{
 /* Design preview only (Test Client with &stock=1): the made-up sample bakery. A real baker's page never reaches this. */
 if(D.stock){
  Object.assign(D,{name:'Sugarbow Bakery',baker:'Margot Ellis',tagline:'Little Bows, Big Celebrations',
   intro:'Sugarbow makes pretty, buttery cakes for birthdays, showers and weddings, finished with ribbon, fruit and fresh flowers.',
   about:'I’m Margot. I tied my first cake ribbon at my sister’s tenth birthday, and I have been hooked ever since.\n\nEvery Sugarbow cake is baked to order in small batches, then dressed by hand.',
   ann:'Now Taking Spring Celebration Requests',area:'Ribbon Row Kitchen',place:'Ribbon Row Kitchen',hours:'Pickup Thursday to Saturday, 10:00 AM to 4:00 PM',
   flav:[{t:'Cake',items:['Vanilla Bean','Strawberry','Dark Chocolate','Lemon','Funfetti']},{t:'Filling',items:['Raspberry Jam','Lemon Curd','Vanilla Cream','Salted Caramel','Chocolate Ganache']}],
   reviews:[{name:'Dana R.',cake:'First Birthday',body:'The bow was so pretty nobody wanted to cut it. Then we did, and there were no leftovers.'},
    {name:'Keisha and Tom',cake:'Small Wedding',body:'Margot listened to every detail. It matched our flowers and tasted even better.'},
    {name:'Alana P.',cake:'Baby Shower',body:'Easy to request, ready right on time, and the raspberry filling was a hit.'}],
   faq:[['How Far Ahead Should I Ask?','At least 7 days. Weekends in wedding season fill sooner.'],
    ['Do You Deliver?','Yes, nearby. Delivery is quoted separately.'],
    ['What About Allergies?','Write every allergy on your request, including for your guests, so it can be talked through before you book.'],
    ['When Is My Date Held?','Once you accept the quote and pay any deposit.']].map(f=>({q:f[0],a:f[1]})),
   logo:'',phone:'',email:'',social:[],policies:'',hero:'',aboutImg:'',gallery:[],noGallery:false,full:[],minDays:0,brand:true,accepting:true,delivery:true,persona:true});
  D.closed=[];for(let i=0;i<180;i++){const d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()+i);if(d.getDay()<4)D.closed.push(d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'))}
 }
 let gal=(D.gallery||[]).slice(0,24);const paths=[D.logo,D.hero,D.aboutImg,...gal.map(g=>g.thumb||g.path)].filter(Boolean),urls={};
 if(paths.length){try{const r=await fetch(D.sb+'/storage/v1/object/sign/shop-files',{method:'POST',headers:D.headers,body:JSON.stringify({expiresIn:86400,paths})});(r.ok?await r.json():[]).forEach(x=>{if(x.signedURL&&x.path)urls[x.path]=D.sb+'/storage/v1'+x.signedURL})}catch(e){}}
 gal=gal.map(g=>({title:g.title,url:urls[g.thumb||g.path],tag:g.cat||g.event||''})).filter(g=>g.url);
 window.DCB_SUGARBOW=Object.assign({},D,{tagline:D.tagline||'Cakes From '+D.name,logo:urls[D.logo]||'',gallery:gal,hero:urls[D.hero]||'',aboutImg:urls[D.aboutImg]||''});
 document.querySelectorAll('style,link[rel=stylesheet]').forEach(x=>x.remove());
 document.documentElement.removeAttribute('class');document.documentElement.removeAttribute('style');
 document.head.insertAdjacentHTML('beforeend','<meta name="color-scheme" content="only light"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700&family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,700&display=swap">');
 const add=(tag,a)=>new Promise(ok=>{const e=Object.assign(document.createElement(tag),a);e.onload=ok;e.onerror=ok;document.head.append(e)});
 await add('link',{rel:'stylesheet',href:'/assets/sugarbow/look.css?v=11'});
 document.body.removeAttribute('style');document.body.className='sb-body';document.body.innerHTML='';scrollTo(0,0);
 await add('script',{src:'/assets/sugarbow/look.js?v=14'});
};
