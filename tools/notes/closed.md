# Closed for the Redesign (Dec 23)

The owner: "I want to put a beta update and cut off access to everyone", "No one but me", "All I want is a front homepage temporarily". Do not open it again until the owner says so.

- What visitors get: closed.html as the front page. Every other page of ours sends them there.
- Who gets in: the owner (dcb_team cookie, given after signing in on /account with the admin account). Also our own test accounts and the Canva reviewer, because their email is on dreamcakebuilder.com (the Canva app is still in review, see history.md). The one other artist is locked out too (owner, Dec 23).
- Still open to everyone: what a bakery's customers use (artist websites, order forms, quotes, payments, reviews, cake review links in the Studio), sign-in, privacy and terms. The list is STAY_OPEN in functions/_middleware.js.
- The owner sees closed.html at / as well, with a line of links on top. The old home page is still index.html.
- No database change and nothing deleted. Plans and accounts are as they were.
- _routes.json now sends every page through the middleware (before, only a list). /o/* and /l/* short links stay out of it on purpose.

To open again: set CLOSED to false in functions/_middleware.js. The new home page (home-next.html) should go live at the same time, see new-look.md.

## Social posts paused (owner said yes, Dec 23)
(Update, Dec 23: 10 of these rows were deleted on the owner's yes, 34 are left, plus She Rides Up Front, 2 rows.) 44 Dream Cake Builder posts went from scheduled to draft in public.social_posts. Their dates were kept, and error says "Paused Dec 23 while the site is closed." The two posts that only go to the Sprinkle Me Silly pages (47 Texts, Dec 27) are still scheduled: they point to the bakery's own site.
When the site opens: do not just switch them back. A post more than 2 hours past its time is marked failed. Give the owner new dates to approve first; leave out the Christmas ones (Santa's Quote, Night Before Pickup, Sorry We're Merry), and check the pictures still match the new look.

## Opening list (Dec 23; only on the owner's "open it")
1. Home: run `python3 tools/home-switch.py --go`. It makes home-next.html the home page.
2. CLOSED = false in functions/_middleware.js. Run `node tools/sim/gate/gate.mjs` before and after (it checks closed and open).
3. Checkout: DCB_BILLING_MODE has been live since Dec 20, so real buying opens with the site. Unchecked: Business $39 and $390 in Stripe, and one real purchase.
4. Posts: the order is approved, see POST DATES below. Ask for the opening day, move the dates to match, and get a yes before scheduling. The build-up posts (card 742594b5) are not made yet. Stories wait until the build is finished (Work Queue card 98247a1b).

## POST DATES (Dec 23; owner said yes to this order and one post a day. NOTHING IS SCHEDULED: the owner gives the opening day first)
Posts only. The Stories wait until the build is finished (Work Queue card). One a day at 10 AM Central, if opening day is Tue Jan 5, 2027. If it opens another day, everything moves by the same number of days, except the two noted.
Jan 6 Remind Me Next Year (says "back next month" and "last February": must go out in January) · 7 Your Pocket Office · 8 Meet the Team · 9 She Rides Up Front · 10 Do I Have Eggs? · 11 Reel: Fridge, Retired (its picture shows Monday, January 11 as Today: retake it if the date moves) · 12 Order Facts · 13 Reel: Nuts? Not on Dot's Watch · 14 Cake Weather · 15 The Pickup Parade · 16 Reel: Cake Math? Not Tonight · 17 Cake Week Tarot · 18 What Do I Do First · 19 Penny Writes the Awkward One · 20 Reel: Ghosted? Gently Handled · 21 Not a Contract · 22 Who Is Brenda · 23 Seven Spreadsheets.
She Rides Up Front is set for the Dream Cake Builder pages only; the other 17 also go to the Sprinkle Me Silly pages.

Ready since Dec 23 (LIVE, nothing shows while closed):
- The Studio stays closed after opening: STUDIO_HELD = true in functions/_middleware.js sends /studio and /studio-old (the old Studio, ours only) to the home page; /studio-next now goes to /studio. Still open: customers' links (review, view=1, attach=1), the team, our own accounts. Artists with old Studio designs can't open them until STUDIO_HELD is false. /studio is out of sitemap.xml; put it back then.
- Emails no longer sell the Studio: the update list welcome, the trial emails, the footers. The second "thanks for applying to the beta" email to new trials is off.
- 13 carousels and 3 reels retaken with the violet screens (tools/social/batch10), files *-2026-12-23*, links changed on the draft rows, still draft with their old dates.

- Ask Piper only says Cake Design Studio, Coming Soon (everywhere but inside the Studio). The Studio answers wait in assets/help.json under "held". When the Studio opens: python3 tools/studio-help.py --open, STUDIO_HELD = false in assets/piper-help.js, empty HIDE in help.html. Piper's server words switch back by themselves.
- Before opening: Resend Pro, $20 a month (tools/notes/email-demos.md has the numbers).

Done Dec 23: our own emails wear The First Day look (tools/notes/email-demos.md), except the two the Studio sends. Not done: the support reply drafter still calls the site a 3D cake design Studio in its instructions (tools/edge-functions/support-draft/index.ts), but its answers no longer cover the Studio.

## Owner's standing rules (Dec 23; the owner no longer pastes these, so follow them in every chat)
- Keep the site closed and all Dream Cake Builder posts as drafts. Open the site only when the owner says "open it". Schedule nothing until the owner gives the opening day and says yes. Stories wait until the owner says the build is finished.
- Testing: the pretend artist Junie Marlowe Cakes, made-up information only, test emails only to hello@dreamcakebuilder.com. No real charges; never email or text real customers. Ask before signing up another pretend artist.
- Look: Violet and Timeless. Only say "Cake Design Studio, Coming Soon." Don't touch Studio files (the Studio chat owns them). Short replies in plain words, pictures before big changes, one job at a time with the owner's yes before the next, a handoff after each job.
- Texting: the "Text Me About My Order" box and the texts go on together on Sprinkle Me Silly's form, only when the number is bought, approved and live, and the owner says so. If Twilio must see the box sooner, ask first. Dream has its own EIN since Dec 23, as a sole proprietor with the trade name Dream Cake Builder (a first letter was for a different LLC, never use that one). New local number. Ask before buying or registering; check the exact price on the owner's screen first. Never ask for ID numbers, card or keys in chat. Owner, Dec 23, later: build buying a number inside Dream FIRST; Sprinkle Me Silly buys the first one through it (the texting chat has this job; show pictures first).
- REMINDERS (owner, Dec 23: "Save reminders but stop repeating it"). Do NOT list these in replies. Say one only when it is due or the owner asks, once, in one line. Keep replies and handoffs short to save usage.
  - Sunday, December 27, 2:00 PM Central: the Sprinkle Me Silly post ("7 days before pickup" fits orders of $200 and up; smaller orders, or ones within 2 weeks, pay in full).
  - Before January 1: cancel the Stripe Business trial.
  - Before opening: Resend Pro ($20 a month) and one real purchase.
  - Twilio: a person answered the fees on Dec 24; the last 5 questions (twilio-message.md) were sent, waiting for the answer in the support inbox. A weekday inbox check is set until January 13, and a reminder for January 14, 10:00 AM Central, to ask Twilio for the reseller change once the EIN should be ready. Register from mid January, only with the owner's yes.
  - EIN letter saved; Stripe has the same legal owner as the EIN.

## Next jobs, in order (Dec 23)
1. DONE Dec 23, LIVE: confirm.html in Violet and Timeless with the cut-open cake (history.md, CONFIRM PAGE).
2. DONE Dec 23, LIVE: delivery orders say delivery, shipped orders say ship, both checked signed in as Junie (history.md, DELIVERY WORDS).
3. Buying a bakery number inside Dream: BUILT Dec 23, live in practice mode for Junie only. Read tools/notes/bakery-number.md. Waiting on Twilio's answers (tools/notes/twilio-message.md). No Twilio sign-up or purchase.
