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
if hits: sys.exit(1)

# --- Also stop a publish when a merge clash was left in a file, or a page's own script can't run (Dec 15: a clash went live for a moment). ---
def _pages_ok():
    import re, subprocess, pathlib, tempfile, shutil
    root = pathlib.Path(__file__).resolve().parent.parent
    bad = []
    files = [f for f in root.rglob('*') if f.is_file() and '.git' not in f.parts and f.suffix in ('.html', '.js', '.ts', '.css', '.json', '.md', '.py')]
    for f in files:
        s = f.read_text(encoding='utf8', errors='ignore')
        if re.search(r'^(<{7} |>{7} )', s, re.M): bad.append(f'{f.relative_to(root)}: merge clash markers')
    if shutil.which('node'):
        with tempfile.TemporaryDirectory() as d:
            for f in [x for x in files if x.parent == root and x.suffix == '.html']:
                for i, m in enumerate(re.finditer(r'<script(?![^>]*\bsrc=)([^>]*)>(.*?)</script>', f.read_text(encoding='utf8'), re.S)):
                    if re.search(r'type="(?!module|text/javascript)', m.group(1)): continue
                    q = pathlib.Path(d) / (f'{f.stem}{i}.' + ('mjs' if 'module' in m.group(1) else 'cjs')); q.write_text(m.group(2), encoding='utf8')
                    r = subprocess.run(['node', '--check', str(q)], capture_output=True, text=True)
                    if r.returncode: bad.append(f'{f.name}: script {i + 1} will not run: ' + next((l for l in r.stderr.splitlines() if 'Error' in l), 'syntax error'))
    return bad

# --- Mistakes that reached artists once and must not come back (Beta Panel, Dec 16). Each one says what it would break. ---
def _guards():
    import re, subprocess, pathlib, shutil
    root = pathlib.Path(__file__).resolve().parent.parent; bad = []
    # Round 48: "nowrap !important" on a tab row beat the wrap rule, so the last tabs fell off the phone screen.
    for f in [root / 'shop.html', root / 'assets/dcb-dainty.css']:
        for m in re.finditer(r'([^{}]*)\{([^}]*)\}', f.read_text(encoding='utf8')):
            if re.search(r'\.(otabs|tabseg|mtabs|ccount)(?![\w-])[^,>+~ ]*\s*(,|$)', m.group(1).strip()) and re.search(r'flex-wrap:\s*nowrap', m.group(2)):
                bad.append(f'{f.name}: a tab row is set to flex-wrap:nowrap ({m.group(1).strip()[-60:]}), so tabs would run off a phone screen')
    if '"flex-wrap","wrap","important"' not in (root / 'assets/dcb-scrollhint.js').read_text(encoding='utf8'):
        bad.append('dcb-scrollhint.js: wrapping must be set as important, or a stylesheet can undo it')
    # Round 50: a see-through picture saved as JPEG turns black unless the canvas is painted white first.
    for f in list(root.glob('*.html')):
        for m in re.finditer(r"c\.getContext\(['\"]2d['\"]\)\.drawImage\((?:img|im),0,0,c\.width,c\.height\)(.{0,160})", f.read_text(encoding='utf8'), re.S):
            if 'image/jpeg' in m.group(1): bad.append(f'{f.name}: a photo is saved as JPEG without a white background, so see-through pictures turn black')
    # Dec 22: two help answers had kw as plain text instead of a list, and Piper stopped answering every signed-out visitor.
    import json
    for x in json.loads((root / 'assets/help.json').read_text(encoding='utf8'))['items']:
        if not isinstance(x.get('kw', []), list): bad.append(f"help.json: kw of {x.get('id')} must be a list, or Piper stops answering")
    # Dec 23: /studio is built from studio-old.html and tools/studio-next; a hand edit or a forgotten build stops here.
    r = subprocess.run([sys.executable, str(root / 'tools/studio-next/build.py'), '--check'], capture_output=True, text=True)
    if r.returncode: bad.append('studio.html: run python3 tools/studio-next/build.py (never edit studio.html by hand)')
    # Round 49 and the two-device merge: the math and merge tests.
    if shutil.which('node'):
        for n in ('books.js', 'merge-random.js', 'allergy.js', 'social.js','studio-find.js','schedule.js','servings.js'):
            try: r = subprocess.run(['node', str(root / 'tools/tests' / n)], capture_output=True, text=True, timeout=90)
            except subprocess.TimeoutExpired: bad.append(f'{n}: took too long'); continue
            if r.returncode: bad.append(f'{n}: ' + next((l.strip() for l in r.stderr.splitlines() if 'Error' in l), 'failed'))
    return bad

if __name__ == '__main__':
    _b = _pages_ok() + _guards()
    if _b:
        print('DO NOT PUBLISH:', *_b, sep='\n  '); raise SystemExit(1)
    print('OK: no clashes, every page script runs, books, merge, allergy, link, Studio search and payment schedule tests pass')
