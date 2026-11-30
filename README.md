# Go For It
*The mall under the glass roof.* A digital twin mall prototype inspired by the architecture of Złote Tarasy in Warsaw, built for a Performance Marketing course. Student project, not affiliated with the shopping centre.

## Run it
```bash
python3 scripts/serve.py 8080
```
Then open http://localhost:8080. Any static server works (ES modules need http, not `file://`).

## What is inside (phase 1)
- Entrance with arrival selector (traffic source, real UTM parameters), atrium with a glass roof that follows Warsaw time, map, elevator
- Level 0: Sole Club, Forge Gym 24/7. Level 1: Thread with a rule-based AI Stylist, Glam Studio. Top floor: Mega Stack burger builder
- Bookings with live slots, bag, coupons, free delivery bar (A/B: 60 or 40 EUR), simulated checkout, points and levels (Gold at 375 EUR per quarter)
- Referral link with shared bag, pending points, "simulate friend joining"
- PM Mode: AARRR badges, GA4-style event log, live KPIs, JSON export, new session, new visitor, reset

## Useful links for demos
- `?utm_source=tiktok&utm_medium=paid_social&utm_campaign=bf_2026` presets the source
- `?time=dawn|day|dusk|night` forces the sky

## Edit content
Products, prices, shops, thresholds and targets: `js/data.js`.

## Publish on GitHub Pages (free)
Create a public repository `go-for-it`, upload the files, then Settings > Pages > Deploy from a branch > `main` / root.
