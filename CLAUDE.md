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
- Work by phases (1 demo path, 2 full mall, 3 advanced experiences, 4 real context and measurement, 5 polish). Verify, then commit. Phases 1 and 2 are done.
- Run locally: `python3 scripts/serve.py 8080`.
