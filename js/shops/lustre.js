import { h, money, toast } from '../ui/dom.js';
import { art } from '../ui/art.js';
import { grid } from '../ui/products.js';
import { PRODUCTS, ENGRAVING } from '../data.js';
import { addLine } from '../cart.js';
import { track } from '../tracking.js';

export default () => {
  const items = PRODUCTS.filter(p => p.shop === 'lustre');
  let p = items[0], metal = ENGRAVING.metals[0], text = '';
  const view = h('div.pic.large'), plate = h('div.plateText', { 'aria-live': 'polite' }), pieces = h('div.row'), metals = h('div.row'), price = h('p.price.xl'), hint = h('small.muted');
  const input = h('input', { placeholder: 'Your words', 'aria-label': 'Engraving', oninput: e => { text = e.target.value; draw(); } });
  const note = option => track('customize_product', { item_id: p.id, option, metal: metal[0], engraved: !!text.trim() });
  const colors = () => [metal[1], ...p.colors.slice(1)];
  const draw = () => {
    input.maxLength = p.engrave; text = text.slice(0, p.engrave); if (input.value !== text) input.value = text;
    view.style.setProperty('--tint', metal[1]); view.innerHTML = `<span>${art(p.art, colors(), p.name)}</span>`;
    plate.textContent = text || 'Preview'; plate.style.setProperty('--metal', metal[1]);
    price.textContent = money(p.price + (text.trim() ? ENGRAVING.fee : 0)); hint.textContent = `Up to ${p.engrave} letters, ${money(ENGRAVING.fee)}`;
    pieces.replaceChildren(...items.map(x => h('button.chip', { 'aria-pressed': String(x === p), onclick: () => { p = x; note('piece'); draw(); } }, x.name)));
    metals.replaceChildren(...ENGRAVING.metals.map(m => h('button.chip', { ev: 'customize_product', 'aria-pressed': String(m === metal), onclick: () => { metal = m; note('metal'); draw(); } }, h('i.dot', { style: { background: m[1] } }), m[0])));
  };
  draw();
  return h('div', h('section', h('h2', 'Make it yours'), h('div.product.start', h('div', view, plate), h('div.stack', pieces, metals, h('label', 'Engraving', input, hint), price, h('button.btn.big', { ev: 'add_to_cart', onclick: () => {
    if (text.trim()) note('engraving');
    addLine({ id: p.id, custom: true, type: 'product', shop: 'lustre', name: p.name, price: p.price + (text.trim() ? ENGRAVING.fee : 0), art: p.art, colors: colors(), option: [metal[0], text.trim() && `“${text.trim()}”`].filter(Boolean).join(', ') });
    toast(`${p.name} is in your bag`, '💍');
  } }, 'Add to bag')))), grid('lustre', 'In the case'));
};
