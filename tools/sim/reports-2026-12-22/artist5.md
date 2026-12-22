# artist5: Roz Whitaker, "Whitaker Family Bakes" (iPad 820x1180, a little phone 390)
Final: Buttercup, published in builds/artist5.json. 12 menu items, 13 photos in 5 groups, 1,419-letter story, 12 questions, 8 reviews, holiday pre-order, own Hours and Pickup section, one page hidden. Tried Buttercup > Rustic > (Discard) > Vintage > Rustic > Buttercup. Same data then put on Rustic, Vintage, Farmhouse, Patisserie Window, Whipped, Maison, Hooray, Modern at 390, 820, 1280 (builds/artist5sweep<key>.json). Pictures: work/artist5/.

## Broken
1. **Editor says the website is live when it is not.** Turning on Show Publicly shows "Live for everyone to see.", the address and Copy Link, and code pops "Your Website Is Live" (shop.html:8532, 3366), but it only changes the unsaved draft (siteCfg returns S.siteDraft, shop.html:3063; only wsSave copies it, 8223). It really happened to me: I switched on, later pressed Discard for a template I didn't want, and the switch went back off with only "Changes thrown away". Repeated from a fresh start (pr2.js): on = "Live" + "Unsaved Changes"; Discard = Off. proof_live_unsaved.png. Fix: until saved, say "Tap Save to Go Live", or save the switch by itself.
2. **Buttercup, What Do You Make = Treats: "An 8" treats feeds everyone".** 390, 820, preview. Its "See Every Size" link then opens the home page, because the servings page is off for anything but Cakes. By the code, Cookies and Cupcakes artists hit both too (not run). proof_treats.png. site.html:2943-2946 checks serv.length only; fix: also need VIEWS.servings (2749). Workaround I used: untick How Much Cake.
3. **Editor card always says "0 gallery photos ready to show"** with 13 uploaded and showing. shop.html:3818 counts the old Portfolio (S.portfolio.items), not the Website Gallery.

## Looks Wrong
4. **Modern 390: photo counts under gallery groups are invisible** (black #111 at 72% on the black band). mod_ph.png. site.html:226 .tile small uses --muted; needs a light color on Modern's dark band.
5. **"1 photos"** under a group with one photo (seen on Rustic, Vintage; shared code site.html:2846). Maison already says "1 photo".
6. **Maison home menu says "From $68", "From $24"** for items with one price; its own Menu page and other looks say "$68". site.html, the rows line in the MZ block (~3098). The pre-order list in the editor does it too ("from $68.00").
7. **Hooray 390: long menu names spill out of the circles.** "Sweet Potato Pie with Toasted Marshmallow Meringue": first line about 14px past the brown circle on each side, white on yellow. cd_bub.png. Fix: smaller letters over about 35 characters (72-hooray.css:153).
8. **Vintage home: the story paragraph is set in Abril Fatface**, a fat poster font, 9 lines. Hard to read with glasses. vt_ab.png. Use Lora. Its card titles also ask for weight 600 of a one-weight font, so the browser smears them (measured; visible in vintage.jpg).
9. **Vintage reviews: the big quote mark sits on the first star.** vt_rev.png. 40-batch4.css:61.
10. **Tagline: vanishes or doubles.** Mine is 65 characters. Buttercup shows it nowhere; Farmhouse replaces it with "Custom treats, made to order" and keeps mine in the footer. Rustic, Vintage and Modern print it twice in the first screen, then again in the footer. The editor promises "The thin line across the very top of every page". prev_rustic.png, prev_vint.png.
11. **Buttercup 820 price board:** "$26" for the longest pie drops to the left on its own line, while the others line up right. b820.jpg.

## Could Be Better
12. **iPad gets the phone layout blown up.** Hooray is 16,678px tall at 820 (14 iPad screens) against 7,681 at 1280. Buttercup's plates become a staircase with half the row empty (proof_butter_stairs_820.jpg). Patisserie Window is the only one that felt drawn for a tablet.
13. **Menu page on a phone is 6,200 to 7,150px, 7 to 8 screens, with no groups or jump links.** Pies, cakes and holiday items run together. Best single win for a full bakery.
14. **"Computer" in the Live Preview on an iPad shows the 788px tablet page**, so Roz never sees the computer version.
15. Trimmed story ends "strawberry sheet cake,..." on Buttercup, Farmhouse, Patisserie, Whipped, Hooray. Drop the comma before the dots.
16. Own Text and Photo sections are plain: heading touches the words on every look; at 1280 on Buttercup it starts 140px to the right of everything else.
17. Find a Setting: hours, pickup, pie, delivery, price list, bigger text, font size all give "Nothing matches".
18. "Dates fill up fast." is printed on every artist's Open Dates page (site.html:2826), true or not.
19. The 900-letter review runs in full on the home page on Rustic, Vintage, Modern (about 600px); Buttercup, Maison, Hooray trim it well. A 4-word review leaves Patisserie's guest book page mostly empty on phones.
20. Greeting name is guessed from the story: "Hi, I'm Rosalind" while the welcome says Roz. Rewording the first line fixed it, but nothing on screen says so.
21. Type list has "Other" twice and no Pies.

## Missing
- Hours, pickup place and phone as real fields (I typed them in three places).
- Pies in Menu Item types; menu groups on the website.
- A larger-text choice. Only fonts can change.
- A holiday menu for a cash-and-check baker. Pre-orders need card payments (the editor says so clearly).
- A way to change template headlines (Help yourself, You ask, I answer). I found none.

## What worked
- No page errors on artist pages, no sideways scroll in any run. No long name was cut off anywhere; only the circles spill.
- Discard, Earlier Versions, moving sections, hiding a page, Edit buttons (landed on the right page), browser Back then Forward (draft kept).
- Order This on Southern Pecan Pie opened a form already about that pie. Questions in groups read very well. Prices by size are clear on the Menu page.
- Phone editor at 390: nothing off the side.

## Taps
Change template and see it: 4 (Template, pick, Preview, Close), no small pictures in the list. Add a menu item: 2 taps plus typing, +1 per size. Move Hours from last to first: 6 arrow taps. One question: 1 tap plus typing. Go live: 2 (switch, Save), and the second is easy to miss.

## Honest verdict
Roz would proudly post Buttercup, best at 1280; on her iPad the gallery looks half empty. Patisserie Window handled her heavy data best and looks most special. Same-template test: another Buttercup baker gets the same order and headlines, so only photos, words and colors differ. Rustic, Vintage and Modern share the same section order and the same headlines (Browse the Treats, Ready When You Are, From the Menu, Kind Words, Good Questions): same website in three outfits. The full-page ones do not feel like clones.

## Not checked / lab notes
Real iPad or Safari, real account, card payments, Penny. Business Settings would not open here (the lab's fake Canva answer), so hours could exist there; a code search found none. Menu items and reviews were handed to the client side by script, copying the app's own format. The pre-order shows in the lab although card payments are off; I did not test how the real server hides it. The other 17 templates were not run with this data.
