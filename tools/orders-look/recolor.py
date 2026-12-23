"""One-time recolor used for the Violet look in Orders (Dec 23, 2026): pinks and plums become violet, creams become white.
Greens, ambers and the reds that mean Overdue or Delete stay. Never touches the invoice, quote, label or card styles a customer sees.
  python3 tools/orders-look/recolor.py            (ONE TIME ONLY, already run)
It rewrites the <style> blocks of shop.html and writes assets/dcb-orders-base.css from assets/dcb-dainty.css (which other pages still use)."""
import re, colorsys, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
FIX = {'c12c7e':'6d4bb5','9a1b5f':'5f3fa6','a3195b':'5f3fa6','a01e65':'5f3fa6','9c1f62':'5f3fa6','4b103d':'221d29','79536e':'625c6b','fff4ed':'ffffff','fffaf5':'ffffff',
       'eed3e3':'e9e5ee','fde3f0':'f2effa','a3324f':'a23c62','2f1a2a':'221d29','2e1029':'221d29'}
def one(h):
    a = ''
    if len(h) in (3, 4): h = ''.join(c * 2 for c in h)
    if len(h) == 8: h, a = h[:6], h[6:]
    if h in FIX: return FIX[h] + a
    r, g, b = (int(h[i:i+2], 16) / 255 for i in (0, 2, 4)); H, L, S = colorsys.rgb_to_hls(r, g, b); H *= 360
    if S and 285 <= H <= 344:
        S *= .22 if L < .28 else .5 if L > .8 else .6; H = 262
    elif S and 8 <= H <= 45 and L > .965: H, S, L = 262, .3, (1 if L > .975 else .98)
    else: return None
    return ''.join('%02x' % round(v * 255) for v in colorsys.hls_to_rgb(H / 360, L, S)) + a
def css(t): return re.sub(r'#([0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})\b(?![^{};]*\{)', lambda m: '#' + (one(m[1].lower()) or m[1]), t)
def size(m):
    v = float(m[2]); v = 15 if v <= 13.2 else 16 if v < 15 else 17 if v <= 16 else 18 if v == 17 else v
    return m[1] + ('%g' % v) + 'px'
def kind(t):
    """Playfair for titles, Source Sans for reading, bigger small print, 6px corners (no pills)."""
    t = re.sub(r'(font-size:|font:(?:italic )?(?:\d{3} )?)([\d.]+)px', size, t)
    t = re.sub(r'(?:var\(--serif,)?Fraunces,(?:Georgia,)?serif\)?', 'var(--dsp)', t)
    t = re.sub(r'\bInter,(?:system-ui,|Arial,)?sans-serif', 'var(--rd)', t)
    t = re.sub(r'(var\(--dsp\)[^{}]*?font-weight:)600', r'\g<1>500', t); t = re.sub(r'font:600 ([^;}]*var\(--dsp\))', r'font:500 \1', t)
    return re.sub(r'(?<=border-radius:)(\d+)px(?=[;}!])', lambda m: '6px' if int(m[1]) > 6 else m[0], t)
KEEP = re.compile(r'\.doc\b|\.dtable|\.cakecard|\.cc[a-z]+\{|\.lbl[a-z]|@media print|\.dtop|\.dmeta|\.sheet')
def keepline(l): return bool(KEEP.search(l))
if __name__ == '__main__':
    if 'dcb-orders.css' in (R / 'shop.html').read_text(): raise SystemExit('Already done on Dec 23, 2026. Do not run again: it would make the letters bigger twice.')
    p = R / 'shop.html'; L = p.read_text().split('\n'); on = False; n = 0; FIRST = '--dsp:' not in p.read_text()
    for i, l in enumerate(L):
        if i > 1435 and i < 9700: continue          # scripts: emails, invoices and saved defaults live there
        if '<style' in l: on = True
        if on and not keepline(l):
            k = css(l); k = kind(k) if FIRST and '.sw2' not in l else k; n += k != l; L[i] = k
        if '</style>' in l: on = False
    p.write_text('\n'.join(L)); print('shop.html lines changed', n)
    d = (R / 'assets/dcb-dainty.css').read_text()
    (R / 'assets/dcb-orders-base.css').write_text('/* Built by tools/orders-look/recolor.py from dcb-dainty.css. Orders only; change dcb-orders.css, not this file. */\n' + kind(css(d)))
