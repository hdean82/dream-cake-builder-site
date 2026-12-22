# client5: Dot Simmons, 71. Whitaker Family Bakes (artist5, Buttercup). 820x1180, then 390x844
Pictures and scripts: sim/work/client5/

**Errand finished?** Only by sending a plain-words request. Two pies plus a dozen cupcakes cannot be put in one priced order. I sent 4 test orders (1 pie, 1 cupcake, the full form twice); read back from builds/artist5.json "sent".
**Taps:** one pie, about 6 taps plus typing. Full form, about 14 plus typing.
**Would I order?** Yes, but by phone. I trust Roz; the order form is what puts me off.

## Broken
1. **Order form is cut off when the shop has reviews.** Order page, 390, 820 and 1280. The form ends at "Your Address" and **Next is hidden**; the line below says "Form not loading?".
   Proof: 7-second wait, 2 fresh starts at each width, same every time.
   | Width | Frame height | Next button ends at |
   |---|---|---|
   | 390 | 592 | 720 |
   | 820 | 508 | 616 |
   | 1280 | 493 | 604 |
   Control at 1280 with reviews emptied: button ends at 426 of 493, fits. Pictures clip_390_0.png, clip_820_0.png, m_true.png vs m_false.png.
   It can be reached by scrolling inside the form (mouse wheel tested, finger not), but nothing shows that. It corrects itself after the first Next.
   Cause: request.html:662-665 adds the reviews box after the height was sent and never calls sizeUp(). Fix: call sizeUp() right after the box is inserted. (Orders chat's file.)
   Lab note: embed.js and the form were served from the repo copy. The live sample shop has no reviews on its form, so it looks fine there; not seen on a real live shop with reviews.

## Missing / Could Be Better, most important first
2. **No way to order two different things together.** "Order This" opens a page for one item. No "add another". My second pie and cupcakes only fit in Notes, so the total said $56 (2 pecan) while my note asked for one pecan, one cherry and a dozen cupcakes. Fix: "Add Something Else From the Menu", or at least a line saying where to write it.
3. **The full form is a cake form.** The page says Order Treats, but the steps say "Your Cake", "Tell Us About Your Cake *", and 28 guests gets "a 10" round would work". The menu and prices are not on it. (Questions are lab samples; these fixed words are not.) Known card: Order form follows What Do You Make?
4. **Error message off screen on the phone.** Pie/cupcake page, 390: Send with no date jumps up to the date box, but "Pick your pickup date." is at y 1218 on an 844 screen. Repeated twice; cup_err_0.png. Fix: show the message beside the field (order.html, fail()).
5. **Answers lost.** On the pie page I filled everything, tapped "Use the order form", and it was blank. Back: the pie page was blank too. (820, one run.)
6. **Holiday pre-order date has no year.** It says "Order by Saturday, December 18. Pickup Dec 23". Today is Dec 22, so it reads as four days late. The saved date is 2027. Fix: show the year when it is not this year (site.html:2828, 3104). The artist's note also says "23 or 24" while only the 23rd is set.
7. **Phone number is not tappable.** "Call Roz at (859) 555-0142" is plain text; 0 tel links on any page. It appears only on the home page, not on FAQ, Order or the thank-you. Fix: turn phone numbers in Own Text into call links.
8. **Order This leaves the website.** The pie page has no menu and no link back until after sending. Its colors come from the form settings, a lab sample here.
9. **No flavor choice on cupcakes**, though the menu says "Mix two flavors". Notes hint says "Writing on the cake", even for pie.
10. **Must agree to policies** even when the shop has none (this lab shop has none). order.html prints the box always.
11. **Search "pie" finds nothing** in Our Treats, though four pies are on the menu. No pie has a photo; Pecan Pie has no description. (Partly the artist's.)
12. **"Get a personal quote"** sits under a menu that already has prices.
13. Menu cards hide the size when there is only one: pie says "Serves 8", not 9" Deep Dish; rolls never say One Dozen.
14. The pie thank-you page does not say where or when to pick up.

## Contradictions I noticed (partly lab settings, check before acting)
- FAQ says three days for pies; Open Dates and the form say 14 days. The 14 is the lab's sample form.
- Sundays and Mondays show as open, and Sunday Jan 10 was accepted. Pickup 8:00 PM was accepted. No pickup hours are set in the lab form. Worth asking artists for them during website setup, since Hours typed as text do nothing.
- Form says "Pickup address: Shared once your order is paid", while the home page prints the address.

## Hard to read
- Site: good. Body about 17px, no pale words found on solid backgrounds. Small: "Serves 8" size lines 13px, gallery names 14px, Open Dates weekday letters 12px.
- Order form: poor for me. Step names and fine print 12px, labels and Edit 13px. Edit is 20px tall; month arrows 34px. (Letter size setting is the lab's sample "small".)
- Tap sizes on the site are fine: buttons 58, menu links 46, calendar days 113.

## Loved
- In 10 seconds: name, pies, address, hours. That is what I came for.
- Prices on the home page and the whole menu. "Ring the bell twice."
- Roz's story; the church bulletin. FAQ answers deposit, cancelling, delivery, allergies, storing pie.
- A date tapped in Open Dates arrived on the form. Going Back inside the full form kept my answers. Error words are plain.
- No sideways scrolling at 390 or 820; no page errors stopped me.
- Generic: "Ready for Your Dream Treats?" on every inside page. The rest feels like one real person's shop.

## Never answered
Can I order by phone? What if I need pies sooner than 14 days? Which cupcake flavors can I pick, and where?

## Not checked
Real iPhone/iPad, real sending, pre-order checkout (needs the live server), card payment, delivery path, newsletter and My Orders forms, map, photo upload. 1280 only for the cut-off form.
