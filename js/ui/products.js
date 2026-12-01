// Product cards and product window
import { h, money, openLayerEl, closeLayer, toast } from './dom.js';
import { art } from './art.js';
import { PRODUCTS, RULES } from '../data.js';
import { addProduct, gaItems, shopName } from '../cart.js';
import { track } from '../tracking.js';
import { heart, priceTag, crossSell } from './wishlist.js';

const sizes = {};                                   // remembers the last size per size set
export function sizePicker(p) {
  if (!p.sizes) return null;
  const key = p.sizes.join();
  const def = sizes[key] || p.sizes[Math.floor((p.sizes.length - 1) / 2)];
  return h('select.size', { 'aria-label': `${p.sizeLabel || 'Size'} for ${p.name}`, onchange: e => { sizes[key] = e.target.value; } },
    p.sizes.map(s => h('option', { value: s, selected: s === def }, s)));
}
export function select(p, list, extra = {}) { track('select_item', { item_list_id: list, ...extra, items: gaItems([{ ...p, qty: 1 }]) }); openProduct(p); }
export function card(p, list, { extra, params } = {}) {
  const size = sizePicker(p);
  return h('article.card',
    h('div.picWrap', h('button.pic', { ev: 'select_item', 'aria-label': `View ${p.name}`, style: { '--tint': p.colors[0] }, onclick: () => select(p, list, params) }, h('span', { html: art(p.art, p.colors) })), heart(p)),
    h('div.cardbody', h('h3', p.name), priceTag(p), extra,
      h('div.buy', size, h('button.btn', { ev: 'add_to_cart', onclick: () => { addProduct(p, size?.value, { item_list_id: list }); toast(`${p.name} is in your bag`, '🛍️'); } }, 'Add to bag'))));
}
export function openProduct(p) {
  track('view_item', { currency: RULES.currency, value: p.price, items: gaItems([{ ...p, qty: 1 }]) });
  const size = sizePicker(p);
  openLayerEl(h('div', h('div.product', h('div.pic.large', { style: { '--tint': p.colors[0] } }, h('span', { html: art(p.art, p.colors, p.name) })),
    h('div.stack', h('p.muted', shopName(p.shop)), h('h2', p.name), h('p', p.desc), h('p.price.xl', p.was && h('s.muted', money(p.was) + ' '), money(p.price), p.offer && h('span.tag', p.offer)),
      size && h('label', (p.sizeLabel || 'Size') + ' ', size),
      h('div.row.nowrap', h('button.btn.big', { ev: 'add_to_cart', onclick: () => { addProduct(p, size?.value); closeLayer(); toast(`${p.name} is in your bag`, '🛍️'); } }, 'Add to bag'), heart(p)))),
    crossSell(p, openProduct)), { label: p.name });
}
export function grid(shop, title, opts = {}) {
  const list = opts.list || PRODUCTS.filter(p => p.shop === shop);
  track('view_item_list', { item_list_id: shop, item_count: list.length });
  return h('section', title && h('h2', title), h('div.grid', list.map(p => card(p, shop, { extra: opts.extra?.(p) }))));
}
// Bundle helper: discounted pieces whose prices always add up to the bundle price
export function bundle(shop, id, name, items, pct, size) {
  const price = +(items.reduce((a, p) => a + p.price, 0) * (1 - pct / 100)).toFixed(2);
  const pieces = items.map(p => ({ id: p.id, name: p.name, art: p.art, colors: p.colors, price: +(p.price * (1 - pct / 100)).toFixed(2) }));
  pieces.at(-1).price = +(price - pieces.slice(0, -1).reduce((a, x) => a + x.price, 0)).toFixed(2);
  return { id, type: 'bundle', shop, name, price, pieces };
}
