# Simulation Lab
Private copy of the real pages with a pretend account. Nothing reaches Supabase, email or a real shop.
- `node tools/sim/server.js` serves the repo on localhost:8765. `lab.js` opens the real Your Website editor (`artist`) or a published site as a visitor (`client`). Work files go to $SIM (default /tmp/dcb-sim).
- `crawl.js SHARD SHARDS` (4 shards at once, about 10 minutes) captures and measures all 28 looks x 10 pages x 3 widths from the live site into ./shots and ./data; `sheets.py` builds side-by-side sheets. Run both from a work folder that has shots, data and sheets folders.
- Briefs for the testers: brief.md, artist-brief.md, client-brief.md. Paths in them and in the reports point at a work folder that no longer exists.
- Known lab limits: menu items and reviews are not handed from the editor to the visitor side; add them to the build file with ids.
- Logos do not show in lab.js because its pretend shop id is not in the real id format; the first sync can swallow typing once. Neither is a site bug.
- `quote-look/states.js OUT [older quote.html]` opens every kind of quote and invoice on phone and computer and compares words and buttons; `quote-look/signed.js OUT` makes Signed Copy PDFs and reads them back; `quote-look/totals-page.js` checks the deposit and balance rows and where signing lands; `quote-look/flow.js OUT` signs, declines, asks, pays and downloads with a made-up server.
