# Go For It: final delivery
Status on 1 December 2026. All five phases are built and online. The checks still open are listed in section 2.

## 1. Public URL and QR code
- **Site:** https://lorenzogamberini.github.io/go-for-it/
- **QR code (to project in class):** `assets/qr.svg`, also at https://lorenzogamberini.github.io/go-for-it/assets/qr.svg
- **Code:** https://github.com/Lorenzogamberini/go-for-it (GitHub Pages, branch `main`, root folder)
- **To update the site:** edit the file, open `https://github.com/Lorenzogamberini/go-for-it/upload/main/<folder>`, drop the file in, press "Commit changes". The site refreshes in one or two minutes.

## 2. What was built, and what was simplified

### Built
| Area | What works |
|---|---|
| Entrance and atrium | Arrival selector with 8 sources and real UTM parameters, glass roof that follows Warsaw time, live weather (Open-Meteo), Night Mode after 22:00 with Night Deals, weather window, seasonal calendar, map with "You are here", animated elevator |
| Floors and shops | 5 floors, 29 open spaces, 10 "Coming soon" windows with a waitlist, 119 products, 10 bookable services |
| Sport & Street | 3D sneaker customizer, limited drop with countdown, 5-question athlete quiz, gym bookings, 10,000 steps challenge, haircut menu and bookings |
| Fashion & Beauty | 3D mannequin, fitting room, rule-based AI Stylist, Outfit Battle, second-hand listings, make-up mirror on the webcam, routine builder, scent by mood, 3D engraved jewellery, make-up artist bookings |
| Home, Tech & Culture | 3D room planner, balcony planner and maintenance booking, comparison of up to 3 products with a 3D view, listening booth and playlist, first pages and book club, claw machine, 2 minigames |
| Food & Entertainment | Burger tower and ice cream tower with physics, pizza to stretch, top and bake, bubble tea, wraps with a spice thermometer, latte art, cinema seats with Movie + Dinner, live shopping, photobooth |
| Arrival & Services | Station and parking information, delivery choice and order tracking, pharmacy, daily Lucky Wheel |
| Across the mall | Music synthesised for each shop with crossfade and mute, search, Info Point, wishlist, price drop alerts, cross-selling, Vibe check, welcome back points, demo friends, group bag, split payment |
| Loyalty and referral | Points, Bronze / Silver / Gold (Gold at €375 per quarter), Mall Passport, personal link, "Give €15, get €15", pending points that pay out only on conversion |
| Bag and checkout | Free delivery bar, coupons, credit, 3 delivery options, Card / BLIK / Digital wallet / Pay in 3 (all simulated, no card fields), confirmation page, exit survey |
| Measurement | One `track()` function, 61 events in 5 AARRR stages, `dataLayer`, PM Mode (badges, event log, filters, live KPIs against the 45% and 0.3 targets, JSON export), A/B test with z-test, channel table, simulator for 100 or 1,000 visitors, optional GA4 and Clarity behind a cookie banner |
| Quality | 0 automated accessibility findings (axe-core, rules up to WCAG 2.2 AA) on every page, keyboard paths, reduced motion, fallbacks for 3D, webcam, weather, storage and CDN, "Reset demo" in PM Mode |

### Simplified, and why
| Feature | What is different | Why |
|---|---|---|
| Friends, group bag, split payment, votes, leaderboards | Scripted and labelled as demo | There is no server: free hosting, no database |
| Referral between two devices | A real friend can open the link and claim their €15, but the sender's browser is not told. In class, use "Demo: simulate friend joining" | Same reason: data stays in each browser |
| Orders, bookings, second-hand listings, waitlists | Saved only in the visitor's browser | Same reason |
| Payments and parcel tracking | Simulated | Required by the brief |
| "AI" features | Local rules and keywords | Required by the brief: no AI API |
| Live shopping and film trailers | Animated illustrations, no video | No licensed footage |
| 3D models and clothes | Procedural shapes, no fabric simulation | No external assets needed, runs on phones |
| Music and station announcements | Synthesised loops; announcements are a chime, not a voice | No recordings, no copyright |
| Price drops and steps | Triggered by a timer | Can be shown in a short demo |
| GA4 and Microsoft Clarity | Code is ready, IDs are empty in `js/config.js` | Needs your own free accounts (steps in the README) |

### Not verified
- A real phone, Safari and Firefox. The phone layout was tested only in an emulated phone window.
- Music by ear, make-up on a real face, the system share sheet.
- GA4 and Clarity with real IDs.
- `scripts/generate-tracking-plan.mjs` under Node (Node is not installed on this Mac).

## 3. Recommended 90-second demo
**Before you start:** open the site, turn on PM Mode, press **Reset demo** twice ("Sure? Click again"). This clears your saved bag and points in that browser. Then open this link, in a wide window:
`https://lorenzogamberini.github.io/go-for-it/?utm_source=tiktok&utm_medium=paid_social&utm_campaign=bf_2026&weather=snow`

### PM Mode OFF: what the customer sees (0:00 to 0:50)
| Time | Do | Say |
|---|---|---|
| 0:00 | "TikTok ad" is already selected. Press **Enter the mall** | "The link carries real UTM parameters, so we know where this visitor came from." |
| 0:06 | Answer the 3 **Vibe check** questions, then **Decline** on the cookie banner | "Three taps and the atrium is personal: see the *For you* labels." |
| 0:14 | Show the roof, the weather and the season | "The sky follows Warsaw time. The snow is forced for this demo; normally it is the live weather." |
| 0:20 | Press **Mega Stack**. Add Beef patty, Cheese, Bacon, Lettuce, then **Put the top bun on** and **Order it** | "People stay to play. Real physics: stack badly and it falls." |
| 0:36 | **Map > Sole Club**. Change the **Upper** colour, then **Add my pair** | "A 3D product, customised, straight to the bag." |

### PM Mode ON: what the marketer sees (0:50 to 1:30)
| Time | Do | Say |
|---|---|---|
| 0:50 | Turn on **PM Mode** | "Same page. Every button now shows its event and AARRR stage, and the log already has everything I did." |
| 0:57 | Open the **Bag**, press **Go to checkout** | "The free delivery bar is our A/B test: €60 against €40." |
| 1:03 | **Parcel locker**, **BLIK**, **Complete purchase** | "No real payment. Watch `begin_checkout`, `add_shipping_info`, `add_payment_info` and `purchase` arrive." |
| 1:13 | **Simulate 100 visitors** (about 2 seconds) | "Checkout completion against the 45% target, and K = i × c against 0.3." |
| 1:20 | Scroll the KPIs to **A/B test** and **Channels** | "Which variant completes more checkouts, and which channel is worth paying for." |

**Good to know**
- Simulated numbers change at each run. In rehearsal, 100 visitors gave 65% checkout completion and K = 0.09. A red K is normal with the current `SIM` settings: present it as the next growth problem.
- With 100 visitors the A/B test usually says it needs more checkouts. Press **x1000** (about 4 seconds) to get a z value. It may still not be significant: in rehearsal +19%, z = 1.49.
- The Black Friday campaign name in the link is only a label; in December the atrium shows the winter market.
- Every step was run in this order by script with no errors. The timings are a guide for a person, so rehearse once.
- If the Wi-Fi is slow, open Mega Stack and Sole Club once before the talk: their libraries load on first entry.

## 4. Where to edit products, prices, shops and thresholds
Everything is in `js/data.js`. Line numbers refer to the published version.

| What | Name | Lines |
|---|---|---|
| Free delivery per variant (€60 / €40) | `RULES.freeDelivery` | 8 |
| KPI targets (45% and 0.3) | `RULES.targets` | 9 |
| Points per € and per action | `RULES.pointsPerEuro`, `RULES.points` | 10 to 11 |
| Referral credit (€15) | `RULES.referralCredit` | 12 |
| Loyalty levels (Gold €375) | `RULES.levels` | 13 to 15 |
| Passport and price drop | `RULES.passport`, `RULES.priceDrop` | 18 to 19 |
| Coupons | `COUPONS` | 22 to 30 |
| Arrival sources | `ARRIVALS` | 36 to 45 |
| Floors | `FLOORS` | 48 to 54 |
| Shops and "Coming soon" windows | `SHOPS` | 59 to 99 |
| Products and prices | `PRODUCTS` | 106 to 235 |
| Bookable services, prices and times | `SERVICES` | 238 to 249 |
| Burger ingredients and prices | `BURGER` | 264 to 283 |
| Delivery options and payment methods | `SHIPPING`, `PAYMENTS` | 286 to 296 |
| Atrium highlights | `HIGHLIGHTS` | 299 to 303 |
| Pizza, drinks, ice cream, wraps | `MIXERS` | 379 to 398 |
| Music for each shop | `MUSIC` | 417 to 449 |
| Night Deals | `NIGHT` | 521 |
| Seasons, sales and dates | `SEASONS` | 524 to 529 |
| Traffic simulator probabilities | `SIM` | 540 to 550 |

A product line reads `p(id, shop, name, price, drawing, colours, extra)`. Example, line 108: `p('sc1','sole-club','Centralna Low', 89, ...)`. Change `89` to change the price.
Keep the `id` of a product or shop: other lists refer to it. GA4 and Clarity IDs go in `js/config.js`, lines 2 and 3.

## 5. Tracking plan
`tracking-plan.csv`, also at https://lorenzogamberini.github.io/go-for-it/tracking-plan.csv

- 61 events: Acquisition 5, Activation 22, Retention 16, Referral 7, Revenue 11.
- Columns: `event_name, aarrr_stage, ui_element, parameters, optimization_purpose`.
- Checked line by line against `EVENTS` in `js/tracking.js`: identical. Every event listed in section 9.3 of the brief is there.
- To regenerate it after a change: PM Mode > **Tracking plan**, or `node scripts/generate-tracking-plan.mjs`.
