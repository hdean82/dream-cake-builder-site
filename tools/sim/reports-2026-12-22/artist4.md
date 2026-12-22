# Artist 4: June Park, "June's" (first month, 2 photos, nothing else)
Pictures: sim/work/artist4/. Sparse-data walls: P0-P3.jpg (phone, 28 looks), C0-C6.jpg (computer). Final site: Whipped, flavors hidden. Code lines are the current repo.

## Verdict
Setup guide: 9 clicks/fields from nothing to a live site, and it never blocked me. The site does not look empty: sections with nothing in them (Reviews, Questions, Your Story) disappear, no orphan headings, no broken images, no sideways scroll in any of 28 looks at 390 and 1280. I would put Whipped, Patisserie Window or Hooray on Instagram. The real problem is the opposite of empty: the site says things June never said.

## Broken
1. **The site publishes a menu June never chose.** After the guide she is live with 8 flavors, 6 fillings, 7 coverings, plus Cupcakes and Cake Pops on the Flavors page. She was never asked. These are the shop's starter lists (shop.html:1509, 1514), not the lab's sample form. All 28 looks show them on the home page; Whipped, Painted, Patisserie and Buttercup build a big section from them. Proof: afterguide.json, ag_home_390.jpg, ag_flavors_390.jpg. Fix: add "Which flavors do you make?" to the guide (tick list), or keep flavors off the site until she confirms them.
2. **Camera file names become public captions.** Uploaded IMG_4312.jpg and 20261203_184455.jpg: visitors read "IMG 4312" and "20261203 184455" on the gallery page in all 4 looks tried (Whipped, Farmhouse, Noir, Patisserie) and on the home page of the last 3; Noir sets the caption in giant letters. shop.html:3773 uses the file name as the title. Fix: leave the title blank when the name has no real word (IMG, DSC, PXL, only digits); hide empty captions.
3. **"Upload Photos" button cannot be read.** Muted purple (121,83,110) on pink (193,44,126), contrast 1.2 to 1. Still so 5 seconds after opening, on computer and phone. It is a label inside .field, so .field label[for] / dcb-dainty.css:52 colors win. uu.jpg (left), n_phonegal.jpg. Fix: `.field label.btn.primary{color:#fff}`.
4. **"Find a setting, like logo or prices": typing "prices" finds nothing.** Also price, town, area, location, contact, delivery. Repeated in two fresh sessions. "phone" gives Browser Tab Icon. Town is on Welcome and Main Photo; prices are in Flavors and Menu. Fix: add those words to the row keywords (shop.html:3584 area).
5. **Whipped: the pink Edit button in the preview is a full-width bar at the bottom of the hero,** half cut off, not a small button in the corner (609 px wide, position relative; Painted Garden's is 213 px, top right). site.html:2405 `:where([data-c]>*...){position:relative}` beats `.dcbek` (site.html:3292); by the same rule it should affect every Whipped section, I measured the hero. Clicking still works. Fix: `.dcbek{position:absolute!important}`.

## Looks Wrong
6. **Same cake twice, side by side.** The main photo and the gallery photo are separate uploads, so the "already used" check (site.html:3537) cannot tell. With 2 photos, the hero of 8 looks shows cow, cow, bee: Boutique, Editorial, Soft, Modern, Whimsy, Pastel, Citrus, Vintage. Farmhouse, Maison, Noir and Hooray show the same full-width cow twice in a row on phones. Fix: when a main photo is added, offer to put it in the gallery and reuse the same file; or match by the picture itself.
7. **False claim strip.** "Birthdays, Weddings, Baked With Love, Every Celebration" scrolls on 8 looks (Modern, Retro, Bubblegum, Citrus, Berry, Editorial, Whimsy, Cocoa), fixed words at site.html:3301. June does not make wedding cakes. Fix: use her gallery categories, or drop the strip when there are none.
8. **Patisserie Window sign says "Pickup and delivery"** whenever the order form's pickup/delivery question is on (site.html:3140), and that is on by default (shop.html RF_DEF). June never offered delivery. Fix: "Pickup" unless she has set up delivery.
9. **Minimal throws away the main photo** the guide told her "goes big at the top of your home page" (its default is Words Only, site.html:2600). She gets a large blank screen and two gray cakes. Fix: a note under Minimal, or use One Photo when a main photo exists.
10. **Minimal and Marble line up badly when the welcome wraps.** Minimal: centered name, left-aligned text under it, both widths. Marble: name and buttons left, text centered, short underline sits left under centered headings. mm.jpg, mm2.jpg; measured h1 x90 w255, text x90 w497 centered. Fix: one alignment per hero.
11. **Painted Garden, computer:** flowers cover the lower half of the cake, including its face (painted_home_1280.jpg). Phone is lovely. Fix: raise the photo crop or lower the flowers at 1280. Lemon and Old-Fashioned Butter also get the same yellow flower.

## Could Be Better
12. Gallery page with 2 photos: "2 cakes and treats. Pick a category or search.", a search box, "Showing 2 of 2". There are no categories. site.html:2812. Hide those under about 9 photos. "See All 2 Photos" links to the same 2.
13. "Read My Story" opens a page with the same two sentences. Hide it when the whole story is already showing (8 full-page looks).
14. One person, two voices on one page: Farmhouse says "Tell us your guest count" and then "tell me about the cake"; "Our Cakes & Treats" too.
15. On computer, 2 gallery photos sit left with the right half empty in most standard looks; Luxe and Citrus leave a small second photo beside a hole. Whipped, Patisserie, Buttercup and Hooray handle 2 well. Fix: center or enlarge when there are 1 to 3.
16. Email box promises "Holiday dates, pre-orders and new treats" for a shop with none of these. "Hear from June's first" would be true.
17. The big name uses a straight apostrophe (June's) in every look except Whipped, which curls it.
18. Guide heading shows "Set up My Website" (small u): the auto title-caser lowercases "up" (assets/dcb-site.js:483).
19. Gallery filter reads " (2)" with no name for photos without a category. "Search your photos" box has the browser's old gray border.

## Missing (June expected it)
- Guide steps for a second photo, flavors, and a phone, email or Instagram. After the guide the only way to reach her is the form.
- Her town on the page. Only Patisserie shows "Decatur, GA"; elsewhere it is in the browser title only. A line in the footer would do.

## 28 looks with little content
- Fall apart: Minimal (no photo, blank screen, crooked text). 
- Weak: Editorial, Modern, Boutique, Soft, Citrus (cow twice plus empty right half); Luxe (hole in gallery, lettering over the cake's face); Marble (alignment); Noir (long black gaps on a tall phone page, file names shouted).
- Fine but thin: Classic, Rustic, Whimsy, Pastel, Garden, Coastal, Retro, Parisian, Bubblegum, Cocoa, Berry, Vintage. Retro and Parisian also put the welcome box over the cake's face on computers.
- Hold up well: Whipped, Patisserie Window, Buttercup, Hooray, Painted Garden (phone), Farmhouse, Maison.
- Same website? The 8 full-page looks: no. The 20 standard ones share the same sections, order and words ("Recent Work", "Ready When You Are", "The Sweet Stuff"); with this little content only color, font and hero shape tell them apart.

## Works well
Guide order and Back/Next; Go Live turns it on with one tap and saves; words and photos survived Whipped > Painted > Farmhouse > Whipped; Discard; section arrows; Edit buttons open the right settings; hiding Flavors removed the home section, page and menu link cleanly; "Hi, I'm June" picked up from her own sentence; empty pages go home, not to a blank page.

Click counts: go live 9; add 2 photos 2; write About and save 3; change template and save 3; hide a page and save 3.

## Not checked
Real sign-in, Penny, Piper naming photos, real iPhone, sending the form. The "Next open Jan 5" and 14 days' notice come from the lab's sample form, so not reported. Colors on the two photos were not judged. Reordering was checked in the editor list, not on the published page. The two photos are good ones cropped from the site's own set, so truly bad phone photos would look worse than this.
