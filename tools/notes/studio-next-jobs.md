# Studio: Next Jobs (Dec 23)

For the next Studio chat. Read the Studio line in CLAUDE.md first, then this. Job 2 and part of job 6 are done (see each).

## START HERE (Dec 24): SIX FIXES, owner said yes to make and publish them. Nothing coded yet
They come from an outside code review. Each point was checked against the real code first; its file names were partly wrong, the ones here are right. Everything else in that review: leave alone (owner). After these are live: declutter the Decor and Effects screens (ask the owner what bothers them there first).
1. HEART CAKES, the big one. piper.js, aiTurn(u,t): a heart uses the round formula, so side pieces land too near the middle. Measured, asked for / seen now / with heartAngle(u*heartWall().flat): .4/.26/.42, .6/.37/.67, .8/.50/.90, .92/.63/.98. The last one is the review's idea; better is to solve for the angle whose seen x (cos(a)*shapeK('heart')(a), widest is 1) equals u, on the front side of the heart. aiTurn gives whole degrees with 90 at the front, positive u = right = smaller angle. Also used by aiLoose, pearl strands and sprays. names.js reaches it through clear(). Look at strands on hearts too: about 3% of the strand measured inside the cake, not seen in the picture.
2. STILL TO ADD list. keep.js, aiLeft: a piece whose iv covers more than one number counts as enough (99), the way aiMissing in piper.js already does.
3. HER SECOND LOOK. keep.js, aiDraftFit: strip order becomes alternatives, tall, size, centered, color, where, at. Check that parts still go first.
4. FOLDED BLANKETS. parts.js, end of ppPanel: skip p.rx when p.fold is set. Found by reading, not drawn yet: make a before and after picture first.
5. WIDE, THIN FIGURES. x.fw is the larger of width and depth, so each figure is a circle in figStand (figures.js). Also keep the depth (fd) and keep them apart as boxes or ovals. Measured in aiFitSizes (the swap in build.py near line 192), not in aiDrawn. Mind the turn (rot, spin) of each figure. Old saved cakes have no fd: fall back to fw.
6. RECOLORED FIGURES. pieces.js, AUTO_TINT grows until the page closes: cap at 40, dispose the oldest materials and their own map. Never dispose the model's own map (a material without a map of its own shares nothing, but check), and keep the null entries working.
Tests: add checks for each to names.js, kept.js and figures.js (lib.js opens window.__names, __kept, __fit). Then build.py, names.js, spots.js, and all Studio checks; pictures at 1280 and 390; check-names.py; publish; check live. No edge function changes, no paid test.
Looked at and left alone: strand step between tiers (already there), sketch cleanup (disposeGroup does it at every redraw), board sprinkles guard (cannot hang), curved board words (6.14 became 6.17 inches), bigger first size for figures, gold frame depth, other caches, cut-short answers (all 7 reads in the last day finished), photo boxes and photo colors (a paid test, later, only if the owner asks).

## Where this comes from
The owner asked for three random cakes from their own gallery (PC055, PC130, PC214), run through the live Studio with no edits by us. All three have a famous character on top. Cost 32.5 cents: 12.2, 13.0 and 7.3. The first pays for storing her instructions; PC130 needed two second looks. Live then: page from commit fe21d7d, cake-from-photo version 86. The owner has the answers and pictures; they are not in this public repo (names on cakes).

## What worked
Tier count, sizes and main colors on all three. Names and board words spelled right in every reading. Flowers and roses on their spots. Jeweled flower border, brick, blank gold frame, board trims. No character was built out of parts, and the two finished without a second look named theirs as missing. The second look on PC130 brought back the lost board words and moved the towers off the name.

## The plan, in order (fix for every cake, never for one)
1. NOTHING IS CUT OFF WITHOUT A WORD: DONE Dec 24 (history.md). All limits live in tools/studio-next/keep.js. Test: kept.js.
2. STAND-INS FOR CHARACTERS: DONE (owner's rule, Dec 23). A figure she cannot make leaves its spot empty and is named as missing. Near matches from the library are listed, never ticked. Test: tools/sim/studio/honest.js.
3. BOARD WORDS STAY ON THE BOARD: DONE Dec 24, with names on heart cakes (history.md, NAMES YOU CAN READ). Test: names.js.
4. LEAVES. Fondant Leaves draws a sprig of three. Add one single long leaf and one monstera leaf with cut holes. Both showed up often here.
   NEXT, owner said yes Dec 24, nothing coded. Plan:
   - New file tools/studio-next/leaves.js, added beside names.js in build.py. Two pieces: longleaf (Long Leaf, about 2.6 inches, folded along its middle vein) and monstera (Monstera Leaf, about 2 inches, open splits at the edge and small holes by the middle vein). Copy how beadcoin in more.js adds its piece, icon (di) and place in DECOR_CATS; put them in flowers and jungle.
   - side 'face', layouts band, cascade, cluster, crown, scatter, so aiPlace puts each on its own spot. Both must take the color asked for, metals too (METALS).
   - Let a leaf keep an angle: "turn" on a spot, saved on the piece and added to RT where side pieces are drawn. No angle given: a small random one.
   - Piper gets the names by herself (aiOpts). cake-from-photo still says tropical plants are jungleplant and a leaf is built by hand, so it needs one line for these two, then a deploy.
   - Test: new leaves.js on side, top, board and heart, in several colors; look at pictures.
   - Found while reading: Fondant Leaves always draws green (fondantLeafParts uses dm.leaf() and ignores the color), so fall leaves in themes look green in the code. Fixing it changes saved cakes: ask the owner first.
5. FIGURES IN THE COLOR SHE ASKED FOR. The towers were asked for in lavender three times and stayed white and pink, because autoTint leaves figures of several colors alone. Let a clear request for one color win.
6. LOOKS THAT CAME OUT WRONG. Done Dec 23: painted leaf veins (stencil tropical) and several soft colors on one tier (stencil color2 and color3). Still open: Sand on a ledge came out as chunky rocks in front only: needs fine crumbs all the way around. The rope border at the foot of the purple tier hardly shows: find out why. Tall separate sticks around a tier (bamboo, logs) do not exist. A plaque with a scalloped edge does not exist. A braid made of parts looks like bent pipe.
7. TEST TOOL. real.js stops too early: it does not wait for a second look that starts late, so its cost and picture can be wrong. Make it wait until Piper Is Double-Checking is gone, and count every call.

8. AFTER THE GOLD AND BLACK CAKE (Dec 24): done, see history.md, RIGHT THE FIRST TIME. Next: read the log line leftOut after a few real cakes. If it is often not empty, her rules still need work, even though the Studio fills the gap.

9. CUSTOMERS SEE PIPER: DONE Dec 24 (history.md, CUSTOMERS NEVER MEET PIPER). Test: customer.js. The artist menu is hidden from customers too (owner yes, Dec 24).

## Where it stands (Dec 24)
The visual fixes are LIVE (gold 1.7, soft shadows on phones; history.md, STUDIO, VISUAL FIXES). Waiting on the owner's iPhone test: does the cake turn smoothly, do the shadows look right when the finger lifts, is the white board too gray. Jobs 1, 3 and 9 are done; ask the owner which is next (4, 5 or 6). On hold: the tap-to-upload topper and frame slot, and the Gemini split. Split and half-and-half cakes come last.

## Running the checks (free)
In the repo folder: python3 -m http.server 8765. Then, in tools/sim/studio, three at a time, with 1280 900 and 390 844 after the name: figures, fine, counted, learn, spots, idea, deep, full, polish, honest, swapin, kept, customer, names (add boards or hearts), and next (add steps, pieces or menu). words takes only a width; learn-fn and script take nothing. Set NODE_PATH=$(npm root -g), ESBUILD=<esbuild>, DRACO=<folder, see lib.js>, and NODE_USE_ENV_PROXY=1 for script. Do not set OUT for idea.js. next.js leaves next-*-sketch.jpg in its folder: delete them, never publish them. On a slow machine fine, honest and words can run out of time: run them again alone before believing a BAD. While the site is closed, check the live page at /studio?attach=1 (same file, plain customer screens).

## Rules for this work
- No paid test without the cost and the owner's yes. Playing kept answers back is free (AGAIN=1).
- The relay cake-compare is switched off. Open it only for an approved test: one-time word, a few minutes, a call limit, then off again.
- Waiting on the owner: whether marble, denim, animal prints and similar finishes may be brightened (saved cakes would look different); their own iPhone test. Not checked: a real iPhone, Safari.
