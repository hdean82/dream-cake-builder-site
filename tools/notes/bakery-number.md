# Get a Bakery Number (buying a texting number inside Dream)
Owner approved the drawings and rules Dec 23. Drawings: `tools/sim/texts/number-mock.js`. Build it in PRACTICE MODE only: pretend numbers, pretend payments, Junie Marlowe Cakes only, nothing bought or charged. Sprinkle Me Silly is the first real buyer, later.

## Approved
- $25 setup once, $9 a month, 100 texts a month. Tap to Text stays free. Dream's own cost, estimated: about $21 once, $4 to $6 a month.
- Steps: price, Who Is It For (EIN or sole owner), Pick Your Number, Check and Pay, Almost There, Turn On Texts. The order form box and the texts start together.
- An EIN is never saved in Dream. In practice don't ask for it, say so.
- Cancel: works to the end of the paid month, then texts and the box stop. Held 30 days, then given up. Same if they leave Dream. They can take the number to another company in that time.
- Payment fails: email, 7 days to fix, then paused and the same 30 days.
- Past texts stay in Messages while they have an account. The $25 isn't returned. After the 30 days: new number, new review, another $25.
- Check and Pay says: "Cancel anytime. We hold your number for 30 days, and you can take it with you." The cancel button shows the last day first. Tell them to take the old number off cards and their website.

## Built (Dec 23, LIVE in practice mode, Junie Marlowe Cakes only)
- Database: table `shop_number_signups`, `shop_number_act(p_action, p)`, `shop_private.number_tick` for the dates. No row = feature hidden for that bakery; test=false is refused. The database decides, the screens only show the row.
- Screens: shop.html, everything named NB or nb, on Email Templates (`tlSection`, `nbCard`, `vNumber`, `nbBody`). Styles at the end of assets/dcb-orders.css.
- States: start, code, review, texts, fix, ready, live, ending, late, held, gone. Actions: numbers, pay, resubmit, resend, on, off, cancel, keep, back, payfix, move, look (only moves the dates along). Practice buttons: p_yes, p_old, p_ok, p_no, p_late, p_time.
- Fixed while testing: fixing a payment no longer turns texts back on when the artist had them off; Off works while a payment is late; in practice the month rolls on by itself.
- Rules in the words: bringing a number back in the 30 days costs one month, no $25. Texts off still costs $9 a month, and the page says so. Canceling while a payment is late ends it that day.
- MISSED PAYMENT AT ANY STEP (owner yes, Dec 23): waiting, declined, approved or on, the same 7 days, then 30 days held. `was` remembers the step, and paying puts them back there. The artist never owes a bill; coming back in the 30 days costs $9. When real: nothing is bought or sent for review until the first payment clears, and a declined sign-up is not sent again until it is paid for by whoever the owner picks. Not handled yet: a payment disputed with the bank, and an approval that arrives while a payment is late.
- Tests: tools/sim/texts/number.js (phone and computer, DARK=1 for dark mode), screens.js, sender.mjs. 40 database checks passed. Walked through live as Junie: buy, declined, approved, on, off, payment failed, cancel, taking it, held, given up. The order form box went on and off with the texts. No text sent, nothing charged.
- SECOND LIVE WALK (Dec 23, signed in as Junie, phone and computer sizes, 69 checks on the computer): declined shows $15 before sending and sends again (as a sole owner and with an EIN, from both review steps); a missed payment at code, review, texts, declined, ready and live goes back to the same step, also after a refresh; the Google Voice note shows for sole owners only, on sign-up and on One Thing to Fix; cancel, hold and given up work. Fixed: Back from the number pages landed at the top of Email Templates, now on the number card.
- FOR A REAL BAKER (owner approved 17 fixes, Dec 23; these replace the older words above):
  - Every screen starts with "Practice Mode: no charge, texts off". The pretend buttons sit in one closed Practice Tools line. Both show only while the row's test is true.
  - 3 steps, not 4. After paying the title says what is happening: Reply YES to Our Text, or Waiting for Approval. No screen promises an email, none exist yet.
  - Money is said before the button: $25 not returned, $9 starts the day they pay even while they wait, $15 only if they send it again.
  - No EIN: we text the cell once, Google Voice won't work. With an EIN: Name on Your IRS Letter (starts blank, saved in the bakery column). BEFORE REAL: the sign-up needs its own column for that name, so both names can be sent.
  - After a no, the boxes named in the reason are marked Check This (nbBad1). A reason that names nothing says Check every box.
  - Why They Might Say No (nbWhy, owner yes, Dec 23): opens when tapped, under the $15 on Check and Pay and after a no. With an EIN: the name must match the IRS letter, a new EIN can take weeks. Everyone: real cell and address. From our notes, Twilio has not confirmed the list. Who pays: see WHO PAYS THE $15.
  - The app can redraw by itself (a cloud save finishing) while someone types; vNumber puts the cursor back so no letters are lost. The fix page's back link says Back. A bakery name shows exactly as typed, code in it never runs (never take esc() off).
  - Letting go is said one way: cancel, on hold 30 days, released, always with the date. Taking the number to another company is HIDDEN until it is real (owner): no button and no words. The database action move is still there. The old "your number is safe while you move it" was not true, the hold still ended. Before it comes back, the hold must wait for the move.
  - Back and refresh: each screen is an entry in the browser's history (nbPush, nbAt, nbSync). What they type stays in that tab only (sessionStorage dcb-nb), and is cleared when they pay or sign out. The box My information is true is never remembered.
  - Phone top bar: each line of the name is its own piece that never breaks, so bigger text or a missing font can't make three lines.
  - number.js now tests real Back and Forward, refresh before and after paying, and the top bar at 360, 375, 390 and 430, light and dark.
- Junie is back at the first screen, and her practice texts are off until she goes through the steps again. Sign in as her with Email Me a Code; the code goes to hello@.

## Next
1. The owner looks and says what to change.
2. The owner sends tools/notes/twilio-message.md. The price of a second try is on the page, and who pays is decided (WHO PAYS THE $15).
3. No help.json answer yet: add it when it is real.
- PHONE TOP BAR (owner picked it from pictures, Dec 23): the Dream Cake Builder name is always two lines, on main pages and inside pages, in the same spot (assets/dcb-orders.css, by #appbar). Checked at 360, 375, 390 and 430.

## Before it is real (ask first)
- WHO PAYS THE $15: THE POLICY (owner, Dec 24; replaces every older rule about a second try). Built as code in tools/edge-functions/_shared/a2p, tested, NOT connected to any page, database or payment. LIVE is false and the code has no way to charge, text or email.
  1. SAME WORDS FOR EVERYONE (wording-lock.js). Every bakery sends the same words to review, only its name and link change. Bakers never edit them. Our own bakery goes first and nobody else can pay until those words pass. Passed words are locked by a fingerprint: changing them, even one letter in assets/dcb-texts.js, stops new sign-ups until the owner says yes and our own bakery has tried them. The words in wording() are a DRAFT, the owner has not approved them.
  2. REVIEWERS SEE THE BOX (LIVE). Any order form opened with &optin=1 shows the Text Me About My Order box before texts are on, needs no sign-in, says For Reviewers, and can't send anything. Customers see no change. That link goes in the sign-up.
  3. CHECKED BEFORE PAY AND BEFORE A FREE TRY (pre-signup-gate.js), the same check for both: a real cell (a lookup says mobile), a full address that was found, the IRS letter name typed twice the same, an EIN at least 30 days old by the date on the letter (30 is our pick, not Twilio's), the reviewer's box showing, and the words open. Can't check it = no, with a plain reason. Never ask for the EIN itself.
  4. A NO (a2p-policy.js holds the code list, billing-decision.js the money):
     - The baker's information was wrong: they pay $15, once for each try, however many times they tap.
     - Dream's words, consent or pages: no Pay button, This One Is on Us, all new sign-ups freeze until our own bakery passes with the fix, the $9 pauses and the lost days go on the end of their paid month.
     - Both, a code not on the list, a code that doesn't say whose fault it is, or two different answers: needs_review. Nobody is charged, the next $9 waits too, and only the owner settles it. If both were wrong the words still freeze, because they are known to be bad.
     - A baker stuck behind a freeze gets their $9 paused too. If they paid and it turns out to be our fault, what we owe is written down for the owner.
     - 30883, 30884 and 30885 can't be sent again the normal way, so nobody ever pays for another try.
  Tests: node tools/sim/texts/a2p.mjs, and optin.js (needs server.js).
  BEFORE CONNECTING IT:
     - Read every code on Twilio's live pages. They came from search summaries, twilio.com is blocked here. New codes from 2026 are not on the list, so they wait for the owner. No code was found for a bad address or a paper that doesn't match; the owner picks those by hand.
     - Database: a table with a unique key for insertOnce, the lock saved in one row, and a needs_review and an on-us screen. Today's shop_number_act still charges (pretend) for every retry and knows none of this.
     - The page needs: the letter name a second time, the date on the letter, and a cell and address lookup (a cell lookup costs a little, ask first).
     - When a freeze starts, call pauseWhileFrozen for every baker waiting to fix their part.
     - The sample texts link to /quote?sample=1, which does not exist yet. A reviewer must be able to open it.
     - DECIDED (owner, Dec 24): PICK FROM A FEW. Bakers pick one of three styles for their texts, Sweet, Simple or Fun, and type nothing. Emails stay theirs to write. DRAFT words: tools/notes/text-styles.json, waiting for the owner to read them. NOT BUILT: until then bakers can still type their own on Email Templates.
       When building: the words move into assets/dcb-texts.js, the text box on Email Templates becomes the three choices, the sender ignores saved words, and wording() takes its samples from all three styles (5 samples at most, so mix them). The drafts say order, not cake, so cookie bakers can use them, and every text names the bakery (today's On My Way does not).
- DREAM ALREADY HAS A TWILIO ACCOUNT (emails go to the support inbox): one toll-free number, approved Dec 13 for sign-in codes only, not in use (history.md, "Decided Dec 13"). So the owner can log in and open a ticket at help.twilio.com. Not known: whose legal name that account is in; it must match the EIN letter. The owner confirmed Dec 23 that the person named on the letter is the legal owner of Dream.
- DECLINED AND SENT AGAIN, WHAT THE PRACTICE PAGE DOES TODAY (the rule is WHO PAYS THE $15 above): the artist pays each try, $15 now, and sees the price first. Column retry_cents; the database refuses a resend unless the price shown matches. It is on One Thing to Fix and in the small print on Check and Pay. The $15 waits on Twilio saying exactly which fees repeat.
- Under Your Cell Number, sole owners only (they get the YES text): app numbers like Google Voice won't work (owner yes, Dec 23).
- TWILIO'S CHAT HELPER ANSWERED (Dec 23, from the owner's screen recording; it is a bot, a person has not confirmed): ISV/Reseller is right for Dream, and the current account can be changed by a request with the Primary Customer Profile SID in Trust Hub, usually a few days; it needs the EIN, legal name and trade name. A very new EIN may not be found at first; the IRS letter can be sent if asked. Our own bakery can be registered like any artist. Artists with no EIN can each be a Sole Proprietor with one number. Leaving: the artist needs a signed Letter of Authorization and maybe a recent bill or account details from us; keep the number active until the move is done; usually 1 to 2 weeks; no Twilio fee. Declined: "may need to pay the $15 review fee again". Fees: $4 brand, $15 review, number about $1 a month. UNSURE: it listed the $15 under Monthly Fees, but Twilio's pages say $15 once plus $1.50 to $2 a month. If it were monthly, $9 a month would lose money: confirm before anything real.
- Twilio must approve Dream itself as a reseller. Dream got its own EIN on Dec 23: sole proprietor, trade name Dream Cake Builder. Twilio needs the LEGAL name on that letter, exactly (a person, not Dream Cake Builder; ask the owner, never write it or the number here). The IRS page says up to two weeks before the EIN passes name-and-number matching, so register no earlier than January 6, 2027, better mid January. The message to send is tools/notes/twilio-message.md. From Twilio's own pages (read through search summaries on Dec 23, the owner sent the link; not the full pages):
  - With an EIN: Low-Volume Standard sign-up. About $4.50 once, $15 review, $1.50 a month (pricing page, search summary). The legal name must match the IRS letter (CP 575 or 147C) exactly. A new EIN can fail at first: one page says wait a few weeks, an older one 30 to 90 days; Twilio support can check the IRS letter by hand, usually 5 to 7 business days.
  - If the owner gets an EIN as a sole owner, Sprinkle Me Silly probably cannot use the Sole Proprietor sign-up and would need the Low-Volume one.
  - Sole Proprietor: US or Canada, no EIN. Anyone with an EIN, and every LLC, must use the Standard or Low-Volume sign-up. There is a reseller (ISV) version of it.
  - Fees: $4 once, $15 once for the review, $2 a month. Whether the $15 is charged again after a decline is not stated.
  - One number and one campaign each, 1 text a second, about 1,000 a day to T-Mobile. Plenty for us.
  - The YES text must be answered in 24 hours and can be sent again. The cell must be a real US or Canadian cell; internet numbers (VoIP, Twilio) are refused. One cell works for 3 sign-ups at most, one email or address for 10.
  - Review: Twilio says 5 to 10 days on one page, under a week on another.
  - A reseller makes its own business profile first. Not stated: if that needs an EIN, and how a number is moved away.
  twilio.com is blocked in this environment.
- Connect Stripe and Twilio, the emails, and a daily run of number_tick. Deleting an account deletes the sign-up row, so the 30-day hold and giving up the number must be handled before that.
