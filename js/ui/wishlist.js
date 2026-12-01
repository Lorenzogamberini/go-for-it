// Wishlist, price drop alerts (simulated) and cross-selling
import '../offers.js';
import { h, money, toast, openLayerEl } from './dom.js';
import { art } from './art.js';
import { state, save, subscribe } from '../state.js';
import { track } from '../tracking.js';
import { PRODUCTS, RULES, CROSS } from '../data.js';
import { product, gaItems, addProduct, shopName } from '../cart.js';

// Saved drops are applied to the catalogue once at start, so every price on the site agrees
for (const [id, price] of Object.entries(state.drops)) { const p = product(id); if (p && price < p.price) { p.was ||= p.price; p.price = price; } }
export const liked = id => state.wishlist.some(w => w.id === id);
export function toggleWish(p) {
  if (liked(p.id)) state.wishlist = state.wishlist.filter(w => w.id !== p.id);
  else { state.wishlist.push({ id: p.id, alert: null }); track('add_to_wishlist', { currency: RULES.currency, value: p.price, items: gaItems([{ ...p, qty: 1 }]) }); }
  save();
}
export function heart(p) {
  const b = h('button.heart', { ev: 'add_to_wishlist', 'aria-label': `Save ${p.name}`, 'aria-pressed': String(liked(p.id)), onclick: () => { toggleWish(p); b.setAttribute('aria-pressed', String(liked(p.id))); toast(liked(p.id) ? `${p.name} saved` : `${p.name} removed`, '♥'); } }, '♥');
  return b;
}
export const priceTag = p => h('p.price', p.was && h('s.muted', money(p.was) + ' '), money(p.price), p.offer && h('span.tag', p.offer));

export function checkDrops() {
  for (const w of state.wishlist) {
    const p = product(w.id);
    if (!p || !w.alert || state.drops[w.id] || Date.now() - w.alert < RULES.priceDrop.afterSec * 1000) continue;
    const now = +(p.price * (1 - RULES.priceDrop.pct / 100)).toFixed(2);
    const old = p.price; p.was ||= old; p.price = now; state.drops[w.id] = now; w.alert = null;
    for (const l of state.cart) if (l.id === p.id && !l.custom && !l.pieces) l.price = now;   // the bag gets the new price too
    save();
    track('price_alert_triggered', { item_id: p.id, new_price: now, old_price: old });
    toast(`Price drop: ${p.name} is now ${money(now)}`, '🔔');
  }
}
export function openWishlist() {
  const body = h('div.stack');
  const draw = () => body.replaceChildren(h('h2', 'Wishlist'), ...(state.wishlist.length ? state.wishlist.map(w => { const p = product(w.id); if (!p) return ''; return h('div.wishrow', h('div.thumb', { html: art(p.art, p.colors) }),
    h('div.grow', h('b', p.name), h('p.muted.small', shopName(p.shop)), priceTag(p),
      h('div.row', h('button.chip', { ev: 'add_to_cart', onclick: () => { addProduct(p, p.sizes?.[Math.floor((p.sizes.length - 1) / 2)], { source_feature: 'wishlist' }); toast(`${p.name} is in your bag`, '🛍️'); } }, 'Add to bag'),
        !state.drops[p.id] && h('button.chip', { ev: 'price_alert_set', disabled: !!w.alert, onclick: () => { w.alert = Date.now(); save(); track('price_alert_set', { item_id: p.id, price: p.price }); toast('We will tell you if it drops', '🔔'); } }, w.alert ? 'Alert is on' : 'Price drop alert'),
        h('button.linkbtn', { onclick: () => toggleWish(p) }, 'Remove')))); }) : [h('p', 'Tap the heart on anything you like and it waits here.')]));
  draw();
  const off = subscribe(draw);
  openLayerEl(body, { kind: 'drawer', label: 'Wishlist', onClose: off });
}
export function crossSell(p, open) {
  const pool = [...(p.slot ? PRODUCTS.filter(x => x.shop === p.shop && x.slot && x.slot !== p.slot && x.tone === p.tone) : []), ...(CROSS[p.shop] || []).map(product)].filter(x => x && x.id !== p.id);
  const picks = [...new Set(pool)].slice(0, 3), source = p.slot ? 'complete_the_look' : 'frequently_bought_together';
  if (!picks.length) return null;
  return h('div.cross', h('h3', p.slot ? 'Complete the look' : 'Frequently bought together'), h('div.crossRow', picks.map(x => h('button.crossItem', { ev: 'select_item', onclick: () => { track('select_item', { recommendation_source: source, item_list_id: source, items: gaItems([{ ...x, qty: 1 }]) }); open(x); } },
    h('span', { html: art(x.art, x.colors) }), h('b', x.name), h('small', money(x.price))))));
}
