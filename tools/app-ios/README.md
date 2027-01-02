# Dream Cake Studio App (iPhone and iPad)

Branch `app-baker-side` only. Not merged, not on the website. Plan and approved pictures: the owner's "Dream Cake Studio App Plan" and "Dream Cake Studio app screens".

- Build: `python3 tools/app-ios/build.py` makes `www/` (never committed). It takes the real Studio, dresses it in Blush Rose glass and adds the app's screens. It never writes the website's studio.html.
- Try it: `node tools/app-ios/serve.js`, then localhost:8790. Real sign-in does not work there, because the server only answers our own web address.
- Check: `node tools/app-ios/test.js` (S, L or P for one size). It uses a pretend account; nothing real is touched.

## Files
- `src/app.js` screens and buttons, `src/app.css` their look (from the approved pictures), `src/api.js` everything that talks to the server.
- `src/studio-app.js` and `src/studio-app.css` sit inside the Studio: the app menu, asking before a photo is sent, the rose look.
- `server-plan.sql` a draft, NOT run.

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
- Invite links and listings need the database step and the customer side.
- The welcome cake is a picture; the one you can spin comes with the customer side.
- Never tried on a real iPhone or iPad: needs Apple's yearly program and the seller name.
- The live Studio on a real iPad may have the same blank Save Photo bug (fixed in build.py for the app only). Studio channel: check it.
