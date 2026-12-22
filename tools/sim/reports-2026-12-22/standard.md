# The 20 Standard Templates: Type and QA Report

**Verdict:** No function failed in the parts tested. The faults are visual: one invisible label, cut-off names, stretched label bars, three artist paragraphs that are hard to read, and heroes that do not line up.

**How it was checked:** all home and inner sheets for 20 templates; 820 px home originals of 12; full-size crops; live browser. CSS lives in `tools/sig/*.css` and is built into `site.html`; both are given where known. Proof pictures: `sim/work/standard-eye/` (c1 to c4, t1 to t3, q1, q2, m1 to m4).

## BROKEN

**1. Modern, home, 390, 820 and 1280: the photo counts under the four category tiles are invisible.**
- Saw: "10 photos" is near-black on the black band (q1, q2).
- Proof: computed text #111 at 72% on #111, contrast 1.00. Same in all four tiles, and seen in the stored shots and again live.
- Cause: a Dec 22 fix is aimed at the wrong tag. `50-bold.css:199` (`site.html:1068`) styles `.tile :is(span,.muted)`, but the count is a `<small>`.
- Fix: add `small` to that list.

## LOOKS WRONG

**2. Berry, Citrus, Editorial, Modern, Minimal, every page, 1280: the big footer name has its tails cut off.**
- Saw: the bottoms of "g" and "y" are sliced flat (c3). Bubblegum shares the rule but its font fits. Not cut on Berry at 390.
- It also starts at x=20 while the rest of the footer starts at x=90.
- Fix: `50-bold.css:19` (`site.html:888`): raise line-height .95 to about 1.15, or add .2em bottom padding. Match the left edge to the page margin.

**3. Retro, Citrus, Vintage, inner pages, 1280 (shorter on phone): the small label becomes a full-width bar.**
- Saw: "FAQ" in a 1,096 px bar. On Retro the bar is tilted and touches the heading (c4).
- Modern has the same fault only on "Get First Dibs" (q1). Its page heads are right because it sets `align-self:flex-start`.
- Cause: the label stretches inside a flex column. `inline-block` has no effect there.
- Fix: add `align-self:flex-start` at `30-batch3.css:34`, `40-batch4.css:29`, `40-batch4.css:54`. Check Modern's sign-up block separately.

**4. Retro, Vintage, Marble, home, all widths: the Meet the Artist paragraph is set in a headline font.**
- Saw: Retro in Lobster script, with the label in all-capital script; Vintage in heavy Abril Fatface; Marble in Cinzel, which has no true lowercase, so five lines read as capitals (q1).
- Proof: computed fonts at 19 px. Cocoa uses DM Serif Display and is heavy but readable.
- Fix: `site.html:291` gives this paragraph `var(--hfont)`. Use `var(--font)` for these three.

**5. Hero lines that do not share an edge.**
- Minimal 1280: label starts at 457, headline 90, paragraph 380, buttons 491. At 390 the text is left but the buttons are indented.
- Marble 390 and 1280: headline and paragraph centered; label and buttons left. `site.html:1070` centers the buttons only for `hr-center`/`hr-text`, but Marble uses `hr-right`.
- Modern 1280: label at the left edge, all else centered. At 390 the buttons are also left. Cause: `align-self:flex-start` in `10-batch1.css:70`.
- Fix: choose one alignment per hero. Minimal left; Marble and Modern centered.

**6. Editorial, home, 390 and 1280: the "g" in Sugar runs into the "k" in Cakery** (c2, q2). At 820 the name fits one line and is fine.
- Fix: `10-batch1.css:37`, line-height .94 to about 1.05. Minimal at 1280 is also nearly touching.

**7. Hero photos that cut the cake.**
- Citrus 390, 820, 1280: the middle photo shows only the middle of a cake, and a sunburst is drawn across the cakes.
- Whimsy and Vintage 390: the small polaroids cut the bases and crowd the toppers. Fine at 820.
- Parisian 1280 and 820: the white card covers most of the cake.
- Luxe and Retro 1280: the top of the cake is cut. Luxe category photos also trim the tall cake.
- Fix: taller or square frames with the top kept; move the Parisian card to one side; put the Citrus sunburst behind the photos (`site.html:416`).

**8. Retro, every page: the footer checker strip touches the business name** (c3). Fix: add about 28 px between strip and text (`site.html:65`).

**9. Tiny or faint words.**

| Template | Measured |
|---|---|
| Marble | 10 px labels; 11 px button words, with marble veins behind them |
| Luxe | 10 px top bar, two lines on phone; 11 px labels |
| Minimal | 11 px labels |
| Bubblegum | "Get First Dibs" and its sentence, white on hot pink, 3.04; closing label 3.17; page-head label 3.70; "Read My Story" 3.42 |
| Modern | "Let's Make Something Sweet" 3.34 at 12.5 px |
| Citrus | "See the Cakes" 3.62 on yellow |

- Fix: 12 px minimum, 13 px for buttons; darker words on Bubblegum and Citrus; white label on Modern. Files: `20-batch2.css:44`, `:66`; `40-batch4.css:43` and Marble's `.btn` rule just below it.

**10. All 12 templates viewed at 820: "Pick Up and Celebrate" sits alone on a second row** (t1 to t3). Marble also strands its fourth category at 820 and 1280. Editorial leaves an empty space beside its fourth category.
- Fix: two columns of steps from 760 to about 1000 px (`site.html:452`).

## COULD BE BETTER

11. **Reviews, 1280, 8 templates measured:** three cards end at x=912 of 1190, leaving an empty quarter. `site.html:332`: change `auto-fill` to `auto-fit`.
12. **Sameness.** The colors, fonts and frames differ well, but all 20 run the same home sections in the same order. This is the biggest gap against "not clones". The heroes give the most variety.
13. **Editorial numbering:** Ordering and Follow Along have no number, so "No. 01, No. 02" stops and restarts. `10-batch1.css:40` skips `.blk` sections.
14. **Minimal:** the arrow's underline is broken from its words in the top bar; cakes are gray but the artist and Follow Along photos are in color.
15. **Parisian:** the line under headings touches the tail of the "y" in "Ready". Add about 10 px (`30-batch3.css:53`).
16. **Vintage:** the quote mark sits on the first star. **Whimsy:** confetti dots run through "Ready for Your Dream Cake?". **Garden:** a cream strip shows between newsletter and footer.
17. **Artist teaser** stops mid-sentence ("every design starts with your..."). End at the last full sentence.
18. **How Much Cake:** typing 1 says "For 1 guests". 10", Half Sheet and 6"+8"+10" show no price beside priced sizes; this may be the demo's price list, not checked. Text: `site.html:3488`.
19. **"Follow Along"** appears as both label and heading.
20. **Single last words** ("you.", "fit.", "up.", "inbox."). Try `text-wrap:pretty` on short paragraphs.

## THE AUTOMATIC FLAGS, SORTED

| Flag | Real | False alarm |
|---|---|---|
| clip | 0 flagged, but it missed the footer names (item 2) | none |
| low | Items 1 and 9. Gallery counts 3.4 to 4.5 at 11.7 px on most templates (Pastel 3.37). Pastel gray text 4.25 | 1.35 to 2.0 on top bars, names and menus: dark on light in the pictures. Rustic, Berry and Pastel footers, Pastel buttons, Cocoa and Luxe closing bands, Citrus closing band and Retro name sit on gradients the tool cannot read. Stars 3.1 to 4.1 are decoration. "Start Free" is our demo bar |
| small | Marble, Luxe, Minimal | 11.5 px guide tags and Editorial captions: small but readable |
| tap | Minor: footer name and credit links 19 to 21 px tall; Minimal "Order" 28 px | "See All" type links, 28 to 29 px |

The header floating mid-page and the demo bar over words in full-page pictures come from the camera.

## WHAT WORKED LIVE

Eighteen final runs. Phone 390: Rustic, Editorial, Modern, Minimal, Vintage, Citrus, Bubblegum, Luxe, Retro. Computer 1280: Rustic, Luxe, Retro, Marble, Boutique, Editorial, Modern, Bubblegum, Vintage.

- Phone menu opens, all links reachable, 56 px rows. The computer Cakes menu opens and its Cake Guides link works. Back returns Home.
- Gallery: 24 cakes, Show More gives 39; categories 10, 15, 8, 6 match their labels; search finds 2 for "unicorn"; a nonsense word gives a kind message; clearing restores the list.
- Photo viewer opens, Next changes the cake, Escape closes it and returns to the right cake.
- All 5 questions open. One run read the page before it had loaded, so 17 of 18 were confirmed.
- All 5 guides open, Shape and piece size respond, nothing runs off the side.
- Servings handles 10, 40, 150, 5000, 0 and -5 sensibly.
- Order form: empty Next explains what is missing; answers survive Back. 18 runs reached Your Cake; 10 went on to Review, where details were correct. Send was never pressed.
- No page errors, and the page attempted no writes.

## GENUINELY GOOD

- Coastal, Garden, Pastel, Berry, Rustic and Cocoa look finished and distinct.
- Bubblegum's rounded color panels, Garden's arches and Retro's diner header have real character.
- Body text is a comfortable size, and the phone menu and photo viewer are clean everywhere.
- The guides are clear, warm and well drawn.

## NOT CHECKED

- A real iPhone or Safari; a signed-in artist; an artist's own colors, logo or long name.
- Open Dates: the demo hides that page (`demo-site.json`), so its address shows Home. The order form calendar was used instead.
- Sending the order or newsletter form, printing a guide, uploading photos, address suggestions (blocked in my test).
- Live clicks on Classic, Soft, Whimsy, Pastel, Garden, Coastal, Parisian, Cocoa and Berry (pictures and measurements only).
- 820 originals of Boutique, Classic, Soft, Rustic, Pastel, Coastal, Cocoa and Berry; 820 inner pages.
- None of the suggested fixes were tried.
