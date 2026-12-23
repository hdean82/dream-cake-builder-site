#!/usr/bin/env python3
"""Makes home-next.html the home page. Run ONLY after the owner's yes (tools/notes/new-look.md).
  python3 tools/home-switch.py --try DIR   writes the finished index.html to DIR and changes nothing here
  python3 tools/home-switch.py --go        does it: index.html, a forward at /home-next, _headers, site-chrome.py, sitemap.xml
The old home page stays in the git history. Opening the site is a separate step (tools/notes/closed.md)."""
import datetime, pathlib, re, sys
R = pathlib.Path(__file__).resolve().parent.parent
s = (R / 'home-next.html').read_text(encoding='utf-8')
NO = '<meta name="robots" content="noindex,nofollow">\n'
if s.count(NO) != 1: sys.exit('home-next.html is not the new home page any more. Already switched?')
new = s.replace(NO, '').replace('<a class="logo" href="/" aria-label="Dream Cake Builder home"', '<a class="logo" href="/" aria-label="Dream Cake Builder home" aria-current="page"')
for need in ('google-site-verification', 'msvalidate.01', 'rel="canonical"', 'og:image', 'FAQPage', 'dcb-site.js', 'id="launchForm"', 'id="how-it-works"', 'id="piper"', 'id="everything"', 'id="launch-list"'):
    if need not in new: sys.exit('missing: ' + need)
if len(sys.argv) == 3 and sys.argv[1] == '--try':
    (pathlib.Path(sys.argv[2]) / 'index.html').write_text(new, encoding='utf-8'); print('tried, nothing changed'); sys.exit()
if sys.argv[1:] != ['--go']: sys.exit(__doc__)
h = R / '_headers'; t = h.read_text(encoding='utf-8')
t2, n = re.subn(r'# The new home page, private[^\n]*\n/home-next\.html\n(?:  [^\n]*\n)+/home-next\n(?:  [^\n]*(?:\n|$))+', '', t)
c = R / 'tools/site-chrome.py'; k = c.read_text(encoding='utf-8')
if n != 1 or k.count("PAGES = ['index', ") != 1: sys.exit('_headers or site-chrome.py changed; look before switching')
m = R / 'sitemap.xml'; x = m.read_text(encoding='utf-8')
(R / 'index.html').write_text(new, encoding='utf-8')
(R / 'home-next.html').write_text((R / 'home-preview.html').read_text(encoding='utf-8'), encoding='utf-8')
h.write_text(t2, encoding='utf-8')
c.write_text(k.replace("PAGES = ['index', ", "PAGES = ['"[:-1]), encoding='utf-8')  # the new home page has its own header and footer
m.write_text(re.sub(r'(builder\.com/</loc><lastmod>)[^<]*', r'\g<1>' + datetime.date.today().isoformat(), x), encoding='utf-8')
print('Switched. Check / at 390, 820 and 1440 wide, then publish.')
