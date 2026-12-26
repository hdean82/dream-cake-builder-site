# Warm Pantry editions (Dec 26, preview only)

Test Client, &look=pantry&stock=1, plus &wv=. Baker release of Warm Pantry is ON HOLD.
assets/pantry/variants.js and variants.css draw each edition on their own (look.css is not loaded);
look.js hands them the baker settings, picks (sessionStorage) and the /request address, so the payload is the same.
Every edition: one header row with a dropdown menu (inline from 960px), no second set of section links.

| wv | Edition | Look | Flow |
|----|---------|------|------|
| ledger | A, Ledger | Oat, white rounded cards, Young Serif | Step summary cards, one page per step, list of open days |
| scroll | B, Editorial Scroll (rail also works) | Full-width photos, espresso bands, Gloock | One page; Shelf/List, two drop-downs for the flight, swipe row of days |
| deck | C, Card Deck | Recipe cards on deep clay, Bitter | One card at a time, month calendar, one send button on the card |

The first three layout studies were rejected as too similar and plain.
Owner, Dec 26: C (Card Deck) is the flagship and the default. A and B stay as Pro editions the baker can pick. Customers never switch.

Released Dec 26 to Pro: the baker picks Card Deck or Step Tiles. Editorial Scroll is held.
