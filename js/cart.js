// Cart logic: lines, totals, coupons. UI lives in js/ui/cartview.js
import { state, save, uid, subscribe } from './state.js';
import { track } from './tracking.js';
import { RULES, COUPONS, SHIPPING, PRODUCTS, SHOPS, MARGIN } from './data.js';

export const shopName = id => SHOPS.find(s => s.id === id)?.name || id;
export const product = id => PRODUCTS.find(p => p.id === id);
// A bundle carries its own pieces, so every piece reaches GA4 as an item
export function gaItems(lines) {
  return lines.flatMap(l => l.pieces
    ? l.pieces.map(x => ({ item_id: x.id, item_name: x.name, item_brand: shopName(l.shop), item_bundle_id: l.id, price: x.price, quantity: l.qty }))
    : [{ item_id: l.id, item_name: l.name, item_brand: shopName(l.shop), item_category: l.type, item_variant: l.option || undefined, price: l.price, quantity: l.qty }]);
}
const value = lines => +lines.reduce((s, l) => s + l.price * l.qty, 0).toFixed(2);
export const gaCart = (lines = state.cart) => ({ currency: RULES.currency, value: value(lines), items: gaItems(lines) });
export const threshold = () => RULES.freeDelivery[state.variant];
export const count = () => state.cart.reduce((s, l) => s + l.qty, 0);

export function addLine(line, extra = {}) {
  const l = { qty: 1, type: 'product', ...line };
  const same = state.cart.find(x => l.type !== 'service' && !l.pieces && !l.custom && x.id === l.id && x.option === l.option);
  if (same) { same.qty += l.qty; same.price = l.price; } else state.cart.push({ ...l, key: uid(6) });
  track('add_to_cart', { ...gaCart([l]), ...(l.pieces ? { bundle_id: l.id } : {}), ...extra });
  save();
  document.dispatchEvent(new CustomEvent('cart:bump'));
}
export function addProduct(p, option, extra) {
  addLine({ id: p.id, name: p.name, shop: p.shop, price: p.price, art: p.art, colors: p.colors, option, type: p.food ? 'food' : 'product' }, extra);
}
export function removeLine(key, qty = Infinity) {
  const l = state.cart.find(x => x.key === key); if (!l) return;
  const n = Math.min(qty, l.qty);
  track('remove_from_cart', gaCart([{ ...l, qty: n }]));
  l.qty -= n;
  if (l.qty <= 0) state.cart = state.cart.filter(x => x !== l);
  state.wrap.keys = state.wrap.keys.filter(k => state.cart.some(x => x.key === k));
  if (!state.cart.length) { state.checkoutOpen = false; state.wrap = { mode: null, keys: [], style: state.wrap.style, note: '' }; }
  save();
}
export function addOne(key) {
  const l = state.cart.find(x => x.key === key); if (!l) return;
  l.qty++; track('add_to_cart', gaCart([{ ...l, qty: 1 }])); save();
}
// ---------- coupons: fixed ones live in COUPONS, rewards with conditions and an expiry live in state.dyn ----------
export const couponInfo = c => COUPONS[c] || state.dyn[c] || null;
export const expired = c => { const d = state.dyn[c]; return !!d?.until && Date.now() > d.until; };
export const couponAllowed = c => { if (!c) return false; if (state.dyn[c]) return !expired(c); return !!COUPONS[c] && (COUPONS[c].public || state.coupons.includes(c)); };
// def: { pct, ship, min, shops, until, label, origin, auto }. `auto` coupons apply by themselves when their conditions are met
export function grantCoupon(code, def) { state.dyn[code] = { pct: 0, auto: true, ...def }; state.noAuto = state.noAuto.filter(c => c !== code); if (!state.coupons.includes(code)) state.coupons.push(code); save(); }
export function dropCoupon(code) { delete state.dyn[code]; state.coupons = state.coupons.filter(c => c !== code); if (state.coupon === code) state.coupon = null; save(); }
export const DIGITAL = ['service', 'giftcard'];
export const needsShipping = () => state.cart.some(l => !DIGITAL.includes(l.type));
const physical = () => state.cart.filter(l => !DIGITAL.includes(l.type));
const discountable = def => state.cart.filter(l => l.type !== 'giftcard' && (!def?.shops || def.shops.includes(l.shop)));
export const couponBase = def => value(discountable(def));
// What a coupon would save right now, in euro. 0 = conditions not met
export function saving(code, shipId = null) {
  const d = couponInfo(code); if (!d || !couponAllowed(code)) return { amount: 0, off: 0, ship: false, missing: 0 };
  const spend = value(state.cart.filter(l => l.type !== 'giftcard')), missing = Math.max(0, +((d.min || 0) - spend).toFixed(2));
  if (missing > 0 || !state.cart.length) return { amount: 0, off: 0, ship: false, missing };
  const off = +(couponBase(d) * (d.pct || 0) / 100).toFixed(2), sp = SHIPPING.find(x => x.id === shipId)?.price ?? SHIPPING[0].price;
  const alreadyFree = value(physical()) >= threshold() || communityFree();
  return { amount: +(off + (d.ship && needsShipping() && !alreadyFree ? sp : 0)).toFixed(2), off, ship: !!d.ship, missing: 0 };
}
export const communityFree = () => !!state.treeFreeUntil && Date.now() < state.treeFreeUntil;
// Coupons never add up: the one that saves most is used. `state.coupon` is the one typed or tapped by the visitor.
export function activeCoupon(shipId = null) {
  const auto = Object.keys(state.dyn).filter(c => state.dyn[c].auto && couponAllowed(c) && !state.noAuto.includes(c));
  const list = [...new Set([state.coupon, ...auto].filter(couponAllowed))].map(c => ({ code: c, ...saving(c, shipId) }));
  const best = list.filter(x => x.amount > 0).sort((a, b) => b.amount - a.amount)[0];
  return best || list.find(x => x.code === state.coupon && !x.missing) || null;
}
export const wrapCount = () => state.wrap.mode === 'order' ? (physical().length ? 1 : 0) : state.wrap.mode === 'items' ? physical().filter(l => state.wrap.keys.includes(l.key)).reduce((s, l) => s + l.qty, 0) : 0;

export function totals(shipId = null) {
  const sub = value(state.cart), act = activeCoupon(shipId), code = act?.code || null, def = code && couponInfo(code);
  const discount = act ? act.off : 0, goods = +(sub - discount).toFixed(2), wrap = +(wrapCount() * RULES.giftWrap).toFixed(2);
  const ship = SHIPPING.find(s => s.id === shipId);
  const free = !!act?.ship || communityFree() || value(physical()) >= threshold();
  const shipping = ship && needsShipping() && !free ? ship.price : 0, due = goods + wrap + shipping;
  const gift = +Math.min(state.giftBalance, Math.max(0, due - value(state.cart.filter(l => l.type === 'giftcard')))).toFixed(2);   // a gift card cannot buy a gift card
  const credit = state.useCredit ? +Math.min(state.credit, due - gift).toFixed(2) : 0;
  const santa = Object.keys(state.dyn).find(c => c.startsWith('SANTA') && couponAllowed(c)), sm = santa ? saving(santa, shipId).missing : 0;
  return { sub, discount, goods, wrap, free, shipId, shipping, gift, credit, coupon: code, couponLabel: def?.label || '', santaMissing: state.cart.length ? sm : 0, santaLabel: santa ? state.dyn[santa].label : '',
    total: +Math.max(0, due - gift - credit).toFixed(2), missing: free ? 0 : Math.max(0, threshold() - value(physical())) };
}
// ---------- margin (simulated costs, see MARGIN in data.js) ----------
export function lineCost(l) {
  if (l.type === 'giftcard') return l.price * l.qty;           // revenue is recognised when it is redeemed
  if (l.pieces) return l.pieces.reduce((a, x) => a + lineCost({ ...x, qty: 1, shop: product(x.id)?.shop || l.shop }), 0) * l.qty;
  const p = product(l.id), base = p ? (p.list ?? p.was ?? p.price) : l.price;
  return (p?.cost ?? base * (1 - (MARGIN.shops[l.shop] ?? MARGIN.default))) * l.qty;
}
export function marginOf(lines, t) {
  const cost = lines.reduce((s, l) => s + lineCost(l), 0), shipCost = lines.some(l => !DIGITAL.includes(l.type)) ? MARGIN.shippingCost - t.shipping : 0;
  return +(t.goods - cost - shipCost + t.wrap - wrapCount() * MARGIN.wrapCost).toFixed(2);
}
// Reports a coupon once each time it starts to apply
let noted = null;
subscribe(() => { const a = state.cart.length ? activeCoupon() : null, c = a?.amount > 0 ? a.code : null; if (c === noted) return; noted = c; if (c) track('coupon_applied', { coupon_code: c, discount_value: a.amount, auto: state.coupon !== c }); });

// Simulated order: nothing is charged and no payment data exists.
export function placeOrder(shipId, payId, split = 1) {
  const t = totals(needsShipping() ? shipId : null), lines = [...state.cart], id = 'GFI-' + uid(6);
  const cards = value(lines.filter(l => l.type === 'giftcard'));   // prepaid: counted as revenue when the balance is spent, not twice
  track('purchase', { transaction_id: id, ...gaCart(lines), value: +(t.goods - cards).toFixed(2), gift_cards_sold: cards || undefined, shipping: t.shipping, coupon: t.coupon || undefined, discount_value: +(t.discount + (couponInfo(t.coupon)?.ship && needsShipping() ? saving(t.coupon, shipId).amount - t.discount : 0)).toFixed(2), margin: marginOf(lines, t), gift_wrap: t.wrap || undefined, gift_card_used: t.gift || undefined, recovery: t.coupon?.startsWith('BACK') || state.recovering ? true : undefined,
    credit_used: t.credit, payment_type: payId, shipping_tier: needsShipping() ? shipId : 'none', split_members: split });
  state.credit = +(state.credit - t.credit).toFixed(2); state.giftBalance = +(state.giftBalance - t.gift).toFixed(2);
  for (const l of lines) if (l.type === 'service') state.bookings.push({ name: l.name, shop: l.shop, option: l.option, slotKey: l.slotKey, order: id });
  if (t.coupon && !COUPONS[t.coupon]?.public) { state.coupons = state.coupons.filter(c => c !== t.coupon); delete state.dyn[t.coupon]; }
  const order = { id, lines, ...t, split, payId, shipId: needsShipping() ? shipId : null, at: Date.now() };
  state.orders.unshift(order); state.cart = []; state.coupon = null; state.checkoutOpen = false; state.group = []; state.recovering = false; noted = null;
  state.wrap = { mode: null, keys: [], style: state.wrap.style, note: '' };
  save();
  document.dispatchEvent(new CustomEvent('order:placed', { detail: order }));
  return order;
}
