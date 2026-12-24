# Studio: Visual Fixes Waiting for a Yes (Dec 24)

For the next Studio chat. BUILT AND TESTED, NOT LIVE. The edits are only in tools/notes/studio-visuals.patch: studio-old.html, studio.html and shine.js on main are still the old ones.

## What the owner asked for
Edit only the source files, never studio.html. Show the exact diff before rebuilding (done, in chat). Keep the white and soft lavender background, the step ruler (#nxFoot), the logo strength (10% Photo, 16% AI pictures) and the disclaimer as they are.

## The open question
The owner asked for paintsequin2 at 1.22 so gold stays warm and bright. Measured, 1.22 does the opposite. Gold #d4ad74 on a phone, average color:
- Live now (1.5): 188 160 111
- 1.22, as asked, and what the patch holds: 174 145 96, about 8% darker and browner
- 1.5 with the new metal and roughness: 186 158 108
- 1.7 with the new metal and roughness: 193 165 116, closest to a smooth gold tier. Recommended.
The owner has NOT answered. Do not pick for them, and do not rebuild or publish before they do.

## What the patch does
- tools/studio-next/shine.js: paintsequin2 1.5 to 1.22; every sequin texture metalness .55 to .58 and roughness .24 to .22; sanding sugar keeps a clear coat of at least .18; glints on dark sugar 2.3 to 2.7 (10 to 15% more bright dots, a small change).
- studio-old.html: soft crease shading on screens under 900 px, 70% of the computer's strength and size, only on a still cake (not while touched, turning, gliding or making theme pictures). aoMap and aoLay lay it over the normal picture and leave out the floor. Simply switching useAO on made the floor shadow jump each time a finger lifted. Crevice Depth now works on phones.
- skin.js and skin.css: no change needed. Five cakes on 375x667, 390x844 and 430x932: nothing cut off, tightest gap 16 px, at least 244 px above the ruler.

## Checked
All 31 Studio checks passed on a test build of the patch with 1.22. 1.5 and 1.7 were only drawn and measured. Known: the white cake board looks slightly grayer on phones. Not checked: a real iPhone (does it still feel smooth?), Safari.

## When the owner answers
1. git apply tools/notes/studio-visuals.patch. For another gold, change paintsequin2:1.22 in shine.js.
2. python3 tools/studio-next/build.py
3. In the repo folder: python3 -m http.server 8765. Then, in tools/sim/studio, three at a time: figures, fine, counted, learn, learn-fn, spots, words, idea, script, deep, next, full, polish, honest, swapin (.js; width and height after the name, 1280 900 and 390 844). Set NODE_PATH=$(npm root -g). ESBUILD (path to an esbuild program) is for the server checks such as learn-fn.js; DRACO is explained in lib.js. HTML=<file> tests a page other than studio.html.
4. python3 tools/check-names.py, commit, pull with rebase, push. Check that the live page is the new one.
5. Add public.fix_history rows, move this note to history.md, delete both studio-visuals files, and fix the Handoff line.
