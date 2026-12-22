# Teacake Test Team, Dec 22, 2026 (SIMULATED)
Made-up testers, run by Claude. Never use any of this as a real review. Branch claude/teacake-template, not live. Pictures: cards.jpg, pages.jpg, webkit.jpg, name-before-after.jpg, dark-before-after.jpg.

## Problems
| # | Severity | Page, device | Repeat it | Fix | Status |
|---|---|---|---|---|---|
| 1 | High | Write Your Cake, phones | Type guests, then tap Request a Cake while it sits at the bottom edge: nothing happens | Bottom bar waits a moment before it comes back | Fixed, retested |
| 2 | Medium | Every card, phones in forced dark mode | Turn on forced dark mode: page turns dark, logo words vanish | Keep the artist's own colors | Fixed, retested |
| 3 | Medium | Start, phones | Logo plus a name: "Client" broke in the middle | Name moves under the logo | Fixed, retested |
| 4 | Medium | Bottom bar, phones | Long card names were covered by the bakery name | Arrows only, when there is no room | Fixed, retested |
| 5 | Medium | Write Your Cake, all | Double tap with a booked day: the waitlist message was skipped | Second tap within a second is ignored | Fixed, retested |
| 6 | Medium | Write Your Cake, all | Year 2199 or 0202: the date was silently dropped | Asks for a real date | Fixed, retested |
| 7 | Medium | Write Your Cake, all | Go to the form, tap Back: guests, flavor and date were reset | Answers are kept for the visit | Fixed, retested |
| 8 | Medium | Every card, phone zoomed to 200% | Page slid sideways by 33 to 91 px | Smaller bar and footer when very narrow | Fixed, retested |
| 9 | Low | Many pages | Words of 11 to 14.5 px | 15 px or more | Fixed, retested |
| 10 | Low | Price note, treat shops | Empty hole where the cake drawing goes | Words use the full width | Fixed, retested |
| 11 | Low | Galleries of 1 to 3 photos, iPad | One tall column | Two columns | Fixed in the code, no picture checked |
| 12 | Low | Screen reader, every card | Cards after Start have no main heading, and Start skips a heading level | Correct heading levels | Fixed, retested |
| 13 | Low | Gallery, computer | 8 photos leave one alone in the last row | Center it | Fixed, retested |
| 14 | Low | Gallery, all templates | Photo file names such as "butterfly" show as captions | Ask for a name on upload | Open, not only Teacake |

## Design Questions, Answered By The Owner And Built
1. The word Menu is under the bakery name on phones and small tablets.
2. One name everywhere: Request a Cake (the photo viewer says Request a Cake Like This).
3. Treat shops say Request Treats, cookie shops Request Cookies.
4. The sentence starts blank; only what was picked is sent. One more order went to the Test Client (Blank Simulated Sentence): no guest count, and the words "a cake with chocolate ganache".

## What The Testers Said (simulated)
- June, new baker: the guide was enough; 3 photos made a full site.
- Tasha, busy artist on a phone: a 6000x8000 photo uploaded fine; wants to rename photos.
- Marco, storefront: 33 photos in 7 groups worked; "Write Your Treats" reads oddly.
- Rosa, birthday: order sent, arrived correctly. Celeste, bride: gallery, policies and order all worked.
- Low vision visitor: clear focus rings, fields have names, errors are read out; zoom fixed.
- Designer: the recipe box, paper clips and order sentence look like no other template; title and body fonts read well; the script is best kept short, as now.
- Breaker: blank, zero, minus and huge guests, past and early dates, odd addresses, 25 fast taps: handled.

## How It Was Checked
Phone 360 to 390, iPad 820, computer 1280, sideways phone. All 13 cards and every page of the Test Client: no page errors, no sideways scroll, name and footer present; 97 inside links opened. Two real orders to the Test Client (Rosa Simulated Birthday, Celeste Simulated Bride) are in the database and all four emails reached hello@. 24 other templates compared before and after: no change beyond loading noise that also shows old against old.

## Not Tested
A real iPhone, Safari itself (WebKit, its engine family, was tried on a computer), saving as a signed-in artist, an artist's own web address, a spoken screen reader (its text output was read), and Instagram, TikTok, Facebook and YouTube posts inside pages (blocked here).
