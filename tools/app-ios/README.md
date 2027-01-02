# Dream Cake Studio App (iPhone and iPad)

Branch `app-baker-side` only. Not merged, not on the website. Plan and approved pictures: the owner's "Dream Cake Studio App Plan" and "Dream Cake Studio app screens".

- Build: `python3 tools/app-ios/build.py` makes `www/` (never committed). It takes the real Studio, dresses it in Blush Rose glass and adds the app's screens. It never writes the website's studio.html.
- Try it: `node tools/app-ios/serve.js`, then localhost:8790. Real sign-in does not work there, because the server only answers our own web address.
- Check: `node tools/app-ios/test.js` (S, L or P for one size). It uses a pretend account; nothing real is touched.

- The owner's private try-out: `python3 build.py --customers --web`, then on main empty app-preview/ and copy www/ into it. It opens at /try-app/CODE/ (appTry in functions/_middleware.js; the code is never written in the repo). src/try.js gives it its own memory, so the real site's sign-in and cakes are never touched. At opening: APP_TRY = null and delete app-preview/.

## Files
- `src/app.js` screens and buttons, `src/app.css` their look (from the approved pictures), `src/api.js` everything that talks to the server.
- `src/studio-app.js` and `src/studio-app.css` sit inside the Studio: the app menu, asking before a photo is sent, the rose look.
- `server-plan.sql` what runs on our server. `data/zips.txt` the US ZIP list (from the npm list zipcodes, BSD license).

- `src/customer.js` the free customer side. build.py puts it inside app.js. `test-customer.js` presses through it (build with `--customers` first).

## The Customer Side (built Jan 1)
- Shown ONLY in builds made with `--customers`, `--demo` or `--demo-baker`. The normal build hides it until our server is ready, so no button leads nowhere.
- The Studio opens as `studio.html?customer=1`: no Piper, prices, baker tools or uploads, and about 215 hand-picked decorations (CUS9 in build.py). test-customer.js reads every screen for words that must not be there.
- After 3 edits the Save Your Cake sheet opens once. Not Now lets them finish. New Cake gives 3 more.
- An invited customer never sees another baker: no ZIP question, no list. The code is checked again at every opening.
- Nothing goes to a baker before the emailed code is right.
- The app icon is the owner's mascot (her yes, Jan 1). Inside the app, Welcome keeps clean lettering.

## The iPhone Wrapper (Capacitor 8, approved Jan 1)
- `npm ci`, `python3 build.py`, `npx cap sync ios`, then open `ios/App` in Xcode. Capacitor 9 needs a newer Xcode, so stay on 8. Only extra pieces: share and filesystem; ask the owner before adding any other.
- `ios/App/App/StudioViewController.swift` has the Pantry: pictures and 3D pieces not in the app come from our website once, then stay on the phone. Never scripts or pages.
- The app itself talks to the server (CapacitorHttp), because the server only answers our own web address. The Studio sits in a frame, so its server calls go through the app (studio-app.js).
- `python3 build.py --demo` adds demo.js, a pretend baker who walks every screen. NEVER send a demo build to Apple.
- Cloud Mac: every push to this branch runs `.github/workflows/app-ios.yml`. Pictures and logs land on branches `app-shots-macos-15` and `app-shots-macos-latest`.

## Rules
- Blush rose glass, deep wine words (#4a1526), never purple. Small words and rings that are picked: #8f3a54.
- No button leads nowhere and no "coming soon" words. `CUSTOMERS` in app.js stays false until the customer side is built.
- No photo leaves before the baker taps Allow. The screen names every outside company: Anthropic, and for new pictures fal.ai and Google.
- iPads (700 wide and up) get the panel beside the cake. Phones get the floating tray.

## Not Done Yet
- The app's server side is ON (Jan 1): tables and rules in server-plan.sql, the function in tools/edge-functions/app-customer, both on this branch. The flag `app_customers_open` is OFF, so codes only go to @dreamcakebuilder.com addresses. At opening: turn it on, raise DAY_CAP (50 codes a day) after the bigger email plan, and build with `--customers`.
- Sign-in codes are 8 numbers, not 6.
- The invite page is live: with.html on main, at dreamcakebuilder.com/with/<artist address>. At opening put the App Store address in APP there; the page then shows Get the App and opens the app by dreamcakestudio://with/CODE (SceneDelegate, then DCSApp.invite).
- The goodbye email for app customers is live in account-delete. Bakers open a customer's cake from Orders with Open Their 3D Cake (hidden while the Studio is held).
- A free account can still save up to 60 designs in the website's own Cake Box table. Harmless, close it before opening.
- Opening the app from a tapped invite link (needs the Apple account). Typing the code works.
- The welcome cake is a picture, not one you can spin.
- Never tried on a real iPhone or iPad: needs Apple's yearly program and the seller name.
- The live Studio on a real iPad may have the same blank Save Photo bug (fixed in build.py for the app only). Studio channel: check it.
