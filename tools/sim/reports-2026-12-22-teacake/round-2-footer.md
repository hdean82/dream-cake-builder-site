# Teacake Test Team, Round 2: New Footer (SIMULATED)
Made-up testers, run by Claude. Never use any of this as a real review. Branch claude/teacake-footer, not published.
Pictures of problems: round-2-problems.jpg (numbers match).

## Problems
| # | Severity | Page, device | Steps to repeat | Suggested fix | Status |
|---|---|---|---|---|---|
| 1 | Medium | About and Questions pages, all devices | Type a very long word with no spaces in About You or an answer; page slides sideways (up to 9,000 px) | Let long words wrap | Fixed, retested |
| 2 | Medium | Top bar, Gallery, Open Dates, phone at 200% zoom | Zoom to 200%; page slides 8 to 52 px | Smaller bar, one column | Fixed, retested |
| 3 | Low | Gallery filters (phone), top menu (computer) | Counts were 11.7 px, words 14 to 14.5 px | 15 px | Fixed, retested |
| 4 | Low | About page social links, phone and iPad | Tap spot 20 px tall | 44 px | Fixed, retested |
| 5 | Low | Menu label, phone | A very long one-word name is cut off mid letter | Wrap it | Fixed, retested |
| 6 | Low | Email sign-up, all templates and devices | Double tap Sign Me Up; sent twice | Ignore the second tap | Fixed, retested |
| - | Low | Start card, screen reader | Heading level skipped | Mark as level 2 (no visual change) | Fixed, retested |
| 7 | Low | Footer, computer and iPad | With few contact lines, a large gap sits above Request a Cake | Move the button up under Follow | Open: design question |
| 8 | Low | Order form steps and Review, phone | Labels and Edit links are 13 px | 15 px; changes every artist's form | Open: owner's call |
| 9 | Low | Gallery captions, all templates | Photo file names show as cake names | Ask for a name on upload | Open (from last round) |
| - | Low | Policies and Open Dates, screen reader, all templates | Heading level skipped | Shared code | Open |

Round 3 reran every page and the Teacake tests after the fixes: no high or medium problems. Classic, Soft, Boutique and Whipped compared against the old page: 16 views, no difference. Name check OK.

## The Team (simulated)
- New home baker: the five-step guide and 3 photos made a full site.
- Busy cake artist (phone): 9 photos including a 6000x8000 one, logo, social links and questions all saved.
- Storefront owner: 42 photos in 7 groups and a long bakery name fit on phone, iPad and computer.
- Birthday customer and bride: found sizes and flavors, read the policies, sent orders. Past date, minus guests, blank fields and a bad email were each stopped with a clear message.
- Large text and screen reader: links and fields have names; zoom fixed.
- Designer: the footer reads as one more recipe card and matches inside pages; only note is number 7.
- Breaker: very long names, emoji, code typed into fields (shown as plain text), double taps.

## Orders
Two real orders in the Test Client, both marked SIMULATED (Feb 6, 24 servings; May 22, 120 servings with a photo). Both are in the database, marked as emailed, addressed to hello@. One send each despite a double tap. The emails themselves were not opened.

## How It Was Checked
390, 820 and 1280 wide in Chromium; the click test also in WebKit. Artists set up in a private practice copy with a pretend account. Test Client previewed with tpl=teacake from a local copy; its saved website (Vintage) was not changed.

## Not Tested
A real iPhone, Safari itself, Firefox, saving as a signed-in artist, an artist's own web address, social posts inside pages, a spoken screen reader, payments, AI writers, opening the order emails.
