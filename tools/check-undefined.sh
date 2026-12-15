#!/bin/bash
# Finds code that calls something that doesn't exist (a button that silently does nothing). Run it after Studio or Orders edits.
# Needs npm the first time. Names shared between scripts on a page (DCBAuth, DCBQR, DCBGuard, PiperHelp, go, navDepth) are expected and left out.
set -e; root=$(cd "$(dirname "$0")/.." && pwd); d=${TMPDIR:-/tmp}/dcb-lint; mkdir -p "$d"; cd "$d"; rm -f lint_*
[ -d node_modules/eslint ] || npm i eslint@9 globals --silent >/dev/null 2>&1
python3 - "$root" <<'P'
import re,glob,os,sys
for f in glob.glob(sys.argv[1]+'/*.html'):
    t=open(f,encoding='utf8').read();b=os.path.basename(f)[:-5]
    for i,m in enumerate(re.finditer(r'<script(?![^>]*\bsrc=)([^>]*)>([\s\S]*?)</script>',t)):
        if 'json' in m.group(1) or 'importmap' in m.group(1): continue
        open(f'lint_{b}_{i}.{"mjs" if "module" in m.group(1) else "js"}','w').write('\n'*t[:m.start(2)].count('\n')+m.group(2))
for f in glob.glob(sys.argv[1]+'/assets/*.js'):
    if '.min.' not in f: open('lint_asset-'+os.path.basename(f),'w').write(open(f,encoding='utf8').read())
P
cat > eslint.config.mjs <<'C'
import g from 'globals';
const r={'no-undef':'error'};
export default [{files:['lint_*.js'],languageOptions:{sourceType:'script',ecmaVersion:2024,globals:g.browser},rules:r},{files:['lint_*.mjs'],languageOptions:{sourceType:'module',ecmaVersion:2024,globals:g.browser},rules:r}];
C
out=$(npx eslint 'lint_*' 2>&1 | awk '/^\//{f=$0;next}/no-undef/{print f" "$0}' | sed -E 's#.*/lint_##; s/ +/ /g; s/no-undef//' | grep -vE "'(DCBAuth|DCBQR|DCBGuard|PiperHelp|go|navDepth)'" || true)
if [ -n "$out" ]; then echo "MISSING CODE:"; echo "$out"; exit 1; fi; echo "OK: nothing calls missing code"
