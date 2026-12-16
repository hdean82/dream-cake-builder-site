import sys,subprocess,os,json
from playwright.sync_api import sync_playwright
n=sys.argv[1]; still=[float(x) for x in sys.argv[2:]]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--allow-file-access-from-files']); g=b.new_page(viewport={'width':1080,'height':1920})
    er=[]; g.on('pageerror',lambda e:er.append(str(e))); g.goto('file://'+os.getcwd()+f'/{n}.html'); g.evaluate('document.fonts.ready'); g.wait_for_timeout(700); print(er)
    tot=g.evaluate('TOTAL'); json.dump({'t':tot,'s':g.evaluate('SFX')},open(n+'.json','w'))
    if still:
        for t in still: g.evaluate(f'setT({t})'); g.screenshot(path=f'st_{n}_{t}.jpg',type='jpeg',quality=85)
    else:
        f=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','-','-c:v','libx264','-crf','18','-preset','veryfast','-pix_fmt','yuv420p','-color_range','tv','-vf','scale=in_range=pc:out_range=tv',n+'_tmp.mp4'],stdin=subprocess.PIPE)
        for i in range(round(tot*30)): g.evaluate(f'setT({i/30})'); f.stdin.write(g.screenshot(type='jpeg',quality=92))
        f.stdin.close(); assert f.wait()==0; os.rename(n+'_tmp.mp4',n+'_v.mp4')
    b.close()
