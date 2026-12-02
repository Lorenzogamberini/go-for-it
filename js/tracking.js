// ============================================================================
//  SINGLE TRACKING POINT. Every interaction goes through track().
//  EVENTS is also the source of the tracking plan CSV (phase 4).
// ============================================================================
import { state, store, uid, save } from './state.js';
import { RULES } from './data.js';
import { theme } from './context.js';

const A = 'Acquisition', V = 'Activation', T = 'Retention', F = 'Referral', R = 'Revenue';
export const STAGES = [A, V, T, F, R];
const e = (stage, ui, params, purpose) => ({ stage, ui, params, purpose });

export const EVENTS = {
  // Acquisition
  first_visit:      e(A, 'Arrival selector', 'arrival', 'Compare new users by channel'),
  session_start:    e(A, 'Arrival selector', 'arrival, visit_number', 'Sessions by channel'),
  mall_enter:       e(A, 'Enter the mall button', 'arrival', 'Landing to entry conversion'),
  view_promotion:   e(A, 'Atrium highlights, season, weather, Night Deals', 'promotion_name, creative_slot', 'Promotion reach'),
  referral_click:   e(A, 'Referral link landing', 'ref_code', 'Invite link click volume'),
  // Activation
  select_promotion: e(V, 'Atrium highlight, weather window', 'promotion_name, creative_slot', 'Promotion click-through'),
  view_item_list:   e(V, 'Shop interior', 'item_list_id, item_count', 'Shop traffic'),
  view_item:        e(V, 'Product window', 'currency, value, items', 'Product interest'),
  floor_change:     e(V, 'Elevator, map, building', 'from_floor, to_floor', 'Depth of exploration'),
  onboarding_complete: e(V, 'Vibe check quiz', 'interest, company, budget', 'Personalisation uptake'),
  experience_interact: e(V, 'Interactive experiences', 'feature, action', 'Feature engagement'),
  item_built:       e(V, 'Food builders', 'item_type, layers, height', 'Builder completion'),
  outfit_created:   e(V, 'AI Stylist, mannequin', 'method, gender, value, items', 'Outfit to bundle conversion'),
  mannequin_select: e(V, 'Dressing room', 'gender', 'Assortment by gender'),
  mannequin_pose:   e(V, 'Dressing room', 'pose', 'Viewer engagement'),
  runway_view:      e(V, 'Couple runway', 'mode', 'Couples target'),
  size_recommendation: e(V, 'Size advisor', 'recommended_size, category', 'Fewer returns'),
  select_size:      e(V, 'Fitting room', 'size, recommended', 'Advice followed'),
  customize_product:e(V, 'Customizers', 'item_id, option', 'Customisation uplift'),
  virtual_tryon:    e(V, 'Make-up mirror, nail mirror', 'mode, product_type, shade, finish', 'Try-on to cart conversion'),
  shade_match:      e(V, 'Shade finder', 'method, shades', 'Right shade first time'),
  look_applied:     e(V, 'Ready-made looks', 'look_name, items', 'Look to bundle conversion'),
  before_after_view: e(V, 'Before and after', '', 'Try-on engagement'),
  try_on:           e(V, 'Fitting room', 'item_id, size', 'Try-on to cart conversion'),
  quiz_complete:    e(V, 'Athlete quiz', 'result', 'Quiz completion'),
  room_designed:    e(V, 'Room planner', 'items, value', 'Planner to cart conversion'),
  service_slot_viewed: e(V, 'Booking calendar', 'service_id, date', 'Booking funnel entry'),
  search:           e(V, 'Search bar', 'search_term', 'Unmet demand'),
  view_search_results: e(V, 'Search results', 'search_term, results', 'Search quality'),
  concierge_query:  e(V, 'Info Point', 'query, intent', 'Unmet demand'),
  concierge_navigate: e(V, 'Info Point', 'shop', 'Concierge usefulness'),
  playlist_add:     e(V, 'Listening booth', 'track, genre', 'Music engagement'),
  music_toggle:     e(V, 'Mute button', 'state', 'Audio acceptance'),
  live_view:        e(V, 'Main Stage', 'event_id', 'Live shopping reach'),
  listing_created:  e(V, 'Second Life form', 'category, price', 'Supply growth'),
  // Retention
  loyalty_checkin:  e(T, 'Return visit', 'points', 'Return rate'),
  earn_points:      e(T, 'Loyalty', 'points, reason', 'Cost of loyalty'),
  level_up:         e(T, 'Loyalty', 'level', 'Progress to EUR 375 per quarter'),
  stamp_collected:  e(T, 'Mall Passport', 'shop, stamps', 'Cross-floor discovery'),
  passport_complete:e(T, 'Mall Passport', 'season', 'Passport completion'),
  event_rsvp:       e(T, 'Events', 'event_id', 'Event driven return visits'),
  challenge_join:   e(T, 'Steps challenge', 'challenge', 'Habit creation'),
  challenge_complete: e(T, 'Steps challenge', 'challenge', 'Habit completion'),
  raffle_join:      e(T, 'Limited drop', 'item_id', 'Drop demand'),
  waitlist_join:    e(T, 'Coming soon windows', 'shop_name', 'Demand before opening'),
  add_to_wishlist:  e(T, 'Heart button', 'items, value', 'Remarketing audience'),
  price_alert_set:  e(T, 'Wishlist', 'item_id', 'Price sensitivity'),
  price_alert_triggered: e(T, 'Wishlist', 'item_id, new_price', 'Re-engagement'),
  spin_wheel:       e(T, 'Lucky Wheel', 'prize', 'Daily return'),
  coupon_won:       e(T, 'Games and builders', 'coupon, origin', 'Coupon cost and redemption'),
  game_played:      e(T, 'Pixel Arcade', 'game, score', 'Time on site'),
  // Referral
  share:            e(F, 'Share buttons', 'method, content_type', 'Invites (i) for K'),
  playlist_shared:  e(F, 'Listening booth', 'tracks', 'Invites (i) for K'),
  group_cart_create:e(F, 'Cart', 'members', 'Social purchase'),
  split_payment_select: e(F, 'Checkout', 'members', 'Social purchase'),
  vote:             e(F, 'Outfit Battle', 'choice', 'Social engagement'),
  referral_signup:  e(F, 'Invite claim', 'ref_code, reward', 'Conversions (c) for K'),
  referral_purchase:e(F, 'First invited order', 'ref_code, value', 'Referred revenue'),
  // Revenue
  select_item:      e(R, 'Product card, recommendations', 'item_list_id, recommendation_source', 'List to item click-through'),
  compare_items:    e(R, 'Comparison', 'items', 'Consideration'),
  add_to_cart:      e(R, 'Add buttons', 'currency, value, items', 'Cart rate'),
  remove_from_cart: e(R, 'Cart', 'currency, value, items', 'Cart friction'),
  view_cart:        e(R, 'Cart button', 'currency, value, items', 'Cart rate'),
  book_service:     e(R, 'Booking calendar', 'service_id, date, time, value', 'Service revenue'),
  begin_checkout:   e(R, 'Checkout button', 'currency, value, items', 'Checkout completion rate'),
  add_shipping_info:e(R, 'Checkout', 'shipping_tier, value', 'Delivery friction'),
  add_payment_info: e(R, 'Checkout', 'payment_type, value', 'Payment mix'),
  purchase:         e(R, 'Complete Purchase', 'transaction_id, value (without gift cards), currency, items, payment_type, gift_cards_sold', 'Revenue and AOV'),
  exit_survey_submit: e(R, 'Exit survey', 'reason', 'Abandonment reasons'),
  // Christmas campaign
  advent_open:      e(T, 'Advent calendar', 'day, reward_type', 'Daily return'),
  advent_streak:    e(T, 'Advent calendar', 'days', 'Habit strength'),
  advent_missed:    e(T, 'Advent calendar', 'days, last_day', 'Broken habits'),
  gift_card_purchase: e(R, 'Gift cards', 'value, design', 'Prepaid revenue'),
  gift_card_send:   e(F, 'Gift cards', 'value, design, send_date', 'New customers through gifts'),
  gift_card_redeem: e(A, 'Bag, gift card link', 'value, new_customer', 'New customers acquired by gift cards'),
  add_gift_wrap:    e(R, 'Bag, Gift Finder', 'style, items, value', 'Extra revenue per order'),
  cart_abandon:     e(R, 'Return after leaving', 'items, value, minutes_away', 'Abandoned value'),
  cart_recovery_view: e(R, 'Recovery window', 'items, value', 'Recovery reach'),
  cart_recovery_click: e(R, 'Recovery window', 'items, value', 'Recovery click rate'),
  // Games and challenges
  game_start:       e(V, 'Cone Tower', 'game, mode, seed', 'Game starts'),
  scoop_drop:       e(V, 'Cone Tower', 'result, offset_pct, stack_height, flavor', 'Difficulty tuning'),
  tower_collapse:   e(V, 'Cone Tower', 'scoops, lean', 'Difficulty tuning'),
  challenge_send:   e(F, 'Cone Tower', 'game, score', 'Invites by challenge'),
  challenge_accept: e(F, 'Challenge link', 'game, rival_score', 'Challenge conversion'),
  challenge_result: e(T, 'Challenge link', 'winner, scores', 'Rematches'),
  gift_finder_start: e(V, 'Gift Finder', '', 'Gift intent'),
  gift_finder_complete: e(V, 'Gift Finder', 'recipient, age, budget, interests', 'Gift demand'),
  letter_created:   e(F, 'Letter to Santa', 'items, value', 'Shareable wishlists'),
  letter_view:      e(A, 'Letter link', 'items', 'Visits from letters'),
  letter_gift_purchase: e(R, 'Letter link', 'value, items', 'Revenue from letters'),
  secret_santa_create: e(F, 'Secret Santa', 'group_size, budget', 'Group reach'),
  secret_santa_draw: e(F, 'Secret Santa', 'group_size, budget', 'Groups completed'),
  community_tree_view: e(V, 'Atrium tree', 'gifts, level', 'Social proof reach'),
  community_milestone: e(T, 'Atrium tree', 'level, gifts, reward', 'Shared goals reached'),
  season_theme_view: e(A, 'Seasonal theme', 'season, phase', 'Reach of the seasonal theme'),
  snow_toggle:      e(V, 'Snow button', 'state', 'Effect acceptance'),
  santa_appear:     e(V, 'Santa pop-up', 'delay_seconds, page, floor, santa_variant, santa_expiry', 'Reach of the reward experiment'),
  santa_gift_reveal:e(V, 'Santa gift', 'reward_type, discount_pct, min_spend', 'Reward mix shown'),
  santa_gift_claim: e(T, 'Claim my gift', 'reward_type, coupon_code, santa_variant', 'Claim rate per variant'),
  santa_dismiss:    e(T, 'No thanks', 'reward_type', 'Refusals per variant'),
  coupon_applied:   e(R, 'Bag', 'coupon_code, discount_value', 'Cost and use of discounts'),
  coupon_expire_warning: e(T, 'Your gift badge', 'coupon_code, minutes_left', 'Effect of urgency'),
  coupon_expired:   e(T, 'Your gift badge', 'coupon_code', 'Unused rewards'),
  guardrail_triggered: e(R, 'Margin guardrail', 'margin_pct, removed', 'Protects the contribution margin'),
};
export const stageOf = name => EVENTS[name]?.stage || V;
// Light browsing does not count as activation
const PASSIVE = new Set(['floor_change', 'view_item_list', 'view_item', 'select_promotion', 'music_toggle', 'snow_toggle', 'santa_appear', 'santa_gift_reveal']);

// ---------- session ----------
let session = store.get('gfi_session');
export const context = { floor: 'entrance', shop: '(none)' };
export function sessionActive() {
  return !!session && Date.now() - session.last < RULES.sessionTimeoutMin * 60000;
}
export function startSession() { session = { id: 's_' + uid(8), last: Date.now(), activated: false }; store.set('gfi_session', session); }
export function setSession(o) { if (!session) startSession(); Object.assign(session, o); store.set('gfi_session', session); }
export const sessionData = () => session || {};
export function endSession() { session = null; store.set('gfi_session', null); }

// ---------- KPI counters (real and simulated traffic are kept apart) ----------
const blank = () => ({ counts: {}, sessions: 0, newUsers: 0, returning: 0, activated: 0, revenue: 0, points: 0, variants: {}, channels: {}, santa: {}, groups: {}, expiry: {}, goods: 0, margin: 0, discounts: 0, santaDiscounts: 0, santaOrders: 0, newByCard: 0, recovered: 0, xShares: 0, xJoins: 0 });
const read = k => { const v = store.get(k, null), b = blank(); if (v && typeof v === 'object') for (const x in b) if (typeof v[x] === typeof b[x] && v[x] !== null) b[x] = v[x]; return b; };
let m = read('gfi_metrics'), sim = read('gfi_sim');
let log = store.get('gfi_log', []);
if (!Array.isArray(log)) log = [];
const subs = new Set();
export const onTrack = fn => { subs.add(fn); return () => subs.delete(fn); };
export const getLog = () => log;
export function clearLog() { log = []; store.set('gfi_log', log); subs.forEach(fn => fn(null)); }
export function clearSimulated() { sim = blank(); store.set('gfi_sim', sim); log = log.filter(p => !p.simulated); store.set('gfi_log', log); subs.forEach(fn => fn(null)); }

const cell = () => ({ sessions: 0, begin: 0, purchases: 0, revenue: 0 });
function count(M, p) {
  const n = p.event, v = (M.variants[p.experiment_variant] ||= cell()), c = (M.channels[p.source] ||= cell());
  M.counts[n] = (M.counts[n] || 0) + 1;
  if (n === 'session_start') { M.sessions++; if (p.visit_number > 1) M.returning++; v.sessions++; c.sessions++; }
  if (n === 'first_visit') M.newUsers++;
  if (n === 'begin_checkout') { v.begin++; c.begin++; }
  if (n === 'purchase') { const val = p.value || 0; M.revenue += val; v.purchases++; v.revenue += val; c.purchases++; c.revenue += val; }
  if (n === 'earn_points') M.points += p.points || 0;
  if (n === 'purchase') { M.goods += p.value || 0; M.margin += p.margin || 0; M.discounts += p.discount_value || 0; if (String(p.coupon || '').startsWith('SANTA')) { M.santaOrders++; M.santaDiscounts += p.discount_value || 0; } }
  if (n === 'gift_card_redeem' && p.new_customer) M.newByCard++;
  if (n === 'purchase' && p.recovery) M.recovered++;
  if (n === 'share' && ['santa_letter', 'secret_santa', 'ice_cream_challenge'].includes(p.content_type)) M.xShares++;
  if (n === 'referral_signup' && ['santa_letter', 'secret_santa', 'ice_cream_challenge'].includes(p.signup_source)) M.xJoins++;
  // Santa experiment: rewards (per variant and per expiry) and incrementality (per group)
  const add = c2 => { if (n === 'santa_appear') c2.appear++; if (n === 'santa_gift_claim') c2.claim++; if (n === 'begin_checkout') c2.begin++; if (n === 'purchase') { c2.purchases++; c2.revenue += p.value || 0; c2.discount += p.discount_value || 0; c2.margin += p.margin || 0; } };
  const sc = () => ({ appear: 0, claim: 0, begin: 0, purchases: 0, revenue: 0, discount: 0, margin: 0 });
  if (p.santa_variant) add(M.santa[p.santa_variant] ||= sc());
  if (p.santa_expiry) add(M.expiry[p.santa_expiry] ||= sc());
  if (p.santa_group === 'holdout' || p.santa_group === 'exposed') { const g = (M.groups[p.santa_group] ||= { sessions: 0, purchases: 0, revenue: 0, discount: 0 }); if (n === 'session_start') g.sessions++; if (n === 'purchase') { g.purchases++; g.revenue += p.value || 0; g.discount += p.discount_value || 0; } }
}
const merge = (a, b) => { const o = {}; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) { const x = a[k], y = b[k]; o[k] = typeof (x ?? y) === 'object' ? merge(x || {}, y || {}) : (x || 0) + (y || 0); } return o; };
// scope: 'all' | 'real' | 'simulated'
export function metrics(scope = 'all') { return scope === 'real' ? m : scope === 'simulated' ? sim : merge(m, sim); }
export function kpis(scope = 'all') {
  const M = metrics(scope), n = k => M.counts[k] || 0, div = (a, b) => (b ? a / b : null);
  const users = Math.max(1, M.newUsers), signups = n('referral_signup');
  const i = n('share') / users, c = div(Math.min(signups, n('share')), n('share'));
  return {
    sessions: M.sessions, newUsers: M.newUsers, returning: M.returning,
    activation: div(M.activated, M.sessions), addToCart: n('add_to_cart'), beginCheckout: n('begin_checkout'),
    purchases: n('purchase'), completion: div(n('purchase'), n('begin_checkout')), revenue: M.revenue,
    aov: div(M.revenue, n('purchase')), points: M.points, invites: n('share'), i, conversions: signups, c, k: c == null ? null : i * c,
    ab: abTest(M), channels: M.channels, santa: santaReport(M), margin: M.goods ? M.margin / M.goods : null, marginValue: M.margin, discounts: M.discounts, counts: M.counts,
    newByCard: M.newByCard, recovered: M.recovered, xmasK: M.xShares ? M.xShares / users * Math.min(1, M.xJoins / M.xShares) : null, santaOrders: M.santaOrders, santaDiscounts: M.santaDiscounts,
  };
}
export const marginRate = () => { const M = metrics('all'); return M.goods >= 200 ? M.margin / M.goods : null; };   // needs some sales before it can speak
export function santaReport(M) {
  const rows = o => Object.entries(o).map(([id, c]) => ({ id, ...c, claimRate: c.appear ? c.claim / c.appear : null, completion: c.begin ? c.purchases / c.begin : null, aov: c.purchases ? c.revenue / c.purchases : null, net: c.revenue }));
  const variants = rows(M.santa);
  // purchase value is already net of discounts, so it is the net revenue
  const bestNet = variants.filter(v => v.appear).sort((a, b) => b.net / b.appear - a.net / a.appear)[0]?.id;
  const H = M.groups.holdout, E = M.groups.exposed, per = g => g?.sessions ? { conv: g.purchases / g.sessions, rev: g.revenue / g.sessions, disc: g.discount / g.sessions } : null, h = per(H), x = per(E);
  const inc = h && x ? { lift: h.conv ? (x.conv - h.conv) / h.conv : null, revPerVisit: x.rev - h.rev, perEuro: x.disc - h.disc > 0 ? (x.rev - h.rev) / (x.disc - h.disc) : null } : null;
  return { variants, bestNet, expiry: rows(M.expiry), holdout: h && { ...h, n: H.sessions }, exposed: x && { ...x, n: E.sessions }, inc };
}
// Two-proportion z-test on checkout completion, variant B against A
export function abTest(M) {
  const A = M.variants.A || cell(), B = M.variants.B || cell(), rate = v => (v.begin ? v.purchases / v.begin : null), a = rate(A), b = rate(B);
  let z = null, significant = false;
  if (A.begin >= 20 && B.begin >= 20) { const p = (A.purchases + B.purchases) / (A.begin + B.begin), se = Math.sqrt(p * (1 - p) * (1 / A.begin + 1 / B.begin)); z = se ? (b - a) / se : 0; significant = Math.abs(z) >= 1.96; }
  return { A, B, a, b, lift: a && b != null ? (b - a) / a : null, z, significant, enough: z !== null };
}

// ---------- the one and only tracking function ----------
export function track(eventName, params = {}, stage = stageOf(eventName)) {
  if (!EVENTS[eventName]) console.warn('[track] unregistered event:', eventName);
  if (!session) startSession();
  session.last = Date.now();
  const payload = {
    event: eventName, aarrr_stage: stage, ...params,
    client_id: state.clientId, session_id: session.id, floor: context.floor, shop: context.shop,
    ...state.attribution, experiment_variant: state.variant, loyalty_level: level().id, season: theme()?.phase || 'normal',
    ...(theme() ? { santa_group: session.santaForced ? 'forced' : state.santaGroup } : {}), ...(session.santaVariant ? { santa_variant: session.santaVariant, santa_expiry: session.santaExpiry } : {}),
    timestamp: new Date().toISOString(),
  };
  (window.dataLayer = window.dataLayer || []).push(payload);            // Google Tag Manager compatible
  sender?.(eventName, payload);                                          // GA4 / Clarity, only after consent
  count(m, payload);
  if (stage === V && !PASSIVE.has(eventName) && !session.activated) { session.activated = true; m.activated++; }
  store.set('gfi_metrics', m); store.set('gfi_session', session);
  log = [...log, payload].slice(-250); store.set('gfi_log', log);
  subs.forEach(fn => fn(payload));
  return payload;
}
// Optional analytics plug in here (js/analytics.js)
let sender = null;
export function setSender(fn) { sender = fn; }

// Simulated visitors: same events, marked simulated, never sent to GA4 or Clarity
export function trackSimulated(payloads, activated = 0) {
  for (const p of payloads) {
    if (!EVENTS[p.event]) console.warn('[track] unregistered event:', p.event);
    const full = { aarrr_stage: stageOf(p.event), simulated: true, ...p };
    (window.dataLayer = window.dataLayer || []).push(full); count(sim, full); log.push(full);
  }
  sim.activated += activated;
  log = log.slice(-250); store.set('gfi_sim', sim); store.set('gfi_log', log);
  subs.forEach(fn => fn(null));
}

// ---------- loyalty level (here because every event carries it) ----------
import { quarter } from './state.js';
export function quarterSpend() { return state.spend[quarter()] || 0; }
export function level(spend = quarterSpend()) { return [...RULES.levels].reverse().find(l => spend >= l.min); }
export { save };
