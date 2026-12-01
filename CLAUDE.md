# Go For It: project rules
Digital twin mall prototype (University of Warsaw, Performance Marketing). Site and code comments in English, explanations to the author in Italian.

- Everything free. No AI/Claude API, no backend, no secret keys. "AI" features are local rules.
- Vanilla HTML/CSS/ES modules, no build step, must run as-is on GitHub Pages. Heavy libraries only via dynamic `import()` from CDN.
- Invented shop names, no real brands, songs or unlicensed images. Assets listed in CREDITS.md (CC0 or generated).
- Checkout is simulated: never add card fields. Keep the "Demo: no real payment" banner.
- Webcam only after explicit consent, processed in the browser, with a drawn fallback.
- All content and thresholds live in `js/data.js`. All user state in `js/state.js` (localStorage, try/catch).
- Every interaction goes through `track()` in `js/tracking.js`; register new events in `EVENTS`. Mark the clickable element with `ev: 'event_name'` in `h()` to get the PM badge.
- A new shop: entry in `SHOPS` (`view` = file name in `js/shops/`, `music` = key of `MUSIC`). A shop may set `el.stop` to clear timers when the visitor leaves.
- Music is synthesised in `js/audio.js` from the patterns in `MUSIC`. Search and Info Point rules are in `js/search.js`.
- Work by phases (1 demo path, 2 full mall, 3 advanced experiences, 4 real context and measurement, 5 polish). Verify, then commit. Phases 1 to 4 and version 2 (Christmas) are done; phase 5 (polish) still needs a real phone and Safari.
- 3D: `js/3d/lib.js` loads Three.js and Matter.js from CDN on demand, `stage.js` is the viewer (always give it a 2D `fallback`), `models.js` holds the procedural models. `?no3d=1` forces the fallback.
- Shareable images: `js/ui/poster.js`. Demo friends: `js/friends.js` (always labelled as demo).
- Context: `js/context.js` (Warsaw time, Open-Meteo weather, night, season); `js/offers.js` applies sales and Night Deals to prices once at start. Demo overrides: `?time= ?weather= ?night= ?season= ?no3d=1`.
- Measurement: real and simulated metrics are separate in `js/tracking.js`; `js/simulator.js` uses `SIM`; `js/analytics.js` loads GA4/Clarity only with an ID in `config.js` and after consent, and never sends simulated events.
- After changing `EVENTS`, regenerate `tracking-plan.csv` (Node script or the Tracking plan button in PM Mode).
- After adding or removing a static import, run `python3 scripts/preload.py` (it rewrites the modulepreload list in `index.html`).
- Accessibility: the router focuses `#view` after each page change; give every canvas game or drag a button alternative; keep text contrast at 4.5:1 day and night. Probe WebGL only through `can3D()`, and release it in `stop()`.
- Seasonal theme: `theme()` in `js/context.js`, dates in `THEMES`; festive code in `js/xmas/`, styles in `css/xmas.css`. Everything must disappear with `?season=normal`.
- Rewards with conditions or expiry are dynamic coupons: `grantCoupon()` in `js/cart.js`. Coupons never add up, the best one is used.
- Pop-ups go through `requestPopup()` in `js/ui/popups.js`; full-screen effects through `takeScreen()`.
- Product ids are unique across all shops: check before adding. Thread items need `gender`, `part`, `cut`, `fabric`; patterns live in `js/3d/mannequin.js`.
- Make-up is painted by `js/ui/facepaint.js` on MediaPipe landmark numbers, for the webcam and the illustrated face alike.
- A reset must call `store.freeze()` before reloading, or the leave handler writes the old state back.
- CSS class names are global: check for collisions before adding one.
- Run locally: `python3 scripts/serve.py 8080`.
