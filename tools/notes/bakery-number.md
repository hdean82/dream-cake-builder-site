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

## Built so far (Dec 23)
Database only: table `shop_number_signups` and `shop_number_act(p_action, p)`, plus `shop_private.number_tick` for the dates. Not tested yet. The table is empty and no screen uses it, so nobody sees anything. No row = feature hidden; test=false is refused.
- States: start, code, review, texts, fix, ready, live, ending, late, held, gone.
- Actions: numbers {area}, pay / resubmit {kind,first,last,bakery,cell,address,number,agree}, resend, on, off, cancel, keep, back, payfix, move. Practice buttons: p_yes, p_old, p_ok, p_no, p_late, p_time.

## Next
1. Test every action in the database.
2. Screens in shop.html, on Email Templates by `tlSection()`: load the row in `tlLoad` (its own catch), a card when there is a row, the steps, waiting, declined, manage and cancel. Styles in assets/dcb-orders.css, starting with `#ov`; raise its ?v.
3. Test phone and computer; add to tools/sim/texts. Existing texting tests must stay OK.
4. Add Junie's row (test true). Junie's old practice line in shop_text_lines is still ON: set it to off first so the walk-through starts clean. Walk through live, show the owner pictures.

## Before it is real (ask first)
- Not decided: who pays if a declined sign-up is sent again (Twilio may charge about $15).
- Twilio must approve Dream itself as a reseller. Not confirmed whether that works without an EIN. Write the owner a message to send Twilio, and ask it too how a number is moved away. twilio.com is blocked in this environment.
- Connect Stripe and Twilio, the emails, and a daily run of number_tick. Deleting an account deletes the sign-up row, so the 30-day hold and giving up the number must be handled before that.
