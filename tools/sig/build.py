#!/usr/bin/env python3
"""Join tools/sig/*.css (sorted) into the <style id="sig"> block of site.html."""
import glob,os,re,urllib.parse

SVG={
 'wave':("0 0 40 14","<path d='M0 8c5-8 15-8 20 0s15 8 20 0V14H0z'/>",40,14),
 'wave2':("0 0 80 20","<path d='M0 10c10-14 30-14 40 0s30 14 40 0V20H0z'/>",80,20),
 'scallop':("0 0 24 12","<path d='M0 0h24v6a6 6 0 0 1-12 0a6 6 0 0 1-12 0z'/>",24,12),
 'zig':("0 0 20 8","<path d='M0 8L5 0L10 8L15 0L20 8z'/>",20,8),
 'drip':("0 0 120 44","<path d='M0 0H120V12H0Z M10 10h9v22a4.5 4.5 0 0 1-9 0Z M42 10h11v32a5.5 5.5 0 0 1-11 0Z M72 10h9v15a4.5 4.5 0 0 1-9 0Z M98 10h10v24a5 5 0 0 1-10 0Z'/>",120,44),
 'diamond':("0 0 12 12","<path d='M6 0l6 6-6 6-6-6z'/>",12,12),
 'cloud':("0 0 120 30","<path d='M0 30V22c8 0 8-10 18-10 4-8 18-8 22 0 8-6 18 0 18 8 6-4 16-2 18 4 8-6 18-2 20 6 6-4 14 0 16 6V30z'/>",120,30),
 'sun':("0 0 24 24","<circle cx='12' cy='12' r='5'/><path d='M12 0v4M12 20v4M0 12h4M20 12h4M3.5 3.5l2.8 2.8M17.7 17.7l2.8 2.8M3.5 20.5l2.8-2.8M17.7 6.3l2.8-2.8' stroke='black' stroke-width='2' stroke-linecap='round'/>",24,24),
 'leaf':("0 0 24 24","<path d='M4 20C4 9 11 3 21 3c0 10-6 17-17 17z'/><path d='M4 20L14 10' stroke='white' stroke-width='1.5' fill='none'/>",24,24),
 'squig':("0 0 20 10","<path d='M0 5Q5 0 10 5T20 5' stroke='black' stroke-width='2.6' stroke-linecap='round' fill='none'/>",20,10),
 'sprig':("0 0 48 16","<path d='M2 8h44' stroke='black' stroke-width='1.4' fill='none'/><path d='M14 8c-2-5 0-7 4-7 0 4-1 6-4 7zM14 8c-2 5 0 7 4 7 0-4-1-6-4-7zM30 8c2-5 0-7-4-7 0 4 1 6 4 7zM30 8c2 5 0 7-4 7 0-4 1-6 4-7z'/>",48,16),
 'flower':("0 0 100 100","<path d='M94.00 50.00A10.4 10.4 0 0 1 89.64 69.09A10.4 10.4 0 0 1 77.43 84.40A10.4 10.4 0 0 1 59.79 92.90A10.4 10.4 0 0 1 40.21 92.90A10.4 10.4 0 0 1 22.57 84.40A10.4 10.4 0 0 1 10.36 69.09A10.4 10.4 0 0 1 6.00 50.00A10.4 10.4 0 0 1 10.36 30.91A10.4 10.4 0 0 1 22.57 15.60A10.4 10.4 0 0 1 40.21 7.10A10.4 10.4 0 0 1 59.79 7.10A10.4 10.4 0 0 1 77.43 15.60A10.4 10.4 0 0 1 89.64 30.91A10.4 10.4 0 0 1 94.00 50.00Z'/>",100,100),
 'plate':("0 0 400 400","<path d='M388.0 200.0A26.1 26.1 0 0 1 381.6 248.8A26.1 26.1 0 0 1 362.7 294.2A26.1 26.1 0 0 1 332.9 332.9A26.1 26.1 0 0 1 293.9 362.9A26.1 26.1 0 0 1 248.5 381.6A26.1 26.1 0 0 1 200.0 388.0A26.1 26.1 0 0 1 151.2 381.6A26.1 26.1 0 0 1 105.8 362.7A26.1 26.1 0 0 1 67.1 332.9A26.1 26.1 0 0 1 37.1 293.9A26.1 26.1 0 0 1 18.4 248.5A26.1 26.1 0 0 1 12.0 200.0A26.1 26.1 0 0 1 18.4 151.2A26.1 26.1 0 0 1 37.3 105.8A26.1 26.1 0 0 1 67.1 67.1A26.1 26.1 0 0 1 106.1 37.1A26.1 26.1 0 0 1 151.5 18.4A26.1 26.1 0 0 1 200.0 12.0A26.1 26.1 0 0 1 248.8 18.4A26.1 26.1 0 0 1 294.2 37.3A26.1 26.1 0 0 1 332.9 67.1A26.1 26.1 0 0 1 362.9 106.1A26.1 26.1 0 0 1 381.6 151.5A26.1 26.1 0 0 1 388.0 200.0Z'/>",400,400),
 'plateo':("0 0 400 500","<path d='M388.0 250.0A25.4 25.4 0 0 1 384.2 297.9A25.4 25.4 0 0 1 372.5 344.5A25.4 25.4 0 0 1 353.1 388.1A25.4 25.4 0 0 1 325.4 427.3A25.4 25.4 0 0 1 289.8 459.1A25.4 25.4 0 0 1 247.0 480.4A25.4 25.4 0 0 1 200.0 488.0A25.4 25.4 0 0 1 152.7 480.3A25.4 25.4 0 0 1 109.9 458.9A25.4 25.4 0 0 1 74.3 427.0A25.4 25.4 0 0 1 46.7 387.8A25.4 25.4 0 0 1 27.3 344.2A25.4 25.4 0 0 1 15.8 297.5A25.4 25.4 0 0 1 12.0 250.0A25.4 25.4 0 0 1 15.8 202.1A25.4 25.4 0 0 1 27.5 155.5A25.4 25.4 0 0 1 46.9 111.9A25.4 25.4 0 0 1 74.6 72.7A25.4 25.4 0 0 1 110.2 40.9A25.4 25.4 0 0 1 153.0 19.6A25.4 25.4 0 0 1 200.0 12.0A25.4 25.4 0 0 1 247.3 19.7A25.4 25.4 0 0 1 290.1 41.1A25.4 25.4 0 0 1 325.7 73.0A25.4 25.4 0 0 1 353.3 112.2A25.4 25.4 0 0 1 372.7 155.8A25.4 25.4 0 0 1 384.2 202.5A25.4 25.4 0 0 1 388.0 250.0Z'/>",400,500),
 'daisy':("0 0 40 40","<ellipse cx='20' cy='9' rx='5' ry='9' fill='#fff' stroke='#7a5646' stroke-width='1.2' transform='rotate(0 20 20)'/><ellipse cx='20' cy='9' rx='5' ry='9' fill='#fff' stroke='#7a5646' stroke-width='1.2' transform='rotate(45 20 20)'/><ellipse cx='20' cy='9' rx='5' ry='9' fill='#fff' stroke='#7a5646' stroke-width='1.2' transform='rotate(90 20 20)'/><ellipse cx='20' cy='9' rx='5' ry='9' fill='#fff' stroke='#7a5646' stroke-width='1.2' transform='rotate(135 20 20)'/><ellipse cx='20' cy='9' rx='5' ry='9' fill='#fff' stroke='#7a5646' stroke-width='1.2' transform='rotate(180 20 20)'/><ellipse cx='20' cy='9' rx='5' ry='9' fill='#fff' stroke='#7a5646' stroke-width='1.2' transform='rotate(225 20 20)'/><ellipse cx='20' cy='9' rx='5' ry='9' fill='#fff' stroke='#7a5646' stroke-width='1.2' transform='rotate(270 20 20)'/><ellipse cx='20' cy='9' rx='5' ry='9' fill='#fff' stroke='#7a5646' stroke-width='1.2' transform='rotate(315 20 20)'/><circle cx='20' cy='20' r='5.5' fill='#f2c14e' stroke='#7a5646' stroke-width='1.2'/>",40,40),
 'sparkle':("0 0 24 24","<path d='M12 0C13 8 16 11 24 12C16 13 13 16 12 24C11 16 8 13 0 12C8 11 11 8 12 0Z'/>",24,24),
 'heart':("0 0 24 22","<path d='M12 21C5 15 0 11 0 6A6 6 0 0 1 12 4A6 6 0 0 1 24 6C24 11 19 15 12 21Z'/>",24,22),
 'doodle':("0 0 160 160","<g fill='none' stroke='white' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><path d='M18 52h30l-4 26H22z M16 52c0-10 8-14 17-14s17 4 17 14 M33 38c0-6 4-8 4-8'/><path d='M100 20l24 24 M104 16c-8 4-10 12-4 18s14 4 18-4 M120 40l18 18'/><path d='M96 110a22 22 0 0 1 44 0z M96 110h44v20H96z M118 88v-8 M114 80h8'/><path d='M24 120c6-10 18-10 24 0s18 10 24 0'/><circle cx='70' cy='90' r='3'/><circle cx='150' cy='80' r='2.5'/><path d='M60 22l4 8 8 4-8 4-4 8-4-8-8-4 8-4z'/></g>",160,160),
}
def svg_uri(name,color='black'):
    vb,body,w,h=SVG[name]
    x="<svg xmlns='http://www.w3.org/2000/svg' viewBox='%s'>%s</svg>"%(vb,body)
    return "url(\"data:image/svg+xml,"+urllib.parse.quote(x,safe="/:='() ,-.")+"\")"
def expand(css):
    return re.sub(r"@svg\(([a-z0-9]+)\)",lambda m:svg_uri(m.group(1)),css)
root=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..')
p=os.path.join(root,'site.html')
s=open(p).read()
a=s.index('/* SIG-BEGIN')
a=s.index('*/',a)+2
b=s.index('/* SIG-END */')
css='\n'+'\n'.join(expand(open(f).read().strip()) for f in sorted(glob.glob(os.path.join(os.path.dirname(__file__),'*.css'))))+'\n'
s=s[:a]+css+s[b:]
open(p,'w').write(s)
print('sig css bytes',len(css))
