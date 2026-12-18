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
