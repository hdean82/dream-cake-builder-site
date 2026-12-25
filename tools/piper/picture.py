# Piper and Friends from the owner's picture (Dec 25). Run: python3 tools/piper/picture.py (from anywhere).
# Cuts picture.jpg into the four bags and writes the files every page already points at, at the same viewBox sizes as before.
import base64, io, os
import numpy as np
from PIL import Image, ImageDraw

H = os.path.dirname(os.path.abspath(__file__)) if '__file__' in globals() else 'tools/piper'
OUT = globals().get('OUT') or os.path.join(H, '..', '..', 'assets')

def cut():
    P = np.array(Image.open(os.path.join(H, 'picture.jpg')).convert('RGB')).astype(float); m = P.min(2); h, w = m.shape
    # background = near-white joined to the edge; under the nozzles the soft shadow is greyer, so look further there
    floor = np.where(np.arange(h)[:, None] >= 690, 205, 236)
    mask = Image.new('L', (w + 2, h + 2), 255); mask.paste(Image.fromarray(np.where(m >= floor, 255, 0).astype(np.uint8)), (1, 1))
    ImageDraw.floodfill(mask, (0, 0), 128); bg = np.array(mask)[1:-1, 1:-1] == 128
    a = np.ones((h, w)); a[bg] = np.clip((251 - m[bg]) / 251, 0, 1)
    C = P.copy(); v = bg & (a > 0); C[v] = np.clip((P[v] - (1 - a[v, None]) * 255) / a[v, None], 0, 255); C[bg & (a == 0)] = 255
    return Image.fromarray(np.dstack([C, a * 255]).round().astype(np.uint8), 'RGBA')

ALL = cut()
COLS = dict(piper=(60, 330), dot=(330, 585), rosie=(585, 836), penny=(836, 1120))
FRIEND = {}
for k, (x0, x1) in COLS.items():
    c = ALL.crop((x0, 130, x1, 750)); FRIEND[k] = c.crop(c.getchannel('A').point(lambda v: 255 if v > 12 else 0).getbbox())

def uri(im):
    b = io.BytesIO(); im.save(b, 'WEBP', quality=90, method=6, alpha_quality=100)
    return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()

HOP = ('.all{animation:hop 3.2s ease-in-out infinite;transform-origin:%.1fpx %.1fpx}'
       '@keyframes hop{0%%,55%%,100%%{transform:translateY(0) rotate(0) scale(1,1)}10%%{transform:scale(1.04,.96)}24%%{transform:translateY(-%.1fpx) rotate(-3deg) scale(.97,1.03)}38%%{transform:rotate(1.5deg) scale(1.03,.97)}46%%{transform:none}}'
       '@media (prefers-reduced-motion:reduce){*{animation:none!important}}')

def svg(path, vb, im, label, move, delay=0, top=.035, bottom=.02):
    x, y, W, Hh = vb
    ih = Hh * (1 - top - bottom); iw = ih * im.width / im.height
    ix, iy = x + (W - iw) / 2, y + Hh * top
    style = (HOP % (x + W / 2, iy + ih, Hh * .025) + (f'.all{{animation-delay:{delay}s}}' if delay else '')) if move else ''
    s = (f'<svg viewBox="{x} {y} {W} {Hh}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="{label}">'
         + (f'<style>{style}</style>' if style else '')
         + f'<g class="all"><image x="{ix:.2f}" y="{iy:.2f}" width="{iw:.2f}" height="{ih:.2f}" href="{uri(im)}"/></g></svg>')
    open(os.path.join(OUT, path), 'w').write(s)

LABEL = dict(piper='Piper, a smiling pink piping bag', dot='Dot, a smiling mint piping bag',
             rosie='Rosie, a smiling lavender piping bag', penny='Penny, a yellow piping bag with round glasses')
VBS = dict(piper=(33, 14, 100, 146), dot=(44, 45, 78, 115), rosie=(28, 14, 98, 148), penny=(56, 14, 122, 148))
for i, (k, vb) in enumerate(VBS.items()):
    svg(f'friends/{k}-still.svg', vb, FRIEND[k], LABEL[k], False)
    svg(f'friends/{k}.svg', vb, FRIEND[k], LABEL[k], True, delay=i * .35)
svg('piper.svg', (18, 14, 127.8, 152), FRIEND['piper'], LABEL['piper'], False)
svg('piper-wave.svg', (18, 14, 127.8, 152), FRIEND['piper'], LABEL['piper'], True)
# the round button face: Piper's tie and face, square
face = ALL.crop((66, 318, 288, 540))
svg('piper-badge.svg', (36, 14, 92, 92), face, LABEL['piper'], True, top=0, bottom=0)
