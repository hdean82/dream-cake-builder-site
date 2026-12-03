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
Last updated and checked: Dec 3, 2026. Rewrite this section each session; don't append to it. If it's more than a week old, verify before trusting it.

Done recently: Remove Payment on order invoices (for mistakes, no refund, saved in order history with an optional note); Studio beta checklist fixes (Hide for Today works; checklist only shows for verified testers); both the Orders app and the Studio are installable as apps in Chrome (desktop and Android) and on iPhone/iPad via Add to Home Screen. Files: sw.js (offline page, icon cache, pages always network-first), offline.html, manifest.webmanifest (Orders), studio.webmanifest (Studio), assets/dcb-install.js (registers the service worker, adds "Install App" to the Studio site menu). Orders keeps its own Add to Home Screen card in shop.html. Earlier: Email Me a Code sign-in; logos on all emails and Supabase auth templates; calendar quick-look; Give Feedback button; 30-day beta wording; promo plan doc.

In progress: text-message codes as a second sign-in step (no authenticator app). Code is built in assets/dcb-auth.js and account.html but hidden behind `PHONE_MFA = false` in dcb-auth.js. Public opt-in proof page for Twilio's reviewers: sms-consent.html (screenshot in assets/sms/); consent wording is also on the account form, privacy.html and terms.html (keep them matching). Twilio account exists and is upgraded; waiting on the user's compliance profile and registration. To finish: the user registers a US sender, then pastes the Twilio keys into Supabase (Authentication > Sign In / Providers > Phone) and turns on phone MFA enroll and verify (Multi-Factor page). Then set PHONE_MFA to true, test on the Test Client, and push. Passkeys as a second step are NOT possible on hosted Supabase yet (the setting returns "not currently supported", Dec 3); passkey sign-in only replaces the password and would weaken two-step, so it stays off.

Paused: push notifications. Tables and five triggers exist but triggers are DISABLED and the reminders cron is unscheduled. To resume (after usage resets, around Sunday Dec 6): build the `push` edge function (key, subscribe, test, event, reminders), add push handlers to the existing sw.js, "Turn On Notifications" button with per-type settings in the Orders app, iPhone Add to Home Screen walkthrough; then re-enable triggers, schedule `dcb-push-reminders`, test on the Test Client.

Queued: Remind Me Next Year (discuss first); sign in with Apple (needs Apple Developer account); optional 4:5 reels, daily inbox summary, free pricing calculator, customer import.

Next session starts with: the user's first request. Nothing else is in flight.
