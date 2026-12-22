# Artist 2: Tasha Boone, "Crumb Club" (cookies and cupcakes, phone only, 390x844 touch)

Published: builds/artist2.json (Hooray, purple main color, 9 gallery photos, 4 menu items, prices on, 3 questions, story, How Ordering Works, Instagram).
Final pictures: work/artist2/final_390.jpg, final_1280.jpg. All other screenshots named below are in work/artist2/.

**Photos.** The repo has no decorated-cookie photo. Cupcakes are pastel-cupcakes.webp and crops of it. The cookies are flat drawings I made in code (up/IMG_4410 to 4413), so do not judge photo quality from them.
**Set by hand.** Her menu items came from her own editor, but the lab does not pass them to the client side. I copied them into `form.form.menu` in the build file. The order-form questions are the lab's samples.

## Broken
1. **"Show Publicly" says the website is live (or off) before it is.** On a brand-new shop, tapping the switch gave the toast "Your Website Is Live" and the card "Live for everyone to see", while the bar said Unsaved Changes and the saved website was still off (saved on=false, draft on=true). Turning it off is worse: it says "Off. Nobody can see it" while the saved website is still on. An artist who leaves then thinks she is hidden and is not. The guide's "Switch My Website On" button does save. Proof: s10.js and s11.js; live_switch.png beside live_guide.png. I read the saved state in the lab, not the live server. Code: shop.html:8532 changes only the draft; the guide at 8252 saves both. Fix: have the switch write `on` to S.site as well, or say "Tap Save to Go Live" / "Tap Save to Take It Down".
2. **Gallery "Upload Photos" button cannot be read.** Gray-plum words on magenta: rgb(121,83,110) on rgb(193,44,126), contrast 1.2 to 1. It is the main button on that page. Same result from a fresh start. Proof: ga1.png, ga2.png. Code: assets/dcb-dainty.css:52 colors every `.field label`, and this button is a label (shop.html:3697). Fix: leave `.btn` out of that rule.
3. **Two tick boxes shrink to almost nothing on the phone (Flavors and Menu).** Show My Starting Prices is 6 px wide, Let Customers Pay by Card is 2.5 px. They look like a tiny circle and a dot. Same sizes from a fresh start. The words beside them can still be tapped. Proof: f2.png. Code: shop.html:3308 (wsTick). Fix: `flex:none` on the box. The My Orders box in Show, Hide or Rename Pages looks slightly shrunk too (s_pages.png; not measured).
4. **The settings search fails on its own example.** The box says "Find a setting, like logo or prices"; "prices" and "price" both give "Nothing matches that". So does "dozen". Proof: find.png, s9.js. It only searches hidden keywords (shop.html:3589). Fix: add price words to Flavors and Menu.

## Looks Wrong
5. **Cake words left on a cookie website (What Do You Make = Cookies).**
   - How Ordering Works, step 4: "Your cake is ready on the day you picked." Seen on Hooray, Bubblegum and Patisserie Window.
   - Same section, Bubblegum: a "Request a Cake" button, while the other request buttons on that page say Request Cookies (bub_home_390.png). Both are typed in when the section is added (shop.html:3498). Fix: write them from her choice.
   - "Flavors & Fillings" heads the Flavors page on all three templates, and "All Flavors and Fillings" is the home link on Hooray when there are no menu items. She has no fillings. Renaming the page to "Cookie Flavors" changed the menu but not the heading. Code: site.html:2816, 2850, 2902, 2918, 2927, 3098. Fix: say Fillings only when a filling list exists.
   - Not-yet-published page: "This cake artist... ask about a cake", Request a Cake (site.html:2557, 2637).
6. **Before she touches flavors, her site lists cake flavors she never chose:** Red Velvet, Old-Fashioned Butter, Marble and more. The guide never mentions flavors, so she could go live like that. Proof: pv_2.png, pv_3.png. Fix: for Cookies or Cupcakes, leave out the Cakes lists until she edits them, or add a flavors step to the guide.
7. **Her cupcake flavors are headed just "Flavors"; her cookie flavors are "Cookies: Flavors"** below them. With no menu items, the Hooray home page showed only the cupcake flavors. Proof: h3_flavors_390.png, hoo_home_390.png. Cause: shop.html:3110 names the type for every list except the first type's. Fix: name the type whenever more than one type shows ("Cupcake Flavors", "Cookie Flavors").
8. **Camera names become giant headlines.** Uploading IMG_4410.jpg put "IMG 4410" across the home page. Proof: hoo_home_390.png. Upload uses the file name (shop.html:3772), although a pattern for such names already exists (GT_GEN, 3707). Fix: leave the title empty when it matches. I did not check what name a real iPhone sends.
9. **Bubblegum's moving strip says "Weddings".** She does not do weddings. The words are fixed (site.html:3301). Fix: use her gallery categories or event types.
10. **"By the dozen" disappears on a menu item with one size.** Sweetheart Cookies, size One Dozen, shows "$46 · Serves 12"; with prices off it shows neither size nor price. Proof: pat_menu_390.png, h3_menu_390.png. Code: site.html:2799. Fix: show the size name.
11. **Patisserie Window lists the menu twice on the home page:** photo cards "From the Menu", then the receipt "On the menu" with the same items. It also says "See All 9 Cookies" when 5 are cupcakes. Proof: pat_home_390.png.
12. **"Looks Best With" does not change when the template changes** on the Template page. Going from Patisserie to Hooray to Bubblegum left Hooray's tip under Bubblegum; reopening the page clears it. Seen in two sessions. Proof: stale.png.
13. **Colors page shows the wrong "Template's color".** On Hooray (pink and red) the swatches are magenta, near-black and cream. Proof: c_col.png.
14. **"0 gallery photos" in the bottom card with 9 uploaded.** It counts the Portfolio, not the Gallery (shop.html:3818). Proof: ga4.png.
15. **Hooray: changing Page Background to pale yellow turned the blue and yellow bands tan.** Changing only the main color looked great. Proof: colr_home_390.png beside fin_home_390.png.
16. Gallery's "Search your photos" box has a different border and no inner padding (ga5.png).

## Could Be Better
- "Show First" in Build Your Own also decides whether a type's flavors reach the website (code: siteFlavors uses the same switch). The page explains it only as an ordering shortcut. I turned Cakes off there and its flavors left the site.
- Editor wording stays about cakes after picking Cookies: "Request a Cake" in the page list, "Plan Your Cake", "e.g. Chocolate Drip Cake", 8" Round, "Category, like Wedding Cakes".
- "How Your Prices Work" opens a long cake-tier explanation above her cookie lists until she folds it.
- Hooray splits her tagline as "Cookies and Cupcakes / by / the Dozen" on the phone and leaves "Dozen" alone on the computer.
- "Read My Story" opens the same paragraph again when the story is short.
- The "Sweet Little Tour" bubble covers part of the page title on first load.
- Preview and Save Changes buttons sit over the bottom fields; scrolling clears them.

## Missing
- A Cookies and Cupcakes choice. "Cookies" miscounts her cupcakes; "Treats" gives "Request Treats".
- A cookie list with flavors: Cookies starts with Style and Packaging only, so she must invent a Flavors list.

## Effort, in rough taps (counted from my steps, not timed)
- Guide, start to live: about 10 taps plus two short bits of typing. Easy.
- Real flavors on the site: about 20 taps across two areas. Hardest job; nothing on the Flavors page lets her change the list itself.
- One menu item with photo and price: about 8 taps. Easy.
- Renaming 9 photos: 9 fields by hand.

## Good
- Hooray with cookie photos and one color change looks like her own brand. She would post it. A friend on Hooray with default colors would share the layout and section shapes, but not the color, photos or order.
- The three templates gave three clearly different websites from the same content.
- Request buttons, gallery heading, page titles and the Google title followed "Cookies". Cake Guides and How Much Cake stayed off.
- Pasting several flavors with commas, Discard, reordering, hiding and restoring Open Dates, and unsaved website edits surviving a trip to Menu Box all worked.
- No sideways scrolling, broken images or page errors on the pages I ran at 390 and 1280. The one editor error ("offered") comes from the lab's fake Canva reply.

## Not checked
Real iPhone or Safari; the live server; sending an order; the order form past its first step; AI writers; card payments; Find Duplicates, Blur; Fonts and Layout choices (opened, not applied); Bubblegum and Patisserie Window at 1280. At 1280 I looked at the home page picture; the inner pages were only machine-checked. The Templates page showed "Website Coming Soon" inside its preview in the lab; I believe that is the lab, not a bug.
