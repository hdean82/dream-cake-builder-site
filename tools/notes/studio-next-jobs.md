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

## Rules for this work
- No paid test without the cost and the owner's yes. Playing kept answers back is free (AGAIN=1).
- The relay cake-compare is switched off. Open it only for an approved test: one-time word, a few minutes, a call limit, then off again.
- Waiting on the owner: whether marble, denim, animal prints and similar finishes may be brightened (saved cakes would look different); their own iPhone test. Not checked: a real iPhone, Safari.
