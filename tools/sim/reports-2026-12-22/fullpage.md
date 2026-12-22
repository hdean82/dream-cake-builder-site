# Full-page eye: the 8 full-page templates
Live demo site, Dec 22. 390 and 1280 worked in the browser; 820 looked at as pictures plus a few live checks. Nothing sent, nothing changed. Proof pictures: sim/work/full-page-eye/.

## Broken
**1. A second date choice is silently ignored. (Every template that sends a date; order form; all widths.)**
Saw: pick January 20, go back, pick another date, and the order form still says January 20. The link carries the new date; the form keeps the old one. The visitor can ask for the wrong day.
Proof: clean browser, Whipped, `&date=2027-01-20`, then `&date=2027-02-11`, then again: `#f-date` read 2027-01-20 all three times (both days are open in that demo). Same stale result through the date boxes on Hooray, Farmhouse, Painted, Patisserie and Whipped, at 390 and 1280 (that second day was January 8, open in the Whipped, Painted and Patisserie demos). It also stays when the plain Request button is used later.
Why: just picking a date saves a 30-day draft, and the draft wins. request.html:613 only uses the link's date when the box is empty (`!inp.value`). The "We kept what you typed last time" note needs more than one saved answer (request.html:337), so with only a date there is no warning.
Fix: let a valid date in the link win over the draft. Orders chat owns this file.

## Looks Wrong
**2. Buttercup: pink means open on the home page and booked on Open Dates. (390, 820, 1280)**
Home says "Pink days are open." On Open Dates the pink squares are the booked ones and open days are white.
Proof: Open Dates computed colors: booked rgb(249,198,211), 22 days; open white, 33 days. Home picture s_bc.jpg.
Fix: give Buttercup its own rule in tools/sig/74-buttercup.css: open = pink, booked = plain and crossed out, plus the key. Shared rule is site.html:305-307; Patisserie already has its own at site.html:2387.

**3. Maison: letters of the name collide. (Home, 390 and 820)**
At 820 the tail of the g in "Sugar" runs through the "oo/m" of "Bloom". At 390 it touches the C of "Cakery". It is the first thing you see. Proof: c1.jpg, full-size crops.
Fix: more line height on `.mz-hero .mast` (.86 now, tools/sig/70-maison.css, phone block), and match `lh=.84` in poster(), site.html:3166. Or put the name on one line at tablet width.

**4. Hooray: the Q tail in "Questions & Answers" lands on the "&". (FAQ page, 390, 820 and 1280)**
Proof: c1.jpg; line height .88 at tools/sig/72-hooray.css:110. Fix: about 1.0 on that headline, or on all two-line page titles.

**5. Whipped: "Ready for Your Dream Cake?" sits left while its sentence and button are centered. (Every inner page, 390 and 820, when it wraps)**
Proof: at 390 the heading starts at x=24, the button is centered at 131-259; at 820 heading 24-690, button 347-473. One line at 1280, so it looks right there.
Fix: tools/sig/77-whipped.css:72 says `text-align:left`; the shared wrapper centers its items (site.html:351). Make it center.

**6. Maison and Noir: the top bar does not line up with the page. (Inner pages, 820; slightly at 390)**
Proof: Maison 820: name starts at x=38, page title at 16. Noir 820: 26 and 14. At 390: 20 vs 16, and 20 vs 14. The two line up at 1280.
Fix: under 860px, use the page's side margin on `.top .wrap` (70-maison.css:146, 71-noir.css:127).

**7. Month names sit on the weekday letters. (Open Dates: Painted, Patisserie, Whipped)**
Proof: 0px between month and letters; Buttercup has 10px. The y in "January" reaches the S and M. c1.jpg.
Cause: each template sets every h3 margin to 0 (75-painted.css:6, 76-patisserie.css:7, 77-whipped.css:8), cancelling site.html:303. Fix: `.calm h3{margin-bottom:10px}` for those three.

**8. Tablet crops cut the cake. (Home, 820)**
- Patisserie, In the Case: Strawberry Bows loses the tops of its strawberries; Sweet Pea loses its top and base.
- Farmhouse: Sweet Pea loses its top.
- Whipped, What Are We Baking: Birthday Cakes loses its strawberries and the foot of the stand.
Proof: repeated live, s_tc.jpg. Fix: taller frames between 600 and 860px, or hold the picture to its top.

**9. Footer links break onto two lines with plenty of room. (Maison, Noir, Hooray, 820)**
"Flavors & / Prices" and "How Much / Cake" wrap and the rows stop lining up; half the row is empty. Fix: no wrapping on those links, wider columns.

## Could Be Better
**10. Tablet is the phone page blown up.** The phone layout runs to 860px. Hooray home is about 15,800px tall at 820, Noir about 14,600, Maison about 12,700 (Hooray is 7,270 at 1280). Photos fill the whole screen, buttons run edge to edge, Buttercup's plates leave half the width empty. Fix: two-across photo rows from 600 to 860. Start with Hooray and Noir.

**11. Inner pages are the same page in eight outfits.** Headers, type and color clearly belong to each home page. Below that, every template has the same gallery grid, flavor cards, three small review cards, and "Ready for Your Dream Cake?" in the same order. Maison, Noir and Hooray homes also share much the same run of sections. Best place to start: Reviews and Flavors & Prices, one own layout per template (Patisserie's guest book, Whipped's flavor list and Buttercup's plates already exist on the home pages).

**12. Holes in Flavors & Prices and Reviews. (820 and 1280, all 8)** The Fillings card stretches to match Flavors and is half empty; Frostings, Prices and the third review sit beside blank space.

**13. Whipped's script is hard to read in long titles.** "How Much Cake Do I Need?": the capital I reads like an O or J. "Be the First to Know" is thin and small on phones, and the "to" swash hangs left to about x=6. Short titles ("Open Dates") are lovely. Fix: keep the script for short titles, use the plain serif for long ones.

**14. Open Dates starts with a dead month.** On December 22 with 14 days' notice, all of December is gray. On a 390x844 phone the first open day starts at y=738 to 826, the very bottom of the first screen. Fix: start at the first month that has an open day (site.html:3474).

**15. How Much Cake: prices look out of order.** 4"+6" From $165, then 8" From $110; 10" and Half Sheet have no price. Sorting by servings is right; the blanks look like mistakes. Fix: show "Ask for a Price".

**16. Moody studio photos in bright sample galleries.** Bunny Meadow, Three Old Books and the Movie Camera look borrowed in Hooray's gallery; Emerald Glaze is nearly black in Painted, Patisserie and Whipped. Sample data only.

**17. Small ones.** Maison's opening quote leaves "make it." alone at 1280. "How to Cut" tags are 11.5px capitals. Hooray phone links "Read My Story" and "Read All Reviews" are 20 and 26px tall, small for a thumb. Hooray's red name on pink is 3.04 to 1 contrast.

**18. The order form looks like another website.** Thin brown labels and small gray type in all eight. Orders chat; noted only.

## Works (tested live at 390 and 1280)
- Phone menu on all 8: opens, Close and Escape both work, focus returns to Menu. Computer dropdowns open and stay on screen.
- Photo viewer on all 8: opens, Next, arrow key back, Escape, focus returns to the photo. Category filters count correctly.
- All pictures load on a slow scroll, both widths. The gaps in the full-page captures are false alarms, including Noir's "black gaps".
- Question panels, How Much Cake with 45 and 300 guests (7 templates, phone), Buttercup guest counter, slice and calendar, all 8 Painted petals, Patisserie flavor picker and guest book.
- First date chosen arrives in the form. Patisserie's cake link arrives as "I'd love something like "Lemon Grove"". Dates that are too soon are refused with a clear message. Back button works.
- No page errors except one harmless page-transition message on Patisserie.

## Genuinely good
Buttercup's scalloped frame turning berry when a keyboard lands on it. The slice that changes with the flavor. Patisserie's shopfront, guest book and receipt. Painted's color flower. Noir's cakes stacking as you scroll. Farmhouse is the easiest to read. The eight first screens do not look alike, and the phone menus are each their own.

## Not checked
Real iPhone or Safari. Order form past its first step. Viewer's "Order Something Like This" (hidden in the demo). Whipped's booked-day message (no booked days in that demo). Newsletter sign-up. Keyboard rings were read from styles, and seen in pictures only on Buttercup's main photo, Painted's flower and the viewer's Close button. Buttons at 820 were not clicked.
