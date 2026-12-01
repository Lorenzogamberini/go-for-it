// Cart logic: lines, totals, coupons. UI lives in js/ui/cartview.js
import { state, save, uid } from './state.js';
import { track } from './tracking.js';
import { RULES, COUPONS, SHIPPING, PRODUCTS, SHOPS } from './data.js';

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
  if (!state.cart.length) state.checkoutOpen = false;
  save();
}
export function addOne(key) {
  const l = state.cart.find(x => x.key === key); if (!l) return;
  l.qty++; track('add_to_cart', gaCart([{ ...l, qty: 1 }])); save();
}
export const couponAllowed = c => COUPONS[c] && (COUPONS[c].public || state.coupons.includes(c));
export const needsShipping = () => state.cart.some(l => l.type !== 'service');

export function totals(shipId = null) {
  const sub = value(state.cart);
  const cp = state.coupon && couponAllowed(state.coupon) ? COUPONS[state.coupon] : null;
  const discount = cp ? +(sub * cp.pct / 100).toFixed(2) : 0;
  const goods = +(sub - discount).toFixed(2);
  const ship = SHIPPING.find(s => s.id === shipId);
  const free = !!cp?.ship || value(state.cart.filter(l => l.type !== 'service')) >= threshold();
  const shipping = ship && needsShipping() && !free ? ship.price : 0;
  const credit = state.useCredit ? Math.min(state.credit, goods + shipping) : 0;
  return { sub, discount, goods, free, shipId, shipping, credit, total: +Math.max(0, goods + shipping - credit).toFixed(2),
    missing: cp?.ship ? 0 : Math.max(0, threshold() - value(state.cart.filter(l => l.type !== 'service'))) };
}

// Simulated order: nothing is charged and no payment data exists.
export function placeOrder(shipId, payId, split = 1) {
  const t = totals(needsShipping() ? shipId : null), lines = [...state.cart], id = 'GFI-' + uid(6);
  track('purchase', { transaction_id: id, ...gaCart(lines), value: t.goods, shipping: t.shipping, coupon: state.coupon || undefined,
    credit_used: t.credit, payment_type: payId, shipping_tier: needsShipping() ? shipId : 'none', split_members: split });
  state.credit = +(state.credit - t.credit).toFixed(2);
  for (const l of lines) if (l.type === 'service') state.bookings.push({ name: l.name, shop: l.shop, option: l.option, slotKey: l.slotKey, order: id });
  if (state.coupon && !COUPONS[state.coupon].public) state.coupons = state.coupons.filter(c => c !== state.coupon);
  const order = { id, lines, ...t, split, payId, shipId: needsShipping() ? shipId : null, at: Date.now() };
  state.orders.unshift(order); state.cart = []; state.coupon = null; state.checkoutOpen = false; state.group = [];
  save();
  return order;
}
