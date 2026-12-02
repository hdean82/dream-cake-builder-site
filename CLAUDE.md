# Dream Cake Builder: Working Notes

Read this first. Keep it short and current. Update the Handoff section at the end of every session.

## How To Work (Save Usage)
- Plan big changes in Opus plan mode. Do routine edits, fixes and deploys in Sonnet.
- Keep sessions short and focused. Start a fresh session for a new topic.
- Read only the part of a big file you need (shop.html and studio.html are large). Search first.
- Keep chat replies short. Lead with the outcome.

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
- No false advertising. The Sprinkle Me Silly cakes were rebuilt in the Studio, not designed there first.

## Where Things Live
- Supabase project: gcorvodfcxhumesttwvj. Edge function sources: tools/edge-functions/. Deploy with a one-line index.ts importing from raw.githubusercontent at a commit hash, verify_jwt false.
- Email: Resend, from "Dream Cake Builder <hello@dreamcakebuilder.com>". Branded helpers in tools/edge-functions/_shared/dcb.ts. Always use the www logo URL.
- Pre-launch gate: functions/_middleware.js sends signed-out visitors from pricing and shop to /coming-soon (intentional).
- Work Queue board: queue.html, table public.dev_queue.
- Syntax checks: `node --check` for JS; esbuild for TS.

## Handoff (Update Each Session)
Last updated: Dec 2, 2026

Done recently: Email Me a Code sign-in; logos on all emails and Supabase auth templates; calendar quick-look; Give Feedback button; 30-day beta wording; promo plan doc.

Paused: push notifications. Tables and five triggers exist but triggers are DISABLED and the reminders cron is unscheduled. To resume (after usage resets, around Sunday Dec 6): build the `push` edge function (key, subscribe, test, event, reminders), service worker, "Turn On Notifications" button with per-type settings in the Orders app, iPhone Add to Home Screen walkthrough; then re-enable triggers, schedule `dcb-push-reminders`, test on the Test Client.

Queued: Remind Me Next Year (discuss first); sign in with Apple (needs Apple Developer account); optional 4:5 reels, daily inbox summary, free pricing calculator, customer import.

Next session starts with: the user's first request. Nothing else is in flight.
