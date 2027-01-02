/* The one side menu (owner, Dec 29: the phone menu matches across the entire site).
   Phones: a menu that comes up from the bottom (owner, Jan 2, Focus Pass 3: easy to close with one hand) on every page of ours outside Orders; swipe it down, tap beside it, or tap Close at the bottom. Signed-in bakers get their Baker Workspace menu, visitors get the public links.
   Computers: the side menu on Community (script tag has data-active) and the signed-in list in the top bar (dcb-site.js calls DCBAppMenu.html()).
   Orders draws its own with nav() in shop.html and saves what it shows in localStorage dcb-nav, so this file shows the same list. Same icons and colors as NAV_IC there.
   Never on pages an artist's customers see. */
(function(){
 if(window.DCBAppMenu)return;
 var me=document.currentScript,active=(me&&me.getAttribute('data-active'))||'';
 var IC={vouchers:"M3 8h18v4H3zM5 12h14v8H5zM12 8v12M12 8c-2-5-7-3-4 0M12 8c2-5 7-3 4 0",counter:"M4 10h16l-1-5H5zM5 10v10h14V10M10 20v-5h4v5",today:"M4 11l8-7 8 7v9h-5v-6H9v6H4z",kitchen:"M7 14a4 4 0 111-7.9 4.5 4.5 0 018 0A4 4 0 1117 14v6H7zM7 17h10",delivery:"M3 7h11v9H3zM14 10h4l3 3v3h-7zM7 18a1.6 1.6 0 100-.1M17 18a1.6 1.6 0 100-.1","new-order":"M12 5v14M5 12h14",messages:"M4 5h16v11H9l-5 4z",orders:"M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6",calendar:"M4 6h16v14H4zM4 10h16M8 3v4M16 3v4",tastings:"M4 20h16v-6H4zM7 14v-4h10v4M12 10V6",customers:"M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c1-5 4-6 8-6s7 1 8 6",reqform:"M5 4h14v16H5zM8 9h8M8 13h8M8 17h4",website:"M3 5h18v14H3zM3 9h18",portfolio:"M3 5h18v14H3zM3 16l5-5 5 5 3-3 5 4",community:"M4 5h12v8H8l-4 3zM10 16h6l4 3V9h-2",reports:"M5 20V10M12 20V4M19 20v-7",money:"M3 7h18v11H3zM12 15a2.5 2.5 0 100-5 2.5 2.5 0 000 5",items:"M4 7h16M4 12h16M4 17h10",recipes:"M5 4h11l3 3v13H5zM8 10h8M8 14h8",preferences:"M4 7h10M18 7h2M4 17h2M10 17h10M14 5v4M8 15v4",branding:"M12 4a8 8 0 100 16c1.500 0 1.500-1.500 1-2.500-.6-1.500.5-2.500 2-2.500h2a3 3 0 003-3c0-4.500-3.500-8-8-8zM8 11v.1M12 8v.1M16 10.500v.1",home:"M4 11l8-7 8 7v9h-5v-6H9v6H4z",how:"M12 21a9 9 0 100-18 9 9 0 000 18M9.5 9.5a2.5 2.500 0 113.500 2.300c-.6.3-1 .9-1 1.700M12 17v.1",tag:"M3 12V4h8l10 10-8 8zM7.5 8.500v.1",calc:"M6 3h12v18H6zM9 7h6M9 12h.1M12 12h.1M15 12h.1M9 16h.1M12 16h.1M15 16h.1",help:"M4 5h16v11H11l-5 4v-4H4zM8 10.500h8",mail:"M3 5h18v14H3zM3 7l9 6 9-6",signin:"M10 4H5v16h5M14 17l5-5-5-5M19 12H9",piper:"M11 4l1.800 5.200L18 11l-5.200 1.800L11 18l-1.800-5.200L4 11l5.200-1.800zM18.500 15.500v5M16 18h5",star:"M12 3l2.700 5.600 6.100.9-4.400 4.300 1 6.100L12 17l-5.400 2.900 1-6.100-4.400-4.300 6.100-.9z"};
 // What Orders shows a new account; a baker's own saved list (their mode, plan and tools) wins.
 var G=[['pk',[['today','Today'],['kitchen','Kitchen'],['new-order','New Quote / Order'],['messages','Messages']]],
  ['lv',[['orders','Orders & Quotes'],['calendar','Calendar'],['customers','Customers'],['reqform','Order Form'],['website','Your Website']]],
  ['yl',[['money','Bakery Books'],['items','Menu & Flavors']]],['yl',[['preferences','Settings']]]];
 // The extras under More Tools until Orders has saved this baker's own list (Pass 8C: everyday pages on top)
 var T=[['tastings','Tastings'],['community','Community'],['recipes','Recipe Box']];
 var PUB=[['pk',[['home','Home','/'],['how','How It Works','/#how-it-works']]],
  ['lv',[['tag','Pricing','/pricing'],['calc','Calculator','/cake-pricing-calculator'],['website','Demo Website','/demo']]],
  ['mt',[['help','Help','/help'],['mail','Contact','/contact'],['piper','Ask Piper','#ask-piper']]],
  ['yl',[['signin','Sign In','/account'],['star','Start Free Trial','/free-trial']]]];
 function user(){try{var s=JSON.parse(localStorage.getItem('sb-gcorvodfcxhumesttwvj-auth-token'));return s&&s.access_token?s.user||{}:null}catch(e){return null}}
 function saved(){try{var s=JSON.parse(localStorage.getItem('dcb-nav')),u=user();return s&&u&&s.u===u.id&&Array.isArray(s.g)&&s.g.length?s:null}catch(e){return null}}
 var PRIV=[['/beta-admin','Beta Admin'],['/beta-board','See All Feedback'],['/queue','Work Queue'],['/social','Social Queue'],['/pricing','Pricing (Draft)'],['/studio?edit-themes','Edit Themes and Starter Cakes']];
 function team(){return document.documentElement.classList.contains('team')||/(?:^|; )dcb_team_ui=/.test(document.cookie)}
 // The Studio is held back: only our team and the Canva reviewer (a dreamcakebuilder.com email) keep the way in. Same rule as studioOk() in shop.html.
 function studioOk(){if(team())return true;try{var t=JSON.parse(localStorage.getItem('sb-gcorvodfcxhumesttwvj-auth-token')||'null');return /@dreamcakebuilder\.com$/i.test(t&&t.user&&t.user.email||'')}catch(e){return false}}
 function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;')}
 // a row is [key, words, link, icon]; without a link it opens that page in Orders
 var LINK={community:'/community',contracts:'/shop#preferences',schedules:'/shop#orders',planners:'/shop#customers',suppliers:'/shop#customers'};
 function rows(L,on){var here=location.pathname.replace(/\.html$/,'').replace(/\/$/,'')||'/';
  return L.map(function(r){var h=r[2]||LINK[r[0]]||'/shop#'+r[0],o=on?r[0]===on:h===here;
   return '<a class="navbtn'+(o?' on':'')+'" href="'+esc(h)+'"'+(o?' aria-current="page"':'')+'><i class="nvi"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+(IC[r[3]||r[0]]||IC.items)+'"/></svg></i>'+esc(r[1])+'</a>'}).join('')}
 function groups(L,on){return L.map(function(g){return '<div class="navg '+esc(g[0])+'">'+rows(g[1],on)+'</div>'}).join('')}
 function html(on){
  var here=location.pathname.replace(/\.html$/,'').replace(/\/$/,'')||'/',cur=function(h){return h===here?' aria-current="page"':''},s=saved(),t=(s?s.t||[]:T).filter(function(r){return r[0]!=='counter'}),tx; // the Storefront isn't open yet, and older saved lists still name it
  
  on=on||(here==='/community'?'community':'');tx=rows(t,on);
  return groups(s?s.g:G,on)
   +(t.length?'<div class="navg yl"><details class="navmore"'+(/aria-current/.test(tx)?' open':'')+'><summary class="navgroup">More Tools</summary>'+tx+'</details></div>':'')
   +(studioOk()?'<div class="navg navsoon"><a href="/studio">Open the Studio</a></div>':'')
   +(team()?'<div class="navg navprivg"><details class="navowner"><summary class="navgroup">Owner Tools</summary>'+PRIV.map(function(r){return '<a class="navbtn navpriv" href="'+r[0]+'"'+cur(r[0])+'>'+r[1]+'</a>'}).join('')+'</details></div>':'')
   +'<div class="navg navfoot"><a href="/shop#help">Help</a><a href="/account"'+cur('/account')+'>My Account</a><a href="/"'+cur('/')+'>Home</a><a href="/contact"'+cur('/contact')+'>Contact</a>'+(user()?'<a href="/account" class="dcb-out" data-signout>Sign Out</a>':'')+'</div>'}
 var css='.dcbm.dcbm.dcbm{--ink:#221d29;--muted:#625c6b;--line:#e9e5ee;--rose:#6d4bb5;--rose-ink:#5f3fa6;--rose-soft:#f2effa;--rd:"Source Sans 3",system-ui,sans-serif;background:#fff!important;font-family:var(--rd);-webkit-overflow-scrolling:touch}'+
 '.dcbm .pk{--c:#fbd3e0;--cd:#a23c62}.dcbm .lv{--c:#e2d6fa;--cd:#6345a6}.dcbm .mt{--c:#c8eedf;--cd:#1f6e55}.dcbm .yl{--c:#fce9ab;--cd:#7c5700}'+
 '.dcbm .navg{display:block}.dcbm .navg+.navg{margin-top:8px;padding-top:9px;background:linear-gradient(var(--line),var(--line)) 50% 0/calc(100% - 16px) 1px no-repeat}'+
 'html .dcbm.dcbm a.navbtn{display:flex!important;gap:10px;align-items:center;min-height:32px!important;padding:3.5px 8px!important;margin:0!important;border:0!important;border-radius:6px!important;font:400 15.5px/1.3 var(--rd)!important;color:var(--ink)!important;background:none!important;text-decoration:none}'+
 'html .dcbm.dcbm a.navbtn:hover{background:#faf8fc!important}html .dcbm.dcbm a.navbtn:is(.on,[aria-current]){background:var(--rose-soft)!important;color:var(--rose)!important;font-weight:600!important}'+
 '.dcbm .nvi{width:25px;height:25px;border-radius:6px;background:var(--c);color:var(--cd);display:grid;place-items:center;flex:none}html .dcbm.dcbm .nvi svg{width:17px;height:17px;color:var(--cd)!important;display:block}'+
 '.dcbm .navsoon{font-size:15px;line-height:1.3;color:var(--muted);padding:12px 8px 4px}html .dcbm.dcbm .navsoon a{display:inline!important;padding:0!important;min-height:0!important;background:none!important;color:var(--rose-ink)!important;font:600 15px/1.3 var(--rd)!important;text-decoration:none}'+
 '.dcbm .navowner summary{cursor:pointer;padding:8px}'+
 '.dcbm .navgroup{color:var(--muted);font:600 15px var(--rd);padding:2px 8px}'+
 '.dcbm .navfoot{display:flex;flex-wrap:wrap;gap:4px 14px;padding:12px 8px 0}html .dcbm.dcbm :is(.navfoot a,a.dcb-fbk){display:inline-block!important;width:auto;min-height:0!important;margin:0!important;padding:3px 0!important;border:0!important;background:none!important;font:400 15px var(--rd)!important;color:var(--muted)!important;text-decoration:none}html .dcbm.dcbm a.dcb-fbk{margin:8px 14px 0 8px!important}html .dcbm.dcbm :is(.navfoot a:is(:hover,[aria-current]),a.dcb-fbk:hover){color:var(--rose-ink)!important}'+
 // searching: a group with nothing left takes its line with it
 '.dcbm:has([data-mhide]) .navsoon,.dcbm .navg:not(.navsoon):not(:has(a:not([data-mhide]))){display:none}html .dcbm.dcbm.dcbm.dcbm [data-mhide]{display:none!important}'+
 'html .dcbm.dcbm .dcb-msearch{gap:9px;margin:0 0 10px;padding:0 10px;border:1px solid var(--line);border-radius:6px;color:var(--muted);box-shadow:none}html .dcbm.dcbm .dcb-msearch svg{width:17px;height:17px;color:var(--muted)!important}html .dcbm.dcbm .dcb-msearch input{outline:0!important;padding:6px 0!important;min-height:36px;font:400 16px var(--rd)!important;color:var(--ink)}html .dcbm.dcbm .dcb-msearch:focus-within{border-color:var(--rose)}'+
 // the side menu
 '.dcbnav{position:fixed;left:0;bottom:0;width:216px;box-sizing:border-box;overflow:auto;padding:14px 12px 24px;border-right:1px solid #e9e5ee;z-index:35}'+
 '@media(min-width:901px){body.dcbnav-on>:not(.site-head):not(.dcbnav):not(.modal):not(.toast):not(script):not(style){margin-left:216px}}'+
 '.dcbnav-btn{display:none;align-items:center;gap:6px;border:1px solid #d5cee0;background:#fff;border-radius:6px;padding:6px 10px;font:600 16px "Source Sans 3",system-ui,sans-serif;color:#221d29;cursor:pointer}.dcbnav-btn svg{width:18px;height:18px}@media(max-width:480px){.dcbnav-btn .mt{display:none}}'+
 '@media(max-width:900px){html .dcbm.dcbm a.navbtn{min-height:46px!important;font-size:17px!important}.dcbm :is(.navmore,.navowner)>summary{min-height:46px!important}.dcbm .navfoot{gap:0 18px!important}.dcbm .nvi{width:29px;height:29px}.dcbm .navsoon,html .dcbm.dcbm .navsoon a{font-size:16px!important}html .dcbm.dcbm :is(.navfoot a,a.dcb-fbk){font-size:17px!important;min-height:44px!important;padding:10px 0!important}'+
 '.dcbnav{display:none}.dcbnav-btn{display:inline-flex;order:9;margin:0 0 0 8px}body.dcbnav-on .site-head details.menu{display:none}'+
 'html details.menu .menu-panel.dcbm.dcb-mx{padding:18px 14px calc(30px + env(safe-area-inset-bottom))!important;border:0!important}}'+
 '.dcbm .navmore>summary,.dcbm .navowner>summary{cursor:pointer;list-style:none;display:flex;align-items:center;min-height:40px;padding:2px 8px}.dcbm summary::-webkit-details-marker{display:none}.dcbm summary::after{content:"\\25BE";margin-left:auto}.dcbm details[open]>summary::after{content:"\\25B4"}'+
 // the phone slide-in menu
 '.dcbdr,.dcbdr-dim{display:none}@media(max-width:900px){'+
 '.dcbdr{display:block;position:fixed;left:0;right:0;bottom:0;width:min(600px,100vw);margin:0 auto;max-height:min(88vh,780px);max-height:min(88svh,780px);box-sizing:border-box;overflow:hidden auto;overscroll-behavior:contain;padding:0 14px;border-radius:24px 24px 0 0;transform:translateY(105%);visibility:hidden;transition:transform .26s cubic-bezier(.2,0,0,1),visibility 0s .26s;z-index:2147483001}'+
 'html.dcbdr-on .dcbdr{transform:none;visibility:visible;transition:transform .26s cubic-bezier(.2,0,0,1)}'+
 '.dcbdr .navtop{display:grid;place-items:center;position:sticky;top:0;z-index:3;height:30px;background:#fff;margin:0 -14px;touch-action:none}.dcbdr .navtop i{display:block;width:44px;height:5px;border-radius:9px;background:#d3bcc5}'+
 '.dcbdr .navg{display:grid;grid-template-columns:1fr 1fr;gap:0 8px}.dcbdr .navg>details,.dcbdr .navsoon{grid-column:1/-1}.dcbdr .navg.navsoon{display:block}.dcbdr .navg.navfoot{display:flex}html .dcbm.dcbdr a.navbtn{min-width:0;padding:5px 6px!important;gap:9px;font-size:16.5px!important;line-height:1.2!important}html .dcbm.dcbdr details a.navbtn{display:inline-flex!important;width:calc(50% - 4px);box-sizing:border-box;vertical-align:top}'+
 '.dcbdr .navbot{position:sticky;bottom:0;z-index:3;margin:8px -14px 0;padding:8px 14px calc(8px + env(safe-area-inset-bottom));background:#fff;border-top:1px solid #e9e5ee}'+
 '.dcbdr .navclose{width:100%;min-height:48px;padding:0 20px;border:1px solid #e3cdd5;border-radius:99px;background:#fff;color:#221d29;font:600 17px "Source Sans 3",system-ui,sans-serif;cursor:pointer}'+
 'html .dcbm.dcbdr .drsearch{display:flex;gap:9px;align-items:center;width:100%;box-sizing:border-box;min-height:44px;margin:0 0 10px;padding:6px 12px;border:1px solid var(--line);border-radius:99px;background:#fff;color:var(--ink);font:400 16px var(--rd);cursor:pointer}.drsearch svg{width:17px;height:17px}'+
 '.dcbdr .navbtn:first-child{scroll-margin-top:70px}html .dcbm.dcbdr .navfoot button{border:0;background:none;min-height:44px;padding:10px 0;font:400 17px var(--rd);color:var(--muted);cursor:pointer}'+
 'html.dcbdr-on .dcbdr-dim{display:block;position:fixed;inset:0;z-index:2147483000}'+
 // the page itself goes dark and faint, so its words cannot show under the menu, even below iPhone Safari's own bar
 'html.dcbdr-on:not(#_):not(#_):not(#_),html.dcbdr-on:not(#_):not(#_):not(#_) body{background:#4d4857!important;overflow:hidden!important}html.dcbdr-on:not(#_):not(#_):not(#_)::before,html.dcbdr-on:not(#_):not(#_):not(#_)::after,html.dcbdr-on:not(#_):not(#_):not(#_) body::before,html.dcbdr-on:not(#_):not(#_):not(#_) body::after{display:none!important}html.dcbdr-on:not(#_):not(#_) body>:not(.dcbdr):not(.dcbdr-dim):not(#_){opacity:.1!important}}'+
 '@media(prefers-reduced-motion:reduce){.dcbdr{transition:none!important}}';
 var st=document.createElement('style');st.id='dcbm-css';st.textContent=css;document.head.appendChild(st);
 window.DCBAppMenu={html:html,studioOk:studioOk,team:team};
 function build(){
  var nav=document.createElement('nav');nav.className='dcbnav dcbm';nav.setAttribute('aria-label','Dream Cake Builder');
  var was=null,fill=function(){if(was===team())return;was=team();nav.innerHTML=html(active)};fill();
  new MutationObserver(fill).observe(document.documentElement,{attributes:true,attributeFilter:['class']}); // the Private links show up once our team is recognized
  var btn=null;
  document.body.appendChild(nav);document.body.classList.add('dcbnav-on');
  var head=document.querySelector('.site-head'),hin=head&&(head.querySelector('.head-in')||head);
  if(hin){btn=document.createElement('button');btn.type='button';btn.className='dcbnav-btn';btn.setAttribute('aria-label','Open the menu');btn.setAttribute('aria-expanded','false');btn.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 6h16M4 12h16M4 18h16"/></svg><span class="mt">Menu</span>';btn.onclick=function(){drawer(true,btn)};hin.insertBefore(btn,hin.firstChild)}
  var place=function(){var t=head?Math.round(head.getBoundingClientRect().bottom):0;nav.style.top=Math.max(0,t)+'px'};place();addEventListener('resize',place);addEventListener('scroll',place,{passive:true});
 }
 /* ---------- phones: the slide-in menu ---------- */
 var dr=null,dim=null,from=null,root=document.documentElement;
 function ours(){return !!document.querySelector('header.site-head[data-mkt],.bar>header')||/^\/(beta-admin|history|phone|queue|social|requests)(\.html)?$/.test(location.pathname)}
 function fillDr(){
  var on=user(),bell=on&&document.querySelector('.dcb-bell>button'),n=bell&&document.querySelector('.dcb-bell .n:not([hidden])');
  dr.innerHTML='<div class="navtop" aria-hidden="true"><i></i></div>'+(on?'<button type="button" class="drsearch"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M11 18a7 7 0 100-14 7 7 0 000 14M20 20l-4-4"/></svg>Search</button>'+html(active):groups(PUB,''))+'<div class="navbot"><button type="button" class="navclose">Close</button></div>';
  if(!on){var pi=dr.querySelector('a[href="#ask-piper"]');if(!window.PiperHelp)pi.remove();else pi.onclick=function(e){e.preventDefault();setTimeout(function(){window.PiperHelp.open()},0)};return}
  // Search lives in Orders: go there and it opens by itself (dcb-gs, read in shop.html)
  dr.querySelector('.drsearch').onclick=function(){try{sessionStorage.setItem('dcb-gs','1')}catch(e){}location.href='/shop#today'};
  var foot=dr.querySelector('.navfoot'),add=function(text,run){var b=document.createElement('button');b.type='button';b.textContent=text;b.onclick=function(){drawer(false);setTimeout(run,0)};foot.insertBefore(b,foot.firstChild)};
  if(window.PiperHelp)add('Ask Piper',function(){window.PiperHelp.open()});
  if(bell)add(n?'Notifications ('+n.textContent+')':'Notifications',function(){bell.click()})}
 function drawer(v,by){
  if(!dr){dr=document.createElement('nav');dr.className='dcbdr dcbm';dr.setAttribute('aria-label','Menu');dim=document.createElement('div');dim.className='dcbdr-dim';dim.onclick=function(){drawer(false)};document.body.appendChild(dim);document.body.appendChild(dr);
   dr.addEventListener('click',function(e){if(e.target.closest('.navclose,a[href]'))drawer(false)});swipe(dr);dr.offsetWidth}
  if(v){fillDr();from=by||null;dr.scrollTop=0}
  root.classList.toggle('dcbdr-on',v);if(from)from.setAttribute('aria-expanded',String(v));
  if(v)dr.querySelector('.navclose').focus({preventScroll:true});else if(from)from.focus({preventScroll:true})}
 // swipe it down to close: from the handle any time, from the list once it is at the top
 function swipe(el){var on=false,live=false,x0,y0,t0,dy;
  el.addEventListener('touchstart',function(e){on=e.touches.length===1&&(el.scrollTop<=0||!!e.target.closest('.navtop'));live=false;dy=0;x0=e.touches[0].clientX;y0=e.touches[0].clientY;t0=Date.now()},{passive:true});
  el.addEventListener('touchmove',function(e){if(!on)return;dy=e.touches[0].clientY-y0;var dx=Math.abs(e.touches[0].clientX-x0);if(!live){if(Math.abs(dy)<8&&dx<8)return;if(dy<=0||dx>dy){on=false;return}live=true;el.style.transition='none'}if(e.cancelable)e.preventDefault();el.style.transform='translateY('+Math.max(0,dy)+'px)'},{passive:false});
  var end=function(ok){if(!on||!live){on=false;return}on=live=false;el.style.transition=el.style.transform='';if(ok&&(dy>90||dy>30&&dy/(Date.now()-t0)>.5))drawer(false)};
  el.addEventListener('touchend',function(){end(true)});el.addEventListener('touchcancel',function(){end(false)})}
 window.DCBAppMenu.drawer=drawer;
 document.addEventListener('click',function(e){
  var s=e.target.closest&&e.target.closest('.site-head details.menu>summary,.bar>header>details>summary');
  if(s&&innerWidth<=900&&ours()){e.preventDefault();drawer(true,s)}
  if(e.target.closest&&e.target.closest('[data-signout]'))try{localStorage.removeItem('dcb-nav')}catch(x){}},true);
 document.addEventListener('keydown',function(e){if(!root.classList.contains('dcbdr-on'))return;if(e.key==='Escape')drawer(false);
  if(e.key==='Tab'){var L=[].filter.call(dr.querySelectorAll('a,button,summary'),function(x){return x.offsetParent}),a=L[0],z=L[L.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}}});
 addEventListener('resize',function(){if(innerWidth>900&&root.classList.contains('dcbdr-on'))drawer(false)});
 addEventListener('pageshow',function(e){if(e.persisted&&dr)drawer(false)});

 if(!active)return;
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',build);else build();
})();
