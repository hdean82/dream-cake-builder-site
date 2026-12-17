from playwright.sync_api import sync_playwright
O='/home/claude/soc/'
with sync_playwright() as p:
    b=p.chromium.launch()
    for n,w,h,u in(('home',1280,700,'index'),('beta',390,900,'beta')):
        c=b.new_context(viewport={'width':w,'height':h},device_scale_factor=2);pg=c.new_page()
        pg.add_init_script("try{localStorage.setItem('dcb-beta-pop',String(Date.now()));localStorage.setItem('dcb-tour-seen','1')}catch(e){}")
        pg.route('**/*supabase*/**',lambda r:r.abort())
        pg.goto(f'http://localhost:8125/{u}.html',wait_until='load');pg.wait_for_timeout(3500)
        pg.evaluate("document.querySelectorAll('#bpop,.mbeta').forEach(e=>e.remove());[...document.querySelectorAll('body *')].filter(e=>/^New Here\\? Tap Me/.test(e.textContent.trim())&&e.children.length<3).forEach(e=>e.style.visibility='hidden')")
        pg.wait_for_timeout(400);pg.screenshot(path=O+n+'.png')
    b.close()
