# client3: Sam Whitlock, sculpted game controller for 40, on Dre Bakes (artist3, Modern)
390 first, then 1280. Scripts and pictures: sim/work/client3.

**Errand finished: yes, both sizes.** Phone, from home: 4 taps to the form (See the Cakes, Things and Places, 16mm Camera, Order Something Like This), then about 10 taps plus typing to Sent. 3 sends recorded in builds/artist3.json (1 at 1280).
**Would I order: yes.** The camera, cheeseburger and books prove the sculpting. But I sent it with no idea if it costs $200 or $900.

## Loved
- In 10 seconds I knew: the blue monster and "If you can point at it, I can carve it out of cake."
- The welder story, the review jokes, "never as a tracing", "which bits not to bite". A real person's voice.
- Lime, orange, yellow, hard shadows: bold, not like another bakery site.
- 40 guests gives 12", "serves about 40", and the form agrees.
- Open Dates: tapping January 30 arrived on the form. Blank fields, a wrong email and a missing date each got a plain message. Too-soon days cannot be tapped. Back kept my answers.

## Broken
1. **The gallery cake I liked can vanish from my order.** The form shows a card with the photo, "Something like 16mm Camera". The only thing sent is a sentence pre-typed in "Tell Us About Your Cake". I replaced that sentence with my own words: the Review page did not mention the camera, and the sent record had no camera name and no photo (p_details "A giant game controller please.", p_image_paths []). Even when the name stays, the photo is not sent. Proof: sent record 3, i_review.png; code agrees, request.html:220, 302, 307 are the only uses of `like`. Sent once this way; the two earlier sends also carried no camera photo. Fix: always add "Liked from gallery: NAME" on send, and show it on Review. (Orders chat's file.)

## Looks Wrong
2. **Request a Cake page: the tail of the Q covers a word.** 1280: it sits on "details" in the line below. 390: it runs into the K of CAKE. Seen on repeat loads (Q.jpg). Headline 128px, line height 112.6px, only 8px gap to the text. Happens with Abril Fatface on Modern; other fonts not checked. Fix: more space under the headline in Modern.
3. **Computer menu: HOME is small capitals, Cakes and About are not.** 1280, every page (PC.jpg).
4. **"Order Something Like This" leaves the website.** The form opens alone: no logo, no menu, no link back, brown and white, and the shop's name is not on the first step. After Sent the only button is Send Another Request. The normal Request a Cake button opens the same form inside the site with the header. Both sizes, 5 runs. (Form colors are a lab sample; the missing header is not.) Fix: open it inside the site like the other button.

## Could Be Better
5. **"Request a Cake for 40 Guests" forgets the 40.** Servings is empty on the form. Both sizes. The link is only ?v=order; the date link does carry its date. site.html:3488.
6. **Refresh empties the form.** Step 1 filled, page refreshed, all blank. Both sizes.
7. Three reviews stay on top of all four form steps: about 210px to scroll past each time on the phone.
8. Searching "controller" says "No cakes match that. Try another word or category." A maker of wild ideas should say "Not here yet? Ask for it" with a button.
9. Generic words beside Dre's own: "Ready for Your Dream Cake?", "Sweet Treats, Baked With Love" strip, "Our Cakes & Treats" under The Evidence.

## Contradictions a client notices (artist's words or lab settings)
- FAQ: three weeks, six if it stands up. Open Dates and the form: 14 days. At five weeks I could not tell if I was too late.
- FAQ: "I bring every sculpted cake myself." Moving Day and step 4 tell me how to pick it up. The form offers both.
- The monster's name is cut off in the gallery: "...FOR A VE".
- Same tagline twice on the first phone screen.

## Never answered
- **Any price at all**: no "starts at", nothing in FAQ. Only the form's budget choices (lab sample) hint at one.
- Is a controller a "stands up on its own" cake? Can you do it in five weeks?
- Where is Dre? No town anywhere. How do I keep it a surprise (who gets called)?

## Hard to read
Site: fine. Form: step names and fine print are small and pale (letter size is a lab setting).

## Not checked
Real sending, live site, Safari, delivery path, newsletter and My Orders forms, 820. work/artist3/lab3.js blanks the form on the "like this" link (its rule catches the photo address), so I used sim/lab.js for orders; the logo showed in both. The black bar in the logo is in the sample logo as I saw it; cause not checked.
