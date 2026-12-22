# client1: Priya Raman, bride, 140 guests, October 16 2027. Shop: artist1, Marchetti & Daughter (Maison-type look)
Pictures: sim/work/client1/. Used at 1280 and 390, every menu page plus My Orders, order form sent to the end at both sizes.

**Errand finished: yes, both sizes.** About 31 taps and fields from home to "Your request has been sent" (9 of them are month arrows, January to October). Price, tasting, delivery and lead time took 1 menu tap + 4 question taps.
**Would I order: yes.** The photos, "Twenty Weddings a Year", $1,800 and a $95 tasting win me. But the Open Dates page and the photo-to-order page are where I would have doubted it.

## 10 seconds
Wedding cakes, by commission, one huge draped cake. I know what it is and trust it. (home1.png, E.png)

## Loved
- Home page: uneven photo layout, green category band, flower close-up. Nothing looks like a stock bakery template.
- Answers are specific: from $1,800, most $2,600 to $5,000 with Charleston delivery, tasting $95 for two and credited, October Saturdays go first, they stay until it is standing.
- "How a Commission Unfolds" told me exactly how to begin.
- Phone is really redrawn, not shrunk. No sideways scrolling on any page at 390 or 1280. No page errors.
- Form: catches blank name, bad email, blank occasion/date, one clear message each. Going Back kept date, occasion, servings, delivery, time. Tapping an open date carried it into the form. 140 guests gave me a tier suggestion. Review page has Edit on each line. What the artist receives matches what I typed.

## Broken
None. (A blank "null" page after Order Something Like This was the lab. Re-run on the fixed lab: the form loads.)

## Looks Wrong / stopped me
1. **Open Dates cannot answer a wedding.** It shows only Dec, Jan, Feb, with no next-month button (page checked at both sizes; B.png, C.png). The shop says it is booking autumn 2027, yet I can't see October 2027. The order form's own calendar does go there, but only after I hand over name, phone and address. Three months is fixed at site.html:3474 (`k<3`). Fix: month arrows like the form's.
   Home adds "Next open: Jan 5, Jan 6, Jan 7", which undercuts twenty weddings a year booked 8 to 12 months ahead.
2. **"Order Something Like This" throws me out of the website.** Same tab, white page, rounded box, no shop name, no menu, no link back, and no mention of my cake until step 3 (i1280.png, i390.png, K.png; repeated on fresh starts at both sizes). The only visible link is Dream Cake Builder. The menu's Request a Cake keeps the form inside the site. Cause: reqUrl, site.html:2549 and 3563. Fix: send it to the site's own order page with the cake's name and photo. (request.html itself belongs to the Orders chat.)
3. **The gallery suggests searching "wedding" and then finds nothing.** "No cakes match that" at a wedding cake atelier; the box says "Search, like unicorn or wedding" (c390_search.png, both sizes; box text site.html:2805). The lab matches title and category; I did not check whether the live search looks at more. Fix: neutral hint such as "Search the Gallery", or use the shop's own categories; hide search for a handful of photos.
4. **Menu name and page title disagree.** "The Tasting" opens "Flavors & Fillings" and says nothing about tastings, the $95 or how to book one. "The Work" opens "Our Cakes & Treats", "7 cakes and treats". "The Atelier" opens "Meet the Artist". (A.png.) Fix: use the artist's own menu name as the page title. (Funfetti and cake pops there are lab sample data, not counted.)
5. **The order form looks like another company.** Bronze lines, a different font (Jost) and mint calendar squares inside a green and ivory site; "sent" headline is teal in a third font (J.png). Colors and fonts may follow the artist's order form settings; I did not check. Fix: form follows the website's look when shown inside it.

## Could Be Better
6. Order form confirmation tone: "Now sit back and wait for the good stuff to arrive!!" does not suit a $4,000 cake. It also says "Sat, Oct 16" with no year.
7. Review says "final payment due 7 days before pickup" though I chose Delivery (g1280_review.png). Orders chat.
8. The picked cake's name reaches the artist only through the pre-written sentence. I replaced it with my own words; the request sent had no photo or cake field, though step 3 still showed the "Something like" card (builds/artist1.json, last two "sent"). Review never shows the card either. Orders chat.
9. Phone photo viewer: Next drops alone onto a second line under Back (H.png). Its rounded corners don't match this square-cornered look. 
10. A cake opened from Home has only Close: no Next, no order button (checked both sizes). On the computer, tapping the cake's name does nothing; only the picture opens.
11. "See wedding work up close": on a laptop the viewer shows the cake 432 px wide from a 900 px photo, and tapping it does not zoom (d1280_zoom.png).
12. Calendar key: "Booked" and "Too Soon or Closed" are nearly the same gray, so I can't tell them apart (B.png; #DFDAD4 vs 10% ink).
13. Home hero on the computer cuts off the top of the cake at 1280x800; on the phone it is whole (home1.png).
14. "Read My Story" leads to the same two paragraphs already on Home.
15. Ending "Ready for Your Dream Cake? Share your celebration details" is on every page and is the one part that sounds generic beside the artist's own voice.

## Missing: never answered
- Where the atelier is. Charleston appears only inside one closed question; no city on Home, About or footer.
- Any phone, email or Instagram. Only the form. (The artist may not have added them; I can't tell from outside.)
- Reviews or a real wedding or venue named. At this price I look for that.
- How to book the tasting itself, allergies and dietary needs, how soon they reply, cancellation terms.
- Prices per serving or what $2,600 versus $5,000 buys.
- Which October Saturdays are taken.

## Hard to read
- Very thin strokes in the big display letters almost vanish: the W in "Wedding", the A in "Atelier" (home1.png, E.png). Small headings such as "Herbarium" and "Write to Us" lose the crossbars. Body text is easy.
- "W edding" has a visible gap after the W at large size.
- Form labels and helper lines are small and gray, notably "Please order at least 14 days ahead."

## Not checked
Real iPhone or Safari, live site, emails, payment, photo upload, real booked dates (none in this lab), My Orders link sending.
