# Go For It: final delivery
Status on 2 December 2026. All five phases and version 2 (Christmas and new experiences) are built and online, with the version 2 fixes of 2 December (section 2). Version 2 and its test links are described in the README. The checks still open are listed in section 2.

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
| Floors and shops | 5 floors, 29 open spaces, 10 "Coming soon" windows with a waitlist, 182 products, 10 bookable services |
| Sport & Street | 3D sneaker customizer, limited drop with countdown, 5-question athlete quiz, gym bookings, 10,000 steps challenge, haircut menu and bookings |
| Fashion & Beauty | Smooth 3D shop-window mannequins for women and men (face, hands and feet modelled, clothes always on top of the skin), fitting room, drag a piece onto the mannequin or into the take-off basket, which stays on screen while dragging, size advisor, couple runway, rule-based AI Stylist, Outfit Battle, second-hand listings, make-up mirror and nail bar on the webcam, routine builder, scent by mood, 3D engraved jewellery, make-up artist bookings |
| Home, Tech & Culture | 3D room planner, balcony planner and maintenance booking, comparison of up to 3 products with a 3D view, listening booth and playlist, first pages and book club, claw machine, 2 minigames |
| Food & Entertainment | Burger tower and ice cream tower with physics, pizza to stretch, top and bake, bubble tea, wraps with a spice thermometer, latte art, cinema seats with Movie + Dinner, live shopping, photobooth |
| Arrival & Services | Station and parking information, delivery choice and order tracking, pharmacy, daily Lucky Wheel |
| Across the mall | Music synthesised for each shop with crossfade and mute, search, Info Point, wishlist, price drop alerts, cross-selling, Vibe check, welcome back points, demo friends, group bag, split payment |
| Loyalty and referral | Points, Bronze / Silver / Gold (Gold at €375 per quarter); gift cards earn points and level spend when their balance is spent, not when they are bought, Mall Passport, personal link, "Give €15, get €15", pending points that pay out only on conversion |
| Bag and checkout | Free delivery bar, coupons, credit, 3 delivery options, Card / BLIK / Digital wallet / Pay in 3 (all simulated, no card fields), confirmation page, exit survey |
| Measurement | One `track()` function, 104 events in 5 AARRR stages, `dataLayer`, PM Mode (badges, event log, filters, live KPIs against the 45% and 0.3 targets, JSON export), A/B test with z-test, channel table, simulator for 100 or 1,000 visitors, optional GA4 and Clarity behind a cookie banner |
| Quality | 0 automated accessibility findings (axe-core, rules up to WCAG 2.2 AA) on all 36 pages; every button pressed on all 36 pages on desktop by day (1,020) and on an emulated phone at night (1,193) with 0 errors; no side scrolling at 320, 375 and 768 px; keyboard paths, reduced motion, fallbacks for 3D, webcam, weather, storage and CDN, "Reset demo" in PM Mode |

### Fixed on 2 December (version 2)
| Problem | Fix |
|---|---|
| Elevator doors were green, rounded and half the screen high; the Advent calendar doors were stacked on top of each other | The two door styles had the same class name. Each is now limited to its own component (`css/mall.css`, `css/xmas.css`). Two more shared names (Secret Santa pairs, the live-shopping host's blink) were separated too |
| Buying a gift card gave points, and spending it gave them again; revenue counted it twice too | Gift card lines no longer count for points, level spend or revenue: `purchase.value` leaves them out and reports them as `gift_cards_sold`; the purchase made with the balance counts (`js/loyalty.js`, `js/cart.js`). The checkout says so |
| Bare mannequins showed dark lines at the joints, patchy shadows and a bust made of two spheres | The surfaces were drawn inside out. They now face outwards; body, bust, face, hands and feet were remodelled and stay inside the clothes (`js/3d/mannequin.js`) |
| Taking a piece off by dragging: the rack could be off screen | A take-off basket under the mannequin, fixed to the top or bottom of the screen while dragging when its place is out of view. Tapping the name still works and is now tracked (`js/ui/outfit.js`) |
| Small | One highlighted colour swatch in Thread, unused imports removed, the Map button keeps its name on narrow screens, no side scrolling at 320 px |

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
- A real phone, Safari and Firefox. The phone layout was tested only in an emulated phone window; drags were tested with a mouse, not with a real finger.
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
- Simulated numbers change at each run. In the rehearsal of 2 December on the live site, 100 visitors gave 43% checkout completion and K = 0.15; after x1000, 58% and K = 0.12. A red K is normal with the current `SIM` settings: present it as the next growth problem.
- With 100 visitors the A/B test usually says it needs more checkouts. Press **x1000** (about 4 seconds) to get a z value. It may still not be significant: in the 2 December rehearsal +19%, z = 1.86, not significant at 95%.
- The Black Friday campaign name in the link is only a label; in December the atrium shows the winter market.
- On 2 December every step was run again in this order on the live site, with version 2 and the Christmas theme on. **Order it** appears once the burger has settled, about two seconds after the top bun. The timings are a guide for a person, so rehearse once.
- If the Wi-Fi is slow, open Mega Stack and Sole Club once before the talk: their libraries load on first entry.

## 4. Where to edit products, prices, shops and thresholds
Everything is in `js/data.js`. Line numbers refer to the published version.

| What | Name | Lines |
|---|---|---|
| Free delivery per variant (€60 / €40) | `RULES.freeDelivery` | 8 |
| KPI targets (45% and 0.3) | `RULES.targets` | 9 |
| Points per € and per action | `RULES.pointsPerEuro`, `RULES.points` | 10 to 11 |
| Referral credit (€15) | `RULES.referralCredit` | 13 |
| Loyalty levels (Gold €375) | `RULES.levels` | 14 to 16 |
| Passport and price drop | `RULES.passport`, `RULES.priceDrop` | 19 to 20 |
| Coupons | `COUPONS` | 23 to 31 |
| Arrival sources | `ARRIVALS` | 37 to 46 |
| Floors | `FLOORS` | 49 to 55 |
| Shops and "Coming soon" windows | `SHOPS` | 60 to 100 |
| Products and prices | `PRODUCTS` | 107 to 301 |
| Bookable services, prices and times | `SERVICES` | 304 to 315 |
| Burger ingredients and prices | `BURGER` | 330 to 349 |
| Delivery options and payment methods | `SHIPPING`, `PAYMENTS` | 352 to 362 |
| Atrium highlights | `HIGHLIGHTS` | 365 to 369 |
| Pizza, drinks, ice cream, wraps | `MIXERS` | 445 to 464 |
| Music for each shop | `MUSIC` | 491 to 524 |
| Night Deals | `NIGHT` | 615 |
| Seasons, sales and dates | `SEASONS` | 618 to 623 |
| Traffic simulator probabilities | `SIM` | 666 to 679 |
| Seasonal themes and dates | `THEMES` | 682 to 685 |
| Margins and guardrail | `MARGIN` | 688 to 691 |
| Santa rewards, holdout, expiry | `SANTA` | 694 to 704 |
| Delivery deadline | `DEADLINE` | 707 |
| Gift cards | `GIFT_CARDS` | 710 to 716 |
| Advent calendar | `ADVENT` | 722 to 727 |
| Abandoned bag | `RECOVERY` | 730 |
| Gift Finder | `GIFT_FINDER` | 733 to 740 |
| Make-up and looks | `MAKEUP` | 628 to 662 |
| Ice cream game | `CONE_TOWER` | 577 to 588 |
| Community tree | `TREE` | 744 |
| Polish stalls | `STALLS` | 755 to 758 |

A product line reads `p(id, shop, name, price, drawing, colours, extra)`. Example, line 109: `p('sc1','sole-club','Centralna Low', 89, ...)`. Change `89` to change the price.
Keep the `id` of a product or shop: other lists refer to it. GA4 and Clarity IDs go in `js/config.js`, lines 2 and 3.

## 5. Tracking plan
`tracking-plan.csv`, also at https://lorenzogamberini.github.io/go-for-it/tracking-plan.csv

- 104 events: Acquisition 8, Activation 39, Retention 25, Referral 13, Revenue 19.
- Columns: `event_name, aarrr_stage, ui_element, parameters, optimization_purpose`.
- Checked line by line against `EVENTS` in `js/tracking.js`: identical. Every event listed in section 9.3 of the brief is there.
- To regenerate it after a change: PM Mode > **Tracking plan**, or `node scripts/generate-tracking-plan.mjs`.
