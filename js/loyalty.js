// Points, levels and referral. Sharing only gives pending points: the reward is paid on conversion.
import { state, save, quarter } from './state.js';
import { track, level, quarterSpend } from './tracking.js';
import { RULES, SHOPS, COUPONS } from './data.js';
import { toast } from './ui/dom.js';

export function earn(points, reason, quiet) {
  if (points <= 0) return;
  state.points += points; save();
  track('earn_points', { points, reason });
  if (!quiet) toast(`+${points} points`, '✨');
}
// What counts for points and levels: the goods, without gift cards. A gift card counts later, when its balance pays for something.
export const rewardable = o => Math.max(0, +(o.goods - o.lines.filter(l => l.type === 'giftcard').reduce((a, l) => a + l.price * l.qty, 0)).toFixed(2));
export const pointsFor = (o, split = 1) => Math.floor(+(rewardable(o) / split).toFixed(2) * RULES.pointsPerEuro);
// Books the order value on the current quarter. Returns points earned and the new level, if any.
export function rewardOrder(order) {
  const before = level(), mine = +(rewardable(order) / (order.split || 1)).toFixed(2), pts = pointsFor(order, order.split || 1);
  state.spend[quarter()] = +(quarterSpend() + mine).toFixed(2); save();
  earn(pts, 'purchase', true);
  const after = level(), up = after.id !== before.id ? after.id : null;
  if (up) track('level_up', { level: up });
  if (state.invitedBy && state.inviteClaimed && !state.inviteFirstOrder) {
    state.inviteFirstOrder = true; save();
    track('referral_purchase', { ref_code: state.invitedBy, value: rewardable(order), role: 'invitee' });
  }
  return { pts, up };
}
export function progress() {
  const spend = quarterSpend(), cur = level(spend), next = RULES.levels[RULES.levels.indexOf(cur) + 1] || null;
  const goal = RULES.levels.at(-1).min;
  return { spend, cur, next, left: next ? next.min - spend : 0, pct: Math.min(100, spend / goal * 100), goal };
}
export function refLink(withCart) {
  const u = new URL(location.origin + location.pathname);
  u.searchParams.set('ref', state.refCode);
  u.searchParams.set('utm_source', 'friend'); u.searchParams.set('utm_medium', 'referral'); u.searchParams.set('utm_campaign', 'give15_get15');
  if (withCart) {
    const ids = state.cart.flatMap(l => l.pieces ? l.pieces.map(x => [x.id, l.qty]) : l.type === 'product' ? [[l.id, l.qty]] : []);
    if (ids.length) u.searchParams.set('cart', ids.map(x => x.join('x')).join('.'));
  }
  return u.toString();
}
export function recordShare(method, content_type) {
  state.invites++; state.pendingPoints += RULES.points.sharePending; save();
  track('share', { method, content_type, ref_code: state.refCode });
  toast(`+${RULES.points.sharePending} pending points. They unlock when a friend joins.`, '💌');
}
export function simulateFriend() {
  if (state.joins >= state.invites) { toast('Share something first, then a friend can join.', '💌'); return false; }
  const p = { ref_code: state.refCode, simulated_friend: true };
  track('referral_click', p);
  track('referral_signup', { ...p, reward: RULES.referralCredit });
  state.joins++; state.credit += RULES.referralCredit;
  const unlocked = Math.min(state.pendingPoints, RULES.points.sharePending);
  state.pendingPoints -= unlocked; save();
  earn(RULES.points.referralReward + unlocked, 'referral_signup', true);
  toast(`A friend joined: +${RULES.points.referralReward + unlocked} points and €${RULES.referralCredit} credit`, '🎉');
  return true;
}

// ---------- coupons and Mall Passport ----------
export function winCoupon(code, origin) {
  if (!state.coupons.includes(code)) { state.coupons.push(code); save(); }
  track('coupon_won', { coupon: code, origin });
  toast(`${code}: ${COUPONS[code].label}`, '🏷️');
}
export function passport() {
  if (state.passport.season !== quarter()) { state.passport = { season: quarter(), stamps: [], done: false }; save(); }
  const floors = new Set(state.passport.stamps.map(id => SHOPS.find(s => s.id === id)?.floor));
  return { ...state.passport, floors: floors.size };
}
export function stamp(shopId) {
  if (passport().stamps.includes(shopId)) return;
  state.passport.stamps.push(shopId); save();
  const p = passport();
  track('stamp_collected', { shop: shopId, stamps: p.stamps.length, floors: p.floors });
  earn(RULES.points.stamp, 'passport_stamp', true);
  if (!p.done && p.stamps.length >= RULES.passport.stamps && p.floors >= RULES.passport.floors) {
    state.passport.done = true; save();
    track('passport_complete', { season: p.season });
    winCoupon(RULES.passport.coupon, 'mall_passport');
  } else if (!p.done) toast(`Passport stamp ${p.stamps.length}`, '🛂');
}
