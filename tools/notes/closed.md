# Closed for the Redesign (Dec 23)

The owner: "I want to put a beta update and cut off access to everyone", "No one but me", "All I want is a front homepage temporarily". Do not open it again until the owner says so.

- What visitors get: closed.html as the front page. Every other page of ours sends them there.
- Who gets in: the owner (dcb_team cookie, given after signing in on /account with the admin account). Also our own test accounts and the Canva reviewer, because their email is on dreamcakebuilder.com (the Canva app is still in review, see history.md). The one other artist is locked out too (owner, Dec 23).
- Still open to everyone: what a bakery's customers use (artist websites, order forms, quotes, payments, reviews, cake review links in the Studio), sign-in, privacy and terms. The list is STAY_OPEN in functions/_middleware.js.
- The owner sees closed.html at / as well, with a line of links on top. The old home page is still index.html.
- No database change and nothing deleted. Plans and accounts are as they were.
- _routes.json now sends every page through the middleware (before, only a list). /o/* and /l/* short links stay out of it on purpose.

To open again: set CLOSED to false in functions/_middleware.js. The new home page (home-next.html) should go live at the same time, see new-look.md.
