import { h, money } from '../ui/dom.js';
import { state, save } from '../state.js';
import { SHIPPING } from '../data.js';
import { track } from '../tracking.js';

const STEPS = ['Order received', 'Packed', 'On its way', 'Ready for you'], STEP_SEC = 30;
export default () => {
  const pref = h('div.options', { role: 'radiogroup', 'aria-label': 'Delivery preference' }), list = h('div.stack');
  const drawPref = () => pref.replaceChildren(...SHIPPING.map(s => h('button.option', { role: 'radio', ev: 'add_shipping_info', 'aria-checked': String(state.shipPref === s.id), onclick: () => { state.shipPref = s.id; save(); track('add_shipping_info', { shipping_tier: s.id, origin: 'parcel_point' }); drawPref(); } }, h('span.ico', s.icon), h('span.grow', h('b', s.label), h('small', `${s.note}. ${s.price ? money(s.price) : 'Free'}`)))));
  const drawOrders = () => {
    const o = state.orders.filter(x => x.shipId);
    list.replaceChildren(...(o.length ? o.slice(0, 4).map(x => { const n = Math.min(3, Math.floor((Date.now() - x.at) / 1000 / STEP_SEC)); return h('div.panel', h('b', x.id), ` ${SHIPPING.find(s => s.id === x.shipId)?.label}`, h('ol.steps', STEPS.map((t, i) => h('li' + (i <= n ? '.on' : ''), t)))); }) : [h('p', 'No parcels yet. Orders you place appear here and move by themselves (simulated).')]));
  };
  drawPref(); drawOrders();
  const t = setInterval(drawOrders, 4000);
  const el = h('div', h('section', h('h2', 'Your usual delivery'), pref), h('section', h('h2', 'Track your order'), list));
  el.stop = () => clearInterval(t);
  return el;
};
