"""Studio answers in assets/help.json: on the shelf ("held") while the Studio is held back, or back in use ("items").
Everything that reads help.json (Ask Piper, the Help page, support-draft) uses items only. In the Studio itself Piper
also reads held, so she can still help the team there.
When the Studio opens: python3 tools/studio-help.py --open, then set STUDIO_HELD = false in assets/piper-help.js and empty HIDE in help.html."""
import json, sys, pathlib
P = pathlib.Path(__file__).resolve().parent.parent / 'assets/help.json'
if '--open' not in sys.argv: sys.exit(__doc__)
d = json.loads(P.read_text(encoding='utf8')); held = d.pop('held', []); by = {x['id']: x for x in held}
d['items'] = [by.pop(x['id'], x) for x in d['items']] + list(by.values())
P.write_text(json.dumps(d, ensure_ascii=False, indent=1) + '\n', encoding='utf8'); print(len(held), 'answers back in use')
