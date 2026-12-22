# Simulation team brief (Dec 22). Artist websites made with Dream Cake Builder.
Owner's words: "test all the websites again for errors, bugs, things not working, things working, what's missing, what could be better. Most important: attention to detail, creativity, creating websites that aren't just cloning each other, sophisticated, organized, fonts read good."

READ-ONLY ROUND. Do not edit the repo, push, publish, sign in, send any form, pay, email anyone, or write to any database. Report only.

What it is: one page, /home/user/dream-cake-builder-site/site.html, draws a cake artist's website in 28 looks. CSS per look: tools/sig/*.css. Notes: CLAUDE.md Handoff, lines 55-80 (long; grep for your template). Fixed or decided things are listed there: don't re-report decisions (Retro's square grid, "Stock Photo" labels, photo-guessed colors on Painted Garden, Noir's light order form panel waiting on another chat, request.html booked-date and slice links waiting on another chat).
- 20 standard: boutique classic editorial soft modern whimsy rustic minimal luxe pastel garden coastal retro parisian bubblegum cocoa berry citrus marble vintage
- 8 full-page: gingham=Buttercup candy=Hooray atelier=Maison midnight=Noir farmhouse=Farmhouse painted=Painted Garden patisserie=Patisserie Window whipped=Whipped
Live address: https://www.dreamcakebuilder.com/site?shop=demo&tpl=KEY&o=zz:1 plus &v=gallery|flavors|guides|about|reviews|faq|servings|dates|order (add nothing for home). A sample bakery; the 8 full-page ones each have their own demo words.
Classic, Editorial and Soft take the artist's own Order Form colors and fonts.

Captured already (fully scrolled, live), in /tmp/claude-0/s/737684049241/scratchpad/sim :
- sheets/KEY_phone_N.jpg and KEY_computer_N.jpg: home page cut into columns, read LEFT column top to bottom, then the next. KEY_inner_phone.jpg / KEY_inner_computer.jpg: tops of the other 9 pages.
- sheets/WALL_*.jpg: all templates side by side.
- shots/KEY_VIEW_WIDTH.jpg: full-size originals (390, 820, 1280). Crop with PIL when you need detail; never open a whole 6000 px page to judge type.
- data/all.json: per page, errors, broken images, over (sideways px), small (<12px text), low (contrast below WCAG AA on SOLID backgrounds only; words over photos are not measured), clip, off, tap (<30px tall), fonts, sections.
  These measures give false alarms (closed menus, wrapped text, colors painted by pseudo-elements). LOOK at the picture before reporting. Fixed headers and phone bars can appear mid-picture in full-page captures: that is the camera, not a bug. A calendar or sticky item may do the same.

Browser: node + require('playwright'), chromium.launch(), no options. At most 2 pages open at once. Keep each script near a minute; split and run parts at the same time. Put scripts and pictures in sim/work/<your role>/.
Rules of the house: no round pill buttons; Title Case labels and buttons (the full-page templates' headlines may be sentence case on purpose); nothing generic; nothing about Piper on artist sites; no false claims; an artist may sell cookies or cupcakes, not cakes.

REPORT: write sim/reports/<role>.md. Each finding: template + page + width, what you saw, how you PROVED it (pixels, measurement, repeat), severity (Broken / Looks Wrong / Could Be Better), smallest fix, with file:line if it's code. Say plainly what you did not check. Do not pad: 8 true findings beat 30 maybes. Also list what is genuinely good. Reply with a summary under 400 words.
