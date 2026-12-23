"""Saves our own copy of every lettering font the Studio offers, used only when Google's copy does not arrive (fontRetry in studio-old.html).
Run it again after adding a font to the big font link in studio-old.html:  python3 tools/studio-next/fonts.py
All of them are open fonts from Google Fonts (OFL or Apache), free to host."""
import pathlib,re,urllib.request,concurrent.futures as cf
ROOT=pathlib.Path(__file__).parent.parent.parent;OUT=ROOT/'assets/fonts/lettering';OUT.mkdir(parents=True,exist_ok=True)
get=lambda u:urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36'}),timeout=40).read()
s=(ROOT/'studio-old.html').read_text(encoding='utf8');used=set(re.findall(r"""css:'"([^"]+)\"""",s))
link=next(l for l in re.findall(r'https://fonts\.googleapis\.com/css2\?[^"]+',s) if 'Great+Vibes' in l)
css=get(link.replace('&amp;','&')).decode();jobs={}
for b in css.split('@font-face')[1:]:
    fam=re.search(r"font-family:\s*'([^']+)'",b)[1]
    if fam in used and re.search(r'U\+0{1,4}-0{0,2}FF\b',b): jobs[re.sub('[^a-z0-9]+','-',fam.lower())]=re.search(r'url\(([^)]+)\)',b)[1]
print('no file for:',sorted(f for f in used if re.sub('[^a-z0-9]+','-',f.lower()) not in jobs) or 'none')
def one(k): (OUT/(k+'.woff2')).write_bytes(get(jobs[k]))
with cf.ThreadPoolExecutor(6) as ex: list(ex.map(one,jobs))
print(len(jobs),'fonts',sum(f.stat().st_size for f in OUT.glob('*.woff2'))//1024,'KB')
