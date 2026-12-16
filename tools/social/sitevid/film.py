import sys,subprocess,os
from playwright.sync_api import sync_playwright
ph=sys.argv[1]=='p'; still=[float(x) for x in sys.argv[2:]]; n='phone' if ph else 'wide'; V=(1080,1350) if ph else (1600,900)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--allow-file-access-from-files']); g=b.new_page(viewport={'width':V[0],'height':V[1]}); er=[]; g.on('pageerror',lambda e:er.append(str(e)))
    g.goto('file://'+os.getcwd()+'/site.html'+('?p' if ph else '')); g.evaluate('document.fonts.ready'); g.wait_for_timeout(900); print(er)
    if still:
        for i,t in enumerate(still): g.evaluate(f'setT({t})'); g.screenshot(path=f's_{n}_{i}.jpg',type='jpeg',quality=85)
    else:
        f=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','-','-c:v','libx264','-crf','23','-preset','slow','-pix_fmt','yuv420p','-vf','scale=in_range=pc:out_range=tv','-color_range','tv','-movflags','+faststart','-an','t_'+n+'.mp4'],stdin=subprocess.PIPE)
        for i in range(29*30): g.evaluate(f'setT({i/30})'); f.stdin.write(g.screenshot(type='jpeg',quality=92))
        f.stdin.close(); assert f.wait()==0; os.rename('t_'+n+'.mp4',n+'.mp4')
    b.close()
