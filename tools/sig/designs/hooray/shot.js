const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const S=process.env.S;
await Promise.all([['desk',1440,900],['phone',390,844]].map(async([n,w,h])=>{const p=await b.newPage({viewport:{width:w,height:h},deviceScaleFactor:2});await p.goto('file://'+S+'/mock/'+n+'.html');await p.evaluate(()=>document.fonts.ready);
console.log(n,await p.evaluate(()=>[document.documentElement.scrollWidth,document.documentElement.scrollHeight,...[...document.querySelectorAll('h1,h2,h3,.foot .b,.dot,.cats div')].filter(e=>{const r=document.createRange();r.selectNodeContents(e);const q=r.getBoundingClientRect(),c=e.getBoundingClientRect();return q.right>innerWidth-6||q.width>c.width+1}).map(e=>e.textContent)].join(' | ')));

await p.addStyleTag({content:'.bar{display:none!important}.foot{padding-bottom:44px}'});
await p.screenshot({path:`${S}/${n}-first.png`});await p.screenshot({path:`${S}/${n}-full.png`,fullPage:true})}));await b.close()})()
