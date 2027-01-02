#!/usr/bin/env python3
"""Makes assets/fonts/dcb-dollar.woff2: one clean dollar sign for prices set in Playfair Display.
Playfair's own $ has two thin lines and almost no room on its right, so it ran into the first number ($640).
This one is Playfair's S (Open Font License) with a single line and its own space on the right. It holds nothing but the $.
Run: python3 tools/fonts/dollar.py path/to/playfair-display-latin-500-normal.woff2   (needs fonttools and brotli)
Used as the first name in the title font lists: "DCB Dollar","Playfair Display",... """
import sys, os
from fontTools.ttLib import TTFont
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
src = TTFont(sys.argv[1]); gs = src.getGlyphSet(); S = src.getBestCmap()[ord('S')]
b = BoundsPen(gs); gs[S].draw(b); x0, y0, x1, y1 = b.bounds
k, left, right = .94, 48, 100                      # size of the S, room before, room after
pen = TTGlyphPen(None); dx = left - x0 * k; dy = 14
gs[S].draw(TransformPen(pen, (k, 0, 0, k, dx, dy)))
w = (x1 - x0) * k; mid = left + w / 2; h = 19      # half the line's width
top, bot = y1 * k + dy, y0 * k + dy
for a, z in ((top - 30, top + 92), (bot - 92, bot + 30)):   # a short line above and below, so the S stays open and easy to read
    pen.moveTo((round(mid - h), round(a))); pen.lineTo((round(mid - h), round(z))); pen.lineTo((round(mid + h), round(z))); pen.lineTo((round(mid + h), round(a))); pen.closePath()
adv = round(left + w + right)
empty = TTGlyphPen(None).glyph()
fb = FontBuilder(src['head'].unitsPerEm, isTTF=True); fb.setupGlyphOrder(['.notdef', 'dollar']); fb.setupCharacterMap({36: 'dollar'})
fb.setupGlyf({'.notdef': empty, 'dollar': pen.glyph()}); fb.setupHorizontalMetrics({'.notdef': (500, 0), 'dollar': (adv, left)})
hh = src['hhea']; fb.setupHorizontalHeader(ascent=hh.ascent, descent=hh.descent); fb.setupNameTable({'familyName': 'DCB Dollar', 'styleName': 'Regular', 'licenseDescription': 'SIL Open Font License 1.1'})
fb.setupOS2(sTypoAscender=hh.ascent, sTypoDescender=hh.descent, usWinAscent=max(hh.ascent, 0), usWinDescent=abs(hh.descent)); fb.setupPost()
fb.font.flavor = 'woff2'; out = os.path.join(os.path.dirname(__file__), '../../assets/fonts/dcb-dollar.woff2'); fb.save(out); print('saved', os.path.getsize(out), 'bytes, width', adv)
