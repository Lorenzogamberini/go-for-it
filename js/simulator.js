// PM Mode: realistic simulated visitors. Probabilities live in SIM (data.js).
import { SIM, ARRIVALS, PRODUCTS, SERVICES, RULES, SHOPS, PAYMENTS, SHIPPING } from './data.js';
import { trackSimulated } from './tracking.js';
import { uid } from './state.js';
import { gaItems } from './cart.js';

const R = Math.random, hit = p => R() < p, pick = a => a[Math.floor(R() * a.length)];
const channel = () => { let r = R() * SIM.channels.reduce((s, c) => s + c[1], 0); return SIM.channels.find(c => (r -= c[1]) <= 0) || SIM.channels[0]; };
const OPEN = SHOPS.filter(s => s.status === 'open'), GOODS = PRODUCTS.filter(p => !p.food);

export function visitor() {
  const [id, , mult] = channel(), a = ARRIVALS.find(x => x.id === id), variant = hit(0.5) ? 'A' : 'B', back = hit(SIM.returning), out = [];
  const shop = pick(OPEN), base = { client_id: 'sim_' + uid(8), session_id: 'sim_' + uid(8), floor: shop.floor, shop: shop.id, source: a.source, medium: a.medium, campaign: a.campaign, experiment_variant: variant, loyalty_level: back && hit(0.3) ? 'Silver' : 'Bronze' };
  let t = Date.now() - 600000 - R() * 3000000; const ev = (event, p = {}) => { t += 4000 + R() * 40000; out.push({ event, ...p, ...base, timestamp: new Date(t).toISOString() }); };
  let activated = 0;
  if (!back) ev('first_visit', { arrival: id });
  ev('session_start', { arrival: id, visit_number: back ? 2 : 1 });
  if (id === 'friend') ev('referral_click', { ref_code: 'GFI-SIM' });
  ev('mall_enter', { arrival: id });
  if (back) { ev('loyalty_checkin', { points: RULES.points.checkin, visit_number: 2 }); ev('earn_points', { points: RULES.points.checkin, reason: 'checkin' }); }
  ev('floor_change', { from_floor: 'atrium', to_floor: shop.floor });
  if (!hit(SIM.activate)) return { out, activated };
  activated = 1;
  ev(pick(['experience_interact', 'experience_interact', 'outfit_created', 'item_built', 'quiz_complete', 'customize_product', 'search']), { feature: 'simulated', search_term: 'shoes' });
  if (hit(0.1)) ev('add_to_wishlist', { currency: 'EUR', value: 30 });
  if (hit(SIM.share)) { ev('share', { method: pick(['copy_link', 'web_share', 'demo_friend']), content_type: pick(['cart', 'burger', 'outfit']) }); if (hit(SIM.friendJoins)) { ev('referral_signup', { ref_code: 'GFI-SIM', reward: RULES.referralCredit }); ev('earn_points', { points: RULES.points.referralReward, reason: 'referral_signup' }); } }
  if (!hit(SIM.viewItem)) return { out, activated };
  const lines = Array.from({ length: pick(SIM.basket) }, () => pick(GOODS)).filter(p => p.price < 260).map(p => ({ id: p.id, name: p.name, shop: p.shop, type: 'product', price: p.price, qty: 1 }));
  if (!lines.length) return { out, activated };
  ev('view_item', { currency: 'EUR', value: lines[0].price, items: gaItems([lines[0]]) });
  if (!hit(Math.min(0.95, SIM.addToCart * mult))) return { out, activated };
  for (const l of lines) ev('add_to_cart', { currency: 'EUR', value: l.price, items: gaItems([l]) });
  if (hit(SIM.bookService)) { const s = pick(SERVICES); lines.push({ id: s.id, name: s.name, shop: s.shop, type: 'service', price: s.price, qty: 1 }); ev('book_service', { service_id: s.id, currency: 'EUR', value: s.price }); ev('add_to_cart', { currency: 'EUR', value: s.price, items: gaItems([lines.at(-1)]) }); }
  const value = +lines.reduce((s, l) => s + l.price, 0).toFixed(2), cart = { currency: 'EUR', value, items: gaItems(lines) };
  ev('view_cart', cart);
  if (!hit(Math.min(0.95, SIM.beginCheckout * Math.sqrt(mult)))) { if (hit(SIM.exitSurvey)) ev('exit_survey_submit', { reason: pick(SIM.reasons), value }); return { out, activated }; }
  ev('begin_checkout', cart);
  // Free delivery above the variant threshold is what moves completion
  const free = value >= RULES.freeDelivery[variant];
  if (!hit(Math.min(0.95, SIM.purchase[variant] * (free ? 1.12 : 0.86) * Math.sqrt(mult)))) { if (hit(SIM.exitSurvey)) ev('exit_survey_submit', { reason: free ? pick(SIM.reasons) : 'delivery_cost', value }); return { out, activated }; }
  ev('add_shipping_info', { ...cart, shipping_tier: pick(SHIPPING).id, shipping: free ? 0 : 4.9 });
  const pay = pick(PAYMENTS).id; ev('add_payment_info', { ...cart, payment_type: pay });
  ev('purchase', { transaction_id: 'SIM-' + uid(6), ...cart, payment_type: pay, shipping: free ? 0 : 4.9, coupon: hit(SIM.coupon) ? 'WELCOME10' : undefined });
  ev('earn_points', { points: Math.floor(value), reason: 'purchase' });
  if (id === 'friend') ev('referral_purchase', { ref_code: 'GFI-SIM', value });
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
