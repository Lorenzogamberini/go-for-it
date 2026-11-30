// ============================================================================
//  SINGLE TRACKING POINT. Every interaction goes through track().
//  EVENTS is also the source of the tracking plan CSV (phase 4).
// ============================================================================
import { state, store, uid, save } from './state.js';
import { RULES } from './data.js';

const A = 'Acquisition', V = 'Activation', T = 'Retention', F = 'Referral', R = 'Revenue';
export const STAGES = [A, V, T, F, R];
const e = (stage, ui, params, purpose) => ({ stage, ui, params, purpose });

export const EVENTS = {
  // Acquisition
  first_visit:      e(A, 'Arrival selector', 'arrival', 'Compare new users by channel'),
  session_start:    e(A, 'Arrival selector', 'arrival, visit_number', 'Sessions by channel'),
  mall_enter:       e(A, 'Enter the mall button', 'arrival', 'Landing to entry conversion'),
  view_promotion:   e(A, 'Atrium highlights', 'promotion_name, creative_slot', 'Promotion reach'),
  referral_click:   e(A, 'Referral link landing', 'ref_code', 'Invite link click volume'),
  // Activation
  select_promotion: e(V, 'Atrium highlight button', 'promotion_name, creative_slot', 'Promotion click-through'),
  view_item_list:   e(V, 'Shop interior', 'item_list_id, item_count', 'Shop traffic'),
  view_item:        e(V, 'Product window', 'currency, value, items', 'Product interest'),
  floor_change:     e(V, 'Elevator, map, building', 'from_floor, to_floor', 'Depth of exploration'),
  onboarding_complete: e(V, 'Vibe check quiz', 'interest, company, budget', 'Personalisation uptake'),
  experience_interact: e(V, 'Interactive experiences', 'feature, action', 'Feature engagement'),
  item_built:       e(V, 'Food builders', 'item_type, layers, height', 'Builder completion'),
  outfit_created:   e(V, 'AI Stylist, mannequin', 'method, value, items', 'Outfit to bundle conversion'),
  customize_product:e(V, 'Customizers', 'item_id, option', 'Customisation uplift'),
  virtual_tryon:    e(V, 'Make-up try-on', 'look', 'Try-on to cart conversion'),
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
  purchase:         e(R, 'Complete Purchase', 'transaction_id, value, currency, items, payment_type', 'Revenue and AOV'),
  exit_survey_submit: e(R, 'Exit survey', 'reason', 'Abandonment reasons'),
};
export const stageOf = name => EVENTS[name]?.stage || V;
// Light browsing does not count as activation
const PASSIVE = new Set(['floor_change', 'view_item_list', 'view_item', 'select_promotion', 'music_toggle']);

// ---------- session ----------
let session = store.get('gfi_session');
export const context = { floor: 'entrance', shop: '(none)' };
export function sessionActive() {
  return !!session && Date.now() - session.last < RULES.sessionTimeoutMin * 60000;
}
export function startSession() { session = { id: 's_' + uid(8), last: Date.now(), activated: false }; store.set('gfi_session', session); }
export function endSession() { session = null; store.set('gfi_session', null); }

// ---------- KPI counters ----------
const blank = () => ({ counts: {}, sessions: 0, newUsers: 0, returning: 0, activated: 0, revenue: 0, points: 0 });
let m = Object.assign(blank(), store.get('gfi_metrics', {}));
let log = store.get('gfi_log', []);
if (!Array.isArray(log)) log = [];
const subs = new Set();
export const onTrack = fn => { subs.add(fn); return () => subs.delete(fn); };
export const getLog = () => log;
export function clearLog() { log = []; store.set('gfi_log', log); subs.forEach(fn => fn(null)); }

export function kpis() {
  const n = k => m.counts[k] || 0, div = (a, b) => (b ? a / b : null);
  const users = Math.max(1, m.newUsers), signups = n('referral_signup');
  const i = n('share') / users, c = div(Math.min(signups, n('share')), n('share'));
  return {
    sessions: m.sessions, newUsers: m.newUsers, returning: m.returning,
    activation: div(m.activated, m.sessions), addToCart: n('add_to_cart'), beginCheckout: n('begin_checkout'),
    purchases: n('purchase'), completion: div(n('purchase'), n('begin_checkout')), revenue: m.revenue,
    aov: div(m.revenue, n('purchase')), points: m.points, invites: n('share'), i, conversions: signups, c, k: c == null ? null : i * c,
  };
}

// ---------- the one and only tracking function ----------
export function track(eventName, params = {}, stage = stageOf(eventName)) {
  if (!EVENTS[eventName]) console.warn('[track] unregistered event:', eventName);
  if (!session) startSession();
  session.last = Date.now();
  const payload = {
    event: eventName, aarrr_stage: stage, ...params,
    client_id: state.clientId, session_id: session.id, floor: context.floor, shop: context.shop,
    ...state.attribution, experiment_variant: state.variant, loyalty_level: level().id,
    timestamp: new Date().toISOString(),
  };
  (window.dataLayer = window.dataLayer || []).push(payload);            // Google Tag Manager compatible
  if (typeof window.gtag === 'function') window.gtag('event', eventName, payload); // only when GA4 is configured

  m.counts[eventName] = (m.counts[eventName] || 0) + 1;
  if (eventName === 'session_start') { m.sessions++; if (params.visit_number > 1) m.returning++; }
  if (eventName === 'first_visit') m.newUsers++;
  if (eventName === 'purchase') m.revenue += params.value || 0;
  if (eventName === 'earn_points') m.points += params.points || 0;
  if (stage === V && !PASSIVE.has(eventName) && !session.activated) { session.activated = true; m.activated++; }
  store.set('gfi_metrics', m); store.set('gfi_session', session);
  log = [...log, payload].slice(-250); store.set('gfi_log', log);
  subs.forEach(fn => fn(payload));
  return payload;
}

// ---------- loyalty level (here because every event carries it) ----------
import { quarter } from './state.js';
export function quarterSpend() { return state.spend[quarter()] || 0; }
export function level(spend = quarterSpend()) { return [...RULES.levels].reverse().find(l => spend >= l.min); }
export { save };
