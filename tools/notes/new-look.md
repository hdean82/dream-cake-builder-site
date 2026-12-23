# New Look (private preview, Dec 23)

The owner asked for a site-wide redesign, Studio left out, from two videos they liked. Nothing changes for visitors until they say yes.

- See it: open /new-look. That device then wears the look on every page listed below. "Back to the Current Look" at the top (or ?look=old) turns it off; ?look=new turns it on from any page.
- Idea: one candy color per part of the bakery, the same on the home page, in the menu and in the Orders app. Today butter, Orders pink, Calendar and Kitchen mint, Recipes and Menu peach, Books lilac, Website sky. White sheets for reading; the plum edge only goes on things that count or can be pressed. Titles Gabarito, reading Figtree (six fonts were tried on the real page).
- Files: new-look.html (the new home page), assets/new-look/home.css and home.js (its demo), assets/dcb-look.js (the switch, one script line in each page's head), assets/dcb-fresh.css (the look; every rule starts with html.fresh). tools/site-chrome.py adds the switch and the header and footer.
- Wears it: public pages, account, community, Orders (shop.html). Not: the Studio, pages an artist's customers see, artist websites, and the owner's own tools (queue, history, beta admin, social).
- Go live after the owner's yes: (1) in dcb-look.js make the look on by default and drop the banner; (2) make new-look.html the home page: copy its body, styles and script into index.html, keep index.html's title, description, share tags and structured data, and remove noindex; (3) drop the /new-look lines in _headers; (4) bump the ?v= numbers; (5) check at 390, 820 and 1440 wide.
- Turn off for good: remove the dcb-look.js line from the pages and site-chrome.py, then delete the files above.
