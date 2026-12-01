# Go For It
*The mall under the glass roof.* A digital twin mall prototype inspired by the architecture of Złote Tarasy in Warsaw, built for a Performance Marketing course. Student project, not affiliated with the shopping centre.

## Run it
```bash
python3 scripts/serve.py 8080
```
Then open http://localhost:8080. Any static server works (ES modules need http, not `file://`).

## What is inside
- Entrance with arrival selector (traffic source, real UTM parameters), "Vibe check" onboarding, atrium with a glass roof that follows Warsaw time, map with demo friends, elevator
- 5 floors, 29 open spaces, 10 "coming soon" windows with waitlist, 182 products, 10 bookable services
- 3D (Three.js): sneaker customizer, mannequin and fitting room, engraved jewellery, electronics viewer, room planner. 2D fallback everywhere
- Physics (Matter.js): burger tower that sways and falls, ice cream tower challenge
- Food: pizza to stretch, top and bake, bubble tea, ice cream, wraps, coffee with your own latte art
- Shareable images (burger, pizza, drinks, looks, sneakers, photo) made on the device
- AI Stylist (rules), Outfit Battle, athlete quiz, 10,000 steps, limited drop, cut menu, second-hand listings, routine builder, scent by mood, balcony planner, product comparison, listening booth and playlist, first pages and book club, claw machine, two minigames, cinema seats, simulated live shopping, events, photobooth (webcam only after consent), lucky wheel, order tracking
- Vibe Engine: music synthesised live per shop, crossfade, mute
- Wishlist, price drop alerts, cross-selling, search, Info Point, Mall Passport, exit survey
- Bag, group bag and split payment, coupons, free delivery bar (A/B: 60 or 40 EUR), simulated checkout, points and levels (Gold at 375 EUR per quarter), referral link with shared bag
- PM Mode: AARRR badges, GA4-style event log, live KPIs, JSON export, new session, new visitor, reset

- Real context: live Warsaw weather (Open-Meteo) with rain, snow and clouds on the glass roof, weather window, Night Mode with Night Deals after 22:00, seasonal calendar (winter market, Black Friday, January sales, Valentine heart bun)
- Make-up mirror: MediaPipe Face Landmarker on the webcam after consent, illustrated face otherwise
- Measurement: A/B test with z-test, channel table, traffic simulator (100 or 1,000 visitors, kept apart from real data), optional GA4 and Clarity behind a cookie banner, tracking plan CSV

- Accessibility: WCAG 2.2 AA checks, keyboard paths, skip link, focus follows the page, reduced motion respected
- Performance: about 150 KB (gzip) of code and styles on the first page, shops and heavy libraries load on demand

## Version 2: Christmas and new experiences
- Seasonal theme from 1 December to 31 January (Warsaw time): snow, lights, tree, carols, New Year, winter sales. It switches itself off on 1 February (`THEMES` in `js/data.js`)
- Santa with a surprise gift: A/B test on 8 rewards, 10% holdout, 30 minutes against end of day, margin guardrail
- Advent calendar, delivery countdown, gift cards, gift wrap, abandoned bag recovery, Gift Finder, letter to Santa, Secret Santa, community tree, snowball fight, Polish stalls
- Cone Tower precision game and duels, Glow Lab mirror with 21 product types, shade finder, ready-made looks and nail bar, Thread with women's and men's jointed mannequins, size advisor, ugly sweater designer and couple runway
- PM Mode: Christmas campaign dashboard, 104 events

## Test links
| Parameter | What it does |
|---|---|
| `?season=christmas` / `?season=normal` | forces the theme on or off (also `newyear`, `sales`, `blackfriday`, `valentine`) |
| `?santa=now` | Santa comes at once (or PM Mode > Trigger Santa). Kept out of the lift |
| `?advent_day=N` | simulates 1 to 24 December in the calendar |
| `?nye=now` | New Year countdown of 15 seconds, then fireworks |
| `?cart_recovery=now` | abandoned bag message (adds two demo items if the bag is empty) |
| `?challenge=CODE` | ice cream duel, made by Cone Tower > Challenge a friend |
| `?letter=CODE` | letter to Santa, made by Presents > Letter to Santa |
| `?ss=CODE` | Secret Santa match, made by Presents > Secret Santa |
| `?giftcard=CODE` | redeems a gift card, made after buying one |

## Useful links for demos
- `?utm_source=tiktok&utm_medium=paid_social&utm_campaign=bf_2026` presets the source
- `?time=dawn|day|dusk|night` forces the sky
- `?weather=rain|snow|clouds|fog|storm|clear`, `?night=1`, `?season=...` (see above)
- `?no3d=1` forces the 2D fallback

## Tracking plan
`node scripts/generate-tracking-plan.mjs` (Node 18+) writes `tracking-plan.csv`. Without Node, use PM Mode > Tracking plan.

## Edit content
Products, prices, shops, thresholds and targets: `js/data.js`.

## Publish on GitHub Pages (free)
Create a public repository `go-for-it`, upload the files, then Settings > Pages > Deploy from a branch > `main` / root.

## Attivare GA4 e Microsoft Clarity (gratis, facoltativo)
Senza ID il sito funziona in modalità simulata. Gli ID non sono segreti: compaiono nel codice di ogni sito che li usa.

**Google Analytics 4**
1. Vai su https://analytics.google.com, Amministrazione > Crea > Proprietà, e segui i passaggi.
2. Crea uno stream di dati **Web** con l'indirizzo del sito e copia l'**ID misurazione** (`G-XXXXXXXXXX`).
3. Incollalo in `js/config.js` in `GA4_MEASUREMENT_ID`. Per vedere gli eventi dal vivo metti `GA4_DEBUG_MODE = true` e apri Amministrazione > DebugView.

**Microsoft Clarity**
1. Vai su https://clarity.microsoft.com, crea un progetto con l'indirizzo del sito.
2. Copia l'**ID progetto** (Impostazioni > Panoramica) in `CLARITY_PROJECT_ID`.

Ricarica `js/config.js` su GitHub. Gli script si caricano solo dopo "Accept" nel banner. I visitatori simulati non vengono mai inviati. Su GA4 le dimensioni personalizzate utili sono `aarrr_stage`, `experiment_variant`, `entry_source`, `shop`, `floor`.
