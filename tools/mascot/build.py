"""Makes every logo and app icon from the 3D mascot picture (owner's Meshy model, Dec 16, 2026).
   Source: tools/mascot/mascot.webp (see-through, 1200px; drawn from the model with render-scene.js).
   The faint mascot pattern behind the Studio and page sections (DEFAULT_LOGO in studio.html, assets/home/mascot-bg.png) stays the old drawing on purpose."""
import base64, io, os
from PIL import Image
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
P = lambda *a: os.path.join(R, *a)
M = Image.open(P('tools/mascot/mascot.webp')).convert('RGBA')
PINK = (254, 239, 245)
def fit(n, pad=0.0, bg=None, size=None):
    W = Image.new('RGBA', (n, n), (bg + (255,)) if bg else (0, 0, 0, 0)); m = M.copy(); k = int(n * (1 - 2 * pad)); m.thumbnail((k, k), Image.LANCZOS)
    W.alpha_composite(m, ((n - m.width) // 2, (n - m.height) // 2)); return W
def png(im, path, flat=False):
    im = im.convert('RGB') if flat else im; im.save(P(path), optimize=False, compress_level=9)
# the mark used across the site, as a picture inside an SVG so every page keeps one address
b = io.BytesIO(); fit(256, .01).save(b, 'WEBP', quality=88, method=6)
open(P('lilac/assets/favicon.svg'), 'w').write('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256"><image width="256" height="256" href="data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode() + '"/></svg>')
png(fit(512, .03, PINK), 'assets/app/icon-512.png', True); png(fit(192, .03, PINK), 'assets/app/icon-192.png', True)
png(fit(180, .035, PINK), 'assets/app/apple-touch-icon.png', True); png(fit(512, .14, PINK), 'assets/app/icon-maskable-512.png', True)
png(fit(1024, .05, PINK), 'tools/canva-listing/icon.png', True); fit(640, 0).save(P('assets/app/mascot-640.webp'), quality=88, method=6); fit(320, .01).save(P('assets/app/mascot-320.webp'), quality=90, method=6)
# logo with the name, used in emails: she fills the whole height, the lettering is kept as it was
L = Image.open(P('tools/mascot/logo-words.png')).convert('RGBA'); L.alpha_composite(fit(L.height, 0), (4, 0)); png(L, 'assets/dcb-logo-transparent-609.png')
