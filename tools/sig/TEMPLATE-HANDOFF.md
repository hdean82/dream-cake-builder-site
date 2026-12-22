# More Website Template Designs: Handoff (Dec 22)

The owner asked for this handoff on Dec 22, so new ideas are wanted now. Read the Handoff section of CLAUDE.md too; it holds the detail on each finished template.

## Where It Stands
- 30 templates are offered. 12 are full-page designs of their own: Classic (cake museum), Soft (sunrise to sunset), Maison, Noir Bakehouse, Hooray, Farmhouse, Buttercup, Painted Garden, Patisserie Window, Whipped, Dollhouse, Teacake.
- The other 18 share one page layout in different outfits: Boutique, Editorial, Modern, Whimsy, Rustic, Minimal, Luxe, Pastel, Garden, Coastal, Retro, Parisian, Bubblegum, Cocoa, Berry, Citrus, Marble, Vintage. Review and ratings, written before Classic and Soft were rebuilt: tools/sim/reports-2026-12-22/clones.md.
- Hidden and never approved: sunburst, hearth, mocha, lavender, linen. Leave them alone.
- Nothing is half built. Asked, not answered yet: a font and title check of the other 29 templates (pictures first).
- Dollhouse (Dec 22) is live. Teacake is built on branch claude/teacake-template and waits for a test round and the owner's yes. No template is waiting; start again at step 1 when the owner asks for the next one.

## What To Do First
1. Show 3 different ideas, each as ONE first phone screen, pictures only. The owner picks.
2. For the pick, draw the whole page as pictures, phone and computer each designed on its own.
3. Build only after a yes. Then a fresh review, fix its findings, publish, and give the owner the try link.
One template at a time.

Two ways to go, the owner's choice: rebuild one of the 18 as a full page of its own (how Classic and Soft were done), or add a brand new one. Editorial is the only template on the Studio + Orders plan that still has the shared layout, so it is the suggested first rebuild.

## What the Owner Wants
- A real idea or place behind the page, not a color change. Different KINDS of sections, in a different order, every time ("make the sections random, you have all sections the same").
- Phone must not look like every other phone page ("on mobile they just all look the same").
- Detail, sophistication and easy-to-read fonts. Title Case. No round pill buttons, no sideways-scrolling rows.
- Our own designs. A template the owner sends is for mood only; never copy its layout.

## Already Used, Don't Repeat
Museum, day from sunrise to sunset, fashion lookbook, midnight movie, candy party, farmhouse towel stripe, gingham picnic and guest counter, flower garden and color flower, Paris shopfront, piped cream edges, dollhouse with a room per section, recipe box with tabs as the menu (Teacake).
Overused: a date box as the ending, "When's the party?", "Hi, I'm Maya", "Pick a flavor", the same demo cakes.

## Rejected, Never Offer Again
Recipe Tin (Teacake is a different recipe box the owner asked for and approved), Moonlit Party, First Class (postage stamps), the first 10 premium looks, and the Dream home page redesign of Dec 22 (big solid color blocks, drag-the-cake hero, layer cake of features: "Hate it").

## Files
- Pictures: a new folder in tools/sig/designs. Copy the shape of tools/sig/designs/classic (phone.html, desk.html, shot.js).
- Page code: site.html (search "if(CM)" for Classic, "SDY" for Soft). CSS: a new tools/sig/81-name.css, then run python3 tools/sig/build.py. Never edit the built block in site.html.
- Demo photos and words: assets/demo/demo-site.json, its own key and its own cakes.

## Checklist When One Goes Live
- site.html: TEMPLATES, PRESET, HERO_OF, TN.
- shop.html: SITE_STYLES, TPL_LIGHT, SITE_SEQ (must match the page's own section order), and PREM_BIZ if it is new and for Business.
- site-templates.html: T, and PREM_BIZ (same list).
- functions/_middleware.js: allow its assets folder on artists' own web addresses.
- Supabase, brand new keys only: shop_private.clean_site must accept the key, or every Save drops it; add the row in site_templates_premium with included = true.
- Brand new only: the count (30 now) in index.html, pricing.html, shop.html, site-templates.html and assets/help.json. Also assets/dcb-labels.js (SITE) and the lists in tools/sim.
- Rebuilding a look that artists already use: check which live websites use it first. No artist's page may change until that artist picks the template again.
- Test with little data too: no photos, 1 photo, no reviews, a long name, a dark logo, the artist's own colors, a cookie shop.
- Fonts and words: follow the FONTS AND WORDS rule in CLAUDE.md. Show the owner the first screen with the real fonts and real titles, and check forced dark mode.
- python3 tools/check-names.py takes over 2 minutes: run it in the background, publish only when it says OK.

## Not Tested on Any Template Yet
A real iPhone, Safari, a real signed-in account, an artist's own web address.
