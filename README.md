# Go For It
*The mall under the glass roof.* A digital twin mall prototype inspired by the architecture of Złote Tarasy in Warsaw, built for a Performance Marketing course. Student project, not affiliated with the shopping centre.

## Run it
```bash
python3 scripts/serve.py 8080
```
Then open http://localhost:8080. Any static server works (ES modules need http, not `file://`).

## What is inside (phases 1 and 2)
- Entrance with arrival selector (traffic source, real UTM parameters), "Vibe check" onboarding, atrium with a glass roof that follows Warsaw time, map, elevator
- 5 floors, 28 open spaces, 10 "coming soon" windows with waitlist, 110 products, 10 bookable services
- Experiences: AI Stylist, athlete quiz, 10,000 steps, limited drop, cut menu, second-hand listings, routine builder, scent by mood, engraving, room and balcony planner, product comparison, listening booth and playlist, first pages and book club, reaction game, burger, pizza, bubble tea, ice cream, wrap and coffee builders, cinema seats, events, lucky wheel, order tracking
- Vibe Engine: music synthesised live per shop, crossfade, mute
- Wishlist, price drop alerts, cross-selling, search, Info Point, Mall Passport, exit survey
- Bag, coupons, free delivery bar (A/B: 60 or 40 EUR), simulated checkout, points and levels (Gold at 375 EUR per quarter), referral link with shared bag
- PM Mode: AARRR badges, GA4-style event log, live KPIs, JSON export, new session, new visitor, reset

Not built yet: 3D, physics, image sharing, photobooth, claw machine, live shopping, demo friends, group cart (phase 3); weather, night deals, seasons, make-up try-on, traffic simulator, GA4/Clarity, tracking plan CSV (phase 4).

## Useful links for demos
- `?utm_source=tiktok&utm_medium=paid_social&utm_campaign=bf_2026` presets the source
- `?time=dawn|day|dusk|night` forces the sky

## Edit content
Products, prices, shops, thresholds and targets: `js/data.js`.

## Publish on GitHub Pages (free)
Create a public repository `go-for-it`, upload the files, then Settings > Pages > Deploy from a branch > `main` / root.
