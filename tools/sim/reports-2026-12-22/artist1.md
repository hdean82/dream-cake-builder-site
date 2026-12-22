# artist1: Celeste Marchetti, "Marchetti & Daughter Cake Atelier" (laptop, 1440)
Tried Maison > Luxe > Marble > Maison (Discard used once). Final: Maison, own green #2f3a30, 7 photos, sections reordered, 3 pages hidden, 4 renamed. Pictures: work/artist1/. Published: builds/artist1.json.

## Broken
1. **Gallery, Upload Photos button can't be read.** Dark mauve rgb(121,83,110) on magenta rgb(193,44,126). Seen in two separate accounts (11_upload_btn.png, 12.png). Cause: assets/dcb-dainty.css:52 `#main .field label{color:var(--muted)}` beats `.btn.primary`. Fix: `.field label:not(.btn)` (same for #dialog). It also greys Choose Photo / Change Photo beside the purple Stock Photos.
2. **Marble, computer, long shop name: "Cake Guides" sits under Request a Cake.** Overlap 26 px at 1280 and 1366, 73 px at 1440 (hdr_marble_1440.png). Cause: site.html:147 the button is position:absolute, so the menu can't see it. Garden (same header) clears it by 35 px; Farmhouse is fine. Fix: reserve the button's width, or fold the menu when it doesn't fit.
3. **New gallery photos never appear in the Live Preview.** 12 s after uploading, still no gallery; they came after the frame was reloaded. Seen in two accounts. Cause: shop.html:3839 and wspTick only compare dcbSiteDraft(), which holds no gallery. Renaming and starring don't refresh it either. Fix: call wspLoad(true) after a gallery change.
4. **See All Templates before the website is switched on: all 28 previews would say "Website Coming Soon".** 02.png. site-templates.html uses the artist's own shop, and site.html:2635 draws that page when shop_site answers nothing. CAUTION: the lab fakes that answer, so confirm with a real unpublished account. Fix: fall back to the demo bakery.

## Looks Wrong
5. **"Computer" preview is not the computer layout.** At a 1440 window the frame is 644 px wide, so it shows the phone/tablet design with the Menu button (04, 20, 30_luxe). Celeste never sees her real computer page without opening it. Fix: draw at 1280 and scale down, as site-templates.html fit() already does.
6. **Settings open part way down.** From a scrolled list, Flavors and Menu opened 720 px down with title, Back and Save off screen (repeated in a fresh run). shop.html:8253 scrolls the window, but #main is what scrolls. Fix: also set $("main").scrollTop=0 (dcbSiteEdit already does).
7. **Clicking a link inside the preview keeps the old scroll.** Home at 3000 px > See All 7 Cakes landed at the Gallery footer (53.png, repeated). Fix: only restore scroll when the page is the same.
8. **Colors swatches lie.** With Maison (burgundy) or Marble (gold), "Template's color" shows hot pink #c12c7e and a pink band (s_Colors.png, 41_discard.png). Fix: show the template's own values.
9. **Marble centering is half done** (also in the demo): hero name and welcome centered, small line and buttons left; section headings centered but their short line sits at the left (marble_cmp.png). Two categories leave the third column empty.
10. **Maison phone, long name: the wrong word shouts.** At 390x844: "Marchetti & Daughter" 37 px, "Cake" 133 px, "Atelier" 114 px. At 390x700 to 800 it breaks as "Marchetti & / Daughter Cake / Atelier", so the editor's phone preview shows a different break from a real 844 phone. poster(), site.html:3166. Fix: prefer the break with the most even sizes.
11. **Maison computer hero cuts the top off a tall cake** (hero_cmp.png). Fixed object-position 50% 62% (tools/sig/70-maison.css:32), no way to move the photo. The template's own advice asks for tall photos.
12. **Renamed pages keep the old heading.** Menu says The Work / The Tasting / The Atelier; the pages say Our Cakes & Treats / Flavors & Fillings / Meet the Artist (inner_1280.jpg).
13. **Luxe and Marble phone headers cut the name off**: "Marchetti & Daughter Cak…", "Marchetti & Daughter…" (lm_p.jpg).
14. Show, Hide or Rename Pages: some tick boxes are squashed; My Orders is 6 px wide, Cake Guides 8, others 13 (50.png). Fix: `.wspg input{flex:none}` (shop.html:1262).
15. Gallery search box has the browser's grey inset border (12.png).

## Could Be Better
- Reordering took 16 arrow clicks for 8 sections; no dragging, and keyboard focus is lost after each click.
- The preview stays on the hero while you edit Questions or Story.
- Tagline help says "the thin line across the very top". On Maison it is the headline (computer) or the italic line under the photo (phone).
- Social Links says to add the carousel "under Add a Section, below". It isn't on that screen.
- Photo titles start as file names ("garland close"), live at once.
- Marble sets the whole story in capitals; tiring to read.
- Guide button still says "(Or Skip This Step)" after you've typed.

## Missing for a wedding-only artist
- No way to change "Request a Cake", "Ready for Your Dream Cake?", "Share your celebration details", "Meet the Artist", "Good Questions", "What's Inside", "Our Cakes & Treats". Added sections do allow their own button words.
- No wedding choice in What Do You Make? The search box suggests "unicorn", Google title says Custom Cakes.
- "Next open: Jan 5, Jan 6, Jan 7" undersells someone booked months ahead. Wants "Now booking autumn 2027".
- No plain "from $1,800" line; I used Text and Photo and a question.
- No photo positioning; gallery order is upload order plus Feature.
- "Sprinkled With Love" in the footer jars on a quiet luxury site.

## Works well
Five-step guide to live in about 8 clicks. Words, photos and order survived every template change. Save, Discard and the "not saved yet" line are clear. Edit buttons in the preview open the right screen; editing keeps the preview's scroll. Pale gold accent got dark button words by itself. No sideways scroll and no page errors on any page at 390 or 1280 (Order page logged two blocked outside requests, a lab limit).

## Would she post it? Clones?
Yes, Maison, proudly: big quiet type, uneven gallery, real rhythm. Luxe and Marble would not make the cut: same skeleton as each other (same small line, heading, cards, numbered circles, closing band) in different paint. A friend on Maison with her own photos, color and order would be a cousin, not a twin; the fixed headings above are what would give it away.

## Not checked
Real phone or Safari, signed-in account, address, email, payments, AI writers, sending the order form, reviews, Earlier Versions. Flavor lists and order form colors are lab samples, so not judged.
