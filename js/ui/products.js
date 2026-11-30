// Product cards and product window
import { h, money, openLayerEl, closeLayer, toast } from './dom.js';
import { art } from './art.js';
import { PRODUCTS, RULES } from '../data.js';
import { addProduct, gaItems, shopName } from '../cart.js';
import { track } from '../tracking.js';

const sizes = {};                                   // remembers the last size per size set
export function sizePicker(p) {
  if (!p.sizes) return null;
  const key = p.sizes.join();
  const def = sizes[key] || p.sizes[Math.floor((p.sizes.length - 1) / 2)];
  return h('select.size', { 'aria-label': `Size for ${p.name}`, onchange: e => { sizes[key] = e.target.value; } },
    p.sizes.map(s => h('option', { value: s, selected: s === def }, s)));
}
export function card(p, list) {
  const size = sizePicker(p);
  return h('article.card',
    h('button.pic', { ev: 'select_item', 'aria-label': `View ${p.name}`, style: { '--tint': p.colors[0] }, onclick: () => { track('select_item', { item_list_id: list, items: gaItems([{ ...p, qty: 1 }]) }); openProduct(p); } }, h('span', { html: art(p.art, p.colors) })),
    h('div.cardbody', h('h3', p.name), h('p.price', money(p.price)),
      h('div.buy', size, h('button.btn', { ev: 'add_to_cart', onclick: () => { addProduct(p, size?.value, { item_list_id: list }); toast(`${p.name} is in your bag`, '🛍️'); } }, 'Add to bag'))));
}
export function openProduct(p) {
  track('view_item', { currency: RULES.currency, value: p.price, items: gaItems([{ ...p, qty: 1 }]) });
  const size = sizePicker(p);
  openLayerEl(h('div.product', h('div.pic.large', { style: { '--tint': p.colors[0] } }, h('span', { html: art(p.art, p.colors, p.name) })),
    h('div.stack', h('p.muted', shopName(p.shop)), h('h2', p.name), h('p', p.desc), h('p.price.xl', money(p.price)),
      size && h('label', 'Size ', size),
      h('button.btn.big', { ev: 'add_to_cart', onclick: () => { addProduct(p, size?.value); closeLayer(); toast(`${p.name} is in your bag`, '🛍️'); } }, 'Add to bag'))), { label: p.name });
}
export function grid(shop, title) {
  const list = PRODUCTS.filter(p => p.shop === shop);
  track('view_item_list', { item_list_id: shop, item_count: list.length });
  return h('section', title && h('h2', title), h('div.grid', list.map(p => card(p, shop))));
}
