// PM Mode: realistic simulated visitors. Probabilities live in SIM (data.js).
import { SIM, ARRIVALS, PRODUCTS, SERVICES, RULES, SHOPS, PAYMENTS, SHIPPING, SANTA, MARGIN, GIFT_CARDS, WRAPS, ADVENT } from './data.js';
import { theme } from './context.js';
import { trackSimulated } from './tracking.js';
import { uid } from './state.js';
import { gaItems, lineCost } from './cart.js';

const R = Math.random, hit = p => R() < p, pick = a => a[Math.floor(R() * a.length)];
const channel = () => { let r = R() * SIM.channels.reduce((s, c) => s + c[1], 0); return SIM.channels.find(c => (r -= c[1]) <= 0) || SIM.channels[0]; };
const OPEN = SHOPS.filter(s => s.status === 'open'), GOODS = PRODUCTS.filter(p => !p.food);

const weighted = list => { let r = R() * list.reduce((s, v) => s + v.weight, 0); return list.find(v => (r -= v.weight) <= 0) || list[0]; };
export function visitor() {
  const X = theme()?.id === 'christmas' ? SIM.santa : null;
  const [id, , mult] = channel(), a = ARRIVALS.find(x => x.id === id), variant = hit(0.5) ? 'A' : 'B', back = hit(SIM.returning), out = [];
  const shop = pick(OPEN), base = { client_id: 'sim_' + uid(8), session_id: 'sim_' + uid(8), floor: shop.floor, shop: shop.id, source: a.source, medium: a.medium, campaign: a.campaign, experiment_variant: variant, loyalty_level: back && hit(0.3) ? 'Silver' : 'Bronze', season: theme()?.phase || 'normal', ...(X ? { santa_group: hit(SANTA.holdout) ? 'holdout' : 'exposed' } : {}) };
  let t = Date.now() - 600000 - R() * 3000000; const ev = (event, p = {}) => { t += 4000 + R() * 40000; out.push({ event, ...p, ...base, timestamp: new Date(t).toISOString() }); };
  let activated = 0;
  if (!back) ev('first_visit', { arrival: id });
  ev('session_start', { arrival: id, visit_number: back ? 2 : 1 });
  if (id === 'friend') ev('referral_click', { ref_code: 'GFI-SIM' });
  ev('mall_enter', { arrival: id });
  if (back) { ev('loyalty_checkin', { points: RULES.points.checkin, visit_number: 2 }); ev('earn_points', { points: RULES.points.checkin, reason: 'checkin' }); }
  if (X) { ev('season_theme_view', { phase: base.season }); if (hit(0.35)) ev('view_promotion', { promotion_name: 'christmas_delivery_deadline', creative_slot: 'header' }); }
  ev('floor_change', { from_floor: 'atrium', to_floor: shop.floor });
  if (!hit(SIM.activate)) return { out, activated };
  activated = 1;
  ev(pick(['experience_interact', 'experience_interact', 'outfit_created', 'item_built', 'quiz_complete', 'customize_product', 'search']), { feature: 'simulated', search_term: 'shoes' });
  if (hit(0.1)) ev('add_to_wishlist', { currency: 'EUR', value: 30 });
  if (hit(SIM.share)) { ev('share', { method: pick(['copy_link', 'web_share', 'demo_friend']), content_type: pick(['cart', 'burger', 'outfit']) }); if (hit(SIM.friendJoins)) { ev('referral_signup', { ref_code: 'GFI-SIM', reward: RULES.referralCredit }); ev('earn_points', { points: RULES.points.referralReward, reason: 'referral_signup' }); } }
  // ---------- Christmas paths ----------
  let santa = null, lift = 1;
  if (X) {
    if (base.santa_group === 'exposed' && hit(X.seen)) {
      const v = weighted(SANTA.variants), p = v.pct || (v.min ? pick(SANTA.pcts) : 0), type = v.spin ? 'extra_spin' : v.ship ? 'free_shipping' : 'percent';
      base.santa_variant = v.id; base.santa_expiry = pick(SANTA.expiryTest);
      ev('santa_appear', { delay_seconds: Math.round(120 + R() * 180), page: '#/atrium' }); ev('santa_gift_reveal', { reward_type: type, discount_pct: p, min_spend: v.min || 0 });
      if (hit(X.claim[type])) { santa = { id: v.id, type, pct: p, min: v.min || 0, ship: !!v.ship, code: v.spin ? null : v.ship ? 'SANTA-SHIP' : `SANTA-${p}-${v.min || 0}` }; lift = X.lift[v.id] * X.expiry[base.santa_expiry]; ev('santa_gift_claim', { reward_type: type, coupon_code: santa.code, discount_pct: p, min_spend: santa.min }); if (type === 'extra_spin') ev('spin_wheel', { prize: 'simulated' }); } else ev('santa_dismiss', { reward_type: type });
    }
    if (base.season === 'christmas' && hit(SIM.advent)) { const d = Math.ceil(R() * 24); ev('advent_open', { day: d, reward_type: ADVENT.doors[d - 1].type }); ev('advent_streak', { days: pick(SIM.adventStreak) }); if (hit(0.3)) ev('advent_missed', { days: 1, last_day: d - 1 }); }
    if (hit(SIM.finder)) { ev('gift_finder_start'); if (hit(0.7)) ev('gift_finder_complete', { recipient: pick(['partner', 'mum', 'dad', 'friend']), budget: pick(['0-25', '25-50', '50-100']), interests: 'beauty,home' }); }
    for (const [p, made, type] of [[SIM.letter, 'letter_created', 'santa_letter'], [SIM.secretSanta, 'secret_santa_create', 'secret_santa']]) if (hit(p)) { ev(made, { items: 3, value: 90, group_size: 5, budget: 20 }); if (made === 'secret_santa_create') ev('secret_santa_draw', { group_size: 5, budget: 20 }); ev('share', { method: 'copy_link', content_type: type }); if (made === 'letter_created') { ev('letter_view', { items: 3 }); if (hit(SIM.letterBuy)) ev('letter_gift_purchase', { value: 28, currency: 'EUR' }); } if (hit(SIM.xmasJoin)) { ev('referral_signup', { ref_code: 'GFI-SIM', reward: RULES.referralCredit, signup_source: type }); ev('earn_points', { points: RULES.points.referralReward, reason: 'referral_signup' }); } }
    if (hit(SIM.duel)) { ev('challenge_send', { game: 'cone_tower', score: 600 }); ev('share', { method: 'copy_link', content_type: 'ice_cream_challenge' }); if (hit(0.4)) { ev('challenge_accept', { game: 'cone_tower', rival_score: 600 }); ev('challenge_result', { winner: pick(['you', 'friend']), scores: '640-600' }); } }
    if (hit(SIM.game)) ev('game_played', { game: pick(['snowball', 'cone_tower']), score: Math.round(R() * 60) });
    if (hit(0.5)) ev('community_tree_view', { gifts: 120, level: 2 });
    if (hit(SIM.giftCard)) { const v = pick(GIFT_CARDS.amounts); ev('gift_card_purchase', { value: v, currency: 'EUR', design: pick(GIFT_CARDS.designs).id }); ev('gift_card_send', { value: v }); if (hit(SIM.redeem)) ev('gift_card_redeem', { value: v, new_customer: hit(0.7) }); }
  }
  if (!hit(SIM.viewItem)) return { out, activated };
  const lines = Array.from({ length: pick(SIM.basket) }, () => pick(GOODS)).filter(p => p.price < 260).map(p => ({ id: p.id, name: p.name, shop: p.shop, type: 'product', price: p.price, qty: 1 }));
  if (!lines.length) return { out, activated };
  ev('view_item', { currency: 'EUR', value: lines[0].price, items: gaItems([lines[0]]) });
  if (!hit(Math.min(0.95, SIM.addToCart * mult))) return { out, activated };
  for (const l of lines) ev('add_to_cart', { currency: 'EUR', value: l.price, items: gaItems([l]) });
  if (hit(SIM.bookService)) { const s = pick(SERVICES); lines.push({ id: s.id, name: s.name, shop: s.shop, type: 'service', price: s.price, qty: 1 }); ev('book_service', { service_id: s.id, currency: 'EUR', value: s.price }); ev('add_to_cart', { currency: 'EUR', value: s.price, items: gaItems([lines.at(-1)]) }); }
  const value = +lines.reduce((s, l) => s + l.price, 0).toFixed(2), cart = { currency: 'EUR', value, items: gaItems(lines) };
  ev('view_cart', cart);
  // One simulated order: discount, delivery, wrap and margin follow the same rules as the real bag
  function buy(c = {}) {
    const ok = c.code && value >= (c.min || 0), physical = lines.some(l => l.type !== 'service'), freeTier = value >= RULES.freeDelivery[variant], off = ok ? +(value * (c.pct || 0) / 100).toFixed(2) : 0, tier = pick(SHIPPING), ship = !physical || freeTier || (ok && c.ship) ? 0 : tier.price, saved = ok && c.ship && physical && !freeTier ? tier.price : 0, wrap = X && physical && hit(SIM.wrap) ? RULES.giftWrap : 0, pay = pick(PAYMENTS).id, net = +(value - off).toFixed(2);
    if (wrap) ev('add_gift_wrap', { style: pick(WRAPS).id, items: 1, value: wrap });
    if (ok) ev('coupon_applied', { coupon_code: c.code, discount_value: +(off + saved).toFixed(2) });
    ev('add_shipping_info', { ...cart, shipping_tier: tier.id, shipping: ship }); ev('add_payment_info', { ...cart, payment_type: pay });
    const cost = lines.reduce((s, l) => s + lineCost(l), 0);
    ev('purchase', { transaction_id: 'SIM-' + uid(6), ...cart, value: net, payment_type: pay, shipping: ship, coupon: ok ? c.code : undefined, discount_value: +(off + saved).toFixed(2), gift_wrap: wrap || undefined, margin: +(net - cost - (physical ? MARGIN.shippingCost - ship : 0) + (wrap ? wrap - MARGIN.wrapCost : 0)).toFixed(2), recovery: c.recovery || undefined });
    ev('earn_points', { points: Math.floor(net), reason: 'purchase' });
    if (id === 'friend') ev('referral_purchase', { ref_code: 'GFI-SIM', value: net });
  }
  if (!hit(Math.min(0.95, SIM.beginCheckout * Math.sqrt(mult) * Math.sqrt(lift)))) { if (X && hit(SIM.abandonBack)) { ev('cart_abandon', { items: lines.length, value, minutes_away: 60 }); ev('cart_recovery_view', { items: lines.length, value }); if (hit(SIM.recoverClick)) { ev('cart_recovery_click', { items: lines.length, value }); if (hit(SIM.recoverBuy)) { ev('begin_checkout', cart); buy({ code: 'BACK5', pct: 5, recovery: true }); return { out, activated }; } } } if (hit(SIM.exitSurvey)) ev('exit_survey_submit', { reason: pick(SIM.reasons), value }); return { out, activated }; }
  ev('begin_checkout', cart);
  // Free delivery above the variant threshold is what moves completion
  const free = value >= RULES.freeDelivery[variant];
  if (!hit(Math.min(0.95, SIM.purchase[variant] * (free ? 1.12 : 0.86) * Math.sqrt(mult) * lift))) { if (santa?.code && hit(X.expire)) ev('coupon_expired', { coupon_code: santa.code, origin: 'santa' }); if (hit(SIM.exitSurvey)) ev('exit_survey_submit', { reason: free ? pick(SIM.reasons) : 'delivery_cost', value }); return { out, activated }; }
  buy(santa?.code ? santa : hit(SIM.coupon) ? { code: 'WELCOME10', pct: 10 } : {});
  return { out, activated };
}
// Runs in small batches so the dashboard visibly fills up
export async function simulate(n = SIM.visitors, onStep) {
  for (let done = 0; done < n;) {
    const k = Math.min(n > 300 ? 50 : 10, n - done), batch = Array.from({ length: k }, visitor);
    trackSimulated(batch.flatMap(v => v.out).sort((a, b) => a.timestamp.localeCompare(b.timestamp)), batch.reduce((s, v) => s + v.activated, 0));
    done += k; onStep?.(done, n);
    await new Promise(r => setTimeout(r, 160));
  }
}
