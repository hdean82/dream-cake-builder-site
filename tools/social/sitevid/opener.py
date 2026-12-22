# Home page video opener (card 5080f1c6, Dec 22): the video now opens on a cake.
# Scene 1: a real cake photo wipes into Piper's 3D draft. Scene 2: the real review page on a phone, Approve Design tapped.
# Then the old video picks up at A Real Signature (the mess and spreadsheet scenes and the Studio scene are cut).
# Run from the repo root: python3 tools/social/sitevid/opener.py  (needs Pillow, numpy, ffmpeg; no browser)
# Fonts and the old video can be given: --fraunces F --inter-medium F --inter-semibold F --old-rev REV (or --old-phone/--old-wide FILE).
# The old video (before this opener) is read from git at --old-rev, so a rerun never builds on its own output.
import os, math, random, subprocess, sys, argparse
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

ap = argparse.ArgumentParser()
ap.add_argument('--fraunces', default=os.environ.get('DCB_FRAUNCES', '/mnt/skills/examples/morning/assets/fonts/fraunces-latin-600-normal.woff2'))
ap.add_argument('--inter-medium', default=os.environ.get('DCB_INTER_MEDIUM', '/usr/share/fonts/opentype/inter/Inter-Medium.otf'))
ap.add_argument('--inter-semibold', default=os.environ.get('DCB_INTER_SEMIBOLD', '/usr/share/fonts/opentype/inter/Inter-SemiBold.otf'))
ap.add_argument('--old-rev', default='2c99cfb4', help='a commit whose assets/home/one-place-*.mp4 is the old video')
ap.add_argument('--old-phone'); ap.add_argument('--old-wide')
ap.add_argument('--stills', action='store_true')
ARGS = ap.parse_args()
FR, SANS, SANSB = ARGS.fraunces, ARGS.inter_medium, ARGS.inter_semibold
for _f in (FR, SANS, SANSB):
    if not os.path.exists(_f): sys.exit(f'Font not found: {_f} (pass it with --fraunces / --inter-medium / --inter-semibold)')
A = 'assets/home/'
OLD = {'p': A + 'one-place-phone.mp4', 'w': A + 'one-place-wide.mp4'}
FPS, T1, T2, XF = 30, 3.7, 6.6, .4          # scene 2 starts at T1, opener ends at T2, crossfade XF
OLD_FROM, OLD_TO = 12.05, 28.6               # old video: A Real Signature to the end title

C = lambda x, a=0, b=1: max(a, min(b, x))
out = lambda p: 1 - (1 - p) ** 3
INK, SUB = (74, 15, 60), (123, 74, 102)

def grad(W, H):
    a = math.radians(115); dx, dy = math.sin(a), -math.cos(a); L = abs(W * dx) + abs(H * dy)
    y, x = np.mgrid[0:H, 0:W].astype(np.float32)
    t = ((x - W / 2) * dx + (y - H / 2) * dy) / L + .5
    st = [(0, (255, 227, 240)), (.45, (243, 233, 251)), (.8, (226, 241, 246)), (1, (253, 241, 220))]
    img = np.zeros((H, W, 3), np.float32)
    for (p0, c0), (p1, c1) in zip(st, st[1:]):
        m = (t >= p0) & (t <= p1); k = ((t - p0) / (p1 - p0))[..., None]
        img[m] = (np.array(c0) * (1 - k) + np.array(c1) * k)[m]
    return Image.fromarray(img.clip(0, 255).astype(np.uint8)).convert('RGBA')

def sprinkles(W, H):  # same seed and maths as site.html, so they line up with the old video at the crossfade
    sd = [7]
    def rn():
        sd[0] = (sd[0] * 16807) % 2147483647; return sd[0] / 2147483647
    cols = ['#ff9fca', '#ffd977', '#9fdfe8', '#c9b3f7', '#a9e5c9']; S = []
    for i in range(46):
        x, y = rn() * W, rn() * H; r, f = rn() * 360, rn() * 6
        tile = Image.new('RGBA', (26, 9)); ImageDraw.Draw(tile).rounded_rectangle((0, 0, 25, 8), 4.5, fill=cols[i % 5])
        a = np.array(tile); a[..., 3] = (a[..., 3] * .55).astype(np.uint8); tile = Image.fromarray(a).rotate(-r, expand=True, resample=Image.BICUBIC)
        S.append((tile, x + 13, y + 4.5, f))
    return S

def shadow(im, blur, dy, alpha):
    a = im.getchannel('A').point(lambda v: v * alpha); pad = blur * 3
    s = Image.new('RGBA', (im.width + pad * 2, im.height + pad * 2), INK + (0,)); s.putalpha(0)
    m = Image.new('L', s.size, 0); m.paste(a, (pad, pad)); m = m.filter(ImageFilter.GaussianBlur(blur))
    sh = Image.new('RGBA', s.size, INK + (255,)); sh.putalpha(m); return sh, pad, dy

def cover(im, w, h):
    k = max(w / im.width, h / im.height); im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
    l, t = (im.width - w) // 2, (im.height - h) // 2; return im.crop((l, t, l + w, t + h))

def rounded(im, r):
    m = Image.new('L', im.size, 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, im.width - 1, im.height - 1), r, fill=255)
    im = im.convert('RGBA'); im.putalpha(m); return im

def text_block(lines, font, fill, width, center, lh):
    asc, desc = font.getmetrics(); H = int(lh * len(lines)) + desc + 6
    im = Image.new('RGBA', (width, H)); d = ImageDraw.Draw(im)
    for i, s in enumerate(lines):
        w = d.textlength(s, font=font); d.text(((width - w) / 2 if center else 0, i * lh), s, font=font, fill=fill)
    return im

def build(mode):
    ph = mode == 'p'; W, H = (1080, 1350) if ph else (1600, 900)
    bg = grad(W, H); SP = sprinkles(W, H)
    fh, fs = ImageFont.truetype(FR, 84), ImageFont.truetype(SANS, 36)
    head = lambda lines: text_block(lines, fh, INK, 940 if ph else 780, ph, 84 * 1.04)
    sub = lambda lines: text_block(lines, fs, SUB, 940 if ph else 780, ph, 36 * 1.35)
    hx, hy = (70, 70) if ph else (80, 150)
    t1 = (head(['From a Photo', 'to a 3D Cake']), sub(['Piper, our AI helper, drafts it.', 'You finish the details.']))
    t2 = (head(['They Tap Approve']), sub(['On their phone.', 'No account, no app.']))
    # scene 1 card: their photo, wiping into Piper's draft
    ch = 640 if ph else 700; cw = round(ch * .62)
    photo = cover(Image.open(A + 'piper-photo-ruffles.jpg').convert('RGB'), cw, ch)
    draft = cover(Image.open(A + 'piper-draft-ruffles.jpg').convert('RGB'), cw, ch)
    cx = (W - cw) // 2 if ph else 1130 - cw // 2; cy = 395 if ph else (H - ch) // 2
    fl = ImageFont.truetype(SANSB, 26)
    def chip(s):
        d = ImageDraw.Draw(Image.new('RGBA', (1, 1))); w = int(d.textlength(s, font=fl)) + 36
        im = Image.new('RGBA', (w, 48)); dd = ImageDraw.Draw(im); dd.rounded_rectangle((0, 0, w - 1, 47), 10, fill=(255, 255, 255, 240))
        dd.text((18, 9), s, font=fl, fill=INK); return im
    chips = (chip('The Photo'), chip('Piper’s First Draft'))
    # scene 2: the real review page in a phone
    scr = Image.open(A + 'step-review.jpg').convert('RGB'); pht = 660 if ph else 720; bz = 14
    sh_ = pht - 2 * bz; sw = round(sh_ * scr.width / scr.height); scr = rounded(scr.resize((sw, sh_), Image.LANCZOS), 26)
    phone = Image.new('RGBA', (sw + 2 * bz, pht)); ImageDraw.Draw(phone).rounded_rectangle((0, 0, phone.width - 1, pht - 1), 40, fill=(43, 20, 36, 255))
    phone.alpha_composite(scr, (bz, bz)); px = (W - phone.width) // 2 if ph else 1130 - phone.width // 2; py = 385 if ph else (H - pht) // 2
    tapx, tapy = px + bz + sw * .276, py + bz + sh_ * .935
    s = 'Approved! The baker has been told.'; fz = 24
    while ImageDraw.Draw(Image.new('RGBA', (1, 1))).textlength(s, font=ImageFont.truetype(SANSB, fz)) > sw - 60: fz -= 1
    ft = ImageFont.truetype(SANSB, fz)
    toast = Image.new('RGBA', (sw - 24, 70)); d = ImageDraw.Draw(toast); d.rounded_rectangle((0, 0, toast.width - 1, 69), 14, fill=(227, 245, 232, 255))
    d.text(((toast.width - d.textlength(s, font=ft)) / 2, 35 - fz * .62), s, font=ft, fill=(34, 112, 60))
    # mascot (her spot matches the old video's from A Real Signature on)
    m = Image.open('assets/app/mascot-320.webp').convert('RGBA'); m = m.crop(m.getchannel('A').getbbox())
    mx, my, mh = (800, 1085, 240) if ph else (190, 545, 300)
    m = m.resize((round(m.width * mh / m.height), mh), Image.LANCZOS)
    note = ImageFont.truetype(SANS, 19)

    def card_layer(t):
        im = Image.new('RGBA', (cw, ch)); p = out(C((t - .7) / 1.4)); x = round(cw * p)
        im.paste(photo, (0, 0)); im.paste(draft.crop((0, 0, x, ch)), (0, 0)) if x else None
        im = rounded(im, 20); d = ImageDraw.Draw(im)
        if 0 < p < 1:
            d.rectangle((x - 2, 0, x + 2, ch), fill=(255, 255, 255, 255))
            d.ellipse((x - 26, ch / 2 - 26, x + 26, ch / 2 + 26), fill=(193, 44, 126, 255), outline=(255, 255, 255, 255), width=4)
            d.line((x - 10, ch / 2 - 8, x - 16, ch / 2, x - 10, ch / 2 + 8), fill='white', width=4); d.line((x + 10, ch / 2 - 8, x + 16, ch / 2, x + 10, ch / 2 + 8), fill='white', width=4)
        c = chips[1] if p > .5 else chips[0]; im.alpha_composite(c, ((cw - c.width) // 2, ch - 66)); return im

    def phone_layer(t):
        im = phone.copy(); d = ImageDraw.Draw(im); q = (t - 4.9) / .6
        if 0 < q < 1:
            r = 18 + 40 * q; a = int(200 * (1 - q)); cxp, cyp = tapx - px, tapy - py
            d.ellipse((cxp - r, cyp - r, cxp + r, cyp + r), outline=(255, 255, 255, a), width=4)
            d.ellipse((cxp - 17, cyp - 17, cxp + 17, cyp + 17), fill=(193, 44, 126, int(140 * (1 - q))))
        k = out(C((t - 5.35) / .35))
        if k > 0:
            ty = round(bz + sh_ - 12 - toast.height * k); im.alpha_composite(toast, (bz + 12, ty))
        return im

    def place(base, layer, x, y, a=1., dy=0, shad=True):
        if a <= 0: return
        if shad:
            s, pad, off = shadow(layer, 22, 30, .45 * a); base.alpha_composite(s, (round(x - pad), round(y - pad + off + dy)))
        if a < 1:
            layer = layer.copy(); layer.putalpha(layer.getchannel('A').point(lambda v: v * a))
        base.alpha_composite(layer, (round(x), round(y + dy)))

    def frame(t):
        f = bg.copy(); tb = t + (OLD_FROM + XF - T2)
        for tile, x, y, ph_ in SP:
            f.alpha_composite(tile, (round(x - tile.width / 2), round(y - tile.height / 2 + 12 * math.sin(tb * 2 * math.pi / 29 * 3 + ph_))))
        # scene 1 is already on screen at the first frame, so the poster shows the cake photo
        o1 = 1 - C((t - T1 + .05) / .25); u = C((t - T1) / .45); u2 = C((t - T1 - .12) / .45)
        if o1 > 0:
            place(f, t1[0], hx, hy, o1, shad=False); place(f, t1[1], hx, hy + t1[0].height + (2 if ph else 6), o1, shad=False)
            place(f, card_layer(t), cx, cy, o1)
        if u > 0:
            a, a2 = C(u * 1.8), C(u2 * 1.8); dy, dy2 = (1 - out(u)) * 70, (1 - out(u2)) * 70
            place(f, t2[0], hx, hy, a, dy, False); place(f, t2[1], hx, hy + t2[0].height + (2 if ph else 6), a, dy, False)
            place(f, phone_layer(t), px, py, a2, dy2)
        # mascot: a little hop when the photo turns and when they tap
        dyh, sy = 0, 1 + .012 * math.sin(t * 2 * math.pi)
        for qq in (2.1, T1, 5.35):
            p = (t - qq) / .5
            if 0 < p < 1: dyh = -mh * .2 * math.sin(math.pi * p); sy *= 1 + .06 * math.sin(2 * math.pi * p)
        mm = m.resize((round(m.width * (2 - sy)), round(m.height * sy)), Image.LANCZOS)
        place(f, mm, mx + (m.width - mm.width) / 2, my + (m.height - mm.height) + dyh, 1)
        d = ImageDraw.Draw(f); d.text((70 if ph else 80, H - 42), 'Sample orders, names and numbers shown.', font=note, fill=SUB)
        return f.convert('RGB')

    return W, H, frame

def run(mode):
    W, H, frame = build(mode); n = 'phone' if mode == 'p' else 'wide'; VW, VH = (864, 1080) if mode == 'p' else (1440, 810)
    frame(0).save(A + f'one-place-{n}.webp', quality=82, method=6)
    if ARGS.stills:
        for t in (0, 1.4, 3.0, 4.0, 5.0, 5.9): frame(t).resize((VW // 2, VH // 2)).save(f'/tmp/op_{n}_{t}.jpg', quality=85)
        return
    op = f'/tmp/opener_{n}.mp4'
    f = subprocess.Popen(['ffmpeg', '-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                          '-vf', f'scale={VW}:{VH}:flags=lanczos', '-c:v', 'libx264', '-crf', '16', '-preset', 'medium', '-pix_fmt', 'yuv420p', op], stdin=subprocess.PIPE)
    for i in range(round(T2 * FPS)): f.stdin.write(frame(i / FPS).tobytes())
    f.stdin.close(); assert f.wait() == 0
    src = OLD[mode]; tmp = ARGS.old_phone if mode == 'p' else ARGS.old_wide
    if not tmp:  # the old cut, straight from git, so a rerun starts from it and not from this script's output
        tmp = f'/tmp/old_{n}_{ARGS.old_rev}.mp4'
        with open(tmp, 'wb') as fh: subprocess.check_call(['git', 'show', f'{ARGS.old_rev}:{src}'], stdout=fh)
    fc = (f'[1:v]trim={OLD_FROM}:{OLD_TO},setpts=PTS-STARTPTS[b];[0:v]settb=AVTB,fps={FPS}[a];[b]settb=AVTB,fps={FPS}[b2];'
          f'[a][b2]xfade=transition=fade:duration={XF}:offset={T2 - XF},format=yuv420p[v]')
    subprocess.check_call(['ffmpeg', '-y', '-v', 'error', '-i', op, '-i', tmp, '-filter_complex', fc, '-map', '[v]', '-c:v', 'libx264', '-crf', '23', '-preset', 'slow',
                           '-color_range', 'tv', '-movflags', '+faststart', '-an', src])
    lw, lh = (600, 750) if mode == 'p' else (960, 540)
    subprocess.check_call(['ffmpeg', '-y', '-v', 'error', '-i', src, '-vf', f'fps=12,scale={lw}:{lh}:flags=lanczos', '-c:v', 'libwebp_anim', '-lossless', '0',
                           '-q:v', '55', '-compression_level', '6', '-loop', '0', '-an', A + f'one-place-{n}-loop.webp'])

for mode in ('p', 'w'):
    run(mode)
