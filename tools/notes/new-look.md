# New Look

## Start here in a new chat (Dec 23)

- The site is closed to everyone but the owner (closed.md). She sees every page once signed in; signed-out checks of closed pages land on the front page, so test locally or on /home-next with her looking.
- Waiting on the owner: a yes or changes on /home-next. She has not said either yet.
- Piper and her friends are on /home-next since Dec 23, small. Sizes come from --k in home.css (.crew, .one, .duo); any img with data-k pipes once when it comes into view, then hops (script at the bottom of home-next.html). Use data-k="piperslim" for Piper, never the old wide one. Reuse these on the other pages: one friend standing on a line that is already there. The big 3D mascot was turned down before.
- The Studio channel gave /studio-next the first Rosewood and Timeless look. Leave its files alone.
- When it all opens: set CLOSED to false, give the 44 paused posts new dates she approves, and use the build-up carousels (Work Queue card "Social Posts: Build-Up Series").

- MAIN COLOR: VIOLET #6d4bb5 (owner, Dec 23; rosewood is out, "Don't like it"). Values are in :root of home.css; closed.html matches. /studio-next still wears rosewood; the Studio channel recolors it.

## NOW: /home-next, Violet and Timeless (Dec 23)

The owner picked Violet (#6d4bb5, after first trying Rosewood) and Timeless (Playfair Display 500 for titles, Source Sans 3 for reading) on /looks. home-next.html and assets/home-next/home.css are the whole new home page in that look, private (noindex, no links to it). Edit them by hand.

- Look: white page, thin lines instead of boxes, violet for buttons, the open item and one number, plus the friends' four soft colors in small spots only (owner asked for sweeter colors, Dec 23; last block of home.css, classes pk lv mt yl): icon squares, step numbers, stage labels, plus signs, the line over each plan. Never whole pink sections or candy tiles. Titles and closing are left-aligned, never centered. The cake mascot stands beside the name in the header, small (owner, Dec 23; mark the link data-mascot and load assets/dcb-mascot.js). Piper is small and always introduced as an AI helper.
- To make it the home page after a yes: keep index.html's title, description, share tags, structured data and site verification; add data-trial and data-acct to the links and load assets/dcb-site.js (signed-in words, Ask Piper) and check that its styles do not clash; bring over the email news form (#launchForm); remove noindex and the _headers lines; make sure old links still land (#how-it-works, #piper, #everything exist).
- On the old home page but not here: the video, the email news form, the full Switching section, the drag-to-compare picture.
- Then the other public pages through tools/site-chrome.py, then Orders. Never the Studio or pages an artist's customers see.

## The other public pages (Dec 23, private, waiting on the owner's yes)

Pricing, Free Trial (beta.html), Templates, Calculator, Help and Contact wear the look when the address ends in ?look=violet. That device keeps it; ?look=old turns it off. Words, prices, forms and scripts are the same pages, only dressed differently.

- Files: assets/dcb-look.js (the switch and the page list PAGES), assets/dcb-violet.css (every rule starts with html.vio, one block per page), assets/dcb-violet.js (places the friends; Piper's old wide pictures become the slim one).
- Each page has its own layout on purpose: Pricing is one open sheet in two columns; Free Trial has the form as a tall column on the right; Calculator is a worksheet with the total beside it; Help has a topic list on the left; Contact lists the ways to reach us on the right; Templates is a reading list beside the preview.
- Friends: Penny on Pricing and Calculator, Dot and Rosie on Free Trial, Rosie on Templates, Piper on Help, Contact and the Piper packs.
- To add a page: add its name to PAGES, add its block to dcb-violet.css, raise V in dcb-look.js and the ?v= of dcb-look.js on the page.
- Go live after a yes: set LIVE to true in dcb-look.js and raise its ?v= on the pages.
- Still to do: story, community, account, status, privacy, terms, cake-deposit-policy, 404, sms-consent, leave-list, beta-board. Pictures inside the Help guides still show the old look; retake them after Orders is redone.

# The first try (REJECTED by the owner, Dec 23; switched off)

## Next version: /looks (Dec 23)

The owner liked a cleaner picture ("That's a great start") and asked for more sophistication, color options and fonts. /looks (looks.html, noindex, no links to it) is a page to choose from: 6 colors, 5 fonts, remembered in the address (/looks#Wine-Magazine). It is one hand-written file with its colors in C and fonts in F at the bottom. Nothing on it works and nothing else on the site uses it. After a pick, build the home page first and show it.

## The first version

The owner's words: "I hate this. It doesn't look professional, sophisticated or anything." Both versions are out: candy tiles with thick edges, and the pink wash with white boxes and one berry color. Don't bring either back. Show pictures of a direction and get a yes before building anything. The switch (OPEN in dcb-look.js) and the page list below can be reused for the next look.

The owner asked for a site-wide redesign, Studio left out, from two videos they liked. Nothing changes for visitors until they say yes.

- See it: open /new-look. That device then wears the look on every page listed below. "Back to the Current Look" at the top (or ?look=old) turns it off; ?look=new turns it on from any page.
- Idea (second version, the owner picked the cleaner video, Dec 23): one soft blush background, plain white cards with thin lines and soft shadows, one berry color for the button to press, the open menu item and the one number that matters most. Green only means done or paid, amber only means waiting. No candy tiles, no thick edges; the first version had both and the owner preferred this. Titles Onest, reading Figtree (eleven fonts tried on the real page).
- Files: new-look.html (the new home page), assets/new-look/home.css and home.js (its demo), assets/dcb-look.js (the switch, one script line in each page's head), assets/dcb-fresh.css (the look; every rule starts with html.fresh). tools/site-chrome.py adds the switch and the header and footer.
- Wears it: public pages, account, community, Orders (shop.html). Not: the Studio, pages an artist's customers see, artist websites, and the owner's own tools (queue, history, beta admin, social).
- Go live after the owner's yes: (1) in dcb-look.js make the look on by default and drop the banner; (2) make new-look.html the home page: copy its body, styles and script into index.html, keep index.html's title, description, share tags and structured data, and remove noindex; (3) drop the /new-look lines in _headers; (4) bump the ?v= numbers; (5) check at 390, 820 and 1440 wide.
- Turn off for good: remove the dcb-look.js line from the pages and site-chrome.py, then delete the files above.
