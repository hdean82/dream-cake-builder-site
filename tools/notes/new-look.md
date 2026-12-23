# New Look

## Start here in a new chat (Dec 23)

- The site is closed to everyone but the owner (closed.md). She sees every page once signed in; signed-out checks of closed pages land on the front page, so test locally or on /home-next with her looking.
- The owner on Dec 23: "This design works for now. I do want to expand on it and keep improving." The look is a yes; keep refining it.
- Piper and friends (owner, Dec 23): first "too bright and contrasted", then "I want Piper and them on there we just need to do it in a more organized way." So: /home-next has one even row (.crew: Piper, Dot, Penny, Rosie, one job each, standing on one line). Every other page has ONE friend, always the same small size, beside words about her: Pricing, Free Trial, Help, Contact = Piper; Calculator = Dot; Templates = Penny. The strip above the footer is .palrow. Colors softened with saturate(.8). assets/dcb-friends.js animates every img.pal[data-k]. Use piperslim, never the wide Piper. Rosie's job is in the Studio, so she says it is coming.
- The Studio is held back until the owner relaunches it. Public pages lead with orders and mention it once as "Cake Design Studio, Coming Soon" (/home-next What You Get, Pricing compare table). To bring it back: NAV, GROUPS and FOOT_LINKS in tools/site-chrome.py, HIDE and TOP in help.html, noStudio in assets/piper-help.js, and the plan name and lines on Pricing (git history of Dec 23).
- The Studio channel gave /studio-next the first Rosewood and Timeless look. Leave its files alone.
- Orders is $14.99 a month and $149.90 a year everywhere, live Stripe included (Dec 23, owner said yes). The old $24 and $240 prices are off, not deleted; nobody was on them. Not checked: Pricing signed in on the live site.
- The founder quote lost the words "the design," with the owner's yes (Dec 23).
- When it all opens: set CLOSED to false, give the 44 paused posts new dates she approves, and use the build-up carousels (Work Queue card "Social Posts: Build-Up Series").

- MAIN COLOR: VIOLET #6d4bb5 (owner, Dec 23; rosewood is out, "Don't like it"). Values are in :root of home.css; closed.html matches. /studio-next still wears rosewood; the Studio channel recolors it.

## NOW: /home-next, Violet and Timeless (Dec 23)

The owner picked Violet (#6d4bb5, after first trying Rosewood) and Timeless (Playfair Display 500 for titles, Source Sans 3 for reading) on /looks. home-next.html and assets/home-next/home.css are the whole new home page in that look, private (noindex, no links to it). Edit them by hand.

- Look: white page, thin lines instead of boxes, violet for buttons, the open item and one number, plus the friends' four soft colors in small spots only (owner asked for sweeter colors, Dec 23; last block of home.css, classes pk lv mt yl): icon squares, step numbers, stage labels, plus signs, the line over each plan. Never whole pink sections or candy tiles. Titles and closing are left-aligned, never centered. The cake mascot stands beside the name in the header, small (owner, Dec 23; mark the link data-mascot and load assets/dcb-mascot.js). Piper is small and always introduced as an AI helper.
- READY, NOT SWITCHED (Dec 23): /home-next has its own title, description, share picture (assets/home-next/share.jpg), structured data, verification, signed-in words, news form, old-link landing spots and a violet Ask Piper. The old title and share words were not kept because they sell the Studio.
- To switch after the owner's yes: `python3 tools/home-switch.py --go` (it was run once in a practice copy and worked; `--try DIR` changes nothing). Do it together with opening.
- On the old home page but not here (the owner is asked which to keep): the video; the drag-to-compare picture; the full Switching section; the text-message skit; the long Piper section; How My Orders Go, the second half of Heather's quote and Share Your Story; contracts, refunds, gift vouchers, tastings and one inbox; the phone button bar and "Less than one cake a month"; the Help Us Shape This pop-up (assets/dcb-ideas.js, home page only: it comes along unless dropped, and it covers the news form while someone types).
- Then the other public pages through tools/site-chrome.py, then Orders. Never the Studio or pages an artist's customers see.

## The other public pages (Dec 23, look approved)

Pricing, Free Trial (beta.html), Templates, Calculator, Help and Contact wear the look for everyone. ?look=old on the address shows the old one once.

- Files: assets/dcb-look.js (the switch and the page list PAGES), assets/dcb-violet.css (every rule starts with html.vio, one block per page).
- Each page has its own layout on purpose: Pricing is one open sheet in two columns; Free Trial has the form as a tall column on the right; Calculator is a worksheet with the total beside it; Help has a topic list on the left; Contact lists the ways to reach us on the right; Templates is a reading list beside the preview.
- To add a page: add its name to PAGES, add its block to dcb-violet.css, raise V in dcb-look.js and the ?v= of dcb-look.js on the page.
- The smaller pages wear it too (Dec 23), one layout each: Story = form beside a photo of Heather; Community = boards as rows with topic icons; Account = a settings sheet, words left and boxes right (signed out: sign-in beside a cake photo); Status = the answer as the headline, three columns; Privacy = summary beside the text; Terms = a contents list that stays put; Cake Deposit Policy = a three-step timeline and copy buttons; page not found = four big links; Text Message Consent = the real screen beside the words; Leave List = one short question; Beta Board = filters left, reports right.
- 404.html answers at any address, so its paths start with / and it tells the switch its name (data-page). The plain page bakery customers get is the script at its top; never restyle it.
- Studio held back on these pages: community.html STUDIO = false hides attaching and remixing Studio designs; story.html lost its Studio picture box (git history); account.html shows Open the Studio only to the team and @dreamcakebuilder.com accounts. Privacy and Terms still name the Studio, because those are legal words.
- ORDERS IS BUILT AND LIVE (Dec 23, owner said yes to the pictures in tools/orders-look/mock.html). Files, in load order in shop.html: dcb-orders-base.css (built once from dcb-dainty.css), dcb-orders.css (the look, screen only), dcb-docs.css (customer papers locked to the artist's look, screen and print; also names the two fonts for print). One Order opens as a page to read; Edit Order opens the numbered form. Everything else on an order is folded under Everything Else on This Order. The calendar's side panel sits inside the page.
- Orders leftovers done (Dec 23): phone tabs fit on one line with short names (shortSay, TAB_SHORT in shop.html); How an Order Flows is real text (helpFlow); pop-up windows use rows on thin lines; dark mode looked at on 8 pages and 8 windows. Statement, Business Question and Payment Question were tested Dec 23 too.
- Printing a page from the browser menu (not the Print buttons) comes out squeezed. It did before the redesign too.
- PIPING BAGS (owner, Dec 23): back to the drawn bags, no 3D ones. Files assets/friends/piper, dot, rosie, penny .svg (they pipe on their own, no script) and -still.svg copies, all 390 tall: widths 267, 265, 258, 321. Raise their ?v= when build.py changes them. Older lines here about data-k and piperslim pictures are out of date. The Studio, studio-next and Piper's chat on Studio pages still show the 3D ones until the Studio channel changes them.
- Community and signed-in menus done (Dec 23): assets/dcb-appnav.js draws both, one list of links; dcb-site.js uses it on our pages. studioOk() decides who sees Open the Studio.
- Help guides done (Dec 23): 18 pictures retaken by tools/guides/shoot.js (made-up orders, writes the number spots into guides.json), steps rewritten for the new screens, violet frames with the number on the right corner. The Studio and Piper guides stay hidden with old pictures until the Studio is back.
- Home page pieces kept from the old page (Dec 23, owner said yes): Switching, extras list, full quote, phone buttons, price line. Left out: the pop-up and everything about the Studio.
- Still to do: opening the site (closed.md).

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
