# artist3: Dre Okafor, "Dre Bakes" (laptop 1440, bold sculpted cakes)
Published site: Modern, lime #b6ff00 main, orange #ff7a00 sections, Abril Fatface headings, split-screen welcome, logo in the middle, renamed gallery, 23 photos in 4 categories, 4 questions, own page "Moving Day", steps section moved up, Cake Guides hidden. Files: builds/artist3.json, work/artist3/final_390.jpg, final_1280.jpg. All pictures below are in work/artist3/.
Would Dre post it on Instagram? Yes, the first screen proudly. Noir also looked excellent with the same photos.

## Broken
1. **Background pattern + a light brand color makes the big closing words vanish.** Modern, Cocoa, Luxe, 1280. Pick lime or orange, then Polka Dots: "Ready for Your Dream Cake?" and the line under it turn near-black on black. Contrast 1.18 on Modern, 1.32 on Cocoa and Luxe, against 17+ without the pattern. Same with both colors; template's own color is fine. Seen on the published page (pat_modern.png) and again by clicking in the real editor (same colors measured). Cause: the word-color check at site.html:3223 counts the faint pattern layer (`::before`, 11% opacity, masked) as solid paint. Fix: in that line also skip a `::before` that has a mask or opacity under .85. Only Polka Dots was measured; the other four patterns share the same rule (site.html:442).
2. **Most design controls do nothing on Noir, and the editor promises they work.** The panel says "These work with any template" (shop.html:3434). On Noir, all 9 header looks, all 7 gallery looks (Home and Gallery page), the 6 home photo shapes, the 4 About shapes tried (Home only), all 5 patterns and all 12 Welcome Arrangements tried (not Video, Slideshow or Collage) gave the same picture as the default. Only Buttons (Outline, Soft) and Fonts visibly changed; Main Color works. Header, gallery, photo, pattern, welcome and page color repeated by real clicks (nv.jpg): the tile lights up pink, the preview does not move. site.html:2656-2657 locks header, gallery and photo shapes on purpose for every full-page template, so the other seven should behave the same (from code, not clicked). Page Background orange is also ignored on Noir (stays rgb(5,5,5), site.html:3246), yet the panel warns about readability "on your page background". Fix: on full-page templates hide the tiles that do nothing and say "This template has its own header and photo shapes".
3. **"Upload Photos" button cannot be read.** Editor, Gallery, every fresh start: words rgb(121,83,110) on rgb(193,44,126), see uplabel.png. It is the main button on the page. Cause: assets/dcb-dainty.css:52 `#main .field label` beats `.btn.primary`. Fix: exclude `.btn` there.

## Looks Wrong
4. **Moving word strip says things Dre never said.** Modern and Cocoa: "Custom Cakes, Sweet Treats, Birthdays, Weddings, Baked With Love, Every Celebration". Dre does no weddings. Fixed list at site.html:3301; I found no control to change or hide it. Fix: use the artist's own gallery category names (Creatures, Food That Is Cake...), else hide.
5. **Color swatches show the wrong "Template's color".** On Noir (black page, bone buttons) the panel shows a pink main color, dark text and a white page. Classic shows pink while its buttons are brown. noir_colors.png, colors.png. shop.html:3442 uses one default for all templates. Fix: read the template's own colors.
6. **Noir, phone: tall cakes lose their top.** "The Leaning Tower of Cherry" shows no cherry; the spotlight circle blacks out the top of the frame (noir_cherry.png, repeat of gap.jpg). tools/sig/71-noir.css:29 and :153. Fix: for tall photos use a taller oval, or fit the whole photo.
7. **Modern: letters collide with some chosen fonts.** With Abril Fatface the Q's tail runs through the subtitle on Request a Cake (1280) and into "ANSWERS" on Questions (390). oo.jpg, fi2.jpg. site.html:892 uses -.05em spacing and .88 line height for every font. Fix: only when the heading font is the template's own.
8. **The home-page story is set in the Heading Font** (Modern; Cocoa too, site.html:291), so four lines of Abril are heavy going. The About page uses the text font and reads well. Fix: text font for paragraphs.
9. **Modern: two small labels out of place, on any Modern site.** "Get First Dibs" is a black bar the full column width (90 to 582) instead of hugging its words; "Let's Make Something Sweet" sits at the left (90 to 354) over a centered headline (215 to 1065). Same numbers on a second Modern site with default settings.
10. **Cocoa home gallery with 4 categories** leaves an empty hole bottom right, and its first tile is a 351x960 slice filled from a 480x270 small photo, so it is blurry and hides the cake (cocoa_hole.jpg). site.html:945-946. Fix: 2 by 2 when there are four, and load the full photo there.
11. **Modern: the reviews band stays yellow** after setting Section Background to orange, though the hint says it colors "the tinted bands between sections". Lime + orange + yellow was not Dre's choice.

## Could Be Better
12. While typing in an own page's text, the bar kept saying "All Changes Saved" with no Save button for 9 seconds, until I left the box (sv.js). The Welcome box updates as you type. Same line of code style on Questions; not timed there.
13. The preview stays on Home while you edit an own page or Your Story, so you do not see what you are writing.
14. Renaming Gallery to "The Evidence" changes the menu and small label; the page still says "Our Cakes & Treats".
15. Tagline is printed twice on Modern, thin line at the top and again above the name. The hint "the thin line across the very top of every page" is not true on Noir.
16. On Noir phone the fixed order bar stays bone (rgb 233,231,226) when every other button is lime.
17. An own page appears as a lone "Moving Day" button under Flavors & Fillings, which makes no sense for a page about transport.
18. Modern and Cocoa: three reviews sit left with an empty fourth space.
19. 28 fonts in a plain list, no samples: one at a time by trial.

## Missing
- **Your own section headings.** Nothing in the editor changes "Browse the Cakes", "Ready When You Are", "Flavors & Fillings", "Kind Words", "Good Questions", "Ready for Your Dream Cake?" or "Be the First to Know".
- Photos on your own pages (title, text and links only).
- A tall, heavy poster font. Noir's own League Gothic is not in the list.

## Can two artists on one template end up with different sites?
**First screen: yes. Below it: no.** I made a second Modern site (blue, default layout, same sections; vs.jpg) next to Dre's. The tops look like two different shops. From the gallery down they share the same boxes in the same style and all 8 section headings word for word, plus the same strip and yellow band. (Both sites reused the same photos and section order; reordering sections does help.) On Noir there is less room: photos, font, main color, button style, words and order. Biggest single win: editable headings, then the strip.

## What worked
- 23 photos in 4 categories uploaded in about 9 seconds with no errors; long titles wrap cleanly everywhere.
- Dark logo on Noir and Cocoa gets a neat white plate. Lime and orange buttons switch to dark words by themselves.
- On Modern all 9 headers, 7 gallery looks (Gallery page) and the welcome layouts tried gave clean pages. Cocoa's 7 gallery looks all differ too.
- Switching templates back and forth kept every word and photo. Discard and preview Edit buttons work.
- No sideways scroll, broken photos or page errors on any published page opened.
- Noir's pinned full-screen cakes feel like a film. Best moment of the day.

## Clicks for main jobs (from Your Website)
Template 3. Main color 2 plus picking. Logo 2. Upload one category 3. Naming 23 photos: 23 boxes. Section from 7th to 3rd: 4 arrow taps after opening. Welcome layout 3. Each panel needs a trip back to the list. Save once at the end.

## Not checked / caveats
- Custom questions on the Order Form itself (only the website's Questions page). Sending the form. A phone-size editor. A real phone or Safari. Soft Blob and Stacked Card on About. Video background, and Photo Slideshow, Photo Collage on any template.
- The large control comparison was run by setting the published copy directly, then key results were repeated by clicking.
- Lab note: the pretend shop id is not in the real format, so logos never show in it. I used a private copy with a proper id (work/artist3/lab3.js). Other artists reporting "my logo is missing" are probably seeing this.
- Lab note: on a brand-new pretend account the first sync redraws the page and can swallow typing once. That is how the lab connects, so I do not count it as a bug.
- One page error, "Cannot read properties of null (reading 'offered')", appears on every start. It is the Canva check getting an empty answer from the pretend server.
