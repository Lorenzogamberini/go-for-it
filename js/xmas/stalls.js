// Polish stalls of the winter market: invented sellers, typical products, smoke, steam and lights
import { h, money, toast } from '../ui/dom.js';
import { art } from '../ui/art.js';
import { STALLS } from '../data.js';
import { product, addProduct } from '../cart.js';
import { track } from '../tracking.js';
import { select } from '../ui/products.js';
import { play } from '../audio.js';
import { theme } from '../context.js';

let seen = false;
export function stalls() {
  if (!theme()) return null;
  if (!seen) { seen = true; track('view_item_list', { item_list_name: 'christmas_market', item_list_id: 'christmas_market', item_count: STALLS.flatMap(s => s.items).length }); }
  let lullaby = false;
  const btn = h('button.chip', { ev: 'experience_interact', 'aria-pressed': 'false', onclick: () => { lullaby = !lullaby; play(lullaby ? 'koleda' : 'xmas'); btn.setAttribute('aria-pressed', String(lullaby)); track('experience_interact', { feature: 'music', action: lullaby ? 'polish_lullaby' : 'carols' }); } }, '🎶 Winter lullaby');
  return h('section.market.xmas.stallsWrap', h('div.row', h('h2.grow', 'Polish market stalls'), btn), h('p', 'Made-up sellers, real flavours: Toruń gingerbread, smoked cheese from the mountains, painted glass.'),
    h('div.stalls', STALLS.map(s => h('article.stall', { style: { '--s': s.color } }, h('div.stallRoof', { 'aria-hidden': 'true' }, h('span', s.name)), s.fx && h('div.fx.' + s.fx, { 'aria-hidden': 'true' }, h('i'), h('i'), h('i')),
      h('ul', s.items.map(product).filter(Boolean).map(p => h('li', h('button.miniPic', { ev: 'select_item', 'aria-label': `View ${p.name}`, style: { '--tint': p.colors[0] }, onclick: () => select(p, 'christmas_market', { item_list_name: 'christmas_market' }) }, h('span', { html: art(p.art, p.colors) })), h('span.grow', h('b', p.name), h('small', money(p.price))), h('button.chip.mini', { ev: 'add_to_cart', onclick: () => { addProduct(p, p.sizes?.[0], { item_list_name: 'christmas_market' }); toast(`${p.name} is in your bag`, '🛍️'); } }, 'Add'))))))));
}
