/* The signed-in menu outside Orders, in the same look as the Orders side menu (Violet, owner, Dec 23).
   Two places use it: the side menu on Community and Website Templates (this file, when the script tag has data-active), and the
   signed-in menu on every page in the new look (dcb-site.js loads this file and calls DCBAppMenu.html()).
   Same groups, colors, icons and words as NAV_G, NAV_IC and nav() in shop.html: change them together. */
(function(){
 if(window.DCBAppMenu)return;
 var me=document.currentScript,active=(me&&me.getAttribute('data-active'))||'';
 var IC={today:"M4 11l8-7 8 7v9h-5v-6H9v6H4z",kitchen:"M5 11h14l-1 9H6zM8 11V7a4 4 0 018 0v4",delivery:"M3 7h11v9H3zM14 10h4l3 3v3h-7zM7 18a1.6 1.6 0 100-.1M17 18a1.6 1.6 0 100-.1","new-order":"M12 5v14M5 12h14",messages:"M4 5h16v11H9l-5 4z",orders:"M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6",calendar:"M4 6h16v14H4zM4 10h16M8 3v4M16 3v4",tastings:"M4 20h16v-6H4zM7 14v-4h10v4M12 10V6",customers:"M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c1-5 4-6 8-6s7 1 8 6",reqform:"M5 4h14v16H5zM8 9h8M8 13h8M8 17h4",website:"M3 5h18v14H3zM3 9h18",portfolio:"M3 5h18v14H3zM3 16l5-5 5 5 3-3 5 4",community:"M4 5h12v8H8l-4 3zM10 16h6l4 3V9h-2",reports:"M5 20V10M12 20V4M19 20v-7",money:"M3 7h18v11H3zM12 15a2.5 2.5 0 100-5 2.5 2.5 0 000 5",items:"M4 7h16M4 12h16M4 17h10",recipes:"M5 4h11l3 3v13H5zM8 10h8M8 14h8",preferences:"M4 7h10M18 7h2M4 17h2M10 17h10M14 5v4M8 15v4",branding:"M12 4a8 8 0 100 16c1.500 0 1.500-1.500 1-2.500-.6-1.500.5-2.500 2-2.500h2a3 3 0 003-3c0-4.500-3.500-8-8-8zM8 11v.1M12 8v.1M16 10.500v.1"};
 var G=[['pk',[['today','Today'],['kitchen','Kitchen'],['delivery','Delivery Day'],['new-order','New Order'],['messages','Messages']]],
  ['lv',[['orders','Orders & Quotes'],['calendar','Calendar'],['tastings','Tastings'],['customers','Customers'],['reqform','Order Form']]],
  ['mt',[['website','Your Website'],['portfolio','Portfolio & Reviews'],['community','Community','/community']]],
  ['yl',[['reports','Reports'],['money','Bakery Books'],['items','Menu Box'],['recipes','Recipe Box'],['preferences','Business Settings'],['branding','Branding']]]];
 var PRIV=[['/beta-admin','Beta Admin'],['/beta-board','See All Feedback'],['/queue','Work Queue'],['/social','Social Queue'],['/pricing','Pricing (Draft)'],['/studio?edit-themes','Edit Themes and Starter Cakes']];
 function team(){return document.documentElement.classList.contains('team')||/(?:^|; )dcb_team_ui=/.test(document.cookie)}
 // The Studio is held back: only our team and the Canva reviewer (a dreamcakebuilder.com email) keep the way in. Same rule as studioOk() in shop.html.
 function studioOk(){if(team())return true;try{var t=JSON.parse(localStorage.getItem('sb-gcorvodfcxhumesttwvj-auth-token')||'null');return /@dreamcakebuilder\.com$/i.test(t&&t.user&&t.user.email||'')}catch(e){return false}}
 function esc(s){return String(s).replace(/&/g,'&amp;')}
 function html(on){
  var here=location.pathname.replace(/\.html$/,'').replace(/\/$/,'')||'/',cur=function(h){return h===here?' aria-current="page"':''};
  on=on||(here==='/community'?'community':'');
  return G.map(function(g){return '<div class="navg '+g[0]+'">'+g[1].map(function(r){var o=r[0]===on;
    return '<a class="navbtn'+(o?' on':'')+'" href="'+(r[2]||'/shop#'+r[0])+'"'+(o?' aria-current="page"':'')+'><i class="nvi"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+IC[r[0]]+'"/></svg></i>'+esc(r[1])+'</a>'}).join('')+'</div>'}).join('')
   +'<div class="navg navsoon">'+(studioOk()?'<a href="/studio">Open the Studio</a>':'Cake Design Studio, Coming Soon')+'</div>'
   +(team()?'<div class="navg navprivg"><details class="navowner"><summary class="navgroup">Owner Tools</summary>'+PRIV.map(function(r){return '<a class="navbtn navpriv" href="'+r[0]+'"'+cur(r[0])+'>'+r[1]+'</a>'}).join('')+'</details></div>':'')
   +'<div class="navg navfoot"><a href="/account"'+cur('/account')+'>Account Settings</a><a href="/shop#help">Help</a><a href="/">Home</a><a href="/contact"'+cur('/contact')+'>Contact</a><a href="/account" class="dcb-out" data-signout>Sign Out</a></div>'}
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
 '@media(min-width:901px){body.dcbnav-on>:not(.site-head):not(.dcbnav):not(.dcbnav-scrim):not(.modal):not(.toast):not(script):not(style){margin-left:216px}}'+
 '.dcbnav-btn{display:none;align-items:center;gap:6px;border:1px solid #d5cee0;background:#fff;border-radius:6px;padding:6px 10px;font:600 16px "Source Sans 3",system-ui,sans-serif;color:#221d29;cursor:pointer}.dcbnav-btn svg{width:18px;height:18px}.dcbnav-scrim{display:none}@media(max-width:480px){.dcbnav-btn .mt{display:none}}'+
 '@media(max-width:900px){html .dcbm.dcbm a.navbtn{min-height:42px!important;font-size:17px!important}.dcbm .nvi{width:29px;height:29px}.dcbm .navsoon,html .dcbm.dcbm .navsoon a{font-size:16px!important}html .dcbm.dcbm :is(.navfoot a,a.dcb-fbk){font-size:17px!important;padding:7px 0!important}'+
 '.dcbnav{top:0!important;left:auto;right:0;border:0;width:min(300px,84vw);padding:18px 14px calc(30px + env(safe-area-inset-bottom));border-radius:18px 0 0 18px;transform:translateX(105%);visibility:hidden;transition:transform .22s ease,visibility 0s .22s;z-index:91}body.dcbnav-open .dcbnav{transform:none;visibility:visible;transition:transform .22s ease;box-shadow:0 10px 40px #221d2933}'+
 '.dcbnav-btn{display:inline-flex;order:9;margin:0 0 0 8px}body.dcbnav-on .site-head details.menu{display:none}body.dcbnav-open .dcbnav-scrim{display:block;position:fixed;inset:0;background:#221d2966;z-index:90}'+
 'html details.menu .menu-panel.dcbm.dcb-mx{padding:18px 14px calc(30px + env(safe-area-inset-bottom))!important;border:0!important}}'+
 '@media(prefers-reduced-motion:reduce){.dcbnav{transition:none!important}}';
 var st=document.createElement('style');st.id='dcbm-css';st.textContent=css;document.head.appendChild(st);
 window.DCBAppMenu={html:html,studioOk:studioOk,team:team};
 function build(){
  var nav=document.createElement('nav');nav.className='dcbnav dcbm';nav.setAttribute('aria-label','Dream Cake Builder');
  var was=null,fill=function(){if(was===team())return;was=team();nav.innerHTML=html(active)};fill();
  new MutationObserver(fill).observe(document.documentElement,{attributes:true,attributeFilter:['class']}); // the Private links show up once our team is recognized
  var btn=null,open=function(v){document.body.classList.toggle('dcbnav-open',v);if(btn){btn.setAttribute('aria-expanded',v);if(v)setTimeout(function(){var a=nav.querySelector('a');if(a)a.focus({preventScroll:true})},60);else if(nav.contains(document.activeElement))btn.focus()}};
  var scrim=document.createElement('div');scrim.className='dcbnav-scrim';scrim.onclick=function(){open(false)};
  document.body.appendChild(nav);document.body.appendChild(scrim);document.body.classList.add('dcbnav-on');
  var head=document.querySelector('.site-head'),hin=head&&(head.querySelector('.head-in')||head);
  if(hin){btn=document.createElement('button');btn.type='button';btn.className='dcbnav-btn';btn.setAttribute('aria-label','Open the menu');btn.setAttribute('aria-expanded','false');btn.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 6h16M4 12h16M4 18h16"/></svg><span class="mt">Menu</span>';btn.onclick=function(){open(!document.body.classList.contains('dcbnav-open'))};hin.insertBefore(btn,hin.firstChild)}
  var place=function(){var t=head?Math.round(head.getBoundingClientRect().bottom):0;nav.style.top=Math.max(0,t)+'px'};place();addEventListener('resize',place);addEventListener('scroll',place,{passive:true});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&document.body.classList.contains('dcbnav-open'))open(false)});
 }
 if(!active)return;
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',build);else build();
})();
