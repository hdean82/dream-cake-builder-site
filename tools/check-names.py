#!/usr/bin/env python3
"""Owner's rule (Dec 14, 2026): the other baking app's name never appears anywhere on Dream Cake Builder.
Not in pages, code comments, file names, help answers, emails, AI prompts or notes.
Run before every publish and in every test round:  python3 tools/check-names.py
It prints each place found and exits 1, or prints OK. The name is built from parts so this file passes too."""
import os, re, sys
WORDS = ['bake' + r'[\W_]*' + 'genie', 'casti' + 'ron']
rx = re.compile('|'.join(WORDS), re.I)
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
hits = []
for d, dirs, files in os.walk(root):
    dirs[:] = [x for x in dirs if x not in ('.git', 'node_modules')]
    for f in files:
        p = os.path.join(d, f); rel = os.path.relpath(p, root)
        if rx.search(rel): hits.append((rel, 0, 'file name'))
        try: s = open(p, 'rb').read().decode('utf8', 'ignore')
        except OSError: continue
        for m in rx.finditer(s): hits.append((rel, s.count('\n', 0, m.start()) + 1, s[max(0, m.start()-40):m.end()+40].replace('\n', ' ')))
for h in hits: print('%s:%s  %s' % h)
print('FOUND %d' % len(hits) if hits else 'OK: no other baking app named anywhere')
sys.exit(1 if hits else 0)
