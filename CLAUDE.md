# Dream Cake Builder: Working Notes

Read this first. Keep it short and current. Update the Handoff section at the end of every session.

## How To Work (Save Usage)
- Plan big changes in Opus plan mode. Do routine edits, fixes and deploys in Sonnet.
- Keep sessions short and focused. Start a fresh session for a new topic.
- Read only the part of a big file you need (shop.html and studio.html are large). Search first.
- Keep chat replies short. Lead with the outcome.
- Handoff is automatic: after finishing and pushing any task, rewrite the Handoff section below (done, paused, next) and push it with the change. Don't wait to be asked. Chats can end without warning.

## Standing Rules
- Publish to GitHub yourself: hdean82/dream-cake-builder-site, main. Cloudflare Pages auto-deploys.
  Push with: `git pull -q --rebase origin main && git -c push.negotiate=true push -q origin main`
- Test with the Test Client (hello@dreamcakebuilder.com).
- Title Case for labels, buttons and headings.
- Orders app: compact layout, thin 1px borders, secondary settings folded away, explicit Save on orders/quotes/customers, icons paired with words, keep pink/frosting/sprinkles.
- No round pill buttons. New pieces must match the existing site look.
- First Name and Last Name are always separate fields, side by side.
- Tier sizes are written top tier first (4"+6").
- Close any tabs or apps opened on the user's computer when done.
- Never type or store API keys, secrets or passwords. The user pastes keys. Never repeat secrets. Never complete CAPTCHAs.
- Social posts: always make at least 5 variations per request, creative, modern, funny and detailed about the real product (generic posts were rejected). Each gets a feed image, a story and captions. Show real site or Studio pieces; real-vs-Studio cake pairs are in assets/home/real and assets/home/cakes/sig_*.
- No false advertising. The Sprinkle Me Silly cakes were rebuilt in the Studio, not designed there first.

## Where Things Live
- Supabase project: gcorvodfcxhumesttwvj. Edge function sources: tools/edge-functions/. Deploy with a one-line index.ts importing from raw.githubusercontent at a commit hash, verify_jwt false.
- Email: Resend, from "Dream Cake Builder <hello@dreamcakebuilder.com>". Branded helpers in tools/edge-functions/_shared/dcb.ts.
  - Why www: the bare domain 301-redirects, and email apps drop images that redirect. Always use https://www.dreamcakebuilder.com/assets/dcb-logo-transparent-609.png.
  - Why artist emails keep the artist's branding: customers are the artist's clients, not ours.
- Why the pre-launch gate exists: the storefront is locked as Coming Soon during the 30-day beta. Don't "fix" it.
- Why edge functions deploy via a one-line import of a commit hash: the repo is the source of truth, so deployed code always matches a pushed commit. Check the repo copy matches the deployed one before redeploying (robot-pass once lost its run log this way).
- Why the Sprinkle Me Silly wording matters: cakes were rebuilt in the Studio, not designed there. Claiming otherwise is false advertising.
- Pre-launch gate: functions/_middleware.js sends signed-out visitors from pricing and shop to /coming-soon (intentional).
- Work Queue board: queue.html, table public.dev_queue.
- Syntax checks: `node --check` for JS; esbuild for TS.

## Handoff (Update Each Session)
Last updated and checked: Dec 9, 2026. Rewrite this section each session; don't append to it. If it's more than a week old, verify before trusting it.

Done recently: Allergies & Intolerances on quotes and orders (o.allergens; extra options Caffeine, Gelatin, Mustard, Artificial Dyes plus custom entries via allergenAdd). Saving an order merges them into the customer (c.allergens, linkCustomer); new quotes for that customer start with them; customer page has a card to edit. Quote/invoice preview (docHtml), the customer link (quote.html, d.allergens in docData) and PDFs show an Allergy & Intolerance Alert. Intolerances added to the allergen lists in shop.html (ALLERGENS on orders: Lactose, Sulfites, Corn, Alcohol; FOOD_ALLERGENS on ingredients and labels: Lactose, Gluten, Sulfites, Corn, Alcohol). Gift Vouchers v1 (shop.html, vVouchers/gvApplyDlg; tab under Money; vouchers live in S.vouchers so they sync with the shop data, no table). Artists create a voucher (code GV-XXXX-XXXX), email it (template "giftvoucher"), and Apply To Order adds a "Gift Voucher" payment and lowers the balance. Not built yet: customers buying vouchers online through Stripe (version 2), and picking a voucher on the order payment form. Production tab (shop.html, vProduction/sideProduction, route "production" under Planning tabs): week picker, one row per confirmed order with cake, time, pickup/delivery, tickable prep steps, payment and notes; columns chosen under More Options (S.settings.prodCols); phone card view. Queued next in the Orders lane: Ingredient Labels With Sub-Ingredients (allergens and labelName already exist; sub-ingredients are new). Email abuse guards in shop-send-email (verified email required; 40/hour; pause after 5 failures an hour; accounts under 7 days old limited to 15 emails a day, 8 different recipients, and Dream Cake Builder links only). Prompted by BakeGenie's Yahoo/AOL block after a signup abused their invoice email. Still to consider: Turnstile on signup, a separate mail.dreamcakebuilder.com sending subdomain, Resend bounce/complaint webhook auto-suspend. Social media set up for the Dream Cake Builder accounts only (not Sprinkle Me Silly): Facebook Page via Windsor.ai (free plan, 1 account), Instagram dreamcakebuilder via Metricool (brand id 8651459). Rules: every post gets an image that shows part of the real site (screenshot of the Studio from the hero image), every post also gets a Story (9:16), post daily around 10 AM Central (best time), speak to cake artists not customers (see the home page headline). Images are hosted at assets/social/ so Facebook and Metricool can fetch them. First post and stories scheduled Dec 7 at 10 AM. Studio Settings tidied (shop.html, prefTidy after vPrefs): related rows now share one row (Business Profile + Pickup Address, Account & Phone App, Numbering & Defaults, Footers, Deposit & Payment Plan, Capacity & Slice Sizes, Money & Recipe Settings, Emails To Me toggles); Your Brand, Sync Calendar and Money & Recipe Box cards folded into their tabs. Row keys brandkit, look, owndomain, webaddr must stay in vPrefs (vBranding grabs them). Needs a look on a phone as the Test Client. Studio shows a friendly message (not a blank screen) when a browser can't make WebGL, including when the renderer fails to start (studio.html no-3D safety net; not logged as an error); Bing Webmaster Tools verified (msvalidate.01 meta tag in index.html head; keep it) and sitemap submitted; home title and description tightened, TikTok (@dreamcakebuilder) added to footers and structured data, calendar and shop set to noindex; Google Business Profile for Dream Cake Builder is verified (phone (901) 654-5912); old Google Ads account cancelled; Google outdated-content refresh requested for the removed sprinklemesilly.com/dream-cake-studio page. Earlier: Google Search Console verified (meta tag in index.html head; keep it) and sitemap.xml submitted; canonical/og:url and sitemap now use clean URLs (no .html), sms-consent added, gated /pricing removed. Announcement video v4 and TikTok profile image made and delivered. Twilio toll-free sender attached to messaging service (in review). Earlier: Remove Payment on invoices; Studio beta checklist fixes; Orders app and Studio installable as apps (sw.js, offline.html, manifests, assets/dcb-install.js); Email Me a Code sign-in; logos on emails.

In progress: text-message codes as a second sign-in step. Code is built in assets/dcb-auth.js and account.html behind `PHONE_MFA = false`. Proof page sms-consent.html (consent wording also on account form, privacy.html, terms.html; keep matching). Waiting on Twilio toll-free approval. To finish: the user pastes Twilio keys into Supabase (Authentication > Sign In / Providers > Phone), turn on phone MFA enroll and verify, set PHONE_MFA to true, test on the Test Client, push. Passkeys as second step not possible on hosted Supabase yet; stays off.

Waiting on the user: P.O. Box (then update address spots on the site); finish Business Profile (upload logo, cover, photos, video, hours, new description); add the phone number to the contact page once they want it public; request and shop pages are shop-specific, left indexable on purpose; Mobile Text Alerts deletion reply (trial ends Dec 16).

Built, needs a device test: push notifications. Edge function `push` (deployed from a pushed commit hash; source tools/edge-functions/push/), sw.js push handlers, and Studio Settings > Emails > "Phone & Computer Notifications" (Turn On Notifications, six per-type choices that save live, Send A Test, iPhone Add to Home Screen walkthrough). Owner and active staff each choose their own. Five database triggers are ENABLED and cron `dcb-push-reminders` runs hourly (sends the 8 AM Morning Heads-Up per business time zone). Not yet tested on a real phone: sign in as the Test Client, turn notifications on, tap Send A Test, then submit a test request.

Built, needs a look: Remind Me Next Year. Today shows a "Remind Me Next Year" card for birthday and anniversary orders coming up within 4 weeks (Send A Note opens the new "Remind Me Next Year" email template; Skip hides it for the year, stored in S.yearlyDone). Settings > Emails has a master toggle (S.settings.yearly); each customer has an Off switch (emailSkip.yearly). Same rules live in shop.html (yearlyList) and tools/edge-functions/_shared/yearly.ts (used by the daily digest email in shop-notify and the 8 AM push in push, at 4 and 2 weeks out). Keep the two copies matching.

Built, needs two things: Support Help System. Public /help page (assets/help.json is the single source; the AI reads it live too). Edge function `support-draft` drafts a reply to each contact-form message and emails it to support@ with a Review And Send link (support-draft.html; nothing sends until approved; money, account and uncovered questions go to the owner untouched). Needs: the `support_drafts` table + `support_draft_kick` trigger on contact_messages (migration needs the owner's approval in Supabase) and an Anthropic key saved as a Supabase secret (ANTHROPIC_API_KEY or lowercase). Email sent to support@ arrives in Microsoft 365, so only contact-form messages get drafts for now. Stage 3 (ticket statuses) waits until after beta.

Queued: TikTok link in emails; sign in with Apple; optional 4:5 reels, daily inbox summary, free pricing calculator, customer import.

Next session starts with: the user's first request. Nothing else is in flight.
