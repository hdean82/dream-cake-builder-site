# Studio: Next Jobs (Dec 23)

For the next Studio chat. Read the Studio line in CLAUDE.md first, then this. Job 2 and part of job 6 are done (see each).

## Where this comes from
The owner asked for three random cakes from their own gallery (PC055, PC130, PC214), run through the live Studio with no edits by us. All three have a famous character on top. Cost 32.5 cents: 12.2, 13.0 and 7.3. The first pays for storing her instructions; PC130 needed two second looks. Live then: page from commit fe21d7d, cake-from-photo version 86. The owner has the answers and pictures; they are not in this public repo (names on cakes).

## What worked
Tier count, sizes and main colors on all three. Names and board words spelled right in every reading. Flowers and roses on their spots. Jeweled flower border, brick, blank gold frame, board trims. No character was built out of parts, and the two finished without a second look named theirs as missing. The second look on PC130 brought back the lost board words and moved the towers off the name.

## The plan, in order (fix for every cake, never for one)
1. NOTHING IS CUT OFF WITHOUT A WORD. Only the first 12 kinds of decoration on a tier are kept; PC130 had 13, and number 13 was the words on the board. Two places, change both: aiPlace in tools/studio-next/piper.js, and the build step in studio-old.html (a swap in build.py; the old page stays as it is). Raise the limit, place words and figures first, and join pieces that differ only in color. Test: a made-up tier with 20 kinds.
2. STAND-INS FOR CHARACTERS: DONE (owner's rule, Dec 23). A figure she cannot make leaves its spot empty and is named as missing. Near matches from the library are listed, never ticked. Test: tools/sim/studio/honest.js.
3. BOARD WORDS STAY ON THE BOARD. When the second look adds words it leaves out that they go on the board, so they landed on the tier. Let "add" and "move" carry the board, and check against the inventory. Goes with the open bug of board words being too small.
4. LEAVES. Fondant Leaves draws a sprig of three. Add one single long leaf and one monstera leaf with cut holes. Both showed up often here.
5. FIGURES IN THE COLOR SHE ASKED FOR. The towers were asked for in lavender three times and stayed white and pink, because autoTint leaves figures of several colors alone. Let a clear request for one color win.
6. LOOKS THAT CAME OUT WRONG. Done Dec 23: painted leaf veins (stencil tropical) and several soft colors on one tier (stencil color2 and color3). Still open: Sand on a ledge came out as chunky rocks in front only: needs fine crumbs all the way around. The rope border at the foot of the purple tier hardly shows: find out why. Tall separate sticks around a tier (bamboo, logs) do not exist. A plaque with a scalloped edge does not exist. A braid made of parts looks like bent pipe.
7. TEST TOOL. real.js stops too early: it does not wait for a second look that starts late, so its cost and picture can be wrong. Make it wait until Piper Is Double-Checking is gone, and count every call.

8. AFTER THE GOLD AND BLACK CAKE (Dec 24): done, see history.md, RIGHT THE FIRST TIME. Next: read the log line leftOut after a few real cakes. If it is often not empty, her rules still need work, even though the Studio fills the gap.

9. CUSTOMERS SEE PIPER: DONE Dec 24 (history.md, CUSTOMERS NEVER MEET PIPER). Test: customer.js. Open, ask the owner: on ?attach=1 a customer can still open the whole artist menu (Orders, Customers, Settings), which leads to our own pages.

## Where it stands (Dec 24)
The visual fixes are LIVE (gold 1.7, soft shadows on phones; history.md, STUDIO, VISUAL FIXES). Waiting on the owner's iPhone test: does the cake turn smoothly, do the shadows look right when the finger lifts, is the white board too gray. Job 9 is done; job 1 (nothing is cut off without a word) is the next one offered. Ask first. On hold: the tap-to-upload topper and frame slot, and the Gemini split. Split and half-and-half cakes come last.

## Running the checks (free)
In the repo folder: python3 -m http.server 8765. Then, in tools/sim/studio, three at a time, with 1280 900 and 390 844 after the name: figures, fine, counted, learn, spots, idea, deep, full, polish, honest, swapin, customer, and next (add steps, pieces or menu). words takes only a width; learn-fn and script take nothing. Set NODE_PATH=$(npm root -g), ESBUILD=<esbuild>, DRACO=<folder, see lib.js>, and NODE_USE_ENV_PROXY=1 for script. Do not set OUT for idea.js. next.js leaves next-*-sketch.jpg in its folder: delete them, never publish them. On a slow machine fine, honest and words can run out of time: run them again alone before believing a BAD. While the site is closed, check the live page at /studio?attach=1 (same file, plain customer screens).

## Rules for this work
- No paid test without the cost and the owner's yes. Playing kept answers back is free (AGAIN=1).
- The relay cake-compare is switched off. Open it only for an approved test: one-time word, a few minutes, a call limit, then off again.
- Waiting on the owner: whether marble, denim, animal prints and similar finishes may be brightened (saved cakes would look different); their own iPhone test. Not checked: a real iPhone, Safari.
