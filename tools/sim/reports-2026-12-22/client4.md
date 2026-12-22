# client4: Marcus Hill, first birthday, 20 people, on June's (artist4, Whipped)
Proof pictures and scripts: sim/work/client4/. Phone 390 and computer 1280.

## Errand
Finished, and sent twice on the phone (once from the date box, once from a gallery photo) and once on the computer. Each send arrived in the artist's file with the right name, email, phone, date, servings, budget, pickup/delivery and cake words. About 13 taps plus 7 typed boxes from home (counted by hand; dropdowns count as 2).
In 10 seconds: a home baker called June who makes fun character cakes, and is honest about being new. Trust: medium. The cakes look great; there is no town on the first screen, no face and no price.

| Question | Answered? |
|---|---|
| Town | Partly. "My kitchen in Decatur" in the bio, one long scroll down. The state is never on the page |
| Rough price | No. Only budget choices inside the form (lab sample) |
| Pickup or delivery | No, until step 2 of the form. No pickup area, no delivery fee |
| Is June real | Partly. Honest words, two real-looking cakes. No photo of June, no reviews, no Instagram, phone or email |

Would I order: YES to a request, because it is free, the date showed open and the words are honest. I would NOT pay a deposit until June answered with a price and I had something that proves June is real.

## Broken
1. **"Request a Cake for 20 Guests" forgets the 20.** How Much Cake, 390. Typed 20, tapped the button; the order form opened with Servings empty (h.js, two fresh starts). The link carries no number: site.html:3488 uses plain orderHref. Fix: pass the number on and have request.html fill #f-serv (request.html is the Orders chat's file).

## Looks Wrong
2. **"Order Something Like This" drops me out of June's website.** Gallery photo viewer, 390, repeated on every run. It opens the bare order form on a plain white page: no June's name, no menu, no way back but the browser's, and nothing on step 1 about the cake I tapped (likefull.png). The cow cake card does appear, on step 3 (g390L_s3.png). For somebody nervous this is the moment it feels like another company. Cause: site.html:3563 links to reqUrl, while every other button uses the website's own order page. Fix: open the website's order page with the same cake passed along.
3. **Gallery says "Pick a category or search" when there are no categories.** 390 and 1280 (p_Gallery_390.png). site.html:2812. With 2 photos the search box is silly too; "first birthday" finds nothing. Fix: drop the sentence without categories, and the search box under about 12 photos.
4. **"Showing 2 of 2" is jammed against the photo names** (p_Gallery_390.png), and is not needed when everything is showing.
5. **"From the June's gallery"** on the form's cake card. request.html:302 puts "the" before every shop name. Fix: "From June's gallery" / no "the".
6. **After sending, "Form not loading? Open the order form directly" is still under the thank-you** (g390_done.png, g1280_done.png). It made me wonder if it really went.

## Could Be Better
7. **The town is already typed in and not shown.** The browser tab says "Custom Cakes in Decatur, GA", but "GA" is nowhere on the home page (checked twice). Put the area under the name or in the footer. Best small trust fix here.
8. **Home photos open a dead end.** Tapping a cake on home gives only Close: no Next, no Order Something Like This. The same photo in the gallery has both (lb1.png against lb1b.png, twice).
9. **"Check My Date" never says whether the date is open.** An open date just opens the form at Your Details; the date is only seen on step 2 (it was kept, good). An empty box also opens the form with no word. Fix: "Sat, Jan 16 is open" at the top of the form.
10. **Too-soon date** shows the browser's own bubble, "Value must be 01/05/2027 or later", with no mention of 14 days' notice (dt1.png). Safari not tested.
11. **Read My Story leads to the same two sentences** already on home (p_About_390.png). Hide the button when there is no more to read.
12. **Order form does not look like Whipped.** Thin brown outline buttons, mint calendar and a teal thank-you beside plum and gold. The lab's sample form colors may cause part of this; check on a real shop.
13. **Viewer buttons wrap unevenly on a phone**: Back and Order on one row, Next alone below (lb1b.png).
14. "50% holds your date..." touches the Back button on Review (g390_rev.png, g1280_rev.png).

## Missing
A price hint, pickup town and delivery area, a photo of June, a way to ask one quick question without the whole form, and how soon June replies. Some of these are the artist's to fill in; as a visitor I only see that they are not there. "Be the First to Know: Holiday dates, pre-orders and new treats" promises things a two-cake beginner may not have.

## Hard to read
Order form labels are 13px grey and step names 12px, thin for lunch in the sun. The script headings are pretty and readable at this length; "How Much Cake Do I Need?" takes three lines and is the slowest. The "t" of "to Know" swings outside the left margin (not cut off).

## Generic or copied
"Ready for Your Dream Cake?" closes five pages with the same words. "Our Cakes & Treats" and "Meet the Artist" sound like a company, not June. The cake-cutting guide does not help a new shop earn trust. Whipped itself does not feel copied.

## Loved
- The cow cake fills the phone screen; on the computer the plum, script name and whipped edge look expensive.
- "I just started baking cakes for friends and neighbors" is honest, with no invented claims or empty review sections.
- How Much Cake: 20 gives 8 inch, Best fit.
- Open Dates: tapped the 16th and the form had it picked. Closed days cannot be picked.
- The form puts plain words under the wrong box: name, email, short phone, occasion, cake details. Back twice and all answers were still there. Review has Edit on every line. The thank-you says what happens next.
- No sideways scrolling on the 7 inner pages at either size, no page errors.

## Not checked
Real phone or Safari, uploads, address suggestions, real email, live site. Four of the five cake guides not opened. The gallery-photo order path was not run on the computer. Lab note, not a bug: in the lab "Order Something Like This" first showed the word "null", because the fake server catches the photo address in the link; I routed around it.
