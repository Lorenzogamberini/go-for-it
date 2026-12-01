import { h, money, toast } from '../ui/dom.js';
import { art } from '../ui/art.js';
import { grid } from '../ui/products.js';
import { product, addProduct } from '../cart.js';
import { state, save } from '../state.js';
import { track } from '../tracking.js';
import { stage3d, floor, shadows } from '../3d/stage.js';
import { gadget } from '../3d/models.js';
import { PRODUCTS } from '../data.js';

function viewer() {
  const items = PRODUCTS.filter(p => p.shop === 'volt'); let cur = items[0], model = null;
  const flat = h('div.pic.large'), row = h('div.row'), side = h('div.stack');
  const st = stage3d({ label: 'Product view', camera: [0, 0.6, 6.4], fallback: () => flat, onRotate: () => track('experience_interact', { feature: 'product_3d', action: 'rotate', item_id: cur.id }), build: (T, root) => { root.add(floor(T, -1.45)); show(); } });
  function show() { flat.style.setProperty('--tint', cur.colors[0]); flat.innerHTML = `<span>${art(cur.art, cur.colors, cur.name)}</span>`; if (!st.root) return; if (model) st.root.remove(model); model = shadows(gadget(st.T, cur.art, cur.colors)); st.root.add(model); st.redraw(); }
  function draw() { row.replaceChildren(...items.map(p => h('button.chip', { ev: 'experience_interact', 'aria-pressed': String(p === cur), onclick: () => { cur = p; track('experience_interact', { feature: 'product_3d', action: 'view', item_id: p.id }); draw(); show(); } }, p.name))); side.replaceChildren(h('h3', cur.name), h('p', cur.desc), h('p.price.xl', money(cur.price)), h('div', h('button.btn', { ev: 'add_to_cart', onclick: () => { addProduct(cur, undefined, { source_feature: 'product_3d' }); toast(`${cur.name} is in your bag`, '🛍️'); } }, 'Add to bag'))); }
  draw(); show();
  const el = h('section', h('h2', 'Turn it around'), h('div.maker', st.el, h('div.stack', row, side))); el.stop = st.stop;
  return el;
}
export default () => {
  const table = h('div'), btns = new Map();
  const toggle = p => {
    if (state.compare.includes(p.id)) state.compare = state.compare.filter(x => x !== p.id);
    else if (state.compare.length >= 3) return toast('Three at a time', '⚖️');
    else state.compare.push(p.id);
    save();
    if (state.compare.length > 1) track('compare_items', { items: state.compare.join(','), count: state.compare.length });
    draw();
  };
  const draw = () => {
    for (const [id, b] of btns) { const on = state.compare.includes(id); b.setAttribute('aria-pressed', String(on)); b.textContent = on ? 'Comparing' : 'Compare'; }
    const ps = state.compare.map(product).filter(Boolean);
    if (!ps.length) return table.replaceChildren(h('p', 'Tap Compare on up to three products to line them up here.'));
    const keys = [...new Set(ps.flatMap(p => Object.keys(p.specs)))], low = Math.min(...ps.map(p => p.price));
    table.replaceChildren(h('div.tableWrap', { tabindex: '0', role: 'region', 'aria-label': 'Comparison' }, h('table.compare', h('thead', h('tr', h('td'), ps.map(p => h('th', { scope: 'col' }, h('span', { html: art(p.art, p.colors) }), p.name)))),
      h('tbody', h('tr', h('th', { scope: 'row' }, 'Price'), ps.map(p => h('td', h('b', money(p.price)), ps.length > 1 && p.price === low && h('span.tag', 'Lowest')))), keys.map(k => h('tr', h('th', { scope: 'row' }, k), ps.map(p => h('td', p.specs[k] || 'n/a')))),
        h('tr', h('td'), ps.map(p => h('td', h('div.row', h('button.btn', { ev: 'add_to_cart', onclick: () => { addProduct(p, undefined, { source_feature: 'compare' }); toast(`${p.name} is in your bag`, '🛍️'); } }, 'Add'), h('button.linkbtn', { onclick: () => toggle(p) }, 'Remove')))))))));
  };
  const shelf = grid('volt', 'On display', { extra: p => { const b = h('button.chip.mini', { ev: 'compare_items', onclick: () => toggle(p) }, 'Compare'); btns.set(p.id, b); return b; } });
  draw();
  const v = viewer(), el = h('div', v, h('section', h('h2', 'Side by side'), table), shelf);
  el.stop = v.stop;
  return el;
};
