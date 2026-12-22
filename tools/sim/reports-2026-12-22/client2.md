# client2: Jordan Ellis at Crumb Club (artist2, Hooray look), phone 390 then computer 1280
Pictures: sim/work/client2/

**Errand: finished, on both sizes.** Request form: 9 taps plus typing (sent twice: phone, computer; both arrived complete). Order This page: about 6 taps plus typing (sent once).
**10-second read:** cookies and cupcakes by the dozen. Clear, cheerful, trustworthy.
**Would I order? Yes**, because of real prices, a clear 14-day rule and a short order page. But I ordered without knowing if logos are possible.

## Lab caveat
Artist2's menu was hand-copied into the build without item ids, so there "Order This" falls through to the long form. That is the LAB, not the site. I tested Order This on a copy with ids (builds/client2ids.json) and it opens a proper order page. The ids were invented by me; everything else in the copy is the same.
"Order Something Like This" was run once, after the lab fix: it opens the form with "Daisy Party Set" filled in. No blank page.

## Broken
None found.

## Looks Wrong
1. **Hero, phone 390: the picture covers the tail of the "p" in "Cupcakes"**, so it reads as cut off. Seen on two separate loads. m0.png, z2.jpg. Fix: a little more space under that line. Fine at 1280.
2. **Cake words in ordering** (every one I met; the site pages themselves had none except the "Dream Cake Builder" credit):
   - Request form (request.html): "Your Cake" (step and heading), "Next: Your Cake", "Tell Us About Your Cake", "About Your Cake" (review), "reply about your cake". Known card: Order Form Follows What Do You Make?
   - Its See The Size Guide lists only cakes (6" round, 2-tier, 3-tier). Useless for 36 cookies. Add to that card.
   - Its menu picker, in code only, not seen on screen: "Pick one of our cakes" (request.html:303).
   - **Order This page (order.html:115): notes box says "Writing on the cake, colors, allergies."** I did not see this page named on the card. Line 92, code only: "custom cake request" and "Request a Cake" on a closed pre-order.
   - "Cake Flavor" and "Filling" are lab sample questions, not counted.
   - Not words, but cake-ish: birthday candles on the How Ordering Works numbers; "servings" in step 1.

## Could Be Better
3. **Order This page, blank Send: the reason is off screen.** The page jumps to the date box, but "Pick your pickup date." sits beside the Send button, 1194 px down on an 844 px screen (1151 px at 1280). The box gets a focus outline but no words. Three fresh runs. q_blank.png. Fix: put the message under the field.
4. **Order This page takes one item.** I needed cookies and cupcakes. No way to add a second item, and no hint except the notes box.
5. **Three dozen costs $144** (3 x $48), though Two Dozen is $90, so 2 + 1 would be $138. A careful buyer notices. q_done.png. Fix: hint, or let sizes be combined.
6. **Order This page and the direct form do not look like the shop.** Pink and purple turn into cream, brown and thin serif. Order This has no link back to the shop until after sending; the form from the photo viewer has no shop name either (the lab's sample form has its header off). g390client2ids_orderhtml.png, like.png.
7. **"Per dozen" is missing from prices.** Home bubbles say "$46" and "From $48"; the Menu page says "$46 · Serves 12" for one-size items. artist2 found the same cause (site.html:2799).
8. **Phone: "Menu" opens a list that also has "Menu" (the price list).** I hesitated. "Menu and Prices" would fix it.
9. **Phone home is 10,123 px, 12 screens.** Prices start around screen 6, after five full-size photo panels.
10. Menu page: the Sweetheart picture is taller than its neighbors (361 vs 289 px at 1280), so names do not line up. Photos are shown uncropped, which may be on purpose. z.jpg.
11. Flavors page is headed "Flavors & Fillings" with no fillings; the cupcake list is only headed "Flavors". Same as artist2.
12. Phone photo viewer: Next drops alone to a second row under Back. t_view.png.

## Missing (never answered)
- **Can you do a company logo?** Not on Menu, FAQ or About. Searching the gallery for "logo" says only "No cookies match that", with no way to ask.
- Corporate orders, allergies, how long cookies keep. No phone or email, only Instagram.
These are the artist's own words to add; a suggested question list could prompt them.

## Worked well
- Tapping January 19 in Open Dates carried into the form. Answers survived going Back.
- Clear messages for blank name, bad email, blank occasion. Too-soon dates refused in all three places (home date box, form calendar, order page).
- Order page total updates with quantity. Thank-you pages say what happens next. Email sign-up works.
- What the artist receives is complete: date, occasion, 36, budget, pickup time, details; or "3 x Party Cookies · One Dozen ($144.00)" with notes.

## Loved
Big playful lettering, scalloped picture shapes, price bubbles, giant Crumb Club at the bottom. It does not feel like a stock template. Body text reads easily.
**Hard to read:** the order form's labels and help lines are small, thin and gray next to the bold site. (By eye, not measured.)
**Generic:** "Ready for Your Dream Cookies?" repeats at the bottom of every inside page I opened except Order and My Orders.

## Not checked
Real iPhone or Safari, attaching a logo file, the policies link, card payment, My Orders email link, waitlist (no booked dates in this build). At 1280 I did home, Menu and the request form only.
