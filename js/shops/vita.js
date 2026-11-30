import { h } from '../ui/dom.js';
import { grid } from '../ui/products.js';
import { PRODUCTS } from '../data.js';
import { track } from '../tracking.js';
const GOALS = [['sport', 'Training'], ['sleep', 'Sleep'], ['skincare', 'Skin'], ['running', 'Running']];
export default () => {
  const out = h('div.slotgrid');
  const show = (goal, label) => { if (goal) track('experience_interact', { feature: 'pharmacy_advisor', action: goal }); out.replaceChildren(grid('vita', goal ? `For ${label.toLowerCase()}` : 'On the shelf', { list: PRODUCTS.filter(p => p.shop === 'vita' && (!goal || p.tags.includes(goal))) })); };
  show();
  return h('div', h('section', h('h2', 'What is it for?'), h('div.row', GOALS.map(([g, l]) => h('button.chip', { ev: 'experience_interact', onclick: () => show(g, l) }, l)), h('button.chip', { onclick: () => show() }, 'Everything'))), out);
};
