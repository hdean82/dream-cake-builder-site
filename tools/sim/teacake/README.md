# Teacake test scripts
Run from the repo folder, with `python3 -m http.server 8130` running and `NODE_PATH=$(npm root -g)`. Nothing here sends a real request.
- `node tools/sim/teacake/shot.js OUT 390x844 "shop=demo&tpl=teacake" cards` (or `pages`): pictures plus overflow, missing photos and errors.
- `node tools/sim/teacake/click.js chromium`: clicks through tabs, arrows, photo viewer, price, order link and sign-up on phone and computer.
- `node tools/sim/teacake/edge.js chromium 390 844 OUT [empty,one,three,long,dark,cookie,closed,noform,full]`: made-up shops with odd data, checks contrast and overflow.
- `node tools/sim/teacake/same.js FOLDER_WITH_OLD_SITE_HTML classic,soft`: other templates look the same as before.
- `node tools/sim/teacake/a11y.js sizes OUT` (or `dark`, `keys`): 200% zoom, small and sideways phones, forced dark mode, keyboard order and spoken names.
- `node tools/sim/teacake/blank.js chromium OUT`: blank answers, Back button, treat shop, long name, the Menu word, at 390, 820 and 1280.
- `node tools/sim/teacake/lone.js OUT`: 1 to 12 photos, no photo left alone at the side of the last row, and heading levels.
